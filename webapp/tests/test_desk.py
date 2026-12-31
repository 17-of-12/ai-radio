#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Contract suite for the ai-radio desk server and the radio exporter.

Run through the entry point (from the repo root):

    python3 webapp/tests/run_all.py

run_all.py starts a throwaway desk server pointed at the throwaway backend
stubs (backends/stubs/serve.py) with every writable dir under a /tmp
scratch dir, then runs this module with unittest. The env contract:

    AIRADIO_BASE      base URL of the throwaway desk (http://127.0.0.1:PORT)
    AIRADIO_PASSWORD  the throwaway login password
    AIRADIO_API_TOKEN the throwaway API bearer token
    AIRADIO_REPO      repo root (catalog lives at <repo>/fusion)
    AIRADIO_SCRATCH   the /tmp scratch dir (this suite may write there)

What is pinned (invariants from AGENTS.md / BACKENDS.md, not snapshots of
current data):
  - auth: unauthenticated API reads are 401; login sets the session cookie;
    /api/me reports authed + password_set
  - catalog: every artist carries the merged link/about/members/mbid fields
    (the Roster setup contract) and at least one mbid is non-empty
  - /api/fusion/suggest: the mechanical draft is non-empty for the README
    pairing and mentions the partner's instrument (accordion)
  - render round-trip: POST /api/jobs/music -> job reaches 'done' with the
    queued->rendering->done timestamps and a real WAV at /api/audio/<id>.wav
  - radio publish: POST /api/radio/publish adds the job to the playlist, a
    second publish removes it
  - export (pure function): export() writes the tracks, playlist.js and
    radio-info.json per the documented formats, keeps the player's src
    normalisation rule (decodeURIComponent, drop leading './'), and never
    writes private job fields; exporting ids against a missing/empty
    jobs.json raises instead of emptying the station, and the tracks/.keep
    empty-state marker follows the playlist
  - static surfaces: /radio-inline.css serves as text/css with noindex,
    every local asset the desk page references resolves, and the generated
    CSS is in sync with the player CSS (scope_player_css.py --check)
  - HEAD: do_HEAD mirrors do_GET — same status and headers, no body
    (the 2026-12-28 fix for http.server's 501-on-HEAD)
  - public surfaces: / (login page) and /radio/ serve without a cookie

Python 3.9 stdlib only.
"""
import base64
import json
import socket
import os
import subprocess
import sys
import time
import unittest
import urllib.error
import urllib.parse
import urllib.request

BASE = os.environ['AIRADIO_BASE']
PASSWORD = os.environ['AIRADIO_PASSWORD']
API_TOKEN = os.environ['AIRADIO_API_TOKEN']
REPO = os.environ['AIRADIO_REPO']
SCRATCH = os.environ['AIRADIO_SCRATCH']

# webapp/ on the path so the exporter module is importable as a unit
sys.path.insert(0, os.path.join(REPO, 'webapp'))

import export_radio  # noqa: E402

# the same 1x1 PNG the backend stubs ship (public bytes, verified by the
# stub's import-time assert) — good enough as a synthetic cover
TINY_PNG_B64 = ('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAAC0lEQVR4nGP4/x8AAwAB'
                '//wl3FEAAAAASUVORK5CYII=')
FAKE_MP3 = b'\xff\xfb\x90\x00' + b'\x01' * 300  # frame header + filler bytes

COOKIE = None


def request(method, path, body=None, cookie=None, headers=None):
    """One HTTP round-trip. Returns (status, headers, body_bytes).

    4xx/5xx come back as values, not exceptions — the contract assertions
    read error statuses all the time.
    """
    req = urllib.request.Request(BASE + path, method=method)
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        req.add_header('Content-Type', 'application/json')
    if cookie:
        req.add_header('Cookie', cookie)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, data=data, timeout=60) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def setUpModule():
    global COOKIE
    st, hd, body = request('POST', '/api/login', {'password': PASSWORD})
    assert st == 200, f'login failed: HTTP {st} {body[:200]!r}'
    sc = hd.get('Set-Cookie', '')
    assert sc.startswith('radio_session='), f'login set no session cookie: {sc!r}'
    COOKIE = sc.split(';', 1)[0]


class DeskTests(unittest.TestCase):
    # rendered in test_04, consumed by test_05/test_07 (unittest runs
    # methods in sorted order, so the numeric prefixes fix the sequence)
    JID = None

    def test_01_auth(self):
        st, _, body = request('GET', '/api/catalog')
        self.assertEqual(st, 401)
        self.assertEqual(json.loads(body), {'error': 'auth required'})
        st, _, body = request('GET', '/api/me')
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body), {'authed': False, 'password_set': True})
        st, _, body = request('GET', '/api/me', cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body), {'authed': True, 'password_set': True})
        # logout revokes a session server-side and clears the cookie
        st, hd, _ = request('POST', '/api/login', {'password': PASSWORD})
        self.assertEqual(st, 200)
        sc = hd.get('Set-Cookie', '')
        self.assertIn('HttpOnly', sc)
        self.assertIn('SameSite=Lax', sc)
        c2 = sc.split(';', 1)[0]
        st, _, body = request('GET', '/api/me', cookie=c2)
        self.assertTrue(json.loads(body)['authed'])
        st, hd, _ = request('POST', '/api/logout', {}, cookie=c2)
        self.assertEqual(st, 200)
        self.assertIn('Max-Age=0', hd.get('Set-Cookie', ''))
        st, _, body = request('GET', '/api/me', cookie=c2)
        self.assertFalse(json.loads(body)['authed'])
        st, _, body = request('GET', '/api/me', cookie=COOKIE)
        self.assertTrue(json.loads(body)['authed'])
        # malformed login values are rejected cleanly (no compare_digest TypeError)
        for bad in (123, None, '\u00e9'):
            st, _, body = request('POST', '/api/login', {'password': bad})
            self.assertEqual(st, 401, f'bad password {bad!r} should be 401, got {st}')

    def test_02_catalog(self):
        st, _, body = request('GET', '/api/catalog', cookie=COOKIE)
        self.assertEqual(st, 200)
        doc = json.loads(body)
        arts = doc['artists']
        self.assertGreaterEqual(len(arts), 22,
                                'the catalog lost artists (release floor is 22)')
        nonempty_mbid = 0
        for a in arts:
            self.assertTrue(a.get('artist'), f'artist without a name: {a!r}')
            self.assertIsInstance(a.get('links'), dict, f'{a["artist"]}: no links')
            self.assertIsInstance(a.get('about'), str, f'{a["artist"]}: no about')
            self.assertIsInstance(a.get('members'), list, f'{a["artist"]}: no members')
            self.assertIsInstance(a.get('mbid'), str, f'{a["artist"]}: no mbid key')
            self.assertIsInstance(a.get('has_art'), bool, f'{a["artist"]}: no has_art')
            if a.get('mbid'):
                nonempty_mbid += 1
        self.assertGreaterEqual(nonempty_mbid, 1, 'no artist carries a MusicBrainz id')

    def test_03_fusion_suggest(self):
        st, _, body = request('POST', '/api/fusion/suggest',
                              {'a': 'The Stupendium', 'b': 'The Cog is Dead', 'lead': 'a'},
                              cookie=COOKIE)
        self.assertEqual(st, 200)
        draft = json.loads(body).get('draft') or ''
        self.assertGreaterEqual(len(draft), 20,
                                'mechanical draft is empty for the README pairing')
        self.assertIn('accordion', draft,
                      'draft does not mention the partner\'s accordion (README example)')

    def test_04_render_roundtrip(self):
        st, _, body = request('POST', '/api/jobs/music', {
            'caption': 'contract test render — mechanical waltz, no style claims',
            'duration_sec': 15, 'seed': 42, 'steps': 15,
            'label': 'Contract Test Song',
            'a': 'The Stupendium', 'b': 'The Cog is Dead', 'lead': 'a',
        }, cookie=COOKIE)
        self.assertEqual(st, 200, f'job submit failed: {body[:200]!r}')
        jid = json.loads(body).get('job_id')
        self.assertTrue(jid, f'no job_id in submit response: {body[:200]!r}')
        # class-level: unittest builds a fresh instance per test method
        DeskTests.JID = jid
        # the worker may already be rendering before the first poll — only
        # the persisted timestamps prove the queued->rendering->done path
        t0 = time.time()
        while True:
            st, _, body = request('GET', f'/api/jobs/{jid}', cookie=COOKIE)
            self.assertEqual(st, 200)
            job = json.loads(body)
            self.assertIn(job.get('status'), ('queued', 'rendering', 'done'),
                          f'job left the legal statuses: {job.get("status")} {job.get("error")!r}')
            if job['status'] in ('done', 'failed'):
                break
            self.assertLess(time.time() - t0, 180, 'render did not finish in 180s')
            time.sleep(0.3)
        self.assertEqual(job['status'], 'done', f'job failed: {job.get("error")!r}')
        self.assertGreater(job.get('started') or 0, 0,
                           'no started timestamp (rendering was never recorded)')
        self.assertGreater(job.get('finished') or 0, job['started'],
                           'finished timestamp missing or before started')
        self.assertEqual(job.get('url'), f'/api/audio/{jid}.wav')
        st, hd, audio = request('GET', f'/api/audio/{jid}.wav', cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(hd.get('Content-Type'), 'audio/wav')
        self.assertEqual(audio[:4], b'RIFF', 'not a WAV file')
        self.assertEqual(audio[8:12], b'WAVE')

    def test_05_publish_roundtrip(self):
        self.assertIsNotNone(self.JID, 'test_04 did not render a job')
        st, _, body = request('GET', '/api/radio/playlist', cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body)['ids'], [], 'fresh playlist is not empty')
        st, _, body = request('POST', '/api/radio/publish', {'id': self.JID}, cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body)['ids'], [self.JID])
        st, _, body = request('GET', '/api/radio/playlist', cookie=COOKIE)
        self.assertEqual(json.loads(body)['ids'], [self.JID])
        st, _, body = request('POST', '/api/radio/publish', {'id': self.JID}, cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body)['ids'], [])
        st, _, body = request('GET', '/api/radio/playlist', cookie=COOKIE)
        self.assertEqual(json.loads(body)['ids'], [])

    def test_06_export_direct(self):
        # the exporter as a pure function: synthetic job store, no server,
        # no ffmpeg — export() only copies bytes and rewrites the manifests
        exp_data = os.path.join(SCRATCH, 'exp-data')
        exp_radio = os.path.join(SCRATCH, 'exp-radio')
        jid1, jid2 = '20260101-120000-abcdef', '20260101-120001-00ff99'
        os.makedirs(os.path.join(exp_data, 'audio'), exist_ok=True)
        os.makedirs(os.path.join(exp_data, 'covers'), exist_ok=True)
        jobs = {
            jid1: {'id': jid1, 'kind': 'music', 'status': 'done',
                   'label': 'Synthetic Song', 'a': 'The Stupendium', 'b': 'The Cog is Dead',
                   'lead': 'a', 'duration_sec': 15, 'seed': 7, 'steps': 3,
                   'caption': 'synthetic caption', 'lyrics': ''},
            jid2: {'id': jid2, 'kind': 'music', 'status': 'done',
                   'label': '', 'a': 'The Cog is Dead', 'b': 'The Stupendium',
                   'lead': 'b', 'duration_sec': 30, 'seed': 9, 'steps': 5,
                   'caption': 'synthetic caption two', 'lyrics': 'ly'},
        }
        with open(os.path.join(exp_data, 'jobs.json'), 'w', encoding='utf-8') as f:
            json.dump(jobs, f)
        for jid, extra in ((jid1, None), (jid2, None)):
            with open(os.path.join(exp_data, 'audio', jid + '.mp3'), 'wb') as f:
                f.write(FAKE_MP3)
        with open(os.path.join(exp_data, 'covers', jid1 + '.png'), 'wb') as f:
            f.write(base64.b64decode(TINY_PNG_B64))

        entries = export_radio.export([jid1, jid2], exp_data, REPO, exp_radio)
        self.assertEqual(len(entries), 2)

        e1, e2 = entries
        self.assertEqual(e1['title'], 'Synthetic Song')
        self.assertEqual(e1['artist'], 'The Stupendium × The Cog is Dead')
        self.assertEqual(e1['src'],
                         urllib.parse.quote(
                             './tracks/20260101-120000-abcdef - Synthetic-Song.mp3'))
        self.assertRegex(e1['cover'], rf'^\./assets/covers/{jid1}\.png\?v=\d+$')
        self.assertEqual(e2['title'], 'The Cog is Dead × The Stupendium')
        self.assertEqual(e2['cover'], './assets/reactor.jpg')  # no cover -> fallback

        t1 = os.path.join(exp_radio, 'tracks',
                          '20260101-120000-abcdef - Synthetic-Song.mp3')
        with open(t1, 'rb') as f:
            self.assertEqual(f.read(), FAKE_MP3)
        self.assertTrue(os.path.isfile(os.path.join(exp_radio, 'assets', 'covers', jid1 + '.png')))

        pl_path = os.path.join(exp_radio, 'playlist.js')
        with open(pl_path, encoding='utf-8') as f:
            pl = f.read()
        marker = 'window.FUSION_PLAYLIST = '
        self.assertIn(marker, pl)
        payload = pl.split(marker, 1)[1]
        self.assertTrue(payload.rstrip().endswith(';'))
        pl_entries = json.loads(payload.rstrip()[:-1])
        self.assertEqual(pl_entries, entries)

        info_path = os.path.join(exp_radio, 'radio-info.json')
        with open(info_path, encoding='utf-8') as f:
            doc = json.load(f)
        self.assertEqual(len(doc['tracks']), 2)
        for i, (e, t) in enumerate(zip(entries, doc['tracks'])):
            # the player's norm rule: decodeURIComponent, then drop leading './'
            def player_norm(src):
                s = urllib.parse.unquote(src)
                return s[2:] if s.startswith('./') else s
            self.assertTrue(urllib.parse.unquote(e['src']).startswith('./tracks/'))
            self.assertEqual(player_norm(t['src']), player_norm(e['src']),
                             f'track {i}: radio-info src does not match the '
                             'playlist src under the player norm rule')
            # literal percent sequences in a title must match too
            dec_t = urllib.parse.unquote(t['src'])
            self.assertEqual(dec_t[2:] if dec_t.startswith('./') else dec_t,
                             player_norm(e['src']))
            self.assertEqual(t['job_id'], [jid1, jid2][i])
            for priv in ('label', 'prompt', 'cover_prompt_used'):
                self.assertNotIn(priv, t, f'private job field {priv!r} leaked into radio-info.json')
            # public player metadata is intentional (captions/lyrics are published)
            self.assertIn('caption', t)
            self.assertIn('lyrics', t)
        self.assertEqual(doc['tracks'][0]['artists'][0]['name'], 'The Stupendium')
        self.assertEqual(doc['tracks'][0]['artists'][1]['name'], 'The Cog is Dead')

        # stable names: a legacy order-prefixed file gets cleaned up, and a
        # re-export with the same ids in reversed order keeps the same names
        legacy = os.path.join(exp_radio, 'tracks', '01 - Synthetic-Song.mp3')
        with open(legacy, 'wb') as f:
            f.write(FAKE_MP3)
        rev_entries = export_radio.export([jid2, jid1], exp_data, REPO, exp_radio)
        self.assertEqual(
            [e['src'] for e in rev_entries],
            [urllib.parse.quote('./tracks/20260101-120001-00ff99 - The-Cog-is-Dead-\u00d7-The-Stupendium.mp3'),
             urllib.parse.quote('./tracks/20260101-120000-abcdef - Synthetic-Song.mp3')])
        self.assertFalse(os.path.exists(legacy),
                         'legacy order-named file was not removed on re-export')
        self.assertEqual(sorted(os.listdir(os.path.join(exp_radio, 'tracks'))),
                         ['20260101-120000-abcdef - Synthetic-Song.mp3',
                          '20260101-120001-00ff99 - The-Cog-is-Dead-\u00d7-The-Stupendium.mp3'])

        # safety: ids against a missing or empty job store must fail loudly
        # BEFORE touching anything — never the silent 'skipped + emptied'
        # station
        def tree_state(root):
            state = {}
            for dirpath, _, files in os.walk(root):
                for fn in files:
                    p = os.path.join(dirpath, fn)
                    with open(p, 'rb') as f:
                        state[os.path.relpath(p, root)] = f.read()
            return state

        before = tree_state(exp_radio)
        nojobs = os.path.join(SCRATCH, 'exp-nojobs-data')
        os.makedirs(os.path.join(nojobs, 'audio'), exist_ok=True)
        with self.assertRaises(export_radio.ExportError) as cm:
            export_radio.export([jid1], nojobs, REPO, exp_radio)
        self.assertIn('refusing to export', str(cm.exception))
        self.assertEqual(tree_state(exp_radio), before,
                         'failed export modified the radio dir')
        emptyjobs = os.path.join(SCRATCH, 'exp-emptyjobs-data')
        os.makedirs(emptyjobs, exist_ok=True)
        with open(os.path.join(emptyjobs, 'jobs.json'), 'w', encoding='utf-8') as f:
            f.write('{}')
        with self.assertRaises(export_radio.ExportError):
            export_radio.export([jid1], emptyjobs, REPO, exp_radio)
        self.assertEqual(tree_state(exp_radio), before,
                         'empty-jobs export modified the radio dir')

        # .keep lifecycle: gone once tracks exist (and a stale marker is
        # removed on the next export), recreated by an empty export
        self.assertFalse(os.path.exists(os.path.join(exp_radio, 'tracks', '.keep')))
        with open(os.path.join(exp_radio, 'tracks', '.keep'), 'w', encoding='utf-8') as f:
            f.write('')
        export_radio.export([jid1, jid2], exp_data, REPO, exp_radio)
        self.assertFalse(os.path.exists(os.path.join(exp_radio, 'tracks', '.keep')),
                         'stale .keep marker lingered after tracks returned')
        export_radio.export([], exp_data, REPO, exp_radio)
        self.assertTrue(os.path.isfile(os.path.join(exp_radio, 'tracks', '.keep')),
                        'empty export did not recreate the .keep marker')

    def test_07_head_mirrors_get(self):
        st, hd, body = request('HEAD', '/api/catalog')
        self.assertEqual(st, 401, 'unauthenticated HEAD must 401 like GET')
        self.assertEqual(body, b'')
        st, hd, body = request('HEAD', '/api/catalog', cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(hd.get('Content-Type'), 'application/json')
        self.assertEqual(body, b'', 'HEAD must not send a body')
        st, hd, body = request('HEAD', '/radio/')
        self.assertEqual(st, 200)
        self.assertEqual(hd.get('Content-Type'), 'text/html; charset=utf-8')
        self.assertEqual(body, b'')
        if self.JID:
            st, hd, body = request('HEAD', f'/api/audio/{self.JID}.wav', cookie=COOKIE)
            self.assertEqual(st, 200)
            self.assertEqual(hd.get('Content-Type'), 'audio/wav')
            self.assertEqual(body, b'')
            gst, ghd, _ = request('GET', f'/api/audio/{self.JID}.wav', cookie=COOKIE)
            self.assertEqual(gst, 200)
            self.assertEqual(hd.get('Content-Length'), ghd.get('Content-Length'),
                             'HEAD/GET Content-Length must match for a file')

    def test_08_public_surfaces(self):
        st, hd, body = request('GET', '/')
        self.assertEqual(st, 200, 'the login page must be reachable unauthenticated')
        self.assertEqual(hd.get('Content-Type'), 'text/html; charset=utf-8')
        st, hd, body = request('GET', '/radio/')
        self.assertEqual(st, 200, '/radio/ is public by default (RADIO_PUBLIC)')
        self.assertIn(b'id="rows"', body, 'player page lost its #rows list root')
        self.assertIn(b'id="audio"', body, 'player page lost its #audio element')
        st, hd, body = request('GET', '/robots.txt')
        self.assertEqual(st, 200)
        self.assertIn(b'Disallow: /', body)

    def test_09_static_contract(self):
        st, hd, body = request('GET', '/radio-inline.css')
        self.assertEqual(st, 200, 'the desk page stylesheet must be public')
        self.assertTrue(hd.get('Content-Type', '').startswith('text/css'),
                        f'radio-inline.css Content-Type: {hd.get("Content-Type")!r}')
        self.assertIn('noindex', hd.get('X-Robots-Tag', ''),
                      'static surface is missing the noindex robots header')

    def test_10_desk_page_assets(self):
        # every local asset the desk page (and the inline player scripts
        # behind it) reference must resolve unauthenticated. The script list
        # is parsed from the page itself (query string kept for the request),
        # so new desk modules and cache-buster bumps need no test edit.
        import re
        with open(os.path.join(REPO, 'webapp', 'static', 'index.html'), encoding='utf-8') as f:
            desk_html = f.read()
        script_srcs = re.findall(r'<script\s+src="([^"]+)"', desk_html)
        self.assertTrue(script_srcs, 'desk page references no scripts — parser is wrong')
        assets = script_srcs + [
                  '/style.css', '/radio-inline.css',
                  '/radio/assets/style.css',
                  '/radio/assets/geist.woff2', '/radio/assets/reactor.jpg',
                  '/radio/manifest.webmanifest',
                  '/radio/assets/icon-192.png', '/radio/assets/icon-512.png',
                  '/radio/assets/icon-maskable-512.png',
                  '/radio/assets/apple-touch-icon.png',
                  '/radio/assets/embed.js']
        for path in assets:
            st, _, body = request('GET', path)
            self.assertEqual(st, 200, f'desk asset {path} returned HTTP {st}')
            self.assertTrue(body, f'desk asset {path} is empty')
        # installable PWA manifest: valid JSON, relative scope/start_url so the
        # player works under any host path, icons listed and served; and no
        # service worker (no offline cache / versioning to maintain).
        st, hd, body = request('GET', '/radio/manifest.webmanifest')
        self.assertEqual(st, 200)
        self.assertTrue(hd.get('Content-Type', '').startswith('application/manifest+json'),
                        f'manifest Content-Type: {hd.get("Content-Type")!r}')
        man = json.loads(body)
        self.assertEqual(man.get('display'), 'standalone')
        self.assertEqual(man.get('start_url'), './')
        self.assertEqual(man.get('scope'), './')
        for icon in man.get('icons', []):
            isrc = icon['src'][2:] if icon['src'].startswith('./') else icon['src']
            ist, _, ibody = request('GET', '/radio/' + isrc)
            self.assertEqual(ist, 200, f'manifest icon {icon["src"]} returned HTTP {ist}')
            self.assertTrue(ibody, f'manifest icon {icon["src"]} is empty')
        # make sure the PWA stays cache-free (no service worker registration)
        with open(os.path.join(REPO, 'webapp', 'radio', 'index.html')) as f:
            radio_html = f.read()
        self.assertIn('rel="manifest"', radio_html)
        self.assertNotIn('serviceWorker', radio_html)
        self.assertFalse(os.path.exists(os.path.join(REPO, 'webapp', 'radio', 'sw.js')))

    def test_11_css_freshness(self):
        # static/radio-inline.css must match the current player CSS sources
        proc = subprocess.run(
            [sys.executable, os.path.join(REPO, 'webapp', 'scope_player_css.py'), '--check'],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=60)
        self.assertEqual(proc.returncode, 0,
                         'scope_player_css.py --check failed: %s'
                         % proc.stdout.decode('utf-8', 'replace'))
        # narrow desk rows carry manage controls; keep the wrapped layout rule
        # that prevents the active row duration overflowing under the info button
        with open(os.path.join(REPO, 'webapp', 'radio', 'player-info.css')) as f:
            info_css = f.read()
        self.assertIn('html.desk-manage .row .track{flex:1 1 100%;width:100%}', info_css)
        with open(os.path.join(REPO, 'webapp', 'static', 'radio-inline.css')) as f:
            inline_css = f.read()
        self.assertIn('#radio-root.desk-manage .row .track{flex:1 1 100%;width:100%}', inline_css)

    def test_12_add_artist_job_contract(self):
        # POST /api/artists/add is a background job with a pollable status;
        # no test here triggers a real network add — only the contract edges.
        st, _, body = request('GET', '/api/artists/add/status')
        self.assertEqual(st, 401, 'add status must require auth')
        st, _, body = request('GET', '/api/artists/add/status', cookie=COOKIE)
        self.assertEqual(st, 404, 'a fresh server has no add status yet')
        self.assertEqual(json.loads(body), {'error': 'no add status', 'code': 'not_found'})
        st, _, body = request('GET', '/api/artists/add/status?id=nope', cookie=COOKIE)
        self.assertEqual(st, 404)
        parsed = json.loads(body)
        self.assertEqual(parsed, {'error': 'unknown add id', 'code': 'not_found'})
        st, _, body = request('POST', '/api/artists/add', {'name': '   '}, cookie=COOKIE)
        self.assertEqual(st, 400)
        parsed = json.loads(body)
        self.assertEqual(parsed['code'], 'invalid')
        self.assertEqual(parsed['error'], 'artist name required')
        # duplicate of an existing roster artist: 400, and no job started
        st, _, body = request('GET', '/api/catalog', cookie=COOKIE)
        self.assertEqual(st, 200)
        first = json.loads(body)['artists'][0]['artist']
        st, _, body = request('POST', '/api/artists/add', {'name': first}, cookie=COOKIE)
        self.assertEqual(st, 400)
        parsed = json.loads(body)
        self.assertIn('already in the roster', parsed['error'])
        self.assertEqual(parsed['code'], 'duplicate')
        self.assertEqual(parsed['artist'], first)
        st, _, body = request('GET', '/api/artists/add/status', cookie=COOKIE)
        self.assertEqual(st, 404, 'a rejected duplicate add must not start a job')


    def test_13_security_headers_and_csp(self):
        for path in ('/', '/api/me', '/robots.txt'):
            st, hd, body = request('GET', path)
            self.assertEqual(st, 200, f'{path}: HTTP {st}')
            self.assertEqual(hd.get('X-Content-Type-Options'), 'nosniff', path)
            self.assertEqual(hd.get('X-Frame-Options'), 'SAMEORIGIN', path)
            self.assertEqual(hd.get('Referrer-Policy'), 'same-origin', path)
            self.assertEqual(hd.get('X-Permitted-Cross-Domain-Policies'), 'none', path)
            self.assertIn('camera=()', hd.get('Permissions-Policy', ''), path)
            self.assertIn('max-age=', hd.get('Strict-Transport-Security', ''), path)
            csp = hd.get('Content-Security-Policy', '')
            self.assertIn("script-src 'self'", csp, path)
            self.assertIn("object-src 'none'", csp, path)
            self.assertIn("frame-ancestors 'self'", csp, path)
            srv = hd.get('Server', '')
            self.assertNotIn('Python', srv, f'Server header leaks Python: {srv!r}')
        # the public player stays embeddable in cross-origin iframes; the desk
        # itself remains same-origin-framed only
        st, hd, body = request('GET', '/radio/')
        self.assertEqual(st, 200)
        self.assertNotIn('X-Frame-Options', hd)
        self.assertIn('frame-ancestors *', hd.get('Content-Security-Policy', ''))
        self.assertEqual(hd.get('X-Content-Type-Options'), 'nosniff')
        # the HTML has no inline script bodies or inline event handlers
        for rel in ('webapp/static/index.html', 'webapp/radio/index.html'):
            with open(os.path.join(REPO, rel), encoding='utf-8') as f:
                html = f.read()
            self.assertNotRegex(html, r'<script(?![^>]*\bsrc=)[^>]*>\s*\S',
                                f'{rel} has an inline script body')
            self.assertNotRegex(html, r'\son[a-z]+\s*=',
                                f'{rel} has an inline event handler')
            self.assertNotIn('<style', html, f'{rel} has an inline style block')
        # the public iframe embed is listen-only: embed.js must add the
        # embedded styling class but NEVER set RADIO_DESK (which would enable
        # desk manage-mode controls whose postMessage the external parent
        # cannot handle)
        with open(os.path.join(REPO, 'webapp/radio/assets/embed.js'), encoding='utf-8') as f:
            embed_js = f.read()
        self.assertIn("classList.add('embedded')", embed_js)
        self.assertNotRegex(embed_js, r'window\.RADIO_DESK\s*=')
        # test harness is not published under /radio/
        st, _, _ = request('GET', '/radio/test-player-info.js')
        self.assertEqual(st, 404, 'test harness must not be served publicly')

    def test_14_publish_explicit_idempotent(self):
        self.assertIsNotNone(self.JID, 'test_04 did not render a job')
        st, _, body = request('POST', '/api/radio/publish',
                              {'id': self.JID, 'action': 'add'}, cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body)['ids'], [self.JID])
        self.assertTrue(json.loads(body)['changed'])
        # repeating add is a no-op (safe to retry)
        st, _, body = request('POST', '/api/radio/publish',
                              {'id': self.JID, 'action': 'add'}, cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body)['ids'], [self.JID])
        self.assertFalse(json.loads(body)['changed'])
        # explicit remove is idempotent too
        st, _, body = request('POST', '/api/radio/publish',
                              {'id': self.JID, 'action': 'remove'}, cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body)['ids'], [])
        self.assertTrue(json.loads(body)['changed'])
        st, _, body = request('POST', '/api/radio/publish',
                              {'id': self.JID, 'action': 'remove'}, cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body)['ids'], [])
        self.assertFalse(json.loads(body)['changed'])
        st, _, _ = request('POST', '/api/radio/publish',
                           {'id': self.JID, 'action': 'explode'}, cookie=COOKIE)
        self.assertEqual(st, 400)

    def test_15_jobs_meta_and_client_notice(self):
        st, _, body = request('GET', '/api/jobs', cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertIsInstance(json.loads(body), list, 'default /api/jobs stays a list')
        st, _, body = request('GET', '/api/jobs?meta=1', cookie=COOKIE)
        self.assertEqual(st, 200)
        doc = json.loads(body)
        self.assertIsInstance(doc.get('jobs'), list)
        self.assertIsInstance(doc.get('total'), int)
        self.assertIsInstance(doc.get('hidden'), int)
        self.assertEqual(doc['hidden'], max(0, doc['total'] - len(doc['jobs'])))
        if doc['total'] <= 200:
            self.assertEqual(doc['hidden'], 0)
        self.assertLessEqual(len(doc['jobs']), 200)
        active = sum(1 for j in doc['jobs']
                     if j.get('status') in ('queued', 'rendering')
                     or (j.get('kind') == 'music'
                         and j.get('cover_status') in ('queued', 'rendering')))
        st, _, body = request('GET', '/api/jobs?meta=1&limit=1', cookie=COOKIE)
        self.assertEqual(st, 200)
        d1 = json.loads(body)
        self.assertEqual(d1['total'], doc['total'])
        self.assertLessEqual(len(d1['jobs']), 1 + active)
        st, _, body = request('GET', '/api/jobs?limit=1', cookie=COOKIE)
        self.assertEqual(st, 200)
        self.assertIsInstance(json.loads(body), list)
        self.assertLessEqual(len(json.loads(body)), 1 + active)
        for bad in ('?limit=abc', '?offset=abc', '?limit=1.5'):
            st, _, _ = request('GET', '/api/jobs' + bad, cookie=COOKIE)
            self.assertEqual(st, 400, bad)
        if doc['total'] >= 2:
            st, _, b0 = request('GET', '/api/jobs?limit=1&offset=0', cookie=COOKIE)
            st2, _, b1 = request('GET', '/api/jobs?limit=1&offset=1', cookie=COOKIE)
            self.assertEqual((st, st2), (200, 200))
            l0, l1 = json.loads(b0), json.loads(b1)
            self.assertEqual(len(l0), 1)
            self.assertEqual(len(l1), 1)
            self.assertNotEqual(l0[0]['id'], l1[0]['id'])

    def test_16_artist_lookup_case_insensitive(self):
        st, _, body = request('GET', '/api/catalog', cookie=COOKIE)
        self.assertEqual(st, 200)
        name = json.loads(body)['artists'][0]['artist']
        st, _, body = request('GET', '/api/artist/' + urllib.parse.quote(name.lower()),
                              cookie=COOKIE)
        self.assertEqual(st, 200, 'lowercase /api/artist lookup must resolve')
        self.assertEqual(json.loads(body)['artist']['artist'], name)

    def test_17_player_markup_contract(self):
        import re
        def ids(rel):
            with open(os.path.join(REPO, rel), encoding='utf-8') as f:
                html = f.read()
            if rel.endswith('static/index.html'):
                html = html[html.index('id="radio-root"'):]
            return set(re.findall(r'id="([^"]+)"', html))
        radio = ids('webapp/radio/index.html')
        inline = ids('webapp/static/index.html')
        shared = {'audio', 'stage', 'scene', 'reactor', 'motion', 'expand', 'queue',
                  'rows', 'empty', 'browse', 'pick', 'notice', 'art', 'song',
                  'byline', 'elapsed', 'progress', 'duration', 'mute', 'volume',
                  'add', 'drop', 'error', 'stage-title', 'full-title'}
        missing_radio = shared - radio
        missing_inline = shared - inline
        self.assertFalse(missing_radio, f'standalone player missing ids: {missing_radio}')
        self.assertFalse(missing_inline, f'inline player missing ids: {missing_inline}')
        # both copies load the same player-info asset version
        def ver(rel):
            with open(os.path.join(REPO, rel), encoding='utf-8') as f:
                m = re.search(r'player-info\.js\?v=(\d+)', f.read())
            return m.group(1) if m else None
        self.assertEqual(ver('webapp/radio/index.html'), ver('webapp/static/index.html'))

    def test_18_proxy_throttle_isolated_per_forwarded_client(self):
        # peer 127.0.0.1 is a trusted proxy in the throwaway server; the real
        # client is the RIGHTMOST untrusted XFF hop (appending proxies keep
        # attacker-supplied prefixes, so leftmost entries must be ignored).
        h1 = {'X-Forwarded-For': '1.2.3.4, 198.51.100.10'}
        h1b = {'X-Forwarded-For': '5.6.7.8, 198.51.100.10'}
        h2 = {'X-Forwarded-For': '9.9.9.9, 198.51.100.11'}
        for _ in range(5):
            st, _, _ = request('POST', '/api/login', {'password': 'wrong'}, headers=h1)
            self.assertEqual(st, 401)
        st, _, _ = request('POST', '/api/login', {'password': 'wrong'}, headers=h1)
        self.assertEqual(st, 429, 'the offending forwarded client must be throttled')
        st, _, _ = request('POST', '/api/login', {'password': 'wrong'}, headers=h1b)
        self.assertEqual(st, 429, 'rotating the spoofed leftmost hop must not reset the bucket')
        st, hd, _ = request('POST', '/api/login', {'password': PASSWORD}, headers=h2)
        self.assertEqual(st, 200, 'another forwarded client must not be locked out')
        c2 = hd.get('Set-Cookie', '').split(';', 1)[0]
        st, _, _ = request('POST', '/api/logout', {}, cookie=c2)
        self.assertEqual(st, 200)

    def test_19_numeric_input_validation(self):
        st, _, body = request('GET', '/api/jobs?meta=1', cookie=COOKIE)
        before = json.loads(body)['total']
        bad_music = [
            {'caption': 'x', 'duration_sec': 'abc'},
            {'caption': 'x', 'duration_sec': 30, 'seed': 'nope'},
            {'caption': 'x', 'duration_sec': 30, 'steps': 999},
            {'caption': 'x', 'duration_sec': 9999},
        ]
        for payload in bad_music:
            st, _, body = request('POST', '/api/jobs/music', payload, cookie=COOKIE)
            self.assertEqual(st, 400, f'{payload!r} -> HTTP {st} {body[:120]!r}')
            self.assertIsInstance(json.loads(body).get('error'), str)
        st, _, body = request('POST', '/api/jobs/cover',
                              {'a_slug': 'a', 'b_slug': 'b', 'steps': 999}, cookie=COOKIE)
        self.assertEqual(st, 400)
        st, _, body = request('POST', '/api/jobs/cover',
                              {'a_slug': 'a', 'b_slug': 'b', 'seed': 'x'}, cookie=COOKIE)
        self.assertEqual(st, 400)
        st, _, body = request('GET', '/api/pairings?limit=abc', cookie=COOKIE)
        self.assertEqual(st, 400)
        st, _, body = request('GET', '/api/jobs?meta=1', cookie=COOKIE)
        self.assertEqual(json.loads(body)['total'], before, 'invalid requests must not create jobs')

    def test_20_cover_reroll_validation(self):
        self.assertIsNotNone(self.JID, 'test_04 did not render a job')
        st, _, body = request('POST', f'/api/jobs/{self.JID}/cover', {}, cookie=COOKIE)
        self.assertIn(st, (200, 409, 429), f'first re-roll HTTP {st} {body[:120]!r}')
        # The concurrent gate (a second re-roll while one is queued/rendering
        # returns 409) is pinned deterministically in test_units.py: the stub
        # image backend can finish the first re-roll before this second HTTP
        # round-trip, in which case another re-roll is legitimately allowed.
        st, _, body = request('POST', '/api/jobs/nope/cover', {}, cookie=COOKIE)
        self.assertEqual(st, 404)

    def test_21_csrf_content_type_and_field_type_hardening(self):
        origin = urllib.parse.urlsplit(BASE)
        same = f'{origin.scheme}://{origin.netloc}'
        # cross-origin / null / mismatched Referer POSTs are refused before auth
        for hdr in ({'Origin': 'https://evil.example'},
                    {'Origin': 'null'},
                    {'Referer': 'https://evil.example/page'}):
            st, _, body = request('POST', '/api/fusion/suggest',
                                  {'a': 'x', 'b': 'y'}, cookie=COOKIE, headers=hdr)
            self.assertEqual(st, 403, f'{hdr} -> HTTP {st} {body[:100]!r}')
            self.assertIn('cross-origin', json.loads(body).get('error', ''))
        # same hostname on a different port is a different origin (and
        # same-site cookies are still sent) -> refused
        st, _, body = request('POST', '/api/fusion/suggest',
                              {'a': 'x', 'b': 'y'}, cookie=COOKIE,
                              headers={'Origin': f'{origin.scheme}://{origin.hostname}:1'})
        self.assertEqual(st, 403, body[:120])
        # the matching Origin and matching Referer are both accepted
        st, _, body = request('POST', '/api/fusion/suggest',
                              {'a': 'x', 'b': 'y'}, cookie=COOKIE,
                              headers={'Origin': same})
        self.assertEqual(st, 200, body[:120])
        st, _, body = request('POST', '/api/fusion/suggest',
                              {'a': 'x', 'b': 'y'}, cookie=COOKIE,
                              headers={'Referer': same + '/?tab=fusion'})
        self.assertEqual(st, 200, body[:120])

        def raw_post(path, data, headers, cookie=COOKIE):
            req = urllib.request.Request(BASE + path, data=data, method='POST')
            if cookie:
                req.add_header('Cookie', cookie)
            for k, v in headers.items():
                req.add_header(k, v)
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    return r.status, r.read()
            except urllib.error.HTTPError as e:
                return e.code, e.read()

        # non-JSON Content-Type is rejected (blocks no-cors text/plain CSRF)
        st, body = raw_post('/api/fusion/suggest', b'{"a":"x","b":"y"}',
                            {'Content-Type': 'text/plain'})
        self.assertEqual(st, 415, body[:120])
        # JSON must be an object
        st, body = raw_post('/api/fusion/suggest', b'["a","b"]',
                            {'Content-Type': 'application/json'})
        self.assertEqual(st, 400)
        self.assertIn('object', json.loads(body).get('error', ''))
        # malformed field types return 400 JSON, never a dropped connection
        bad = [
            ('/api/radio/publish', {'id': 123}),
            ('/api/radio/order', {'ids': 'not-a-list'}),
            ('/api/radio/order', {'ids': [1, 2]}),
            ('/api/fusion/suggest', {'a': 1, 'b': 'y'}),
            ('/api/fusion/suggest', {'a': 'x', 'b': 'y', 'lead': 'c'}),
            ('/api/fusion/lyrics', {'a': [], 'b': 'y'}),
            ('/api/artists/add', {'name': ['Band']}),
            ('/api/artists/add', {'name': 'x' * 121}),
            ('/api/jobs/music', {'caption': 123}),
            ('/api/jobs/music', {'caption': 'x', 'label': ['bad']}),
            ('/api/jobs/music', {'caption': 'x', 'lyrics': {'a': 1}}),
            ('/api/jobs/music', {'caption': 'x', 'lead': 'c'}),
            ('/api/jobs/music', {'caption': 'x', 'duration_sec': 30, 'seed': -1}),
            ('/api/jobs/cover', {'a_slug': '../x', 'b_slug': 'b'}),
            ('/api/jobs/cover', {'a_slug': 'a', 'b_slug': 'b', 'prompt': {'x': 1}}),
            ('/api/jobs/cover', {'a_slug': 'a', 'b_slug': 'b', 'seed': -1}),
            ('/api/covers/delete', {'id': 5}),
            ('/api/jobs/delete', {'id': ['x']}),
        ]
        for path, payload in bad:
            st, _, body = request('POST', path, payload, cookie=COOKIE)
            self.assertEqual(st, 400, f'{path} {payload!r} -> HTTP {st} {body[:100]!r}')
            self.assertIsInstance(json.loads(body).get('error'), str)

        # raw pre-auth login with text/plain is refused without consuming a guess
        st, body = raw_post('/api/login', b'{"password":"x"}',
                            {'Content-Type': 'text/plain',
                             'X-Forwarded-For': '203.0.113.77'},
                            cookie=None)
        self.assertEqual(st, 415, body[:120])
        for _ in range(5):
            st, _, _ = request('POST', '/api/login', {'password': 'wrong'},
                               headers={'X-Forwarded-For': '203.0.113.77'})
            self.assertEqual(st, 401, 'the 415 must not consume one of the 5 guesses')
        st, _, _ = request('POST', '/api/login', {'password': 'wrong'},
                           headers={'X-Forwarded-For': '203.0.113.77'})
        self.assertEqual(st, 429)

    def test_22_http_framing_host_and_keepalive(self):
        u = urllib.parse.urlsplit(BASE)
        host_hdr = u.netloc

        def raw_exchange(payload, timeout=3.0):
            s = socket.create_connection((u.hostname, u.port or 80), timeout=timeout)
            try:
                s.sendall(payload)
                s.settimeout(1.0)
                data = b''
                while True:
                    try:
                        chunk = s.recv(65536)
                    except socket.timeout:
                        break
                    if not chunk:
                        break
                    data += chunk
                return data
            finally:
                s.close()

        smuggled = f'GET /robots.txt HTTP/1.1\r\nHost: {host_hdr}\r\n\r\n'.encode()
        # cross-origin POST with a body: rejected 403 AND the unread body must
        # not be parsed as a second request on the same connection
        body = b'{"a":"x","b":"y"}'
        payload = (f'POST /api/fusion/suggest HTTP/1.1\r\nHost: {host_hdr}\r\n'
                   f'Origin: https://evil.example\r\nContent-Type: application/json\r\n'
                   f'Content-Length: {len(body)}\r\n\r\n').encode() + body
        resp = raw_exchange(payload)
        self.assertTrue(resp.startswith(b'HTTP/1.1 403'), resp[:120])
        self.assertNotIn(b'Disallow:', resp, 'smuggled second request was served')
        self.assertEqual(resp.count(b'HTTP/1.'), 1, resp[:400])

        # positive keep-alive: two consumed GETs on one HTTP/1.1 connection
        # get two responses (the framing guards are live now, not masked by
        # an HTTP/1.0 close-per-request server)
        two = (f'GET /api/me HTTP/1.1\r\nHost: {host_hdr}\r\n\r\n'
               f'GET /api/me HTTP/1.1\r\nHost: {host_hdr}\r\nConnection: close\r\n\r\n').encode()
        resp = raw_exchange(two)
        self.assertEqual(resp.count(b'HTTP/1.1 200'), 2, resp[:300])

        # unauthenticated authenticated-route POST with body: 401 and close
        payload = (f'POST /api/fusion/suggest HTTP/1.1\r\nHost: {host_hdr}\r\n'
                   f'Content-Type: application/json\r\n'
                   f'Content-Length: {len(smuggled)}\r\n\r\n').encode() + smuggled
        resp = raw_exchange(payload)
        self.assertIn(b'401', resp.split(b'\r\n', 1)[0], resp[:120])
        self.assertNotIn(b'Disallow:', resp)
        self.assertEqual(resp.count(b'HTTP/1.'), 1)

        # GET with a body is refused and closed
        payload = (f'GET /robots.txt HTTP/1.1\r\nHost: {host_hdr}\r\n'
                   f'Content-Length: {len(smuggled)}\r\n\r\n').encode() + smuggled
        resp = raw_exchange(payload)
        self.assertIn(b'400', resp.split(b'\r\n', 1)[0], resp[:120])
        self.assertNotIn(b'Disallow:', resp)
        self.assertEqual(resp.count(b'HTTP/1.'), 1)

        # duplicate Content-Length / Transfer-Encoding are refused
        for extra in (b'Content-Length: 2\r\nContent-Length: 2\r\n',
                      b'Transfer-Encoding: chunked\r\n'):
            payload = (f'POST /api/login HTTP/1.1\r\nHost: {host_hdr}\r\n'.encode() +
                       extra + b'Content-Type: application/json\r\n\r\n{}')
            resp = raw_exchange(payload)
            self.assertIn(b'400', resp.split(b'\r\n', 1)[0], resp[:160])

        # DNS-rebinding guard: foreign Host is refused on GET and POST
        for payload in (f'GET /api/me HTTP/1.1\r\nHost: evil.example\r\n\r\n'.encode(),
                        f'POST /api/login HTTP/1.1\r\nHost: evil.example\r\n'
                        f'Content-Type: application/json\r\nContent-Length: 2\r\n\r\n{{}}'.encode()):
            resp = raw_exchange(payload)
            self.assertIn(b'400', resp.split(b'\r\n', 1)[0], resp[:160])
            self.assertIn(b'Host', resp)

    def test_23_malformed_json_and_control_fields(self):
        # lone surrogate password must return 401 JSON, not drop the socket
        st, _, body = request('POST', '/api/login', {'password': '\ud800'},
                              headers={'X-Forwarded-For': '203.0.113.88'})
        self.assertEqual(st, 401, body[:120])
        self.assertEqual(json.loads(body).get('error'), 'bad password')
        # Infinity (allowed by Python's json parser by default) is rejected as JSON
        st, _, body = request('POST', '/api/jobs/music',
                              {'caption': 'x', 'steps': float('inf')}, cookie=COOKIE)
        self.assertEqual(st, 400, body[:120])
        self.assertIsInstance(json.loads(body).get('error'), str)
        # NUL/control characters cannot reach ffmpeg metadata
        st, _, body = request('POST', '/api/jobs/music',
                              {'caption': 'x', 'label': 'bad\u0000label'}, cookie=COOKIE)
        self.assertEqual(st, 400, body[:120])
        self.assertIn('control', json.loads(body).get('error', ''))

    def test_24_cover_delete_reexports_public_station(self):
        self.assertIsNotNone(self.JID, 'test_04 did not render a job')
        # make sure it is published and the export has finished
        st, _, _ = request('POST', '/api/radio/publish',
                           {'id': self.JID, 'action': 'add'}, cookie=COOKIE)
        self.assertEqual(st, 200)
        for _ in range(40):
            st, _, body = request('GET', '/api/radio/playlist', cookie=COOKIE)
            if st == 200 and not json.loads(body).get('exporting'):
                break
            time.sleep(0.25)
        playlist_path = os.path.join(SCRATCH, 'radio', 'playlist.js')
        cover_file = os.path.join(SCRATCH, 'radio', 'assets', 'covers', self.JID + '.png')
        # wait for the job's cover (test_20 may have kicked a re-roll)
        for _ in range(40):
            st, _, body = request('GET', '/api/jobs/' + self.JID, cookie=COOKIE)
            j = json.loads(body)
            if j.get('cover_status') not in ('queued', 'rendering'):
                break
            time.sleep(0.25)
        if not os.path.isfile(cover_file):
            # no cover was generated in this environment; still assert the
            # delete endpoint succeeds and the public playlist stays coverless
            st, _, _ = request('POST', '/api/covers/delete', {'id': self.JID}, cookie=COOKIE)
            self.assertIn(st, (200, 409))
            return
        self.assertIn(self.JID, open(playlist_path, encoding='utf-8').read())
        self.assertIn(f'assets/covers/{self.JID}.png', open(playlist_path, encoding='utf-8').read())
        st, _, body = request('POST', '/api/covers/delete', {'id': self.JID}, cookie=COOKIE)
        self.assertEqual(st, 200, body[:120])
        for _ in range(40):
            st, _, body = request('GET', '/api/radio/playlist', cookie=COOKIE)
            if st == 200 and not json.loads(body).get('exporting'):
                break
            time.sleep(0.25)
        self.assertFalse(os.path.isfile(cover_file),
                         'deleted cover still exported under /radio/')
        self.assertNotIn(f'assets/covers/{self.JID}.png',
                         open(playlist_path, encoding='utf-8').read())
        # the downloadable/exported MP3 must not keep the deleted cover as APIC
        tracks_dir = os.path.join(SCRATCH, 'radio', 'tracks')
        mp3s = [fn for fn in os.listdir(tracks_dir) if fn.startswith(self.JID + ' - ')]
        if mp3s:
            with open(os.path.join(tracks_dir, mp3s[0]), 'rb') as f:
                self.assertNotIn(b'APIC', f.read(200000),
                                 'deleted cover still embedded in the exported MP3')

    def test_25_mp3_download_survives_pruned_wav(self):
        self.assertIsNotNone(self.JID, 'test_04 did not render a job')
        st, _, body = request('GET', f'/api/audio/{self.JID}.mp3', cookie=COOKIE)
        self.assertEqual(st, 200, f'first mp3 request HTTP {st}')
        self.assertGreater(len(body), 100)
        wav = os.path.join(SCRATCH, 'data', 'audio', self.JID + '.wav')
        if os.path.isfile(wav):
            os.remove(wav)
        st, _, body = request('GET', f'/api/audio/{self.JID}.mp3', cookie=COOKIE)
        self.assertEqual(st, 200, 'an existing MP3 must survive WAV pruning')
        self.assertGreater(len(body), 100)



    def test_26_api_token_auth(self):
        auth = {'Authorization': 'Bearer ' + API_TOKEN}
        st, _, body = request('GET', '/api/me', headers=auth)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body), {'authed': True, 'password_set': True})
        st, _, body = request('GET', '/api/catalog', headers=auth)
        self.assertEqual(st, 200)
        self.assertGreaterEqual(len(json.loads(body)['artists']), 22)
        # state-changing POST with a bearer token needs no cookie or Origin
        st, _, body = request('POST', '/api/fusion/suggest',
                              {'a': 'The Stupendium', 'b': 'The Cog is Dead', 'lead': 'a'},
                              headers=auth)
        self.assertEqual(st, 200, body[:200])
        self.assertTrue(json.loads(body).get('draft'))
        # malformed/invalid bearer credentials are rejected, and an explicit
        # invalid Authorization header does not fall back to a valid cookie
        for bad in ('Bearer wrong', 'Bearer ' + API_TOKEN + ' extra', 'Basic abc',
                    'Bearer', 'not-a-scheme'):
            st, _, _ = request('GET', '/api/jobs', headers={'Authorization': bad})
            self.assertEqual(st, 401, f'{bad!r} must be 401, got {st}')
            st, _, me_body = request('GET', '/api/me', headers={'Authorization': bad})
            self.assertEqual(st, 200)
            self.assertFalse(json.loads(me_body)['authed'])
        st, _, _ = request('GET', '/api/catalog', cookie=COOKIE,
                           headers={'Authorization': 'Bearer wrong'})
        self.assertEqual(st, 401, 'invalid bearer must not fall back to cookie')
        # CSRF guard still applies when a bearer token is present
        st, _, _ = request('POST', '/api/fusion/suggest',
                           {'a': 'The Stupendium', 'b': 'The Cog is Dead'},
                           headers={**auth, 'Origin': 'https://evil.example'})
        self.assertEqual(st, 403)
        # the token is independent of login sessions and logout
        st, hd, _ = request('POST', '/api/login', {'password': PASSWORD})
        self.assertEqual(st, 200)
        temp_cookie = hd.get('Set-Cookie', '').split(';', 1)[0]
        st, _, _ = request('POST', '/api/logout', {}, cookie=temp_cookie)
        self.assertEqual(st, 200)
        st, _, _ = request('GET', '/api/catalog', headers=auth)
        self.assertEqual(st, 200)
        st, _, _ = request('GET', '/api/catalog', cookie=COOKIE)
        self.assertEqual(st, 200)

if __name__ == '__main__':
    unittest.main()
