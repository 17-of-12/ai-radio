#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
"""Three tiny stand-in backends for ai-radio — no GPU, no weights, stdlib only.

Implements the "Minimal stand-ins" contracts from BACKENDS.md:

  music  POST /v1/tasks/run       -> {"audio": "<base64 of a real 1 s sine WAV>"}
         GET  /health, /v1/models
  image  POST /upload/image       -> {"name": "stub-<n>.png"}
         POST /prompt             -> {"prompt_id": "stub-<n>"}
         GET  /history/<id>       -> a success record with one output image
         GET  /view?filename=...  -> a tiny real PNG
         GET  /system_stats
  llm    POST /v1/chat/completions -> one canned ~300-character paragraph

Start it, then launch the desk against the URLs it prints:

  python3 backends/stubs/serve.py
  MUSIC_API=http://127.0.0.1:9101 IMAGE_API=http://127.0.0.1:9102 \\
  LLM_API=http://127.0.0.1:9103 LLM_MODEL=stub-model python3 webapp/server.py
"""
import argparse
import base64
import io
import itertools
import json
import math
import re
import struct
import threading
import urllib.parse
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# A tiny but real 1x1 PNG (verified to start with the PNG signature at import).
TINY_PNG_B64 = ('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAAC0lEQVR4nGP4/x8AAwAB'
                '//wl3FEAAAAASUVORK5CYII=')
TINY_PNG = base64.b64decode(TINY_PNG_B64)
assert TINY_PNG.startswith(b'\x89PNG\r\n\x1a\n'), 'embedded stub PNG is not a PNG'

# One paragraph, no newlines, no markdown fences, and inside the 200-450
# character window the desk's caption validator accepts — so this single
# string satisfies every desk caller (music caption, artist writeup, titles,
# lyrics).
LLM_REPLY = ("Steampunk dark waltz: baroque string stabs, music-box celesta and hurdy-gurdy over a "
             "driving industrial four-on-the-floor beat. Male baritone lead, theatrical and slightly "
             "sneering, with a darker female voice answering on the hook. Minor-key cabaret drama, "
             "brass-hall reverb, clockwork percussion ticking under the verse.")

_counter = itertools.count(1)
_counter_lock = threading.Lock()


def stub_n():
    with _counter_lock:
        return next(_counter)


def sine_wav_b64(seconds=1.0, rate=48000, freq=440.0):
    """A real PCM16 stereo 440 Hz sine WAV, generated in memory, base64-encoded."""
    frames = int(seconds * rate)
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(rate)
        chunks = []
        for i in range(frames):
            v = int(0.8 * 32767 * math.sin(2.0 * math.pi * freq * i / rate))
            v = max(-32768, min(32767, v))
            chunks.append(struct.pack('<hh', v, v))
        w.writeframes(b''.join(chunks))
    return base64.b64encode(buf.getvalue()).decode('ascii')


class StubHandler(BaseHTTPRequestHandler):
    server_version = 'ai-radio-stub/1.0'

    # -- helpers ----------------------------------------------------------
    def log_message(self, fmt, *args):  # keep the console quiet
        pass

    def _send(self, code, body, ctype='application/json'):
        if isinstance(body, (dict, list)):
            body = json.dumps(body).encode()
        elif isinstance(body, str):
            body = body.encode()
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _json_body(self):
        """Consume the request body and return it parsed (or {} )."""
        n = int(self.headers.get('Content-Length') or 0)
        raw = self.rfile.read(n) if n else b''
        try:
            return json.loads(raw or b'{}')
        except ValueError:
            return {}

    def _404(self):
        self._send(404, {'error': 'not found', 'path': self.path})

    # -- music ------------------------------------------------------------
    def do_music_GET(self, path, query):
        if path == '/health':
            self._send(200, {'status': 'ok'})
        elif path == '/v1/models':
            self._send(200, {'data': [{'id': 'ace-music-flash', 'family': 'ace_music'}]})
        else:
            self._404()

    def do_music_POST(self, path):
        if path == '/v1/tasks/run':
            self._json_body()  # consumed; the stub always answers the same
            self._send(200, {'audio': sine_wav_b64()})
        else:
            self._404()

    # -- image ------------------------------------------------------------
    def do_image_GET(self, path, query):
        if path == '/system_stats':
            self._send(200, {'system': {'comfyui_version': '0.0.0-stub', 'ai-radio': 'stub'}})
        elif path.startswith('/history/'):
            pid = urllib.parse.unquote(path[len('/history/'):])
            self._send(200, {pid: {
                'status': {'status_str': 'success', 'status_completed': None, 'completed': True},
                'outputs': {'11': {'images': [{'filename': 'stub.png',
                                               'subfolder': '',
                                               'type': 'output'}]}},
            }})
        elif path == '/view':
            self._send(200, TINY_PNG, ctype='image/png')
        else:
            self._404()

    def do_image_POST(self, path):
        if path == '/upload/image':
            body = self.rfile.read(int(self.headers.get('Content-Length') or 0))
            # ComfyUI stores the upload under a name and returns it; echoing the
            # multipart filename keeps the same shape (the LoadImage nodes use it)
            m = re.search(rb'filename="([^"]+)"', body)
            name = m.group(1).decode('utf-8', 'replace') if m else f'stub-{stub_n()}.png'
            self._send(200, {'name': name})
        elif path == '/prompt':
            self._json_body()
            self._send(200, {'prompt_id': f'stub-{stub_n()}', 'number': 0})
        else:
            self._404()

    # -- llm --------------------------------------------------------------
    def do_llm_GET(self, path, query):
        if path == '/health':
            self._send(200, {'status': 'ok'})
        elif path == '/v1/models':
            self._send(200, {'data': [{'id': 'stub-model'}]})
        else:
            self._404()

    def do_llm_POST(self, path):
        if path == '/v1/chat/completions':
            self._json_body()
            self._send(200, {'choices': [{'message': {'role': 'assistant',
                                                      'content': LLM_REPLY}}]})
        else:
            self._404()

    # -- dispatch ---------------------------------------------------------
    def _handle(self, method):
        parts = urllib.parse.urlsplit(self.path)
        path = parts.path
        fn = getattr(self, f'do_{self.service}_{method}', None)
        if fn is None:
            return self._404()
        return fn(path, parts.query) if method == 'GET' else fn(path)

    def do_GET(self):
        self._handle('GET')

    def do_POST(self):
        self._handle('POST')


def make_handler(service):
    """Bind one service name ('music'/'image'/'llm') to a handler class."""
    return type(f'{service.capitalize()}Handler', (StubHandler,), {'service': service})


def serve(host, ports):
    servers = []
    for service, port in ports:
        httpd = ThreadingHTTPServer((host, port), make_handler(service))
        t = threading.Thread(target=httpd.serve_forever, daemon=True,
                             name=f'ai-radio-stub-{service}')
        t.start()
        servers.append((service, httpd, t))
    return servers


def main():
    ap = argparse.ArgumentParser(description='ai-radio stub backends (music + image + llm)')
    ap.add_argument('--host', default='127.0.0.1')
    ap.add_argument('--music-port', type=int, default=9101)
    ap.add_argument('--image-port', type=int, default=9102)
    ap.add_argument('--llm-port', type=int, default=9103)
    args = ap.parse_args()

    ports = [('music', args.music_port), ('image', args.image_port), ('llm', args.llm_port)]
    serve(args.host, ports)

    print('ai-radio stub backends — fake renders, no GPU needed (contracts: BACKENDS.md)', flush=True)
    print(f'export MUSIC_API=http://{args.host}:{args.music_port}', flush=True)
    print(f'export IMAGE_API=http://{args.host}:{args.image_port}', flush=True)
    print(f'export LLM_API=http://{args.host}:{args.llm_port}', flush=True)
    print('export LLM_MODEL=stub-model', flush=True)
    print(f'serving on {args.host} ports {args.music_port}/{args.image_port}/{args.llm_port} — Ctrl+C to stop', flush=True)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()