# Open work

Coding conventions and the review checklist live in [CODING_STANDARDS.md](CODING_STANDARDS.md).
Exposure/planning rules live in [AGENTS.md](AGENTS.md).

## Player

- [x] **Coalesce keyboard reorders.** Arrow-key moves currently post a reorder on every
  keypress. Batch a burst into one request (debounce ~250 ms, flush on blur/dragstart)
  without losing grip focus.

- [x] **Make the drag grip WebKit-safe.** Move the drag handle from `<button draggable>`
  to a `<span role="button" tabindex="0" draggable="true">` so Safari can start drags
  reliably while keyboard focus/activation keeps working.

- [x] **Remember radio volume/mute and last track/position.** Use a separate localStorage
  key from `radio_playback` (which is for Fusion previews). Restore paused — never
  autoplay — and handle missing/changed playlist entries gracefully.

- [x] **Expanded lyrics editor.** Add an expand toggle for the Fusion lyrics textarea
  (large overlay/dialog, same value, Escape/close returns focus). Keep the inline editor
  and the counts/status synced.

- [x] **Touch reorder fallback.** HTML5 drag-and-drop does not work on iOS/touch. Add
  accessible Move up / Move down controls (shown on coarse pointers/narrow screens) that
  call the same reorder path as the keyboard grip.

## Playlist, Queue and export

- [x] **Make publish requests safe to retry.** `POST /api/radio/publish` should accept an
  explicit `action: "add" | "remove"` (keep the legacy toggle when omitted), so repeating
  a request cannot undo it. Update the desk to send explicit actions and add tests.

- [x] **Show hidden job history.** `/api/jobs` returns the newest 200. Add an explicit
  meta response (`?meta=1` returning `{jobs, total, hidden}` or a sibling endpoint) and
  show a "showing newest 200 of N" notice only when jobs exceed 200 — exactly 200 shows
  nothing.

- [x] **Distinguish missing jobs from older tracks.** Use `/api/radio/playlist`'s
  `missing` IDs to label truly deleted jobs; for an unresolved row not in `missing`,
  fetch `GET /api/jobs/{id}` once before giving up and label it unavailable rather than
  "job missing" if that lookup fails only because it is outside the 200 window.

- [x] **Align caption privacy comments with behavior.** `radio-info.json` intentionally
  publishes `caption` and `lyrics` (README says so), but `export_radio.py` and a
  `server.py` comment list caption/lyrics as private. Fix the comments/docstrings and pin
  the intended public field set in `test_desk.py`.

## Roster and LLM compatibility

- [x] **Fix two imported captions.** Jonathan Coulton ("Christian worship folk-rock") and
  OK Go ("Lo-fi indie pop electronic") still carry bad old auto-generated style/caption
  text. Regenerate/rewrite those two records in the dev and live catalogs (back up live
  first) and spot-check the other six imported bands (Dr. Dre, Nick Cave, Bad Religion,
  Metallica, Megadeth, Guns N' Roses). **Dev catalog updated + six others spot-checked;
  live catalog patch is applied during the release entry below.**

- [x] **Retry LLM chat requests without `chat_template_kwargs` on HTTP 400.** Apply the
  one-time retry to every chat caller (`add_artist.py`, `server.py`, `write_about.py`) so
  strict OpenAI-compatible servers work; add a test with a stub that returns 400 when the
  field is present.

## Security hardening from the adversarial review

- [x] **Proxy-aware, thread-safe login throttle.** Key failures by trusted forwarded
  client IP when the peer is a configured trusted proxy (`RADIO_TRUSTED_PROXIES`, default
  loopback), guard `LOGIN_FAILS` with a lock, and test that a shared proxy IP no longer
  lets one client lock out everyone.

- [x] **Invalidate sessions on password change.** Store a password fingerprint with the
  session store; drop all tokens when the configured password changes; keep the logout
  endpoint/TTL/0600 file permissions and add a test.

- [x] **Security headers and CSP.** Remove inline `<script>` blocks and inline `onerror=`
  handlers (move bootstrap scripts to files, use delegated listeners), then send
  `Content-Security-Policy` (script-src 'self', no inline handlers), `X-Content-Type-Options:
  nosniff`, `Referrer-Policy`, `frame-ancestors 'self'`, and hide the Python version in
  `Server`. Add header/HTML contract tests.

- [x] **Request timeouts, bounded concurrency and queue bounds.** Set a socket timeout on
  the handler, cap concurrent request threads (503 when saturated), and reject
  `/api/jobs/music` / `/api/jobs/cover` beyond a sane pending-queue limit with a clear 429.
  Add tests for the queue bound and timeout attribute.

- [x] **Minor review leftovers.** Case-insensitive `/api/artist/<name>`; containment check
  for `radio_info.py`'s `probe_tags`; `fsync` in `jobs_save`; sanitize the
  `/api/covers` Content-Disposition filename; stop serving `test-player-info.js` under
  `/radio/`; add `DEPLOY*.md` to a tracked `.gitignore` rule and tighten local runbook
  permissions (rotate the live password outside code — owner action).

## Release, contracts and verification

- [x] **Contract test for the duplicated player markup.** Assert the standalone
  `webapp/radio/index.html` and inline `webapp/static/index.html` copies share the same
  player element IDs/controls (the CSS copy is already guarded by
  `scope_player_css.py --check`).

- [x] **Player copy checksum check.** Compare any deployed static 17of12.tech/radio copy
  of `player-info.js` / `player-info.css` against the repo copy and record the expected
  checksums or sync intentionally; keep `test-player-info.js` in the loop when either
  changes.

- [x] **Test the desk side of radio messages.** Extract the reorder-permutation validation
  into a small testable JS helper loaded by the desk, and add Node tests proving forged,
  duplicate, wrong-length and valid permutations are handled.

- [x] **Second-pass review and release.** Re-run master-architect + reviewer + adversarial
  security peers over the final change set, fix findings, publish the release PR to GitHub,
  deploy code-only to the live host (excluding `fusion/` and live player exports), finish the one
  remaining missing-artist backfill, re-roll the Swing Republic × Alice Francis cover, and
  verify live (PWA/manifest, influences link, queue cards, re-roll, setup wording, Macklemore
  attribution).
  Review fixes landed: rightmost-untrusted XFF throttle, atomic login attempts, PBKDF2
  session verifier + legacy files dropped, mashup-cover queue gate/409, header/body read
  deadlines, thread-spawn slot release, input validation 400s, non-loopback bind gate,
  `/api/jobs/cover` route-order fix, playback-memory harness tests + mute order fix,
  reorder refresh/toast, missing-job retry/filter, player-copy relative path, TODO scrub.
  Live verification after PRs #19/#20 and code-only deploy: setup backfill finished the last
  artist (256/256/256, card hidden); 32-track player shows zero clipped titles and the
  influences dialog; PWA manifest installability has no errors and no service worker; queue
  cards have no embedded audio and carry caption + re-roll controls; Macklemore job details
  show canonical attribution; Secure cookie confirmed through the trusted proxy; API JSON
  sends no-store. The Swing Republic × Alice Francis job (`20261229-212721-88c46c`) was
  already gone from the live job store before the re-roll step (archive library retains its
  wav/mp3/png/meta), so re-roll was verified via UI/API in the sandbox and the button is live
  on all 62 finished cards.
- [x] **Post-release hardening pass (PR #22/#23).** Added same-origin Origin/Referer
  enforcement and JSON `Content-Type`/object requirements on POST, typed/length-bounded
  request fields with 400s instead of dropped connections, session cap/prune (64 tokens,
  7-day TTL), no-store + Retry-After on auth responses, Permissions-Policy /
  X-Permitted-Cross-Domain-Policies / CORP / HSTS headers, restored cross-origin iframe
  embedding of the public `/radio/` player (`frame-ancestors *`, no XFO) while the desk
  stays `SAMEORIGIN` + `frame-ancestors 'self'`, HTTPS redirect allowlist and MusicBrainz
  link host allowlists in `add_artist.py`, and `DATA_DIR` 0700 with 0600 jobs/playlist files.
  Live audit confirmed desk vs public headers, login no-store/Secure cookie, 403 cross-origin,
  415 text/plain, 400 non-object/invalid fields, embedded public player loading 32 rows with
  header hidden, 32 unclipped desk titles, 62 Queue cards, PWA installability errors [], and
  no console errors.
- [x] **0.1.0 embed fix.** `embed.js` must not set `RADIO_DESK` when framed: external
  iframe embeds of `/radio/` are listen-only, while desk manage mode is inline
  (`RADIO_INLINE`). The harness now executes `embed.js` and checks a plain framed embed has
  info/download buttons but no desk-add, drag/remove controls or "Open in fusion desk"
  link; the contract suite asserts `embed.js` never assigns `window.RADIO_DESK`.

## Housekeeping notes for daily agents

Standing facts so nobody "fixes" them by mistake. Specialist work is done in this tree and
ships through the release pipeline below; janitorial passes should keep these invariants.

- **Host catalog vs release catalog.** The live host runs the full roster (~256 artists as
  of 2026-12-30, including desk-added Macklemore/Ummet Ozcan/Eminem); the release tree
  ships only the small example subset to GitHub. Routine deploys ship code only — **never
  rsync dev `fusion/` or `art/` over the host** without merging host-added artists first.
  Both catalogs are correct — never sync one over the other.
- **Dev git history vs GitHub `main`.** GitHub `main` is rebuilt from
  `release/ai-radio` snapshots: `python3 webapp/publish_repo.py --out release/ai-radio` →
  branch → PR → merge. Local dev-tree commits are deliberately not on `main`; do not push
  dev history or force-push `main`. The release tree does **not** preserve git history
  across publishes — README documents the upgrade/data-preservation rules.
- **Deploy pitfall (rsync).** Syncing the release tree onto the host must exclude the
  runtime export inside `webapp/radio/` — `tracks/`, `covers/`, `assets/covers/`,
  `playlist.js`, `radio-info.json` — or the live station is wiped, AND must exclude
  `fusion/` (the release tree ships the example subset; a 2026-12-30 rsync without
  `--exclude 'fusion/'` replaced the host's live roster and desk-added artists had to be
  recovered — see DEPLOY.md). Restore the export with `export_radio.py`; the exact command
  is in the private `DEPLOY.md`.
- **Private files in the dev tree.** `DEPLOY.md` and `DEPLOY-HOSTS.md` carry
  hostnames/paths/credentials and must never be committed or shipped. `fusion/artist_meta.csv`
  is an untracked regenerated mirror.
- **Security contract (see AGENTS.md "exposure rules").** `/radio/` and its files are
  public; every `/api/*` GET except `/api/me` and every POST except `/api/login` require a
  session cookie (including all inference routes); every response carries
  `X-Robots-Tag: noindex, nofollow`; `/robots.txt` returns `Disallow: /`. New routes must
  follow the same split: bytes free, GPU time and state mutation behind the password.
- **Inline player invariants.** The desk embeds the player in `#radio-root` (no iframe);
  the live update path is `FUSION_PLAYER.setPlaylist(freshEntries)` from `app.js`.
  `static/radio-inline.css` is generated by `python3 webapp/scope_player_css.py` — rerun it
  after player CSS edits, never hand-edit it. `webapp/radio/assets/radio.js` carries one
  marked integration patch (`window.FUSION_PLAYER`, `window.RADIO_INLINE`/`RADIO_BASE`) —
  keep standalone `/radio/` working with those globals unset. Exported filenames are
  stable (`<job_id> - <slug>.mp3`); reorder/insert must never rename track files.
- **PWA is manifest-only by design.** `manifest.webmanifest` + icons, no service worker,
  no Cache API, no offline cache — do not add versioned caching. Installability needs
  HTTPS; `RADIO_PUBLIC=0` has no in-app login for an installed instance (documented).
- **Test commands:** `node webapp/radio/test-player-info.js` (178 checks),
  `python3 webapp/tests/run_all.py` (contract suite + unit + cover-isolation +
  player harness + radio-validate), `python3 -m py_compile webapp/*.py backends/*.py backends/stubs/*.py`,
  `python3 backends/check.py` against the stubs (`python3 backends/stubs/serve.py`).
- **Cosmetic:** `/radio/radio-info.json` 404s on a fresh instance until the first export;
  the player ignores it.
