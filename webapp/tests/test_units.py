#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Small hermetic unit checks: LLM 400 fallback, server hardening constants,
and session invalidation when the configured password changes."""
import json
import os
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
WEBAPP = os.path.dirname(HERE)
REPO = os.path.dirname(WEBAPP)
sys.path.insert(0, WEBAPP)

import llm_compat  # noqa: E402


class LLMCompatTests(unittest.TestCase):
    def test_http_json_retries_without_chat_template_kwargs_on_400(self):
        calls = []

        def fake_http_json(method, url, body=None, timeout=60):
            calls.append(dict(body))
            if 'chat_template_kwargs' in body or body.get('force400'):
                return 400, b'{"error":"unknown field"}'
            return 200, b'{"ok":true}'

        body = {'model': 'm', 'messages': [], 'chat_template_kwargs': {'enable_thinking': False}}
        st, data = llm_compat.post_json_with_400_fallback(
            fake_http_json, 'http://llm/v1/chat/completions', body, timeout=5)
        self.assertEqual(st, 200)
        self.assertEqual(len(calls), 2)
        self.assertIn('chat_template_kwargs', calls[0])
        self.assertNotIn('chat_template_kwargs', calls[1])
        # a 400 without the field is not retried
        calls.clear()
        st, _ = llm_compat.post_json_with_400_fallback(
            fake_http_json, 'http://llm/v1/chat/completions', {'model': 'm', 'force400': True}, timeout=5)
        self.assertEqual(st, 400)
        self.assertEqual(len(calls), 1)

    def test_urllib_retries_on_400(self):
        seen = []

        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_POST(self):
                n = int(self.headers.get('Content-Length', '0'))
                b = json.loads(self.rfile.read(n) or b'{}')
                seen.append(b)
                if 'chat_template_kwargs' in b:
                    out = b'{"error":"bad field"}'
                    self.send_response(400)
                else:
                    out = b'{"choices":[{"message":{"content":"ok"}}]}'
                    self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', str(len(out)))
                self.end_headers()
                self.wfile.write(out)

        srv = HTTPServer(('127.0.0.1', 0), H)
        th = threading.Thread(target=srv.serve_forever, daemon=True)
        th.start()
        try:
            url = f'http://127.0.0.1:{srv.server_address[1]}/v1/chat/completions'
            body = {'model': 'm', 'chat_template_kwargs': {'enable_thinking': False}}
            st, data = llm_compat.post_chat_urllib(url, body, timeout=5)
            self.assertEqual(st, 200)
            self.assertEqual(data['choices'][0]['message']['content'], 'ok')
            self.assertEqual(len(seen), 2)
            self.assertNotIn('chat_template_kwargs', seen[1])
        finally:
            srv.shutdown()
            srv.server_close()


class FetchHardeningTests(unittest.TestCase):
    def test_link_host_allowlist_and_safe_redirects(self):
        import add_artist
        self.assertEqual(add_artist._clean_link('youtube', 'https://www.youtube.com/watch?v=1'),
                         'https://www.youtube.com/watch?v=1')
        self.assertEqual(add_artist._clean_link('youtube', 'https://youtu.be/abc'),
                         'https://youtu.be/abc')
        self.assertEqual(add_artist._clean_link('youtube', 'https://evil.example/watch'), '')
        self.assertEqual(add_artist._clean_link('wikidata', 'javascript:alert(1)'), '')
        self.assertEqual(add_artist._clean_link('bandcamp', 'https://artist.bandcamp.com/x'),
                         'https://artist.bandcamp.com/x')
        self.assertEqual(add_artist._clean_link('homepage', 'https://example.org'), 'https://example.org')
        self.assertEqual(add_artist._clean_link('homepage', 'ftp://example.org'), '')

        # a redirect to an unlisted host or plain http is refused, not followed
        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_GET(self):
                self.send_response(302)
                self.send_header('Location', 'https://evil.example/payload')
                self.send_header('Content-Length', '0')
                self.end_headers()

        srv = HTTPServer(('127.0.0.1', 0), H)
        th = threading.Thread(target=srv.serve_forever, daemon=True)
        th.start()
        try:
            url = f'http://127.0.0.1:{srv.server_address[1]}/x'
            with self.assertRaises(urllib.error.URLError):
                add_artist._get(url, timeout=3)
        finally:
            srv.shutdown()
            srv.server_close()


class CoverRerollGateTests(unittest.TestCase):
    def test_cover_reroll_gate_blocks_second_request_while_queued(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-unit-')
        env = dict(os.environ)
        env.update({
            'DATA_DIR': os.path.join(tmp, 'data'),
            'RADIO_DIR': os.path.join(tmp, 'radio'),
            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
            'CATALOG_DIR': REPO,
            'RADIO_PASSWORD': 'gate-password',
        })
        script = r'''
import json, sys, threading, time, urllib.request, urllib.error
sys.path.insert(0, 'webapp')
import server
# Keep the first re-roll's cover_status='queued' without starting real work.
server.mashup_cover_thread = lambda jid: None
jid = server.job_new('music', {'a': 'A', 'b': 'B', 'status': 'done',
                               'cover_status': 'done', 'caption': 'x'})
server.SESSIONS['gate-tok'] = time.time()
srv = server.BoundedThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
th = threading.Thread(target=srv.serve_forever, daemon=True)
th.start()
base = f'http://127.0.0.1:{srv.server_address[1]}'
def post():
    req = urllib.request.Request(base + f'/api/jobs/{jid}/cover', data=b'{}',
                                 method='POST',
                                 headers={'Content-Type': 'application/json',
                                          'Cookie': 'radio_session=gate-tok'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
try:
    st1, b1 = post()
    st2, b2 = post()
    print('first', st1, b1[:80], 'second', st2, b2[:80])
    assert st1 == 200, (st1, b1)
    assert st2 == 409, (st2, b2)
    print('gate ok')
finally:
    srv.shutdown()
    srv.server_close()
'''
        try:
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                               timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            self.assertIn('gate ok', p.stdout)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


class PlayerCopyContractTests(unittest.TestCase):
    def test_recorded_player_copy_checksums_match(self):
        p = subprocess.run([sys.executable, os.path.join(WEBAPP, 'check_player_copies.py')],
                           cwd=REPO, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                           timeout=30)
        self.assertEqual(p.returncode, 0, p.stdout)


class ServerHardeningTests(unittest.TestCase):
    def _run(self, script, password):
        tmp = tempfile.mkdtemp(prefix='airadio-unit-')
        env = dict(os.environ)
        env.update({
            'DATA_DIR': os.path.join(tmp, 'data'),
            'RADIO_DIR': os.path.join(tmp, 'radio'),
            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
            'CATALOG_DIR': REPO,
            'RADIO_PASSWORD': password,
        })
        try:
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                               timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            return p.stdout
        finally:
            import shutil
            shutil.rmtree(tmp, ignore_errors=True)

    def test_hardening_constants_and_password_change_invalidates_session(self):
        setup = (
            "import os, sys, json, time; sys.path.insert(0, 'webapp'); import server; "
            "server.SESSIONS['tok'] = time.time(); "
            "assert oct(os.stat(server.DATA).st_mode & 0o777) == '0o700', oct(os.stat(server.DATA).st_mode & 0o777); "
            "now = time.time(); server.SESSIONS.update({f't{i}': now - i for i in range(100)}); "
            "server.SESSIONS['expired'] = now - server.SESSION_TTL_S - 10; "
            "server.sessions_save(); server.SESSIONS.clear(); server.sessions_load(); "
            "assert len(server.SESSIONS) <= server.SESSIONS_MAX, len(server.SESSIONS); "
            "assert 'expired' not in server.SESSIONS; "
            "print(json.dumps({'timeout': server.Handler.timeout, "
            "'music_q': server.MAX_MUSIC_QUEUE, 'image_q': server.MAX_IMAGE_QUEUE, "
            "'csp': server.Handler.CSP, 'bounded': hasattr(server, 'BoundedThreadingHTTPServer')}))"
        )
        out = self._run(setup, 'alpha-password')
        info = json.loads(out.strip().splitlines()[-1])
        self.assertGreaterEqual(info['timeout'], 10)
        self.assertGreater(info['music_q'], 0)
        self.assertGreater(info['image_q'], 0)
        self.assertIn("script-src 'self'", info['csp'])
        self.assertTrue(info['bounded'])
        # queue bounds are based on active jobs and the helpers report full
        qtest = (
            "import sys; sys.path.insert(0, 'webapp'); import server; "
            "server.MAX_MUSIC_QUEUE = 1; server.MAX_IMAGE_QUEUE = 1; "
            "server.JOBS.update({'m1': {'kind': 'music', 'status': 'rendering'}, "
            "'c1': {'kind': 'cover', 'status': 'queued'}}); "
            "print('music full', server.music_queue_full(), 'image full', server.image_queue_full()); "
            "server.JOBS['m1']['status'] = 'done'; server.JOBS['c1']['status'] = 'failed'; "
            "print('after done', server.music_queue_full(), server.image_queue_full())"
        )
        qout = self._run(qtest, 'alpha-password').strip().splitlines()
        self.assertIn('music full True image full True', qout)
        self.assertIn('after done False False', qout)
        # startup guard: non-loopback bind without password refuses unless opted in
        gtest = (
            "import sys; sys.path.insert(0, 'webapp'); import server; "
            "print(bool(server.bind_security_error('0.0.0.0', '')), "
            "bool(server.bind_security_error('0.0.0.0', 'pw')), "
            "bool(server.bind_security_error('0.0.0.0', '', True)), "
            "bool(server.bind_security_error('127.0.0.1', '')))"
        )
        self.assertEqual(self._run(gtest, 'alpha-password').strip().splitlines()[-1],
                         'True False False False')
        # same password: token survives reload
        same = self._run(
            "import sys; sys.path.insert(0, 'webapp'); import server; "
            "print('YES' if server.session_valid('tok') else 'NO')", 'alpha-password')
        self.assertEqual(same.strip().splitlines()[-1], 'NO')  # fresh tmp DATA: token absent
        # changing the password invalidates a token persisted under the old one
        # (use one shared DATA_DIR across both imports)
        tmp = tempfile.mkdtemp(prefix='airadio-unit-sess-')
        try:
            def run_with(pw, script):
                env = dict(os.environ)
                env.update({'DATA_DIR': os.path.join(tmp, 'data'),
                            'RADIO_DIR': os.path.join(tmp, 'radio'),
                            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
                            'CATALOG_DIR': REPO, 'RADIO_PASSWORD': pw})
                p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                                   stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                   text=True, timeout=60)
                self.assertEqual(p.returncode, 0, p.stdout)
                return p.stdout.strip().splitlines()[-1]
            run_with('alpha-password',
                     "import sys, time; sys.path.insert(0, 'webapp'); import server; "
                     "server.SESSIONS['tok'] = time.time(); server.sessions_save(); print('saved')")
            self.assertEqual(run_with('alpha-password',
                "import sys; sys.path.insert(0, 'webapp'); import server; "
                "print('YES' if server.session_valid('tok') else 'NO')"), 'YES')
            self.assertEqual(run_with('beta-password',
                "import sys; sys.path.insert(0, 'webapp'); import server; "
                "print('YES' if server.session_valid('tok') else 'NO')"), 'NO')
            # legacy files (no password verifier) are discarded on load
            legacy = os.path.join(tmp, 'data')
            os.makedirs(legacy, exist_ok=True)
            with open(os.path.join(legacy, 'sessions.json'), 'w') as f:
                json.dump({'toklegacy': 9999999999}, f)
            self.assertEqual(run_with('alpha-password',
                "import sys; sys.path.insert(0, 'webapp'); import server; "
                "print('YES' if server.session_valid('toklegacy') else 'NO')"), 'NO')
            with open(os.path.join(legacy, 'sessions.json'), 'w') as f:
                json.dump(['toklist'], f)
            self.assertEqual(run_with('alpha-password',
                "import sys; sys.path.insert(0, 'webapp'); import server; "
                "print('YES' if server.session_valid('toklist') else 'NO')"), 'NO')
        finally:
            import shutil
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    unittest.main(verbosity=2)
