# ai-radio — Coding Standards

This document is the single reference for anyone (human or agent) modifying
ai-radio: the Python 3.9 stdlib web app (`webapp/`), the exported player
(`webapp/radio/`), and the reference backend services (`backends/`). Read it
before changing any ai-radio code. If this file and the code disagree, the
code wins — and you fix this file in the same commit.

This file is committed to the public repository. It must stay public-safe:
no internal addresses, no internal hostnames, no credentials, no operator
file paths. The production deployment's private runbook (a gitignored
`DEPLOY.md` at the repo root of the private working tree) holds the
deployment specifics; this file references it by name only.

## 0. Ground rules

- **Verify before claiming impossible.** Never write "no such mechanism
  exists", "the app does not implement X", or "this is not possible" without
  citing (a) source you actually read (file:line), (b) a live probe you ran
  (command + output), or (c) a doc URL. Claims about the deployed station
  must name the deployed file they checked, not the repo file.
- **The production deploy tree has no `.git` and must never receive local
  state.** A deployment is a plain release tree. It must never receive
  `data/`, `art/`, `.git/`, or `__pycache__`. Live state on the app host —
  jobs, audio, covers, the playlist export — belongs to the running app and
  is never overwritten by a deploy.
- **The exported player is GENERATED.** `webapp/radio/` is the export output:
  edit its sources (`webapp/radio/player-info.js`, `webapp/radio/
  player-info.css`), never the generated files. `playlist.js` and
  `radio-info.json` are rebuilt by the export worker; hand-editing them is
  drift that the next export silently rewrites.
- **`webapp/radio/assets/radio.js` is vendored, with one marked integration
  patch.** It is a minified third-party bundle (the player's core, including
  the Three.js visualizer). Do not reformat, re-minify, or edit it beyond
  the AI-radio integration block (search for `window.FUSION_PLAYER`, `_rb=`
  and `window.RADIO_INLINE`): it exposes `FUSION_PLAYER.setPlaylist()` for
  in-place queue updates and gates base-URL/keyboard/title/body-class
  changes on `window.RADIO_INLINE` / `window.RADIO_BASE`, which the
  standalone `/radio/` page leaves unset — any change must keep the
  standalone page byte-for-byte behaved the same.
- **The desk hosts the player inline, not in an iframe.** `static/index.html`
  contains the player markup in `#radio-root` and loads `/radio/playlist.js`,
  `/radio/assets/radio.js`, `/radio/player-info.js` before `app.js`. After a
  station mutation the desk re-exports, fetches `playlist.js`, and calls
  `FUSION_PLAYER.setPlaylist(entries)` — playback is never interrupted by a
  reload. Desk-side player CSS is GENERATED: run
  `python3 webapp/scope_player_css.py` after any change to
  `webapp/radio/assets/style.css` or `webapp/radio/player-info.css`; never
  hand-edit `static/radio-inline.css`.
- **Exported track filenames are stable.** `export_radio.py` writes
  `tracks/<job_id> - <slug>.mp3`; order lives only in `playlist.js` and
  `radio-info.json`. Reordering or inserting must never rename an existing
  track file (that would break listeners mid-song and force restarts).
  Legacy order-named `NN - Title.mp3` files are cleaned up on export.
- **The station playlist is operator-approved.** The exported playlist is a
  fixed, ordered, operator-approved list. No code path may add, remove, or
  reorder tracks in it automatically; publishing a track is a human action
  (Library → add to player). Drift from the approved list is a finding, not
  a feature.
- **Python 3.9 stdlib only.** A fresh checkout runs with no `pip install`:
  `python3 webapp/server.py`. Do not add third-party Python dependencies.
  The player test harness runs on plain Node with no packages.

## 0.5 Live production environment

The production deployment is **LIVE and user-driven**. The operator uses
the station daily, so the catalog, the track library, the cover art, and
the job store change every day by legitimate product use. Daily change is
**expected activity, not drift**: an audit that pins a snapshot of the
catalog, library, or art will file a false finding every day. Auditors and
agents working against the live deployment therefore check **invariants**
— properties that hold no matter what the user does — and never check
snapshot equality against a previously recorded state.

The ten invariants of the live deployment:

1. The service is alive: the app unit is active, the web port is
   listening, and it is not crash-looping (bounded restart count per day).
2. The auth gate holds: unauthenticated desk API calls are rejected
   (401), and an authenticated session works (the password is read into a
   shell variable on the app host and never printed or transferred).
3. The core API answers: the catalog lists at least the public floor of
   artists (a floor, never a ceiling — the count grows with use), the
   deterministic fusion draft for the README pair is nonempty, the job
   list parses, and the radio playlist endpoint answers.
4. The approval-gated player content is the PUBLIC 17of12.tech/radio
   static page (the curated 7-track list, pinned in the nightly scan);
   the live desk station playlist is operator-owned — freely curated,
   reported as activity, never pinned, never filed (including count
   drops).
5. The exported player is self-consistent: the generated playlist parses,
   every track source exists on disk, and the player metadata covers
   every approved track.
6. The configured model backends answer their non-rendering contract
   routes (model-listing / health routes — checks that cost no GPU time).
7. The runtime state files parse (job store, catalog JSONL) and no job is
   stuck in a transitional state past a generous bound (a stuck job is a
   WATCH — the GPU may legitimately be busy).
8. Deployed CODE matches the release build (code files only — runtime
   data, catalog, art, and the player export are excluded by design).
9. Counts only move up: a drop in any tracked count is a cliff to verify
   as intentional; growth is reported as activity and never filed.
10. The public surfaces hold: the separately-hosted static station page
    serves the same approved tracks in the same order, the noindex/robots
    posture is intact, and the public proxy does not bypass the desk auth
    gate.

The PUBLIC 17of12.tech/radio static page (the curated 7-track list) is
the only approval-gated player content. The live desk station playlist
is operator-owned and freely curated — auditors and agents must report
it as activity, never pin it, and never file a finding for changes to
it. Everything else in the live deployment is expected to move. Audits
of the live deployment are **read-only, zero-GPU-cost, and never restart
the service**: no job submission, no rendering, no roster setup, no
export — a read-only audit that spends GPU time or touches state is
defective, not thorough.

## 1. Naming

- Python: files snake_case, one file per process/area under `webapp/`;
  env-var constants UPPER_SNAKE, read once at module top.
- Job/track ids follow one grammar: `YYYYMMDD-HHMMSS-<6 hex>` (e.g. a track
  id). All consumers (job store, export, player rows) share it — do not
  invent new id shapes.
- Player JS: kebab-case filenames (`player-info.js`, `test-player-info.js`);
  the generated `playlist.js` and `radio-info.json` are data, not code.
- Catalog entries: one artist per JSONL line in `fusion/artists.jsonl`
  (metadata in `fusion/artist_meta.jsonl`); the shipped catalog has 22
  entries.

## 2. Module boundaries

From the AGENTS.md file map:

| Area | Files |
| --- | --- |
| HTTP routes, workers, jobs, MP3 tags | `webapp/server.py` |
| Desk UI (Fusion, Library, Queue, Radio manage) | `webapp/static/` |
| Roster and catalog setup / curation | `webapp/provision.py`, `webapp/add_artist.py`, `webapp/write_about.py`, `fusion/` |
| Player metadata and static export | `webapp/radio_info.py`, `webapp/export_radio.py` |
| Player controls and styling (sources) | `webapp/radio/player-info.js`, `webapp/radio/player-info.css` |
| Player test harness | `webapp/radio/test-player-info.js` |
| Reference backend configs and scripts | `backends/` |

- `server.py` is a single-file stdlib `http.server` app: the desk routes
  (`do_GET`/`do_POST`), the music/cover/lyrics workers, the job store
  (`DATA_DIR/jobs.json`, with corrupt-file recovery that moves a bad file to
  `jobs.json.corrupt` and starts empty), and the ID3/MP3 helpers all live in
  it. Keep it stdlib-only; extract a module only with an importable,
  dependency-free reason.
- `radio_info.py` builds `radio-info.json` (per-row metadata: captions,
  lyrics, artist links, cover/download URLs); `export_radio.py` writes the
  player export (`playlist.js`, `tracks/`, the `radio-info.json` copy). The
  export worker is idempotent — re-running it must converge to the same
  approved playlist.
- `backends/` holds reference server configs, model download scripts, systemd
  units, and the `check.py`/`smoke.py` contract scripts for the music, image,
  and chat services, plus GPU-free stubs (`backends/stubs/serve.py`). These
  are the deployment artifacts for the model services; the app only speaks
  their HTTP contracts.
- `webapp/radio/test-player-info.js` is the dependency-free player harness:
  it stubs a minimal DOM and runs the player's assertion groups against a
  built-in fixture (or a real `radio-info.json`/`playlist.js` pair passed as
  `argv[2]`). Run it from the repository root:
  `node webapp/radio/test-player-info.js`.

## 3. Error handling

- Jobs move `queued → rendering → done|failed`; a failed job carries an
  `error` field. Audio success and cover success are separate outcomes: a
  missing image service yields `cover_status: "failed"` on a `done` song.
  Check them separately.
- The desk never silently starts open. When a password is configured via
  `RADIO_PASSWORD_FILE`, an unreadable or empty file is a hard startup
  failure (the app refuses to start), not a warning.
- The player JS (`player-info.js`) decorates playlist rows and bails
  silently on any fetch/parse failure: a broken `radio-info.json` must
  degrade the page to the plain player, never break it. Keep that
  fail-soft behavior.
- Backend clients send no API keys or auth headers — the endpoints are
  trusted by construction. Failures surface as job/cover errors, not auth
  errors.

## 4. Logging

- The app prints a startup banner with the configured backend URLs. Keep
  credentials out of those URLs and out of the banner.
- Never log the desk password. It lives in an env var or a `0600` file
  (`RADIO_PASSWORD_FILE`) and stays out of the checkout, command output, and
  handoff notes.
- Job state is the log of record: `DATA_DIR/jobs.json` (status, error,
  timestamps) and the desk's Queue view. Worker progress is visible there,
  not in a separate log stream.

## 5. Configuration — the single env-knob table

Every tunable knob, its default, and where it is read. **Adding a knob
without adding a row here is a review-blocking omission.** All knobs are
read by the app process from the environment that starts `webapp/server.py`
(base URLs without a trailing slash).

| Knob | Default | Read by / purpose |
| --- | --- | --- |
| `RADIO_HOST` | `127.0.0.1` | `server.py` — bind address; local-only by default |
| `PORT` | `8310` | `server.py` — web app port |
| `RADIO_PASSWORD_FILE` | unset | `server.py` — desk password from a `0600` file; unreadable/empty file stops startup |
| `RADIO_PASSWORD` | unset | `server.py` — desk password directly; takes precedence over the file |
| `RADIO_PUBLIC` | `1` | `server.py` — `1` serves `/radio/` without login; `0` applies the desk login to the player too |
| `DATA_DIR` | `webapp/data` | `server.py` — jobs, audio, covers, playlist order (`jobs.json`, `radio_playlist.json`) |
| `CATALOG_DIR` | repository root | `server.py` — parent of `fusion/` and `art/` |
| `ARCHIVE_DIR` | `~/.local/share/ai-radio/library` | `server.py` — backup copies of tracks, kept after job deletion |
| `RADIO_DIR` | `webapp/radio` | `server.py` + export — player files and exported tracks |
| `MUSIC_API` | unset | music worker — service accepting `POST /v1/tasks/run`, WAV in JSON |
| `IMAGE_API` | unset | cover pipeline — ComfyUI server for the cover workflow |
| `LLM_API` | unset | lyrics/titles — OpenAI-compatible `POST /v1/chat/completions` |
| `LLM_MODEL` | `qwen4-35b-a3b` | chat model id sent to `LLM_API` |

## 6. Mechanical contracts (C1-C6)

A read-only nightly agent can run these deterministically against the
deployed station (and the repo). Each names the check and the drift failure
mode.

- **C1 Service.** The app unit is active and the web port (default 8310) is
  listening. Failure mode: unit dead or port closed — the whole station and
  desk are down.
- **C2 Auth boundary.** An unauthenticated desk API request (e.g.
  `GET /api/catalog`) returns 401; `GET /radio/` returns 200 (the exported
  player is public by design, `RADIO_PUBLIC=1`). Failure mode: a 200 on an
  unauthenticated desk API call means the password gate is off — a HIGH
  finding. Conversely, a 401 on `/radio/` is only correct if the deployment
  deliberately set `RADIO_PUBLIC=0`.
- **C3 Playlist approval.** The deployed playlist equals the
  operator-approved list recorded in the private runbook (`DEPLOY.md`),
  exactly and in order: the ids in the deployed `data/radio_playlist.json`
  must equal the approved ids, and the exported `webapp/radio/playlist.js`
  must carry the same ordered list. This check is written generically on
  purpose — it compares the deployment against the runbook's list; track ids
  are never hardcoded in this file. Failure mode: any added, removed, or
  reordered track is unapproved change — a HIGH finding.
- **C4 Backend contracts.** Each configured backend answers on its contract
  route without rendering: music `POST /v1/tasks/run` (contract per
  BACKENDS.md), image = a ComfyUI server answering its API routes, chat
  `POST /v1/chat/completions` (and `GET /v1/models` for the model id).
  `backends/check.py` performs this without GPU time. Failure mode: a
  backend that is down or drifted breaks renders/covers/lyrics while the
  desk itself still answers.
- **C5 Player harness.** `node webapp/radio/test-player-info.js` from the
  repository root passes. It is the only test suite (see section 7).
  Failure mode: player decoration, escaping, or manage-mode regressions.
- **C6 State files parse and agree.** `DATA_DIR/jobs.json` parses as valid
  JSON and `DATA_DIR/radio_playlist.json` parses as the approved ordered id
  list; the two agree with the export (`playlist.js`) and with the track
  files actually present in the player's `tracks/`. Failure mode: a corrupt
  or half-written state file, or an export that no longer matches what the
  app recorded.

## 7. Test requirements

- The player harness is the only automated suite:
  `node webapp/radio/test-player-info.js` from the repo root. A fresh
  checkout runs it against a self-contained fixture and must pass with no
  setup; it also accepts a real player directory (non-empty `playlist.js` +
  `radio-info.json`) as `argv[2]`.
- The Python app has no pytest and no package manifest. Python changes are
  verified by running the app (`python3 webapp/server.py` in a fresh
  checkout, no pip install) and the manual check steps in AGENTS.md
  (catalog count, fusion draft, the contract checks in section 6).
- Backend contract changes must be pinned by `backends/check.py` (and, for
  render behavior, by an approved `backends/smoke.py` 15-second job — it
  costs GPU time, so ask first).
- Full harness green before commit. Zero failures, not "no new failures".

## 8. Deployment model

Production is a plain release tree — built from the repo by
`webapp/publish_repo.py`, containing no `.git` — on an app host behind a
reverse proxy; the desk and its API are password-gated, and the exported
player (`/radio/`) is public by default. Publishing to the public GitHub
remote goes through the release build plus its PR flow; agents never deploy
to the production host. Deployment specifics (host paths, the approved
playlist list, credentials handling) live in the gitignored private runbook
(`DEPLOY.md`), not in this file.
