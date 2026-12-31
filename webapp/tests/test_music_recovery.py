#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Integration tests for the music-backend wedge detector's recovery path.

Runs server.music_post_task against a throwaway in-process fake music backend
(ThreadingHTTPServer on 127.0.0.1:0) that speaks the audio.cpp busy contract:
POST /v1/tasks/run answers HTTP 503 with a JSON server_busy error while a
busy flag file exists, GET /health reports ok once a healthy flag file exists.
The configured MUSIC_RECOVERY_CMD is a script that flips those flags and
counts its invocations, so every case proves exactly what ran — and what did
not — without wall-clock sleeps and without any real backend, SSH or network
beyond loopback.

Cases:
  1. healthy backend: one POST, 200 returned, recovery never runs
  2. wedged-orphan 503 template: recovery runs once, /health polled, the
     identical POST retried once, 200 returned
  3. lock-timeout 503 template: same contract as case 2
  4. retry still busy: exactly one retry (two POSTs total), failure surfaced
  5. cooldown: a second classified 503 within the window does not re-run the
     recovery command
  6. non-matching 503 (foreign error type, non-JSON body): no recovery, no retry

Worker-level watchdog cases (MusicRenderWatchdog + music_post_task sharing a
`recovering` event, the wiring music_worker uses):

  7. a host unreachable during the recovery window (simulated via a
     monkeypatched host_reachable and a flag file — no real 40 s sleeps) does
     not kill the watchdog or leave a stale offline verdict; the retry still
     runs and succeeds, and the watchdog is alive for it
  8. a genuinely unreachable host during the retry still aborts the render and
     is attributed to the backend going offline (offline['hit'])
  9. watchdog tick semantics: the recovery window holds the watchdog off,
     two consecutive failed polls abort, a reachable host resets the counter

All server module globals are saved and restored per test; the temp dirs and
the HTTP server are cleaned up in tearDown.
"""
import atexit
import base64
import json
import os
import shutil
import socket
import struct
import sys
import tempfile
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
WEBAPP = os.path.dirname(HERE)
sys.path.insert(0, WEBAPP)

# Keep the in-process server import from touching the real DATA_DIR /
# ARCHIVE_DIR defaults (module import creates them), mirroring test_units.
_BOOT_TMP = tempfile.mkdtemp(prefix='airadio-music-recovery-boot-')
os.environ.setdefault('DATA_DIR', os.path.join(_BOOT_TMP, 'data'))
os.environ.setdefault('RADIO_DIR', os.path.join(_BOOT_TMP, 'radio'))
os.environ.setdefault('ARCHIVE_DIR', os.path.join(_BOOT_TMP, 'archive'))
atexit.register(shutil.rmtree, _BOOT_TMP, True)

import server  # noqa: E402

# The two exact audio.cpp server_busy message templates (verbatim, as seen in
# the wild and documented in BACKENDS.md).
WEDGED_MSG = ("model 'ace-music-flash' is busy: current inference has run 341105 ms "
              "(busy_timeout_ms=300000); the previous request has likely wedged "
              "and cannot be cancelled")
LOCK_TIMEOUT_MSG = ("model 'ace-music-flash' is busy: timed out after 300000 ms waiting "
                    "for the inference lock")


def _tiny_wav():
    """A structurally valid 16-bit mono PCM WAV with four samples."""
    samples = struct.pack('<4h', 0, 1000, -1000, 0)
    hdr = (b'RIFF' + struct.pack('<I', 36 + len(samples)) + b'WAVE'
           + b'fmt ' + struct.pack('<IHHIIHH', 16, 1, 1, 8000, 16000, 2, 16)
           + b'data' + struct.pack('<I', len(samples)))
    return hdr + samples


class _FakeBackend(BaseHTTPRequestHandler):
    """Stand-in for the audio.cpp music service, driven by files in ctx so the
    recovery script (a separate process) can flip its state."""
    ctx = None

    def log_message(self, *a):
        pass

    def _send(self, status, payload):
        body = payload if isinstance(payload, bytes) else json.dumps(payload).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        ctx = self.ctx
        if self.path == '/health':
            with ctx['lock']:
                ctx['health_polls'] += 1
            if os.path.exists(ctx['healthy_flag']):
                self._send(200, {'status': 'ok'})
            else:
                self._send(200, {'status': 'busy'})
            return
        self._send(404, {'error': 'not found'})

    def do_POST(self):
        ctx = self.ctx
        n = int(self.headers.get('Content-Length', '0'))
        raw = self.rfile.read(n) if n else b''
        if self.path != '/v1/tasks/run':
            self._send(404, {'error': 'not found'})
            return
        with ctx['lock']:
            ctx['runs'].append(json.loads(raw or b'{}'))
        if os.path.exists(ctx['busy_flag']):
            if ctx['raw_503'] is not None:
                self._send(503, ctx['raw_503'])  # non-JSON body
            else:
                self._send(503, {'error': {'type': ctx['busy_type'],
                                           'message': ctx['busy_message']}})
            return
        if ctx.get('hang'):
            # watchdog case: the render request is accepted but never answered.
            # Mark the host unreachable for the monkeypatched TCP poll and go
            # silent — the worker's watchdog must abort this connection.
            with open(ctx['down_flag'], 'w') as f:
                f.write('down')
            time.sleep(5)
            self.close_connection = True
            return
        self._send(200, {'audio': base64.b64encode(ctx['wav']).decode()})


class _FakeBackendCase(unittest.TestCase):
    """Shared harness: the throwaway fake music backend on loopback plus the
    server globals every case saves and restores. Also captures the original
    server.host_reachable so watchdog cases can monkeypatch it safely."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix='airadio-mr-case-')
        self.busy_flag = os.path.join(self.tmp, 'busy')
        self.healthy_flag = os.path.join(self.tmp, 'healthy')
        self.down_flag = os.path.join(self.tmp, 'host-down')
        self.count_file = os.path.join(self.tmp, 'recovery-runs')
        self.ctx = {'lock': threading.Lock(), 'runs': [], 'health_polls': 0,
                    'busy_flag': self.busy_flag, 'healthy_flag': self.healthy_flag,
                    'down_flag': self.down_flag, 'hang': False,
                    'busy_type': 'server_busy', 'busy_message': WEDGED_MSG,
                    'raw_503': None, 'wav': _tiny_wav()}
        _FakeBackend.ctx = self.ctx
        self.srv = ThreadingHTTPServer(('127.0.0.1', 0), _FakeBackend)
        self.srv.daemon_threads = True
        self.base = 'http://127.0.0.1:%d' % self.srv.server_address[1]
        self.thread = threading.Thread(target=self.srv.serve_forever, daemon=True)
        self.thread.start()

        s = server
        self._saved = (s.MUSIC_API, s.MUSIC_RECOVERY_CMD, s.MUSIC_RECOVERY_LAST,
                       s.MUSIC_RECOVERY_COOLDOWN_S, s.MUSIC_RECOVERY_TIMEOUT_S,
                       s.MUSIC_RECOVERY_WAIT_S)
        self._orig_host_reachable = s.host_reachable
        s.MUSIC_API = self.base
        s.MUSIC_RECOVERY_LAST = 0.0
        s.MUSIC_RECOVERY_COOLDOWN_S = 0
        s.MUSIC_RECOVERY_TIMEOUT_S = 10
        s.MUSIC_RECOVERY_WAIT_S = 5  # first health poll answers immediately

    def tearDown(self):
        s = server
        (s.MUSIC_API, s.MUSIC_RECOVERY_CMD, s.MUSIC_RECOVERY_LAST,
         s.MUSIC_RECOVERY_COOLDOWN_S, s.MUSIC_RECOVERY_TIMEOUT_S,
         s.MUSIC_RECOVERY_WAIT_S) = self._saved
        s.host_reachable = self._orig_host_reachable
        self.srv.shutdown()
        self.srv.server_close()
        self.thread.join(timeout=5)
        _FakeBackend.ctx = None
        shutil.rmtree(self.tmp, ignore_errors=True)

    # -- helpers ----------------------------------------------------------

    def _recovery_script(self, clears_busy, down_flag=None):
        """Write a MUSIC_RECOVERY_CMD stand-in: flips the fake backend to
        healthy, optionally clears the busy flag, optionally simulates a
        restart window during which the host is unreachable (down_flag exists
        for the duration), and records each invocation."""
        script = os.path.join(self.tmp, 'recover.sh')
        lines = ['#!/bin/sh']
        if down_flag:
            lines.append('touch %s' % down_flag)
        if clears_busy:
            lines.append('rm -f %s' % self.busy_flag)
        if down_flag:
            # keep the port down across several fast watchdog polls
            lines.append('sleep 0.3')
        lines.append('touch %s' % self.healthy_flag)
        if down_flag:
            lines.append('rm -f %s' % down_flag)
        lines.append('echo run >> %s' % self.count_file)
        with open(script, 'w') as f:
            f.write('\n'.join(lines) + '\n')
        os.chmod(script, 0o755)
        server.MUSIC_RECOVERY_CMD = script
        return script

    def _recovery_count(self):
        try:
            with open(self.count_file) as f:
                return sum(1 for _ in f)
        except FileNotFoundError:
            return 0

    def _body(self):
        # what music_worker builds, including the top-level busy_timeout_ms
        # override (MUSIC_BUSY_TIMEOUT_MS)
        return {'model': 'ace-music-flash',
                'request': {'text': 'a banjo and accordion duel',
                            'options': {'duration_sec': 15, 'seed': 1,
                                        'num_inference_steps': 15}},
                'busy_timeout_ms': 30000}

    def _touch_busy(self, msg=WEDGED_MSG, typ='server_busy', raw=None):
        self.ctx['busy_message'] = msg
        self.ctx['busy_type'] = typ
        self.ctx['raw_503'] = raw
        with open(self.busy_flag, 'w') as f:
            f.write('wedged')


class MusicRecoveryIntegrationTests(_FakeBackendCase):

    # -- cases --------------------------------------------------------------

    def test_healthy_backend_never_runs_recovery(self):
        # Case 1: normal success path. The recovery command is configured (so
        # any accidental trigger would leave evidence) but must never run.
        self._recovery_script(clears_busy=True)
        body = self._body()
        status, data = server.music_post_task(body, {})
        self.assertEqual(status, 200)
        resp = json.loads(data)
        self.assertEqual(base64.b64decode(resp['audio']), self.ctx['wav'])
        self.assertEqual(len(self.ctx['runs']), 1, 'exactly one POST on success')
        self.assertEqual(self.ctx['runs'][0], body,
                         'request body reaches the backend verbatim '
                         '(top-level busy_timeout_ms included)')
        self.assertIn('busy_timeout_ms', self.ctx['runs'][0])
        self.assertEqual(self._recovery_count(), 0, 'recovery must never run')
        self.assertEqual(self.ctx['health_polls'], 0,
                         'health is only polled during recovery')

    def test_wedged_503_recovers_and_retries_once(self):
        # Case 2: the observed wedged-orphan 503. Recovery runs once, health
        # is polled, the identical POST is retried once and succeeds.
        self._touch_busy(WEDGED_MSG)
        self._recovery_script(clears_busy=True)
        body = self._body()
        status, data = server.music_post_task(body, {})
        self.assertEqual(status, 200, data[:200])
        self.assertTrue(json.loads(data).get('audio'))
        self.assertEqual(len(self.ctx['runs']), 2, 'one POST + exactly one retry')
        self.assertEqual(self.ctx['runs'][0], self.ctx['runs'][1],
                         'the retry is the identical request')
        self.assertEqual(self.ctx['runs'][0], body)
        self.assertEqual(self._recovery_count(), 1, 'recovery ran exactly once')
        self.assertGreaterEqual(self.ctx['health_polls'], 1,
                                'recovery polled /health before retrying')

    def test_lock_timeout_503_recovers_and_retries_once(self):
        # Case 3: the second exact template (lock wait timed out).
        self._touch_busy(LOCK_TIMEOUT_MSG)
        self._recovery_script(clears_busy=True)
        body = self._body()
        status, data = server.music_post_task(body, {})
        self.assertEqual(status, 200, data[:200])
        self.assertEqual(len(self.ctx['runs']), 2)
        self.assertEqual(self.ctx['runs'][0], self.ctx['runs'][1])
        self.assertEqual(self._recovery_count(), 1)
        self.assertGreaterEqual(self.ctx['health_polls'], 1)

    def test_retry_still_busy_fails_without_loop(self):
        # Case 4: recovery succeeds but the retry is busy again. Exactly one
        # retry (two POSTs total), then the failure is surfaced — no loop.
        self._touch_busy(WEDGED_MSG)
        self._recovery_script(clears_busy=False)  # healthy, but still busy
        status, data = server.music_post_task(self._body(), {})
        self.assertEqual(status, 503)
        self.assertEqual(len(self.ctx['runs']), 2, 'two POSTs total, never more')
        self.assertEqual(self._recovery_count(), 1, 'recovery ran exactly once')
        # the failure falls through the worker's normal error path:
        # RuntimeError(f'HTTP {status}: {data[:300]...}') with a classified body
        err = f'HTTP {status}: {data[:300].decode("utf-8", "replace")}'
        self.assertTrue(err.startswith('HTTP 503: '))
        self.assertIsNotNone(server.classify_music_busy(status, data))

    def test_cooldown_suppresses_second_recovery(self):
        # Case 5: a second classified 503 inside the cooldown window must not
        # re-run the recovery command.
        server.MUSIC_RECOVERY_COOLDOWN_S = 600
        self._touch_busy(WEDGED_MSG)
        self._recovery_script(clears_busy=False)
        status1, _ = server.music_post_task(self._body(), {})
        self.assertEqual(status1, 503)
        self.assertEqual(len(self.ctx['runs']), 2)  # first call: POST + one retry
        self.assertEqual(self._recovery_count(), 1)
        status2, _ = server.music_post_task(self._body(), {})
        self.assertEqual(status2, 503)
        self.assertEqual(len(self.ctx['runs']), 3,
                         'second call POSTs once and does not retry')
        self.assertEqual(self._recovery_count(), 1,
                         'cooldown suppressed the second recovery')

    def test_non_matching_503_never_recovers(self):
        # Case 6a: a 503 whose error type is foreign — same message text, but
        # not server_busy — must not trigger recovery or a retry.
        self._touch_busy(WEDGED_MSG, typ='rate_limited')
        self._recovery_script(clears_busy=True)
        status, data = server.music_post_task(self._body(), {})
        self.assertEqual(status, 503)
        self.assertEqual(len(self.ctx['runs']), 1, 'no retry on a foreign 503')
        self.assertEqual(self._recovery_count(), 0, 'no recovery on a foreign 503')
        self.assertEqual(self.ctx['health_polls'], 0)

        # Case 6b: a 503 with a non-JSON body — undecodable, never classified.
        self.ctx['runs'].clear()
        self._touch_busy(raw=b'<html>503 Service Unavailable</html>')
        if os.path.exists(self.healthy_flag):
            os.remove(self.healthy_flag)
        status, data = server.music_post_task(self._body(), {})
        self.assertEqual(status, 503)
        self.assertEqual(len(self.ctx['runs']), 1, 'no retry on a non-JSON 503')
        self.assertEqual(self._recovery_count(), 0, 'no recovery on a non-JSON 503')


class MusicRecoveryWatchdogTests(_FakeBackendCase):
    """Worker-level: the render watchdog and music_post_task share the
    `recovering` event exactly the way music_worker wires them. A host that is
    unreachable during the recovery window must not kill the watchdog or leave
    a stale offline verdict; the retry still runs; and a genuinely dead host
    during the retry still aborts the render with the offline attribution."""

    def setUp(self):
        super().setUp()
        # simulate host reachability with a flag file: the recovery script and
        # the hung-render handler both flip it, no real network sleeps
        down_flag = self.down_flag
        server.host_reachable = lambda url, timeout=4: not os.path.exists(down_flag)

    def _start_watchdog(self):
        offline = {'hit': False}
        conn_box = {}
        stop_wd = threading.Event()
        recovering = threading.Event()
        wd = server.MusicRenderWatchdog(self.base, conn_box, offline, stop_wd, recovering)
        wd.interval_s = 0.05  # fast cadence: the restart window spans many polls
        wd_thread = threading.Thread(target=wd.run, daemon=True)
        wd_thread.start()
        return wd, wd_thread, offline, conn_box, stop_wd, recovering

    def test_host_down_during_recovery_keeps_watchdog_and_retry_succeeds(self):
        # Case 7: the restart window keeps the host unreachable across several
        # polls. The watchdog must stand down (recovering is set), survive it,
        # and the retry must still succeed under it.
        self._touch_busy(WEDGED_MSG)
        self._recovery_script(clears_busy=True, down_flag=self.down_flag)
        wd, wd_thread, offline, conn_box, stop_wd, recovering = self._start_watchdog()
        try:
            status, data = server.music_post_task(self._body(), conn_box,
                                                  recovering=recovering, offline=offline)
            self.assertEqual(status, 200, data[:200])
            self.assertTrue(json.loads(data).get('audio'))
            self.assertEqual(len(self.ctx['runs']), 2, 'one POST + exactly one retry')
            self.assertEqual(self._recovery_count(), 1, 'recovery ran exactly once')
            self.assertTrue(wd_thread.is_alive(),
                            'watchdog exited during recovery — the retry is unwatched')
            self.assertFalse(wd.aborted, 'watchdog aborted a render that recovered')
            self.assertFalse(offline['hit'],
                             'stale offline verdict would mislabel this render')
            self.assertEqual(wd.fails, 0)
            self.assertFalse(recovering.is_set(), 'recovering must be cleared after recovery')
        finally:
            stop_wd.set()
            wd_thread.join(timeout=5)

    def test_genuinely_offline_retry_aborts_and_is_attributed(self):
        # Case 8: recovery succeeds, but the host genuinely dies while the
        # retry is in flight. The still-alive watchdog must abort the retry
        # connection and record the verdict the worker attributes the failure
        # to; the aborted POST surfaces as an OSError out of music_post_task
        # (music_worker's except path builds the "went offline" message).
        self.ctx['hang'] = True
        self._touch_busy(WEDGED_MSG)
        self._recovery_script(clears_busy=True, down_flag=self.down_flag)
        wd, wd_thread, offline, conn_box, stop_wd, recovering = self._start_watchdog()
        result = {}

        def run():
            try:
                result['out'] = server.music_post_task(self._body(), conn_box,
                                                       recovering=recovering, offline=offline)
            except BaseException as e:  # the worker catches broadly too
                result['exc'] = e

        caller = threading.Thread(target=run, daemon=True)
        caller.start()
        try:
            caller.join(timeout=30)
            self.assertFalse(caller.is_alive(),
                             'music_post_task never returned after the watchdog abort')
            self.assertIn('exc', result, 'expected the aborted render to raise')
            self.assertIsInstance(result['exc'], OSError,
                                  f'unexpected exception: {result["exc"]!r}')
            self.assertTrue(wd.aborted, 'watchdog did not abort the dead retry connection')
            self.assertTrue(offline['hit'],
                            'offline verdict missing — the worker would misattribute the failure')
            self.assertGreaterEqual(self._recovery_count(), 1,
                                    'recovery ran before the retried POST')
        finally:
            stop_wd.set()
            wd_thread.join(timeout=5)

    def test_tick_semantics_without_threads(self):
        # Case 9: the tick contract in isolation — the recovery window holds
        # the watchdog off no matter how many polls fail, two consecutive
        # failed polls abort + attribute + shut the live connection, and a
        # reachable host resets the failure counter.
        offline = {'hit': False}
        shutdowns = []

        class FakeSock:
            @staticmethod
            def shutdown(how):
                shutdowns.append(how)

        class FakeConn:
            sock = FakeSock()

        conn_box = {'conn': FakeConn()}
        stop = threading.Event()
        recovering = threading.Event()
        orig = server.host_reachable
        try:
            # host down: first tick counts, second aborts, sets the verdict,
            # shuts the connection and ends the watchdog
            server.host_reachable = lambda url, timeout=4: False
            wd = server.MusicRenderWatchdog('http://127.0.0.1:1', conn_box,
                                            offline, stop, recovering)
            self.assertFalse(wd.tick())
            self.assertEqual(wd.fails, 1)
            self.assertFalse(offline['hit'])
            self.assertEqual(shutdowns, [])
            self.assertTrue(wd.tick())
            self.assertTrue(wd.aborted)
            self.assertTrue(offline['hit'])
            self.assertEqual(shutdowns, [socket.SHUT_RDWR])

            # recovery window: repeated failed polls reset the counter and
            # never abort, no matter how many
            recovering.set()
            wd2 = server.MusicRenderWatchdog('http://127.0.0.1:1', {},
                                             {'hit': False}, stop, recovering)
            for _ in range(10):
                self.assertFalse(wd2.tick())
                self.assertEqual(wd2.fails, 0)
            self.assertFalse(wd2.aborted)
            recovering.clear()

            # a reachable host resets the failure counter
            wd3 = server.MusicRenderWatchdog('http://127.0.0.1:1', {},
                                             {'hit': False}, stop, recovering)
            self.assertFalse(wd3.tick())          # fails = 1
            self.assertEqual(wd3.fails, 1)
            server.host_reachable = lambda url, timeout=4: True
            self.assertFalse(wd3.tick())
            self.assertEqual(wd3.fails, 0)
        finally:
            server.host_reachable = orig


if __name__ == '__main__':
    unittest.main(verbosity=2)