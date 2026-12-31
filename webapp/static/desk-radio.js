// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Desk radio: the Library tab, the published-player (radio) controls and the
inline-player message handling. Public API: parsePlaylistJs,
fetchRadioEntries, syncRadioPlayer, handleRadioMessage (window.AIRadio),
loadRadio, loadLibrary, renderLibrary, trackMetaText, thumbHtml,
lookupMissingJob, renderPlayerRows, trackRowHtml, trackMatches,
renderTrackRows, onTrackListClick, setPublished, openLibraryPicker,
closeLibraryPicker, renderPickerRows, applyRadioUpdate, bindLibraryControls,
bindRadioList (module-private: libSig). */
'use strict';

/* --------------------------------------------------------------- library */
// Library navigator: finished music jobs -> the published player playlist
// (DATA/radio_playlist.json via /api/radio/*). The player itself is the
// vendored app copy served at /radio/, embedded inline in the Radio tab.

let libSig = '';

/* playlist.js is `window.FUSION_PLAYLIST = [...];` — parse the JSON body.
   Find the assignment with a regex: header comments may contain '=' before it. */
function parsePlaylistJs(text) {
  const m = /window\.FUSION_PLAYLIST\s*=\s*([\s\S]*?);?\s*$/.exec(text);
  if (!m) return [];
  return JSON.parse(m[1]);
}

async function fetchRadioEntries() {
  const r = await fetch('/radio/playlist.js?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) { discardResponse(r); throw new Error('playlist.js: HTTP ' + r.status); }
  return parsePlaylistJs(await r.text());
}

/* Apply an already-exported station to the live inline player without reloading. */
async function syncRadioPlayer() {
  if (state.radioApplying) return;
  state.radioApplying = true;
  try {
    let d = null;
    for (let i = 0; i < 120; i++) {
      try { d = await api('/api/radio/playlist'); } catch { d = null; }
      if (d && !d.exporting) break;
      d = null;
      await new Promise(r => setTimeout(r, 500));
    }
    if (!d) { toast('player export is still running'); return; }
    if (d.error) {
      // Surface once and stop the poll loop: otherwise every poll re-toasts
      // the same persistent export error for as long as the Radio tab is open.
      state.radioError = d.error;
      state.radioDirty = false;
      renderLibrary();
      toast('player export failed: ' + d.error);
      return;
    }
    state.radioError = null;
    let entries;
    try { entries = await fetchRadioEntries(); } catch { toast('player playlist could not be read'); state.radioDirty = false; return; }
    if (!(window.FUSION_PLAYER && window.FUSION_PLAYER.setPlaylist)) { toast('player is not ready'); state.radioDirty = false; return; }
    try { window.FUSION_PLAYER.setPlaylist(entries); } catch { toast('player playlist could not be applied'); state.radioDirty = false; return; }
    state.radioDirty = false;
    renderLibrary();
  } finally {
    state.radioApplying = false;
  }
}

/* The inline player's messages (player-info.js): open a job in the modal, open
   the add-from-library picker, remove a track from the player, or accept a new
   player order. The desk validates a reorder as a permutation of what it
   already published — a forged or stale message can never add, drop or invent
   a track. */
async function handleRadioMessage(d) {
  if (d.type === 'airadio:openJob' && d.id) openJobById(d.id);
  else if (d.type === 'airadio:browseLibrary') openLibraryPicker();
  else if (d.type === 'airadio:removeTrack' && typeof d.id === 'string') {
    if (!state.radio.ids.length) await loadRadio();
    if (!state.radio.ids.includes(d.id)) return;
    setPublished(d.id, false)
      .then(() => { toast('removed from the player'); applyRadioUpdate(); })
      .catch(err => toast('player update failed: ' + err.message));
  } else if (d.type === 'airadio:reorderTracks') {
    if (!Array.isArray(d.ids)) return;
    await loadRadio();   // refresh: never validate against a stale published list
    const cur = state.radio.ids;
    // the player may only re-order what the desk already published — no adding,
    // no dropping, no inventing ids (validator is unit-tested in Node)
    const validate = (window.AIRadioValidate && window.AIRadioValidate.validReorder)
      || ((ids, curIds) => {
        const next = ids.map(String);
        if (next.length !== curIds.length) return null;
        if ([...next].sort().join('\u0001') !== [...curIds].sort().join('\u0001')) return null;
        return next.every((id, i) => id === curIds[i]) ? null : next;
      });
    const ids = validate(d.ids, cur);
    if (!ids) {
      toast('player order rejected — playlist was refreshed');
      return;
    }
    try {
      await api('/api/radio/order', { method: 'POST', body: JSON.stringify({ ids }) });
      await loadRadio();
      toast('player order updated');
      state.radioDirty = true;
      await applyRadioUpdate();
    } catch (err) { toast('player update failed: ' + err.message); }
  }
}

window.AIRadio = { handle: handleRadioMessage };

async function loadRadio() {
  try {
    const d = await api('/api/radio/playlist');
    state.radio = { ids: d.ids || [], missing: d.missing || [], exporting: !!d.exporting, error: d.error || null };
    Object.keys(state.jobLookups).forEach(id => { if (state.jobLookups[id] === 'error') delete state.jobLookups[id]; });
  } catch { return; }
  renderLibrary();
}

/* The finished-music library: its own endpoint, not the 200-newest /api/jobs
   window, so published ids older than that window still render. */
async function loadLibrary() {
  state.library = (await api('/api/library')).tracks || [];
  renderLibrary();
  if (state.pickerOpen) renderPickerRows();
}

function renderLibrary() {
  const sig = [
    state.radio.ids.join(','),
    state.radio.exporting ? '1' : '0',
    state.library.map(j => j.id + ':' + (j.cover_url || '')).join('|'),
    ($('#lib-search') || {}).value || '',
    state.libFilter,
  ].join('\u0001');
  if (sig === libSig) return; // the 2.5 s poll must not rebuild the DOM for no reason
  libSig = sig;
  renderPlayerRows();
  renderTrackRows();
}

/* Shared meta line for a track row: pair · lead · duration (never a leading dot). */
function trackMetaText(j) {
  const parts = [];
  if (j.a && j.b) parts.push(`${j.a} × ${j.b}`);
  else if (j.a || j.b) parts.push(j.a || j.b);
  if (j.lead) parts.push(`Lead ${String(j.lead).toUpperCase()}`);
  if (j.duration_sec) parts.push(fmtElapsed(j.duration_sec));
  return parts.join(' · ');
}

/* Thumbnail with a monogram underneath: a broken/missing cover falls back to
   the initials tile instead of an empty black square (img.thumb-img hides on
   error via the capture listener in bindUI). */
function thumbHtml(j) {
  const mono = esc(initials(j.a || j.b || jobTitle(j)));
  const img = j.cover_url
    ? `<img class="lib-thumb thumb-img" src="${esc(j.cover_url)}" loading="lazy" alt="">`
    : '';
  return `<span class="lib-thumb-wrap"><span class="lib-thumb fx-mono">${mono}</span>${img}</span>`;
}

async function lookupMissingJob(id) {
  if (!id || (state.jobLookups[id] && state.jobLookups[id] !== 'error')) return;
  state.jobLookups[id] = 'loading';
  try {
    const job = await api('/api/jobs/' + encodeURIComponent(id));
    if (job && job.id) {
      state.jobLookups[id] = 'found';
      if (job.kind === 'music' && job.status === 'done' &&
          !state.library.some(j => j.id === id)) state.library.push(job);
    } else {
      state.jobLookups[id] = 'missing';
    }
  } catch (e) {
    state.jobLookups[id] = (e && e.status === 404) ? 'missing' : 'error';
  }
  renderPlayerRows();
  renderTrackRows();
}

function renderPlayerRows() {
  const box = $('#lp-rows');
  if (!box) return;
  // ids come from the published playlist; job data from the library (which
  // holds the full history), falling back to the recent jobs poll. Published
  // ids whose job is gone (deleted) keep a placeholder row, not a vanishing one.
  const byId = new Map(state.library.map(j => [j.id, j]));
  const missingSet = new Set(state.radio.missing || []);
  const resolved = state.radio.ids.map(id => byId.get(id) || state.jobs.find(j => j.id === id) || null);
  $('#lp-count').textContent = state.radio.ids.length;
  $('#lp-count').classList.toggle('hidden', !state.radio.ids.length);
  $('#lp-empty').classList.toggle('hidden', !!state.radio.ids.length);
  $('#lp-exporting').classList.toggle('hidden', !state.radio.exporting);
  const lerr = $('#lp-export-error');
  if (lerr) {
    const msg = state.radioError || state.radio.error || '';
    lerr.textContent = msg ? 'export failed: ' + msg : '';
    lerr.classList.toggle('hidden', !msg);
  }
  box.innerHTML = resolved.map((j, i) => {
    const id = state.radio.ids[i];
    if (!j) {
      let why = 'loading…';
      if (missingSet.has(id)) why = 'job deleted';
      else if (state.jobLookups[id] === 'missing') why = 'job not found';
      else if (state.jobLookups[id] === 'error') why = 'lookup failed';
      else lookupMissingJob(id);
      return `
    <div class="lp-row missing" data-id="${esc(id)}">
      <span class="lp-order">${i + 1}</span>
      <span class="lib-thumb-wrap"><span class="lib-thumb fx-mono">?</span></span>
      <div class="lrow-copy">
        <div class="lrow-title muted">track unavailable — ${esc(why)}</div>
        <div class="lrow-artist muted">${esc(id)}</div>
      </div>
      <span class="lrow-actions">
        <button type="button" class="lib-icon-btn lp-remove danger-text" data-id="${esc(id)}" aria-label="Remove from the player" title="Remove from the player">Remove</button>
      </span>
    </div>`;
    }
    return `
    <div class="lp-row" data-id="${j.id}">
      <span class="lp-order">${i + 1}</span>
      ${thumbHtml(j)}
      <div class="lrow-copy">
        <div class="lrow-title">${esc(jobTitle(j))}</div>
        <div class="lrow-artist muted">${esc(trackMetaText(j))}</div>
      </div>
      <span class="lrow-actions">
        <button type="button" class="lib-icon-btn lp-up" data-id="${j.id}" ${i === 0 ? 'disabled' : ''} aria-label="Move up" title="Move up">↑</button>
        <button type="button" class="lib-icon-btn lp-down" data-id="${j.id}" ${i === resolved.length - 1 ? 'disabled' : ''} aria-label="Move down" title="Move down">↓</button>
        <button type="button" class="lib-icon-btn lp-remove danger-text" data-id="${j.id}" aria-label="Remove from the player" title="Remove from the player">Remove</button>
      </span>
    </div>`;
  }).join('');
}

/* One library/picker row — shared by the Library tab and the add-picker.
   picker=true hides the details (i) button: the modal already owns its space. */
function trackRowHtml(j, pubSet, picker = false) {
  const pub = pubSet.has(j.id);
  return `
    <div class="lib-row ${pub ? 'published' : ''}" data-id="${j.id}">
      ${thumbHtml(j)}
      <div class="lrow-copy">
        <div class="lrow-title">${esc(jobTitle(j))}</div>
        <div class="lrow-artist muted">${esc(trackMetaText(j))}</div>
      </div>
      <span class="lrow-actions">
        ${picker ? '' : `<button type="button" class="lib-icon-btn lib-info" data-id="${esc(j.id)}" aria-label="Track details" title="Track details">i</button>`}
        <button type="button" class="lib-toggle ${pub ? 'in lib-unpublish' : 'add lib-publish'}" data-id="${esc(j.id)}" title="${pub ? 'remove from the radio player' : 'add to the radio player'}">${pub ? '✓ In player' : 'Add to player'}</button>
      </span>
    </div>`;
}

function trackMatches(j, q) {
  q = q.trim().toLowerCase();
  if (!q) return true;
  return [jobTitle(j), j.label || '', j.a || '', j.b || '', j.title || '']
    .join(' ').toLowerCase().includes(q);
}

function renderTrackRows() {
  const box = $('#lib-rows');
  if (!box) return;
  const q = (($('#lib-search') || {}).value || '').trim();
  const pub = new Set(state.radio.ids);
  const all = state.library;
  let list = all;
  if (state.libFilter === 'inplayer') list = list.filter(j => pub.has(j.id));
  else if (state.libFilter === 'notplayer') list = list.filter(j => !pub.has(j.id));
  list = list.filter(j => trackMatches(j, q));
  const filtering = !!q || state.libFilter !== 'all';
  $('#lib-count').textContent = filtering
    ? `${list.length} of ${all.length} finished tracks`
    : `${all.length} finished tracks`;
  const empty = $('#lib-empty');
  if (list.length) {
    box.innerHTML = list.map(j => trackRowHtml(j, pub)).join('');
    empty.classList.add('hidden');
    empty.innerHTML = '';
    return;
  }
  box.innerHTML = '';
  empty.classList.remove('hidden');
  if (!all.length) {
    empty.innerHTML = `No finished tracks yet.<br><button type="button" class="lib-empty-act" data-act="fusion">Open Fusion →</button>`;
  } else if (q) {
    empty.innerHTML = `No tracks match “${esc(q)}”<br><button type="button" class="lib-empty-act" data-act="clear">Clear search</button>`;
  } else {
    empty.innerHTML = `No tracks in this view.<br><button type="button" class="lib-empty-act" data-act="clear">Clear search</button>`;
  }
}

/* Shared click handler for #lib-rows and #picker-rows: the row button toggles
   the track in the published player (via setPublished), and both lists re-render
   (setPublished → loadRadio re-renders the Library tab; the picker has its own
   row list and needs its own re-render — it is not part of renderLibrary). */
async function onTrackListClick(e) {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.classList.contains('lib-info')) { openJobById(b.dataset.id); return; }
  const want = !state.radio.ids.includes(b.dataset.id);
  try {
    await setPublished(b.dataset.id, want);
    toast(want ? 'added to the player' : 'removed from the player');
    if (state.pickerOpen) renderPickerRows();
  } catch (err) { toast('player update failed: ' + err.message); }
}

/* The single mutation path for the published player: toggle one job id. A
   no-op when membership already equals the request; otherwise publish (the
   server toggles), re-read the playlist, and mark the player dirty. */
async function setPublished(id, want) {
  if (state.radio.ids.includes(id) === want) return;
  await api('/api/radio/publish', {
    method: 'POST',
    body: JSON.stringify({ id, action: want ? 'add' : 'remove' }),
  });
  await loadRadio();
  state.radioDirty = true;
}

/* ---------------------------------------------------------------- picker */

async function openLibraryPicker() {
  await Promise.all([loadLibrary(), loadRadio()]);
  state.pickerOpen = true;
  $('#lib-picker').classList.remove('hidden');
  overlayFocus($('#lib-picker'), $('#picker-search'));
  renderPickerRows();
  $('#picker-search').focus();
}

function closeLibraryPicker() {
  const m = $('#lib-picker');
  if (!m || m.classList.contains('hidden')) return;
  m.classList.add('hidden');
  state.pickerOpen = false;
  overlayClosed(m);
  applyRadioUpdate();  // closing = accepting the changes so far
}

function renderPickerRows() {
  const box = $('#picker-rows');
  if (!box) return;
  const q = (($('#picker-search') || {}).value || '').trim();
  const pub = new Set(state.radio.ids);
  const all = state.library;
  const list = all.filter(j => trackMatches(j, q));
  $('#picker-count').textContent = `${state.radio.ids.length} in player · ${all.length} finished tracks`;
  box.innerHTML = list.length ? list.map(j => trackRowHtml(j, pub, true)).join('') : '<p class="muted">No finished music jobs yet.</p>';
}

/* ------------------------------------------------- export-aware apply */

/* Refresh the Radio tab's inline player with the freshly exported playlist:
   while the export is still running (ffmpeg encodes the newly published
   tracks) poll /api/radio/playlist until it settles, then apply the fresh
   entries to the live player. The inline player updates in place — playback
   continues, no reload. Total: every failure path toasts and resolves, so
   fire-and-forget call sites never leak a rejection. */
async function applyRadioUpdate() {
  if (state.activeTab !== 'radio') return;
  try { await syncRadioPlayer(); } catch { /* syncRadioPlayer toasts internally */ }
}

function bindLibraryControls() {
  // Library: search + per-row player actions (event delegation; rows re-render)
  $('#lib-search')?.addEventListener('input', renderLibrary);
  $('#lib-filter')?.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    state.libFilter = b.dataset.filter;
    $$('#lib-filter button').forEach(x => x.classList.toggle('active', x === b));
    renderLibrary();
  });
  $('#lib-empty')?.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.act === 'fusion') { switchTab('fusion'); return; }
    if (b.dataset.act === 'clear') {
      $('#lib-search').value = '';
      state.libFilter = 'all';
      $$('#lib-filter button').forEach(x => x.classList.toggle('active', x.dataset.filter === 'all'));
      renderLibrary();
    }
  });
  $('#picker-search')?.addEventListener('input', renderPickerRows);
  $('#picker-done')?.addEventListener('click', closeLibraryPicker);
  $('#lib-picker')?.addEventListener('click', e => { if (e.target.id === 'lib-picker') closeLibraryPicker(); });
  // the Library tab's track list AND the add-picker share one handler
  $('#lib-rows').addEventListener('click', onTrackListClick);
  document.addEventListener('error', e => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    if (t.classList.contains('thumb-img')) t.style.display = 'none';
    else if (t.classList.contains('job-art') && t.remove) t.remove();
  }, true);
  $('#picker-rows').addEventListener('click', onTrackListClick);
}

function bindRadioList() {
  $('#lp-rows').addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const id = b.dataset.id;
    try {
      if (b.classList.contains('lp-remove')) {
        await setPublished(id, false);
        toast('removed from the player');
      } else {
        const ids = [...state.radio.ids];
        const i = ids.indexOf(id);
        const to = b.classList.contains('lp-up') ? i - 1 : i + 1;
        if (i < 0 || to < 0 || to >= ids.length) return;
        [ids[i], ids[to]] = [ids[to], ids[i]];
        await api('/api/radio/order', { method: 'POST', body: JSON.stringify({ ids }) });
        await loadRadio();
        state.radioDirty = true;   // the poll applies the new order to the inline player when the Radio tab is open
      }
    } catch (err) { toast('player update failed: ' + err.message); }
  });
}
