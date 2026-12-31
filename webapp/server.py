#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""ai-radio fusion desk — stdlib-only HTTP server.

Serves the roster/fusion/covers UI and proxies three backends, each behind an
env var (all optional — the desk runs without them; see the README):
  music:  POST {MUSIC_API}/v1/tasks/run          (text-to-music, single slot)
  image:  POST {IMAGE_API}/prompt                (ComfyUI cover generation)
  llm:    POST {LLM_API}/v1/chat/completions     (OpenAI-compatible chat)

Both render backends are single-slot, so each has a serial worker thread. Jobs
are persisted to DATA_DIR/jobs.json; rendered audio lands in DATA_DIR/audio/,
generated covers in DATA_DIR/covers/.

Env:
  PORT                default 8310
  RADIO_HOST          bind address, default 127.0.0.1 (loopback)
  RADIO_PASSWORD      if set, all routes require a login cookie (POST /api/login)
  RADIO_PASSWORD_FILE password read from a file (fail closed); RADIO_PASSWORD wins
  RADIO_API_TOKEN     optional bearer token for API clients (label "env")
  RADIO_API_TOKENS_FILE  optional label:token lines file; both token sources merge
  MUSIC_API           text-to-music backend base URL (empty = not configured)
  IMAGE_API           image backend base URL (empty = not configured)
  LLM_API             LLM backend base URL (empty = not configured)
  LLM_MODEL           model name for the LLM backend
  DATA_DIR            default <repo>/webapp/data
  CATALOG_DIR         default <repo> (fusion/*.jsonl, art/*.jpg)
  ARCHIVE_DIR         library backup dir, default ~/.local/share/ai-radio/library
                      (wav/mp3/covers/meta copies)
  RADIO_DIR           player dir, default <repo>/webapp/radio
  RADIO_PUBLIC        serve /radio/ without auth (default on)
"""
import base64
import copy
import csv
import hashlib
import http.client
import ipaddress
import json
import os
import re
import secrets
import shlex
import shutil
import signal
import socket
import sys
import subprocess
import threading
import time
import traceback
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import add_artist
import llm_compat
import provision

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    with open(os.path.join(os.path.dirname(HERE), 'VERSION')) as _vf:
        APP_VERSION = _vf.read().strip() or '0.1.5'
except OSError:
    APP_VERSION = '0.1.5'
REPO = os.environ.get('CATALOG_DIR', os.path.dirname(HERE))
DATA = os.environ.get('DATA_DIR', os.path.join(HERE, 'data'))
RADIO_DIR = os.environ.get('RADIO_DIR', os.path.join(HERE, 'radio'))
RADIO_PUBLIC = os.environ.get('RADIO_PUBLIC', '1').strip().lower() not in ('', '0', 'false', 'no', 'off')
# Backends are opt-in: an empty value means "not configured" and the affected
# feature fails with a friendly message instead of dialling a hardcoded host.
MUSIC_API = os.environ.get('MUSIC_API', '').rstrip('/')
IMAGE_API = os.environ.get('IMAGE_API', '')
LLM_API = os.environ.get('LLM_API', '').rstrip('/')
LLM_MODEL = os.environ.get('LLM_MODEL', 'qwen4-35b-a3b')
PORT = int(os.environ.get('PORT', '8310'))
RADIO_HOST = os.environ.get('RADIO_HOST', '127.0.0.1')
# Comma-separated IPs/CIDRs whose X-Forwarded-For header is trusted for the
# login throttle. Empty by default (XFF ignored); set it to your reverse
# proxy explicitly — never trust XFF from arbitrary peers.
TRUSTED_PROXIES = os.environ.get('RADIO_TRUSTED_PROXIES', '')
# Optional explicit public hostnames accepted in the Host/Origin checks
# (e.g. radio.example.org behind a reverse proxy). Loopback names and a
# specific RADIO_HOST are always allowed; wildcard binds are not.
RADIO_ALLOWED_HOSTS = os.environ.get('RADIO_ALLOWED_HOSTS', '')
RADIO_ALLOW_OPEN = os.environ.get('RADIO_ALLOW_OPEN', '').strip().lower() in ('1', 'true', 'yes')
MAX_MUSIC_QUEUE = int(os.environ.get('MAX_MUSIC_QUEUE', '25'))
MAX_IMAGE_QUEUE = int(os.environ.get('MAX_IMAGE_QUEUE', '100'))
MAX_CONCURRENT_REQUESTS = int(os.environ.get('MAX_CONCURRENT_REQUESTS', '64'))
REQUEST_HEADER_TIMEOUT_S = int(os.environ.get('REQUEST_HEADER_TIMEOUT_S', '15'))
BODY_READ_TIMEOUT_S = int(os.environ.get('BODY_READ_TIMEOUT_S', '15'))


def _env_int(name, default, lo=None, hi=None):
    """Parse an integer env knob; a malformed or empty value falls back to the
    default rather than crashing the desk on a typo. When lo/hi are given the
    value is clamped into [lo, hi], so a stray negative or huge setting cannot
    wedge a worker (a negative sleep, an hour-long timeout, or an int() that
    overflows on a multi-thousand-digit string)."""
    raw = os.environ.get(name, '').strip()
    try:
        val = int(raw) if raw else default
    except (ValueError, OverflowError):
        val = default
    if lo is not None and val < lo:
        val = lo
    if hi is not None and val > hi:
        val = hi
    return val


# --- music backend wedge detection + optional auto-recovery -----------------
# Recovery fires ONLY on a parsed HTTP 503 whose JSON error.type is
# 'server_busy' (see classify_music_busy). It NEVER fires on render age or
# the elapsed time of an in-flight request — a legitimate long render must
# never cause a restart.
MUSIC_RECOVERY_CMD = os.environ.get('MUSIC_RECOVERY_CMD', '').strip()
MUSIC_RECOVERY_COOLDOWN_S = _env_int('MUSIC_RECOVERY_COOLDOWN_S', 600, lo=0, hi=86400)
MUSIC_RECOVERY_TIMEOUT_S = _env_int('MUSIC_RECOVERY_TIMEOUT_S', 90, lo=1, hi=3600)
MUSIC_RECOVERY_WAIT_S = _env_int('MUSIC_RECOVERY_WAIT_S', 120, lo=0, hi=3600)
# Top-level busy_timeout_ms sent on POST /v1/tasks/run (audio.cpp accepts a
# per-request override) to shorten lock waits when another client holds the
# inference lock; only included in the body when > 0.
MUSIC_BUSY_TIMEOUT_MS = _env_int('MUSIC_BUSY_TIMEOUT_MS', 30000, lo=0, hi=300000)
MUSIC_RECOVERY_LOCK = threading.Lock()
MUSIC_RECOVERY_LAST = 0.0


def _resolve_password():
    """Password resolution: the RADIO_PASSWORD env wins; else the
    RADIO_PASSWORD_FILE is read and stripped. A file that is set but unreadable
    or empty is a hard failure — the desk must never silently start open."""
    pw = os.environ.get('RADIO_PASSWORD', '').strip()
    if pw:
        return pw
    pf = os.environ.get('RADIO_PASSWORD_FILE', '').strip()
    if pf:
        try:
            with open(pf) as f:
                pw = f.read().strip()
        except OSError as e:
            raise SystemExit(f'RADIO_PASSWORD_FILE {pf}: cannot read ({e}) — refusing to start')
        if not pw:
            raise SystemExit(f'RADIO_PASSWORD_FILE {pf}: empty — refusing to start')
        return pw
    return ''


PASSWORD = _resolve_password()

# --- API bearer tokens ------------------------------------------------------
# API tokens are an alternative credential to the login cookie for scripted and
# agent clients. They are loaded once at startup (rotate by editing the file or
# env and restarting), stored only as SHA-256 digests in memory, and compared
# in constant time. Every token has full desk API access (same as the password)
# until a scope model exists; protect the file like the password (mode 0600).
API_TOKEN_MIN_LEN = 24
API_TOKEN_MAX_LEN = 4096


def _api_token_problem(token):
    if len(token) < API_TOKEN_MIN_LEN:
        return f'must be at least {API_TOKEN_MIN_LEN} characters'
    if len(token) > API_TOKEN_MAX_LEN:
        return f'must be at most {API_TOKEN_MAX_LEN} characters'
    if any(ch.isspace() or not ch.isprintable() for ch in token):
        return 'must not contain whitespace or control characters'
    return ''


def _resolve_api_tokens():
    """Resolve bearer tokens from RADIO_API_TOKEN and RADIO_API_TOKENS_FILE.

    The file has one token per line, optionally prefixed with a display label
    (`label:token`); blank lines and # comments are ignored. A file or token
    that is configured but invalid is a hard startup failure: misconfiguration
    must never silently disable an authentication path or accept a weak token.
    Returns {sha256_digest_bytes: label}; the plaintext token is never retained
    or logged."""
    entries = []
    raw = os.environ.get('RADIO_API_TOKEN', '').strip()
    if raw:
        problem = _api_token_problem(raw)
        if problem:
            raise SystemExit(f'RADIO_API_TOKEN: token {problem} — refusing to start')
        entries.append(('env', raw))
    tf = os.environ.get('RADIO_API_TOKENS_FILE', '').strip()
    if tf:
        try:
            with open(tf, encoding='utf-8') as f:
                lines = f.read().splitlines()
        except (OSError, UnicodeError) as e:
            raise SystemExit(f'RADIO_API_TOKENS_FILE {tf}: cannot read ({e}) — refusing to start')
        found = 0
        for lineno, line in enumerate(lines, 1):
            text = line.strip()
            if not text or text.startswith('#'):
                continue
            if ':' in text:
                label, token = text.split(':', 1)
                label = label.strip() or f'line{lineno}'
                token = token.strip()
            else:
                label, token = f'line{lineno}', text
            if len(label) > 64 or any(not ch.isprintable() for ch in label):
                raise SystemExit(
                    f'RADIO_API_TOKENS_FILE {tf} line {lineno}: invalid label — refusing to start')
            problem = _api_token_problem(token)
            if problem:
                raise SystemExit(
                    f'RADIO_API_TOKENS_FILE {tf} line {lineno}: token {problem} — refusing to start')
            entries.append((label, token))
            found += 1
        if not found:
            raise SystemExit(f'RADIO_API_TOKENS_FILE {tf}: no tokens — refusing to start')
    tokens = {}
    for label, token in entries:
        digest = hashlib.sha256(token.encode('utf-8')).digest()
        if digest in tokens:
            raise SystemExit(
                f'API token for "{label}" duplicates "{tokens[digest]}" — refusing to start')
        tokens[digest] = label
    return tokens


def api_token_label(token):
    """Return the configured label for a bearer token, or None. Every stored
    digest is compared (no early exit) so timing does not reveal token order."""
    if not token or not API_TOKENS:
        return None
    digest = hashlib.sha256(token.encode('utf-8')).digest()
    label = None
    for known, name in API_TOKENS.items():
        if secrets.compare_digest(known, digest):
            label = name
    return label


API_TOKENS = _resolve_api_tokens()
SESSION_COOKIE = 'radio_session'
SESSION_TTL_S = 7 * 24 * 3600      # server-side expiry; matches the cookie Max-Age
SESSIONS = {}                      # token -> issued-at unix time
SESSIONS_LOCK = threading.Lock()
SESSIONS_SAVE_LOCK = threading.Lock()
SESSIONS_MAX = 64                  # one shared password: cap live tokens


def sessions_prune_locked(now):
    """Drop expired tokens and keep only the newest SESSIONS_MAX. Caller holds SESSIONS_LOCK."""
    for k in [k for k, v in SESSIONS.items() if now - v > SESSION_TTL_S]:
        SESSIONS.pop(k, None)
    if len(SESSIONS) > SESSIONS_MAX:
        for k in sorted(SESSIONS, key=lambda k: SESSIONS[k])[:-SESSIONS_MAX]:
            SESSIONS.pop(k, None)

# Login throttle: at most 5 failed logins per 60 s per IP — once an IP has
# burned its quota inside the window, further attempts are rejected with 429
# before the password is even checked. Old timestamps are pruned as we go so
# the dict stays bounded; a successful login clears the IP entirely.
LOGIN_FAILS = {}          # client ip -> [failure timestamps]
LOGIN_MAX_FAILS = 5
LOGIN_WINDOW_S = 60
LOGIN_LOCK = threading.Lock()


def _login_fails(ip):
    """The IP's failure timestamps with the window pruned (empties are dropped).
    Caller holds LOGIN_LOCK."""
    now = time.time()
    fails = [t for t in LOGIN_FAILS.get(ip, []) if now - t <= LOGIN_WINDOW_S]
    if fails:
        LOGIN_FAILS[ip] = fails
    else:
        LOGIN_FAILS.pop(ip, None)
    return fails


def login_clear(ip):
    with LOGIN_LOCK:
        LOGIN_FAILS.pop(ip, None)


def login_attempt(ip):
    """Atomically check the quota and record one attempt. Returns False when
    the IP is throttled. Successful logins call login_clear(), so net effect
    is still 'at most 5 failed attempts per window'; recording before the
    password comparison closes the concurrent-request bypass. The IP-spray
    eviction lives here (the only live path), so a flood of distinct source
    addresses cannot grow LOGIN_FAILS without bound."""
    with LOGIN_LOCK:
        fails = _login_fails(ip)
        if len(fails) >= LOGIN_MAX_FAILS:
            return False
        if len(LOGIN_FAILS) > 10000:
            keep = 9000
            for k in sorted(LOGIN_FAILS, key=lambda k: LOGIN_FAILS[k][0])[:len(LOGIN_FAILS) - keep]:
                LOGIN_FAILS.pop(k, None)
        fails.append(time.time())
        LOGIN_FAILS[ip] = fails
        return True


def trusted_proxy(ip):
    """True when peer IP is in RADIO_TRUSTED_PROXIES (IP or CIDR list)."""
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return False
    if getattr(addr, 'ipv4_mapped', None) is not None:
        addr = addr.ipv4_mapped
    for part in (TRUSTED_PROXIES or '').split(','):
        part = part.strip()
        if not part:
            continue
        try:
            if '/' in part:
                net = ipaddress.ip_network(part, strict=False)
                if net.version == addr.version and addr in net:
                    return True
            else:
                paddr = ipaddress.ip_address(part)
                if getattr(paddr, 'ipv4_mapped', None) is not None:
                    paddr = paddr.ipv4_mapped
                if paddr == addr:
                    return True
        except ValueError:
            continue
    return False


def effective_client_ip(peer, x_forwarded_for=''):
    """Client IP from X-Forwarded-For when the peer is a trusted proxy.

    Appending proxies ($proxy_add_x_forwarded_for) keep any attacker-supplied
    prefix and add the real client on the right, so walk the header from the
    RIGHT and skip hops that are themselves trusted proxies; the first
    untrusted address is the client. Falls back to the TCP peer."""
    if not trusted_proxy(peer):
        return peer
    parts = [p.strip() for p in (x_forwarded_for or '').split(',') if p.strip()]
    for entry in reversed(parts):
        try:
            addr = ipaddress.ip_address(entry)
        except ValueError:
            continue
        if getattr(addr, 'ipv4_mapped', None) is not None:
            addr = addr.ipv4_mapped
        if trusted_proxy(str(addr)):
            continue
        return str(addr)
    return peer


def _norm_host_entry(part):
    part = (part or '').strip().lower()
    if not part:
        return ''
    if part.startswith('['):
        return part[1:].split(']', 1)[0]
    if part.count(':') == 1:
        host, port = part.rsplit(':', 1)
        if port.isdigit():
            return host
    return part


def _allowed_hostnames():
    hosts = {'127.0.0.1', 'localhost', '::1'}
    h = _norm_host_entry(RADIO_HOST)
    if h and h not in ('0.0.0.0', '::', '*'):
        hosts.add(h)
    for part in (RADIO_ALLOWED_HOSTS or '').split(','):
        h = _norm_host_entry(part)
        if h:
            hosts.add(h)
    return hosts


ALLOWED_HOSTNAMES = _allowed_hostnames()


def bind_security_error(host, password, allow_open=False):
    """Non-loopback bind without a password is refused unless opted in."""
    if host in ('127.0.0.1', 'localhost', '::1'):
        return None
    if password or allow_open:
        return None
    return (f'refusing to bind {host} with no password — set RADIO_PASSWORD/'
            'RADIO_PASSWORD_FILE, bind 127.0.0.1, or set RADIO_ALLOW_OPEN=1')

for d in (DATA, os.path.join(DATA, 'audio'), os.path.join(DATA, 'covers'),
          RADIO_DIR, os.path.join(RADIO_DIR, 'tracks'),
          os.path.join(RADIO_DIR, 'assets', 'covers')):
    os.makedirs(d, exist_ok=True)
for _priv in (DATA, os.path.join(DATA, 'audio'), os.path.join(DATA, 'covers')):
    try:
        # private prompts/lyrics/tokens live here; keep the tree private
        os.chmod(_priv, 0o700)
    except OSError as _e:
        print(f'DATA_DIR permission warning: could not chmod {_priv} 0700 ({_e})', flush=True)
try:
    _mode = os.stat(DATA).st_mode & 0o777
    if _mode != 0o700:
        print(f'DATA_DIR permission warning: {DATA} is mode {oct(_mode)}, expected 0700', flush=True)
except OSError:
    pass

# Library backup: every rendered track is copied out of the app's data tree
# into ARCHIVE (default ~/.local/share/ai-radio/library) — wav/, mp3/
# (ID3-tagged), covers/, meta/. Deleting a job in the app only removes DATA_DIR
# files; the library keeps its copy. ARCHIVE_DIR overrides the path.
ARCHIVE = os.environ.get('ARCHIVE_DIR', os.path.expanduser('~/.local/share/ai-radio/library'))
try:
    for _sub in ('', 'audio', 'mp3', 'covers', 'meta'):
        _ad = os.path.join(ARCHIVE, _sub)
        os.makedirs(_ad, exist_ok=True)
        try:
            os.chmod(_ad, 0o700)
        except OSError:
            pass
except OSError as _e:
    print(f'archive dir {ARCHIVE} unavailable ({_e}) — library backup disabled', flush=True)
    ARCHIVE = None

SESSIONS_FILE = os.path.join(DATA, 'sessions.json')


SESSION_PBKDF2_ITERS = 120000


def _pw_hash(password, salt_hex):
    return hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'),
                               bytes.fromhex(salt_hex), SESSION_PBKDF2_ITERS).hex()


def sessions_load():
    """Sessions survive service restarts: the cookie is a 7-day token, so a
    restart must not force every browser to log in again. Changing the
    configured password invalidates all existing tokens (salted PBKDF2 check).
    Legacy files without the password verifier are discarded rather than
    trusted — a one-time re-login after upgrading is the safe migration."""
    global SESSIONS
    now = time.time()
    try:
        with open(SESSIONS_FILE) as f:
            raw = json.load(f)
        if not (isinstance(raw, dict) and isinstance(raw.get('tokens'), dict)
                and raw.get('pw_salt') and raw.get('pw')):
            SESSIONS = {}
            return
        try:
            ok = secrets.compare_digest(_pw_hash(PASSWORD, str(raw['pw_salt'])),
                                        str(raw['pw']))
        except Exception:
            ok = False
        if not ok:
            SESSIONS = {}
            return
        sess = {str(k): float(v) for k, v in raw['tokens'].items()}
        SESSIONS = {k: v for k, v in sess.items() if now - v <= SESSION_TTL_S}
        if len(SESSIONS) > SESSIONS_MAX:
            SESSIONS = dict(sorted(SESSIONS.items(), key=lambda kv: kv[1])[-SESSIONS_MAX:])
    except Exception:
        SESSIONS = {}


def sessions_save():
    # Serialize the whole read-hash-write-replace sequence: concurrent login /
    # logout saves used the same .tmp name and raced os.replace. Unknown-token
    # logouts no longer call this at all.
    try:
        with SESSIONS_SAVE_LOCK:
            tmp = SESSIONS_FILE + '.tmp-' + secrets.token_hex(4)
            with SESSIONS_LOCK:
                sessions_prune_locked(time.time())
                snap = dict(SESSIONS)
            salt = os.urandom(16).hex()
            fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            try:
                with os.fdopen(fd, 'w') as f:
                    json.dump({'pw_salt': salt, 'pw': _pw_hash(PASSWORD, salt),
                               'tokens': snap}, f)
            except Exception:
                try:
                    os.remove(tmp)
                except OSError:
                    pass
                raise
            os.replace(tmp, SESSIONS_FILE)
    except Exception:
        pass


def session_valid(tok):
    if not tok:
        return False
    with SESSIONS_LOCK:
        issued = SESSIONS.get(tok)
        if issued is None:
            return False
        if time.time() - issued > SESSION_TTL_S:
            SESSIONS.pop(tok, None)
            expired = True
        else:
            expired = False
    if expired:
        sessions_save()
    return not expired


sessions_load()

# ----------------------------------------------------------------- catalog ---

def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')[:80] or 'artist'


def load_catalog():
    artists = []
    with open(os.path.join(REPO, 'fusion', 'artists.jsonl')) as f:
        for line in f:
            a = json.loads(line)
            a['slug'] = slug(a['artist'])
            artists.append(a)
    tracks = []
    with open(os.path.join(REPO, 'fusion', 'tracks.jsonl')) as f:
        for line in f:
            tracks.append(json.loads(line))
    pairings = []
    with open(os.path.join(REPO, 'fusion', 'pairings.jsonl')) as f:
        for line in f:
            pairings.append(json.loads(line))
    art = {}
    art_dir = os.path.join(REPO, 'art')
    if os.path.isdir(art_dir):  # clean checkouts ship no art/ — never crash at import
        for fn in os.listdir(art_dir):
            if fn.endswith('.jpg') and os.path.getsize(os.path.join(art_dir, fn)) > 2000:
                art[fn[:-4]] = fn
    # link/attribution sidecar (fusion/artist_meta.jsonl), keyed by exact display name
    meta = add_artist.read_meta(os.path.join(REPO, 'fusion'))
    for a in artists:
        m = meta.get(a['artist']) or {}
        a['links'] = m.get('links') or {}
        a['about'] = m.get('about') or ''
        a['members'] = m.get('members') or []
        a['mbid'] = a.get('mbid') or m.get('mbid') or ''
    by_artist = {a['artist']: a for a in artists}
    for t in tracks:
        t['artist_rec'] = bool(t['artist'] in by_artist)
    pairings.sort(key=lambda p: -p['overlap'])
    return {'artists': artists, 'tracks': tracks, 'pairings': pairings, 'art': art}


CATALOG = load_catalog()
CATALOG_LOCK = threading.Lock()
_META_MTIME = {'value': None}


def refresh_meta(force=False):
    """Re-merge fusion/artist_meta.jsonl into CATALOG artists when it changes.

    Provisioning/add-artist write links/about/members to the sidecar while the
    server runs; /api/catalog and /api/artist must reflect those changes without
    a restart. Keyed on mtime so polling is a single stat()."""
    path = os.path.join(REPO, 'fusion', 'artist_meta.jsonl')
    try:
        mtime = os.path.getmtime(path)
    except OSError:
        mtime = None
    if not force and mtime == _META_MTIME['value']:
        return
    meta = add_artist.read_meta(os.path.join(REPO, 'fusion'))
    with CATALOG_LOCK:
        for a in CATALOG['artists']:
            m = meta.get(a['artist']) or {}
            a['links'] = m.get('links') or {}
            a['about'] = m.get('about') or ''
            a['members'] = m.get('members') or []
            a['mbid'] = a.get('mbid') or m.get('mbid') or ''
    _META_MTIME['value'] = mtime


def refresh_art():
    """Re-scan the live art/ directory into CATALOG['art'] (in place).

    Provisioning (and add_artist) write art/<slug>.jpg while the server runs,
    but load_catalog() only ran at import — without this, /api/catalog's
    has_art/n_art and /api/artist's art field stay at the import-time snapshot
    until a restart. The same >2000-byte rule as load_catalog: smaller files
    are CAA/iTunes error placeholders. Rescan cost is one listdir + getsize
    per file — the /api/setup poll already does a fresh disk coverage scan
    per second, so this is the same order of work."""
    art_dir = os.path.join(REPO, 'art')
    art = {}
    try:
        entries = os.listdir(art_dir) if os.path.isdir(art_dir) else []
    except OSError:
        entries = []
    for fn in entries:
        if not fn.endswith('.jpg'):
            continue
        try:
            if os.path.getsize(os.path.join(art_dir, fn)) > 2000:
                art[fn[:-4]] = fn
        except OSError:
            continue  # vanished between listdir and getsize
    # replace the dict atomically: clear()+update() exposed a transient empty
    # map to lock-free readers (cover spawns during provisioning polling)
    with CATALOG_LOCK:
        CATALOG['art'] = art
    return art


# The four curated arranged starter pairs, both lead directions, verbatim.
# These are the gold-standard fusion captions.
STARTERS = [
    {
        'a': 'Johnny Hollow', 'b': 'Unwoman', 'mode': 'compatible',
        'note': 'Shared cello can blur into one sustained texture. Divide it by articulation.',
        'try': 'Alibi and Written in Red',
        'a_lead': ("Gothic chamber electronica with intimate female singing and sparse piano. "
                   "A bowed cello answers each line with a falling three-note phrase. Loop those "
                   "notes as short plucked offbeats under a low electronic kick. Keep the long "
                   "bow strokes audible only in the vocal gaps."),
        'b_lead': ("Cello darkwave with a clipped electronic pulse and a low, steady female "
                   "melody. Layer a short bowed ostinato over the kick. Let a brittle piano "
                   "imitate its accents while a whispered harmony holds the last note. Strip the "
                   "drums away briefly to expose the same pattern in the room noise."),
        'lyrics': ("[Verse 1 - Whispered Female Vocal, Cello and Sparse Piano]\n"
                   "The house is quiet, the room is cold\n"
                   "The candle gutters, the door is closed\n"
                   "A low note hums beneath the floor\n"
                   "And the dark comes calling at the door\n\n"
                   "[Chorus - Female Lead, Cello, Piano and Electronic Pulse]\n"
                   "Draw the bow and let it ring\n"
                   "Give the dark a voice to sing\n"
                   "Say my name and keep it here\n"
                   "Nobody has to know we're here\n\n"
                   "[Verse 2 - Female Lead, Brittle Piano, Bowed Ostinato]\n"
                   "The piano answers from the hall\n"
                   "The strings draw out and take it all\n"
                   "A clipped pulse ticks beneath the skin\n"
                   "And the long note pulls us in\n\n"
                   "[Final Chorus - Female Lead with Whispered Harmony, Full Ensemble]\n"
                   "Draw the bow and let it ring\n"
                   "Give the dark a voice to sing\n"
                   "Say my name and keep it here\n"
                   "Nobody has to know we're here\n\n"
                   "[Outro - Cello and Piano Fade]"),
    },
    {
        'a': 'Professor Elemental', 'b': 'Van Canto', 'mode': 'contrast',
        'note': 'The punchline and the vocal guitar riff share consonants. Keep the kit real and stop the choir from competing with rapid speech.',
        'try': '',
        'a_lead': ("Swinging boom bap with dry, quick British comic rap and a walking vocal bass. "
                   "A chorus of low voices turns the final consonants of each punchline into a "
                   "chugging guitar-like riff. Live drums keep the pocket unchanged while a clean "
                   "high voice stretches that rhythm into a heroic refrain."),
        'b_lead': ("Galloping vocal power metal with live drums, syllabic bass and a soaring clean "
                   "duet. Cut the low choir to half-time for short spoken comic answers. Let the "
                   "rapper anticipate the next downbeat and the choir repeat his accents in "
                   "harmony. Keep the snare dry and central."),
        'lyrics': ("[Verse 1 - Quick British Rap, Boom Bap Drums, Walking Vocal Bass]\n"
                   "I woke up late in a right old state\n"
                   "My airship's parked on the neighbour's gate\n"
                   "I lost my hat and I lost my tea\n"
                   "And the villain's got a monopoly\n\n"
                   "[Chorus - Soaring Clean Duet, Galloping Live Drums, Syllabic Bass]\n"
                   "Rise to the sky where the voices are one\n"
                   "Follow the drum and the battle is won\n"
                   "Rise to the sky and sound the alarm\n"
                   "One for the chorus, one for the charm\n\n"
                   "[Verse 2 - Quick British Rap, Dry Snare, Vocal Bass]\n"
                   "There's a hole in the garden, a crack in the moon\n"
                   "But I'll have it all fixed up by noon\n"
                   "A pinch of pepper and a splint of wood\n"
                   "I'll save the world like a gentleman should\n\n"
                   "[Final Chorus - Soaring Clean Duet with Low Choir, Full Band]\n"
                   "Rise to the sky where the voices are one\n"
                   "Follow the drum and the battle is won\n"
                   "Rise to the sky and sound the alarm\n"
                   "One for the chorus, one for the charm"),
    },
    {
        'a': 'Beats Antique', 'b': 'The HU', 'mode': 'contrast',
        'note': 'Use the shared bowed-string attack. Give the low register to only one part at a time.',
        'try': 'Egyptic and Wolf Totem',
        'a_lead': ("Syncopated bass music with crisp darbuka rolls and finger cymbals. A plucked "
                   "saz traces a short rising figure. A low throat chant repeats it in longer notes "
                   "while the sub-bass rests. A bowed horsehead fiddle carries the same figure back "
                   "across the beat in a rough sliding tone."),
        'b_lead': ("Heavy Mongolian folk groove with low throat chant, ringing plucked strings and "
                   "a bowed drone. Floor toms mark a broad marching pulse. Gradually replace their "
                   "pickups with fast darbuka rolls, then let a violin bend the chant into a "
                   "dancing answer over the same downbeat."),
        'lyrics': ("[Verse 1 - Low Throat Chant, Darbuka Rolls and Finger Cymbals]\n"
                   "Ride from the mountain, ride from the stone\n"
                   "Ho, ho - the drum goes alone\n"
                   "Under the sky with the wind in your hand\n"
                   "Ho, ho - the fiddle and the sand\n\n"
                   "[Chorus - Low Chant and Bowed Fiddle, Floor Toms March]\n"
                   "Hey-ya, hey-ya, call the drum\n"
                   "Hey-ya, hey-ya, everyone\n"
                   "Hey-ya, hey-ya, call the drum\n"
                   "Hey-ya, hey-ya, everyone\n\n"
                   "[Verse 2 - Low Throat Chant, Plucked Tovshuur and Saz]\n"
                   "The plucked string runs and the floor tom falls\n"
                   "Ho, ho - the voice in the halls\n"
                   "A bow on the string and a slide in the bend\n"
                   "Ho, ho - we ride to the end\n\n"
                   "[Final Chorus - Group Shout, Floor Toms and Full Band]\n"
                   "Hey-ya, hey-ya, call the drum\n"
                   "Hey-ya, hey-ya, everyone\n"
                   "Hey-ya, hey-ya, call the drum\n"
                   "Hey-ya, hey-ya, everyone"),
    },
    {
        'a': 'Murder By Death', 'b': 'The Dirt Daubers', 'mode': 'compatible',
        'note': 'Keep one picking pattern while shifting the emotional weight.',
        'try': 'Shiola and Wayfaring Stranger',
        'a_lead': ("Western noir ballad with a worn male baritone, low electric cello and a slow "
                   "boot stomp. A bright banjo quietly outlines the cello notes in double time. "
                   "Let the rolling pattern rise to the front between lines, with the cello holding "
                   "a single dark note beneath it."),
        'b_lead': ("Brisk old-time string band with bouncing upright bass, rolling banjo and close "
                   "duet singing. After each refrain a low bowed cello stretches the banjo pickup "
                   "into a descending answer. Let tremolo guitar color the last note while the "
                   "picking continues at the same pace."),
        'lyrics': ("[Verse 1 - Worn Male Baritone, Low Electric Cello, Slow Boot Stomp]\n"
                   "The river runs black in the evening light\n"
                   "The lantern is low and the moon is white\n"
                   "A banjo rolls in the hollow dark\n"
                   "And the cello bends like a low old bark\n\n"
                   "[Chorus - Close Duet, Bouncing Upright Bass, Rolling Banjo]\n"
                   "Way down low, way down long\n"
                   "Sing it till the morning is gone\n"
                   "Way down low, way down long\n"
                   "One more verse of a lonesome song\n\n"
                   "[Verse 2 - Close Duet, Rolling Banjo, Tremolo Guitar]\n"
                   "There's a coat on the post and a light in the hall\n"
                   "There's a name on the table and a crack in the wall\n"
                   "I'll ride till the wheels and the years give out\n"
                   "And the banjo rolls and the rain comes down\n\n"
                   "[Final Chorus - Close Duet and Baritone, Full Band]\n"
                   "Way down low, way down long\n"
                   "Sing it till the morning is gone\n"
                   "Way down low, way down long\n"
                   "One more verse of a lonesome song\n\n"
                   "[Outro - Cello and Banjo Fade, Boot Stomp]"),
    },
]

# ------------------------------------------------------------ fusion draft ---

def fusion_draft(a_name, b_name, lead='a'):
    """Mechanical fusion caption from the structured trait fields. A draft for
    the user to edit, not a finished caption — the starters show the target."""
    by = {x['artist']: x for x in CATALOG['artists']}
    a, b = by.get(a_name), by.get(b_name)
    if not a or not b:
        return ''
    lead_rec, other = (a, b) if lead == 'a' else (b, a)
    def join(field, rec, limit=4):
        v = rec.get(field) or []
        if isinstance(v, str):
            v = [v]
        return ', '.join(v[:limit])
    # shared ground: prefer the curated pairing's shared traits, else intersect
    # the trait keyword fields (not the QC review flags).
    shared = []
    for p in CATALOG['pairings']:
        if {p['anchor'], p['partner']} == {a_name, b_name}:
            shared = [s.split(':', 1)[1] for s in p.get('shared', [])]
            break
    if not shared:
        for field in ('family', 'voice', 'instruments', 'groove', 'color', 'mix'):
            va = set(a.get(field) or []) if isinstance(a.get(field), list) else {a.get(field)} if a.get(field) else set()
            vb = set(b.get(field) or []) if isinstance(b.get(field), list) else {b.get(field)} if b.get(field) else set()
            shared += sorted(va & vb)
    # the same word can appear under several trait fields (e.g. 'rap' in family
    # and voice) — show it once, keeping order, case-insensitively.
    seen_shared, deduped = set(), []
    for s in shared:
        k = str(s).strip().lower()
        if k and k not in seen_shared:
            seen_shared.add(k)
            deduped.append(str(s).strip())
    shared = deduped
    groove = join('groove', other, 2) or 'steady'
    voice = ' '.join((lead_rec.get('voice') or [])[:2]) or 'clean'
    voice = ' '.join(v for v in voice.split() if v != 'instrumental') or 'instrumental'
    lead_word = f'{voice} lead vocal' if voice != 'instrumental' else 'instrumental lead'
    draft = (f"{lead_rec['style']}: {lead_word}, "
             f"{join('instruments', lead_rec)} carrying the melody. "
             f"{other['style']} counterpoint from the {join('family', other, 2)} side — "
             f"{groove} pulse, {join('instruments', other)} answering "
             f"between phrases. ")
    if shared:
        draft += f"Shared ground: {', '.join(shared[:5])}. "
    mix = join('mix', lead_rec, 2)
    col = join('color', lead_rec, 2)
    if mix and col:
        draft += f'Mix: {mix}, {col} color.'
    elif mix:
        draft += f'Mix: {mix}.'
    elif col:
        draft += f'{col} color.'
    return draft


def lyrics_draft(a_name, b_name, lead='a'):
    """Mechanical fallback lyric when the local writer is unreachable. Short
    plain lines + a repeated hook, the shape proven in the pi-dispatch runs.
    The real writer is qwen4 via lyrics_llm(); starters carry written lyrics."""
    by = {x['artist']: x for x in CATALOG['artists']}
    a, b = by.get(a_name), by.get(b_name)
    if not a or not b:
        return ''
    lead_rec, other = (a, b) if lead == 'a' else (b, a)

    def vals(rec, field, n=2):
        v = rec.get(field) or []
        if isinstance(v, str):
            v = [v]
        return [x for x in v if x != 'instrumental'][:n]

    voice = ' '.join(vals(lead_rec, 'voice', 2)) or 'clean'
    if not vals(lead_rec, 'voice') and not vals(other, 'voice'):
        return ''
    adj = (vals(lead_rec, 'color', 1) or ['long'])[0]
    adj = {'melancholic': 'long', 'brooding': 'heavy', 'haunting': 'hollow',
           'hypnotic': 'slow', 'ethereal': 'pale', 'theatrical': 'loud',
           'defiant': 'loud', 'playful': 'light', 'comic': 'light',
           'rowdy': 'loud', 'cinematic': 'wide', 'intimate': 'quiet'}.get(adj, adj)
    insts = (vals(lead_rec, 'instruments', 1) + vals(other, 'instruments', 1)
             + vals(lead_rec, 'instruments', 2)[1:2] + ['drums'])
    i1, i2 = insts[0], insts[1] if len(insts) > 1 else 'drums'
    return (
        f"[Verse 1 - {voice} vocal, {i1} and {i2}]\n"
        f"The {adj} night is coming down\n"
        f"I hear the {i1} call my name\n"
        f"Every road leads back around\n"
        f"Nothing here will stay the same\n\n"
        f"[Chorus - {voice} vocal, full band]\n"
        f"{i1} and {i2}, hold the sound\n"
        f"Turn the {adj} night around\n"
        f"{i1} and {i2}, hold the sound\n"
        f"Turn the {adj} night around\n\n"
        f"[Verse 2 - {voice} vocal, {i1} and {i2}]\n"
        f"Let the {i2} carry the weight\n"
        f"Count the hours, count the days\n"
        f"Say the word and seal the fate\n"
        f"We are not the ones who fade\n\n"
        f"[Final Chorus - {voice} vocal, stacked harmonies]\n"
        f"{i1} and {i2}, hold the sound\n"
        f"Turn the {adj} night around\n"
        f"{i1} and {i2}, hold the sound\n"
        f"Turn the {adj} night around")


LYRICS_SYSTEM = """You write original song lyrics for a text-to-music model. Output ONLY the lyrics. No title, no commentary, no markdown fences.

FORMAT
- Each section line: [Tag - who sings, instruments]. Example: [Verse 1 - Whispered Female Vocal, Cello and Piano]. Tag names: Intro, Verse 1, Verse 2, Chorus, Bridge, Final Chorus, Outro, plus [Cello Solo - ...] style instrumental tags.
- Write every repeated chorus out in full; the model sings only what is written.
- Parentheses are only for sung backing vocals like (aah) or (hey, hey). Never put a genre label or style word in parentheses.
- Use blank lines between sections.

LINES
- 4 to 8 syllables per line. Never more than 10. One phrase per line, singable.
- Rhyme AABB or ABAB where it fits naturally.
- Hook first: the chorus must repeat one clear memorable line.

CONTENT
- Original lyrics only. Never reuse an existing song title or lyric line; never write an artist name.
- The `caption` (when present) is the primary creative brief: follow its genre, mood, theme and imagery. When the caption and the artist metadata disagree, follow the caption. Do not write horror, violence or bleak themes unless the caption calls for them.
- Match the genre, instruments and mood from the artist data (voice, instruments, family, groove) for sound and casting.
- Assign the voices in the section tags: the lead voice carries verses and chorus; the second voice answers in its own verse or joins the chorus.
- Total length must fit the duration: about {lo}-{hi} sung lines for {dur:.0f} seconds. Include an intro or outro instrument tag so the vocal has room."""


def lyrics_llm(a_name, b_name, lead, duration_sec, caption=''):
    """Ask the LLM backend (LLM_API) for original lyrics.
    Returns (text, source). Falls back to lyrics_draft on any failure."""
    if not LLM_API:
        raise RuntimeError('LLM backend not configured (set LLM_API)')
    by = {x['artist']: x for x in CATALOG['artists']}
    a, b = by.get(a_name), by.get(b_name)
    if not a or not b:
        raise ValueError('unknown artist')
    lead_rec, other = (a, b) if lead == 'a' else (b, a)
    dur = float(duration_sec or 200)
    lo, hi = max(4, round(dur / 7)), max(8, round(dur / 5.2))

    def brief(rec):
        # When the caption is present it is the creative brief for mood/style;
        # the artist record's style/color/mix can be stale or clash with the
        # user's edited caption, so keep only the sound/casting fields.
        fields = ('voice', 'instruments', 'family', 'groove') if caption else (
            'style', 'voice', 'instruments', 'family', 'color', 'mix', 'groove')
        return {k: rec.get(k) for k in fields}

    shared, seen_shared = [], set()
    for p in CATALOG['pairings']:
        if {p['anchor'], p['partner']} == {a_name, b_name}:
            for x in p.get('shared', []):
                val = x.split(':', 1)[1]
                if val.strip().lower() not in seen_shared:
                    seen_shared.add(val.strip().lower())
                    shared.append(val)
            break
    info = {
        'duration_seconds': dur,
        'target': f'{lo}-{hi} sung lines total (each repeated chorus counts)',
        'fusion': {
            'A': brief(a), 'B': brief(b), 'shared_ground': shared,
            'lead': f'{lead_rec["artist"]} leads',
            'support': f'{other["artist"]} is the counterpoint',
        },
    }
    if caption:
        info['artist_data_note'] = 'use caption as the primary brief for genre, mood, theme and imagery; artist fields above only cast voices and sounds'
        info['caption'] = caption[:1200]
    body = {
        'model': LLM_MODEL,
        'max_tokens': min(3000, 400 + int(dur * 3)),
        'temperature': 0.9,
        'chat_template_kwargs': {'enable_thinking': False},
        'messages': [
            {'role': 'system', 'content': LYRICS_SYSTEM.format(lo=lo, hi=hi, dur=dur)},
            {'role': 'user', 'content': json.dumps(info)},
        ],
    }
    status, data = llm_compat.post_json_with_400_fallback(
        http_json, LLM_API + '/v1/chat/completions', body, timeout=120)
    if status != 200:
        raise RuntimeError(f'llm HTTP {status}')
    msg = json.loads(data)['choices'][0]['message']
    text = (msg.get('content') or '').strip()
    if text.startswith('```'):
        text = re.sub(r'^```[a-z]*\s*|\s*```$', '', text).strip()
    if not text:
        raise RuntimeError('llm returned empty content')
    return text, LLM_MODEL

# ------------------------------------------------------------------ jobs -----

JOBS_LOCK = threading.Lock()
JOBS = {}
JOBS_FILE = os.path.join(DATA, 'jobs.json')
MUSIC_Q, IMAGE_Q = [], []
QUEUE_LOCK = threading.Lock()


def _active_count(kind):
    with JOBS_LOCK:
        return sum(1 for j in JOBS.values()
                   if j.get('kind') == kind and j.get('status') in ('queued', 'rendering'))


def music_queue_full():
    return _active_count('music') >= MAX_MUSIC_QUEUE


def image_queue_full_locked():
    """Caller holds JOBS_LOCK."""
    n = 0
    for j in JOBS.values():
        if j.get('kind') == 'cover' and j.get('status') in ('queued', 'rendering'):
            n += 1
        elif j.get('kind') == 'music' and j.get('cover_status') in ('queued', 'rendering'):
            n += 1
    return n >= MAX_IMAGE_QUEUE


def image_queue_full():
    with JOBS_LOCK:
        return image_queue_full_locked()


# Serializes queue-cap check + job creation + queue append (and the reroll
# gate uses JOBS_LOCK directly) so concurrent POSTs cannot overshoot caps or
# spawn two covers for one job.
CREATE_LOCK = threading.Lock()

# ----------------------------------------------------------- add artist -----
# POST /api/artists/add used to run the whole 10-45 s MusicBrainz + CAA +
# iTunes + qwen4 caption chain inside the HTTP handler; an edge proxy 504'd
# it. It is now a background job with a pollable progress status.

ADD_LOCK = threading.Lock()
ADD_STATE = {'latest': None, 'by_id': {}}  # keeps the last ~8 add ids

ADD_STEPS = [
    ('search', 'Look up artist on MusicBrainz'),
    ('art', 'Fetch album artwork'),
    ('tracks', 'Fetch reference tracks from iTunes'),
    ('caption', 'Write style caption (qwen4)'),
    ('catalog', 'Save catalog and pairings'),
    ('links', 'Fetch links and about metadata'),
]


def _add_artist_thread(rec, name, hint):
    global CATALOG

    def cb(key, state, detail=''):
        with ADD_LOCK:
            for st in rec['steps']:
                if st['key'] == key:
                    st['state'] = state
                    st['detail'] = detail
                    break  # unknown keys ignored

    def fail(err_text, detail):
        with ADD_LOCK:
            for st in reversed(rec['steps']):
                if st['state'] == 'running':
                    st['state'] = 'failed'
                    st['detail'] = detail
                    break
            # leave 'pending' steps pending: the client shows them as not reached
            rec['state'] = 'error'
            rec['error'] = err_text
            rec['finished'] = time.time()

    try:
        res = add_artist.add_artist(REPO, name, hint, LLM_API, LLM_MODEL,
                                    log=lambda m: print(f'add-artist {name}: {m}', flush=True),
                                    progress=cb)
    except add_artist.AddError as e:
        fail(str(e), str(e))
        return
    except Exception as e:
        traceback.print_exc()
        fail(f'{type(e).__name__}: {e}'[:300], f'{type(e).__name__}: {e}'[:200])
        return
    with ADD_LOCK:
        for st in rec['steps']:
            if st['state'] == 'pending':
                st['state'] = 'skipped'
        rec['state'] = 'done'
        rec['finished'] = time.time()
        a = res['artist']
        rec['result'] = {
            'ok': True,
            'artist': {k: a.get(k) for k in ('artist', 'style', 'caption', 'entries', 'unique_titles')},
            'art': f"/art/{slug(a['artist'])}.jpg" if a.get('art_source') else None,
            'art_source': res.get('art_source'), 'mbid': res.get('mbid') or '',
            'genres': res.get('genres', []), 'tracks': res.get('tracks', 0),
            'pairings': res.get('pairings', []),
        }
    try:
        CATALOG = load_catalog()
    except Exception:
        traceback.print_exc()


def jobs_load():
    global JOBS
    try:
        with open(JOBS_FILE) as f:
            JOBS = json.load(f)
        if not isinstance(JOBS, dict):
            raise ValueError('jobs.json: not a job map')
        for jid, j in list(JOBS.items()):
            if not isinstance(j, dict):
                raise ValueError(f'jobs.json entry {jid!r} is not an object')
            j.setdefault('created', 0)
            if j.get('status') == 'rendering':
                j['status'] = 'failed'
                j['error'] = 'interrupted by server restart'
            if j.get('cover_status') in ('queued', 'rendering'):
                j['cover_status'] = 'failed'
                j['cover_error'] = 'interrupted by server restart'
    except FileNotFoundError:
        JOBS = {}
    except (ValueError, KeyError, OSError) as e:
        # a corrupt store must not kill boot: move it aside and start empty
        print(f'jobs.json unreadable ({type(e).__name__}: {e}) — moved to '
              f'{JOBS_FILE}.corrupt, starting with an empty job store', flush=True)
        try:
            os.replace(JOBS_FILE, JOBS_FILE + '.corrupt')
        except OSError:
            pass
        JOBS = {}


def jobs_save():
    tmp = JOBS_FILE + '.tmp'
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f:
        json.dump(JOBS, f, indent=1)
        f.flush()
        try:
            os.fsync(f.fileno())
        except OSError:
            pass
    os.replace(tmp, JOBS_FILE)


def jobs_window(all_jobs, limit=200, offset=0):
    """Newest-first page of all_jobs; at offset 0 also pin every active job
    (queued/rendering, or a music job whose cover is queued/rendering) so an
    in-flight render cannot fall out of the poll window."""
    limit = max(1, min(int(limit), 1000))
    offset = max(0, int(offset))

    def active(j):
        return (j.get('status') in ('queued', 'rendering')
                or (j.get('kind') == 'music'
                    and j.get('cover_status') in ('queued', 'rendering')))

    return [j for i, j in enumerate(all_jobs)
            if (offset <= i < offset + limit) or (offset == 0 and active(j))]


def job_new(kind, fields):
    jid = time.strftime('%Y%m%d-%H%M%S-') + secrets.token_hex(3)
    job = {'id': jid, 'kind': kind, 'status': 'queued', 'created': time.time(), **fields}
    with JOBS_LOCK:
        JOBS[jid] = job
        jobs_save()
    return jid


def job_update(jid, **fields):
    with JOBS_LOCK:
        job = JOBS.get(jid)
        if job is None:
            # deleted while the worker was rendering: skip rather than raise
            # KeyError — an uncaught one here kills the worker thread for good
            return
        job.update(fields)
        jobs_save()


# ------------------------------------------------------------- library -----

def track_title(job):
    t = (job.get('label') or job.get('title') or '').strip()
    if not t and job.get('a') and job.get('b'):
        t = f"{job['a']} × {job['b']}"
    return t or 'untitled'


TITLE_SYSTEM = (
    'You name generated songs. Reply with ONE track title only: 2-6 words, Title Case, '
    'no quotation marks, no trailing punctuation, no artist names, no genre words, no explanation. '
    'Derive the title from the lyrics; if the lyrics are empty (instrumental), from the caption.')


def generate_title(job):
    """Ask qwen4 for a track title based on the lyrics (or the caption when instrumental);
    falls back to a mechanical title from the first sung line."""
    lyrics = (job.get('lyrics') or '').strip()
    caption = (job.get('caption') or '').strip()
    info = {'caption': caption[:1500],
            'lyrics': lyrics[:4000] if lyrics else '(instrumental — no lyrics)'}
    body = {'model': LLM_MODEL, 'max_tokens': 40, 'temperature': 0.9,
            'chat_template_kwargs': {'enable_thinking': False},
            'messages': [{'role': 'system', 'content': TITLE_SYSTEM},
                         {'role': 'user', 'content': json.dumps(info)}]}
    try:
        if not LLM_API:
            raise RuntimeError('LLM backend not configured (set LLM_API)')
        status, data = llm_compat.post_json_with_400_fallback(
            http_json, LLM_API + '/v1/chat/completions', body, timeout=60)
        if status != 200:
            raise RuntimeError(f'llm HTTP {status}')
        t = (json.loads(data)['choices'][0]['message'].get('content') or '').strip()
        t = t.splitlines()[0].strip().strip('"\'').rstrip('.').strip() if t else ''
        t = re.sub(r'\s+', ' ', t)
        if 2 <= len(t) <= 64:
            return t
    except Exception:
        pass
    for line in lyrics.splitlines():
        s = line.strip()
        if s and not s.startswith('['):
            words = s.split()[:5]
            return ' '.join([words[0].capitalize()] + words[1:])
    if caption:
        return ' '.join(caption.split()[:5]).rstrip('.,:;').title()
    if job.get('a') and job.get('b'):
        return f"{job['a']} × {job['b']}"
    return 'Untitled'


def _attribution_of(name):
    """Resolve a display credit to its sidecar attribution (links/about/members), or None.
    Exact catalog/sidecar match first, then a case-insensitive fallback (old jobs
    may store 'macklemore' while the roster says 'Macklemore'); a comma credit
    falls back to per-component catalog records (the same tolerance the UI and
    the radio exporter use)."""
    if not name:
        return None
    by = {x['artist']: x for x in CATALOG['artists']}
    fold = {k.casefold(): v for k, v in by.items()}
    def lookup(n):
        n = (n or '').strip()
        return by.get(n) or fold.get(n.casefold())
    rec = lookup(name)
    if rec and (rec.get('links') or rec.get('about') or rec.get('members')):
        return {'links': rec.get('links') or {}, 'about': rec.get('about') or '',
                'members': rec.get('members') or []}
    if ',' in name:
        members = []
        for comp in (c.strip() for c in name.split(',')):
            r = lookup(comp)
            if r and (r.get('links') or r.get('about')):
                members.append({'name': r.get('artist') or comp, 'links': r.get('links') or {},
                                'about': r.get('about') or ''})
        if members:
            return {'links': {}, 'about': '', 'members': members}
    return None


def attribution_tag_pairs(job):
    """TXXX metadata for the extended artist attribution (the same links and writeups
    the desk UI and the radio overlay show): artist_<side>_<link key>, _about, and a
    one-line _members summary for comma credits."""
    out = []
    for side, key in (('a', 'artist_a'), ('b', 'artist_b')):
        info = _attribution_of(job.get(side) or '')
        if not info:
            continue
        for k, v in (info.get('links') or {}).items():
            if v:
                out.append((f'{key}_{k}', v))
        if info.get('about'):
            out.append((f'{key}_about', info['about']))
        members = info.get('members') or []
        if members:
            bits = []
            for m in members:
                n = m.get('name') or m.get('artist') or ''
                lnk = (m.get('links') or {})
                url = lnk.get('homepage') or lnk.get('wikipedia') or ''
                bits.append(f'{n} — {url}' if url else n)
            out.append((f'{key}_members', ' | '.join(bits)))
    return out


def standard_attribution(job):
    """Band attribution in the standard ID3 frames a plain player / file manager
    actually shows (TXXX custom frames are invisible to GStreamer and most viewers).
    Returns a list of (key, value) pairs: genre (the fusion's style phrase),
    composer (the two source bands — the inspiration credit), a WOAR official
    artist webpage for the lead side, and the band homepage links appended to
    the comment."""
    out = []
    a, b = job.get('a') or '', job.get('b') or ''
    cap = (job.get('caption') or '').strip()
    if cap:
        genre = cap.split(':', 1)[0].strip() if ':' in cap[:120] else cap.split('.', 1)[0].strip()
        if genre:
            out.append(('genre', genre[:90]))
    bands = [x for x in (a, b) if x]
    if bands:
        out.append(('composer', '; '.join(bands)))
    links = []
    home = {}
    for side, name in (('a', a), ('b', b)):
        info = _attribution_of(name)
        if not info:
            continue
        lk = info.get('links') or {}
        url = lk.get('homepage') or lk.get('wikipedia') or ''
        if url:
            home[side] = url
            links.append(f'{name} — {url}')
    if links:
        out.append(('comment_links', ' · '.join(links)))
    lead = job.get('lead') if job.get('lead') in ('a', 'b') else 'a'
    woar = home.get(lead) or home.get('a') or home.get('b')
    if woar:
        out.append(('WOAR', woar))
    return out


def mp3_tag_args(job):
    """ID3 metadata written into the MP3: title, artist, lyrics (USLT frame), caption,
    the render settings as TXXX frames (job id, seed, steps, duration, lead, artists),
    the band attribution in standard frames (genre / composer / WOAR / comment links),
    and the extended artist attribution (homepage/wikipedia/... links + writeups)."""
    jid = job.get('id') or ''
    a, b = job.get('a') or '', job.get('b') or ''
    dur = job.get('duration_sec')
    bits = [f'job {jid}']
    if job.get('lead'):
        bits.append(f"lead {str(job['lead']).upper()}")
    if job.get('seed') is not None:
        bits.append(f"seed {job['seed']}")
    bits.append(f"steps {job.get('steps') or 15}")
    if dur:
        bits.append('dur ' + time.strftime('%M:%S', time.gmtime(int(dur))))
    std = dict(standard_attribution(job))
    comment_bits = list(bits)
    if std.get('comment_links'):
        comment_bits.append(std.pop('comment_links'))
    meta = [
        ('title', track_title(job)),
        ('artist', f'{a} × {b}' if a and b else 'ai-radio'),
        ('album', 'ai-radio fusion desk'),
        ('album_artist', 'ai-radio'),
        ('date', time.strftime('%Y-%m-%d', time.localtime(job.get('created') or time.time()))),
        ('genre', std.pop('genre', '')),
        ('composer', std.pop('composer', '')),
        ('WOAR', std.pop('WOAR', '')),
        ('comment', ' · '.join(comment_bits)),
        ('job_id', jid),
        ('seed', job.get('seed')),
        ('steps', job.get('steps') or 15),
        ('duration_sec', dur),
        ('lead', job.get('lead')),
        ('artist_a', a), ('artist_b', b),
        ('caption', job.get('caption')),
        ('auto_title', job.get('title')),
    ]
    meta += attribution_tag_pairs(job)
    if (job.get('lyrics') or '').strip():
        meta.append(('lyrics', job['lyrics']))
    args = ['-map_metadata', '-1']
    for k, v in meta:
        if v is None or v == '':
            continue
        args += ['-metadata', f'{k}={v}']
    return args


def download_filename(job, ext):
    t = track_title(job)
    safe = re.sub(r'[^A-Za-z0-9 ._-]+', '', t).strip().replace(' ', '-')[:60]
    return f"{safe or job.get('id', 'track')}.{ext}"


ARCHIVE_LOCK = threading.Lock()


def _archive_tmp(dst):
    return f'{dst}.tmp-{os.getpid()}-{threading.get_ident()}'


def _private_write(dst, text):
    tmp = _archive_tmp(dst)
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        with os.fdopen(fd, 'w') as f:
            f.write(text)
        try:
            os.chmod(tmp, 0o600)
        except OSError:
            pass
        os.replace(tmp, dst)
    except Exception:
        try:
            os.remove(tmp)
        except OSError:
            pass
        raise


def archive_copy(src, dst_dir):
    if not ARCHIVE or not os.path.isfile(src):
        return None
    dst = os.path.join(dst_dir, os.path.basename(src))
    try:
        with ARCHIVE_LOCK:
            if ((not os.path.isfile(dst)) or os.path.getsize(dst) != os.path.getsize(src)
                    or os.path.getmtime(dst) < os.path.getmtime(src)):
                tmp = _archive_tmp(dst)
                shutil.copy2(src, tmp)
                try:
                    os.chmod(tmp, 0o600)
                except OSError:
                    pass
                os.replace(tmp, dst)
            return dst
    except OSError as e:
        print(f'archive copy failed {src}: {e}', flush=True)
        return None


def archive_meta(job):
    if not ARCHIVE:
        return
    jid = job.get('id')
    if not jid:
        return
    rec = dict(job)
    rec['title_final'] = track_title(job)
    rec['archived_at'] = time.time()
    try:
        with ARCHIVE_LOCK:
            path = os.path.join(ARCHIVE, 'meta', jid + '.json')
            _private_write(path, json.dumps(rec, indent=1))
    except OSError as e:
        print(f'archive meta failed {jid}: {e}', flush=True)


def archive_snapshot():
    if not ARCHIVE:
        return
    try:
        with JOBS_LOCK:
            snap = json.dumps(JOBS, indent=1)
        with ARCHIVE_LOCK:
            path = os.path.join(ARCHIVE, 'jobs.json')
            _private_write(path, snap)
    except OSError:
        pass


def archive_job(jid, snapshot=True):
    """Copy a job's wav / mp3 / cover into the library and write its meta file."""
    if not ARCHIVE:
        return
    job = JOBS.get(jid)
    if not job:
        return
    if job.get('kind') == 'music':
        archive_copy(os.path.join(DATA, 'audio', jid + '.wav'), os.path.join(ARCHIVE, 'audio'))
        archive_copy(os.path.join(DATA, 'audio', jid + '.mp3'), os.path.join(ARCHIVE, 'mp3'))
    archive_copy(os.path.join(DATA, 'covers', jid + '.png'), os.path.join(ARCHIVE, 'covers'))
    archive_meta(job)
    if snapshot:
        archive_snapshot()


def finalize_track(jid):
    """After a music render: name the track from its lyrics, encode the tagged MP3,
    then copy wav / mp3 / cover / meta into the library."""
    job = JOBS.get(jid)
    if not job:
        return
    try:
        if not job.get('title'):
            t = generate_title(job)
            if t:
                job_update(jid, title=t)
        try:
            ensure_mp3(jid)
        except Exception as e:
            print(f'finalize mp3 {jid}: {e}', flush=True)
        archive_job(jid)
    except Exception:
        traceback.print_exc()


def archive_backfill():
    """Startup catch-up: every done music job gets a title, a tagged MP3 and a library
    copy; the library also keeps cover-job PNGs. Idempotent — safe on every boot."""
    time.sleep(1.5)
    for jid, j in list(JOBS.items()):
        try:
            if j.get('kind') == 'music' and j.get('status') == 'done' and j.get('url'):
                if os.path.isfile(os.path.join(DATA, 'audio', jid + '.wav')):
                    retitled = False
                    if not j.get('title'):
                        t = generate_title(j)
                        if t:
                            job_update(jid, title=t)
                            retitled = True
                    # re-encode only when the LOCAL mp3 is missing (or its
                    # tags predate the title just generated) — never on the
                    # archive's state, which re-encoded the whole library on
                    # every boot when ARCHIVE was disabled
                    have_local = os.path.isfile(os.path.join(DATA, 'audio', jid + '.mp3'))
                    try:
                        ensure_mp3(jid, force=retitled or not have_local)
                    except Exception as e:
                        print(f'backfill mp3 {jid}: {e}', flush=True)
                    archive_job(jid, snapshot=False)
            elif j.get('kind') == 'cover' and j.get('status') == 'done':
                archive_job(jid, snapshot=False)
        except Exception:
            traceback.print_exc()
    archive_snapshot()
    print('library archive backfill done', flush=True)


def http_json(method, url, body=None, headers=None, timeout=60, conn_hook=None):
    u = urllib.parse.urlsplit(url)
    conn = http.client.HTTPSConnection(u.hostname, u.port or 443, timeout=timeout) \
        if u.scheme == 'https' else http.client.HTTPConnection(u.hostname, u.port or 80, timeout=timeout)
    hdrs = {'Content-Type': 'application/json', **(headers or {})}
    try:
        conn.request(method, u.path + (('?' + u.query) if u.query else ''),
                     body=json.dumps(body).encode() if body is not None else None, headers=hdrs)
        if conn_hook:
            conn_hook(conn)  # lets the caller abort a hung request (socket shutdown)
        r = conn.getresponse()
        data = r.read()
        return r.status, data
    finally:
        conn.close()


def host_reachable(url, timeout=4):
    """Quick TCP check — used to fail fast when a backend host is offline."""
    u = urllib.parse.urlsplit(url)
    default_port = 443 if u.scheme == 'https' else 80
    try:
        with socket.create_connection((u.hostname, u.port or default_port), timeout=timeout):
            return True
    except OSError:
        return False


MP3_LOCKS, MP3_GATE = {}, threading.Lock()


# ------------------------------------------------ ID3 standard-frame fixup ---
# ffmpeg's id3v2 muxer writes `comment`, `lyrics` and unknown keys (WOAR) as TXXX
# custom frames, which GStreamer (GNOME Files' properties) and most players do
# not surface. After ffmpeg has escaped/encoded the audio we rewrite those
# three TXXX frames into the standard ID3v2.3 frames: COMM (shown as `comment`
# by GStreamer), USLT (standard lyrics) and WOAR (official artist webpage).

def _id3_syncsafe(n):
    return bytes([(n >> 21) & 0x7f, (n >> 14) & 0x7f, (n >> 7) & 0x7f, n & 0x7f])


def _id3_read_ss(b):
    return (b[0] << 21) | (b[1] << 14) | (b[2] << 7) | b[3]


def _id3_decode(s, enc):
    if enc == 0:
        return s.decode('latin1')
    if enc == 3:
        return s.decode('utf-8', 'replace')
    if enc == 1:
        if s[:2] in (b'\xff\xfe', b'\xfe\xff'):
            return s.decode('utf-16', 'replace')
        return s.decode('utf-16-le', 'replace')
    return None


def _id3_split_txxx(payload):
    """TXXX payload -> (description, value) or None."""
    if not payload:
        return None
    enc = payload[0]
    rest = payload[1:]
    if enc in (0, 3):
        i = rest.find(b'\x00')
        if i < 0:
            return None
        return _id3_decode(rest[:i], enc), _id3_decode(rest[i + 1:], enc)
    if enc == 1:
        start = 2 if rest[:2] in (b'\xff\xfe', b'\xfe\xff') else 0
        i = start
        while i + 1 < len(rest):
            if rest[i] == 0 and rest[i + 1] == 0 and (i - start) % 2 == 0:
                break
            i += 2
        else:
            return None
        return _id3_decode(rest[:i], 1), _id3_decode(rest[i + 2:], 1)
    return None


def _id3_enc(s):
    """(encoding byte, bytes incl. BOM for utf-16) for a text string."""
    try:
        return 0, s.encode('latin1')
    except UnicodeEncodeError:
        return 1, b'\xff\xfe' + s.encode('utf-16-le')


def _id3_make_comm(text):
    enc, val = _id3_enc(text)
    sep = b'\x00' if enc == 0 else b'\x00\x00'
    return bytes([enc]) + b'eng' + sep + val


def _id3_make_uslt(text):
    enc, val = _id3_enc(text)
    sep = b'\x00' if enc == 0 else b'\x00\x00'
    return bytes([enc]) + b'eng' + sep + val


def _id3_make_woar(url):
    return url.encode('latin1') + b'\x00'


def standardize_id3_frames(path):
    """Rewrite TXXX comment/lyrics/WOAR into COMM/USLT/WOAR in place. Returns True if changed."""
    try:
        with open(path, 'rb') as f:
            data = f.read()
    except OSError:
        return False
    if data[:3] != b'ID3' or len(data) < 10 or data[3] not in (3, 4):
        return False
    vers = data[3]
    size = _id3_read_ss(data[6:10])
    tag_end = 10 + size
    i, frames, changed = 10, [], False
    while i < tag_end and i + 10 <= len(data):
        fid = data[i:i + 4]
        if fid[:1] == b'\x00':
            break
        fs = _id3_read_ss(data[i + 4:i + 8]) if vers == 4 else int.from_bytes(data[i + 4:i + 8], 'big')
        flags = data[i + 8:i + 10]
        payload = data[i + 10:i + 10 + fs]
        i += 10 + fs
        if fid == b'TXXX':
            sp = _id3_split_txxx(payload)
            if sp:
                desc, val = sp
                low = (desc or '').strip().lower()
                if low == 'comment' and val:
                    frames.append((b'COMM', flags, _id3_make_comm(val)))
                    changed = True
                    continue
                if low in ('lyrics', 'uslt') and val:
                    frames.append((b'USLT', flags, _id3_make_uslt(val)))
                    changed = True
                    continue
                if low == 'woar' and val and val.isascii():
                    frames.append((b'WOAR', flags, _id3_make_woar(val)))
                    changed = True
                    continue
        frames.append((fid, flags, payload))
    if not changed:
        return False
    if vers == 4:
        blob = b''.join(fid + _id3_syncsafe(len(p)) + fl + p for fid, fl, p in frames)
    else:
        blob = b''.join(fid + len(p).to_bytes(4, 'big') + fl + p for fid, fl, p in frames)
    out = b'ID3' + bytes([vers, 0, 0]) + _id3_syncsafe(len(blob)) + blob + data[tag_end:]
    tmp = path + '.id3fix'
    with open(tmp, 'wb') as f:
        f.write(out)
    os.replace(tmp, path)
    return True


def ensure_mp3(jid, force=False):
    """Lazily encode a job's WAV to MP3 (VBR q2, ~190 kbps) with ID3 tags — title, artists,
    lyrics (USLT), caption and render settings (TXXX) — and the cover art embedded as APIC
    when it exists. Cached next to the WAV and copied to ARCHIVE/mp3."""
    wav = os.path.join(DATA, 'audio', jid + '.wav')
    mp3 = os.path.join(DATA, 'audio', jid + '.mp3')
    if not os.path.isfile(wav):
        raise FileNotFoundError('wav missing')
    if os.path.isfile(mp3) and not force:
        return mp3
    with MP3_GATE:
        lock = MP3_LOCKS.setdefault(jid, threading.Lock())
    with lock:
        if os.path.isfile(mp3) and not force:  # another request encoded it while we waited
            return mp3
        job = JOBS.get(jid) or {}
        cover = os.path.join(DATA, 'covers', jid + '.png')
        tmp = f'{mp3}.{os.getpid()}-{secrets.token_hex(4)}.tmp'
        try:
            cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', wav]
            if os.path.isfile(cover):
                cmd += ['-i', cover]
            cmd += ['-map', '0:a']
            if os.path.isfile(cover):
                cmd += ['-map', '1:v', '-c:v', 'copy', '-disposition:v:0', 'attached_pic']
            cmd += ['-codec:a', 'libmp3lame', '-qscale:a', '2', '-id3v2_version', '3']
            cmd += mp3_tag_args(job)
            cmd += ['-f', 'mp3', tmp]
            r = subprocess.run(cmd, capture_output=True, timeout=600)
            if r.returncode != 0 or not os.path.isfile(tmp):
                raise RuntimeError(f'ffmpeg rc={r.returncode}: {r.stderr.decode()[:300]}')
            standardize_id3_frames(tmp)
            os.replace(tmp, mp3)
        finally:
            if os.path.isfile(tmp):
                try:
                    os.remove(tmp)
                except OSError:
                    pass
        if ARCHIVE:
            archive_copy(mp3, os.path.join(ARCHIVE, 'mp3'))
        return mp3


# ------------------------------------------------------------- radio player ---

# Published player state: DATA/radio_playlist.json is an ordered list of job
# ids. All read-modify-writes happen under RADIO_LOCK; the export itself runs
# in a single-flight daemon thread (export_radio is imported lazily — the
# server imports it, never the reverse).
RADIO_PL_FILE = os.path.join(DATA, 'radio_playlist.json')
RADIO_LOCK = threading.Lock()
RADIO_EXPORT_LOCK = threading.Lock()
RADIO_EXPORT = {'running': False, 'pending': set(), 'error': None}
_EXPORT_RADIO = None


def _import_export_radio():
    global _EXPORT_RADIO
    if _EXPORT_RADIO is None:
        import export_radio
        _EXPORT_RADIO = export_radio
    return _EXPORT_RADIO


def radio_playlist_load():
    """The ordered published job ids ([] when the file is missing/invalid)."""
    try:
        with open(RADIO_PL_FILE) as f:
            v = json.load(f)
        if isinstance(v, list):
            return [str(x) for x in v]
    except (OSError, ValueError):
        pass
    return []


def radio_playlist_save(ids):
    """Prune ids whose job no longer exists, then write the list atomically."""
    with JOBS_LOCK:
        known = set(JOBS)
    kept, dropped = [], []
    for jid in ids:
        (kept if jid in known else dropped).append(jid)
    if dropped:
        print(f'radio playlist: pruning missing jobs: {", ".join(dropped)}', flush=True)
    tmp = RADIO_PL_FILE + '.tmp'
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f:
        json.dump(kept, f)
    os.replace(tmp, RADIO_PL_FILE)
    return kept


def radio_schedule_export(ids=()):
    """Run the export in a single-flight daemon thread — ensure_mp3 shells out
    to ffmpeg and must not block the POST handler. A change that lands while
    an export is running marks it pending: the run re-reads the store and
    exports again before finishing."""
    with RADIO_EXPORT_LOCK:
        RADIO_EXPORT['pending'].update(ids)
        if RADIO_EXPORT['running']:
            return
        RADIO_EXPORT['running'] = True

    def run():
        done = False
        try:
            while True:
                # The exit decision and the pending clear happen in the SAME
                # critical section: a publish that lands after we release the
                # lock sees running=False and starts its own thread, and one
                # that landed before is still in the snapshot — callers persist
                # the store change before scheduling, so the read below
                # reflects everything pending. No publish can sit in
                # pending while the slot looks free and unstarted.
                with RADIO_EXPORT_LOCK:
                    if not RADIO_EXPORT['pending']:
                        RADIO_EXPORT['running'] = False
                        done = True
                        return
                    RADIO_EXPORT['pending'] = set()
                with RADIO_LOCK:
                    ids = radio_playlist_load()
                er = _import_export_radio()
                for jid in ids:
                    if not os.path.isfile(os.path.join(DATA, 'audio', jid + '.mp3')):
                        try:
                            ensure_mp3(jid)
                        except Exception as e:
                            print(f'radio export: ensure_mp3 {jid} failed: {e}', flush=True)
                try:
                    er.export(ids, DATA, REPO, RADIO_DIR)
                    with RADIO_EXPORT_LOCK:
                        RADIO_EXPORT['error'] = None
                    print(f'radio export: {len(ids)} tracks published to {RADIO_DIR}', flush=True)
                except Exception as e:
                    # surface the failure to the desk: /api/radio/playlist
                    # reports it so the player can toast instead of silently
                    # applying a stale export.
                    with RADIO_EXPORT_LOCK:
                        RADIO_EXPORT['error'] = f'{type(e).__name__}: {e}'[:200]
                    traceback.print_exc()
        finally:
            # Exception path only: release the slot. Pending is kept (NOT
            # cleared here — clearing would drop a publish that arrived while
            # we were dying, since running was still True when it arrived);
            # the next publish starts a fresh run that re-exports the current
            # store, which already includes it.
            if not done:
                with RADIO_EXPORT_LOCK:
                    RADIO_EXPORT['running'] = False

    threading.Thread(target=run, daemon=True).start()


# ------------------------------------------------- music wedge detection -----
# audio.cpp (audiocpp_server) is single-slot: while its model lock is held it
# answers POST /v1/tasks/run with HTTP 503 and a JSON error of type
# "server_busy". Since the music worker is one serial thread, such a 503 can
# only mean the lock is held by an inference this process never started (an
# orphan from a previous ai-radio run/restart or another client) — the backend
# is wedged. /health still reports ok while wedged and there is no cancel API.

# Captured groups are bounded on purpose: the model id excludes control
# characters and single quotes and caps at 128 chars, the millisecond numbers
# cap at 18 digits, so a hostile or malformed error body can neither smuggle a
# control character into the log (log injection / terminal escapes) nor force
# an unbounded capture or an int() overflow.
_MUSIC_WEDGED_RE = re.compile(
    r"^model '([^'\x00-\x1f\x7f-\x9f]{1,128})' is busy: current inference has run (\d{1,18}) ms "
    r"\(busy_timeout_ms=(\d{1,18})\); the previous request has likely wedged "
    r"and cannot be cancelled\Z")
_MUSIC_LOCK_TIMEOUT_RE = re.compile(
    r"^model '([^'\x00-\x1f\x7f-\x9f]{1,128})' is busy: timed out after (\d{1,18}) ms waiting for "
    r"the inference lock\Z")


def classify_music_busy(status, body):
    """Pure classifier: recognise the two observed audio.cpp server_busy 503
    templates and nothing else.

    Returns a dict like
      {'kind': 'wedged', 'message': msg, 'elapsed_ms': int, 'busy_timeout_ms': int}
    or
      {'kind': 'lock_timeout', 'message': msg, 'waited_ms': int}
    for an exact template match, or None for a non-503 status, undecodable or
    non-JSON body, a missing/foreign error payload, a message carrying a
    control character, or any message that does not match one of the two
    templates verbatim within the bounded capture groups. Never classifies
    generic strings or other error types.
    """
    if status != 503:
        return None
    if isinstance(body, (bytes, bytearray)):
        body = bytes(body).decode('utf-8', 'replace')
    try:
        payload = json.loads(body)
    except (TypeError, ValueError):
        return None
    if not isinstance(payload, dict):
        return None
    err = payload.get('error')
    if not isinstance(err, dict) or err.get('type') != 'server_busy':
        return None
    msg = err.get('message')
    if not isinstance(msg, str):
        return None
    # Belt and braces: the templates are fixed text and the capture groups
    # already exclude control characters, so a match can never carry one —
    # but reject any non-printable character (C0, DEL, C1 and unicode
    # controls/categories) anywhere up front so a classified message is
    # always safe to log verbatim.
    if not msg.isprintable():
        return None
    m = _MUSIC_WEDGED_RE.match(msg)
    if m:
        try:
            elapsed_ms = int(m.group(2))
            busy_timeout_ms = int(m.group(3))
        except (ValueError, OverflowError):
            return None
        return {'kind': 'wedged', 'message': msg,
                'elapsed_ms': elapsed_ms, 'busy_timeout_ms': busy_timeout_ms}
    m = _MUSIC_LOCK_TIMEOUT_RE.match(msg)
    if m:
        try:
            waited_ms = int(m.group(2))
        except (ValueError, OverflowError):
            return None
        return {'kind': 'lock_timeout', 'message': msg, 'waited_ms': waited_ms}
    return None


def _safe_cmd_label(argv0):
    """Bounded, printable, control-char-free label for a recovery command.
    Only argv[0]'s basename is ever logged — the full command line can carry
    credentials (tokens in a URL, key paths) and must not reach the log."""
    name = os.path.basename(argv0)
    name = ''.join(ch for ch in name if ch.isprintable())[:64].strip()
    return name or 'recovery-command'


def recover_music_backend(reason):
    """Best-effort restart of the wedged music backend. `reason` is the dict
    from classify_music_busy (or any object with a string form).

    Runs MUSIC_RECOVERY_CMD (shlex.split, no shell) when configured, waits for
    GET {MUSIC_API}/health to report status 'ok' again within
    MUSIC_RECOVERY_WAIT_S, and returns True only when the backend is healthy.
    The cooldown (MUSIC_RECOVERY_COOLDOWN_S) and the one-at-a-time reservation
    under MUSIC_RECOVERY_LOCK stop concurrent/repeated busy responses from
    stacking restarts; the slot is reserved when the attempt STARTS, so a
    failed attempt counts against the cooldown too — a restart that keeps
    failing cannot hammer the backend.

    The command must be a synchronous restart: it exits only after the backend
    process has been restarted (e.g. `systemctl restart <unit>`, NOT
    `systemctl --no-block restart <unit>` or a script that backgrounds the
    restart). It runs in its own session (start_new_session) with stdout and
    stderr discarded — its output is never captured or logged, only the
    argv[0] basename and the exit code are — and on timeout the whole process
    group is killed (os.killpg) so no grandchild of the restart survives the
    attempt to keep racing the next one.

    Never raises: any failure returns False so the caller falls through to the
    normal job-failure path.
    """
    kind = reason.get('kind') if isinstance(reason, dict) else 'unknown'
    detail = reason.get('message', reason) if isinstance(reason, dict) else reason
    if not MUSIC_RECOVERY_CMD:
        print(f'[music] backend busy ({kind}) but MUSIC_RECOVERY_CMD not configured — '
              f'failing the job: {detail}', flush=True)
        return False
    global MUSIC_RECOVERY_LAST
    now = time.time()
    with MUSIC_RECOVERY_LOCK:
        if now - MUSIC_RECOVERY_LAST < MUSIC_RECOVERY_COOLDOWN_S:
            print(f'[music] recovery suppressed by cooldown '
                  f'({MUSIC_RECOVERY_COOLDOWN_S}s since last attempt, kind={kind})', flush=True)
            return False
        # reserve the slot before running anything: a second busy response
        # racing us must not start (or stomp) a second recovery
        MUSIC_RECOVERY_LAST = now
    try:
        argv = shlex.split(MUSIC_RECOVERY_CMD)
    except ValueError:
        print('[music] MUSIC_RECOVERY_CMD is not parseable as argv — running nothing',
              flush=True)
        return False
    if not argv:
        print('[music] MUSIC_RECOVERY_CMD has no command word — running nothing', flush=True)
        return False
    label = _safe_cmd_label(argv[0])
    print(f'[music] backend wedged ({kind}) — running recovery command {label}', flush=True)
    try:
        proc = subprocess.Popen(argv, stdout=subprocess.DEVNULL,
                                stderr=subprocess.DEVNULL, start_new_session=True)
    except Exception as e:
        # never interpolate the command or the exception text into the log
        print(f'[music] recovery command {label} failed to start ({type(e).__name__})',
              flush=True)
        return False
    try:
        rc = proc.wait(timeout=MUSIC_RECOVERY_TIMEOUT_S)
    except subprocess.TimeoutExpired:
        # start_new_session made the command its own process-group leader:
        # kill the whole group so grandchildren cannot survive the timeout
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except OSError:
            try:
                proc.kill()
            except Exception:
                pass
        try:
            proc.wait(timeout=10)
        except Exception:
            pass
        print(f'[music] recovery command {label} timed out after '
              f'{MUSIC_RECOVERY_TIMEOUT_S}s — process group killed', flush=True)
        return False
    except Exception as e:
        print(f'[music] recovery command {label} failed ({type(e).__name__})', flush=True)
        return False
    print(f'[music] recovery command {label} finished rc={rc}', flush=True)
    if rc != 0:
        return False
    deadline = time.time() + MUSIC_RECOVERY_WAIT_S
    while time.time() < deadline:
        try:
            status, data = http_json('GET', MUSIC_API + '/health', timeout=5)
            if status == 200 and json.loads(data).get('status') == 'ok':
                print('[music] backend healthy after recovery — retrying the job once', flush=True)
                return True
        except Exception:
            pass
        time.sleep(2.5)
    print(f'[music] backend still unhealthy after {MUSIC_RECOVERY_WAIT_S}s — giving up', flush=True)
    return False


class MusicRenderWatchdog:
    """Abort a hung music render when the backend host genuinely disappears.

    One instance per render attempt. The music POST blocks in http_json for up
    to the socket timeout; if the backend host vanishes mid-render (no route /
    ARP incomplete) nothing else will ever return, so the watchdog TCP-polls
    the host and shuts the live connection down after ABORT_AFTER consecutive
    failed polls, recording the verdict in offline['hit'] so the worker can
    attribute the failure.

    Recovery coordination: `recovering` is the shared threading.Event the
    worker hands to music_post_task. recover_music_backend restarts the
    backend, and during that window the port may legitimately be down far
    longer than the poll budget (restart command + health wait) — with
    `recovering` set the watchdog stands down (resetting its failure count)
    instead of killing the render and exiting, so it is still alive for the
    single retry. music_post_task clears any stale offline verdict before the
    retry; outside recovery the behaviour is the original one: two failed
    polls abort the connection and the watchdog thread ends.
    """

    POLL_INTERVAL_S = 20     # seconds between host polls
    POLL_TIMEOUT_S = 4       # per-poll TCP connect timeout
    ABORT_AFTER = 2          # consecutive failed polls before aborting

    def __init__(self, api, conn_box, offline, stop, recovering):
        self.api = api
        self.conn_box = conn_box
        self.offline = offline
        self.stop = stop
        self.recovering = recovering
        # per-instance copies so tests can tighten the cadence without
        # touching the class defaults
        self.interval_s = self.POLL_INTERVAL_S
        self.poll_timeout_s = self.POLL_TIMEOUT_S
        self.abort_after = self.ABORT_AFTER
        self.fails = 0
        self.aborted = False

    def tick(self):
        """One poll. Returns True when the watchdog concluded the host is gone
        and aborted the live connection (the run loop then exits)."""
        if self.recovering.is_set():
            self.fails = 0     # a restart window is not an outage
            return False
        if host_reachable(self.api, self.poll_timeout_s):
            self.fails = 0
            return False
        self.fails += 1
        if self.fails < self.abort_after:
            return False
        self.aborted = True
        self.offline['hit'] = True
        c = self.conn_box.get('conn')
        try:
            c.sock.shutdown(socket.SHUT_RDWR)
        except Exception:
            pass
        return True

    def run(self):
        while not self.stop.wait(self.interval_s):
            if self.tick():
                return


def music_post_task(body, conn_box, recovering=None, offline=None):
    """POST {MUSIC_API}/v1/tasks/run with the single classified-busy recovery
    path. Returns (status, data).

    A non-503, or a 503 that is not a parsed audio.cpp server_busy response
    (see classify_music_busy), is returned untouched — recovery fires on
    nothing else. Only after a classified 503 may recover_music_backend run,
    and even then the identical POST is retried at most once: a second busy
    is returned as-is so the caller fails the job through its normal path.
    There is no retry loop. conn_box carries the live connection so the
    worker's watchdog can abort a hung render; the already-closed connection
    from the first attempt is dropped before recovery/retry so the watchdog
    never touches a dead socket across the recovery window.

    `recovering` (optional threading.Event, shared with the worker's watchdog)
    is set for the duration of recover_music_backend and cleared in a finally:
    the watchdog stands down while it is set instead of misreading the restart
    window — port down for the restart plus the health wait — as an outage.
    `offline` (optional dict with a 'hit' flag) has any stale verdict cleared
    before the retry, so a render that recovers is never mislabeled as having
    gone offline. Both default to None: standalone calls (tests) keep the
    plain one-shot behavior.
    """
    def _post():
        return http_json('POST', MUSIC_API + '/v1/tasks/run', body, timeout=3600,
                         conn_hook=lambda c: conn_box.__setitem__('conn', c))

    status, data = _post()
    if status == 503:
        busy = classify_music_busy(status, data)
        if busy:
            print(f"[music] HTTP 503 server_busy ({busy['kind']}): {busy['message']}",
                  flush=True)
            conn_box.pop('conn', None)
            if recovering is not None:
                recovering.set()
            try:
                recovered = recover_music_backend(busy)
            finally:
                if recovering is not None:
                    recovering.clear()
            if recovered:
                if offline is not None:
                    # recovery succeeded: a verdict recorded during the
                    # restart window must not label the retry's outcome
                    offline['hit'] = False
                # retry the identical POST exactly once; a second busy
                # falls through to the normal failure path
                status, data = _post()
    return status, data


# --------------------------------------------------------------- workers -----

def music_worker():
    while True:
        with QUEUE_LOCK:
            jid = MUSIC_Q.pop(0) if MUSIC_Q else None
        if jid is None:
            time.sleep(1.5)
            continue
        job = JOBS.get(jid)
        if not job:
            continue
        job_update(jid, status='rendering', started=time.time())
        if jid not in JOBS:
            continue   # cancelled while queued (deleted between pop and claim)
        # the mashup's cover is made at mashup time, in parallel on the image
        # box — unless a re-roll already reserved it or the image queue is full
        with JOBS_LOCK:
            has_cover = JOBS.get(jid, {}).get('cover_status') in ('queued', 'rendering', 'done')
            img_full = image_queue_full_locked()
        if has_cover:
            pass
        elif img_full:
            job_update(jid, cover_status='failed', cover_error='cover queue full')
        else:
            threading.Thread(target=mashup_cover_thread, args=(jid,), daemon=True).start()
        t0 = time.time()
        offline = {'hit': False}
        conn_box = {}
        stop_wd = threading.Event()
        # shared with music_post_task: set while recover_music_backend restarts
        # the backend so the watchdog stands down instead of reading the
        # restart window (port down) as an outage
        recovering = threading.Event()

        try:
            if not MUSIC_API:
                raise RuntimeError('music backend not configured (set MUSIC_API)')
            if not host_reachable(MUSIC_API, 4):
                raise RuntimeError(f'music backend {MUSIC_API} unreachable — nothing was rendered')
            options = {'duration_sec': job['duration_sec'], 'seed': job['seed'],
                       'num_inference_steps': int(job.get('steps') or 15)}
            if job.get('lyrics'):
                options['lyrics'] = job['lyrics']
            body = {'model': 'ace-music-flash',
                    'request': {'text': job['caption'], 'options': options}}
            if MUSIC_BUSY_TIMEOUT_MS > 0:
                # audio.cpp accepts a top-level busy_timeout_ms override; a
                # short value keeps us from queueing behind another client's
                # lock for the full default window
                body['busy_timeout_ms'] = MUSIC_BUSY_TIMEOUT_MS
            wd = MusicRenderWatchdog(MUSIC_API, conn_box, offline, stop_wd, recovering)
            threading.Thread(target=wd.run, daemon=True).start()
            status, data = music_post_task(body, conn_box, recovering=recovering,
                                           offline=offline)
            if status != 200:
                raise RuntimeError(f'HTTP {status}: {data[:300].decode("utf-8", "replace")}')
            resp = json.loads(data)
            audio_b64 = resp.get('audio')
            if not audio_b64:
                raise RuntimeError(f'no audio field in response: {list(resp)[:5]}')
            wav = base64.b64decode(audio_b64)
            path = os.path.join(DATA, 'audio', jid + '.wav')
            with open(path, 'wb') as f:
                f.write(wav)
            job_update(jid, status='done', finished=time.time(), wall_s=round(time.time() - t0, 1),
                       bytes=len(wav), url=f'/api/audio/{jid}.wav')
            threading.Thread(target=finalize_track, args=(jid,), daemon=True).start()
        except Exception as e:
            stop_wd.set()
            msg = f'{type(e).__name__}: {e}'
            if offline['hit']:
                msg = f'music backend {MUSIC_API} went offline during the render ({type(e).__name__}) — render lost, retry when the backend is back'
            job_update(jid, status='failed', finished=time.time(), error=msg[:500])
        finally:
            stop_wd.set()


def comfy_upload(path):
    """Multipart upload to ComfyUI /upload/image; returns the stored name."""
    boundary = '----radiodesk' + secrets.token_hex(8)
    filename = os.path.basename(path)
    with open(path, 'rb') as f:
        img = f.read()
    parts = []
    parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="image"; filename="{filename}"\r\n'
                 f'Content-Type: image/jpeg\r\n\r\n'.encode())
    parts.append(img)
    parts.append(f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="type"\r\n\r\ninput'
                 f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue'
                 f'\r\n--{boundary}--\r\n'.encode())
    body = b''.join(parts)
    u = urllib.parse.urlsplit(IMAGE_API)
    if u.scheme == 'https':
        conn = http.client.HTTPSConnection(u.hostname, u.port or 443, timeout=120)
    else:
        conn = http.client.HTTPConnection(u.hostname, u.port or 80, timeout=120)
    conn.request('POST', '/upload/image', body,
                 {'Content-Type': f'multipart/form-data; boundary={boundary}'})
    r = conn.getresponse()
    data = r.read()
    conn.close()
    if r.status != 200:
        raise RuntimeError(f'upload failed HTTP {r.status}: {data[:200]!r}')
    return json.loads(data)['name']


def comfy_graph(a_img, b_img, prompt, seed, steps):
    # The prompt addresses the references as <ref_image_0>/<ref_image_1> (FLUX.3
    # Klein multi-reference convention); negative conditioning is zeroed as in
    # the shipped templates.
    return {
        '1': {'class_type': 'UNETLoader', 'inputs': {
            'unet_name': 'flux3-image-klein-int8-convrot.safetensors', 'weight_dtype': 'default'}},
        '2': {'class_type': 'CLIPLoader', 'inputs': {
            'clip_name': 'qwen3vl_4b_int8_convrot.safetensors', 'type': 'flux3'}},
        '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'flux2-vae.safetensors'}},
        '4': {'class_type': 'LoadImage', 'inputs': {'image': a_img}},
        '5': {'class_type': 'LoadImage', 'inputs': {'image': b_img}},
        '6': {'class_type': 'CLIPTextEncode', 'inputs': {'text': prompt, 'clip': ['2', 0]}},
        '12': {'class_type': 'ConditioningZeroOut', 'inputs': {'conditioning': ['6', 0]}},
        '7': {'class_type': 'ReferenceMultiLatent', 'inputs': {
            'positive': ['6', 0], 'negative': ['12', 0], 'vae': ['3', 0],
            'resolution': 'resize', 'resolution.megapixels': 1.0,
            'images': {'image0': ['4', 0], 'image1': ['5', 0]}}},
        '8': {'class_type': 'EmptyFlux2LatentImage', 'inputs': {
            'width': 1024, 'height': 1024, 'batch_size': 1}},
        '9': {'class_type': 'KSampler', 'inputs': {
            'model': ['1', 0], 'positive': ['7', 0], 'negative': ['7', 1], 'latent_image': ['8', 0],
            'seed': seed, 'steps': steps, 'cfg': 1.0,
            'sampler_name': 'euler', 'scheduler': 'simple', 'denoise': 1.0}},
        '10': {'class_type': 'VAEDecode', 'inputs': {'samples': ['9', 0], 'vae': ['3', 0]}},
        '11': {'class_type': 'SaveImage', 'inputs': {
            'filename_prefix': 'ai-radio-cover', 'images': ['10', 0]}},
    }


def comfy_generate_cover(a_slug, b_slug, prompt, seed, steps):
    """FLUX.3 Klein two-reference graph on the image backend; returns (png_bytes, prompt_id)."""
    if not IMAGE_API:
        raise RuntimeError('image backend not configured (set IMAGE_API)')
    art = CATALOG['art']
    if a_slug not in art or b_slug not in art:
        raise RuntimeError('one or both artists have no cover art on disk')
    a_img = comfy_upload(os.path.join(REPO, 'art', art[a_slug]))
    b_img = comfy_upload(os.path.join(REPO, 'art', art[b_slug]))
    graph = comfy_graph(a_img, b_img, prompt, seed, steps)
    status, data = http_json('POST', IMAGE_API + '/prompt', {'prompt': graph}, timeout=60)
    if status != 200:
        raise RuntimeError(f'queue failed HTTP {status}: {data[:400].decode("utf-8", "replace")}')
    pid = json.loads(data)['prompt_id']
    deadline = time.time() + 900
    outputs = None
    while time.time() < deadline:
        status, data = http_json('GET', f'{IMAGE_API}/history/{pid}', timeout=30)
        if status == 200:
            h = json.loads(data)
            if pid in h:
                st = h[pid].get('status', {}).get('status_completed')
                if st is None and h[pid].get('status', {}).get('status_str') == 'success':
                    outputs = h[pid].get('outputs', {})
                    break
                if h[pid].get('status', {}).get('status_str') == 'error':
                    raise RuntimeError(f'ComfyUI execution error: {json.dumps(h[pid].get("status", {}))[:300]}')
        time.sleep(3)
    if outputs is None:
        raise RuntimeError('ComfyUI history timeout (900s)')
    png_name = None
    for node_out in outputs.values():
        if 'images' in node_out and node_out['images']:
            png_name = node_out['images'][0]['filename']
            break
    if not png_name:
        raise RuntimeError('no image in ComfyUI outputs')
    status, data = http_json('GET', f'{IMAGE_API}/view?filename={urllib.parse.quote(png_name)}&type=output', timeout=60)
    if status != 200:
        raise RuntimeError(f'view failed HTTP {status}')
    return data, pid


COVER_PROMPT = ('Create a single square album cover artwork that fuses <ref_image_0> and <ref_image_1> '
                'into one coherent scene, oil painting texture, no text, no lettering, no watermark')

COVER_SYSTEM = ("You are an art director writing one text prompt for an image model that will fuse two album "
  "cover artworks into a new album cover. You are shown the two reference artworks: the first is <ref_image_0>, "
  "the second is <ref_image_1>, together with the artists' musical style data. Study what is actually visible in "
  "each reference image. Build the prompt on those visible subjects, settings, palette, texture and mood. Do not "
  "invent unrelated literal scenes, and never put a musician or a musical instrument in the picture unless one is "
  "actually visible in a reference. Write a single generation request that starts with 'Create' and describes the "
  "finished artwork in detail: composition, central subject, lighting, palette, medium and texture, mood. Say "
  "explicitly what to take from each reference by ordinal, by its real appearance, and what is newly generated. "
  "No text, no lettering, no logos, no watermark, no artist names. English, one paragraph, 60-110 words, output "
  "only the prompt, no commentary.")


def cover_prompt_llm(a_name, b_name):
    """Ask the LLM backend (LLM_API, multimodal) for a FLUX.3 Klein
    multi-reference cover prompt, showing it the two artist artworks alongside
    their style traits."""
    if not LLM_API:
        raise RuntimeError('LLM backend not configured (set LLM_API)')
    by = {x['artist']: x for x in CATALOG['artists']}
    a, b = by.get(a_name), by.get(b_name)
    if not a or not b:
        raise ValueError('unknown artist')
    art = CATALOG['art']
    pa, pb = art.get(a['slug']), art.get(b['slug'])
    if not pa or not pb:
        raise RuntimeError('missing artist art')

    def data_uri(path):
        with open(path, 'rb') as f:
            return 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode()

    def brief(rec):
        return json.dumps({k: rec.get(k) for k in ('style', 'family', 'color', 'mix')})

    content = [
        {'type': 'text', 'text': f'FIRST reference <ref_image_0> — musical style: {brief(a)}'},
        {'type': 'image_url', 'image_url': {'url': data_uri(os.path.join(REPO, 'art', pa))}},
        {'type': 'text', 'text': f'SECOND reference <ref_image_1> — musical style: {brief(b)}'},
        {'type': 'image_url', 'image_url': {'url': data_uri(os.path.join(REPO, 'art', pb))}},
        {'type': 'text', 'text': 'Write the prompt now.'},
    ]
    body = {
        'model': LLM_MODEL, 'max_tokens': 400, 'temperature': 0.9,
        'chat_template_kwargs': {'enable_thinking': False},
        'messages': [{'role': 'system', 'content': COVER_SYSTEM},
                     {'role': 'user', 'content': content}],
    }
    status, data = llm_compat.post_json_with_400_fallback(
        http_json, LLM_API + '/v1/chat/completions', body, timeout=180)
    if status != 200:
        raise RuntimeError(f'llm HTTP {status}')
    text = (json.loads(data)['choices'][0]['message'].get('content') or '').strip()
    if not text:
        raise RuntimeError('llm returned empty content')
    return text


def mashup_cover_thread(jid):
    """Generate the mashup's cover art at mashup time (runs beside the music
    render on the image backend, ~30-60 s vs the render's ~7 min). The result
    is attached to the music job as cover_status/cover_url."""
    job = JOBS.get(jid) or {}
    a, b = job.get('a') or '', job.get('b') or ''
    if not a or not b:
        return
    job_update(jid, cover_status='rendering', cover_started=time.time(), cover_error=None)
    t0 = time.time()
    try:
        prompt = job.get('cover_prompt')
        if not prompt:
            try:
                prompt = cover_prompt_llm(a, b)
            except Exception:
                prompt = COVER_PROMPT
        cover_seed = int(job.get('cover_seed', job.get('seed', 42)))
        png, _pid = comfy_generate_cover(slug(a), slug(b), prompt,
                                         cover_seed, int(job.get('cover_steps', 16)))
        if jid not in JOBS:
            return
        path = os.path.join(DATA, 'covers', jid + '.png')
        with open(path, 'wb') as f:
            f.write(png)
        job_update(jid, cover_status='done', cover_url=f'/api/covers/{jid}.png?v={int(time.time())}',
                   cover_wall_s=round(time.time() - t0, 1), cover_bytes=len(png), cover_prompt_used=prompt)
        # embedded APIC must follow the new cover (if the wav already exists)
        try:
            if os.path.isfile(os.path.join(DATA, 'audio', jid + '.wav')):
                ensure_mp3(jid, force=True)
        except Exception as e:
            print(f'cover re-encode {jid} failed: {e}', flush=True)
        archive_job(jid)
        try:
            if jid in radio_playlist_load():
                radio_schedule_export([jid])
        except Exception:
            pass
    except Exception as e:
        job_update(jid, cover_status='failed', cover_error=f'{type(e).__name__}: {e}'[:300])


def image_worker():
    while True:
        with QUEUE_LOCK:
            jid = IMAGE_Q.pop(0) if IMAGE_Q else None
        if jid is None:
            time.sleep(1.5)
            continue
        job = JOBS.get(jid)
        if not job:
            continue
        job_update(jid, status='rendering', started=time.time())
        if jid not in JOBS:
            continue   # cancelled while queued (deleted between pop and claim)
        t0 = time.time()
        try:
            png, pid = comfy_generate_cover(job['a_slug'], job['b_slug'], job['prompt'],
                                            job['seed'], job['steps'])
            path = os.path.join(DATA, 'covers', jid + '.png')
            with open(path, 'wb') as f:
                f.write(png)
            job_update(jid, status='done', finished=time.time(), wall_s=round(time.time() - t0, 1),
                       bytes=len(png), url=f'/api/covers/{jid}.png', comfy_prompt_id=pid)
            archive_job(jid)
        except Exception as e:
            job_update(jid, status='failed', finished=time.time(),
                       error=f'{type(e).__name__}: {e}'[:500])


# ---------------------------------------------------------------- routes -----

_XFF_WARNED = [False]


class BodyRejected(Exception):
    """_body() already sent the error response (400/413/415) — abort the request
    cleanly instead of the caller dereferencing a None body."""


class BadRequest(Exception):
    """Field validation failed; _dispatch_authed turns it into a 400 JSON error."""


class Handler(BaseHTTPRequestHandler):
    server_version = f'ai-radio/{APP_VERSION}'
    protocol_version = 'HTTP/1.1'   # explicit keep-alive (framing/close guards live below)
    timeout = 30                    # per-socket read/write timeout (slowloris guard)
    CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
           "img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; "
           "connect-src 'self'; object-src 'none'; base-uri 'self'; "
           "frame-ancestors 'self'; form-action 'self'")
    # The public player is designed for iframe embedding (assets/embed.js);
    # the authenticated desk stays same-origin-framed only.
    CSP_PUBLIC = CSP.replace("frame-ancestors 'self'", "frame-ancestors *")

    def log_message(self, fmt, *args):
        pass

    def version_string(self):
        return self.server_version     # do not advertise the Python version

    def send_error(self, code, message=None, explain=None):
        # stdlib send_error adds Connection: close but does not set the flag;
        # force-close so an unread body cannot be parsed as another request
        self.close_connection = True
        super().send_error(code, message, explain)

    # -- search-engine hygiene: the desk, its API and the exported player are
    # private; every response says so (meta tags alone miss JSON, mp3 and
    # 401/302 bodies, and a 401 robots.txt reads as 'no rules')
    def send_response(self, code, message=None):
        self._last_status = code
        super().send_response(code, message)

    def send_response_only(self, code, message=None):
        self._last_status = code
        super().send_response_only(code, message)

    def _cancel_read_timer(self):
        t = getattr(self, '_read_timer', None)
        if t is not None:
            t.cancel()
            self._read_timer = None

    def _abort_slow_read(self):
        try:
            self.connection.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass
        try:
            self.connection.close()
        except OSError:
            pass

    def handle_one_request(self):
        # absolute deadline for reading the request line + headers; a client
        # dribbling bytes can no longer hold a concurrency slot forever
        self._frame_public = False
        self._body_consumed = False
        self._read_timer = threading.Timer(REQUEST_HEADER_TIMEOUT_S, self._abort_slow_read)
        self._read_timer.daemon = True
        self._read_timer.start()
        try:
            super().handle_one_request()
        finally:
            self._cancel_read_timer()

    def parse_request(self):
        try:
            return super().parse_request()
        finally:
            self._cancel_read_timer()   # headers parsed: response work is not timed here

    def end_headers(self):
        if getattr(self, '_last_status', 200) != 100:
            self.send_header('X-Robots-Tag', 'noindex, nofollow')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Referrer-Policy', 'same-origin')
            self.send_header('Permissions-Policy',
                             'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
            self.send_header('X-Permitted-Cross-Domain-Policies', 'none')
            self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
            self.send_header('Strict-Transport-Security', 'max-age=31536000')
            if getattr(self, '_frame_public', False):
                self.send_header('Content-Security-Policy', self.CSP_PUBLIC)
            else:
                self.send_header('X-Frame-Options', 'SAMEORIGIN')
                self.send_header('Content-Security-Policy', self.CSP)
        super().end_headers()

    def _client_ip(self):
        xff = self.headers.get('X-Forwarded-For', '')
        xfp = self.headers.get('X-Forwarded-Proto', '')
        if (xff or xfp) and not trusted_proxy(self.client_address[0]) and not _XFF_WARNED[0]:
            _XFF_WARNED[0] = True
            print(f'warning: forwarded headers from untrusted peer {self.client_address[0]} '
                  f'ignored; set RADIO_TRUSTED_PROXIES to your proxy address if this is a proxy',
                  flush=True)
        return effective_client_ip(self.client_address[0], xff)

    @staticmethod
    def _hostname_of(host):
        try:
            return (urllib.parse.urlsplit('//' + (host or '')).hostname or '').lower()
        except ValueError:
            return ''

    def _host_allowed(self):
        """DNS-rebinding guard: only accept loopback names, the concrete bind
        host, or explicitly configured RADIO_ALLOWED_HOSTS. A rebinding page
        sends its own hostname in Host, which is not in this set."""
        return self._hostname_of((self.headers.get('Host') or '').strip()) in ALLOWED_HOSTNAMES

    def _origin_allowed(self):
        """CSRF guard for state-changing POSTs: when a browser supplies an
        Origin (or Referer), its host must match this request's Host (or both
        hosts must be explicitly allowed). Requests with neither header (curl,
        scripts) still need SameSite=Lax and are allowed."""
        source = (self.headers.get('Origin') or '').strip()
        if not source:
            source = (self.headers.get('Referer') or '').strip()
        if not source:
            return True
        host = (self.headers.get('Host') or '').strip().lower()
        if not host or source.lower() == 'null':
            return False
        try:
            pu = urllib.parse.urlsplit(source)
        except ValueError:
            return False
        if pu.scheme not in ('http', 'https') or not pu.netloc:
            return False
        return pu.netloc.lower() == host

    def _body_declared(self):
        cls = self.headers.get_all('Content-Length') or []
        if self.headers.get_all('Transfer-Encoding'):
            return True
        return any((v or '').strip() not in ('', '0') for v in cls)

    def _maybe_close_unread(self):
        if self._body_declared() and not getattr(self, '_body_consumed', False):
            self.close_connection = True
            return True
        return False

    def _validate_framing(self):
        """Reject ambiguous HTTP body framing (CL.0/TE smuggling) up front."""
        tes = self.headers.get_all('Transfer-Encoding') or []
        cls = self.headers.get_all('Content-Length') or []
        bad = None
        if tes:
            bad = 'Transfer-Encoding not supported'
        elif len(cls) > 1:
            bad = 'multiple Content-Length headers'
        elif cls:
            try:
                n = int(cls[0].strip())
            except (TypeError, ValueError):
                bad = 'bad Content-Length'
            else:
                if n < 0:
                    bad = 'bad Content-Length'
                elif self.command in ('GET', 'HEAD') and n != 0:
                    bad = 'GET/HEAD requests must not carry a body'
        if bad:
            self.close_connection = True
            self._json({'error': bad}, 400)
            return False
        return True

    def _text(self, body, key, default='', *, maxlen=None, strip=False):
        """Validated string field; raises BadRequest (400 JSON) on wrong type or length."""
        v = body.get(key, default)
        if v is None:
            v = ''
        if not isinstance(v, str):
            raise BadRequest(f'{key} must be a string')
        if strip:
            v = v.strip()
        if maxlen is not None and len(v) > maxlen:
            raise BadRequest(f'{key} too long (max {maxlen} chars)')
        try:
            v.encode('utf-8')
        except UnicodeEncodeError:
            raise BadRequest(f'{key} contains invalid characters')
        if re.search(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', v):
            raise BadRequest(f'{key} contains control characters')
        return v

    # -- helpers
    MAX_BODY_BYTES = 1024 * 1024  # 1 MiB — /api/login is pre-auth, so the
                                   # body cap must not depend on the session

    def _send(self, code, body, ctype='application/json', extra=None):
        if isinstance(body, str):
            body = body.encode()
        hdrs = dict(extra or {})
        if self._maybe_close_unread():
            hdrs['Connection'] = 'close'
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        for k, v in hdrs.items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def _json(self, obj, code=200, extra=None):
        # authenticated API payloads can include private prompts/lyrics/labels;
        # never let browsers or intermediaries store them
        hdrs = {'Cache-Control': 'no-store'}
        if extra:
            hdrs.update(extra)
        self._send(code, json.dumps(obj), extra=hdrs)

    def _cookie_value(self):
        cookie = self.headers.get('Cookie', '')
        for part in cookie.split(';'):
            if part.strip().startswith(SESSION_COOKIE + '='):
                return part.strip().split('=', 1)[1]
        return ''

    def _bearer_token(self):
        """None when no Authorization header is present; False when it is
        present but malformed or duplicated; the token string otherwise."""
        vals = self.headers.get_all('Authorization') or []
        if not vals:
            return None
        if len(vals) != 1:
            return False
        raw = (vals[0] or '').strip()
        parts = raw.split()
        if len(parts) != 2 or parts[0].lower() != 'bearer':
            return False
        return parts[1]

    def _authed(self):
        if not PASSWORD:
            return True
        token = self._bearer_token()
        if token is not None:
            # An explicitly supplied Authorization header is authoritative:
            # never silently fall back to a cookie when the bearer is invalid.
            return token is not False and api_token_label(token) is not None
        return session_valid(self._cookie_value())

    def _cookie_flags(self):
        # HTTPS is normally terminated at the trusted reverse proxy; honour
        # its forwarded scheme only when the peer is a trusted proxy.
        if not trusted_proxy(self.client_address[0]):
            return ''
        proto = (self.headers.get('X-Forwarded-Proto') or '').split(',')[0].strip().lower()
        return '; Secure' if proto == 'https' else ''

    def _body(self):
        cls = self.headers.get_all('Content-Length') or []
        if self.headers.get_all('Transfer-Encoding') or len(cls) > 1:
            self.close_connection = True
            self._json({'error': 'ambiguous request framing'}, 400)
            raise BodyRejected()
        raw = cls[0] if cls else None
        try:
            n = int(raw.strip()) if raw is not None else 0
        except (TypeError, ValueError):
            self.close_connection = True  # unreadable length — body can't be skipped
            self._json({'error': 'bad Content-Length'}, 400)
            raise BodyRejected()
        if n < 0:
            self.close_connection = True
            self._json({'error': 'bad Content-Length'}, 400)
            raise BodyRejected()
        if n > self.MAX_BODY_BYTES:
            # reject before reading: an unbounded rfile.read() on a public,
            # pre-auth route is a memory-exhaustion vector
            self.close_connection = True  # the body is still in flight
            self._json({'error': 'body too large (max 1 MiB)'}, 413)
            raise BodyRejected()
        if not n:
            self._body_consumed = True
            return {}
        ctype = (self.headers.get('Content-Type') or '').split(';', 1)[0].strip().lower()
        if ctype != 'application/json':
            # blocks no-cors text/plain CSRF bodies; every real client sends JSON
            self.close_connection = True
            self._json({'error': 'Content-Type must be application/json'}, 415)
            raise BodyRejected()
        timer = threading.Timer(BODY_READ_TIMEOUT_S, self._abort_slow_read)
        timer.daemon = True
        timer.start()
        try:
            raw_body = self.rfile.read(n)
        except OSError:
            self.close_connection = True
            raise BodyRejected()
        finally:
            timer.cancel()
        if len(raw_body) < n:
            self.close_connection = True
            raise BodyRejected()
        self._body_consumed = True
        def _reject_const(x):
            raise ValueError(f'non-finite JSON number: {x}')
        try:
            obj = json.loads(raw_body.decode(), parse_constant=_reject_const)
        except (ValueError, UnicodeDecodeError, RecursionError):
            self._json({'error': 'body must be JSON'}, 400)
            raise BodyRejected()
        if not isinstance(obj, dict):
            self._json({'error': 'body must be a JSON object'}, 400)
            raise BodyRejected()
        return obj

    def _file(self, path, ctype, download_name=None, cache=None, vary=None):
        if not os.path.isfile(path):
            return self._json({'error': 'not found'}, 404)
        size = os.path.getsize(path)
        start, end = 0, size - 1
        code = 200
        unsat = False
        range_hdr = self.headers.get('Range')
        if range_hdr and range_hdr.startswith('bytes='):
            # one range unit: "start-end" or "start-" or "-suffix". Anything
            # else is malformed — ignore the header and serve the full file.
            spec = range_hdr[6:].split('-', 1)
            first = spec[0].strip()
            last = spec[1].strip() if len(spec) > 1 else ''
            try:
                if first == '':
                    if not last.isdigit():  # "bytes=-" or "bytes=-abc"
                        raise ValueError('bad suffix range')
                    suffix = int(last)
                    if suffix == 0:  # "bytes=-0": unsatisfiable
                        unsat = True
                    else:
                        start = max(0, size - suffix)
                        end = size - 1
                        code = 206
                else:
                    if not first.isdigit():  # negative or garbage
                        raise ValueError('bad start')
                    start = int(first)
                    if start >= size:  # beyond EOF: unsatisfiable
                        unsat = True
                    else:
                        end = size - 1
                        if last:
                            if not last.isdigit():
                                raise ValueError('bad end')
                            end = min(int(last), size - 1)
                        code = 206
            except ValueError:
                code, unsat = 200, False
        if code == 206 and start > end:  # e.g. "bytes=5-2"
            unsat = True
        unread = self._maybe_close_unread()
        if unsat:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            if unread:
                self.send_header('Connection', 'close')
            self.end_headers()
            return
        length = end - start + 1
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Accept-Ranges', 'bytes')
        if code == 206:  # Content-Range marks a PARTIAL response only
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(length))
        if download_name:
            self.send_header('Content-Disposition', f'attachment; filename="{download_name}"')
        if cache:
            self.send_header('Cache-Control', cache)
        if vary:
            self.send_header('Vary', vary)
        if unread:
            self.send_header('Connection', 'close')
        self.end_headers()
        if self.command == 'HEAD':
            return  # headers only: never read the whole file for a HEAD probe
        with open(path, 'rb') as f:
            f.seek(start)
            remaining = length
            while remaining > 0:
                chunk = f.read(min(65536, remaining))
                if not chunk:
                    break
                self.wfile.write(chunk)
                remaining -= len(chunk)

    # -- GET
    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        p = u.path
        if not self._host_allowed():
            self.close_connection = True
            return self._json({'error': 'invalid Host header'}, 400)
        if not self._validate_framing():
            return
        if p == '/robots.txt':
            return self._send(200, 'User-agent: *\nDisallow: /\n',
                              'text/plain; charset=utf-8',
                              {'Cache-Control': 'no-store'})
        if p == '/api/me':
            return self._json({'authed': self._authed(), 'password_set': bool(PASSWORD)})
        if p == '/favicon.ico':
            return self._send(204, b'', 'image/x-icon')
        # The login surface must be reachable unauthenticated, or first-time
        # visitors get a 401 JSON instead of the login page (fixed 2026-12-19).
        if p in ('/', '/index.html', '/app.js', '/style.css', '/radio-inline.css',
                 '/bootstrap.js', '/radio-validate.js', '/queue-view.js',
                 '/desk-core.js', '/desk-radio.js', '/desk-catalog.js',
                 '/desk-roster.js', '/desk-fusion.js', '/desk-queue.js',
                 '/desk-jobs.js'):
            name = 'index.html' if p == '/' else p[1:]
            full = os.path.join(HERE, 'static', name)
            if os.path.isfile(full):
                ctype = {'index.html': 'text/html; charset=utf-8',
                         'app.js': 'application/javascript',
                         'bootstrap.js': 'application/javascript',
                         'radio-validate.js': 'application/javascript',
                         'queue-view.js': 'application/javascript',
                         'desk-core.js': 'application/javascript',
                         'desk-radio.js': 'application/javascript',
                         'desk-catalog.js': 'application/javascript',
                         'desk-roster.js': 'application/javascript',
                         'desk-fusion.js': 'application/javascript',
                         'desk-queue.js': 'application/javascript',
                         'desk-jobs.js': 'application/javascript',
                         'style.css': 'text/css',
                         'radio-inline.css': 'text/css; charset=utf-8'}[name]
                return self._file(full, ctype, cache='no-cache')
        # The app copy of the player: public by default (RADIO_PUBLIC), auth
        # gate applies when RADIO_PUBLIC is falsy. Served from RADIO_DIR only.
        if p == '/radio' or p.startswith('/radio/'):
            if not RADIO_PUBLIC and not self._authed():
                return self._json({'error': 'auth required'}, 401)
            if p == '/radio':
                if RADIO_PUBLIC:
                    self._frame_public = True
                return self._send(302, b'', 'text/plain', {'Location': '/radio/'})
            return self._serve_radio(p)
        if not self._authed():
            return self._json({'error': 'auth required'}, 401)
        if p == '/api/setup':
            st = provision.status(DATA) or provision.blank_status()
            # fresh coverage counts straight from disk — the UI decides from
            # these whether to show the setup card, even before any run
            st['coverage'] = provision.coverage(REPO)
            # art_attempted: artists whose artwork is resolved — a usable file
            # on disk OR an art attempt recorded in art_tried (attempted,
            # nothing found). A band with no CAA/iTunes cover keeps
            # coverage.art < total forever, so completion is decided on
            # "every artist resolved", not "every file present".
            tried = st.get('art_tried') or (st.get('completed') or [])
            st['art_attempted'] = provision.art_resolved(REPO, tried)
            return self._json(st)
        if p == '/api/radio/playlist':
            with RADIO_LOCK:
                ids = radio_playlist_load()
            with JOBS_LOCK:
                known = set(JOBS)
            return self._json({'ids': ids,
                               'missing': [i for i in ids if i not in known],
                               'exporting': bool(RADIO_EXPORT['running']),
                               'error': RADIO_EXPORT.get('error')})
        if p == '/api/library':
            # The finished-music set: the Library tab's and the add-picker's
            # source of truth (not /api/jobs, whose 200-newest window drops old
            # published ids). Read-only; omits prompt/cover_prompt_used, and
            # does not duplicate caption/lyrics here (the public player's
            # radio-info.json intentionally publishes caption/lyrics; see
            # export_radio.py). label is included because it is the queue
            # display title, not a secret.
            with JOBS_LOCK:
                done = [j for j in JOBS.values()
                        if j.get('kind') == 'music' and j.get('status') == 'done']
                done.sort(key=lambda j: -(j.get('created') or 0))
                tracks = [{k: j.get(k) for k in
                           ('id', 'title', 'label', 'a', 'b', 'lead',
                            'duration_sec', 'cover_url', 'created')}
                          for j in done[:2000]]
            return self._json({'tracks': tracks})
        if p == '/api/artists/add/status':
            # poll an add-artist job: ?id=<id> for a specific run, else the latest
            qs = urllib.parse.parse_qs(u.query)
            aid = (qs.get('id', [''])[0] or '').strip()
            with ADD_LOCK:
                if aid:
                    rec = ADD_STATE['by_id'].get(aid)
                    if rec is None:
                        return self._json({'error': 'unknown add id', 'code': 'not_found'}, 404)
                else:
                    rec = ADD_STATE['latest']
                    if rec is None:
                        return self._json({'error': 'no add status', 'code': 'not_found'}, 404)
                snap = {k: rec.get(k) for k in ('id', 'name', 'state', 'error', 'started', 'finished', 'result')}
                snap['steps'] = [dict(st) for st in rec['steps']]
            return self._json(snap)
        if p == '/api/catalog':
            refresh_art()  # art lands on disk mid-provision: serve the live dir
            refresh_meta()
            artists = [{k: a.get(k) for k in ('artist', 'slug', 'style', 'entries', 'unique_titles',
                                              'family', 'voice', 'instruments', 'groove', 'color', 'mix',
                                              'review', 'edit', 'links', 'about', 'members', 'mbid')} | {'has_art': a['slug'] in CATALOG['art']}
                       for a in CATALOG['artists']]
            return self._json({'artists': artists, 'n_tracks': len(CATALOG['tracks']),
                               'n_art': len(CATALOG['art'])})
        if p.startswith('/api/artist/'):
            refresh_art()
            refresh_meta()
            name = urllib.parse.unquote(p[len('/api/artist/'):])
            rec = next((a for a in CATALOG['artists'] if a['artist'] == name), None)
            if rec is None:
                rec = next((a for a in CATALOG['artists']
                            if a['artist'].lower() == name.lower()), None)
            if not rec:
                return self._json({'error': 'unknown artist'}, 404)
            name = rec['artist']
            tracks = [t for t in CATALOG['tracks'] if t['artist'] == name]
            # every crossing for this artist — anchor OR partner — best overlap first
            mine = [q for q in CATALOG['pairings'] if name in (q['anchor'], q['partner'])]
            mine.sort(key=lambda q: -q.get('overlap', 0))
            pair_top, seen_p = [], set()
            for q in mine:
                partner = q['partner'] if q['anchor'] == name else q['anchor']
                if partner in seen_p:
                    continue  # same partner listed in both anchor/partner roles
                seen_p.add(partner)
                pair_top.append({'partner': partner,
                                 'mode': q['mode'], 'overlap': q['overlap'],
                                 'shared': q.get('shared', []),
                                 'role': 'anchor' if q['anchor'] == name else 'partner'})
                if len(pair_top) >= 8:
                    break
            return self._json({'artist': rec, 'tracks': tracks, 'pairings': pair_top,
                               'art': f"/art/{CATALOG['art'][rec['slug']]}" if rec['slug'] in CATALOG['art'] else None})
        if p == '/api/starters':
            # the arranged pairs are curated for the full dev catalog; in a
            # reduced catalog (the release subset) only serve pairs whose BOTH
            # artists are still here — a dead pair is worse than none
            known = {a['artist'] for a in CATALOG['artists']}
            return self._json([s for s in STARTERS if s['a'] in known and s['b'] in known])
        if p == '/api/pairings':
            qs = urllib.parse.parse_qs(u.query)
            mode = qs.get('mode', ['all'])[0]
            try:
                limit = max(1, min(int(qs.get('limit', ['40'])[0]), 200))
            except (TypeError, ValueError):
                return self._json({'error': 'limit must be an integer'}, 400)
            artist = qs.get('artist', [''])[0]
            if artist:
                # artist-centric: every pairing where the artist is anchor OR partner
                mine = [q for q in CATALOG['pairings']
                        if artist in (q['anchor'], q['partner']) and (mode == 'all' or q['mode'] == mode)]
                mine.sort(key=lambda q: -q.get('overlap', 0))
                seen, items = set(), []
                for q in mine:
                    partner = q['partner'] if q['anchor'] == artist else q['anchor']
                    if partner in seen:
                        continue  # same pairing listed in both anchor/partner roles
                    seen.add(partner)
                    items.append({'partner': partner,
                                  'mode': q['mode'], 'overlap': q['overlap'], 'shared': q.get('shared', []),
                                  'role': 'anchor' if q['anchor'] == artist else 'partner'})
                items = items[:limit]
            else:
                items = [q for q in CATALOG['pairings'] if mode == 'all' or q['mode'] == mode][:limit]
            return self._json(items)
        if p.startswith('/api/audio/'):
            base = os.path.basename(p)
            jid = base[:-4]
            wav = os.path.join(DATA, 'audio', jid + '.wav')
            mp3 = os.path.join(DATA, 'audio', jid + '.mp3')
            with JOBS_LOCK:
                job_snap = copy.deepcopy(JOBS.get(jid) or {})
            if base.endswith('.mp3'):
                if not os.path.isfile(mp3):
                    if not os.path.isfile(wav):
                        return self._json({'error': 'not found'}, 404)
                    try:
                        mp3 = ensure_mp3(jid)
                    except Exception as e:
                        return self._json({'error': f'mp3 encode failed: {e}'}, 500)
                # an already-encoded MP3 stays downloadable even if the WAV
                # was pruned to reclaim disk space
                return self._file(mp3, 'audio/mpeg', download_name=download_filename(job_snap, 'mp3'), cache='private, max-age=86400')
            if not base.endswith('.wav'):
                return self._json({'error': 'not found'}, 404)
            if not os.path.isfile(wav):
                return self._json({'error': 'not found'}, 404)
            return self._file(wav, 'audio/wav', download_name=download_filename(job_snap, 'wav'), cache='private, max-age=86400')
        if p.startswith('/api/covers/'):
            jid = os.path.basename(p)[:-4]
            return self._file(os.path.join(DATA, 'covers', jid + '.png'), 'image/png',
                              download_name=download_filename({'id': 'cover', 'title': jid}, 'png'),
                              cache='private, max-age=86400')
        if p == '/api/jobs' or p.startswith('/api/jobs/'):
            if p.startswith('/api/jobs/'):
                jid = p[len('/api/jobs/'):]
                with JOBS_LOCK:
                    j = copy.deepcopy(JOBS.get(jid))
                return self._json(j or {'error': 'not found'}, 200 if j else 404)
            with JOBS_LOCK:
                all_jobs = [copy.deepcopy(j) for j in
                            sorted(JOBS.values(), key=lambda j: -j['created'])]
            qs = urllib.parse.parse_qs(u.query)
            try:
                limit = int(qs.get('limit', ['200'])[0])
                offset = int(qs.get('offset', ['0'])[0])
            except (TypeError, ValueError):
                return self._json({'error': 'limit and offset must be integers'}, 400)
            window = jobs_window(all_jobs, limit, offset)
            if qs.get('meta', [''])[0] in ('1', 'true', 'yes'):
                total = len(all_jobs)
                return self._json({'jobs': window, 'total': total,
                                   'hidden': max(0, total - len(window))})
            return self._json(window)
        if p == '/art' or p.startswith('/art/'):
            fn = os.path.basename(p)
            full = os.path.join(REPO, 'art', fn)
            if fn.endswith('.jpg') and os.path.isfile(full):
                return self._file(full, 'image/jpeg', cache='private, max-age=604800')
            return self._json({'error': 'not found'}, 404)
        return self._json({'error': 'not found'}, 404)

    RADIO_CT = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.mp3': 'audio/mpeg',
        '.woff2': 'font/woff2',
        '.txt': 'text/plain; charset=utf-8',
    }

    def _serve_radio(self, p):
        """Serve one file under RADIO_DIR (the app copy of the player).
        Path: unquote -> normpath -> realpath prefix check against RADIO_DIR;
        ''/'/' maps to index.html; unknown extensions are a 404. Byte ranges
        come from _file(); html/js/css/json are no-cache, media long-cached."""
        if RADIO_PUBLIC:
            self._frame_public = True
        root = os.path.realpath(RADIO_DIR)
        try:
            rel = urllib.parse.unquote(p[len('/radio/'):])
            full = os.path.realpath(os.path.normpath(os.path.join(root, rel)))
        except (ValueError, OSError):
            # e.g. /radio/%00 — unquote() yields a null byte and
            # os.path.realpath raises ValueError on it; never leak a
            # traceback from a public route
            return self._json({'error': 'not found'}, 404)
        if full != root and not full.startswith(root + os.sep):
            return self._json({'error': 'not found'}, 404)
        if full == root:  # /radio/ -> index.html
            full = os.path.join(root, 'index.html')
        if not os.path.isfile(full):
            return self._json({'error': 'not found'}, 404)
        if os.path.basename(full) == 'test-player-info.js':
            return self._json({'error': 'not found'}, 404)
        ext = os.path.splitext(full)[1].lower()
        ct = self.RADIO_CT.get(ext)
        if ct is None:
            return self._json({'error': 'not found'}, 404)
        relnorm = os.path.relpath(full, root).replace(os.sep, '/')
        if not RADIO_PUBLIC:
            # authenticated player: never store in a shared/public cache
            return self._file(full, ct, cache='private, no-store', vary='Cookie')
        if relnorm.startswith('assets/covers/'):
            # covers can be re-rolled in place under the same filename
            cache = 'no-cache'
        else:
            cache = 'public, max-age=86400' if ext in ('.mp3', '.png', '.jpg', '.woff2', '.svg') else 'no-cache'
        return self._file(full, ct, cache=cache)

    # -- HEAD
    # Alias of do_GET: same routing, same status/headers, no body. Python's
    # http.server answers 501 "Unsupported method" to HEAD unless a do_HEAD
    # exists, so HEAD-based probes (curl -I, uptime monitors, link checkers)
    # misread the healthy desk as a 5xx error. The _send/_file helpers already
    # skip the body write when self.command == 'HEAD' (the guards below), so
    # the alias needs no body suppression of its own. The /radio 302 sends
    # Content-Length: 0 and no body, which is valid for HEAD as well.
    do_HEAD = do_GET

    # -- POST
    def do_POST(self):
        p = urllib.parse.urlsplit(self.path).path
        if not self._host_allowed():
            self.close_connection = True
            return self._json({'error': 'invalid Host header'}, 400)
        if not self._validate_framing():
            return
        if not self._origin_allowed():
            return self._json({'error': 'cross-origin request refused'}, 403)
        if p == '/api/login':
            # validate the body BEFORE reserving a throttle attempt: junk
            # content-types / malformed JSON must not lock a client out
            try:
                body = self._body()
                pw = body.get('password', '') if isinstance(body, dict) else ''
            except BodyRejected:
                return
            if not PASSWORD:
                return self._json({'ok': True})
            ip = self._client_ip()
            if not login_attempt(ip):
                return self._json({'error': 'too many attempts'}, 429,
                                  extra={'Retry-After': str(LOGIN_WINDOW_S)})
            if not isinstance(pw, str):
                pw = ''
            try:
                pw_bytes = pw.encode('utf-8')
            except UnicodeEncodeError:
                pw_bytes = b''
            # compare UTF-8 bytes: str compare_digest raises TypeError on
            # non-ASCII input and on non-string JSON values
            if secrets.compare_digest(pw_bytes, PASSWORD.encode('utf-8')):
                login_clear(ip)
                tok = secrets.token_hex(16)
                with SESSIONS_LOCK:
                    now = time.time()
                    SESSIONS[tok] = now
                    sessions_prune_locked(now)
                sessions_save()
                return self._send(200, '{}', extra={
                    'Cache-Control': 'no-store',
                    'Set-Cookie': f'{SESSION_COOKIE}={tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age={SESSION_TTL_S}{self._cookie_flags()}'})
            return self._json({'error': 'bad password'}, 401)
        if p == '/api/logout':
            if self._body_declared():
                try:
                    self._body()
                except BodyRejected:
                    return
            tok = self._cookie_value()
            removed = False
            if tok:
                with SESSIONS_LOCK:
                    if tok in SESSIONS:
                        SESSIONS.pop(tok, None)
                        removed = True
                if removed:
                    sessions_save()
            return self._send(200, '{}', extra={
                'Cache-Control': 'no-store',
                'Set-Cookie': f'{SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0{self._cookie_flags()}'})
        if not self._authed():
            return self._json({'error': 'auth required'}, 401)
        try:
            body = self._body()
        except BodyRejected:
            return
        try:
            return self._dispatch_authed(p, body)
        except BadRequest as e:
            return self._json({'error': str(e)}, 400)

    def _dispatch_authed(self, p, body):
        if p == '/api/setup/start':
            if not provision.start(DATA, REPO, LLM_API, LLM_MODEL):
                return self._json({'error': 'already running'}, 409)
            return self._json({'ok': True})
        if p == '/api/setup/stop':
            provision.stop()
            return self._json({'ok': True})
        if p == '/api/radio/publish':
            jid = self._text(body, 'id', strip=True, maxlen=80)
            if not jid:
                return self._json({'error': 'id required'}, 400)
            action = self._text(body, 'action', strip=True, maxlen=10).lower()
            if action not in ('', 'add', 'remove'):
                return self._json({'error': 'action must be add or remove'}, 400)
            changed = False
            with RADIO_LOCK:
                ids = radio_playlist_load()
                if action == 'add' or (action == '' and jid not in ids):
                    job = JOBS.get(jid)
                    if not job or job.get('kind') != 'music' or job.get('status') != 'done':
                        return self._json({'error': 'job is not a finished music job'}, 400)
                    if jid not in ids:
                        ids.append(jid)
                        changed = True
                elif action == 'remove' or (action == '' and jid in ids):
                    if jid in ids:
                        ids.remove(jid)
                        changed = True
                kept = radio_playlist_save(ids) if changed else ids
            if changed:
                radio_schedule_export([jid])
            return self._json({'ok': True, 'ids': kept, 'changed': changed, 'action': action or 'toggle'})
        if p == '/api/radio/order':
            new_ids = body.get('ids')
            if not isinstance(new_ids, list) or len(new_ids) > 1000:
                return self._json({'error': 'ids must be a list'}, 400)
            if not all(isinstance(x, str) and len(x) <= 80 for x in new_ids):
                return self._json({'error': 'ids must be a list of strings'}, 400)
            with RADIO_LOCK:
                cur = radio_playlist_load()
                if len(new_ids) != len(cur) or set(new_ids) != set(cur):
                    return self._json({'error': 'ids must be the current playlist, reordered'}, 400)
                kept = radio_playlist_save(new_ids)
            radio_schedule_export(kept)
            return self._json({'ok': True, 'ids': kept})
        if p == '/api/fusion/suggest':
            a = self._text(body, 'a', maxlen=120)
            b = self._text(body, 'b', maxlen=120)
            lead = self._text(body, 'lead', default='a', maxlen=8)
            if lead not in ('a', 'b'):
                return self._json({'error': 'lead must be a or b'}, 400)
            return self._json({'draft': fusion_draft(a, b, lead)})
        if p == '/api/fusion/lyrics':
            a = self._text(body, 'a', maxlen=120)
            b = self._text(body, 'b', maxlen=120)
            lead = self._text(body, 'lead', default='a', maxlen=8)
            if lead not in ('a', 'b'):
                return self._json({'error': 'lead must be a or b'}, 400)
            caption = self._text(body, 'caption', maxlen=4000)
            duration = None
            if body.get('duration_sec') is not None:
                try:
                    duration = float(body.get('duration_sec'))
                except (TypeError, ValueError):
                    return self._json({'error': 'duration_sec must be a number 15-600'}, 400)
                if not (15 <= duration <= 600):
                    return self._json({'error': 'duration_sec must be 15-600'}, 400)
            starter = next((s for s in STARTERS if {s['a'], s['b']} == {a, b}), None)
            if starter and starter.get('lyrics') and not body.get('force_llm'):
                return self._json({'lyrics': starter['lyrics'], 'source': 'starter'})
            try:
                text, model = lyrics_llm(a, b, lead, duration, caption)
                return self._json({'lyrics': text, 'source': 'llm', 'model': model})
            except Exception as e:
                return self._json({'lyrics': lyrics_draft(a, b, lead), 'source': 'draft', 'error': str(e)})
        if p.startswith('/api/jobs/') and p.endswith('/cover') and p != '/api/jobs/cover':
            jid = p[len('/api/jobs/'):-len('/cover')]
            # check + reserve atomically: concurrent POSTs must not both start
            # a cover render for the same job
            with JOBS_LOCK:
                job = JOBS.get(jid)
                if not job or job.get('kind') != 'music' or not job.get('a') or not job.get('b'):
                    return self._json({'error': 'not found'}, 404)
                if job.get('cover_status') in ('queued', 'rendering'):
                    return self._json({'error': 'cover is already being drawn'}, 409)
                if image_queue_full_locked():
                    return self._json({'error': f'cover queue full ({MAX_IMAGE_QUEUE} active) — wait for a cover to finish'}, 429)
                job.update(cover_status='queued', cover_error=None,
                           cover_seed=secrets.randbelow(1000000))
                jobs_save()
            threading.Thread(target=mashup_cover_thread, args=(jid,), daemon=True).start()
            return self._json({'ok': True})
        if p == '/api/artists/add':
            # add a new band as a background job (MusicBrainz + art + caption
            # + pairings take 10-45 s); poll /api/artists/add/status?id=<id>.
            name = self._text(body, 'name', strip=True, maxlen=120)
            hint = self._text(body, 'hint', strip=True, maxlen=300)
            if not name:
                return self._json({'error': 'artist name required', 'code': 'invalid'}, 400)
            if len(name) > 120:
                return self._json({'error': 'artist name too long', 'code': 'invalid'}, 400)
            # duplicate check, busy check and reservation share one critical
            # section so two concurrent POSTs can't both reserve a slot.
            with ADD_LOCK:
                try:
                    roster = add_artist.read_jsonl(os.path.join(REPO, 'fusion', 'artists.jsonl'))
                except Exception:
                    roster = []
                for a in roster:
                    canon = (a.get('artist') or '').strip()
                    if canon.lower() == name.lower():
                        return self._json({'error': f'{canon} is already in the roster',
                                           'code': 'duplicate', 'artist': canon}, 400)
                latest = ADD_STATE['latest']
                if latest and latest.get('state') in ('queued', 'running'):
                    busy_name = latest.get('name') or ''
                    return self._json({'error': f'another add is already running ({busy_name})',
                                       'code': 'busy',
                                       'busy': {'id': latest.get('id'), 'name': busy_name}}, 409)
                rec = {'id': secrets.token_hex(8), 'name': name, 'hint': hint,
                       'state': 'running',
                       'steps': [{'key': k, 'label': l, 'state': 'pending', 'detail': ''}
                                 for k, l in ADD_STEPS],
                       'error': None, 'result': None,
                       'started': time.time(), 'finished': None}
                ADD_STATE['latest'] = rec
                ADD_STATE['by_id'][rec['id']] = rec
                # keep the last ~8 ids
                by_started = sorted(ADD_STATE['by_id'], key=lambda i: ADD_STATE['by_id'][i]['started'])
                for old in by_started[:-8]:
                    ADD_STATE['by_id'].pop(old, None)
            # the thread runs outside the lock; it re-acquires ADD_LOCK per step
            threading.Thread(target=_add_artist_thread, args=(rec, name, hint), daemon=True).start()
            return self._json({'ok': True, 'id': rec['id'], 'name': name})
        if p == '/api/jobs/music':
            caption = self._text(body, 'caption', strip=True, maxlen=4000)
            if not caption:
                return self._json({'error': 'caption required'}, 400)
            lyrics = self._text(body, 'lyrics', maxlen=20000)
            label = self._text(body, 'label', strip=True, maxlen=80)
            a = self._text(body, 'a', maxlen=120)
            b = self._text(body, 'b', maxlen=120)
            lead = self._text(body, 'lead', maxlen=8)
            if lead not in ('', 'a', 'b'):
                return self._json({'error': 'lead must be a, b or empty'}, 400)
            try:
                dur = float(body.get('duration_sec', 200))
            except (TypeError, ValueError):
                return self._json({'error': 'duration_sec must be a number 15-600'}, 400)
            if not (15 <= dur <= 600):
                return self._json({'error': 'duration_sec must be 15-600'}, 400)
            try:
                steps = int(body.get('steps', 15))
            except (TypeError, ValueError, OverflowError):
                steps = 0
            if not (1 <= steps <= 60):
                return self._json({'error': 'steps must be 1-60'}, 400)
            try:
                seed = int(body.get('seed', 42))
            except (TypeError, ValueError, OverflowError):
                return self._json({'error': 'seed must be an integer'}, 400)
            if not (0 <= seed <= 0xFFFFFFFF):
                return self._json({'error': 'seed must be 0-4294967295'}, 400)
            with CREATE_LOCK:
                if music_queue_full():
                    return self._json({'error': f'music queue full ({MAX_MUSIC_QUEUE} active) — wait for a render to finish'}, 429)
                jid = job_new('music', {
                    'caption': caption, 'lyrics': lyrics,
                    'duration_sec': dur, 'seed': seed,
                    'steps': steps,
                    'label': label, 'a': a, 'b': b,
                    'lead': lead})
                with QUEUE_LOCK:
                    MUSIC_Q.append(jid)
            return self._json({'job_id': jid})
        if p == '/api/covers/delete':
            jid = self._text(body, 'id', strip=True, maxlen=80)
            is_music = False
            with JOBS_LOCK:
                job = JOBS.get(jid)
                if not job:
                    return self._json({'error': 'not found'}, 404)
                if job.get('kind') == 'cover':
                    JOBS.pop(jid, None)
                    jobs_save()
                elif job.get('kind') == 'music':
                    if job.get('cover_status') in ('queued', 'rendering'):
                        return self._json({'error': 'cover is still being drawn'}, 409)
                    is_music = True
                    for k in ('cover_status', 'cover_url', 'cover_bytes', 'cover_wall_s',
                              'cover_started', 'cover_prompt_used', 'cover_error'):
                        job.pop(k, None)
                    jobs_save()
                else:
                    return self._json({'error': 'not a cover'}, 400)
            try:
                os.remove(os.path.join(DATA, 'covers', jid + '.png'))
            except FileNotFoundError:
                pass
            if is_music:
                try:
                    if os.path.isfile(os.path.join(DATA, 'audio', jid + '.wav')):
                        ensure_mp3(jid, force=True)
                except Exception as e:
                    print(f'cover delete re-encode {jid} failed: {e}', flush=True)
                with RADIO_LOCK:
                    if jid in radio_playlist_load():
                        radio_schedule_export([jid])
            return self._json({'ok': True})
        if p == '/api/jobs/delete':
            jid = self._text(body, 'id', strip=True, maxlen=80)
            cancelled = False
            with JOBS_LOCK:
                job = JOBS.get(jid)
                if not job:
                    return self._json({'error': 'not found'}, 404)
                if job.get('status') == 'rendering':
                    return self._json({'error': 'job is rendering — cannot cancel a render that has already started'}, 400)
                if job.get('kind') == 'music' and job.get('cover_status') in ('queued', 'rendering'):
                    return self._json({'error': 'cover is still being drawn — delete after it finishes'}, 409)
                if job.get('status') == 'queued':
                    cancelled = True
                    # stop the worker from ever picking it up
                    with QUEUE_LOCK:
                        try:
                            MUSIC_Q.remove(jid)
                        except ValueError:
                            pass
                        try:
                            IMAGE_Q.remove(jid)
                        except ValueError:
                            pass
                JOBS.pop(jid, None)
                jobs_save()
            for fn in (os.path.join(DATA, 'audio', jid + '.wav'),
                       os.path.join(DATA, 'audio', jid + '.mp3'),
                       os.path.join(DATA, 'covers', jid + '.png')):
                try:
                    os.remove(fn)
                except FileNotFoundError:
                    pass
            # orphan pruning: drop the job from the published player + re-export
            with RADIO_LOCK:
                if jid in radio_playlist_load():
                    radio_playlist_save([i for i in radio_playlist_load() if i != jid])
                    radio_schedule_export([jid])
            return self._json({'ok': True, 'cancelled': cancelled})
        if p == '/api/jobs/cover':
            a_slug = self._text(body, 'a_slug', strip=True, maxlen=120)
            b_slug = self._text(body, 'b_slug', strip=True, maxlen=120)
            if not a_slug or not b_slug:
                return self._json({'error': 'a_slug and b_slug required'}, 400)
            for slug_val in (a_slug, b_slug):
                if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]*', slug_val) or '..' in slug_val:
                    return self._json({'error': 'invalid slug'}, 400)
            prompt = self._text(body, 'prompt', maxlen=2000) or COVER_PROMPT
            try:
                cseed = int(body.get('seed', 42))
                csteps = int(body.get('steps', 16))
            except (TypeError, ValueError, OverflowError):
                return self._json({'error': 'seed and steps must be integers'}, 400)
            if not (0 <= cseed <= 0xFFFFFFFF):
                return self._json({'error': 'seed must be 0-4294967295'}, 400)
            if not (1 <= csteps <= 60):
                return self._json({'error': 'steps must be 1-60'}, 400)
            with CREATE_LOCK:
                if image_queue_full():
                    return self._json({'error': f'cover queue full ({MAX_IMAGE_QUEUE} active) — wait for a cover to finish'}, 429)
                jid = job_new('cover', {
                    'a_slug': a_slug, 'b_slug': b_slug,
                    'prompt': prompt[:600],
                    'seed': cseed, 'steps': csteps})
                with QUEUE_LOCK:
                    IMAGE_Q.append(jid)
            return self._json({'job_id': jid})
        return self._json({'error': 'not found'}, 404)



class BoundedThreadingHTTPServer(ThreadingHTTPServer):
    """Threaded HTTP server with a hard concurrency cap: saturation returns a
    quick 503 instead of spawning unbounded threads/files."""
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._slots = threading.BoundedSemaphore(MAX_CONCURRENT_REQUESTS)

    def process_request(self, request, client_address):
        if not self._slots.acquire(blocking=False):
            try:
                request.settimeout(5)
                body = b'server busy\n'
                request.sendall(b'HTTP/1.0 503 Service Unavailable\r\n'
                                b'Content-Type: text/plain\r\n'
                                b'X-Robots-Tag: noindex, nofollow\r\n'
                                b'X-Content-Type-Options: nosniff\r\n'
                                b'Content-Length: ' + str(len(body)).encode() + b'\r\n'
                                b'Connection: close\r\n\r\n' + body)
            except OSError:
                pass
            try:
                self.shutdown_request(request)
            except OSError:
                pass
            return
        try:
            super().process_request(request, client_address)
        except BaseException:
            # thread start failed: release the slot and close the socket so a
            # transient exhaustion cannot permanently shrink capacity
            self._slots.release()
            try:
                self.shutdown_request(request)
            except OSError:
                pass
            raise

    def handle_error(self, request, client_address):
        exc = sys.exc_info()[1]
        if isinstance(exc, (BrokenPipeError, ConnectionResetError)):
            return   # routine client abort (seek/navigate away from streamed audio)
        super().handle_error(request, client_address)

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self._slots.release()


def main():
    err = bind_security_error(RADIO_HOST, PASSWORD, RADIO_ALLOW_OPEN)
    if err:
        print('ERROR: ' + err, flush=True)
        return 2
    jobs_load()
    # jobs that were still queued when the server stopped keep their place
    for j in sorted(JOBS.values(), key=lambda x: x.get('created') or 0):
        if j.get('status') == 'queued':
            (MUSIC_Q if j.get('kind') == 'music' else IMAGE_Q).append(j['id'])
    threading.Thread(target=music_worker, daemon=True).start()
    threading.Thread(target=image_worker, daemon=True).start()
    threading.Thread(target=archive_backfill, daemon=True).start()
    # backfill: done music jobs from before covers-at-mashup-time get theirs now
    # (sequential: the image backend is single-slot, never spawn N LLM/Comfy threads)
    coverless = [j['id'] for j in list(JOBS.values())
                 if (j.get('kind') == 'music' and j.get('status') == 'done'
                     and j.get('a') and j.get('b') and not j.get('cover_status'))]
    if coverless:
        def _cover_backfill():
            for cid in coverless:
                try:
                    mashup_cover_thread(cid)
                except Exception:
                    pass
        threading.Thread(target=_cover_backfill, daemon=True).start()
    srv = BoundedThreadingHTTPServer((RADIO_HOST, PORT), Handler)
    # First-run provisioning resumes on boot ONLY when a run was in flight
    # (crash/restart mid-run); otherwise it is user-triggered from the UI.
    if provision.load_status(DATA).get('running'):
        provision.start(DATA, REPO, LLM_API, LLM_MODEL)
        print('setup: resuming first-run provisioning (a run was in flight)', flush=True)
    print(f'ai-radio fusion desk on http://{RADIO_HOST}:{PORT} '
          f'(music={MUSIC_API or "not configured"} image={IMAGE_API or "not configured"} '
          f'llm={LLM_API or "not configured"})', flush=True)
    srv.serve_forever()


if __name__ == '__main__':
    raise SystemExit(main())