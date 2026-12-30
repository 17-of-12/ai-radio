#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""First-run provisioning worker: art + links + about for the fusion roster.

The release catalog ships with no art/ and no LLM output, so on first run this
worker provisions every roster artist, one at a time, in roster order. Per
artist, up to three missing pieces, in this order:

  art    CAA cover via the mbid (fetch_cover_mb — every MusicBrainz call goes
         through the retrying _mb_json), falling back to the iTunes Search API
         (fetch_cover_itunes, using the record's own titles as search context).
         Skipped when art/<slug>.jpg already exists and is > 2000 bytes.
  links  backfill_links.fetch_artist — the same MusicBrainz url-rels -> wikidata
         -> gated Wikipedia search the offline batch uses (comma credits also
         fetch their members). Skipped when the sidecar already has
         mb_status 'ok' with at least one link. meta_source 'manual' records
         are never touched. The sidecar is upserted atomically per artist.
  about  write_about.write_one — the exact same prompt + qwen4 call as the
         offline batch (enable_thinking off), mechanical 'derived' fallback.
         Skipped when the sidecar already has an about.

Status is persisted to DATA_DIR/setup_status.json atomically after every step,
so a crash or service restart resumes from the completed-artist list — finished
artists are never redone. The server (webapp/server.py) runs this as a
single-flight background thread and exposes it at GET /api/setup (status plus
fresh coverage counts), POST /api/setup/start (409 when already running) and
POST /api/setup/stop (cooperative, after the current artist). It auto-resumes
on boot only when the status file says a run was in flight.

CLI (headless, foreground):
  python3 webapp/provision.py --catalog DIR --data DIR [--llm-api URL] [--llm-model NAME]
"""
import argparse
import json
import os
import sys
import threading
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import add_artist
import backfill_links
import write_about
from add_artist import fetch_cover_itunes, fetch_cover_mb, read_jsonl, read_meta, slug, write_meta

STATUS_NAME = 'setup_status.json'
ART_MIN_BYTES = 2000
ARTIST_DELAY_S = 1.0    # polite pause between artists — the UI shows covers trickling in
LOG_KEEP = 20           # last N log lines kept in the status
ERRORS_KEEP = 50        # error list cap


def status_path(data_dir):
    return os.path.join(data_dir, STATUS_NAME)


def blank_status(total=0):
    """The status shape with no run at all (what GET /api/setup returns before
    the first start)."""
    return {
        'running': False, 'started': None, 'finished': None,
        'total': total, 'done': 0,
        'per_step': {
            'art': {'done': 0, 'ok': 0, 'missing': 0},
            'links': {'done': 0, 'ok': 0, 'skipped': 0},
            'about': {'done': 0, 'ok': 0, 'skipped': 0},
        },
        'current': None,
        'elapsed_s': 0.0, 'eta_s': None,
        'errors': [], 'log': [],
        'completed': [],
        # roster names whose artwork was attempted (found or confirmed missing)
        # across runs, so a band with no cover is never retried forever.
        'art_tried': [],
    }


def load_status(data_dir):
    """The persisted status dict ({} when absent or corrupt)."""
    try:
        with open(status_path(data_dir)) as f:
            st = json.load(f)
        return st if isinstance(st, dict) else {}
    except (OSError, ValueError):
        return {}


def save_status(data_dir, st):
    """Atomic private write of the status file (unique tmp + os.replace)."""
    try:
        os.makedirs(data_dir, exist_ok=True)
        tmp = status_path(data_dir) + f'.tmp-{os.getpid()}-{threading.get_ident()}'
        fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, 'w') as f:
            json.dump(st, f, indent=1)
        try:
            os.chmod(tmp, 0o600)
        except OSError:
            pass
        os.replace(tmp, status_path(data_dir))
    except OSError as e:
        print(f'provision: status write failed: {e}', flush=True)


def coverage(catalog_dir):
    """Fresh counts straight from disk: how many roster artists already have
    art / links / about. The UI uses this to decide whether to show the setup
    card at all — even before any run has happened."""
    roster = read_jsonl(os.path.join(catalog_dir, 'fusion', 'artists.jsonl'))
    total = len(roster)
    art_dir = os.path.join(catalog_dir, 'art')
    n_art = 0
    for r in roster:
        p = os.path.join(art_dir, slug(r['artist']) + '.jpg')
        if os.path.isfile(p) and os.path.getsize(p) > ART_MIN_BYTES:
            n_art += 1
    meta = read_meta(os.path.join(catalog_dir, 'fusion'))
    n_links = n_about = 0
    for r in roster:
        m = meta.get(r['artist']) or {}
        # 'not_found' counts as provisioned: the search was done and cached;
        # only a missing or error record is worth another pass.
        if m.get('mb_status') in ('ok', 'not_found'):
            n_links += 1
        if (m.get('about') or '').strip():
            n_about += 1
    return {'art': n_art, 'links': n_links, 'about': n_about, 'total': total}


def _has_art(art_dir, name):
    p = os.path.join(art_dir, slug(name) + '.jpg')
    return os.path.isfile(p) and os.path.getsize(p) > ART_MIN_BYTES


def art_resolved(catalog_dir, art_tried):
    """How many roster artists are resolved for artwork: a usable file on disk
    OR an art attempt recorded in art_tried (attempted, nothing found)."""
    roster = read_jsonl(os.path.join(catalog_dir, 'fusion', 'artists.jsonl'))
    art_dir = os.path.join(catalog_dir, 'art')
    tried = {str(n) for n in (art_tried or [])}
    n = 0
    for r in roster:
        name = r['artist']
        if _has_art(art_dir, name) or name in tried:
            n += 1
    return n


def plan_work(catalog_dir, prev_status=None):
    """The artists that actually need work, in roster order. Each entry is
    {name, art, links, about} for the missing steps only; fully covered
    artists are skipped — a backfill of 4 missing items processes 4 artists,
    not the whole roster."""
    prev = prev_status if prev_status is not None else {}
    roster = read_jsonl(os.path.join(catalog_dir, 'fusion', 'artists.jsonl'))
    meta = read_meta(os.path.join(catalog_dir, 'fusion'))
    art_dir = os.path.join(catalog_dir, 'art')
    # older status files only tracked 'completed'; those artists already ran
    # the art step, so treat them as tried for artwork too.
    tried = {str(n) for n in (prev.get('art_tried') or [])}
    tried |= {str(n) for n in (prev.get('completed') or [])}
    work = []
    for r in roster:
        name = r['artist']
        m = meta.get(name) or {}
        need_art = (not _has_art(art_dir, name)) and name not in tried
        need_links = m.get('mb_status') not in ('ok', 'not_found')
        need_about = not (m.get('about') or '').strip()
        if need_art or need_links or need_about:
            work.append({'name': name, 'art': need_art, 'links': need_links, 'about': need_about})
    return work, tried


def load_mbid_catalog(catalog_dir):
    """musicbrainz_artists.jsonl (the repo-root catalog file) -> {artist name:
    mbid}. Offline-resolved lookups for the full roster, used as a final mbid
    hop: records with no roster/sidecar mbid (the sidecar's 30 'not found'
    entries included) still get a CAA attempt — CAA can hold a cover even
    when the MusicBrainz artist search misses."""
    out = {}
    path = os.path.join(catalog_dir, 'musicbrainz_artists.jsonl')
    if not os.path.isfile(path):
        return out
    try:
        with open(path) as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    r = json.loads(line)
                except ValueError:
                    continue
                if r.get('artist') and r.get('mbid'):
                    out[r['artist']] = r['mbid']
    except OSError:
        pass
    return out


class ProvisionWorker:
    """Single-flight state machine for a provisioning run. One instance is
    shared (module-level WORKER); start() returns False when a run is already
    in flight, stop() is cooperative (after the current artist)."""

    def __init__(self):
        self._lock = threading.RLock()  # also taken by status() readers
        self._thread = None
        self._stop = threading.Event()
        self._data_dir = None
        self._catalog_dir = None
        self._llm_api = ''
        self._llm_model = ''
        self._ema = None       # exponential moving average of per-artist seconds
        self._state = None     # in-memory status dict while a run has existed

    # ------------------------------------------------------------ state ----
    def running(self):
        return self._thread is not None and self._thread.is_alive()

    def _refresh_live(self):
        """Wall-clock fields computed at read time (elapsed from started,
        eta from the EMA of per-artist seconds x remaining — null until at
        least 3 artists are done)."""
        st = self._state
        if st['running'] and st['started']:
            st['elapsed_s'] = round(time.time() - st['started'], 1)
            remaining = st['total'] - st['done']
            st['eta_s'] = (round(self._ema * remaining, 1)
                           if self._ema is not None and st['done'] >= 3 and remaining > 0
                           else None)

    def _publish(self):
        with self._lock:
            self._refresh_live()
            save_status(self._data_dir, self._state)

    def status(self, data_dir=None):
        """Current status: in-memory while this worker holds a run, otherwise
        the persisted file (so a stopped/finished run stays visible).
        The snapshot is taken under the worker lock so the deep copy can't
        race the worker's list append/del (a torn dict mid-iteration is a
        RuntimeError, not a stale value)."""
        with self._lock:
            if self._state is not None:
                if self._state['running']:
                    self._refresh_live()
                return json.loads(json.dumps(self._state))
            dd = data_dir or self._data_dir
        return load_status(dd) if dd else None

    # ------------------------------------------------------------- run -----
    def start(self, data_dir, catalog_dir, llm_api='', llm_model=''):
        """Start (or resume) the run in a background thread.
        Returns False when a run is already in flight."""
        with self._lock:
            if self.running():
                return False
            os.makedirs(data_dir, exist_ok=True)
            self._data_dir = data_dir
            self._catalog_dir = catalog_dir
            self._llm_api = llm_api
            self._llm_model = llm_model
            self._ema = None
            self._stop = threading.Event()
            prev = load_status(data_dir)
            work, tried = plan_work(catalog_dir, prev)
            n_art = sum(1 for w in work if w['art'])
            n_links = sum(1 for w in work if w['links'])
            n_about = sum(1 for w in work if w['about'])
            roster_names = {r['artist'] for r in read_jsonl(os.path.join(catalog_dir, 'fusion', 'artists.jsonl'))}
            st = blank_status(len(work))
            st['art_tried'] = sorted(n for n in tried if n in roster_names)
            if prev:
                st['errors'] = (prev.get('errors') or [])[-ERRORS_KEEP:]
                st['log'] = (prev.get('log') or [])[-LOG_KEEP:]
            self._data_dir = data_dir
            self._catalog_dir = catalog_dir
            self._llm_api = llm_api
            self._llm_model = llm_model
            if not work:
                st['running'] = False
                st['started'] = time.time()
                st['finished'] = st['started']
                self._state = st
                self._log('nothing to provision — every artist already has art, links and about')
                save_status(data_dir, st)
                return True
            self._ema = None
            self._stop = threading.Event()
            self._work = {w['name']: w for w in work}
            st['running'] = True
            st['started'] = time.time()
            st['finished'] = None
            st['done'] = 0
            st['completed'] = []
            self._state = st
            self._log(f'start: {len(work)} artists need work '
                      f'(art {n_art} · links {n_links} · about {n_about}) — '
                      f'{len(roster_names) - len(work)} already covered (catalog={catalog_dir})')
            self._publish()
            self._thread = threading.Thread(target=self._run, daemon=True)
            self._thread.start()
            return True

    def stop(self):
        """Cooperative stop: the worker finishes the current artist, then halts."""
        if self._thread is not None:
            self._stop.set()

    # ------------------------------------------------------------- steps ---
    def _step_art(self, rec, meta, art_dir, mbid_catalog):
        """Fetch art/<slug>.jpg (CAA via mbid -> iTunes). True when a usable
        file (original or newly fetched) is on disk afterwards. The mbid
        resolution chain: record -> sidecar -> musicbrainz_artists.jsonl."""
        name = rec['artist']
        dest = os.path.join(art_dir, slug(name) + '.jpg')
        if os.path.isfile(dest) and os.path.getsize(dest) > ART_MIN_BYTES:
            return True  # already have it
        mbid = (rec.get('mbid') or (meta.get(name) or {}).get('mbid')
                or mbid_catalog.get(name) or '')
        got = False
        if mbid:
            try:
                got = fetch_cover_mb(mbid, dest)  # CAA, through the retrying _mb_json
                if got:
                    self._log(f'art {name}: cover art archive ({mbid[:8]})')
            except Exception as e:
                self._err(f'art {name}: CAA fetch failed ({type(e).__name__}: {e})')
        if not got:
            try:
                got = fetch_cover_itunes(name, rec.get('titles') or [], dest)
                if got:
                    self._log(f'art {name}: itunes fallback')
            except Exception as e:
                self._err(f'art {name}: itunes fetch failed ({type(e).__name__}: {e})')
        if not got:
            self._log(f'art {name}: no cover found (mbid={mbid or "unknown"})')
        return got

    # ------------------------------------------------- sidecar read/write ----
    def _upsert_sidecar(self, name, sidecar):
        """Merge one artist's record into the sidecar under add_artist._LOCK.
        The file is re-read just before writing, so a concurrent
        /api/artists/add (or the batch CLI) can't clobber our write — or we
        theirs — and a 'manual' record is never replaced. Returns False when
        the write was skipped (a manual record appeared for this artist)."""
        fusion = os.path.join(self._catalog_dir, 'fusion')
        with add_artist._LOCK:
            meta = read_meta(fusion)
            existing = meta.get(name)
            if existing and existing.get('meta_source') == 'manual':
                self._log(f'links {name}: manual sidecar — never touched')
                return False
            meta[name] = sidecar
            write_meta(fusion, list(meta.values()))
            return True

    def _set_sidecar_about(self, name, about, src):
        """Write the about fields into the sidecar record under
        add_artist._LOCK, re-reading the file first so a concurrent writer's
        fields are kept (the in-memory copy predates this step's fetch)."""
        fusion = os.path.join(self._catalog_dir, 'fusion')
        with add_artist._LOCK:
            meta = read_meta(fusion)
            rec = meta.get(name)
            if rec is None:
                rec = {'artist': name}
                meta[name] = rec
            if rec.get('meta_source') == 'manual':
                self._log(f'about {name}: manual sidecar — never touched')
                return False
            rec['about'] = about
            rec['about_source'] = src
            write_meta(fusion, list(meta.values()))
            return True

    def _step_links(self, name, meta):
        """Fetch links via the batch's own fetch_artist; upserts the sidecar
        atomically. Returns 'ok' | 'not_found' | 'error' | 'skipped'."""
        old = meta.get(name) or {}
        if old.get('meta_source') == 'manual':
            self._log(f'links {name}: manual sidecar — never touched')
            return 'skipped'
        links = old.get('links') or {}
        # fetch only when the record has neither mb_status 'ok' nor any link —
        # ok (with or without links) and not_found-with-a-link are cached
        # results; not_found-with-no-links and error are retried.
        if old.get('mb_status') in ('ok', 'not_found') or any(links.values()):
            return 'skipped'
        try:
            res, members = backfill_links.fetch_artist(name, old or None)
        except Exception as e:  # fetch_links should not raise; never lose the batch
            self._err(f'links {name}: fetch exception ({type(e).__name__}: {e})')
            if old:
                return 'error'  # keep the previous record
            res, members = {'mb_status': 'error', 'links': links}, []
        status = res.get('mb_status') or 'error'
        if status == 'error' and old:
            # a transient 503 burst must not wipe a previously good record
            self._log(f'links {name}: error — kept previous record')
            return 'error'
        sidecar = {
            'artist': name,
            'mbid': res.get('mbid') or old.get('mbid') or '',
            'links': res.get('links') or {},
            'members': members if ',' in name else old.get('members') or [],
            'about': old.get('about', ''),
            'about_source': old.get('about_source', ''),
            'mb_status': status,
            'fetched': time.time(),
            'meta_source': 'provision',
        }
        for k in ('score', 'type', 'disambig', 'ambiguous'):
            if res.get(k) is not None:
                sidecar[k] = res[k]
        if not self._upsert_sidecar(name, sidecar):
            return 'skipped'
        meta[name] = sidecar  # keep the in-memory copy current for later steps
        got = [k for k in sidecar['links'] if sidecar['links'][k]]
        self._log(f'links {name}: {status} ({", ".join(got) or "no links"})')
        return status

    def _step_about(self, name, meta):
        """Generate the sidecar about via write_about.write_one (same prompt +
        qwen4 call as the offline batch, mechanical 'derived' fallback).
        Returns 'ok' | 'skipped' | 'error'."""
        rec = meta.get(name)
        if rec is None:
            # the links step should have created it; defensive minimal record
            rec = {'artist': name}
            meta[name] = rec
        if rec.get('meta_source') == 'manual':
            self._log(f'about {name}: manual sidecar — never touched')
            return 'skipped'
        if (rec.get('about') or '').strip():
            return 'skipped'
        try:
            about, src = write_about.write_one(
                name,
                lambda: write_about.record_info(name, rec, self._roster_by_name.get(name)),
                lambda: write_about.derived_record_about(name, rec, self._roster_by_name.get(name)),
                self._llm_api, self._llm_model)
        except Exception as e:  # write_one falls back internally; this is belt
            self._err(f'about {name}: generation failed ({type(e).__name__}: {e})')
            return 'error'
        rec['about'] = about
        rec['about_source'] = src
        if not self._set_sidecar_about(name, about, src):
            return 'skipped'
        self._log(f'about {name}: {src} ({len(about)} ch)')
        return 'ok'

    # ------------------------------------------------------------ worker ---
    def _log(self, msg):
        line = f'{time.strftime("%H:%M:%S")} {msg}'
        with self._lock:  # append+del change list size — keep it atomic
            log = self._state['log']
            log.append(line)
            del log[:-LOG_KEEP]
        print('provision:', line, flush=True)

    def _err(self, msg):
        with self._lock:
            errs = self._state['errors']
            errs.append(msg)
            if len(errs) > ERRORS_KEEP:
                del errs[:len(errs) - ERRORS_KEEP]
        self._log('ERROR ' + msg)

    def _run(self):
        st = self._state
        fusion = os.path.join(self._catalog_dir, 'fusion')
        art_dir = os.path.join(self._catalog_dir, 'art')
        try:
            os.makedirs(art_dir, exist_ok=True)
            roster = read_jsonl(os.path.join(fusion, 'artists.jsonl'))
            self._roster_by_name = {r['artist']: r for r in roster}
            meta = read_meta(fusion)
            mbid_catalog = load_mbid_catalog(self._catalog_dir)
            completed = set(st['completed'])
            ps = st['per_step']
            work = getattr(self, '_work', None) or {}
            art_tried = set(st.get('art_tried') or [])
            total_roster = len(roster)
            for rec in roster:
                if self._stop.is_set():
                    self._log(f'stop requested — halting at {st["done"]}/{st["total"]} '
                              '(remaining artists untouched)')
                    break
                name = rec['artist']
                if name in completed:
                    continue
                needs = work.get(name)
                if needs is None:
                    continue  # not in this run's work set
                t0 = time.time()
                if needs.get('art'):
                    st['current'] = {'artist': name, 'step': 'art'}
                    self._publish()
                    got = self._step_art(rec, meta, art_dir, mbid_catalog)
                    ps['art']['done'] += 1
                    ps['art']['ok' if got else 'missing'] += 1
                    art_tried.add(name)
                    st['art_tried'] = sorted(art_tried)
                    self._publish()

                st['current'] = {'artist': name, 'step': 'links'}
                self._publish()
                res = self._step_links(name, meta)
                ps['links']['done'] += 1
                if res == 'ok':
                    ps['links']['ok'] += 1
                elif res == 'skipped':
                    ps['links']['skipped'] += 1
                # 'error' keeps the previous sidecar record — counted in done
                # only; the next run will re-fetch it.
                self._publish()

                st['current'] = {'artist': name, 'step': 'about'}
                self._publish()
                res = self._step_about(name, meta)
                ps['about']['done'] += 1
                if res == 'ok':
                    ps['about']['ok'] += 1
                elif res == 'skipped':
                    ps['about']['skipped'] += 1

                completed.add(name)
                st['completed'] = list(completed)
                st['done'] = len(completed)
                # EMA of per-artist wall time (the ETA basis)
                dt = time.time() - t0
                self._ema = dt if self._ema is None else 0.7 * self._ema + 0.3 * dt
                st['current'] = {'artist': name, 'step': 'done'}
                self._log(f'{name}: done in {dt:.1f}s ({st["done"]}/{st["total"]})')
                self._publish()
                time.sleep(ARTIST_DELAY_S)  # polite pause; stop is checked next loop
        except Exception as e:
            traceback.print_exc()
            self._err(f'worker crashed: {type(e).__name__}: {e}')
        finally:
            st['running'] = False
            st['finished'] = time.time()
            st['current'] = None
            st['eta_s'] = 0.0 if st['done'] >= st['total'] else None
            self._log(f'finished: {st["done"]}/{st["total"]} artists provisioned')
            self._publish()


# ----------------------------------------------------------------- API -----

WORKER = ProvisionWorker()


def start(data_dir, catalog_dir, llm_api='', llm_model=''):
    """Start (or resume) the single-flight run. False when already running."""
    return WORKER.start(data_dir, catalog_dir, llm_api, llm_model)


def stop():
    WORKER.stop()


def status(data_dir=None):
    return WORKER.status(data_dir)


# ------------------------------------------------------------------- CLI ---

def main():
    ap = argparse.ArgumentParser(
        description='First-run provisioning: art + links + about for the fusion roster')
    ap.add_argument('--catalog', default=os.environ.get('CATALOG_DIR') or os.path.dirname(HERE))
    ap.add_argument('--data', default=os.environ.get('DATA_DIR') or os.path.join(HERE, 'data'))
    ap.add_argument('--llm-api', default=os.environ.get('LLM_API', ''))
    ap.add_argument('--llm-model', default=os.environ.get('LLM_MODEL', 'qwen4-35b-a3b'))
    a = ap.parse_args()
    if not start(a.data, a.catalog, a.llm_api, a.llm_model):
        print('provisioning is already running — waiting for it to finish', flush=True)
    while WORKER.running():
        time.sleep(2)
        st = status()
        cur = st.get('current')
        print(f'  {st["done"]}/{st["total"]} done · art {st["per_step"]["art"]["done"]} · '
              f'links {st["per_step"]["links"]["done"]} · about {st["per_step"]["about"]["done"]} '
              f'· eta {st["eta_s"]} · current: {cur}', flush=True)
    st = status()
    ps = st['per_step']
    print('\n=== provision report ===')
    print(f'{st["done"]}/{st["total"]} artists provisioned')
    print(f'  art:   ok {ps["art"]["ok"]}   missing {ps["art"]["missing"]}')
    print(f'  links: ok {ps["links"]["ok"]}   skipped {ps["links"]["skipped"]}')
    print(f'  about: ok {ps["about"]["ok"]}   skipped {ps["about"]["skipped"]}')
    if st['errors']:
        print(f'{len(st["errors"])} errors:')
        for e in st['errors']:
            print(f'  - {e}')
    print('coverage:', json.dumps(coverage(a.catalog)))


if __name__ == '__main__':
    main()
