#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Write stored 'about' writeups for the artist link sidecar (offline batch).

For every sidecar record in fusion/artist_meta.jsonl (and every member of a
comma credit) that lacks an about, prompt the LLM backend (LLM_API,
OpenAI-compatible /v1/chat/completions) with the artist's own catalog fields
(artist, style, caption, trait axes, titles[:8], evidence.fact). The writeup
is 2-3 sentences, 200-450 chars, may name the artist, and must not invent
biography absent from evidence.fact. about_source is 'llm' on success and
'derived' (mechanical fallback) when the LLM fails. --force regenerates
existing llm/derived writeups; meta_source 'manual' records (and members) are
skipped. Requests run sequentially — the LLM box is single-vendor.

The sidecar is rewritten atomically after every record. Never touches
artists.jsonl.

Usage:
  python3 webapp/write_about.py [--catalog DIR] [--force] [--only NAME ...] [--llm-api URL]
Restart the desk service afterwards (CATALOG is loaded once at import).
"""
import argparse
import json
import os
import re
import sys
import time
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import add_artist
from add_artist import read_jsonl, read_meta, write_meta

ABOUT_SYSTEM = (
    'You write short artist writeups for a music-radio app. Reply with 2-3 plain '
    'sentences, 200-450 characters, no line breaks, no quotation marks, no heading. '
    'You may name the artist. Describe who the artist is and how their music sounds, '
    'using ONLY the provided fields (style, caption, trait axes, track titles, '
    'evidence). Never invent biography, dates, awards or history that is not stated '
    'in evidence_fact; when evidence_fact is empty, write only about the music '
    'itself. Output only the writeup.')


def llm_about(info, llm_api, llm_model, instruction=''):
    """One LLM call; raises on failure or empty content."""
    if not llm_api:
        raise RuntimeError('LLM backend not configured (set LLM_API)')
    body = {
        'model': llm_model,
        'max_tokens': 260,
        'temperature': 0.7,
        'chat_template_kwargs': {'enable_thinking': False},
        'messages': [
            {'role': 'system', 'content': ABOUT_SYSTEM + instruction},
            {'role': 'user', 'content': json.dumps(info, ensure_ascii=False)},
        ],
    }
    req = urllib.request.Request(llm_api.rstrip('/') + '/v1/chat/completions',
                                 data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=120) as r:
        d = json.loads(r.read())
    text = (d['choices'][0]['message'].get('content') or '').strip()
    text = ' '.join(text.split())
    if text.startswith('```'):
        text = re.sub(r'^```[a-z]*\s*|\s*```$', '', text).strip()
    text = re.sub(r'^(writeup|about)\s*:\s*', '', text, flags=re.I).strip().strip('"').strip()
    if not text:
        raise RuntimeError('llm returned empty content')
    if len(text) > 450:
        text = text[:450]
        text = text[:text.rfind(' ')].rstrip('.,;: ') + '.'
    return text


MEMBER_INSTRUCTION = (
    ' The artist field is one component of a multi-artist credit. If it does not '
    'read like a musical act (for example a place, a studio or a person\'s name), '
    'the writeup must say only that it is part of this collaboration\'s credit and '
    'describe the collaboration\'s music; never describe the name as if it were a '
    'band in its own right.')


def record_info(name, rec, roster_rec):
    r = roster_rec or {}
    return {
        'artist': name,
        'style': r.get('style') or '',
        'caption': r.get('caption') or '',
        'family': r.get('family') or [],
        'instruments': r.get('instruments') or [],
        'voice': r.get('voice') or [],
        'groove': r.get('groove') or [],
        'color': r.get('color') or [],
        'titles': (r.get('titles') or [])[:8],
        'evidence_fact': (r.get('evidence') or {}).get('fact', ''),
    }


def member_info(mname, pname, roster_rec):
    r = roster_rec or {}
    return {
        'artist': mname,
        'note': f'member of the {pname} credit',
        'style': r.get('style') or '',
        'caption': r.get('caption') or '',
        'titles': (r.get('titles') or [])[:8],
        'evidence_fact': (r.get('evidence') or {}).get('fact', ''),
    }


def derived_record_about(name, rec, roster_rec):
    """Mechanical fallback: style + caption, truncated. No LLM, no invention.
    Captions already open with the style label (CAPTION_SPEC), so don't double it."""
    r = roster_rec or {}
    style = ' '.join((r.get('style') or '').split())
    cap = ' '.join((r.get('caption') or '').split())
    if style and cap and cap.lower().startswith(style.lower()):
        text = cap
    elif style and cap:
        text = f'{style}: {cap}'
    elif cap:
        text = cap
    else:
        text = f'{name} — no style or caption recorded in the catalog.'
    return text[:450]


def derived_member_about(mname, pname, roster_rec):
    r = roster_rec or {}
    style = ' '.join((r.get('style') or '').split())
    text = f'{mname}, a member of the {pname} collaboration.'
    if style:
        text += f' {style}.'
    return text[:450]


def write_one(name, info_fn, derived_fn, llm_api, llm_model, instruction=''):
    """Returns (about, about_source). Without an LLM configured the writeup is
    the mechanical 'derived' fallback — a graceful skip, not an error."""
    if not llm_api:
        print('    llm not configured (set LLM_API) — mechanical fallback', flush=True)
        return derived_fn(), 'derived'
    try:
        return llm_about(info_fn(), llm_api, llm_model, instruction), 'llm'
    except Exception as e:
        print(f'    llm failed ({type(e).__name__}: {e}) — mechanical fallback', flush=True)
        return derived_fn(), 'derived'


def main():
    ap = argparse.ArgumentParser(description='Write stored about writeups for the artist sidecar')
    ap.add_argument('--catalog',
                    default=os.environ.get('CATALOG_DIR')
                    or os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--force', action='store_true', help='regenerate existing llm/derived writeups')
    ap.add_argument('--only', nargs='*', default=None, metavar='NAME',
                    help='only these exact sidecar names')
    ap.add_argument('--llm-api', default=os.environ.get('LLM_API', ''))
    ap.add_argument('--llm-model', default=os.environ.get('LLM_MODEL', 'qwen4-35b-a3b'))
    a = ap.parse_args()

    fusion = os.path.join(a.catalog, 'fusion')
    meta = read_meta(fusion)
    if not meta:
        print(f'no sidecar at {os.path.join(fusion, "artist_meta.jsonl")} — run backfill_links.py first')
        sys.exit(1)
    roster = {r['artist']: r for r in read_jsonl(os.path.join(fusion, 'artists.jsonl'))}

    names = list(meta.keys())
    if a.only is not None:
        wanted = set(a.only)
        for n in wanted:
            if n not in meta:
                print(f'warning: not in sidecar, ignored: {n}')
        names = [n for n in names if n in wanted]

    counts = {'llm': 0, 'derived': 0, 'skipped': 0}
    t0 = time.time()
    for i, name in enumerate(names, 1):
        rec = meta[name]
        if rec.get('meta_source') == 'manual':
            counts['skipped'] += 1
            print(f'[{i}/{len(names)}] {name} -> skipped (manual)', flush=True)
            continue
        changed = False
        roster_rec = roster.get(name)
        if not rec.get('about') or a.force:
            about, src = write_one(
                name,
                lambda: record_info(name, rec, roster_rec),
                lambda: derived_record_about(name, rec, roster_rec),
                a.llm_api, a.llm_model)
            rec['about'] = about
            rec['about_source'] = src
            counts[src] += 1
            changed = True
            print(f'[{i}/{len(names)}] {name} -> {src} ({len(about)} ch)', flush=True)
        for m in rec.get('members') or []:
            if m.get('about_source') == 'manual':
                continue
            if not m.get('about') or a.force:
                mname = m.get('artist') or ''
                about, src = write_one(
                    mname,
                    lambda: member_info(mname, name, roster_rec),
                    lambda: derived_member_about(mname, name, roster_rec),
                    a.llm_api, a.llm_model, MEMBER_INSTRUCTION)
                m['about'] = about
                m['about_source'] = src
                counts[src] += 1
                changed = True
                print(f'[{i}/{len(names)}]   member {mname} -> {src} ({len(about)} ch)', flush=True)
        if changed:
            write_meta(fusion, list(meta.values()))  # atomic checkpoint after each record

    dt = (time.time() - t0) / 60
    print('\n=== write_about report ===')
    print(f'{len(names)} sidecar records in {dt:.1f} min: '
          f'llm {counts["llm"]}, derived {counts["derived"]}, skipped(manual) {counts["skipped"]}')
    print('note: restart the desk service to pick up the sidecar (CATALOG loads at import)')


if __name__ == '__main__':
    main()
