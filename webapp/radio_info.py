#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Build radio-info.json for a static AI Fusion Radio page.

Reads the page's own MP3 ID3 tags (via ffprobe) plus the page's playlist.js,
and merges the ai-radio artist catalog (fusion/artists.jsonl) with the link
sidecar (fusion/artist_meta.jsonl) so the player's info overlay has per-track
metadata (job_id, seed, steps, caption, lyrics) and per-artist attribution
(style, about, links, comma-credit members).

Resolution follows the desk's merge (server.load_catalog): exact artist name
against the catalog first, sidecar merged on top; a comma credit that is not
itself a catalog record is split into components, each resolved against the
catalog and/or the sidecar's members[]; unknown names become name-only stubs.

The src keys use the same normalisation as player-info.js:
    norm(src) = decodeURIComponent(src).replace(/^\\.\\//, '')

Usage:
    python3 webapp/radio_info.py --radio-dir /path/to/radio
    # writes /path/to/radio/radio-info.json (atomic tmp + os.replace)

Also importable: build_info(radio_dir, catalog_dir=None, out_path=None).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
from urllib.parse import unquote

FUSION_RE = re.compile(r'window\.FUSION_PLAYLIST\s*=\s*')
FFPROBE_TIMEOUT = 60


def norm_src(src: str) -> str:
    """Same rule as player-info.js norm(): decode, then strip one leading ./"""
    s = unquote(str(src or ''))
    return s[2:] if s.startswith('./') else s


def load_playlist(path: str):
    """Parse `window.FUSION_PLAYLIST = [ ... ];` — a plain JSON literal."""
    with open(path, encoding='utf-8') as f:
        text = f.read()
    m = FUSION_RE.search(text)
    if not m:
        raise ValueError(f'{path}: window.FUSION_PLAYLIST not found')
    start = text.find('[', m.end())
    if start == -1:
        raise ValueError(f'{path}: playlist array not found')
    depth, in_str, esc = 0, False, False
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if esc:
                esc = False
            elif ch == '\\':
                esc = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == '[':
            depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0:
                arr = json.loads(text[start:i + 1])
                if not isinstance(arr, list):
                    raise ValueError(f'{path}: playlist is not a JSON array')
                return arr
    raise ValueError(f'{path}: unbalanced playlist array')


def load_catalog(catalog_dir: str):
    """Load artists.jsonl + artist_meta.jsonl and index every sidecar member."""
    artists = {}
    with open(os.path.join(catalog_dir, 'artists.jsonl'), encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if line:
                rec = json.loads(line)
                if rec.get('artist'):
                    artists[rec['artist']] = rec
    meta = {}
    meta_path = os.path.join(catalog_dir, 'artist_meta.jsonl')
    if os.path.exists(meta_path):
        with open(meta_path, encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line:
                    rec = json.loads(line)
                    if rec.get('artist'):
                        meta[rec['artist']] = rec
    members_exact: dict = {}
    members_fold: dict = {}
    for rec in meta.values():
        for m in rec.get('members') or []:
            name = (m or {}).get('artist')
            if name:
                members_exact.setdefault(name, m)
                members_fold.setdefault(name.casefold(), m)
    # casefold indexes so an ID3 credit like "Steam powered giraffe" still
    # matches the catalog's "Steam Powered Giraffe"
    artists_fold = {k.casefold(): v for k, v in artists.items()}
    meta_fold = {k.casefold(): v for k, v in meta.items()}
    return artists, meta, members_exact, members_fold, artists_fold, meta_fold


def probe_tags(radio_dir: str, rel_src: str) -> dict:
    """ID3 tags via ffprobe; {} if the file is missing or ffprobe fails."""
    base = os.path.realpath(radio_dir)
    path = os.path.realpath(os.path.join(base, rel_src))
    if path != base and not path.startswith(base + os.sep):
        print(f'  warning: {rel_src} escapes {radio_dir} — refused', file=sys.stderr)
        return {}
    if not os.path.isfile(path):
        print(f'  warning: {rel_src} not found under {radio_dir}', file=sys.stderr)
        return {}
    try:
        p = subprocess.run(
            ['ffprobe', '-v', 'quiet', '-print_format', 'json', '-show_format', path],
            capture_output=True, text=True, timeout=FFPROBE_TIMEOUT)
        data = json.loads(p.stdout or '{}')
    except (subprocess.SubprocessError, ValueError, OSError) as e:
        print(f'  warning: ffprobe failed for {rel_src}: {e}', file=sys.stderr)
        return {}
    tags = (data.get('format') or {}).get('tags') or {}
    return {k: (v if isinstance(v, str) else str(v)) for k, v in tags.items()}


def _as_int(v):
    try:
        return int(str(v).strip())
    except (TypeError, ValueError):
        return None


def _as_float(v):
    try:
        return float(str(v).strip())
    except (TypeError, ValueError):
        return None


class Resolver:
    def __init__(self, catalog_dir: str):
        (self.artists, self.meta, self.m_exact, self.m_fold,
         self.a_fold, self.meta_fold) = load_catalog(catalog_dir)

    def stub(self, name: str, role: str) -> dict:
        return {'name': name, 'role': role, 'style': '', 'about': '',
                'links': {}, 'members': []}

    def resolve(self, name: str, role: str):
        """Resolve one display credit to an artists[] record (never raises)."""
        name = (name or '').strip()
        if not name:
            return None
        rec = self.artists.get(name)
        m = self.meta.get(name)
        if rec is None and m is None:
            # casefold fallback (ID3 credits are not consistently cased)
            rec = self.a_fold.get(name.casefold())
            m = self.meta_fold.get(name.casefold())
        if rec is not None or m is not None:
            # exact name (catalog and/or sidecar) — the desk's merge
            disp = (rec or m).get('artist') or name
            return {
                'name': disp,
                'role': role,
                'style': (rec or {}).get('style') or '',
                'about': (m or {}).get('about') or '',
                'links': (m or {}).get('links') or {},
                'members': (m or {}).get('members') or [],
            }
        if ',' in name:
            # comma credit not in the catalog: resolve each component against
            # the catalog and/or the sidecar's members[]
            members = []
            for comp in (c.strip() for c in name.split(',')):
                if not comp:
                    continue
                cat = self.artists.get(comp)
                mem = self.m_exact.get(comp) or self.m_fold.get(comp.casefold())
                members.append({
                    'name': comp,
                    'style': (cat or {}).get('style') or '',
                    'about': (mem or {}).get('about') or '',
                    'links': (mem or {}).get('links') or {},
                    'members': [],
                })
            return {'name': name, 'role': role, 'style': '', 'about': '',
                    'links': {}, 'members': members}
        return self.stub(name, role)


def build_track(entry: dict, radio_dir: str, resolver: Resolver) -> dict:
    src = entry.get('src') or ''
    tags = probe_tags(radio_dir, norm_src(src))
    duration = _as_float(tags.get('duration_sec'))
    if duration is None:
        duration = _as_float(entry.get('duration'))
    artists = []
    for name, role in ((tags.get('artist_a'), 'a'), (tags.get('artist_b'), 'b')):
        rec = resolver.resolve(name or '', role)
        if rec is not None:
            artists.append(rec)
    title = tags.get('title') or entry.get('title') or ''
    return {
        'src': norm_src(src),
        'job_id': tags.get('job_id') or '',
        'title': title,
        'lead': tags.get('lead') or '',
        'duration_sec': duration,
        'seed': _as_int(tags.get('seed')),
        'steps': _as_int(tags.get('steps')),
        'caption': tags.get('caption') or '',
        'lyrics': tags.get('lyrics') or '',
        'artists': artists,
    }


def build_info(radio_dir: str, catalog_dir: str | None = None,
               out_path: str | None = None) -> dict:
    """Build radio-info.json for the radio page in radio_dir; return the doc."""
    radio_dir = os.path.abspath(radio_dir)
    playlist_path = os.path.join(radio_dir, 'playlist.js')
    entries = load_playlist(playlist_path)
    if catalog_dir is None:
        catalog_dir = os.path.join(
            os.path.dirname(os.path.abspath(__file__)), os.pardir, 'fusion')
    catalog_dir = os.path.abspath(catalog_dir)
    resolver = Resolver(catalog_dir)

    tracks = []
    for entry in entries:
        if not (entry or {}).get('src'):
            continue
        tracks.append(build_track(entry, radio_dir, resolver))

    doc = {'generated': int(time.time()), 'tracks': tracks}

    out_path = out_path or os.path.join(radio_dir, 'radio-info.json')
    out_path = os.path.abspath(out_path)
    tmp = f'{out_path}.tmp-{os.getpid()}'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
        f.write('\n')
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, out_path)
    return doc


def _link_count(links: dict) -> int:
    return sum(1 for v in (links or {}).values() if v)


def summarize(doc: dict) -> str:
    lines = [f"radio-info.json: {len(doc['tracks'])} tracks (generated {doc['generated']})"]
    resolved, stubs, stub_names = 0, 0, []
    for t in doc['tracks']:
        nlinks = 0
        roles = []
        for a in t['artists']:
            nlinks += _link_count(a.get('links'))
            for m in a.get('members') or []:
                nlinks += _link_count(m.get('links'))
            is_stub = not (a.get('style') or a.get('about') or a.get('links')
                           or a.get('members'))
            if is_stub:
                stubs += 1
                stub_names.append(a['name'])
            else:
                resolved += 1
            roles.append(f"{'stub' if is_stub else 'ok'}:{a.get('role')}={a['name']}")
        lines.append(f"  {t['src']}  links={nlinks}  " + '  '.join(roles))
    lines.append(f"artists: {resolved} resolved, {stubs} stubbed")
    if stub_names:
        lines.append('stubs (name-only, not in catalog/sidecar): '
                     + ', '.join(sorted(set(stub_names))))
    return '\n'.join(lines)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(
        description='Build radio-info.json from a radio page\'s MP3 tags + the ai-radio catalog.')
    ap.add_argument('--radio-dir', required=True,
                    help='directory holding tracks/*.mp3 and playlist.js')
    ap.add_argument('--catalog-dir', default=None,
                    help='catalog dir with artists.jsonl + artist_meta.jsonl '
                         '(default: ../fusion relative to this script)')
    ap.add_argument('--out', default=None,
                    help='output path (default: <radio-dir>/radio-info.json)')
    args = ap.parse_args(argv)
    doc = build_info(args.radio_dir, args.catalog_dir, args.out)
    print(summarize(doc))
    print(f'wrote {args.out or os.path.join(os.path.abspath(args.radio_dir), "radio-info.json")}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
