#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Job-store recovery and restart invariants for the ai-radio desk.

Pins the boot contract from CODING_STANDARDS.md section 2 ("the job store
(DATA_DIR/jobs.json, with corrupt-file recovery that moves a bad file to
jobs.json.corrupt and starts empty)") and the live-deployment invariant 7
("no job is stuck in a transitional state" — a restart must not leave a
'queued'/'rendering' job stranded):

  1. a corrupt jobs.json does not kill boot: the desk starts, the bad file
     is moved to jobs.json.corrupt (content preserved), and the store is
     empty afterwards;
  2. the recovered store is functional: a render round-trip through the
     stub backends reaches 'done' with a real WAV and persists to
     jobs.json;
  3. a clean restart with a valid store that contains a job stuck in
     'rendering' downgrades it to 'failed' with the documented
     'interrupted by server restart' error — no job is served in a
     transitional state.

Scenario (hermetic, stdlib-only, no GPU, no network):

  - backends are the throwaway stubs (backends/stubs/serve.py)
  - the desk runs twice in subprocesses on 127.0.0.1 against one scratch
    DATA_DIR: first with a pre-seeded corrupt jobs.json, then after a
    restart with a pre-seeded valid store holding a stuck 'rendering' job
  - the login password is generated at runtime and never appears in this
    file

Run (from the repo root or webapp/tests):

    python3 webapp/tests/test_job_store_recovery.py

or

    python3 -m unittest test_job_store_recovery

Python 3.9 stdlib only.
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

# the README pairing — both artists are in the shipped catalog
ARTIST_A = 'The Stupendium'
ARTIST_B = 'The Cog is Dead'
RENDER_TIMEOUT_S = 120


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


def stop(proc, label, out_sink):
    if proc is None:
        return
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
    if out:
        out_sink.append((label, out))


class JobStoreRecoveryTests(unittest.TestCase):
    stub = None
    desk = None
    desk_proc = None
    base = None
    cookie = None
    scratch = None
    pw = None
    desk_out = []

    @classmethod
    def desk_env(cls, port):
        env = dict(os.environ)
        env.update({
            'PORT': str(port),
            'RADIO_HOST': '127.0.0.1',
            'CATALOG_DIR': REPO,
            'DATA_DIR': os.path.join(cls.scratch, 'data'),
            'RADIO_DIR': os.path.join(cls.scratch, 'radio'),
            'ARCHIVE_DIR': os.path.join(cls.scratch, 'archive'),
            'RADIO_PASSWORD_FILE': os.path.join(cls.scratch, 'pw.txt'),
            'MUSIC_API': f'http://127.0.0.1:{cls.music_p}',
            'IMAGE_API': f'http://127.0.0.1:{cls.image_p}',
            'LLM_API': f'http://127.0.0.1:{cls.llm_p}',
            'LLM_MODEL': 'stub-model',
        })
        return env

    @classmethod
    def start_desk(cls):
        port = free_port()
        cls.desk_proc = subprocess.Popen([sys.executable, 'webapp/server.py'],
                                         env=cls.desk_env(port),
                                         stdout=subprocess.PIPE,
                                         stderr=subprocess.STDOUT, cwd=REPO)
        cls.base = f'http://127.0.0.1:{port}'
        wait_http(cls.base + '/api/me', 60, 'throwaway desk server')
        st, hd, body = request(cls.base, 'POST', '/api/login', {'password': cls.pw})
        assert st == 200, f'login failed: HTTP {st} {body[:200]!r}'
        sc = hd.get('Set-Cookie', '')
        assert sc.startswith('radio_session='), f'login set no session cookie: {sc!r}'
        cls.cookie = sc.split(';', 1)[0]

    @classmethod
    def setUpClass(cls):
        cls.scratch = tempfile.mkdtemp(prefix='airadio-jobstore-')
        cls.music_p, cls.image_p, cls.llm_p = (free_port() for _ in range(3))
        cls.stub = subprocess.Popen(
            [sys.executable, os.path.join(REPO, 'backends', 'stubs', 'serve.py'),
             '--host', '127.0.0.1',
             '--music-port', str(cls.music_p), '--image-port', str(cls.image_p),
             '--llm-port', str(cls.llm_p)],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, cwd=REPO)
        wait_http(f'http://127.0.0.1:{cls.music_p}/health', 30, 'music stub backend')

        cls.pw = secrets.token_hex(8)
        pw_file = os.path.join(cls.scratch, 'pw.txt')
        with open(pw_file, 'w', encoding='utf-8') as f:
            f.write(cls.pw)
        os.chmod(pw_file, 0o600)
        for sub in ('data', 'radio', 'archive'):
            os.makedirs(os.path.join(cls.scratch, sub), exist_ok=True)

    @classmethod
    def tearDownClass(cls):
        for label, proc in (('desk', cls.desk_proc), ('stub', cls.stub)):
            stop(proc, label, cls.desk_out)
        for label, out in cls.desk_out:
            sys.stdout.write(f'\n--- {label} output (diagnostics) ---\n'
                             + out.decode(errors='replace')[-4000:] + '\n')
        if cls.scratch:
            shutil.rmtree(cls.scratch, ignore_errors=True)
            print(f'job-store-recovery: removed scratch {cls.scratch}', flush=True)

    # -- phase 1: corrupt store must not kill boot; quarantined + empty ---

    def _boot_with_corrupt_store(self):
        corrupt = b'{"stale-job": {"status": "rendering"'  # truncated: not valid JSON
        jobs_file = os.path.join(self.scratch, 'data', 'jobs.json')
        with open(jobs_file, 'wb') as f:
            f.write(corrupt)
        self.start_desk()  # raises if the desk does not come up
        st, _, body = request(self.base, 'GET', '/api/jobs', cookie=self.cookie)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(body), [],
                         'job store is not empty after corrupt-file recovery')
        moved = jobs_file + '.corrupt'
        self.assertTrue(os.path.isfile(moved),
                        'corrupt jobs.json was not moved to jobs.json.corrupt')
        with open(moved, 'rb') as f:
            self.assertEqual(f.read(), corrupt,
                             'quarantined jobs.json.corrupt does not preserve the bad bytes')
        self.assertFalse(os.path.isfile(jobs_file),
                         'corrupt jobs.json still present alongside the quarantine copy')

    # -- phase 2: the recovered store is functional ----------------------

    def _render_into_recovered_store(self):
        st, _, body = request(self.base, 'POST', '/api/jobs/music', {
            'caption': 'job-store recovery test render — no style claims',
            'duration_sec': 15, 'seed': 42, 'steps': 15,
            'label': 'Job Store Recovery Test',
            'a': ARTIST_A, 'b': ARTIST_B, 'lead': 'a',
        }, cookie=self.cookie)
        self.assertEqual(st, 200, f'job submit failed: {body[:200]!r}')
        jid = json.loads(body).get('job_id')
        self.assertTrue(jid, f'no job_id in submit response: {body[:200]!r}')
        t0 = time.time()
        while True:
            st, _, body = request(self.base, 'GET', f'/api/jobs/{jid}', cookie=self.cookie)
            self.assertEqual(st, 200)
            job = json.loads(body)
            self.assertIn(job.get('status'), ('queued', 'rendering', 'done'),
                          f'job left the legal statuses: {job.get("status")} '
                          f'{job.get("error")!r}')
            if job['status'] in ('done', 'failed'):
                break
            self.assertLess(time.time() - t0, RENDER_TIMEOUT_S,
                            'render did not finish in %ds' % RENDER_TIMEOUT_S)
            time.sleep(0.3)
        self.assertEqual(job['status'], 'done', f'job failed: {job.get("error")!r}')
        st, _, audio = request(self.base, 'GET', f'/api/audio/{jid}.wav',
                               cookie=self.cookie)
        self.assertEqual(st, 200)
        self.assertEqual(audio[:4], b'RIFF', 'not a WAV file')
        self.assertEqual(audio[8:12], b'WAVE')
        st, _, body = request(self.base, 'GET', '/api/jobs', cookie=self.cookie)
        ids = [j.get('id') for j in json.loads(body)]
        self.assertIn(jid, ids, 'done job missing from /api/jobs after recovery')
        jobs_file = os.path.join(self.scratch, 'data', 'jobs.json')
        self.assertTrue(os.path.isfile(jobs_file),
                        'jobs.json was not (re)created after the quarantine')
        with open(jobs_file) as f:
            store = json.load(f)
        self.assertIn(jid, store, 'done job not persisted to jobs.json')
        self.assertEqual(store[jid]['status'], 'done')
        return jid

    # -- phase 3: restart downgrades a stuck 'rendering' job --------------

    def _restart_downgrades_stuck_rendering(self):
        stop(self.desk_proc, 'desk (phase 2)', self.desk_out)
        self.desk_proc = None
        stuck_id = '20260101-000000-deadbe'
        now = time.time()
        # JOBS is a map of job_id -> record; the key must be the id itself
        stuck = {stuck_id: {'id': stuck_id, 'kind': 'music',
                                         'status': 'rendering',
                                         'cover_status': 'rendering',
                                         'created': now - 60, 'started': now - 30,
                                         'label': 'Stuck Render'}}
        with open(os.path.join(self.scratch, 'data', 'jobs.json'), 'w') as f:
            json.dump(stuck, f)
        self.start_desk()
        st, _, body = request(self.base, 'GET', f'/api/jobs/{stuck_id}',
                              cookie=self.cookie)
        self.assertEqual(st, 200, f'stuck job not served after restart: {body[:200]!r}')
        job = json.loads(body)
        self.assertEqual(job.get('status'), 'failed',
                         f"stuck 'rendering' job not downgraded to 'failed' after "
                         f'restart: {job.get("status")!r} {job.get("error")!r}')
        self.assertEqual(job.get('error'), 'interrupted by server restart',
                         f'wrong restart error: {job.get("error")!r}')
        self.assertEqual(job.get('cover_status'), 'failed',
                         f"stuck cover not downgraded after restart: {job.get('cover_status')!r}")
        self.assertEqual(job.get('cover_error'), 'interrupted by server restart')
        st, _, body = request(self.base, 'GET', '/api/jobs', cookie=self.cookie)
        self.assertEqual(st, 200)
        for j in json.loads(body):
            self.assertIn(j.get('status'), ('done', 'failed'),
                          f"job in a transitional state after restart: "
                          f'{j.get("id")} {j.get("status")!r}')

    def test_job_store_recovery_and_restart_invariants(self):
        self._boot_with_corrupt_store()
        self._render_into_recovered_store()
        self._restart_downgrades_stuck_rendering()


if __name__ == '__main__':
    unittest.main(verbosity=2)
