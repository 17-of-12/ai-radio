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


class ExportAndReleaseScrubTests(unittest.TestCase):
    def test_export_filename_cap_and_scrub_helpers(self):
        import export_radio, build_release
        jid = '20260101-120000-abcdef'
        fn = export_radio.track_filename({'id': jid, 'label': '😀' * 120})
        self.assertLessEqual(len(fn.encode('utf-8')), 255)
        self.assertTrue(fn.startswith(jid + ' - '))
        self.assertTrue(fn.endswith('.mp3'))
        with self.assertRaises(export_radio.ExportError):
            export_radio.track_filename({'id': '../escape', 'label': 'x'})
        dirty = {'artist': 'A', 'rows': ['row-1'], 'nested': {'row_id': 'row-2'},
                 'tracks': [{'title': 'T', 'n': 3, 'added': 'Sep 5, 2020', 'scope': 'x'}]}
        clean = build_release.scrub(dirty)
        self.assertEqual(clean, {'artist': 'A', 'nested': {},
                                 'tracks': [{'title': 'T'}]})
        # the public release tree itself must not carry listening-history ids
        rel = os.path.join(REPO, 'release', 'ai-radio')
        if os.path.isdir(rel):
            import re
            pat = re.compile(r'^(thumbs-up|my-playlist|pl14)-?\d+$')
            for name in ('artists.jsonl', 'tracks.jsonl', 'artist_meta.jsonl', 'pairings.jsonl'):
                path = os.path.join(rel, 'fusion', name)
                if not os.path.isfile(path):
                    continue
                for line in open(path, encoding='utf-8'):
                    for v in re.findall(r'"([^"]+)"', line):
                        self.assertIsNone(pat.match(v), f'{name}: private id {v!r}')


class AddArtistAboutTests(unittest.TestCase):
    def test_add_artist_writes_about_sidecar(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-add-')
        try:
            shutil.copytree(os.path.join(REPO, 'fusion'), os.path.join(tmp, 'fusion'))
            script = (
                "import os, sys, json; sys.path.insert(0, 'webapp'); import add_artist as A; "
                "A.sleep_between_mb_calls = lambda: None; "
                "A.mb_search_artist_ex = lambda name, fast=True: ({'id': 'mbid-test', 'name': name, 'score': 100}, None); "
                "A.mb_genres = lambda mbid, fast=True: (['folk'], ['test']); "
                "A.fetch_cover_mb = lambda *a, **k: False; "
                "A.itunes_tracks = lambda name: [{'track': 'Test Song', 'album': 'Test', 'duration': '3:00'}]; "
                "A.fetch_cover_itunes = lambda *a, **k: False; "
                "A.caption_llm = lambda *a, **k: 'Folk rock: warm male tenor, acoustic guitar and steady drums; clean and close.'; "
                "A.fetch_links = lambda name, mbid=None, allow_search=True, fast=False: ({'artist': name, 'mbid': mbid or '', 'links': {'homepage': 'https://example.org'}, 'mb_status': 'ok'}); "
                "out = A.add_artist(os.environ['CATALOG_DIR'], 'Test About Band', llm_api='', llm_model=''); "
                "meta = A.read_meta(os.path.join(os.environ['CATALOG_DIR'], 'fusion')); "
                "m = meta.get('Test About Band') or {}; "
                "assert (m.get('about') or '').strip(), m; "
                "assert m.get('about_source') == 'derived', m.get('about_source'); "
                "print('about-sidecar ok')"
            )
            env = dict(os.environ)
            env.update({'CATALOG_DIR': tmp})
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                               timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            self.assertIn('about-sidecar ok', p.stdout)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


class RefreshMetaTests(unittest.TestCase):
    def test_refresh_meta_updates_catalog_from_sidecar(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-meta-')
        try:
            shutil.copytree(os.path.join(REPO, 'fusion'), os.path.join(tmp, 'fusion'))
            env = dict(os.environ)
            env.update({'CATALOG_DIR': tmp, 'DATA_DIR': os.path.join(tmp, 'data'),
                        'RADIO_DIR': os.path.join(tmp, 'radio'),
                        'ARCHIVE_DIR': os.path.join(tmp, 'archive')})
            script = (
                "import json, os, sys; sys.path.insert(0, 'webapp'); import server; "
                "a0 = server.CATALOG['artists'][0]['artist']; "
                "p = os.path.join(server.REPO, 'fusion', 'artist_meta.jsonl'); "
                "rows = [json.loads(l) for l in open(p) if l.strip()]; "
                "[r.__setitem__('about', 'NEW ABOUT') for r in rows if r.get('artist') == a0]; "
                "open(p, 'w').write(chr(10).join(json.dumps(r) for r in rows) + chr(10)); "
                "server.refresh_meta(force=True); "
                "cur = next(a for a in server.CATALOG['artists'] if a['artist'] == a0); "
                "assert cur.get('about') == 'NEW ABOUT', cur.get('about'); "
                "print('meta-refresh ok')"
            )
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                               timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            self.assertIn('meta-refresh ok', p.stdout)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


class LogoutAndPublicCacheTests(unittest.TestCase):
    def test_unknown_logout_skips_pbkdf2_and_public0_private_cache(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-unit-')
        env = dict(os.environ)
        env.update({
            'DATA_DIR': os.path.join(tmp, 'data'),
            'RADIO_DIR': os.path.join(tmp, 'radio'),
            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
            'CATALOG_DIR': REPO,
            'RADIO_PASSWORD': 'logout-password',
            'RADIO_PUBLIC': '0',
        })
        env.pop('RADIO_TRUSTED_PROXIES', None)
        os.makedirs(env['RADIO_DIR'], exist_ok=True)
        with open(os.path.join(env['RADIO_DIR'], 'index.html'), 'w') as f:
            f.write('<!doctype html><title>p</title>')
        script = r'''
import http.client, json, os, sys, threading, time
sys.path.insert(0, 'webapp')
import server
calls = {'n': 0}
_orig = server._pw_hash
def counted(pw, salt):
    calls['n'] += 1
    return _orig(pw, salt)
server._pw_hash = counted
server.PASSWORD = 'logout-password'
server.SESSIONS.clear()
# unknown cookie logout: no PBKDF2, no sessions file created
if os.path.exists(server.SESSIONS_FILE):
    os.remove(server.SESSIONS_FILE)
srv = server.BoundedThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
th = threading.Thread(target=srv.serve_forever, daemon=True); th.start()
port = srv.server_address[1]
def req(method, path, headers=None):
    c = http.client.HTTPConnection('127.0.0.1', port, timeout=10)
    c.request(method, path, headers=headers or {})
    r = c.getresponse(); body = r.read(); hd = dict(r.getheaders()); c.close()
    return r.status, hd, body
try:
    st, hd, b = req('POST', '/api/logout', {'Cookie': 'radio_session=unknown'})
    assert st == 200, (st, b)
    assert calls['n'] == 0, calls
    assert not os.path.exists(server.SESSIONS_FILE), 'unknown logout wrote sessions'
    # known token logout does save
    server.SESSIONS['known'] = time.time()
    server.sessions_save()
    before = calls['n']
    st, hd, b = req('POST', '/api/logout', {'Cookie': 'radio_session=known'})
    assert st == 200 and calls['n'] == before + 1, (st, calls)
    # RADIO_PUBLIC=0: unauthenticated /radio/ is 401; authenticated is
    # private/no-store with Vary: Cookie
    st, hd, b = req('GET', '/radio/')
    assert st == 401, (st, hd)
    server.SESSIONS['authed'] = time.time()
    st, hd, b = req('GET', '/radio/', {'Cookie': 'radio_session=authed'})
    assert st == 200, (st, b)
    cc = hd.get('Cache-Control', '')
    assert 'private' in cc and 'no-store' in cc, hd
    assert hd.get('Vary') == 'Cookie', hd
    print('logout/cache ok')
finally:
    srv.shutdown(); srv.server_close()
'''
        try:
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                               timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            self.assertIn('logout/cache ok', p.stdout)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


class PlayerCopyContractTests(unittest.TestCase):
    def test_recorded_player_copy_checksums_match(self):
        p = subprocess.run([sys.executable, os.path.join(WEBAPP, 'check_player_copies.py')],
                           cwd=REPO, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                           timeout=30)
        self.assertEqual(p.returncode, 0, p.stdout)


class JobsWindowTests(unittest.TestCase):
    def test_jobs_window_paging_pinning_and_clamps(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-window-')
        env = dict(os.environ)
        env.update({
            'DATA_DIR': os.path.join(tmp, 'data'),
            'RADIO_DIR': os.path.join(tmp, 'radio'),
            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
            'CATALOG_DIR': REPO,
        })
        script = r"""
import sys
sys.path.insert(0, 'webapp')
import server
jobs = [{'id': str(i), 'kind': 'music', 'status': 'done', 'created': 10000 - i}
        for i in range(250)]
jobs[240]['status'] = 'queued'
jobs[230]['cover_status'] = 'rendering'
win = server.jobs_window(jobs)
assert len(win) == 202, len(win)
assert [j['id'] for j in win[:200]] == [str(i) for i in range(200)]
assert [j['id'] for j in win[200:]] == ['230', '240'], [j['id'] for j in win[200:]]
off = server.jobs_window(jobs, 200, 200)
assert len(off) == 50 and off[0]['id'] == '200' and off[-1]['id'] == '249'
lim = server.jobs_window(jobs, 5)
assert len(lim) == 7 and [j['id'] for j in lim] == ['0', '1', '2', '3', '4', '230', '240']
# offset != 0 must not pin an active job outside the slice
jobs2 = [{'id': str(i), 'kind': 'music', 'status': 'done', 'created': 10000 - i}
         for i in range(250)]
jobs2[220]['status'] = 'queued'
assert [j['id'] for j in server.jobs_window(jobs2, 5, 200)] == [str(i) for i in range(200, 205)]
assert len(server.jobs_window(jobs2)) == 201
assert server.jobs_window([], 0) == []
assert server.jobs_window([], 99999) == []
big = [{'id': str(i), 'kind': 'cover', 'status': 'done', 'created': 5000 - i}
       for i in range(1200)]
assert len(server.jobs_window(big, 99999)) == 1000
assert len(server.jobs_window(big, 0)) == 1
print('jobs_window ok')
"""
        try:
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            self.assertEqual(p.returncode, 0, p.stdout)
            self.assertIn('jobs_window ok', p.stdout)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


class QueueCancelTests(unittest.TestCase):
    def test_delete_cancels_queued_job_but_refuses_rendering(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-cancel-')
        env = dict(os.environ)
        env.update({
            'DATA_DIR': os.path.join(tmp, 'data'),
            'RADIO_DIR': os.path.join(tmp, 'radio'),
            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
            'CATALOG_DIR': REPO,
            'RADIO_PASSWORD': 'cancel-password',
        })
        script = r"""
import json, sys, threading, time, urllib.request, urllib.error
sys.path.insert(0, 'webapp')
import server
server.MUSIC_Q[:] = []
server.IMAGE_Q[:] = []
qjid = server.job_new('music', {'caption': 'x', 'duration_sec': 60, 'seed': 1, 'steps': 1, 'a': 'A', 'b': 'B'})
server.MUSIC_Q.append(qjid)
cid = server.job_new('cover', {'a_slug': 'a', 'b_slug': 'b', 'prompt': 'p', 'seed': 1, 'steps': 1})
server.IMAGE_Q.append(cid)
rjid = server.job_new('music', {'caption': 'y', 'duration_sec': 60, 'seed': 1, 'steps': 1, 'a': 'A', 'b': 'B'})
server.job_update(rjid, status='rendering', started=time.time())
server.SESSIONS['cancel-tok'] = time.time()
srv = server.BoundedThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
th = threading.Thread(target=srv.serve_forever, daemon=True)
th.start()
base = f'http://127.0.0.1:{srv.server_address[1]}'
def post(jid):
    req = urllib.request.Request(base + '/api/jobs/delete',
        data=json.dumps({'id': jid}).encode(), method='POST',
        headers={'Content-Type': 'application/json', 'Cookie': 'radio_session=cancel-tok'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
try:
    st, b = post(qjid)
    assert st == 200, (st, b)
    assert json.loads(b).get('cancelled') is True
    assert qjid not in server.JOBS and qjid not in server.MUSIC_Q
    st, b = post(cid)
    assert st == 200 and json.loads(b).get('cancelled') is True
    assert cid not in server.JOBS and cid not in server.IMAGE_Q
    st, b = post(rjid)
    assert st == 400, (st, b)
    assert rjid in server.JOBS
    # music job with an in-flight cover cannot be deleted (orphan-cover guard)
    dmid = server.job_new('music', {'caption': 'z', 'duration_sec': 60, 'seed': 1, 'steps': 1,
                                    'a': 'A', 'b': 'B', 'status': 'done', 'cover_status': 'rendering'})
    st, b = post(dmid)
    assert st == 409, (st, b)
    assert dmid in server.JOBS
    print('cancel ok')
finally:
    srv.shutdown()
    srv.server_close()
"""
        try:
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            self.assertEqual(p.returncode, 0, p.stdout)
            self.assertIn('cancel ok', p.stdout)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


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
        env.pop('RADIO_TRUSTED_PROXIES', None)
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
            "assert server.TRUSTED_PROXIES == '', repr(server.TRUSTED_PROXIES); "
            "assert server.effective_client_ip('127.0.0.1', '203.0.113.5') == '127.0.0.1'; "
            "assert server.Handler._hostname_of('evil.example') not in server.ALLOWED_HOSTNAMES; "
            "assert '127.0.0.1' in server.ALLOWED_HOSTNAMES; "
            "assert oct(os.stat(server.ARCHIVE).st_mode & 0o777) == '0o700', oct(os.stat(server.ARCHIVE).st_mode & 0o777); "
            "server.archive_meta({'id': 'arch-test', 'label': 'secret'}); "
            "assert oct(os.stat(os.path.join(server.ARCHIVE, 'meta', 'arch-test.json')).st_mode & 0o777) == '0o600'; "
            "now = time.time(); server.SESSIONS.update({f't{i}': now - i for i in range(100)}); "
            "server.SESSIONS['expired'] = now - server.SESSION_TTL_S - 10; "
            "server.sessions_save(); server.SESSIONS.clear(); server.sessions_load(); "
            "assert len(server.SESSIONS) <= server.SESSIONS_MAX, len(server.SESSIONS); "
            "assert 'expired' not in server.SESSIONS; "
            "server.LOGIN_FAILS.clear(); "
            "[server.login_attempt(f'2001:db8::{i:x}') for i in range(12000)]; "
            "assert len(server.LOGIN_FAILS) <= 10001, len(server.LOGIN_FAILS); "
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


class MusicBusyClassifierTests(unittest.TestCase):
    """classify_music_busy is a pure function: exact 503 server_busy templates
    classify, everything else returns None. No network involved."""

    @classmethod
    def setUpClass(cls):
        # keep the in-process server import from touching the real DATA_DIR /
        # ARCHIVE_DIR defaults (module import creates them)
        tmp = tempfile.mkdtemp(prefix='airadio-classify-')
        cls._tmp = tmp
        os.environ.setdefault('DATA_DIR', os.path.join(tmp, 'data'))
        os.environ.setdefault('RADIO_DIR', os.path.join(tmp, 'radio'))
        os.environ.setdefault('ARCHIVE_DIR', os.path.join(tmp, 'archive'))
        import server
        cls.server = server

    @classmethod
    def tearDownClass(cls):
        import shutil
        shutil.rmtree(getattr(cls, '_tmp', ''), ignore_errors=True)

    def _busy_body(self, msg, typ='server_busy'):
        return json.dumps({'error': {'type': typ, 'message': msg}}).encode()

    def test_wedged_template_exact_observed_string(self):
        msg = ("model 'ace-music-flash' is busy: current inference has run 341105 ms "
               "(busy_timeout_ms=300000); the previous request has likely wedged "
               "and cannot be cancelled")
        info = self.server.classify_music_busy(503, self._busy_body(msg))
        self.assertIsNotNone(info)
        self.assertEqual(info['kind'], 'wedged')
        self.assertEqual(info['message'], msg)
        self.assertEqual(info['elapsed_ms'], 341105)
        self.assertEqual(info['busy_timeout_ms'], 300000)

    def test_lock_timeout_template_exact_observed_string(self):
        msg = ("model 'ace-music-flash' is busy: timed out after 300000 ms waiting "
               "for the inference lock")
        info = self.server.classify_music_busy(503, self._busy_body(msg))
        self.assertIsNotNone(info)
        self.assertEqual(info['kind'], 'lock_timeout')
        self.assertEqual(info['message'], msg)
        self.assertEqual(info['waited_ms'], 300000)

    def test_non_503_is_never_classified(self):
        msg = ("model 'ace-music-flash' is busy: timed out after 300000 ms waiting "
               "for the inference lock")
        self.assertIsNone(self.server.classify_music_busy(200, self._busy_body(msg)))
        self.assertIsNone(self.server.classify_music_busy(500, self._busy_body(msg)))

    def test_non_json_and_bad_shapes(self):
        self.assertIsNone(self.server.classify_music_busy(503, b'not json at all'))
        self.assertIsNone(self.server.classify_music_busy(503, b'[]'))
        self.assertIsNone(self.server.classify_music_busy(503, b'{}'))
        self.assertIsNone(self.server.classify_music_busy(
            503, b'{"error": "server_busy"}'))  # error must be a dict
        self.assertIsNone(self.server.classify_music_busy(
            503, json.dumps({'error': {'type': 'server_busy'}}).encode()))  # no message

    def test_wrong_error_type_is_not_classified(self):
        msg = ("model 'ace-music-flash' is busy: timed out after 300000 ms waiting "
               "for the inference lock")
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body(msg, typ='rate_limited')))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body(msg, typ='model_overloaded')))

    def test_unrelated_or_near_miss_messages_are_not_classified(self):
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body('model is busy, try again later')))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body('upstream connect error or disconnect/reset before headers')))
        # near-miss templates must not match (exact strings only)
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body("model 'ace-music-flash' is busy: current inference "
                                 "has run 341105 ms; retry later")))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body("model 'ace-music-flash' is busy: timed out after "
                                 "300000 ms waiting for the render lock")))

    def test_body_may_arrive_as_str(self):
        msg = ("model 'x' is busy: timed out after 30000 ms waiting "
               "for the inference lock")
        info = self.server.classify_music_busy(503, self._busy_body(msg).decode())
        self.assertIsNotNone(info)
        self.assertEqual(info['kind'], 'lock_timeout')
    def test_control_characters_including_c1_are_rejected(self):
        for bad in ('\x85', '\x9b', '\x80'):
            msg = ("model 'a" + bad + "b' is busy: timed out after 300000 ms waiting "
                   "for the inference lock")
            self.assertIsNone(self.server.classify_music_busy(
                503, self._busy_body(msg)), repr(bad))
        msg = ("model 'a' is busy: timed out after 300000 ms waiting "
               "for the inference lock\n")
        self.assertIsNone(self.server.classify_music_busy(503, self._busy_body(msg)))

    def test_control_characters_are_rejected(self):
        # log-injection guard: a control character anywhere in the message
        # (newline, NUL, ANSI escape) must never classify — a classified
        # message is logged verbatim by the recovery path
        base = ("model 'ace-music-flash' is busy: timed out after 300000 ms waiting "
                "for the inference lock")
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body(base + '\n')))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body(base.replace('inference lock', 'inference\nlock'))))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body("model 'a\x00b' is busy: timed out after 300000 ms "
                                 "waiting for the inference lock")))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body('\x1b[31m' + base)))

    def test_model_id_and_numbers_are_bounded(self):
        # a hostile body cannot smuggle an unbounded model id or a huge
        # millisecond number through the capture groups
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body("model 'ace-music-flash' is busy: timed out after "
                                 + '9' * 5000 + " ms waiting for the inference lock")))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body("model 'ace-music-flash' is busy: timed out after "
                                 + '9' * 19 + " ms waiting for the inference lock")))
        self.assertIsNone(self.server.classify_music_busy(
            503, self._busy_body("model '" + 'x' * 200 + "' is busy: timed out after "
                                 "300000 ms waiting for the inference lock")))
        # ...but the largest in-range values still classify
        msg = ("model 'ace-music-flash' is busy: timed out after " + '9' * 18 +
               " ms waiting for the inference lock")
        info = self.server.classify_music_busy(503, self._busy_body(msg))
        self.assertIsNotNone(info)
        self.assertEqual(info['waited_ms'], int('9' * 18))


class MusicRecoveryGuardTests(unittest.TestCase):
    """recover_music_backend guard rails: unconfigured -> False, cooldown
    suppresses without executing the command, allowed attempt runs it."""

    @classmethod
    def setUpClass(cls):
        # keep the in-process server import from touching the real DATA_DIR /
        # ARCHIVE_DIR defaults (module import creates them), mirroring
        # MusicBusyClassifierTests — a standalone run of this class must not
        # create real dirs in the tree or the user library
        tmp = tempfile.mkdtemp(prefix='airadio-recovery-guard-')
        cls._tmp = tmp
        os.environ.setdefault('DATA_DIR', os.path.join(tmp, 'data'))
        os.environ.setdefault('RADIO_DIR', os.path.join(tmp, 'radio'))
        os.environ.setdefault('ARCHIVE_DIR', os.path.join(tmp, 'archive'))
        import server
        cls.server = server

    @classmethod
    def tearDownClass(cls):
        import shutil
        shutil.rmtree(getattr(cls, '_tmp', ''), ignore_errors=True)

    def setUp(self):
        s = self.server
        self._saved = (s.MUSIC_RECOVERY_CMD, s.MUSIC_RECOVERY_LAST,
                       s.MUSIC_RECOVERY_COOLDOWN_S, s.MUSIC_RECOVERY_WAIT_S,
                       s.MUSIC_RECOVERY_TIMEOUT_S, s.MUSIC_API)

    def tearDown(self):
        (self.server.MUSIC_RECOVERY_CMD, self.server.MUSIC_RECOVERY_LAST,
         self.server.MUSIC_RECOVERY_COOLDOWN_S, self.server.MUSIC_RECOVERY_WAIT_S,
         self.server.MUSIC_RECOVERY_TIMEOUT_S, self.server.MUSIC_API) = self._saved

    def _marker_script(self, tmp):
        marker = os.path.join(tmp, 'ran')
        script = os.path.join(tmp, 'recover.sh')
        with open(script, 'w') as f:
            f.write(f'#!/bin/sh\ntouch {marker}\n')
        os.chmod(script, 0o755)
        return script, marker

    def test_unconfigured_returns_false_without_running(self):
        s = self.server
        s.MUSIC_RECOVERY_CMD = ''
        s.MUSIC_RECOVERY_LAST = 0.0
        self.assertFalse(s.recover_music_backend({'kind': 'wedged', 'message': 'x'}))

    def test_cooldown_suppresses_without_executing(self):
        import shutil, time
        tmp = tempfile.mkdtemp(prefix='airadio-recovery-')
        try:
            s = self.server
            script, marker = self._marker_script(tmp)
            s.MUSIC_RECOVERY_CMD = script
            s.MUSIC_RECOVERY_COOLDOWN_S = 600
            s.MUSIC_RECOVERY_LAST = time.time()  # attempted seconds ago
            self.assertFalse(s.recover_music_backend({'kind': 'wedged', 'message': 'x'}))
            self.assertFalse(os.path.exists(marker), 'cooldown must not run the command')
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    def test_allowed_attempt_executes_command_and_reserves_slot(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-recovery-')
        try:
            s = self.server
            script, marker = self._marker_script(tmp)
            s.MUSIC_RECOVERY_CMD = script
            s.MUSIC_RECOVERY_COOLDOWN_S = 0
            s.MUSIC_RECOVERY_TIMEOUT_S = 10
            s.MUSIC_RECOVERY_WAIT_S = 0   # health poll gives up immediately
            s.MUSIC_API = 'http://127.0.0.1:1'  # nothing listens; poll fails fast
            s.MUSIC_RECOVERY_LAST = 0.0
            # backend never comes back here, so the call returns False — but
            # the command must have run and the timestamp reserved
            self.assertFalse(s.recover_music_backend({'kind': 'lock_timeout', 'message': 'x'}))
            self.assertTrue(os.path.exists(marker), 'allowed attempt must run the command')
            self.assertGreater(s.MUSIC_RECOVERY_LAST, 0.0)
            # a second immediate call is now inside the cooldown window
            s.MUSIC_RECOVERY_COOLDOWN_S = 600  # as in the default config
            os.remove(marker)
            self.assertFalse(s.recover_music_backend({'kind': 'wedged', 'message': 'x'}))
            self.assertFalse(os.path.exists(marker), 'cooldown must not run the command')
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


class EnvIntKnobTests(unittest.TestCase):
    """_env_int bounds the music recovery/busy knobs: malformed falls back to
    the default, out-of-range clamps into [lo, hi], and huge digit strings
    cannot overflow (Python 3.11+ rejects >4300-digit ints with ValueError)."""

    @classmethod
    def setUpClass(cls):
        # keep the in-process server import from touching the real DATA_DIR /
        # ARCHIVE_DIR defaults (module import creates them)
        tmp = tempfile.mkdtemp(prefix='airadio-envint-')
        cls._tmp = tmp
        os.environ.setdefault('DATA_DIR', os.path.join(tmp, 'data'))
        os.environ.setdefault('RADIO_DIR', os.path.join(tmp, 'radio'))
        os.environ.setdefault('ARCHIVE_DIR', os.path.join(tmp, 'archive'))
        import server
        cls.server = server

    @classmethod
    def tearDownClass(cls):
        import shutil
        shutil.rmtree(getattr(cls, '_tmp', ''), ignore_errors=True)

    def setUp(self):
        self._saved = os.environ.get('T_KNOB')

    def tearDown(self):
        if self._saved is None:
            os.environ.pop('T_KNOB', None)
        else:
            os.environ['T_KNOB'] = self._saved

    def _set(self, val):
        if val is None:
            os.environ.pop('T_KNOB', None)
        else:
            os.environ['T_KNOB'] = val

    def test_malformed_and_empty_fall_back_to_default(self):
        e = self.server._env_int
        self._set(None)
        self.assertEqual(e('T_KNOB', 7), 7)
        self._set('')
        self.assertEqual(e('T_KNOB', 7), 7)
        self._set('   ')
        self.assertEqual(e('T_KNOB', 7), 7)
        self._set('abc')
        self.assertEqual(e('T_KNOB', 7), 7)
        self._set('3.5')
        self.assertEqual(e('T_KNOB', 7), 7)

    def test_values_clamp_into_bounds(self):
        e = self.server._env_int
        self._set('-5')
        self.assertEqual(e('T_KNOB', 7, lo=0, hi=100), 0)
        self._set('-1')
        self.assertEqual(e('T_KNOB', 7, lo=1, hi=100), 1)
        self._set('0')
        self.assertEqual(e('T_KNOB', 7, lo=0, hi=100), 0)
        self._set('0')
        self.assertEqual(e('T_KNOB', 7, lo=1, hi=100), 1)
        self._set('101')
        self.assertEqual(e('T_KNOB', 7, lo=0, hi=100), 100)
        self._set('50')
        self.assertEqual(e('T_KNOB', 7, lo=0, hi=100), 50)

    def test_huge_values_cannot_overflow(self):
        e = self.server._env_int
        self._set('9' * 5000)
        # Python 3.11+ rejects >4300-digit strings (ValueError -> default);
        # older interpreters parse the huge int and clamp it to hi. Either
        # way the result is bounded and no OverflowError escapes.
        val = e('T_KNOB', 7, lo=0, hi=86400)
        self.assertIn(val, (7, 86400))

    def test_module_knob_defaults_are_in_range(self):
        s = self.server
        self.assertTrue(0 <= s.MUSIC_RECOVERY_COOLDOWN_S <= 86400)
        self.assertTrue(1 <= s.MUSIC_RECOVERY_TIMEOUT_S <= 3600)
        self.assertTrue(0 <= s.MUSIC_RECOVERY_WAIT_S <= 3600)
        self.assertTrue(0 <= s.MUSIC_BUSY_TIMEOUT_MS <= 300000)


class MusicApiNormalizationTests(unittest.TestCase):
    """MUSIC_API is rstrip'd of trailing slashes like LLM_API, so the URLs
    built as MUSIC_API + '/health' and MUSIC_API + '/v1/tasks/run' never
    double the slash."""

    def test_trailing_slash_is_stripped_at_import(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-slash-')
        env = dict(os.environ)
        env.update({
            'DATA_DIR': os.path.join(tmp, 'data'),
            'RADIO_DIR': os.path.join(tmp, 'radio'),
            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
            'MUSIC_API': 'http://127.0.0.1:9/',
        })
        try:
            p = subprocess.run(
                [sys.executable, '-c',
                 "import sys; sys.path.insert(0, 'webapp'); import server; "
                 "print(server.MUSIC_API); "
                 "print(server.MUSIC_API + '/health')"],
                cwd=REPO, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                text=True, timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            out = p.stdout.split()
            self.assertEqual(out[0], 'http://127.0.0.1:9',
                             'MUSIC_API must not keep its trailing slash')
            self.assertEqual(out[1], 'http://127.0.0.1:9/health')
        finally:
            shutil.rmtree(tmp, ignore_errors=True)



class ApiTokenAuthTests(unittest.TestCase):
    """Bearer-token auth for API clients: startup loading, validation,
    fail-closed misconfiguration, and HTTP behavior against the real handler."""

    def _env(self, tmp, **overrides):
        env = dict(os.environ)
        env.pop('RADIO_API_TOKEN', None)
        env.pop('RADIO_API_TOKENS_FILE', None)
        env.update({
            'DATA_DIR': os.path.join(tmp, 'data'),
            'RADIO_DIR': os.path.join(tmp, 'radio'),
            'ARCHIVE_DIR': os.path.join(tmp, 'archive'),
            'CATALOG_DIR': REPO,
            'RADIO_PASSWORD': 'api-password',
        })
        env.update(overrides)
        return env

    def _import(self, tmp, **overrides):
        env = self._env(tmp, **overrides)
        return subprocess.run(
            [sys.executable, '-c', 'import sys; sys.path.insert(0, "webapp"); import server'],
            cwd=REPO, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            text=True, timeout=60)

    def test_token_sources_load_labels_and_hash(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-tokens-')
        tok_a, tok_b, tok_env = 'A' * 32, 'B' * 32, 'C' * 32
        tf = os.path.join(tmp, 'tokens')
        with open(tf, 'w', encoding='utf-8') as f:
            f.write('# comment line\n\nagent-one:' + tok_a + '\n' + tok_b + '\n')
        os.chmod(tf, 0o600)
        script = (
            "import json, sys; sys.path.insert(0, 'webapp'); import server; "
            "print(json.dumps({'a': server.api_token_label(%r), "
            "'b': server.api_token_label(%r), 'env': server.api_token_label(%r), "
            "'wrong': server.api_token_label('D' * 32), "
            "'empty': server.api_token_label(''), "
            "'count': len(server.API_TOKENS)}))"
        ) % (tok_a, tok_b, tok_env)
        try:
            env = self._env(tmp, RADIO_API_TOKENS_FILE=tf, RADIO_API_TOKEN=tok_env)
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                               text=True, timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            got = json.loads(p.stdout.strip().splitlines()[-1])
            self.assertEqual(got, {'a': 'agent-one', 'b': 'line4', 'env': 'env',
                                   'wrong': None, 'empty': None, 'count': 3})
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    def test_bad_token_configuration_refuses_to_start(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-tokens-bad-')
        try:
            good = 'G' * 32
            cases = []
            cases.append(('missing file', {'RADIO_API_TOKENS_FILE': os.path.join(tmp, 'nope')},
                          'cannot read'))
            empty = os.path.join(tmp, 'empty')
            with open(empty, 'w') as f:
                f.write('# only comments\n\n')
            cases.append(('empty file', {'RADIO_API_TOKENS_FILE': empty}, 'no tokens'))
            short = os.path.join(tmp, 'short')
            with open(short, 'w') as f:
                f.write('short:' + 'x' * 10 + '\n')
            cases.append(('short token', {'RADIO_API_TOKENS_FILE': short}, 'at least 24'))
            spaced = os.path.join(tmp, 'spaced')
            with open(spaced, 'w') as f:
                f.write('agent:' + ('x' * 20) + ' ' + ('y' * 20) + '\n')
            cases.append(('whitespace token', {'RADIO_API_TOKENS_FILE': spaced},
                          'whitespace'))
            dup = os.path.join(tmp, 'dup')
            with open(dup, 'w') as f:
                f.write('dup:' + good + '\n')
            cases.append(('duplicate token', {'RADIO_API_TOKENS_FILE': dup,
                                              'RADIO_API_TOKEN': good}, 'duplicates'))
            cases.append(('short env token', {'RADIO_API_TOKEN': 'short'}, 'at least 24'))
            for label, extra, needle in cases:
                p = self._import(tmp, **extra)
                self.assertNotEqual(p.returncode, 0, f'{label}: should refuse startup')
                self.assertIn(needle, p.stdout, f'{label}: {p.stdout[:300]}')
                self.assertNotIn(good, p.stdout, f'{label}: leaked token in output')
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    def test_bearer_auth_over_http_and_cookie_precedence(self):
        import shutil
        tmp = tempfile.mkdtemp(prefix='airadio-tokens-http-')
        try:
            tok1, tok2 = 'T' * 32, 'U' * 32
            tf = os.path.join(tmp, 'tokens')
            with open(tf, 'w') as f:
                f.write('file-agent:' + tok2 + '\n')
            os.makedirs(os.path.join(tmp, 'radio'), exist_ok=True)
            with open(os.path.join(tmp, 'radio', 'index.html'), 'w') as f:
                f.write('<!doctype html><title>p</title>')
            env = self._env(tmp, RADIO_API_TOKEN=tok1, RADIO_API_TOKENS_FILE=tf,
                            RADIO_PUBLIC='0')
            script = r"""
import http.client, json, sys, threading, time
sys.path.insert(0, 'webapp')
import server
srv = server.BoundedThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
th = threading.Thread(target=srv.serve_forever, daemon=True); th.start()
port = srv.server_address[1]
tok1, tok2 = 'T' * 32, 'U' * 32
def req(method, path, headers=None, body=None):
    h = dict(headers or {})
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        h['Content-Type'] = 'application/json'
    c = http.client.HTTPConnection('127.0.0.1', port, timeout=10)
    c.request(method, path, body=data, headers=h)
    r = c.getresponse(); b = r.read(); hd = dict(r.getheaders()); c.close()
    return r.status, hd, b
try:
    st, _, b = req('GET', '/api/catalog')
    assert st == 401, (st, b)
    st, _, b = req('GET', '/api/catalog', {'Authorization': 'Bearer ' + tok1})
    assert st == 200, (st, b)
    st, _, b = req('GET', '/api/catalog', {'Authorization': 'bearer ' + tok2})
    assert st == 200, (st, b)
    st, _, b = req('GET', '/api/me', {'Authorization': 'Bearer ' + tok1})
    assert st == 200 and json.loads(b) == {'authed': True, 'password_set': True}, (st, b)
    for bad in ('Bearer wrong', 'Basic abc', 'Bearer', 'Bearer ' + tok1 + ' extra'):
        st, _, b = req('GET', '/api/jobs', {'Authorization': bad})
        assert st == 401, (bad, st, b)
    # explicit invalid bearer never falls back to a valid session cookie
    server.SESSIONS['live'] = time.time()
    st, _, b = req('GET', '/api/catalog',
                   {'Cookie': 'radio_session=live', 'Authorization': 'Bearer wrong'})
    assert st == 401, (st, b)
    st, _, b = req('GET', '/api/catalog', {'Cookie': 'radio_session=live'})
    assert st == 200, (st, b)
    # POST with bearer works without Origin; cross-origin is still refused
    st, _, b = req('POST', '/api/fusion/suggest',
                   {'Authorization': 'Bearer ' + tok1},
                   {'a': 'The Stupendium', 'b': 'The Cog is Dead', 'lead': 'a'})
    assert st == 200 and json.loads(b).get('draft'), (st, b)
    st, _, b = req('POST', '/api/fusion/suggest',
                   {'Authorization': 'Bearer ' + tok1, 'Origin': 'https://evil.example'},
                   {'a': 'The Stupendium', 'b': 'The Cog is Dead'})
    assert st == 403, (st, b)
    # RADIO_PUBLIC=0: token unlocks /radio/ like a session cookie
    st, _, b = req('GET', '/radio/')
    assert st == 401, (st, b)
    st, hd, b = req('GET', '/radio/', {'Authorization': 'Bearer ' + tok1})
    assert st == 200, (st, b)
    assert 'private' in hd.get('Cache-Control', '') and hd.get('Vary') == 'Cookie', hd
    # logout clears a cookie, not a bearer token
    st, _, b = req('POST', '/api/logout', {'Authorization': 'Bearer ' + tok1})
    assert st == 200, (st, b)
    st, _, b = req('GET', '/api/catalog', {'Authorization': 'Bearer ' + tok1})
    assert st == 200, (st, b)
    print('api token http ok')
finally:
    srv.shutdown(); srv.server_close()
"""
            p = subprocess.run([sys.executable, '-c', script], cwd=REPO, env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                               text=True, timeout=60)
            self.assertEqual(p.returncode, 0, p.stdout)
            self.assertIn('api token http ok', p.stdout)
            self.assertNotIn(tok1, p.stdout)
            self.assertNotIn(tok2, p.stdout)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    unittest.main(verbosity=2)
