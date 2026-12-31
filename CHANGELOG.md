# Changelog

## 0.1.5 — 2026-12-31

### Added

- **API bearer-token authentication**: agents and scripts can authenticate with
  `Authorization: Bearer <token>` using `RADIO_API_TOKEN` (single token) or
  `RADIO_API_TOKENS_FILE` (labeled `label:token` lines, mode 0600). Tokens are full-access
  desk credentials, loaded once at startup, stored only as SHA-256 digests in memory and
  compared in constant time; malformed or invalid bearer headers return 401 and never fall
  back to a session cookie. Misconfigured, empty, short or duplicate token sources stop
  startup. See [API.md](API.md) and [SECURITY.md](SECURITY.md).
- **API reference (`API.md`)**: complete authenticated API documentation — auth recipes,
  HTTP conventions, quick-start agent flow, every `/api/*` endpoint with request/response
  shapes and validation ranges, job lifecycle, retry caveats, and relevant env settings.
  Linked from `README.md` and `AGENTS.md`, and included in release trees.

## 0.1.4 — 2026-12-31

### Fixed

- **Mobile desk Radio playlist rows**: at narrow widths the desk's manage controls
  (remove, move up/down) squeezed the track button so titles collapsed and the active
  row's duration overlapped the info button. The track now claims the full row width and
  the manage controls wrap to a second, right-aligned line, keeping title, artist and
  duration readable on phones.

## 0.1.3 — 2026-12-31

### Added

- **Music backend wedge detector and recovery**: the desk recognizes the music backend's
  HTTP 503 `server_busy` responses for the audio.cpp single-slot lock, distinguishes the
  "previous request has likely wedged" and lock-timeout templates, and optionally restarts
  a dedicated backend via `MUSIC_RECOVERY_CMD` with a cooldown, health wait and one retry.
  Recovery is triggered only by a parsed 503 response, never by render age, so legitimate
  long renders are never interrupted. `MUSIC_BUSY_TIMEOUT_MS` shortens the desk's lock wait.
  New integration suite `test_music_recovery.py` plus classifier/guard unit tests.

### Added

- **Player loading indicator**: while a track is loading on a slow connection the player
  now shows a spinner and `Loading…` (or `Buffering…` when playback has already started)
  next to the now-playing copy; it appears on play/waiting/stalled events and clears on
  playing/canplay/pause/error. Works in standalone `/radio/`, the inline desk player,
  embeds and the public `17of12.tech/radio` copy.

### Changed

- **Desk JavaScript split into modules** (maintainability, no behavior change):
  `webapp/static/app.js` is now a 226-line orchestrator, with classic scripts
  `desk-core.js`, `desk-catalog.js`, `desk-roster.js`, `desk-fusion.js`, `desk-queue.js`,
  `desk-jobs.js`, and `desk-radio.js` loaded in dependency order. Long functions in
  `app.js` and `player-info.js` were split into helpers; a new `test_desk_scripts.js`
  suite verifies script load order, compilation and function-name uniqueness.

## 0.1.2 — 2026-12-31

### Added

- **Queue split**: the Queue tab is now the operational lane by default —
  **Active** (queued/rendering jobs, oldest first with queued pinned), **Recent failures**
  (capped at 10) and **Recently finished** (last 5, with Library/Covers shortcuts) — plus a
  search box and an **All history** view that lazily pages `/api/jobs` beyond the newest 200.
  Finished music remains in Library; cover/mashup history remains in Covers. Job cards gain
  `data-id`, the lightbox gains a job-details button, and `GET /api/jobs` accepts validated
  `limit`/`offset` paging with active jobs always pinned into the first window.
- **Delete queued renders**: queued music/cover jobs can be deleted from the Queue card
  or the job modal before they start (`POST /api/jobs/delete` removes them from the worker
  queue; a render already in progress still returns 400). The Fusion result card clears and
  the Render button re-enables when that queued job was tracked there.
- **Queue view logic module**: `webapp/static/queue-view.js` (`AIQueueView`) holds the pure
  ops/search/merge rules, with a dependency-free Node suite wired into `run_all.py`.

### Fixed

- The Fusion **Render** button stays disabled (greyed) while a render is submitting,
  queued or rendering, with an explanatory title/`aria-busy`; it re-enables when that job
  finishes, fails or is deleted from the Queue, preventing accidental double-queues;
  an identical active draft also keeps the button locked across reloads.

## 0.1.1 — 2026-12-30

### Added

- **Shareable track links**: the track info dialog (desk inline player and public `/radio/`
  copy) now has a **Copy link** action. The URL is built from the current page origin and
  player path (desk inline uses its public `/radio/` base), carries the stable `job_id` as
  `?track=<job_id>`, and copies to the clipboard with a visible selectable-URL fallback.
  Opening a `?track=` link selects the matching playlist entry and attempts playback;
  if browser autoplay policy blocks audio, the selected track stays ready and the player
  shows its visible "Press Play to enable audio" prompt. Unknown/deleted ids show an
  unavailable message; `?local`, embedded iframe and desk-inline modes are preserved.

### Fixed

- Move up/down and drag-grip clicks are explicitly isolated from row activation handling
  (`stopPropagation` hardening).

## 0.1.0 — 2026-12-30

First tagged public snapshot.

### Highlights

- **Fusion workbench**: pick two artists (Compatible / Contrast pairings, curated starters,
  artist search, or free-form names), choose the lead, draft/edit the caption and lyrics,
  queue a render, and get the result card and cover in place. The desk layout supports desktop
  and narrow/touch screens.
- **Radio player and Library**: one shared player module powers the desk Radio tab and the
  public `/radio/` copy; per-track influences/lyrics dialog, download buttons, keyboard and
  touch reordering, queue summary, playback-position memory, and an installable manifest-only
  PWA. The Library tab adds finished tracks to the player with explicit idempotent publish calls.
- **Render pipeline**: ACE Music V1 Flash music backend, ComfyUI FLUX.3 Klein covers, optional
  OpenAI-compatible LLM for captions/lyrics/titles/cover prompts, optional artist lookup
  (MusicBrainz/Cover Art Archive/iTunes) and a three-backend stub server for offline testing.
- **Roster/artist metadata**: case-insensitive attribution, merged artist sidecar (links,
  writeups, members), and the Add-a-band wizard with background progress, retry and duplicate
  handling.
- **Hardening**: Host allowlist and DNS-rebinding guard (`RADIO_ALLOWED_HOSTS`), login
  throttle keyed on the rightmost untrusted forwarded hop with explicit
  `RADIO_TRUSTED_PROXIES` opt-in and atomic attempts, PBKDF2-bound server-side sessions
  (7-day TTL, cap, serialized saves, logout, password-change invalidation), CSP with no
  inline scripts or handlers, same-origin Origin/Referer checks and JSON Content-Type/object
  enforcement on POST, typed/validated request fields, ambiguous-framing rejection with
  unread-body connection close, bounded concurrency with read deadlines, atomic queue caps
  and cover gates, HTTPS redirect/domain allowlists for metadata fetches, data and library
  archive directories 0700 with 0600 state/meta files, and no-store API responses. The public
  `/radio/` player remains embeddable by iframes (listen-only, no desk controls) while the
  desk stays same-origin framed; exported cover URLs are cache-busted on re-roll, deleting a
  published cover re-exports, and player fetch error bodies are consumed so fresh installs
  settle network requests cleanly.

### Compatibility and limits

- Python 3.9+ standard library only for the app; Node is only needed for the player test harness.
- Single shared password (`RADIO_PASSWORD` or `RADIO_PASSWORD_FILE`); no multi-user accounts.
- `ffmpeg` is required for MP3 export; music/image/LLM backends are optional and configured
  through environment variables (see README and BACKENDS.md).
- The PWA is manifest-only by design (no service worker/offline cache).
- Release snapshots are rebuilt as a fresh single commit; keep `DATA_DIR`, `CATALOG_DIR`,
  `ARCHIVE_DIR` and the exported `RADIO_DIR` outside the checkout or backed up (README Upgrading).
