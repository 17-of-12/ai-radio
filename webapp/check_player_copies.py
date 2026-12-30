#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Check the player-info copies against recorded expected checksums.

The ai-radio repo ships webapp/radio/player-info.{js,css}; the dev manifest
may also record an operator's separate static player copy (for example a
frozen public station directory). Each manifest entry records expected sha256
values so an accidental overwrite/change is caught; run with --update after an
intentional change. An optional copy entry is skipped when its source
directory is not present on this machine. The public release ships only the
ai-radio entry.
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
MANIFEST = os.path.join(HERE, 'player_copies.json')
FILES = ('player-info.js', 'player-info.css')


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()


def load_manifest():
    try:
        with open(MANIFEST, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return {'copies': {}}


def copy_entries(manifest):
    copies = manifest.setdefault('copies', {})
    copies.setdefault('ai-radio', {
        'dir': 'webapp/radio',
        'expected': {name: '' for name in FILES},
    })
    return list(copies.items())


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    update = '--update' in argv
    manifest = load_manifest()
    errors = []
    changed = False
    for label, spec in copy_entries(manifest):
        must_exist = (label == 'ai-radio')
        base = spec['dir']
        if not os.path.isabs(base):
            base = os.path.join(REPO, base)
        if not os.path.isdir(base):
            if must_exist:
                errors.append(f'{label}: missing directory {base}')
            else:
                print(f'{label}: source dir not present ({base}) — skipped')
            continue
        for name in FILES:
            path = os.path.join(base, name)
            if not os.path.isfile(path):
                errors.append(f'{label}: missing {path}')
                continue
            got = sha256(path)
            want = (spec.get('expected') or {}).get(name, '')
            if update:
                if spec['expected'].get(name) != got:
                    spec['expected'][name] = got
                    changed = True
            elif want and got != want:
                errors.append(f'{label}/{name}: sha256 {got} != expected {want}')
            elif not want:
                errors.append(f'{label}/{name}: no expected checksum recorded '
                              '(run check_player_copies.py --update)')
            else:
                print(f'ok  {label}/{name} {got[:12]}…')
    if update:
        with open(MANIFEST, 'w', encoding='utf-8') as f:
            json.dump(manifest, f, indent=2, sort_keys=True)
            f.write('\n')
        print('updated', MANIFEST)
    for e in errors:
        print('FAIL', e, file=sys.stderr)
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
