# TODO / future work

## Player

- **Click and drag to re-order in the player.** Drag a playlist row up or down to change its place in
  the radio playlist. Today the order is set with the ↑ ↓ buttons in the Library tab; the drag should
  call the same `POST /api/radio/order` and re-export. The player rows are built by the vendored
  bundle (minified, no source) — the drag handle has to live in `player-info.js` next to the ⓘ / ⬇ / ✕
  buttons, and only when the player is embedded in the desk.

## Small stuff

- The Queue tab only shows the 200 newest jobs; older history has no indicator that it exists.
- The radio playlist's `missing` ids (published ids whose job is gone) are returned by the API but
  not surfaced anywhere in the UI.
- `POST /api/radio/publish` is a toggle; an explicit add/remove parameter would make rapid clicks
  idempotent on the server too.
- Export-failure state is not exposed: `GET /api/radio/playlist` reports `exporting: false` whether
  the last export finished or died. A last-export error field would let the UI say so.
- `webapp/radio/test-player-info.js` is a copy that ships next to the player; the 17of12 public page
  keeps its own copy of `player-info.js`/`.css` — a checksum check would catch drift.
