# Changelog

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
