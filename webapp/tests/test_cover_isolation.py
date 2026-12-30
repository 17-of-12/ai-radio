#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Cover-failure isolation test for the ai-radio desk.

Pins the core error-handling contract from CODING_STANDARDS.md section 3
("Audio success and cover success are separate outcomes: a missing image
service yields cover_status: "failed" on a done song. Check them
separately."). The existing contract suite (test_desk.py) pins the audio
side of the render round-trip but never asserts cover_status, so a
regression that conflates the two outcomes — e.g. a failed cover demoting a
rendered song to status "failed", or a missing cover leaving no
cover_status at all — would pass today's suite. This test pins the other
half.

Scenario (hermetic, stdlib-only, no GPU, no network):

  - the music and LLM backends are the throwaway stubs
    (backends/stubs/serve.py)
  - the image backend is a DEAD PORT: a free port nothing listens on —
    the "missing image service" state the contract names
  - a music job is submitted for the README pairing (both artists carry
    on-disk art, so the cover pipeline passes its art check and fails at
    the real upload to the dead image port)

Pinned outcomes:
  1. the job reaches status "done" with started/finished timestamps and a
     valid RIFF/WAVE at /api/audio/<id>.wav (audio success unaffected by
     the dead image service)
  2. cover_status reaches "failed" (never "done", never absent) — the
     cover failure is recorded as its own outcome
  3. cover_error is non-empty
  4. GET /api/covers/<id>.png returns 404 (no cover bytes served)

Run (from the repo root or webapp/tests):

    python3 webapp/tests/test_cover_isolation.py

or

    python3 -m unittest test_cover_isolation

The desk and stubs run in subprocesses on 127.0.0.1 with every writable
dir under a /tmp scratch dir (the tree's job store, library and exported
player are never touched). The login password is generated at runtime and
never appears in this file.
"""
import json
import os
import secrets
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.error
import urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

ARTIST_A = 'The Stupendium'
ARTIST_B = 'The Cog is Dead'
RENDER_TIMEOUT_S = 120
COVER_TIMEOUT_S = 60


def free_port():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
    s.close()
    return port


def request(base, method, path, body=None, cookie=None):
    """One HTTP round-trip. Returns (status, headers, body_bytes); 4xx/5xx
    come back as values, not exceptions."""
    req = urllib.request.Request(base + path, method=method)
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


def wait_http(url, timeout, what):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with urllib.request.urlopen(url, timeout=5) as r:
                if r.status == 200:
                    return
        except Exception:
            pass
        time.sleep(0.25)
    raise RuntimeError(f'{what} did not come up: {url} not 200 after {timeout:.0f}s')


class CoverIsolationTests(unittest.TestCase):
    BASE = None
    COOKIE = None
    desk = None
    stub = None
    scratch = None

    @classmethod
    def setUpClass(cls):
        node_env = dict(os.environ)
        cls.scratch = tempfile.mkdtemp(prefix='airadio-coveriso-')
        # stub backends: music + image + llm all up
        music_p, image_p, llm_p = (free_port() for _ in range(3))
        cls.stub = subprocess.Popen(
            [sys.executable, os.path.join(REPO, 'backends', 'stubs', 'serve.py'),
             '--host', '127.0.0.1',
             '--music-port', str(music_p), '--image-port', str(image_p),
             '--llm-port', str(llm_p)],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, cwd=REPO)
        wait_http(f'http://127.0.0.1:{music_p}/health', 30, 'music stub backend')

        # the "missing image service": a free port nothing listens on
        dead_image_p = free_port()
        pw = secrets.token_hex(8)
        pw_file = os.path.join(cls.scratch, 'pw.txt')
        with open(pw_file, 'w', encoding='utf-8') as f:
            f.write(pw)
        os.chmod(pw_file, 0o600)

        desk_p = free_port()
        env = dict(node_env)
        env.update({
            'PORT': str(desk_p),
            'RADIO_HOST': '127.0.0.1',
            'CATALOG_DIR': REPO,
            'DATA_DIR': os.path.join(cls.scratch, 'data'),
            'RADIO_DIR': os.path.join(cls.scratch, 'radio'),
            'ARCHIVE_DIR': os.path.join(cls.scratch, 'archive'),
            'RADIO_PASSWORD_FILE': pw_file,
            'MUSIC_API': f'http://127.0.0.1:{music_p}',
            'IMAGE_API': f'http://127.0.0.1:{dead_image_p}',  # dead port
            'LLM_API': f'http://127.0.0.1:{llm_p}',
            'LLM_MODEL': 'stub-model',
        })
        cls.desk = subprocess.Popen([sys.executable, 'webapp/server.py'], env=env,
                                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                    cwd=REPO)
        cls.BASE = f'http://127.0.0.1:{desk_p}'
        wait_http(cls.BASE + '/api/me', 60, 'throwaway desk server')

        st, hd, body = request(cls.BASE, 'POST', '/api/login', {'password': pw})
        assert st == 200, f'login failed: HTTP {st} {body[:200]!r}'
        sc = hd.get('Set-Cookie', '')
        assert sc.startswith('radio_session='), f'login set no session cookie: {sc!r}'
        cls.COOKIE = sc.split(';', 1)[0]

    @classmethod
    def tearDownClass(cls):
        for label, proc in (('desk', cls.desk), ('stub', cls.stub)):
            if proc is None:
                continue
            try:
                if proc.poll() is None:
                    proc.terminate()
                out, _ = proc.communicate(timeout=5)
            except Exception:
                try:
                    proc.kill()
                    out, _ = proc.communicate(timeout=5)
                except Exception:
                    out = b''
            if label == 'desk' and out:
                sys.stdout.write('\n--- throwaway desk output (diagnostics) ---\n'
                                 + out.decode(errors='replace')[-4000:] + '\n')
                sys.stdout.flush()
        if cls.scratch:
            shutil.rmtree(cls.scratch, ignore_errors=True)
            print(f'cover-isolation: removed scratch {cls.scratch}', flush=True)

    def test_audio_succeeds_and_cover_fails_separately(self):
        st, _, body = request(self.BASE, 'POST', '/api/jobs/music', {
            'caption': 'cover-isolation contract test — no style claims',
            'duration_sec': 15, 'seed': 42, 'steps': 15,
            'label': 'Cover Isolation Test',
            'a': ARTIST_A, 'b': ARTIST_B, 'lead': 'a',
        }, cookie=self.COOKIE)
        self.assertEqual(st, 200, f'job submit failed: {body[:200]!r}')
        jid = json.loads(body).get('job_id')
        self.assertTrue(jid, f'no job_id in submit response: {body[:200]!r}')

        # -- outcome 1: the audio render completes despite the dead image svc
        t0 = time.time()
        job = None
        while True:
            st, _, body = request(self.BASE, 'GET', f'/api/jobs/{jid}', cookie=self.COOKIE)
            self.assertEqual(st, 200)
            job = json.loads(body)
            self.assertIn(job.get('status'), ('queued', 'rendering', 'done', 'failed'),
                          f'job left the legal statuses: {job.get("status")}')
            if job['status'] in ('done', 'failed'):
                break
            self.assertLess(time.time() - t0, RENDER_TIMEOUT_S,
                            f'render did not finish in {RENDER_TIMEOUT_S}s: {job!r}')
            time.sleep(0.3)
        self.assertEqual(job['status'], 'done',
                         f'audio render failed although only the image '
                         f'service was down: {job.get("error")!r}')
        self.assertGreater(job.get('started') or 0, 0,
                           'no started timestamp (rendering was never recorded)')
        self.assertGreater(job.get('finished') or 0, job['started'],
                           'finished timestamp missing or before started')
        self.assertEqual(job.get('url'), f'/api/audio/{jid}.wav')
        st, hd, audio = request(self.BASE, 'GET', f'/api/audio/{jid}.wav', cookie=self.COOKIE)
        self.assertEqual(st, 200)
        self.assertEqual(hd.get('Content-Type'), 'audio/wav')
        self.assertEqual(audio[:4], b'RIFF', 'not a WAV file')
        self.assertEqual(audio[8:12], b'WAVE')

        # -- outcome 2: the cover is recorded as its own failed outcome
        t0 = time.time()
        while True:
            st, _, body = request(self.BASE, 'GET', f'/api/jobs/{jid}', cookie=self.COOKIE)
            job = json.loads(body)
            if job.get('cover_status') in ('done', 'failed'):
                break
            self.assertLess(time.time() - t0, COVER_TIMEOUT_S,
                            f'cover_status stuck at {job.get("cover_status")!r} '
                            f'{COVER_TIMEOUT_S}s after the audio render finished')
            time.sleep(0.3)
        self.assertEqual(job.get('cover_status'), 'failed',
                         f'dead image backend: cover_status must be "failed", '
                         f'got {job.get("cover_status")!r} (audio={job.get("status")!r})')
        self.assertTrue(job.get('cover_error'),
                        'cover failed but cover_error is empty — the failure '
                        'reason is lost')

        # -- outcome 3: no cover bytes are served for the missing cover
        st, _, body = request(self.BASE, 'GET', f'/api/covers/{jid}.png', cookie=self.COOKIE)
        self.assertEqual(st, 404, f'expected 404 for the missing cover, got {st}: {body[:100]!r}')

        print(f'cover-isolation: job {jid} audio=done cover=failed '
              f'cover_error={job.get("cover_error")!r}', flush=True)


if __name__ == '__main__':
    unittest.main(verbosity=2)
