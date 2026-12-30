#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
"""Contract-level check of the ai-radio model backends (stdlib only).

Checks whatever MUSIC_API / IMAGE_API / LLM_API are set to (plus LLM_MODEL)
against the contracts in BACKENDS.md — lightweight by default. With
--render it does one real short round-trip of each configured service.

    python3 backends/check.py              # health/model probes only (15 s timeouts)
    python3 backends/check.py --render     # + one real render per service
                                           #   (music: 10 s clip, image: 1 cover,
                                           #    up to ~5 min each)
    python3 backends/check.py --music http://music-box:8201 --image ... --llm ... \
        --model <name>                     # override the env vars

Exit codes: 0 = every configured service passed, 1 = something failed,
2 = nothing is configured.
"""
import argparse
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

TIMEOUT = 15                 # plain probes
MUSIC_RENDER_TIMEOUT = 900   # --render only: the desk itself allows an hour
IMAGE_POLL_INTERVAL = 3      # --render only: BACKENDS.md polls history every 3 s
IMAGE_RENDER_DEADLINE = 300  # --render only
PNG_SIG = b'\x89PNG\r\n\x1a\n'

TINY_PNG = base64.b64decode(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAAC0lEQVR4nGP4/x8AAwAB'
    '//wl3FEAAAAASUVORK5CYII=')

MUSIC_RENDER_TEXT = 'A short instrumental piano trio, upright bass and brushed drums.'
DEFAULT_COVER_PROMPT = ('Create a single square album cover artwork that fuses <ref_image_0> and '
                        '<ref_image_1> into one coherent scene, oil painting texture, no text, '
                        'no lettering, no watermark')


class Fail(Exception):
    pass


def http(method, url, body=None, timeout=TIMEOUT, headers=None, raw=False):
    """One HTTP request. Returns (status, bytes-or-parsed-JSON)."""
    data = None
    hdrs = dict(headers or {})
    if body is not None:
        data = json.dumps(body).encode()
        hdrs['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            payload = r.read()
            status = r.status
    except urllib.error.HTTPError as e:
        payload = e.read()
        status = e.code
    if raw:
        return status, payload
    try:
        return status, json.loads(payload)
    except ValueError:
        raise Fail(f'not JSON: {payload[:120]!r}')


def ok_2xx(status):
    return 200 <= status < 300


# --------------------------------------------------------------- music -------

def music_check(base, render):
    status, health = http('GET', base.rstrip('/') + '/health')
    if not ok_2xx(status):
        raise Fail(f'GET /health -> HTTP {status}')
    status, models = http('GET', base.rstrip('/') + '/v1/models')
    if not ok_2xx(status):
        raise Fail(f'GET /v1/models -> HTTP {status}')
    entries = models.get('data', models) if isinstance(models, dict) else models
    if not isinstance(entries, list):
        raise Fail('GET /v1/models: no JSON list of models')
    ids = [e.get('id') if isinstance(e, dict) else str(e) for e in entries]
    model = next((e['id'] for e in entries if isinstance(e, dict)
                  and e.get('family') == 'ace_music' and e.get('id')), None)
    model = model or (ids[0] if ids else 'ace-music-flash')
    detail = f'health ok; models: {", ".join(ids) or "(none)"}'
    if render:
        status, resp = http('POST', base.rstrip('/') + '/v1/tasks/run', {
            'model': model,
            'request': {'text': MUSIC_RENDER_TEXT,
                        'options': {'duration_sec': 10, 'seed': 1,
                                    'num_inference_steps': 15}},
        }, timeout=MUSIC_RENDER_TIMEOUT)
        if status != 200:
            raise Fail(f'POST /v1/tasks/run -> HTTP {status}')
        audio = (resp or {}).get('audio') if isinstance(resp, dict) else None
        if not isinstance(audio, str) or not audio:
            raise Fail('response has no non-empty "audio" string')
        wav = base64.b64decode(audio)
        if not wav.startswith(b'RIFF'):
            raise Fail('decoded audio does not start with RIFF (not a WAV)')
        detail += f'; render ok ({len(wav)} bytes WAV)'
    return detail


# --------------------------------------------------------------- image -------

def cover_graph(a_img, b_img):
    """The desk's graph — BACKENDS.md 'The node graph', verbatim node ids."""
    return {
        '1': {'class_type': 'UNETLoader', 'inputs': {
            'unet_name': 'flux3-image-klein-int8-convrot.safetensors', 'weight_dtype': 'default'}},
        '2': {'class_type': 'CLIPLoader', 'inputs': {
            'clip_name': 'qwen3vl_4b_int8_convrot.safetensors', 'type': 'flux3'}},
        '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'flux2-vae.safetensors'}},
        '4': {'class_type': 'LoadImage', 'inputs': {'image': a_img}},
        '5': {'class_type': 'LoadImage', 'inputs': {'image': b_img}},
        '6': {'class_type': 'CLIPTextEncode', 'inputs': {'text': DEFAULT_COVER_PROMPT, 'clip': ['2', 0]}},
        '12': {'class_type': 'ConditioningZeroOut', 'inputs': {'conditioning': ['6', 0]}},
        '7': {'class_type': 'ReferenceMultiLatent', 'inputs': {
            'positive': ['6', 0], 'negative': ['12', 0], 'vae': ['3', 0],
            'resolution': 'resize', 'resolution.megapixels': 1.0,
            'images': {'image0': ['4', 0], 'image1': ['5', 0]}}},
        '8': {'class_type': 'EmptyFlux2LatentImage', 'inputs': {
            'width': 1024, 'height': 1024, 'batch_size': 1}},
        '9': {'class_type': 'KSampler', 'inputs': {
            'model': ['1', 0], 'positive': ['7', 0], 'negative': ['7', 1],
            'latent_image': ['8', 0], 'seed': 42, 'steps': 16, 'cfg': 1.0,
            'sampler_name': 'euler', 'scheduler': 'simple', 'denoise': 1.0}},
        '10': {'class_type': 'VAEDecode', 'inputs': {'samples': ['9', 0], 'vae': ['3', 0]}},
        '11': {'class_type': 'SaveImage', 'inputs': {
            'filename_prefix': 'ai-radio-cover', 'images': ['10', 0]}},
    }


def comfy_upload(base, png):
    """Multipart upload like the desk's comfy_upload(); returns the stored name."""
    boundary = '----airadiocacheck' + os.urandom(6).hex()
    parts = [
        f'--{boundary}\r\nContent-Disposition: form-data; name="image"; filename="check.png"\r\n'
        f'Content-Type: image/png\r\n\r\n'.encode(),
        png,
        f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="type"\r\n\r\ninput'
        f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue'
        f'\r\n--{boundary}--\r\n'.encode(),
    ]
    req = urllib.request.Request(
        base.rstrip('/') + '/upload/image', data=b''.join(parts), method='POST',
        headers={'Content-Type': f'multipart/form-data; boundary={boundary}'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            status, payload = r.status, r.read()
    except urllib.error.HTTPError as e:
        status, payload = e.code, e.read()
    if not ok_2xx(status):
        raise Fail(f'POST /upload/image -> HTTP {status}')
    try:
        return json.loads(payload)['name']
    except (ValueError, KeyError):
        raise Fail('upload response has no "name"')


def image_check(base, render):
    status, stats = http('GET', base.rstrip('/') + '/system_stats')
    if not ok_2xx(status):
        raise Fail(f'GET /system_stats -> HTTP {status}')
    if not isinstance(stats, dict) or 'system' not in stats:
        raise Fail('system_stats JSON has no "system" key')
    detail = 'system_stats ok'
    if render:
        a = comfy_upload(base, TINY_PNG)
        b = comfy_upload(base, TINY_PNG)
        detail += f'; uploaded {a}, {b}'
        status, resp = http('POST', base.rstrip('/') + '/prompt',
                            {'prompt': cover_graph(a, b)}, timeout=60)
        if not ok_2xx(status):
            raise Fail(f'POST /prompt -> HTTP {status}')
        pid = (resp or {}).get('prompt_id') if isinstance(resp, dict) else None
        if not pid:
            raise Fail('POST /prompt response has no prompt_id')
        detail += f'; queued {pid}'
        # poll history until success/error or the deadline
        deadline = time.time() + IMAGE_RENDER_DEADLINE
        entry = None
        while time.time() < deadline:
            time.sleep(IMAGE_POLL_INTERVAL)
            status, hist = http('GET', base.rstrip('/') + '/history/' + urllib.parse.quote(str(pid)))
            if not ok_2xx(status) or not isinstance(hist, dict):
                continue
            rec = hist.get(str(pid))
            if rec:
                s = (rec.get('status') or {}).get('status_str')
                if s == 'error':
                    raise Fail(f'prompt failed: {str(rec.get("status", {}).get("messages"))[:200]}')
                if s == 'success':
                    entry = rec
                    break
        if entry is None:
            raise Fail(f'no success within {IMAGE_RENDER_DEADLINE} s')
        # first output image, then fetch it and check the PNG signature
        filename = None
        for node in (entry.get('outputs') or {}).values():
            imgs = node.get('images') if isinstance(node, dict) else None
            if imgs:
                filename = imgs[0].get('filename')
                break
        if not filename:
            raise Fail('success record has no output images')
        url = (base.rstrip('/') + '/view?filename=' + urllib.parse.quote(filename)
               + '&type=output')
        status, png = http('GET', url, raw=True)
        if not ok_2xx(status):
            raise Fail(f'GET /view -> HTTP {status}')
        if not png.startswith(PNG_SIG):
            raise Fail('/view did not return PNG bytes')
        detail += f'; cover ok ({len(png)} bytes PNG)'
    return detail


# ----------------------------------------------------------------- llm -------

def llm_check(base, model):
    base = base.rstrip('/')
    if not model:
        status, models = http('GET', base + '/v1/models')
        if not ok_2xx(status):
            raise Fail(f'GET /v1/models -> HTTP {status}')
        entries = models.get('data', models) if isinstance(models, dict) else models
        ids = [e.get('id') if isinstance(e, dict) else str(e) for e in (entries or [])]
        model = ids[0] if ids else None
        if not model:
            raise Fail('no model id in /v1/models and LLM_MODEL is unset')
    body = {
        'model': model,
        'max_tokens': 16,
        'chat_template_kwargs': {'enable_thinking': False},
        'messages': [{'role': 'user', 'content': 'Reply with the single word ready.'}],
    }
    status, resp = http('POST', base + '/v1/chat/completions', body, timeout=60)
    if status == 400 and 'chat_template_kwargs' in body:
        # same fallback as webapp/llm_compat.py: strict servers reject the
        # field; retry once without it before declaring the backend broken
        body.pop('chat_template_kwargs', None)
        status, resp = http('POST', base + '/v1/chat/completions', body, timeout=60)
    if status != 200:
        raise Fail(f'POST /v1/chat/completions -> HTTP {status}')
    try:
        content = resp['choices'][0]['message']['content']
    except (KeyError, IndexError, TypeError):
        raise Fail('response has no choices[0].message.content')
    if not (content or '').strip():
        raise Fail('empty content')
    return f'model {model!r} answered: {content.strip()[:60]!r}'


# ----------------------------------------------------------------- main ------

def main():
    ap = argparse.ArgumentParser(description='check the ai-radio backends against BACKENDS.md')
    ap.add_argument('--music', default=os.environ.get('MUSIC_API', ''), help='music base URL')
    ap.add_argument('--image', default=os.environ.get('IMAGE_API', ''), help='image base URL')
    ap.add_argument('--llm', default=os.environ.get('LLM_API', ''), help='llm base URL')
    ap.add_argument('--model', default=os.environ.get('LLM_MODEL', ''), help='LLM model name')
    ap.add_argument('--render', action='store_true',
                    help='one real short round-trip per service (slow)')
    args = ap.parse_args()

    checks = [('music', args.music, lambda b: music_check(b, args.render)),
              ('image', args.image, lambda b: image_check(b, args.render)),
              ('llm', args.llm, lambda b: llm_check(b, args.model))]

    ran = failed = 0
    for name, base, fn in checks:
        if not base:
            print(f'{name:<6} not configured')
            continue
        ran += 1
        try:
            detail = fn(base)
            print(f'{name:<6} ok — {detail}')
        except Fail as e:
            failed += 1
            print(f'{name:<6} FAIL — {e}')
        except Exception as e:  # network errors, timeouts, ...
            failed += 1
            print(f'{name:<6} FAIL — {type(e).__name__}: {e}')

    if ran == 0:
        print('nothing configured — set MUSIC_API / IMAGE_API / LLM_API '
              '(or pass --music/--image/--llm); see backends/README.md')
        return 2
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())