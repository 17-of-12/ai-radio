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


def request(method, path, body=None, cookie=None):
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
        self.assertEqual(e1['cover'], f'./assets/covers/{jid1}.png')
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
            norm = urllib.parse.unquote(e['src'])
            self.assertTrue(norm.startswith('./tracks/'))
            self.assertEqual(t['src'], norm[2:],
                             f'track {i}: radio-info src does not match the '
                             'playlist src under the player\'s norm rule')
            self.assertEqual(t['job_id'], [jid1, jid2][i])
            for priv in ('label', 'prompt', 'cover_prompt_used'):
                self.assertNotIn(priv, t, f'private job field {priv!r} leaked into radio-info.json')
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
        # behind it) reference must resolve unauthenticated
        assets = ['/style.css', '/app.js', '/radio-inline.css',
                  '/radio/playlist.js', '/radio/assets/radio.js',
                  '/radio/player-info.js?v=8', '/radio/assets/style.css',
                  '/radio/assets/geist.woff2', '/radio/assets/reactor.jpg']
        for path in assets:
            st, _, body = request('GET', path)
            self.assertEqual(st, 200, f'desk asset {path} returned HTTP {st}')
            self.assertTrue(body, f'desk asset {path} is empty')

    def test_11_css_freshness(self):
        # static/radio-inline.css must match the current player CSS sources
        proc = subprocess.run(
            [sys.executable, os.path.join(REPO, 'webapp', 'scope_player_css.py'), '--check'],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=60)
        self.assertEqual(proc.returncode, 0,
                         'scope_player_css.py --check failed: %s'
                         % proc.stdout.decode('utf-8', 'replace'))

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


if __name__ == '__main__':
    unittest.main()
