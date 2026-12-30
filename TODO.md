# Open work

Coding conventions and the review checklist live in [CODING_STANDARDS.md](CODING_STANDARDS.md).
Exposure/planning rules live in [AGENTS.md](AGENTS.md).

## Player

- [ ] **Coalesce keyboard reorders.** Each arrow-key move posts a new order, and the
  in-place playlist refresh re-renders the rows and drops focus from the grip. Batch a
  burst of keyboard moves into one request so repeated presses stay smooth.

- [ ] **Check the drag grip in WebKit.** `player-info.js` sets `draggable="true"` on a
  `<button>`; Safari has historically been unreliable about drag starts from buttons.
  Verify in Safari, or move the grip to a `span` with `role="button"`.

## Playlist and export

- [ ] **Make publish requests safe to retry.** `POST /api/radio/publish` toggles membership.
  If the response gets lost, a retry undoes the change. Support explicit add and remove
  operations so repeating either request leaves the same playlist.

- [ ] **Show export failures in Library.** `GET /api/radio/playlist` reports `exporting: false`
  after both success and failure. Return the last error, display it and clear it on success.

- [ ] **Distinguish missing jobs from older tracks.** Library labels any unresolved row
  “job missing.” Use the playlist API's `missing` IDs to confirm which jobs are gone.
  For older tracks outside the loaded lists, try `GET /api/jobs/{id}`.

## Queue

- [ ] **Flag hidden history.** `GET /api/jobs` returns the newest 200 jobs. Tell the client
  when older jobs exist. With exactly 200 jobs there should be no notice. With 201, show one.

## Roster

- [ ] **Fix two imported captions.** The full roster (251 artists) was assembled by adding
  eight `web-added` bands from the old install to the curated 243. Two of those carry
  bad style/caption text from the old auto-generation: **Jonathan Coulton** reads
  "Christian worship folk-rock" and **OK Go** reads "Lo-fi indie pop electronic". Their
  links/about were re-fetched and are correct (Wikipedia/mbid checked); regenerate just
  those two style/caption pairs with correct genres (the caption prompt used by
  `add_artist.py`) or edit the two records by hand keeping the `style: ...` caption shape.
  Spot-check the other six imported records (Dr. Dre, Nick Cave, Bad Religion, Metallica,
  Megadeth, Guns N' Roses) — their text looks right but was never re-reviewed.

## Server / LLM compatibility

- [ ] **Retry without `chat_template_kwargs` on HTTP 400.** Every chat request sends
  `chat_template_kwargs: {"enable_thinking": false}` (required by the reference
  Radiance/Qwen4 endpoint). A strict OpenAI-compatible server may reject the unknown
  field with 400; retry once without it on 400.

## Release checks

- [ ] **Catch unintended player changes.** The repo and [17 of 12 Radio](https://17of12.tech/radio/)
  have separate copies of `player-info.js` and `player-info.css`. Check each copy against
  its expected checksum so intentional site changes stay intact. Run the
  [player tests](webapp/radio/test-player-info.js) when either file changes.

- [ ] **Test the desk side of the radio messages.** `window.AIRadio.handle`
  (`handleRadioMessage`) in [app.js](webapp/static/app.js) holds the permutation check for
  reorder requests but has no automated test (the server re-validates the same list).

## Housekeeping notes for daily agents

Standing facts so nobody "fixes" them by mistake. Specialist work is done in this tree and
ships through the release pipeline below; janitorial passes should keep these invariants.

- **Host catalog vs release catalog.** The live host runs the full roster (251 curated +
  imported, plus live desk-added artists such as Ummet Ozcan — 252 as of 2026-12-30);
  `build_release.py` ships only the **22-artist** steampunk/nerdcore/hip-hop family subset
  to GitHub. Routine deploys ship code only — **never rsync dev `fusion/` over the host**
  without merging host-added artists first (one deploy wiped a desk-added artist; see
  DEPLOY.md). Both catalogs are correct — never sync one over the other.
- **Dev git history vs GitHub `main`.** GitHub `main` is rebuilt from `release/ai-radio`
  snapshots: `python3 webapp/publish_repo.py --out release/ai-radio` → branch → PR →
  merge. Local dev-tree commits (e.g. the catalog import) are deliberately not on `main`;
  do not push dev history or force-push `main`.
- **Deploy pitfall (rsync).** Syncing the release tree onto the host must exclude the
  runtime export inside `webapp/radio/` — `tracks/`, `covers/`, `assets/covers/`,
  `playlist.js`, `radio-info.json` — or the live station is wiped, AND must exclude
  `fusion/` (the release tree ships the 22-artist public subset; a 2026-12-30 rsync
  without `--exclude 'fusion/'` replaced the host's live roster and desk-added artists
  had to be recovered — see DEPLOY.md). Restore the export with `export_radio.py`; the
  exact command is in the private `DEPLOY.md`.
- **Private files in the dev tree.** `DEPLOY.md` and `DEPLOY-HOSTS.md` (ignored via
  `.git/info/exclude` locally) carry hostnames/paths and must never be committed or
  shipped. `fusion/artist_meta.csv` is an untracked regenerated mirror — decide whether to
  track it or add it to `.gitignore`.
- **Security contract (see AGENTS.md "exposure rules").** `/radio/` and its files are
  public; every `/api/*` GET except `/api/me` and every POST except `/api/login` return
  401 without the session cookie (including all inference routes); every response carries
  `X-Robots-Tag: noindex, nofollow`; `/robots.txt` returns `Disallow: /`. New routes must
  follow the same split: bytes free, GPU time and state mutation behind the password.
- **Inline player invariants.** The desk embeds the player in `#radio-root` (no iframe);
  the live update path is `FUSION_PLAYER.setPlaylist(freshEntries)` from `app.js`.
  `static/radio-inline.css` is generated by `python3 webapp/scope_player_css.py` — rerun it
  after player CSS edits, never hand-edit it. `webapp/radio/assets/radio.js` carries one
  marked integration patch (`window.FUSION_PLAYER`, `window.RADIO_INLINE`/`RADIO_BASE`) —
  keep standalone `/radio/` working with those globals unset. Exported filenames are
  stable (`<job_id> - <slug>.mp3`); reorder/insert must never rename track files.
- **Test commands:** `node webapp/radio/test-player-info.js` (145 checks),
  `python3 webapp/tests/run_all.py` (desk contract suite + player harness),
  `python3 -m py_compile webapp/*.py backends/*.py backends/stubs/*.py`,
  `python3 backends/check.py` against the stubs (`python3 backends/stubs/serve.py`).
- **Cosmetic:** `/radio/radio-info.json` 404s on a fresh instance until the first export;
  the player ignores it.
