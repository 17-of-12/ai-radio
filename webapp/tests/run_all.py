#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""ai-radio test entry point.

Usage (from the repo root, dev tree or release tree):

    python3 webapp/tests/run_all.py

Runs the unit, contract, cover-isolation, player and JS-validator suites; all must pass:

  1. The python3 unittest contract suite (test_desk.py), unit checks (test_units.py),
     cover-isolation, job-store recovery and music wedge-detector recovery
     (test_music_recovery.py — in-process fake backend on loopback) suites
     against a throwaway desk server. The server is hermetic: DATA_DIR, RADIO_DIR,
     ARCHIVE_DIR and RADIO_PASSWORD_FILE all live under a /tmp scratch dir,
     so the tree's real job store (webapp/data) and the library
     (~/.local/share/ai-radio) are never touched. The backends are the
     throwaway stubs (backends/stubs/serve.py) — no GPU, no models. The
     login password and API bearer token are generated at runtime and never
     appear in this file. The tree's exported player (webapp/radio) is mirrored into the scratch
     RADIO_DIR first, so the desk serves /radio/ exactly as production would.

  2. The player harness (node webapp/radio/test-player-info.js), run from
     the repo root per AGENTS.md. It reads the exported playlist.js +
     radio-info.json read-only when both are present, else its built-in
     fixtures; plus the pure JS radio-validate and queue-view suites and the
     desk script-load safety net (test_desk_scripts.js).

Any failure exits non-zero. The scratch dir and both subprocesses are
cleaned up on every exit path.
"""
import os
import secrets
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TESTS = os.path.dirname(os.path.abspath(__file__))


def free_port():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
    s.close()
    return port


def wait_http(url, timeout, what):
    """Poll GET url until it answers HTTP 200."""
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


def stop(proc, label):
    if proc is None:
        return
    try:
        if proc.poll() is None:
            proc.terminate()
        proc.wait(timeout=5)
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass
    print(f'ai-radio tests: stopped {label}', flush=True)


def main():
    node = shutil.which('node')
    if not node:
        print('FATAL: node not found in PATH — the player harness needs it (AGENTS.md)', flush=True)
        return 1
    scratch = tempfile.mkdtemp(prefix='airadio-tests-')
    print(f'ai-radio tests: scratch dir {scratch}', flush=True)
    desk = None
    stub = None
    rc = 1
    try:
        music_p, image_p, llm_p, desk_p = (free_port() for _ in range(4))
        stub = subprocess.Popen(
            [sys.executable, os.path.join(REPO, 'backends', 'stubs', 'serve.py'),
             '--host', '127.0.0.1',
             '--music-port', str(music_p), '--image-port', str(image_p),
             '--llm-port', str(llm_p)],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, cwd=REPO)
        wait_http(f'http://127.0.0.1:{music_p}/health', 30, 'music stub backend')
        print('ai-radio tests: stub backends up '
              f'(music {music_p}, image {image_p}, llm {llm_p})', flush=True)

        # throwaway login password + API bearer token — runtime-generated,
        # never checked in
        pw = secrets.token_hex(8)
        pw_file = os.path.join(scratch, 'pw.txt')
        with open(pw_file, 'w', encoding='utf-8') as f:
            f.write(pw)
        os.chmod(pw_file, 0o600)
        api_token = secrets.token_urlsafe(32)

        # mirror the tree's exported player into the scratch RADIO_DIR so
        # the desk serves /radio/ exactly as production would (the publish
        # round-trip then exports into the scratch copy, never the tree)
        shutil.copytree(os.path.join(REPO, 'webapp', 'radio'),
                        os.path.join(scratch, 'radio'), dirs_exist_ok=True)

        env = dict(os.environ)
        env.pop('RADIO_API_TOKENS_FILE', None)
        env.update({
            'PORT': str(desk_p),
            'RADIO_HOST': '127.0.0.1',
            'RADIO_API_TOKEN': api_token,
            'CATALOG_DIR': REPO,
            'DATA_DIR': os.path.join(scratch, 'data'),
            'RADIO_DIR': os.path.join(scratch, 'radio'),
            'ARCHIVE_DIR': os.path.join(scratch, 'archive'),
            'RADIO_PASSWORD_FILE': pw_file,
            'MUSIC_API': f'http://127.0.0.1:{music_p}',
            'IMAGE_API': f'http://127.0.0.1:{image_p}',
            'LLM_API': f'http://127.0.0.1:{llm_p}',
            'LLM_MODEL': 'stub-model',
            'RADIO_TRUSTED_PROXIES': '127.0.0.1,::1',
        })
        desk = subprocess.Popen([sys.executable, 'webapp/server.py'], env=env,
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                cwd=REPO)
        wait_http(f'http://127.0.0.1:{desk_p}/api/me', 60, 'throwaway desk server')
        print(f'ai-radio tests: throwaway desk up at http://127.0.0.1:{desk_p}', flush=True)

        # -- suite 1: python contract suite (throwaway desk + stubs)
        env2 = dict(os.environ)
        env2.update({
            'AIRADIO_BASE': f'http://127.0.0.1:{desk_p}',
            'AIRADIO_PASSWORD': pw,
            'AIRADIO_API_TOKEN': api_token,
            'AIRADIO_REPO': REPO,
            'AIRADIO_SCRATCH': scratch,
        })
        r1 = subprocess.run([sys.executable, '-m', 'unittest', '-v', 'test_desk'],
                            cwd=TESTS, env=env2,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r1.stdout)
        ok1 = r1.returncode == 0
        print(f'ai-radio tests: python contract suite {"PASSED" if ok1 else "FAILED"} '
              f'(exit {r1.returncode})', flush=True)

        # -- suite 1a: small unit checks (LLM compat, hardening, sessions)
        r1a = subprocess.run([sys.executable, os.path.join(TESTS, 'test_units.py')],
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r1a.stdout)
        ok1a = r1a.returncode == 0
        print(f'ai-radio tests: unit suite {"PASSED" if ok1a else "FAILED"} '
              f'(exit {r1a.returncode})', flush=True)

        # -- suite 1b: cover-failure isolation contract (self-hosted harness)
        r1b = subprocess.run([sys.executable, os.path.join(TESTS, 'test_cover_isolation.py')],
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r1b.stdout)
        ok1b = r1b.returncode == 0
        print(f'ai-radio tests: cover-isolation suite {"PASSED" if ok1b else "FAILED"} '
              f'(exit {r1b.returncode})', flush=True)

        # -- suite 1c: job-store recovery / restart invariants
        r1c = subprocess.run([sys.executable, os.path.join(TESTS, 'test_job_store_recovery.py')],
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r1c.stdout)
        ok1c = r1c.returncode == 0
        print(f'ai-radio tests: job-store recovery suite {"PASSED" if ok1c else "FAILED"} '
              f'(exit {r1c.returncode})', flush=True)

        # -- suite 1d: music wedge-detector recovery integration (in-process
        #    fake backend on 127.0.0.1; no real music service or network)
        r1d = subprocess.run([sys.executable, os.path.join(TESTS, 'test_music_recovery.py')],
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r1d.stdout)
        ok1d = r1d.returncode == 0
        print(f'ai-radio tests: music-recovery suite {"PASSED" if ok1d else "FAILED"} '
              f'(exit {r1d.returncode})', flush=True)

        # -- suite 2: node player harness (repo root, per AGENTS.md)
        r2 = subprocess.run([node, 'webapp/radio/test-player-info.js'], cwd=REPO,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r2.stdout)
        ok2 = r2.returncode == 0
        print(f'ai-radio tests: player harness {"PASSED" if ok2 else "FAILED"} '
              f'(exit {r2.returncode})', flush=True)

        # -- suite 2b: pure JS validator (desk radio messages)
        r2b = subprocess.run([node, 'webapp/tests/test_radio_validate.js'], cwd=REPO,
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r2b.stdout)
        ok2b = r2b.returncode == 0
        print(f'ai-radio tests: radio-validate suite {"PASSED" if ok2b else "FAILED"} '
              f'(exit {r2b.returncode})', flush=True)

        # -- suite 2c: pure JS Queue view logic (ops view, search, merge)
        r2c = subprocess.run([node, 'webapp/tests/test_queue_view.js'], cwd=REPO,
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r2c.stdout)
        ok2c = r2c.returncode == 0
        print(f'ai-radio tests: queue-view suite {"PASSED" if ok2c else "FAILED"} '
              f'(exit {r2c.returncode})', flush=True)

        # -- suite 2d: desk script-load safety net (compile, concatenate,
        #    duplicate top-level names, referenced files exist on disk)
        r2d = subprocess.run([node, 'webapp/tests/test_desk_scripts.js'], cwd=REPO,
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        sys.stdout.write(r2d.stdout)
        ok2d = r2d.returncode == 0
        print(f'ai-radio tests: desk-scripts suite {"PASSED" if ok2d else "FAILED"} '
              f'(exit {r2d.returncode})', flush=True)

        if not (ok1 and ok1a and ok1b and ok1c and ok1d and ok2 and ok2b and ok2c and ok2d):
            print('--- throwaway desk server output (diagnostics) ---', flush=True)
            try:
                desk.terminate()
                out, _ = desk.communicate(timeout=10)
                sys.stdout.write(out.decode(errors='replace')[-8000:] + '\n')
            except Exception as e:
                print(f'(could not capture desk output: {e})', flush=True)
            print('--- stub backend output (diagnostics) ---', flush=True)
            try:
                stub.terminate()
                out, _ = stub.communicate(timeout=10)
                sys.stdout.write(out.decode(errors='replace')[-4000:] + '\n')
            except Exception as e:
                print(f'(could not capture stub output: {e})', flush=True)
            return 1
        print('ai-radio tests: ALL SUITES PASSED', flush=True)
        return 0
    except Exception as e:
        print(f'ai-radio tests: FATAL {type(e).__name__}: {e}', flush=True)
        return 1
    finally:
        stop(desk, 'throwaway desk server')
        stop(stub, 'stub backends')
        shutil.rmtree(scratch, ignore_errors=True)
        print(f'ai-radio tests: removed scratch {scratch}', flush=True)


if __name__ == '__main__':
    sys.exit(main())
