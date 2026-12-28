#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
"""Happy-path driver for the ai-radio desk: one short end-to-end render.

Queues a single 15-second music job through the desk's own API (the same
route the Fusion tab uses), polls it to completion, then fetches the MP3.

    python3 backends/smoke.py                                   # local desk, 15 s
    python3 backends/smoke.py --desk http://127.0.0.1:8310 --duration 15
    python3 backends/smoke.py --password "$RADIO_PASSWORD"      # if the desk has a login
    python3 backends/smoke.py --timeout 900

Exit codes: 0 on done, 1 on failed / timeout / transport error.
"""
import argparse
import http.cookiejar
import json
import sys
import time
import urllib.error
import urllib.request

CAPTION = 'A punchy nerdcore verse over a banjo and accordion hook, male rap lead'
POLL_INTERVAL = 5


def post_json(opener, url, body, timeout=30):
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json'}, method='POST')
    with opener.open(req, timeout=timeout) as r:
        return r.status, json.loads(r.read())


def get_json(opener, url, timeout=30):
    with opener.open(url, timeout=timeout) as r:
        return r.status, json.loads(r.read())


def main():
    ap = argparse.ArgumentParser(description='end-to-end smoke test of a running ai-radio desk')
    ap.add_argument('--desk', default='http://127.0.0.1:8310', help='desk base URL')
    ap.add_argument('--duration', type=int, default=15, help='seconds to render (15-600)')
    ap.add_argument('--password', default='', help='desk password, if one is set')
    ap.add_argument('--timeout', type=float, default=900, help='total seconds to wait')
    args = ap.parse_args()

    desk = args.desk.rstrip('/')
    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

    try:
        if args.password:
            status, _ = post_json(opener, desk + '/api/login', {'password': args.password})
            if status != 200:
                print(f'FAIL — login returned HTTP {status}')
                return 1
            print(f'logged in to {desk}')

        status, resp = post_json(opener, desk + '/api/jobs/music', {
            'caption': CAPTION,
            'duration_sec': args.duration,
            'seed': 42,
            'steps': 15,
            'a': '',
            'b': '',
        })
        if status != 200 or 'job_id' not in resp:
            print(f'FAIL — POST /api/jobs/music returned HTTP {status}: {resp}')
            return 1
        jid = resp['job_id']
        print(f'queued music job {jid} ({args.duration} s) — polling every {POLL_INTERVAL} s')

        deadline = time.time() + args.timeout
        last = None
        job = {}
        while time.time() < deadline:
            _, job = get_json(opener, f'{desk}/api/jobs/{jid}')
            st = job.get('status')
            if st != last:
                print(f'  [{time.strftime("%H:%M:%S")}] {st}')
                last = st
            if st == 'done':
                break
            if st == 'failed':
                print(f'FAIL — job failed: {job.get("error", "(no error string)")}')
                return 1
            time.sleep(POLL_INTERVAL)
        else:
            print(f'FAIL — job {jid} still "{last}" after {args.timeout:.0f} s; '
                  f'check the Queue tab')
            return 1

        wall = job.get('wall_s')
        print(f'done' + (f' in {wall} s' if wall else '') + f' — {job.get("bytes", "?")} bytes WAV')
        if job.get('cover_status'):
            print(f'cover_status: {job["cover_status"]}'
                  + (f' ({job["cover_error"]})' if job.get('cover_error') else ''))

        with opener.open(f'{desk}/api/audio/{jid}.mp3', timeout=60) as r:
            mp3 = r.read()
            if r.status != 200 or not mp3:
                print(f'FAIL — GET /api/audio/{jid}.mp3 returned HTTP {r.status} with no body')
                return 1
        print(f'MP3 ok: {len(mp3)} bytes at {desk}/api/audio/{jid}.mp3')

        print('\nnext: the track is in the Queue tab — add it to the player from the '
              'Library tab, then open Radio to listen.')
        return 0

    except urllib.error.HTTPError as e:
        print(f'FAIL — HTTP {e.code} from the desk: {e.read()[:200]!r}')
        return 1
    except urllib.error.URLError as e:
        print(f'FAIL — cannot reach the desk at {desk}: {e.reason}')
        return 1


if __name__ == '__main__':
    sys.exit(main())