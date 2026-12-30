#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Build the public-release catalog subset (the nerdcore + steampunk roster).

Selection rule:
  family contains 'steampunk'
  OR 'nerdcore' in style or family (case-insensitive)
  OR family contains any of 'hip hop' / 'hip-hop' / 'rap'

Writes <out>/fusion/:
  artists.jsonl      the selected records, unchanged
  artist_meta.jsonl  the matching sidecar records (each carries its
                     comma-credit members)
  tracks.jsonl       the tracks of the selected artists
  pairings.jsonl     recomputed with add_artist.compute_pairings(selected)
  plus the csv mirrors of all four (add_artist.write_csv).

art/ is deliberately NOT copied: the release ships with no art, and the
first-run provisioning loader (webapp/provision.py) fetches each cover on
demand.

Idempotent: <out> is created when missing and every file is written
atomically (tmp + os.replace), so re-running after a catalog change simply
replaces the subset.

The publish step — a fresh repo with a single squashed commit of the scrubbed
tree — is `webapp/publish_repo.py` (manual: `python3 webapp/publish_repo.py`).

Usage:
  python3 webapp/build_release.py [--catalog DIR] [--out DIR]
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from add_artist import compute_pairings, read_jsonl, write_csv, write_jsonl

FAMILY_HIP_HOP = {'hip hop', 'hip-hop', 'rap'}
# private listening-history identifiers from the operator's playlists must
# never reach a public release snapshot
PRIVATE_KEYS = {'rows', 'row_id', 'n', 'added', 'scope'}


def scrub(obj):
    if isinstance(obj, dict):
        return {k: scrub(v) for k, v in obj.items() if k not in PRIVATE_KEYS}
    if isinstance(obj, list):
        return [scrub(v) for v in obj]
    return obj


def is_release_artist(rec):
    fam = [str(f).lower() for f in (rec.get('family') or [])]
    style = str(rec.get('style') or '').lower()
    if 'steampunk' in fam:
        return True
    if any('nerdcore' in f for f in fam) or 'nerdcore' in style:
        return True
    return any(f in FAMILY_HIP_HOP for f in fam)


def read_meta_records(path, names):
    """The sidecar records for the selected artists only (skipping corrupt
    lines the way add_artist.read_meta does)."""
    out = []
    if not os.path.isfile(path):
        return out
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                r = json.loads(line)
            except ValueError:
                continue
            if r.get('artist') in names:
                out.append(r)
    return out


def main():
    ap = argparse.ArgumentParser(description='Build the public-release catalog subset')
    ap.add_argument('--catalog',
                    default=os.environ.get('CATALOG_DIR') or os.path.dirname(HERE))
    ap.add_argument('--out', default='release')
    a = ap.parse_args()

    src = os.path.join(a.catalog, 'fusion')
    artists = read_jsonl(os.path.join(src, 'artists.jsonl'))
    selected = [scrub(r) for r in artists if is_release_artist(r)]
    if not selected:
        raise SystemExit('release subset is empty — the selection rule matched nothing')
    names = {r['artist'] for r in selected}

    tracks = [scrub(t) for t in read_jsonl(os.path.join(src, 'tracks.jsonl'))
              if t['artist'] in names]
    meta = [scrub(m) for m in read_meta_records(os.path.join(src, 'artist_meta.jsonl'), names)]
    pairs = compute_pairings(selected)

    out = os.path.join(a.out, 'fusion')
    os.makedirs(out, exist_ok=True)
    write_jsonl(os.path.join(out, 'artists.jsonl'), selected)
    write_jsonl(os.path.join(out, 'artist_meta.jsonl'), meta)
    write_jsonl(os.path.join(out, 'tracks.jsonl'), tracks)
    write_jsonl(os.path.join(out, 'pairings.jsonl'), pairs)
    write_csv(os.path.join(out, 'artists.csv'), selected)
    write_csv(os.path.join(out, 'artist_meta.csv'), meta)
    write_csv(os.path.join(out, 'tracks.csv'), tracks)
    write_csv(os.path.join(out, 'pairings.csv'), pairs)

    print(f'selected {len(selected)} of {len(artists)} artists:')
    for r in selected:
        print(f'  - {r["artist"]}')
    assert len(selected) > 0
    counts = [('artists.jsonl', len(selected)),
              ('artist_meta.jsonl', len(meta)),
              ('tracks.jsonl', len(tracks)),
              ('pairings.jsonl', len(pairs))]
    print(f'\nwrote {os.path.abspath(out)}:')
    for fn, n in counts:
        print(f'  - {fn}: {n} records  (+ {fn.replace(".jsonl", ".csv")} mirror)')
    print('note: art/ was NOT copied — the release ships with no art; the '
          'first-run provisioning loader (webapp/provision.py) fetches covers on demand.')
    print('note: the publish step (fresh repo, single squashed commit) is '
          'webapp/publish_repo.py.')


if __name__ == '__main__':
    main()
