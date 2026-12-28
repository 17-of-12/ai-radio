# Open work

## Player

- [ ] **Keep playback going through a reorder.** Today a reorder re-exports and reloads the
  player, which restarts the track from the top (after a confirm when playing). Changing
  the order in place would keep the music playing.

- [ ] **Coalesce keyboard reorders.** Each arrow-key move posts a new order, and the reload
  after the export drops focus from the grip. Batch a burst of keyboard moves into one
  request so repeated presses stay smooth.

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

## Release checks

- [ ] **Catch unintended player changes.** The repo and [17 of 12 Radio](https://17of12.tech/radio/)
  have separate copies of `player-info.js` and `player-info.css`. Check each copy against
  its expected checksum so intentional site changes stay intact. Run the
  [player tests](webapp/radio/test-player-info.js) when either file changes.

- [ ] **Test the desk side of the radio messages.** `onRadioFrameMessage` in
  [app.js](webapp/static/app.js) holds the permutation check for reorder requests but has
  no automated test (the server re-validates the same list).
