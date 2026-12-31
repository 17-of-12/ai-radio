# ai-radio HTTP API

ai-radio exposes a JSON HTTP API for the same operations the desk UI performs. It is
deliberately stdlib-only and small enough for a local agent, script, or another app to
drive directly.

The default base URL is `http://127.0.0.1:8310`. A deployed instance should use its HTTPS
URL (for example `https://radio.example.org`). All API paths are under `/api/`.

## Authentication

Every `/api/*` route requires authentication when the desk has a password configured via
`RADIO_PASSWORD` or `RADIO_PASSWORD_FILE`. The public exceptions are:

- `POST /api/login` (creates a browser session cookie)
- `GET /api/me` (reports whether the caller is authenticated)
- `POST /api/logout` (clears a session cookie; no-op for unknown cookies)

If no password is configured the desk is open (intended for loopback/local use), so API
tokens are not required and anything on the bind address can call the API. On a
non-loopback bind the server refuses to start without a password unless
`RADIO_ALLOW_OPEN=1` is set explicitly.

The desk accepts two equivalent credentials:

### 1. Bearer token (recommended for agents and scripts)

Configure one token with `RADIO_API_TOKEN`, or one or more labeled tokens with
`RADIO_API_TOKENS_FILE`:

```sh
# Generate a strong token (use a unique one per client)
python3 -c 'import secrets; print(secrets.token_urlsafe(32))'
```

```text
# /etc/ai-radio/api-tokens  — owned by the ai-radio service user, mode 0600
# blank lines and # comments are ignored; label:token is the labeled form
nightly-render:<token>
notes-agent:<another-token>
```

Set `RADIO_API_TOKENS_FILE=/etc/ai-radio/api-tokens` in the service environment. Both
`RADIO_API_TOKEN` and `RADIO_API_TOKENS_FILE` may be set; their tokens are merged. Tokens
must be at least 24 characters and must not contain whitespace or control characters. An
unreadable, empty, malformed, or duplicate-token source is a hard startup failure.

The file is read once at startup. Edit it or the environment and restart the service to
rotate or add tokens. The plaintext token is never logged; only SHA-256 digests are kept
in memory. Labels are for operator identification and future audit logging.

Send the token in the `Authorization` header on every request:

```sh
export RADIO_URL=http://127.0.0.1:8310
export RADIO_TOKEN='...'

curl -fsS -H "Authorization: Bearer $RADIO_TOKEN" "$RADIO_URL/api/me"
# {"authed": true, "password_set": true}

curl -fsS -H "Authorization: Bearer $RADIO_TOKEN" "$RADIO_URL/api/catalog"
```

Notes:

- `Bearer` is case-insensitive. Multiple `Authorization` headers, unknown schemes, and
  malformed values are rejected.
- An explicit `Authorization` header is authoritative: on protected routes an invalid or
  malformed bearer token is rejected with `401` even if a valid session cookie is also
  present (`GET /api/me` is the public probe and reports `authed: false` instead). Do not
  send both unless you intend the bearer token to be used.
- Tokens grant full desk API access, the same as the desk password. Treat them as
  passwords; do not put them in URLs, query strings, logs, or repositories.
- Tokens are independent of browser sessions: `POST /api/logout` clears a session cookie
  but does not revoke a bearer token. Restart with the token removed from the file to
  revoke it.
- `RADIO_API_TOKENS_FILE` should be mode `0600` (or otherwise readable only by the service
  account). Do not commit it or ship it in a release tree.

### 2. Login cookie (browser and simple scripts)

```sh
# Use a cookie jar and supply the password without putting it in shell history
printf '{"password":"%s"}' "$RADIO_PASSWORD" > /tmp/login.json
curl -fsS -c /tmp/radio-cookies.txt \
  -H 'Content-Type: application/json' \
  --data-binary @/tmp/login.json \
  "$RADIO_URL/api/login"
rm -f /tmp/login.json

curl -fsS -b /tmp/radio-cookies.txt "$RADIO_URL/api/jobs"
```

A successful login sets an `HttpOnly; SameSite=Lax` session cookie valid for seven days
(`Max-Age`). Failed logins are throttled per client IP (five failures per 60 seconds,
then `429` with `Retry-After`). Changing the password invalidates existing sessions.

## Common HTTP rules

- Request bodies for `POST` must be a JSON object. When a body is sent, set
  `Content-Type: application/json`. A body larger than 1 MiB, a non-object JSON value, a
  wrong content type, or invalid framing is rejected with a JSON error.
- Unknown JSON fields are ignored. Known fields are type-checked; strings containing NUL
  or other control characters are rejected.
- Browser CSRF checks still apply when a browser sends `Origin` or `Referer`: its host
  must match the request `Host`. Non-browser clients should omit both headers. An
  explicit `Authorization` token does not bypass the cross-origin rejection.
- `Host` must be a loopback name, the configured concrete `RADIO_HOST`, or one of the
  comma-separated `RADIO_ALLOWED_HOSTS`. Behind a reverse proxy, preserve the original
  `Host` or add the forwarded hostname to `RADIO_ALLOWED_HOSTS`.
- Responses are JSON unless noted; errors use `{"error": "..."}` and may include a
  machine-readable `code` (`invalid`, `duplicate`, `busy`, `not_found`).
- There are no idempotency keys. Retrying `POST /api/jobs/music`, `POST /api/jobs/cover`,
  or `POST /api/artists/add` can create a second job. Check `GET /api/jobs` (or status)
  before retrying after a timeout or lost response.
- Job-creating POSTs return HTTP `200` with `{"job_id": "..."}` (not `202 Created`).
  Work is asynchronous; poll `GET /api/jobs/<job_id>`.
- The music and image backends are single-slot workers. Renders queue behind active
  work; a full queue returns `429` (`MAX_MUSIC_QUEUE` default 25 active, `MAX_IMAGE_QUEUE`
  default 100 active). A 3:20 song takes roughly 5-9 minutes on the reference setup.

Common status codes: `200` success; `400` validation/state error; `401` missing or bad
credentials; `403` cross-origin refusal; `404` unknown route/artist/job; `409` conflict
(cover already being rendered, another artist add running); `413` body too large; `415`
wrong `Content-Type`; `429` queue full or login throttled; `500` backend/transcode error.

## Quick agent flow

The normal end-to-end flow is: check auth -> choose artists -> optionally draft text ->
create a music job -> poll -> download MP3 -> publish to the station.

```sh
AUTH=(-H "Authorization: Bearer $RADIO_TOKEN")

# 1. Confirm the token is accepted
curl -fsS "${AUTH[@]}" "$RADIO_URL/api/me"

# 2. Find artists (and their styles/instruments)
curl -fsS "${AUTH[@]}" "$RADIO_URL/api/catalog" > /tmp/catalog.json

# 3. Optional: draft the caption for a pairing
curl -fsS "${AUTH[@]}" -H 'Content-Type: application/json' \
  -d '{"a":"The Stupendium","b":"The Cog is Dead","lead":"a"}' \
  "$RADIO_URL/api/fusion/suggest"

# 4. Queue a 3:20 music render
curl -fsS "${AUTH[@]}" -H 'Content-Type: application/json' \
  -d '{
    "caption": "Nerdcore hip hop over a crisp hybrid beat with banjo and accordion answers",
    "lyrics": "[Verse 1]\n...",
    "duration_sec": 200,
    "seed": 42,
    "steps": 15,
    "label": "Morning machines",
    "a": "The Stupendium",
    "b": "The Cog is Dead",
    "lead": "a"
  }' "$RADIO_URL/api/jobs/music"
# {"job_id": "20261231-120000-abc123"}

# 5. Poll until status is done or failed
curl -fsS "${AUTH[@]}" "$RADIO_URL/api/jobs/20261231-120000-abc123"

# 6. Download the finished audio (MP3 is encoded on demand if missing)
curl -fsS "${AUTH[@]}" -o track.mp3 \
  "$RADIO_URL/api/audio/20261231-120000-abc123.mp3"

# 7. Publish it to the station player
curl -fsS "${AUTH[@]}" -H 'Content-Type: application/json' \
  -d '{"id":"20261231-120000-abc123","action":"add"}' \
  "$RADIO_URL/api/radio/publish"
```

Polling guidance: poll every 5-15 seconds while `status` is `queued` or `rendering`,
with a bounded timeout; a `failed` job includes an `error` string. Do not poll in a tight
loop.

## Endpoints

### Authentication and session

| Method | Path | Auth | Request | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/me` | public | none | `{"authed": bool, "password_set": bool}`; works with a cookie or bearer token and is the cheapest auth check |
| `POST` | `/api/login` | public | `{"password": "..."}` | `{"ok": true}` with `Set-Cookie`; `401` bad password; `429` throttled |
| `POST` | `/api/logout` | public | none or `{}` | `{"ok": true}` and clears the session cookie; unknown cookies are a no-op |

`POST /api/login` is not needed when using `Authorization: Bearer`.

### Music and cover jobs

#### `POST /api/jobs/music`

Queues a music render.

| Field | Type | Default | Rules |
| --- | --- | --- | --- |
| `caption` | string | required | non-empty after stripping; max 4000 chars |
| `lyrics` | string | `""` | max 20000 chars; empty means instrumental |
| `label` | string | `""` | max 80 chars; display title used by Queue/Library |
| `a`, `b` | string | `""` | artist names; when both are present the music job also starts a cover render if an image backend is available |
| `lead` | string | `""` | `"a"`, `"b"`, or empty |
| `duration_sec` | number | `200` | 15-600 seconds |
| `steps` | integer | `15` | 1-60 |
| `seed` | integer | `42` | 0-4294967295 |

Response: `{"job_id": "..."}`. The job starts `queued`, then `rendering`, then `done` or
`failed`. A `done` music job includes `url` (the WAV path), `bytes`, `wall_s`, `title`,
`finished`, and cover fields (`cover_status`, `cover_url`, `cover_error`) when applicable.
Common job fields: `id`, `kind` (`"music"` or `"cover"`), `status`, `created`, `started`,
`finished`, `error`, `label`, `title`.

`POST /api/jobs/<id>/cover` (re-roll cover for a music job) returns `{"ok": true}`; it
requires the music job to have `a` and `b`, returns `409` if a cover is already queued or
rendering, and `429` if the image queue is full. The cover is attached to the music job as
`cover_status`/`cover_url`.

#### `GET /api/jobs` and `GET /api/jobs/<id>`

`GET /api/jobs` returns newest-first jobs. Query parameters:

- `limit` (default `200`, clamped 1-1000), `offset` (default `0`). Non-integers return
  `400`. At `offset=0`, active jobs (queued/rendering, or a music job with a queued/
  rendering cover) are pinned into the window so an in-flight render cannot fall out.
- `meta=1` returns `{"jobs": [...], "total": N, "hidden": N}` instead of a bare list.

`GET /api/jobs/<id>` returns one full job object, or `404` with `{"error": "not found"}`.

#### `POST /api/jobs/delete`

Body: `{"id": "<job_id>"}`. Removes a job, its audio/covers, and its published-player
entry. A queued job returns `{"ok": true, "cancelled": true}`; a finished job returns
`{"ok": true, "cancelled": false}`. A job that is `rendering` cannot be cancelled (`400`).
A music job with a cover queued/rendering cannot be deleted (`409`). The job is removed
from the station playlist and re-exported if present.

#### `POST /api/jobs/cover`

Creates a standalone cover job from two artist slugs.

| Field | Type | Default | Rules |
| --- | --- | --- | --- |
| `a_slug`, `b_slug` | string | required | catalog slugs matching `[A-Za-z0-9][A-Za-z0-9._-]*`, no `..` |
| `prompt` | string | built-in cover prompt | max 2000 chars (truncated to 600 for the job) |
| `seed` | integer | `42` | 0-4294967295 |
| `steps` | integer | `16` | 1-60 |

Response: `{"job_id": "..."}`. The job kind is `"cover"`; on success it has `url`
(`/api/covers/<job_id>.png`), `bytes`, `wall_s`, and `comfy_prompt_id`.

#### `GET /api/audio/<id>.wav` and `.mp3`

Downloads the finished music job audio (`audio/wav` or `audio/mpeg`) with a download
filename. MP3 is encoded on first request if only the WAV exists; the first MP3 request
can take a moment. If both files are missing, returns `404`.

#### `GET /api/covers/<id>.png`

Downloads a cover PNG (`image/png`). For a music job with a cover, `<id>` is the music
job id; for a standalone cover job, `<id>` is the cover job id.

#### `POST /api/covers/delete`

Body: `{"id": "<cover_or_music_job_id>"}`. Deletes a standalone cover job, or removes the
cover fields and PNG from a music job. Returns `{"ok": true}`. A music job whose cover is
queued/rendering returns `409`.

### Catalog, artists and station

#### `GET /api/catalog`

Returns `{"artists": [...], "n_tracks": N, "n_art": N}`. Each artist includes `artist`,
`slug`, `style`, `entries`, `unique_titles`, `family`, `voice`, `instruments`, `groove`,
`color`, `mix`, `review`, `edit`, `links`, `about`, `members`, `mbid`, and `has_art`.

#### `GET /api/artist/<name>`

Looks up an artist case-insensitively (URL-encode spaces/special characters). Returns
`{"artist": {...}, "tracks": [...], "pairings": [...], "art": "/art/<file>" | null}`;
`pairings` is up to eight best-overlap partners. Unknown names return `404`.

#### `GET /api/starters` and `GET /api/pairings`

- `GET /api/starters` returns the curated starter pairs whose artists are present in the
  current catalog. Each entry has `a`, `b`, `mode`, `note`, `try`, `a_lead`, `b_lead`,
  and optionally `lyrics`.
- `GET /api/pairings?mode=all|compatible|contrast&artist=<name>&limit=40` returns pairing
  objects (`anchor`/`partner` or `partner`, `mode`, `overlap`, `shared`, `role`). `limit`
  is clamped 1-200 and defaults to 40; a non-integer limit returns `400`.

#### `POST /api/artists/add`

Starts a background add-band job (MusicBrainz/Cover Art Archive/iTunes + metadata +
pairings, typically 10-45 s). Body: `{"name": "...", "hint": "..."}`; `name` is required
(max 120 chars), `hint` max 300 chars.

Response: `{"ok": true, "id": "<add_id>", "name": "..."}`. Errors: `400` with
`code: "invalid"` or `code: "duplicate"`; `409` with `code: "busy"` and a `busy` object
when another add is running. Poll `GET /api/artists/add/status?id=<add_id>` (or omit `id`
for the latest) for a snapshot with `id`, `name`, `state` (`running`/`done`/`error`),
`error`, `started`, `finished`, `result`, and `steps` (`key`, `label`, `state`, `detail`).
A fresh server with no add job returns `404` `{"error": "no add status", "code":
"not_found"}` when no `id` is supplied.

#### `GET /api/library`

Returns finished music for the Library/picker: `{"tracks": [...]}` sorted newest-first,
up to 2000 entries. Track fields: `id`, `title`, `label`, `a`, `b`, `lead`,
`duration_sec`, `cover_url`, `created`. Omits prompts/lyrics.

#### Station playlist

| Method | Path | Request | Response / notes |
| --- | --- | --- | --- |
| `GET` | `/api/radio/playlist` | none | `{"ids": [...], "missing": [...], "exporting": bool, "error": null}` |
| `POST` | `/api/radio/publish` | `{"id": "<music_job_id>", "action": "add"\|"remove"\|""}` | Adds/removes/toggles a finished music job in the published player. Returns `{"ok": true, "ids": [...], "changed": bool, "action": "add"\|"remove"\|"toggle"}`. Non-finished/non-music ids return `400`. |
| `POST` | `/api/radio/order` | `{"ids": ["..."]}` | Reorders the station playlist; `ids` must be exactly the current playlist ids (same set and length) or `400`. Returns `{"ok": true, "ids": [...]}`. |

Publishing and ordering update the playlist and schedule a background re-export; poll
`GET /api/radio/playlist` until `exporting` is `false` before assuming the public player
files under `RADIO_DIR` are current.

#### `GET /api/setup`, `POST /api/setup/start`, `POST /api/setup/stop`

`GET /api/setup` returns the roster provisioning status plus `coverage` and
`art_attempted` counts. `POST /api/setup/start` starts provisioning (`{"ok": true}` or
`409` if already running); `POST /api/setup/stop` stops it. These are primarily for the
Roster setup card.

### Fusion text helpers

#### `POST /api/fusion/suggest`

Body: `{"a": "<artist>", "b": "<artist>", "lead": "a"|"b"}` (`lead` defaults to `a`).
Returns `{"draft": "..."}` with a mechanical caption draft. Unknown artists yield an
empty draft rather than an error.

#### `POST /api/fusion/lyrics`

Body: `{"a": "...", "b": "...", "lead": "a"|"b", "caption": "...", "duration_sec":
200, "force_llm": false}`. `duration_sec`, when supplied, must be 15-600. Returns
`{"lyrics": "...", "source": "starter"|"llm"|"draft", ...}`. A curated starter pair
returns its stored lyrics (`source: "starter"`) unless `force_llm` is true. If the LLM is
not configured or fails, the endpoint falls back to a mechanical draft
(`source: "draft"`, with an `error` field) instead of failing the request. With a local
LLM this call can be slow; use a generous client timeout.

### Static/player surfaces (not `/api/`)

- `/radio/` and its exported assets are public by default (`RADIO_PUBLIC=1`). If
  `RADIO_PUBLIC=0`, the same cookie or bearer authentication is required.
- `/art/<file>.jpg` serves catalog artwork only when authenticated.
- Static exported audio/covers live under `/radio/tracks/` and `/radio/covers/` (or
  `/api/audio` and `/api/covers` with auth).

## Environment settings relevant to API clients

| Variable | Default | Purpose |
| --- | --- | --- |
| `RADIO_API_TOKEN` | unset | Single bearer token (label `env`). |
| `RADIO_API_TOKENS_FILE` | unset | Path to `label:token` lines; merged with the env token. |
| `RADIO_PASSWORD`, `RADIO_PASSWORD_FILE` | unset | Desk login password; required to make the auth gate active on non-loopback binds. |
| `RADIO_ALLOWED_HOSTS` | empty | Extra hostnames accepted in `Host`/`Origin` checks. |
| `RADIO_TRUSTED_PROXIES` | empty | Proxy IPs/CIDRs trusted for forwarded client IP/scheme. |
| `RADIO_PUBLIC` | `1` | Set `0` to put `/radio/` behind auth too. |
| `MAX_MUSIC_QUEUE` | `25` | Max active music jobs before `429`. |
| `MAX_IMAGE_QUEUE` | `100` | Max active cover jobs/cover renders before `429`. |
| `MUSIC_BUSY_TIMEOUT_MS` | `30000` | Per-request busy timeout sent to the music backend. |
| `MUSIC_RECOVERY_CMD` | empty | Optional command to restart the music backend after a classified `server_busy` 503. |

See `README.md` for the full settings table and `SECURITY.md` for exposure and token
handling requirements.
