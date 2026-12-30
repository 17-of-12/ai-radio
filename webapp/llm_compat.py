# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""LLM chat-completion compatibility helpers.

The reference Radiance/Qwen4 server wants ``chat_template_kwargs:
{"enable_thinking": false}``. Some other OpenAI-compatible servers reject the
unknown field with HTTP 400, so every chat caller retries once without it.
"""
import json
import urllib.error
import urllib.request


def strip_chat_kwargs(body):
    return {k: v for k, v in body.items() if k != 'chat_template_kwargs'}


def post_json_with_400_fallback(http_json, url, body, timeout=120):
    """Call server.http_json('POST', ...), retrying once without
    chat_template_kwargs on HTTP 400. Returns (status, data)."""
    status, data = http_json('POST', url, body, timeout=timeout)
    if status == 400 and 'chat_template_kwargs' in body:
        status, data = http_json('POST', url, strip_chat_kwargs(body), timeout=timeout)
    return status, data


def post_chat_urllib(url, body, timeout=120):
    """urllib variant for standalone scripts. Returns (status, parsed_json).
    Raises on non-HTTP transport errors; HTTP errors return their status/body."""
    def send(b):
        req = urllib.request.Request(url, data=json.dumps(b).encode(),
                                     headers={'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                raw = r.read()
                try:
                    parsed = json.loads(raw)
                except ValueError:
                    parsed = {}
                return r.status, parsed
        except urllib.error.HTTPError as e:
            raw = e.read()
            try:
                parsed = json.loads(raw)
            except ValueError:
                parsed = {'raw': raw.decode('utf-8', 'replace')[:500]}
            return e.code, parsed

    status, data = send(body)
    if status == 400 and 'chat_template_kwargs' in body:
        status, data = send(strip_chat_kwargs(body))
    return status, data
