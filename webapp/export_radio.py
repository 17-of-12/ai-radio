#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Export finished music jobs into the app copy of the radio player.

Reads the job store (<data>/jobs.json) and writes, in <radio-dir>:
  tracks/<job_id> - Title-With-Dashes.mp3   (stable per-job name; spaces -> dashes)
  assets/covers/<job_id>.png                (the job's mashup cover, when it exists)
  playlist.js                               window.FUSION_PLAYLIST = [...]
  radio-info.json                           per-track metadata for the player overlay

Track filenames are stable and order-independent — they carry the job id, not
the playlist position, so reordering the playlist never renames files the
public player may be streaming. Order lives only in playlist.js and
radio-info.json.

Export is atomic and ordered: track/cover files are copied FIRST, then
playlist.js and radio-info.json are rewritten via tmp + os.replace, so the
page never sees a playlist entry whose files are missing. Every export
re-copies all tracks and removes stale files (only the exporter's own
job-id-named and legacy order-prefixed "NN - *.mp3" track patterns and
job-id-named covers are ever deleted; nothing else in the tree is touched).
The tracks/.keep empty-state marker is written only while the playlist is
empty and removed as soon as tracks return. Exporting ids against a missing
or empty jobs.json fails loudly instead of silently emptying the station.

radio-info.json is the public player metadata: src, job_id, title, lead,
duration_sec, seed, steps, caption, lyrics and artists (caption/lyrics are
deliberately published — the README tells operators to review them). Private
job fields are excluded: never label, prompt, cover_prompt_used, or anything
else from the job record.

Importable: export(job_ids, data_dir, catalog_dir, radio_dir)
CLI: python3 webapp/export_radio.py --data DIR --catalog DIR --radio-dir DIR [--jobs id1,id2]
     (--jobs omitted: the ordered ids come from <data>/radio_playlist.json)
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
import time
import urllib.parse

from radio_info import Resolver

# the server's job id shape: %Y%m%d-%H%M%S- + 6 hex chars
JOB_ID_RE = re.compile(r'^\d{8}-\d{6}-[0-9a-f]{6}$')
# the exporter's own track files: "<job_id> - Title-With-Dashes.mp3"
TRACK_FILE_RE = re.compile(r'^\d{8}-\d{6}-[0-9a-f]{6} - .+\.mp3$')
# legacy order-prefixed names from older exports ("01 - Title.mp3"): still
# cleaned up so re-running the exporter removes files it no longer produces
LEGACY_TRACK_FILE_RE = re.compile(r'^\d{2,} - .+\.mp3$')
# characters that cannot appear in a track filename
_UNSAFE = re.compile(r'[\\/:*?"<>|\x00-\x1f]')


class ExportError(Exception):
    """A clear, user-facing export failure (the CLI prints it and exits 1)."""


def job_title(job: dict) -> str:
    """label (if set), else the auto title, else 'A × B'."""
    t = (job.get('label') or job.get('title') or '').strip()
    if not t and job.get('a') and job.get('b'):
        t = f"{job['a']} × {job['b']}"
    return t or 'untitled'


def track_filename(job: dict, index: int = 0) -> str:
    # stable and order-independent: the job id, not the playlist position.
    # `index` is kept for call-site compatibility and deliberately ignored.
    jid = str(job.get('id') or '')
    if not JOB_ID_RE.fullmatch(jid):
        raise ExportError(f'refusing to export invalid job id {jid!r}')
    t = _UNSAFE.sub('', job_title(job)).replace(' ', '-').strip('-')
    stem = f'{jid} - {t or "untitled"}'
    # keep the filename well under the 255-byte filesystem limit (multibyte
    # labels can otherwise wedge every export with ENAMETOOLONG)
    raw = stem.encode('utf-8')
    if len(raw) > 180:
        stem = raw[:180].decode('utf-8', 'ignore').rstrip('- .')
    return f'{stem}.mp3'


def _load_jobs(data_dir: str) -> dict:
    path = os.path.join(data_dir, 'jobs.json')
    try:
        with open(path, encoding='utf-8') as f:
            jobs = json.load(f)
    except FileNotFoundError:
        return {}
    if not isinstance(jobs, dict):
        raise ExportError(f'{path}: not a job map')
    return jobs


def _atomic_write(path: str, text: str) -> None:
    tmp = f'{path}.tmp-{os.getpid()}'
    try:
        with open(tmp, 'w', encoding='utf-8') as f:
            f.write(text)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            try:
                os.remove(tmp)
            except OSError:
                pass


def _atomic_copy(src: str, dst: str) -> None:
    tmp = f'{dst}.tmp-{os.getpid()}'
    try:
        shutil.copy2(src, tmp)
        os.replace(tmp, dst)
    finally:
        if os.path.exists(tmp):
            try:
                os.remove(tmp)
            except OSError:
                pass


def _artist_string(job: dict, resolver=None) -> str:
    a, b = job.get('a') or '', job.get('b') or ''
    if resolver is not None:
        ra = resolver.resolve(a.strip(), 'a') if a else None
        rb = resolver.resolve(b.strip(), 'b') if b else None
        if ra and ra.get('name'):
            a = ra['name']
        if rb and rb.get('name'):
            b = rb['name']
    return f'{a} × {b}' if a and b else (a or b or 'ai-radio')


def export(job_ids, data_dir: str, catalog_dir: str, radio_dir: str) -> dict:
    """Copy the selected jobs' mp3s/covers into radio_dir and rewrite
    playlist.js + radio-info.json atomically. Returns the playlist entries."""
    job_ids = [str(x) for x in (job_ids or [])]
    jobs = _load_jobs(data_dir)

    # ---- validate first: fail loudly before touching anything
    if job_ids and not jobs:
        raise ExportError(
            f'{data_dir}/jobs.json is missing or empty — refusing to '
            f'export {len(job_ids)} tracks')
    selected = []
    for jid in job_ids:
        job = jobs.get(jid)
        if job is None:
            print(f'export: job {jid} not found in jobs.json — skipped', flush=True)
            continue
        if job.get('kind') != 'music' or job.get('status') != 'done':
            raise ExportError(
                f'job {jid} ({job_title(job)}) is not a finished music job '
                f'(kind={job.get("kind")}, status={job.get("status")})')
        src = os.path.join(data_dir, 'audio', jid + '.mp3')
        if not os.path.isfile(src):
            raise ExportError(
                f'job {jid} ({job_title(job)}) has no mp3 at {src} — '
                f'download it in the desk or call /api/audio/{jid}.mp3 first')
        selected.append(job)

    # ---- catalog dir: accept the repo root (fusion/ subdir) or the fusion dir
    cat = os.path.abspath(catalog_dir)
    if not os.path.isfile(os.path.join(cat, 'artists.jsonl')) \
            and os.path.isfile(os.path.join(cat, 'fusion', 'artists.jsonl')):
        cat = os.path.join(cat, 'fusion')
    resolver = Resolver(cat)

    radio_dir = os.path.abspath(radio_dir)
    tracks_dir = os.path.join(radio_dir, 'tracks')
    covers_dir = os.path.join(radio_dir, 'assets', 'covers')
    os.makedirs(tracks_dir, exist_ok=True)
    os.makedirs(covers_dir, exist_ok=True)

    # ---- copy tracks + covers FIRST
    entries, info_tracks, current_files, keep_covers = [], [], set(), set()
    for i, job in enumerate(selected):
        jid = job['id']
        fname = track_filename(job, i)
        _atomic_copy(os.path.join(data_dir, 'audio', jid + '.mp3'),
                     os.path.join(tracks_dir, fname))
        current_files.add(fname)
        title = job_title(job)
        cover = './assets/reactor.jpg'
        cover_src = os.path.join(data_dir, 'covers', jid + '.png')
        if os.path.isfile(cover_src):
            dst_cover = os.path.join(covers_dir, jid + '.png')
            _atomic_copy(cover_src, dst_cover)
            keep_covers.add(jid)
            try:
                stamp = int(os.path.getmtime(dst_cover))
            except OSError:
                stamp = int(time.time())
            cover = f'./assets/covers/{jid}.png?v={stamp}'
        entries.append({
            'title': title,
            'artist': _artist_string(job, resolver),
            'album': 'ai-radio fusion desk',
            'genre': '',
            'duration': job.get('duration_sec'),
            'src': urllib.parse.quote(f'./tracks/{fname}'),
            'cover': cover,
        })
        # public player metadata only (caption/lyrics are intentional; see docstring)
        info_tracks.append({
            # same quoted form as playlist.js so literal '%XX' in a title
            # decodes to the same key in both player-info.js and radio_info.py
            'src': urllib.parse.quote(f'./tracks/{fname}'),
            'job_id': jid,
            'title': title,
            'lead': job.get('lead') or '',
            'duration_sec': job.get('duration_sec'),
            'seed': job.get('seed'),
            'steps': job.get('steps') or 15,
            'caption': job.get('caption') or '',
            'lyrics': job.get('lyrics') or '',
            'artists': [],
        })
    for t in info_tracks:
        job = next(j for j in selected if j['id'] == t['job_id'])
        for name, role in ((job.get('a'), 'a'), (job.get('b'), 'b')):
            rec = resolver.resolve((name or '').strip(), role)
            if rec is not None:
                t['artists'].append(rec)

    # ---- remove stale exported files (only the exporter's own patterns)
    for fn in os.listdir(tracks_dir):
        p = os.path.join(tracks_dir, fn)
        if os.path.isfile(p) and fn not in current_files \
                and (TRACK_FILE_RE.match(fn) or LEGACY_TRACK_FILE_RE.match(fn)):
            os.remove(p)
    for fn in os.listdir(covers_dir):
        stem, ext = os.path.splitext(fn)
        if ext == '.png' and JOB_ID_RE.match(stem) and stem not in keep_covers:
            os.remove(os.path.join(covers_dir, fn))
    keep_path = os.path.join(tracks_dir, '.keep')
    if current_files:
        if os.path.isfile(keep_path):
            os.remove(keep_path)  # the empty-state marker must not linger
    else:
        _atomic_write(keep_path, '')  # keep the empty state

    # ---- rewrite playlist.js + radio-info.json LAST (atomic)
    _atomic_write(os.path.join(radio_dir, 'playlist.js'),
                  '// Generated by webapp/export_radio.py from the ai-radio job store.\n'
                  'window.FUSION_PLAYLIST = ' +
                  json.dumps(entries, ensure_ascii=False, indent=2) + ';\n')
    doc = {'generated': int(time.time()), 'tracks': info_tracks}
    _atomic_write(os.path.join(radio_dir, 'radio-info.json'),
                  json.dumps(doc, ensure_ascii=False, indent=1) + '\n')
    print(f'export: {len(entries)} tracks -> {radio_dir}', flush=True)
    return entries


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(
        description='Export finished music jobs into the app copy of the radio player.')
    ap.add_argument('--data', required=True, help='DATA_DIR with jobs.json, audio/, covers/')
    ap.add_argument('--catalog', required=True,
                    help='catalog dir (the repo root or the fusion/ dir with artists.jsonl)')
    ap.add_argument('--radio-dir', required=True, help='the webapp/radio dir to populate')
    ap.add_argument('--jobs', default=None,
                    help='comma-separated job ids in order (default: <data>/radio_playlist.json)')
    args = ap.parse_args(argv)
    if args.jobs:
        ids = [x.strip() for x in args.jobs.split(',') if x.strip()]
    else:
        pl = os.path.join(args.data, 'radio_playlist.json')
        if os.path.isfile(pl):
            with open(pl, encoding='utf-8') as f:
                ids = [str(x) for x in json.load(f)]
        else:
            ids = []
    try:
        export(ids, args.data, args.catalog, args.radio_dir)
    except ExportError as e:
        print(f'export failed: {e}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
