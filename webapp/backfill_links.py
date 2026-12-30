#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Backfill fusion/artist_meta.jsonl link data for the whole fusion roster.

Resumable: the sidecar is the checkpoint. Artists already in it are skipped
(negative results are cached); --retry-missing re-attempts not_found/error
records; meta_source 'manual' is never touched. --only NAME... targets exact
roster names (re-fetched even when already in the sidecar — still never manual).

Per artist: MusicBrainz search (score>=85 guard, browser UA, 1.1 s between MB
calls, 429/503 backoff in _mb_json) -> url-rels -> wikidata enwiki sitelink;
the gated Wikipedia search is a last resort. Comma credits additionally fetch
one record per member (a real collision hazard — the final report lists every
ambiguous match: score < 100 or more than one exact-name hit).

The sidecar is rewritten atomically after every artist. Final report:
ok / not_found / error counts, not-found names, ambiguous matches.

Usage:
  python3 webapp/backfill_links.py [--catalog DIR] [--retry-missing] [--only NAME ...]
The desk refreshes sidecar metadata on catalog reads; restarting is not required (stop it before running a batch if you want no concurrent writers).
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import add_artist
from add_artist import fetch_links, read_meta, write_meta


def member_record(comp, m, prev=None):
    """New member fetch fields; keeps any fields the previous record carried
    (about/about_source from write_about.py, ...) so re-fetches never wipe them."""
    rec = dict(prev) if prev else {}
    rec.update({
        'artist': comp,
        'mbid': m.get('mbid') or '',
        'links': m.get('links') or {},
        'mb_status': m.get('mb_status') or 'not_found',
        'score': m.get('score'),
        'type': m.get('type') or '',
        'disambig': m.get('disambig') or '',
        'ambiguous': bool(m.get('ambiguous')),
    })
    return rec


def fetch_artist(name, old):
    """fetch_links for one artist; comma credits also fetch their members.
    A member re-fetch that errors never clobbers previously good member data
    (same keep-previous semantics as the top-level error path)."""
    res = fetch_links(name, (old or {}).get('mbid') or None)
    members = []
    if ',' in name:
        old_members = {m.get('artist'): m for m in (old or {}).get('members') or []}
        for comp in [c.strip() for c in name.split(',') if c.strip()]:
            time.sleep(1.1)
            m = fetch_links(comp)
            prev = old_members.get(comp)
            new = member_record(comp, m, prev)
            if new['mb_status'] == 'error' and prev and prev.get('mb_status') != 'error':
                new = dict(prev)  # transient 503 burst on retry: keep the good record
            members.append(new)
    return res, members


def main():
    ap = argparse.ArgumentParser(description='Backfill artist links into fusion/artist_meta.jsonl')
    ap.add_argument('--catalog',
                    default=os.environ.get('CATALOG_DIR')
                    or os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--retry-missing', action='store_true',
                    help='re-attempt not_found/error records (never meta_source manual)')
    ap.add_argument('--only', nargs='*', default=None, metavar='NAME',
                    help='only these exact roster names (re-fetched even if already in the sidecar)')
    a = ap.parse_args()

    fusion = os.path.join(a.catalog, 'fusion')
    roster = add_artist.read_jsonl(os.path.join(fusion, 'artists.jsonl'))
    names = [x['artist'] for x in roster]
    if a.only is not None:
        wanted = set(a.only)
        for n in wanted:
            if n not in set(names):
                print(f'warning: not in roster, ignored: {n}')
        names = [n for n in names if n in wanted]
    if not names:
        print('nothing to do (empty roster or --only matched nothing)')
        return

    meta = read_meta(fusion)
    todo, skipped = [], 0
    for n in names:
        rec = meta.get(n)
        if rec and rec.get('meta_source') == 'manual':
            skipped += 1
            continue
        if rec and a.only is None and not (a.retry_missing and rec.get('mb_status') in ('not_found', 'error')):
            skipped += 1
            continue
        todo.append(n)
    print(f'{len(names)} selected: {len(todo)} to fetch, {skipped} skipped (sidecar/manual)', flush=True)

    counts = {'ok': 0, 'not_found': 0, 'error': 0}
    not_found, ambiguous = [], []
    t0 = time.time()
    for i, n in enumerate(todo, 1):
        old = meta.get(n)
        try:
            res, members = fetch_artist(n, old)
        except Exception as e:  # fetch_links should not raise; never lose the batch
            print(f'[{i}/{len(todo)}] {n} -> EXCEPTION {type(e).__name__}: {e} (kept previous record)', flush=True)
            counts['error'] += 1
            continue
        status = res.get('mb_status') or 'error'
        if status == 'error' and old:
            print(f'[{i}/{len(todo)}] {n} -> error (kept previous record)', flush=True)
            counts['error'] += 1
            continue
        rec = {
            'artist': n,
            'mbid': res.get('mbid') or (old or {}).get('mbid') or '',
            'links': res.get('links') or {},
            'members': members if ',' in n else (old or {}).get('members') or [],
            'about': (old or {}).get('about', ''),
            'about_source': (old or {}).get('about_source', ''),
            'mb_status': status,
            'fetched': time.time(),
            'meta_source': 'backfill',
        }
        for k in ('score', 'type', 'disambig', 'ambiguous'):
            if res.get(k) is not None:
                rec[k] = res[k]
        meta[n] = rec
        write_meta(fusion, list(meta.values()))  # atomic checkpoint after each artist
        counts[status] += 1
        got = [k for k in rec['links'] if rec['links'][k]]
        tag = f' members={len(members)}' if members else ''
        print(f'[{i}/{len(todo)}] {n} -> {status} ({", ".join(got) or "no links"}{tag})', flush=True)
        if status == 'not_found':
            not_found.append(n)
        if res.get('ambiguous'):
            ambiguous.append((n, res.get('score'), res.get('disambig')))
        for m in members:
            if m['mb_status'] == 'not_found':
                not_found.append(f'{m["artist"]}  (member of {n})')
            if m.get('ambiguous'):
                ambiguous.append((f'{m["artist"]}  (member of {n})', m.get('score'), m.get('disambig')))

    dt = (time.time() - t0) / 60
    print('\n=== backfill report ===')
    print(f'fetched {sum(counts.values())} artists in {dt:.1f} min')
    print(f'ok: {counts["ok"]}   not_found: {counts["not_found"]}   error: {counts["error"]}')
    if not_found:
        print('not found:')
        for n in not_found:
            print(f'  - {n}')
    if ambiguous:
        print('ambiguous matches (score < 100 or >1 exact-name hit) — review before trusting:')
        for n, sc, dis in ambiguous:
            print(f'  - {n}  (score={sc}, disambig={dis!r})')
    else:
        print('no ambiguous matches')
    print('note: the desk refreshes sidecar metadata on catalog reads (no restart needed)')


if __name__ == '__main__':
    main()
