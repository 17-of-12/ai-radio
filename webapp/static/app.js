// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* ai-radio fusion desk — frontend logic (vanilla, no deps) */
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const state = {
  artists: [], byName: {}, byNameFold: {}, starters: [],
  lead: 'a', curA: null, curB: null, src: 'starters', focus: null,
  jobs: [], pollTimer: null, queueFilter: 'ops', queueSearch: '', historyJobs: [],
  historyComplete: false, historyLoading: false,
  // add-band wizard: the job survives modal close (header chip + background poll)
  addJob: null, addTimer: null,
  radio: { ids: [], missing: [], exporting: false }, jobsMeta: { total: 0, hidden: 0 }, jobLookups: {},
  activeTab: 'roster', pendingJob: null, coverFilter: 'all',
  radioDirty: false,
  // curation: the finished-music library (GET /api/library), the add-picker
  // modal, and the deferred playlist re-apply guard (radioApplying)
  library: [], librarySig: '', pickerOpen: false, radioApplying: false,
  libFilter: 'all',  // Library tab segmented filter: all | inplayer | notplayer
  captionEdited: false,
  lyricsEdited: false,
  // fusion redesign: pairing-mode filter + the in-place render result card
  pairingMode: 'compatible', fxJobId: null, fxJobIds: [], fxBody: null, fxDismissed: false,
  fxSubmitting: false, fxRunningIds: [], fxQueuedAt: {},
  audioRestored: false,
  // first-run setup (provisioning)
  setup: null, setupTimer: null, setupFlash: false, setupFlashTimer: null,
  lastSetupArt: 0, nTracks: 0, nArt: 0,
};

/* The player bundle inline in this page ignores its keyboard shortcuts
   unless the Radio tab is the active one (switchTab keeps it in sync). */
window.RADIO_TAB_ACTIVE = false;

/* ---------------------------------------------------------------- utils */

function discardResponse(r) {
  try {
    if (r && r.body && r.body.cancel) r.body.cancel();
    else if (r && r.text) r.text().catch(() => {});
  } catch { /* ignore */ }
}

async function api(path, opts = {}) {
  const r = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  if (r.status === 401) { discardResponse(r); showLogin(); throw new Error('auth'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(j.error || `HTTP ${r.status}`);
    err.status = r.status;
    err.code = j.code;
    err.body = j;
    throw err;
  }
  return j;
}

function toast(msg, ms = 3500) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.add('hidden'), ms);
}

function fmtElapsed(sec) {
  sec = Math.round(sec);
  if (sec < 60) return `${sec}s`;
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ----------------------------------------------------------------- auth */

function showLogin() {
  $('#login').classList.remove('hidden');
  requestAnimationFrame(() => { try { $('#login-pw')?.focus(); } catch { /* ignore */ } });
}

/* Overlay focus management: remember the invoker, focus inside the dialog,
   trap Tab while it is open and restore focus on close. The native <dialog>
   elements (track info, lyrics editor) handle this themselves. */
const overlayStack = [];
const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function overlayFocus(el, preferred) {
  if (!el) return;
  if (!overlayStack.some(x => x.el === el)) {
    overlayStack.push({ el, prev: document.activeElement && document.activeElement.focus ? document.activeElement : null });
  }
  const target = preferred || el.querySelector(FOCUSABLE);
  if (target) requestAnimationFrame(() => { try { target.focus(); } catch { /* ignore */ } });
}
function overlayClosed(el) {
  const i = overlayStack.findIndex(x => x.el === el);
  if (i < 0) return false;
  const rec = overlayStack.splice(i, 1)[0];
  if (rec.prev && rec.prev.isConnected && typeof rec.prev.focus === 'function') {
    try { rec.prev.focus(); return true; } catch { /* ignore */ }
  }
  return false;
}
function activeOverlay() {
  for (let i = overlayStack.length - 1; i >= 0; i--) {
    const x = overlayStack[i];
    if (x.el && !x.el.classList.contains('hidden')) return x.el;
  }
  return null;
}
function showModal(preferred) {
  const m = $('#modal');
  if (!m) return;
  m.classList.remove('hidden');
  overlayFocus(m, preferred);
}

async function boot() {
  let me;
  try {
    me = await api('/api/me');
  } catch (e) {
    toast('could not reach the desk — reload to try again');
    return;
  }
  if (me.password_set && !me.authed) return showLogin();
  if (me.password_set) {
    const lo = $('#logout-btn');
    if (lo) {
      lo.classList.remove('hidden');
      lo.addEventListener('click', async () => {
        try {
          const r = await fetch('/api/logout', { method: 'POST' });
          try { await r.text(); } catch { /* ignore */ }
        } catch { /* ignore */ }
        location.reload();
      });
    }
  }
  try {
    await loadCatalog();
  } catch (e) {
    toast('catalog failed to load: ' + e.message);
    return;
  }
  bindUI();
  loadRadio().catch(() => {});   // membership for the Fusion result card
  startPolling();
  await loadSetup();
  resumeAddOnBoot(); // re-attach to an add-band job the server still has running
  // ?job=<id> — the player's "open in fusion desk" link: open that job's modal
  const qJob = new URLSearchParams(location.search).get('job');
  if (qJob) state.pendingJob = qJob;
}

$('#login-btn')?.addEventListener('click', doLogin);
$('#login-pw')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
async function doLogin() {
  const pw = $('#login-pw').value;
  if (!pw) return;
  try {
    // raw fetch, not api(): api() replaces 401 bodies with a generic 'auth' error
    const r = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw }),
    });
    if (r.ok) { try { await r.text(); } catch { /* ignore */ } location.reload(); return; }
    const j = await r.json().catch(() => ({}));
    $('#login-err').textContent = j.error === 'bad password' ? 'wrong password' : (j.error || `HTTP ${r.status}`);
  } catch { $('#login-err').textContent = 'login failed — try again'; }
}

/* -------------------------------------------------------------- catalog */

// Artist lookups are case-insensitive: old/imported jobs can carry a credit
// like "macklemore" while the roster now stores the canonical "Macklemore".
function indexArtistNames(list) {
  state.byName = Object.fromEntries(list.map(a => [a.artist, a]));
  const fold = Object.create(null);
  list.forEach(a => {
    const k = String(a.artist).trim().toLowerCase();
    if (k && !fold[k]) fold[k] = a;  // first wins on a case-only collision; exact lookup still wins
  });
  state.byNameFold = fold;
}
function artistRec(name) {
  const n = String(name ?? '').trim();
  if (!n) return null;
  if (Object.prototype.hasOwnProperty.call(state.byName, n)) return state.byName[n];
  if (Object.prototype.hasOwnProperty.call(state.byNameFold, n.toLowerCase())) return state.byNameFold[n.toLowerCase()];
  return null;
}
function artistName(name) {
  const r = artistRec(name);
  return r ? r.artist : String(name ?? '').trim();
}

async function loadCatalog() {
  const cat = await api('/api/catalog');
  state.artists = cat.artists;
  indexArtistNames(cat.artists);
  state.nTracks = cat.n_tracks;
  state.nArt = cat.n_art;
  state.starters = await api('/api/starters');
  // reduced catalog (release subset): when no arranged pair survives the
  // filter, Starters is a dead default — land on the Artist segment instead
  // (clicking Starters still shows the empty note).
  if (!state.starters.length && state.src === 'starters') setSrc('artist');
  $('#roster-count').textContent = rosterCountText('');
  renderRoster(state.artists);
  renderStarters();
  const dl = $('#artist-datalist');
  dl.innerHTML = state.artists.map(a => `<option value="${esc(a.artist)}">`).join('');
  fillCoverSelects();
}

/* The roster filter + count text, shared by the search box and the
   mid-provisioning refresh (which must keep the search value intact). */
function rosterListFor(q) {
  q = (q || '').trim().toLowerCase();
  return !q ? state.artists : state.artists.filter(a =>
    [a.artist, a.style, (a.family || []).join(' '), (a.instruments || []).join(' '), (a.voice || []).join(' ')]
      .join(' ').toLowerCase().includes(q));
}

function rosterCountText(q) {
  return (q || '').trim()
    ? `${rosterListFor(q).length} of ${state.artists.length} artists`
    : `${state.artists.length} artists · ${state.nTracks} tracks · ${state.nArt} covers`;
}

async function refreshRoster() {
  // covers are landing on disk mid-provision: re-fetch the catalog and re-render
  // the tiles so they trickle in (the search box value is left untouched)
  const cat = await api('/api/catalog');
  state.artists = cat.artists;
  indexArtistNames(cat.artists);
  state.nTracks = cat.n_tracks;
  state.nArt = cat.n_art;
  const q = $('#roster-search') ? $('#roster-search').value : '';
  renderRoster(rosterListFor(q));
  $('#roster-count').textContent = rosterCountText(q);
  fillCoverSelects();
}

function fillCoverSelects() {
  for (const id of ['#cover-a', '#cover-b']) {
    const sel = $(id);
    sel.innerHTML = state.artists.filter(a => a.has_art)
      .map(a => `<option value="${esc(a.slug)}">${esc(a.artist)}</option>`).join('');
  }
  if ($('#cover-b').options.length > 1) $('#cover-b').selectedIndex = 1;
}

/* ---------------------------------------------------------------- roster */

function renderRoster(list) {
  const g = $('#roster-grid');
  g.innerHTML = list.map(a => `
    <div class="tile" data-artist="${esc(a.artist)}">
      ${a.has_art ? `<img loading="lazy" src="/art/${encodeURIComponent(a.slug)}.jpg" alt="">` : `<div class="tile-noart">${esc(a.style || '?')}</div>`}
      <div class="tile-name">${esc(a.artist)}</div>
      <div class="tile-style">${esc(a.style || '')}</div>
      <div class="tile-meta">${a.entries} ${a.entries === 1 ? 'track' : 'tracks'}</div>
    </div>`).join('');
  $$('.tile', g).forEach(t => t.addEventListener('click', () => openArtist(t.dataset.artist).catch(e => toast('artist failed: ' + e.message))));
}

$('#roster-search')?.addEventListener('input', e => {
  const list = rosterListFor(e.target.value);
  renderRoster(list);
  $('#roster-count').textContent = rosterCountText(e.target.value);
});

/* ------------------------------------------ first-run setup (provisioning) */

function setupComplete(s) {
  const c = s.coverage || {};
  const total = c.total || 0;
  // art completes when every file is present OR every artist's art step ran to
  // a terminal state (art_attempted = per_step.art.done, counting the
  // 'attempted, nothing found' missing ones) — a band with no CAA/iTunes
  // cover keeps coverage.art < total forever, so completion is decided on
  // "every artist attempted", not "every file exists". links/about are disk.
  const artDone = (c.art || 0) >= total || (s.art_attempted || 0) >= total;
  return total > 0 && artDone && (c.links || 0) >= total && (c.about || 0) >= total;
}

// '12 s' / '1 m 20 s' — the setup card's elapsed/eta format (null -> '—')
function fmtSetupDur(sec) {
  if (sec == null) return '—';
  sec = Math.max(0, Math.round(sec));
  if (sec < 60) return `${sec} s`;
  return `${Math.floor(sec / 60)} m ${sec % 60} s`;
}

async function loadSetup() {
  try { state.setup = await api('/api/setup'); } catch { return; }
  state.lastSetupArt = (state.setup.coverage || {}).art || 0;
  renderSetup();
  syncSetupPolling();
}

// 1 s poll while the worker runs, nothing otherwise (tab switches refresh)
function syncSetupPolling() {
  const running = !!(state.setup && state.setup.running);
  if (running && !state.setupTimer) state.setupTimer = setInterval(pollSetup, 1000);
  else if (!running && state.setupTimer) { clearInterval(state.setupTimer); state.setupTimer = null; }
}

async function pollSetup() {
  const prev = state.setup;
  try { state.setup = await api('/api/setup'); } catch { return; }
  const s = state.setup;
  renderSetup();
  const artNow = (s.coverage || {}).art || 0;
  if (artNow > state.lastSetupArt) {
    state.lastSetupArt = artNow;
    try { await refreshRoster(); } catch { /* roster refresh is best-effort */ }
  }
  if (!s.running) {
    if (prev && prev.running && setupComplete(s)) {
      // the run just finished: flash the done line, then let the card go
      state.setupFlash = true;
      renderSetup();
      clearTimeout(state.setupFlashTimer);
      state.setupFlashTimer = setTimeout(() => { state.setupFlash = false; renderSetup(); }, 4000);
    }
    syncSetupPolling();
  }
}

function setupSig(s) {
  const c = (s && s.coverage) || {};
  return `${c.total || 0}|${c.art || 0}|${c.links || 0}|${c.about || 0}`;
}

function setupDismissed(s) {
  try { return localStorage.getItem('radio_setup_dismissed') === setupSig(s); } catch { return false; }
}

function setupCoveragePct(s) {
  const c = (s && s.coverage) || {};
  const total = c.total || 0;
  if (!total) return 0;
  const art = Math.min(c.art || 0, total);
  return Math.min(100, Math.round(((art + (c.links || 0) + (c.about || 0)) / (total * 3)) * 100));
}

function renderSetup() {
  const card = $('#setup-card');
  const s = state.setup;
  if (!card || !s) return;
  const c = s.coverage || {};
  const total = c.total || 0;
  const complete = setupComplete(s);
  const done = s.done || 0;
  const runTotal = s.total || 0;
  const pct = runTotal ? Math.min(100, Math.round((done / runTotal) * 100)) : 0;
  const dismissed = !s.running && !state.setupFlash && setupDismissed(s);
  const show = s.running || state.setupFlash || (!complete && !dismissed);
  card.classList.toggle('hidden', !show);
  const bar = $('#setup-bar');
  if (bar) {
    bar.classList.toggle('hidden', !(s.running || (!complete && !dismissed)));
    $('#setup-bar-fill').style.width = (s.running ? pct : setupCoveragePct(s)) + '%';
  }
  if (!show) return;
  $('#setup-fill').style.width = (s.running ? pct : setupCoveragePct(s)) + '%';
  const text = $('#setup-text');
  const startBtn = $('#setup-start'), stopBtn = $('#setup-stop'), dismissBtn = $('#setup-dismiss');
  const counts = `art ${c.art || 0} · links ${c.links || 0} · about ${c.about || 0}`;
  if (state.setupFlash && complete && !s.running) {
    const art = c.art || 0;
    text.textContent = art >= total
      ? `${total}/${total} artists provisioned`
      : `${art}/${total} covers, ${total - art} unavailable — ${total}/${total} artists provisioned`;
    startBtn.classList.add('hidden');
    stopBtn.classList.add('hidden');
    if (dismissBtn) dismissBtn.classList.add('hidden');
    $('#setup-current').textContent = '';
    $('#setup-log').textContent = '';
    return;
  }
  if (s.running) {
    const eta = s.eta_s == null ? '—' : `~${fmtSetupDur(s.eta_s)} remaining`;
    const workN = runTotal || total || 0;
    const workPct = runTotal ? pct : 0;
    const covered = total && runTotal && total > runTotal ? ` (${total - runTotal} of ${total} already covered)` : '';
    text.textContent = `backfilling missing metadata — ${done} / ${workN} artist${workN === 1 ? '' : 's'} (${workPct}%)${covered} · ${counts} · ${fmtSetupDur(s.elapsed_s || 0)} elapsed · ${eta}`;
    startBtn.classList.add('hidden');
    stopBtn.classList.remove('hidden');
    if (dismissBtn) dismissBtn.classList.add('hidden');
    $('#setup-current').textContent = s.current && s.current.artist
      ? `current: ${s.current.artist} — ${s.current.step}` : '';
    const lg = s.log || [];
    $('#setup-log').textContent = lg.length ? lg[lg.length - 1] : '';
  } else {
    const artMissing = Math.max(0, total - Math.max(c.art || 0, s.art_attempted || 0));
    const linkMissing = Math.max(0, total - (c.links || 0));
    const aboutMissing = Math.max(0, total - (c.about || 0));
    const gaps = [];
    if (artMissing) gaps.push(`${artMissing} missing artwork`);
    if (linkMissing) gaps.push(`${linkMissing} missing links`);
    if (aboutMissing) gaps.push(`${aboutMissing} missing about`);
    const lastRun = runTotal ? ` · last run: ${done}/${runTotal} done` : '';
    text.textContent = `setup incomplete — ${gaps.join(' · ') || 'metadata gaps'} (${counts})${lastRun}`;
    startBtn.classList.remove('hidden');
    startBtn.textContent = artMissing === 0 ? 'backfill metadata' : (done > 0 ? 'resume' : 'start');
    if (dismissBtn) dismissBtn.classList.remove('hidden');
    stopBtn.classList.add('hidden');
    $('#setup-current').textContent = 'only missing pieces are fetched — nothing is re-imported and existing artists/artwork are kept';
    $('#setup-log').textContent = '';
  }
}

/* ---------------------------------------------------- add band modal */

/* Phase-based wizard: 'form' → 'running' → 'done' | 'error'. state.addJob
   survives modal close/reopen: closing detaches the UI (the header chip
   takes over) but the background poll keeps running until the job ends. */

let addWatchGen = 0; // invalidates in-flight progress polls when a new watch starts

/* Strip JS exception class prefixes from server errors for display. */
function shortAddError(msg) {
  return String(msg || 'add failed').replace(/^[A-Za-z_][A-Za-z0-9_]*(?:Error|Exception):\s*/, '');
}
let addUiGen = 0;    // bumps when the modal closes or its content is replaced, so a
                     // detached poll never paints into the wrong view

const ADD_STEP_MARK = { done: '✓', skipped: '–', failed: '✕' };

function addModalOpen() {
  const m = $('#modal');
  return !!m && !m.classList.contains('hidden');
}

function addStartedMs(started) {
  if (started == null) return null;
  let ms;
  if (typeof started === 'number') ms = started > 1e12 ? started : started * 1000;
  else ms = Date.parse(started);
  return isNaN(ms) ? null : ms;
}

/* ms elapsed for a status snapshot (frozen at `finished` once terminal) */
function addElapsedMs(d) {
  const start = addStartedMs(d && d.started);
  if (start == null) return null;
  const end = (d.state === 'done' || d.state === 'error') ? addStartedMs(d.finished) : null;
  return Math.max(0, (end != null ? end : Date.now()) - start);
}

function addProgSetFill(pct) {
  const fill = $('#add-prog-fill');
  if (fill) fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
}

/* Central close: hides the wizard, detaches the UI (UI-attach token bump)
   and keeps a running job alive in the background — the header chip shows. */
function closeModal() {
  const modal = $('#modal');
  const wasOpen = !!modal && !modal.classList.contains('hidden');
  if (modal) modal.classList.add('hidden');
  $('#modal-box').classList.remove('add-box');
  addUiGen++;
  if (state.addTimer) { clearInterval(state.addTimer); state.addTimer = null; }
  if (state.addJob && state.addJob.phase === 'done') state.addJob = null;
  if (wasOpen && !overlayClosed(modal)) {
    const back = $('#add-artist-btn');
    if (back) back.focus();
  }
  syncAddChip();
}

/* Header chip: visible only while an add job is live and the wizard is not. */
function syncAddChip() {
  const chip = $('#add-chip');
  if (!chip) return;
  const job = state.addJob;
  chip.textContent = '';
  chip.classList.remove('failed');
  if (!job || addModalOpen() || (job.phase !== 'running' && job.phase !== 'error')) {
    chip.classList.add('hidden');
    return;
  }
  chip.classList.remove('hidden');
  if (job.phase === 'error') {
    chip.textContent = 'add failed — retry';
    chip.classList.add('failed');
    return;
  }
  const spin = document.createElement('span');
  spin.className = 'add-spin';
  chip.append(spin, document.createTextNode(`Adding ${job.name}…`));
}

/* After a page load, re-attach to an add job the server still has running. */
async function resumeAddOnBoot() {
  try {
    const d = await api('/api/artists/add/status');
    if (!d || d.state !== 'running') return;
    state.addJob = {
      id: d.id, name: d.name || '', hint: d.hint || '',
      payload: { name: d.name || '', hint: d.hint || '' },
      phase: 'running', lastStatus: d,
    };
    syncAddChip();
    watchAddProgress(d.id);
  } catch { /* no add in flight (or a 404) — nothing to resume */ }
}

/* ---------------------------------------------------------------- phases */

function openAddArtist() {
  const job = state.addJob;
  $('#modal-box').classList.add('add-box');
  showModal();
  syncAddChip(); // the wizard is on screen — the chip would be a duplicate
  if (job && job.phase === 'running') {
    // re-attach to the live job: render from the last snapshot, then poll
    renderAddRunning(job);
    if (job.lastStatus) renderAddStatus(job.lastStatus);
    watchAddProgress(job.id); // bumps addWatchGen, retires any older loop
    return;
  }
  if (job && job.phase === 'error') { renderAddError(job); return; }
  renderAddForm({}); // fresh form — a done job never survives a close
}

function renderAddForm(prefill = {}) {
  addUiGen++;
  const box = $('#modal-box');
  box.classList.add('add-box');
  box.innerHTML = `
    <button type="button" class="modal-x" aria-label="Close">&times;</button>
    <p class="add-eyebrow">Roster · New artist</p>
    <h2 id="modal-title">Add a band</h2>
    <p class="add-sub">We look up the band, fetch artwork and reference tracks, and draft a style caption. Usually 10–45 s.</p>
    <div class="add-field">
      <label for="add-name">Artist name</label>
      <input id="add-name" autocomplete="off" placeholder="e.g. The Longest Johns">
      <div class="add-examples" role="group" aria-label="Examples"><span>Try</span>
        <button type="button" data-name="The Longest Johns">The Longest Johns</button>
        <button type="button" data-name="Professor Elemental">Professor Elemental</button>
      </div>
    </div>
    <div class="add-field">
      <label for="add-hint">Style hint <span class="opt">optional</span></label>
      <textarea id="add-hint" rows="3" placeholder="e.g. a cappella sea shanties, stacked male voices, stomp and clap"></textarea>
      <p class="add-help">What you know about their sound — the caption writer uses it.</p>
      <div class="add-examples" role="group" aria-label="Hint examples"><span>Try</span>
        <button type="button" data-hint="a cappella sea shanties, stacked male voices">a cappella sea shanties, stacked male voices</button>
        <button type="button" data-hint="brass-heavy steampunk folk">brass-heavy steampunk folk</button>
        <button type="button" data-hint="80s synth pop, female vocal">80s synth pop, female vocal</button>
      </div>
    </div>
    <p id="add-error" class="add-error" role="alert" hidden><span id="add-error-text"></span><span id="add-error-action"></span></p>
    <div class="add-foot">
      <button type="button" class="ghost" id="add-cancel">Cancel</button>
      <button type="button" class="primary" id="add-go">Add band</button>
    </div>`;
  showModal();
  const nameEl = $('#add-name');
  if (prefill.name) nameEl.value = prefill.name;
  if (prefill.hint) $('#add-hint').value = prefill.hint;
  box.querySelector('.modal-x').addEventListener('click', closeModal);
  $('#add-cancel').addEventListener('click', closeModal);
  $('#add-go').addEventListener('click', submitAddArtist);
  nameEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitAddArtist(); } });
  $$('.add-examples button', box).forEach(b => b.addEventListener('click', () => {
    const byName = b.dataset.name !== undefined;
    const el = byName ? nameEl : $('#add-hint');
    el.value = byName ? b.dataset.name : b.dataset.hint;
    el.focus();
  }));
  syncAddChip();
  nameEl.focus();
}

/* Banner + optional inline action, shared by the form and error phases. */
function showAddFormError(msg, actionLabel, onAction) {
  const banner = $('#add-error');
  if (!banner) return;
  banner.hidden = false;
  const txt = $('#add-error-text');
  if (txt) txt.textContent = msg;
  const slot = $('#add-error-action');
  if (!slot) return;
  slot.textContent = '';
  if (actionLabel && onAction) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = actionLabel;
    b.addEventListener('click', onAction);
    slot.appendChild(b);
  }
}

/* POST /api/artists/add failures → banner (with actions for duplicate/busy). */
function addPostError(e) {
  if (e.code === 'duplicate' && e.body && e.body.artist) {
    const who = e.body.artist;
    showAddFormError(`“${who}” is already in the roster`, 'Open artist', () => {
      closeModal();
      openArtist(who);
    });
  } else if (e.code === 'busy' && e.body && e.body.busy) {
    const b = e.body.busy;
    state.addJob = {
      id: b.id, name: b.name, hint: '',
      payload: { name: b.name, hint: '' }, phase: 'running', lastStatus: null,
    };
    showAddFormError(`an add is already running (${b.name})`, 'Watch it', () => {
      if (state.addJob && state.addJob.id === b.id) {
        renderAddRunning(state.addJob);
        watchAddProgress(b.id);
      }
    });
  } else {
    showAddFormError(e.message || 'add failed');
  }
}

async function submitAddArtist() {
  const nameEl = $('#add-name');
  if (!nameEl) return;
  const name = nameEl.value.trim();
  const hintEl = $('#add-hint');
  const hint = hintEl ? hintEl.value.trim() : '';
  if (!name) return toast('artist name required');
  const banner = $('#add-error');
  if (banner) banner.hidden = true;
  const btn = $('#add-go');
  if (btn) btn.disabled = true;
  let d;
  try {
    d = await api('/api/artists/add', { method: 'POST', body: JSON.stringify({ name, hint }) });
  } catch (e) {
    if (btn) btn.disabled = false;
    addPostError(e);
    return;
  }
  if (!d || !d.id) {
    if (btn) btn.disabled = false;
    showAddFormError('server did not return an add id');
    return;
  }
  state.addJob = { id: d.id, name, hint, payload: { name, hint }, phase: 'running', lastStatus: null };
  renderAddRunning(state.addJob);
  watchAddProgress(d.id);
}

function renderAddRunning(job) {
  addUiGen++;
  const box = $('#modal-box');
  box.classList.add('add-box');
  box.innerHTML = `
    <button type="button" class="modal-x" aria-label="Close">&times;</button>
    <p class="add-eyebrow">Roster · New artist</p>
    <h2 id="modal-title">Adding <strong id="add-run-name"></strong></h2>
    <p class="add-sub" id="add-run-hint" hidden></p>
    <div class="add-progress" id="add-progress">
      <div class="add-prog-head">
        <div><strong id="add-prog-state" tabindex="-1" aria-live="polite">Starting…</strong></div>
        <span id="add-prog-time" class="add-prog-time"></span>
      </div>
      <div class="add-prog-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="add-prog-bar"><div class="add-prog-fill" id="add-prog-fill"></div></div>
      <ol id="add-prog-steps" class="add-timeline"></ol>
    </div>
    <div class="add-foot">
      <button type="button" class="ghost" id="add-close-run">Close — keeps running</button>
    </div>`;
  showModal();
  const nameEl = $('#add-run-name');
  if (nameEl) nameEl.textContent = job.name || '';
  if (job.hint) {
    const h = $('#add-run-hint');
    if (h) { h.hidden = false; h.textContent = job.hint; }
  }
  box.querySelector('.modal-x').addEventListener('click', closeModal);
  $('#add-close-run').addEventListener('click', closeModal);
  syncAddChip();
  const st = $('#add-prog-state');
  if (st) st.focus();
}

/* Paint one status snapshot into the progress panel (no-op if detached). */
function renderAddStatus(d) {
  const steps = Array.isArray(d.steps) ? d.steps : [];
  const stateEl = $('#add-prog-state');
  if (stateEl) {
    if (d.state === 'done') stateEl.textContent = 'Done';
    else if (d.state === 'error') stateEl.textContent = 'Failed';
    else {
      const cur = steps.find(s => s.state === 'running');
      stateEl.textContent = cur && cur.label ? `${cur.label}…` : 'Working…';
    }
  }
  const list = $('#add-prog-steps');
  if (list) {
    steps.forEach((s, i) => {
      let li = list.querySelector(`li[data-key="${CSS.escape(s.key || String(i))}"]`);
      if (!li) {
        li = document.createElement('li');
        li.dataset.key = s.key || String(i);
        const disc = document.createElement('span');
        disc.className = 'add-disc';
        const body = document.createElement('span');
        body.className = 'add-step-body';
        const label = document.createElement('span');
        label.className = 'add-step-label';
        body.appendChild(label);
        li.append(disc, body);
        list.appendChild(li);
      }
      li.className = 'state-' + (s.state || 'pending');
      const disc = li.querySelector('.add-disc');
      if (disc) {
        disc.textContent = '';
        if (s.state === 'running') {
          const spin = document.createElement('span');
          spin.className = 'add-spin';
          disc.appendChild(spin);
        } else {
          disc.textContent = ADD_STEP_MARK[s.state] || String(i + 1);
        }
      }
      const label = li.querySelector('.add-step-label');
      if (label) label.textContent = s.label || s.key || '';
      let detail = li.querySelector('.add-step-detail');
      if (s.detail) {
        if (!detail) {
          detail = document.createElement('span');
          detail.className = 'add-step-detail';
          const body = li.querySelector('.add-step-body');
          if (body) body.appendChild(detail);
        }
        detail.textContent = s.state === 'failed' ? shortAddError(s.detail) : s.detail;
      } else if (detail) detail.remove();
    });
  }
  const total = steps.length;
  const completed = steps.filter(s => s.state === 'done' || s.state === 'skipped' || s.state === 'failed').length;
  let pct = total ? Math.round(100 * completed / total) : 0;
  if (d.state === 'running' && completed === 0) pct = 4;
  if (d.state === 'done') pct = 100;
  addProgSetFill(pct);
  const bar = $('#add-prog-bar');
  if (bar) bar.setAttribute('aria-valuenow', String(pct));
  const t = $('#add-prog-time');
  const ms = addElapsedMs(d);
  if (t && ms != null) t.textContent = fmtElapsed(ms / 1000);
}

/* Poll /api/artists/add/status every 600 ms while state.addJob is this id.
   Keeps running (for completion detection) when the modal is closed; the UI
   is only painted while this watch's view is still attached. */
function watchAddProgress(id) {
  const gen = ++addWatchGen;
  const ui = addUiGen;
  const attached = () => gen === addWatchGen && ui === addUiGen && !!$('#add-progress');
  if (state.addTimer) clearInterval(state.addTimer);
  state.addTimer = setInterval(() => {
    const t = $('#add-prog-time');
    if (!t) return;
    const job = state.addJob;
    if (!job || job.id !== id || !job.lastStatus) return;
    const ms = addElapsedMs(job.lastStatus);
    if (ms != null) t.textContent = fmtElapsed(ms / 1000);
  }, 1000);
  const fail = msg => {
    const job = state.addJob;
    if (!job || job.id !== id) return;
    job.phase = 'error';
    job.errorMsg = msg;
    if (state.addTimer) { clearInterval(state.addTimer); state.addTimer = null; }
    if (attached()) renderAddError(job);
    syncAddChip();
    toast('add failed: ' + shortAddError(msg));
  };
  const succeed = d => {
    const job = state.addJob;
    if (!job || job.id !== id) return;
    const r = d.result || {};
    const artist = r.artist || {};
    toast(`added ${artist.artist || job.name} — ${artist.style || ''}`);
    if (state.addTimer) { clearInterval(state.addTimer); state.addTimer = null; }
    loadCatalog().then(() => {
      const s = $('#roster-search');
      if (s) { s.value = ''; s.dispatchEvent(new Event('input')); }
    }).catch(() => { /* catalog refresh is best-effort */ });
    if (attached()) {
      job.phase = 'done';
      job.result = r;
      renderAddDone(job);
    } else {
      // finished while the wizard was closed — never reopen it, just clean up
      state.addJob = null;
      syncAddChip();
    }
  };
  (async () => {
    let consecutive = 0;
    while (state.addJob && state.addJob.id === id && gen === addWatchGen) {
      let d;
      try {
        d = await api('/api/artists/add/status?id=' + encodeURIComponent(id));
        consecutive = 0;
      } catch (e) {
        if (e.code === 'not_found' || e.status === 404) {
          fail('add status was lost (did the server restart?)');
          return;
        }
        consecutive++;
        if (consecutive >= 5) { fail(String((e && e.message) || e)); return; }
        await new Promise(r => setTimeout(r, 600));
        continue;
      }
      if (!state.addJob || state.addJob.id !== id || gen !== addWatchGen) return;
      state.addJob.lastStatus = d;
      if (attached()) renderAddStatus(d);
      if (d.state === 'done') { succeed(d); return; }
      if (d.state === 'error') { fail(d.error || 'add failed'); return; }
      await new Promise(r => setTimeout(r, 600));
    }
  })();
}

function renderAddError(job) {
  addUiGen++;
  const box = $('#modal-box');
  box.classList.add('add-box');
  box.innerHTML = `
    <button type="button" class="modal-x" aria-label="Close">&times;</button>
    <p class="add-eyebrow">Roster · New artist</p>
    <h2 id="modal-title">Adding <strong id="add-run-name"></strong></h2>
    <div class="add-progress failed" id="add-progress">
      <div class="add-prog-head">
        <div><strong id="add-prog-state" tabindex="-1" aria-live="polite">Failed</strong></div>
        <span id="add-prog-time" class="add-prog-time"></span>
      </div>
      <div class="add-prog-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="add-prog-bar"><div class="add-prog-fill" id="add-prog-fill"></div></div>
      <ol id="add-prog-steps" class="add-timeline"></ol>
    </div>
    <p id="add-error" class="add-error" role="alert"><span id="add-error-text"></span><span id="add-error-action"></span></p>
    <div class="add-foot">
      <button type="button" class="ghost" id="add-edit">Edit details</button>
      <button type="button" class="primary" id="add-retry">Try again</button>
    </div>`;
  showModal();
  const nameEl = $('#add-run-name');
  if (nameEl) nameEl.textContent = job.name || '';
  const txt = $('#add-error-text');
  if (txt) txt.textContent = shortAddError(job.errorMsg);
  box.querySelector('.modal-x').addEventListener('click', closeModal);
  $('#add-edit').addEventListener('click', () => {
    const payload = job.payload || { name: job.name || '', hint: job.hint || '' };
    state.addJob = null;
    renderAddForm(payload);
  });
  $('#add-retry').addEventListener('click', () => retryAdd(job));
  if (job.lastStatus) renderAddStatus(job.lastStatus);
  syncAddChip();
  const retry = $('#add-retry');
  if (retry) retry.focus();
}

async function retryAdd(job) {
  const payload = job.payload || { name: job.name || '', hint: job.hint || '' };
  if (!payload.name) { state.addJob = null; return renderAddForm({}); }
  const btn = $('#add-retry');
  if (btn) btn.disabled = true;
  let d;
  try {
    d = await api('/api/artists/add', { method: 'POST', body: JSON.stringify(payload) });
  } catch (e) {
    if (btn) btn.disabled = false;
    addPostError(e);
    return;
  }
  if (!d || !d.id) {
    if (btn) btn.disabled = false;
    showAddFormError('server did not return an add id');
    return;
  }
  state.addJob = { id: d.id, name: payload.name, hint: payload.hint, payload, phase: 'running', lastStatus: null };
  renderAddRunning(state.addJob);
  watchAddProgress(d.id);
}

function renderAddDone(job) {
  addUiGen++;
  const r = job.result || {};
  const artist = r.artist || {};
  const box = $('#modal-box');
  box.classList.add('add-box');
  box.innerHTML = `
    <button type="button" class="modal-x" aria-label="Close">&times;</button>
    <p class="add-eyebrow">Roster · New artist</p>
    <div class="add-done">
      <img class="add-done-art" alt="" hidden>
      <div class="add-done-art placeholder" aria-hidden="true" hidden></div>
      <div class="add-done-body">
        <h3 id="modal-title"></h3>
        <div class="add-done-style"></div>
        <p class="add-done-caption"></p>
        <div class="add-stats"></div>
      </div>
    </div>
    <div class="add-foot">
      <button type="button" class="ghost" id="add-again">Add another</button>
      <button type="button" class="primary" id="add-view">View artist</button>
    </div>`;
  showModal();
  const ph = box.querySelector('.add-done-art.placeholder');
  if (r.art) {
    const img = box.querySelector('img.add-done-art');
    if (img) {
      img.onerror = () => { img.hidden = true; if (ph) ph.hidden = false; };
      img.src = r.art;
      img.hidden = false;
    } else if (ph) ph.hidden = false;
  } else if (ph) {
    ph.hidden = false;
  }
  const title = box.querySelector('#modal-title');
  if (title) title.textContent = artist.artist || job.name || '';
  const style = box.querySelector('.add-done-style');
  if (style) style.textContent = artist.style || '';
  const cap = box.querySelector('.add-done-caption');
  if (cap) {
    cap.textContent = artist.caption || '';
    if (!cap.textContent) cap.hidden = true;
  }
  const stats = box.querySelector('.add-stats');
  if (stats) {
    [
      `${r.tracks || 0} reference tracks`,
      `${(r.genres || []).length} genres`,
      `${(r.pairings || []).length} pairings`,
    ].forEach(txt => {
      const c = document.createElement('span');
      c.className = 'chip';
      c.textContent = txt;
      stats.appendChild(c);
    });
  }
  box.querySelector('.modal-x').addEventListener('click', closeModal);
  $('#add-again').addEventListener('click', () => {
    state.addJob = null;
    syncAddChip();
    renderAddForm({});
  });
  $('#add-view').addEventListener('click', () => {
    const name = artist.artist || job.name;
    state.addJob = null;
    closeModal();
    loadCatalog().catch(() => {});
    const s = $('#roster-search');
    if (s) { s.value = ''; s.dispatchEvent(new Event('input')); }
    openArtist(name);
  });
  syncAddChip();
  const view = $('#add-view');
  if (view) view.focus();
}

async function openArtist(name) {
  const d = await api('/api/artist/' + encodeURIComponent(name));
  const a = d.artist;
  $('#modal-box').classList.remove('add-box');
  const chips = (field, label) => {
    const v = a[field];
    if (!v || (Array.isArray(v) && !v.length)) return '';
    const arr = Array.isArray(v) ? v : [v];
    return `<div class="chip-row"><span class="chip-label">${label}</span>${arr.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>`;
  };
  const tracks = d.tracks.map(t => `<tr><td>${esc(t.track)}</td><td>${esc(t.album)}</td><td>${esc(t.duration)}</td></tr>`).join('');
  const pairs = d.pairings.map(p => `<li><b>${esc(p.partner)}</b> <span class="muted">(${p.mode}, ${p.overlap})</span> — ${esc((p.shared || []).join(', '))}</li>`).join('');
  const memberBlocks = (a.members && a.members.length)
    ? `<h3>Members</h3>` + a.members.map(m => `
      <div class="member-block">
        <div class="member-name">${artistRec(m.artist)
          ? `<button class="linklike" data-attr="${esc(artistName(m.artist))}">${esc(artistName(m.artist))}</button>`
          : esc(m.artist)}</div>
        ${m.about ? `<p class="modal-about small">${esc(m.about)}</p>` : ''}
        ${linksHtml(m.links)}
      </div>`).join('')
    : '';
  $('#modal-box').innerHTML = `
    <button type="button" class="modal-x" aria-label="Close">&times;</button>
    <div class="modal-head">
      ${d.art ? `<img class="modal-art" src="${d.art}" alt="">` : ''}
      <div><h2 id="modal-title">${esc(a.artist)}</h2><div class="modal-style">${esc(a.style || '')}</div>
      <div class="muted">${a.entries} tracks · ${a.unique_titles} unique</div></div>
    </div>
    <p class="modal-caption">${esc(a.caption || '')}</p>
    ${a.about ? `<p class="modal-about">${esc(a.about)}</p>` : ''}
    ${linksHtml(a.links)}
    ${memberBlocks}
    ${chips('family', 'family')}${chips('voice', 'voice')}${chips('instruments', 'instruments')}
    ${chips('groove', 'groove')}${chips('color', 'color')}${chips('mix', 'mix')}
    ${a.review && a.review.length ? `<div class="chip-row"><span class="chip-label">review</span>${a.review.map(x => `<span class="chip warn">${esc(x)}</span>`).join('')}</div>` : ''}
    ${a.edit ? `<p class="muted">caption: ${esc(a.edit)}${a.evidence && a.evidence.fact ? ' — ' + esc(a.evidence.fact) : ''}</p>` : ''}
    ${pairs ? `<h3>Crosses with this artist</h3><ul class="pair-list">${pairs}</ul>` : ''}
    ${tracks ? `<h3>Tracks (${d.tracks.length})</h3><table class="track-table">${tracks}</table>` : ''}
    <div class="modal-actions">
      <button class="primary" id="modal-fuse">Use in Fusion →</button>
    </div>`;
  showModal();
  $('#modal-box .modal-x').addEventListener('click', closeModal);
  $$('#modal-box [data-attr]').forEach(b => b.addEventListener('click', () => openArtist(b.dataset.attr)));
  $('#modal-fuse').addEventListener('click', () => {
    closeModal();
    switchTab('fusion');
    // artist-first handoff: focus this artist, show everyone crossable with them
    setSrc('artist');
    $('#focus-artist').value = a.artist;
    selectFocusArtist(a.artist);
  });
}

/* ---------------------------------------------------------------- fusion */

// Monogram fallback: up to two letters (first+last initial for multi-word
// names, first two letters otherwise) for artists without cover art.
function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '·';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Small square art thumbnail for sidebar rows: real cover when the catalog
// has one, monogram tile otherwise.
function artThumb(name, cls) {
  const a = artistRec(name);
  if (a && a.has_art && a.slug)
    return `<img class="${cls}" src="/art/${encodeURIComponent(a.slug)}.jpg" alt="" loading="lazy">`;
  return `<div class="${cls} fx-mono">${esc(initials(name))}</div>`;
}

function renderStarters() {
  const box = $('#src-starters');
  if (!state.starters.length) {
    box.innerHTML = '<div class="muted">No arranged starters in this catalog — use the Artist segment or Free.</div>';
    return;
  }
  box.innerHTML = state.starters.map((s, i) => `
    <div class="starter" data-i="${i}" title="Click to load this pair — then pick the lead with the A/B cards">
      <div class="starter-head">
        ${artThumb(s.a, 'fx-thumb')}<span class="jp-x">×</span>${artThumb(s.b, 'fx-thumb')}
        <span class="starter-names"><b>${esc(s.a)}</b>&nbsp;×&nbsp;<b>${esc(s.b)}</b></span>
        <span class="chip ${s.mode}">${s.mode}</span>
      </div>
      <div class="starter-note">${esc(s.note)}${s.try ? ` Try: ${esc(s.try)}.` : ''}</div>
    </div>`).join('');
  $$('.starter', box).forEach(el => el.addEventListener('click', () => {
    const s = state.starters[el.dataset.i];
    state.captionEdited = false; // loading a pair always takes over the caption
    setPair(s.a, s.b, 'a', true);
  }));
  updateStarterSelection();
}

// Highlight the starter card matching the currently loaded unordered pair.
function updateStarterSelection() {
  $$('#src-starters .starter').forEach(el => {
    const s = state.starters[el.dataset.i];
    const on = !!s && !!state.curA && !!state.curB &&
      ((s.a === state.curA && s.b === state.curB) || (s.a === state.curB && s.b === state.curA));
    el.classList.toggle('selected', on);
  });
}

function setSrc(src) {
  // legacy segment names from older bookmarks/links: they meant the pairings
  // list with that mode filter preselected
  if (src === 'compatible' || src === 'contrast') { state.pairingMode = src; src = 'pairings'; }
  state.src = src;
  $$('#src-seg button').forEach(x => x.classList.toggle('active', x.dataset.src === src));
  $('#src-starters').classList.toggle('hidden', src !== 'starters');
  $('#src-artist').classList.toggle('hidden', src !== 'artist');
  $('#src-pairings-wrap').classList.toggle('hidden', src !== 'pairings');
  $('#src-free').classList.toggle('hidden', src !== 'free');
  if (src === 'pairings') {
    $$('.fx-mode-filter .fx-chip').forEach(b => b.classList.toggle('active', b.dataset.mode === state.pairingMode));
    loadPairings(state.pairingMode); // loadPairings handles its own errors
  }
}

async function selectFocusArtist(name) {
  if (!name) return;
  const rec = artistRec(name);
  if (!rec) return toast('unknown artist — use the dropdown suggestions');
  name = rec.artist;
  if ($('#focus-artist').value !== name) $('#focus-artist').value = name;
  state.focus = name;
  const a = rec;
  const artUrl = a.has_art
    ? `/art/${encodeURIComponent(a.slug)}.jpg`
    : null;
  $('#focus-card').innerHTML = `
    ${artUrl ? `<img src="${artUrl}" alt="">` : '<div class="fc-noart"></div>'}
    <div><div class="fc-side">YOUR SIDE: A</div>
    <div class="fc-name">${esc(a.artist)}</div>
    <div class="fc-style">${esc(a.style || '')}</div></div>`;
  const items = await api(`/api/pairings?artist=${encodeURIComponent(name)}&limit=60`);
  // merge curated starter partners that aren't in the scored pairings
  const have = new Set(items.map(x => x.partner));
  for (const s of state.starters) {
    if (s.a === name && !have.has(s.b)) items.unshift({ partner: s.b, mode: s.mode, overlap: null, shared: [], starter: true });
    else if (s.b === name && !have.has(s.a)) items.unshift({ partner: s.a, mode: s.mode, overlap: null, shared: [], starter: true });
  }
  $('#partner-list').innerHTML = items.length ? items.map((p, i) => `
    <div class="pairing partner-row" data-i="${i}" title="Click to fuse ${esc(name)} (A) with ${esc(p.partner)} (B)">
      <b>${esc(p.partner)}</b>
      <span class="chip ${p.mode}">${p.mode}</span>
      ${p.starter ? '<span class="chip warn">curated</span>' : `<span class="muted small">overlap ${p.overlap}</span>`}
      ${p.shared && p.shared.length ? `<div class="muted small">${esc(p.shared.map(s => s.includes(':') ? s.split(':').pop() : s).join(' · '))}</div>` : ''}
    </div>`).join('') : '<div class="muted">No scored pairings for this artist — try Free pick.</div>';
  $$('#partner-list .pairing').forEach(el => el.addEventListener('click', () => {
    const p = items[el.dataset.i];
    state.captionEdited = false;
    setPair(name, p.partner, 'a', true); // the focus artist is always slot A
  }));
}

async function loadPairings(mode) {
  const box = $('#src-pairings');
  box.innerHTML = '<div class="muted small">loading pairings…</div>';
  let raw;
  try {
    raw = await api(`/api/pairings?mode=${mode}&limit=40`);
  } catch (e) {
    box.innerHTML = `<div class="muted">pairings unavailable — ${esc(e.message)}</div>`;
    return;
  }
  // the scored pairings list both orientations (X×Y and Y×X) — show each unordered pair once
  const seen = new Set(), items = [];
  for (const p of raw) {
    const key = [p.anchor, p.partner].sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(p);
  }
  box.innerHTML = items.length ? items.map((p, i) => `
    <div class="pairing" data-i="${i}" title="Click to fuse ${esc(p.anchor)} with ${esc(p.partner)}">
      <div class="pairing-head">
        ${artThumb(p.anchor, 'fx-thumb')}<span class="jp-x">×</span>${artThumb(p.partner, 'fx-thumb')}
        <span class="pairing-names"><b>${esc(p.anchor)}</b>&nbsp;×&nbsp;<b>${esc(p.partner)}</b></span>
        <span class="chip ${p.mode}">${p.mode}</span>
      </div>
      <div class="pairing-meta">
        ${p.overlap != null ? `<span class="muted small">overlap ${p.overlap}</span>` : ''}
        ${p.shared && p.shared.length ? `<span class="muted small pair-shared">${esc(p.shared.map(s => s.includes(':') ? s.split(':').pop() : s).join(' · '))}</span>` : ''}
      </div>
    </div>`).join('') : '<div class="muted">No scored pairings for this mode — try the other filter or Free.</div>';
  $$('.pairing', box).forEach(el => el.addEventListener('click', () => {
    const p = items[el.dataset.i];
    state.captionEdited = false;
    setPair(p.anchor, p.partner, 'a', true);
  }));
}

function setPair(aName, bName, lead, followCaption) {
  const recA = artistRec(aName);
  const recB = bName !== undefined ? artistRec(bName) : null;
  const nextA = recA ? recA.artist : state.curA;
  const nextB = recB ? recB.artist : state.curB;
  if (nextA !== state.curA || nextB !== state.curB) {
    state.captionEdited = false;
    state.lyricsEdited = false;
  }
  state.curA = nextA;
  state.curB = nextB;
  if (lead) state.lead = lead;
  refreshPairUI(followCaption);
}

function setLead(lead) {
  if (!state.curA || !state.curB || state.lead === lead) return;
  state.lead = lead;
  refreshPairUI(true);
}

// Swap the two slots without going through setPair: the pair is unchanged,
// only its orientation, so captionEdited/lyricsEdited must survive.
function swapPair() {
  if (!state.curA || !state.curB) return;
  [state.curA, state.curB] = [state.curB, state.curA];
  state.lead = state.lead === 'a' ? 'b' : 'a';
  renderSlot('a', state.curA);
  renderSlot('b', state.curB);
  refreshPairUI(true);
}

function refreshPairUI(followCaption) {
  renderSlot('a', state.curA);
  renderSlot('b', state.curB);
  $('#slot-a').classList.toggle('lead', state.lead === 'a');
  $('#slot-b').classList.toggle('lead', state.lead === 'b');
  const roleA = $('#slot-a .slot-role'), roleB = $('#slot-b .slot-role');
  if (roleA) roleA.textContent = state.curA ? (state.lead === 'a' ? 'LEADS' : 'supports') : '';
  if (roleB) roleB.textContent = state.curB ? (state.lead === 'b' ? 'LEADS' : 'supports') : '';
  const swap = $('#swap-lead');
  if (swap) {
    swap.disabled = !(state.curA && state.curB);
    const label = state.curA && state.curB ? `Swap ${state.curA} and ${state.curB}` : 'Swap A and B';
    swap.setAttribute('aria-label', label);
    swap.title = label;
  }
  updateRenderEnabled();
  const note = state.starters.find(s =>
    (s.a === state.curA && s.b === state.curB) || (s.a === state.curB && s.b === state.curA));
  const noteEl = $('#pair-note');
  noteEl.textContent = note ? note.note : 'Pick a starter or pairing on the left — or use Free.';
  noteEl.className = note ? 'pair-note' : 'pair-note muted';
  updateStarterSelection();
  if (followCaption) followLeadCaption(note);
}

function setCaptionAuto(text) {
  $('#caption').value = text;
  state.captionEdited = false;
  updateCaptionCount();
  updateRenderEnabled();
}

// Keep the caption in sync with the lead direction: starters have curated
// captions per direction; other pairs get the mechanical draft regenerated.
function followLeadCaption(starter) {
  if (starter) {
    const leadArtist = state.lead === 'a' ? state.curA : state.curB;
    setCaptionAuto(leadArtist === starter.a ? starter.a_lead : starter.b_lead);
    if (!state.lyricsEdited) setLyricsAuto(starter.lyrics || '');
    toast(`arranged caption loaded — ${leadArtist} leads`);
    return;
  }
  if (!state.lyricsEdited) setLyricsAuto('');
  if (state.captionEdited && $('#caption').value.trim()) {
    toast('caption edited — press suggest to re-draft for the new lead');
    return;
  }
  suggestCaption();
}

function renderSlot(which, name) {
  const el = $(`#slot-${which}`);
  const a = name && artistRec(name);
  if (!a) {
    el.innerHTML = `<span class="slot-label">${which.toUpperCase()}</span><div class="slot-empty">pick an artist</div>`;
    return;
  }
  el.innerHTML = `<span class="slot-label">${which.toUpperCase()}</span>
    ${a.has_art && a.slug ? `<img class="slot-art" src="/art/${encodeURIComponent(a.slug)}.jpg" alt="">` : `<div class="slot-art fx-mono">${esc(initials(a.artist))}</div>`}
    <div class="slot-meta">
      <span class="slot-role"></span>
      <div class="slot-name">${esc(a.artist)}</div>
      <div class="slot-style muted">${esc(a.style || '')}</div>
    </div>`;
}

async function suggestCaption() {
  if (!state.curA || !state.curB) return toast('pick both artists first');
  const d = await api('/api/fusion/suggest', {
    method: 'POST', body: JSON.stringify({ a: state.curA, b: state.curB, lead: state.lead }) });
  setCaptionAuto(d.draft);
}

function setLyricsAuto(text) {
  $('#lyrics').value = text || '';
  state.lyricsEdited = false;
  updateVocalsNote();
  updateLyricsCount();
}

function lyricsSummary(v) {
  const lines = v.split('\n').filter(l => l.trim() && !l.trim().startsWith('[')).length;
  return v.trim() ? `${lines} sung lines · ${v.trim().length} chars` : '';
}

function updateLyricsCount() {
  const el = $('#lyrics-count');
  if (!el) return;
  const v = $('#lyrics').value;
  const txt = lyricsSummary(v);
  el.textContent = txt;
  el.className = 'fx-count muted small';
  const dlgCount = $('#lyrics-dialog-count');
  if (dlgCount) dlgCount.textContent = txt;
  const dlgInput = $('#lyrics-dialog-input');
  if (dlgInput && dlgInput.value !== v) dlgInput.value = v;
  const dlgHint = $('#lyrics-dialog-hint');
  const inlineHint = $('#lyrics-hint');
  if (dlgHint && inlineHint) dlgHint.textContent = inlineHint.textContent;
}

async function writeLyrics() {
  if (!state.curA || !state.curB) return toast('pick both artists first');
  const btn = $('#lyrics-btn'), hint = $('#lyrics-hint');
  btn.disabled = true;
  hint.textContent = 'writing with qwen4…';
  try {
    const d = await api('/api/fusion/lyrics', {
      method: 'POST', body: JSON.stringify({
        a: state.curA, b: state.curB, lead: state.lead,
        duration_sec: parseInt($('#dur-input').value, 10),
        caption: $('#caption').value.trim(), force_llm: true,
      }) });
    setLyricsAuto(d.lyrics);
    const sung = d.lyrics.split('\n').filter(l => l.trim() && !l.trim().startsWith('[')).length;
    hint.textContent = d.source === 'llm' ? d.model
      : d.source === 'starter' ? 'curated lyrics' : 'draft (llm unavailable)';
    if (d.error) toast('llm failed (' + d.error + ') — mechanical draft used');
  } catch (e) {
    hint.textContent = e.message;
    toast('lyrics failed: ' + e.message);
  } finally {
    btn.disabled = false;
  }
}

function updateVocalsNote() {
  const n = $('#vocals-note');
  if (!n) return;
  const has = $('#lyrics').value.trim().length > 0;
  n.textContent = has ? 'Vocals' : 'Instrumental';
  n.className = has ? 'fx-vocals on' : 'fx-vocals off';
}

function updateCaptionCount() {
  const n = $('#caption').value.trim().length;
  const el = $('#caption-count');
  el.textContent = `${n} chars · ideal 200–450`;
  el.className = 'fx-count ' + (n > 0 && (n < 200 || n > 450) ? 'warn-text small' : 'muted small');
}

function duplicateActiveDraft() {
  const cap = ($('#caption')?.value || '').trim();
  const label = ($('#render-label')?.value || '').trim();
  return state.jobs.some(j => j && j.kind === 'music' &&
    (j.status === 'queued' || j.status === 'rendering') &&
    j.a === state.curA && j.b === state.curB &&
    (j.caption || '') === cap && (j.label || '') === label);
}

function updateRenderEnabled() {
  const btn = $('#render-btn');
  if (!btn) return;
  const ready = !!($('#caption').value.trim() && state.curA && state.curB);
  const busy = !!(state.fxSubmitting || (state.fxRunningIds || []).length);
  const dup = !busy && duplicateActiveDraft();
  btn.disabled = !ready || busy || dup;
  btn.title = busy
    ? 'A render is already queued — wait for it to finish or cancel it from the Queue'
    : (dup ? 'An identical render is already queued or rendering — wait or cancel it in the Queue' : '');
  btn.setAttribute('aria-busy', (busy || dup) ? 'true' : 'false');
}

// Single source of truth for the duration control: slider, presets and the
// initial render all go through here so the long-render warning and the
// highlighted preset can never drift apart (the old preset buttons skipped
// the hint update entirely).
function applyDuration(value) {
  let d = parseInt(value, 10);
  if (!Number.isFinite(d)) return;
  d = Math.min(600, Math.max(15, d));
  const input = $('#dur-input');
  if (String(input.value) !== String(d)) input.value = d;
  $('#dur-val').textContent = d;
  $$('.fx-preset').forEach(b => b.classList.toggle('active', String(b.dataset.d) === String(d)));
  const hint = $('#render-hint');
  if (d > 300) hint.textContent = `Long render: ~${d}s of audio takes roughly ${Math.round(d * 3.1 / 60)}-${Math.round(d * 4 / 60)} min wall time (measured RTF ~3.1 at 480s) and blocks the single music slot until done.`;
  else if (hint.textContent.startsWith('Long render')) hint.textContent = '';
}

/* --------------------------------------- fusion in-place render result */

function fxMeta(job) {
  const bits = [];
  if (job.duration_sec) bits.push(fmtElapsed(job.duration_sec));
  if (job.seed != null) bits.push(`seed ${job.seed}`);
  if (job.a && job.b) bits.push(`${job.a} × ${job.b}`);
  return bits.join(' · ');
}

// Build (or skip) the in-place result card for the job queued from the
// Fusion tab. Rebuilds only when the job id or status actually changed — the
// 2.5s poll must never destroy a playing <audio>. Active statuses update only
// the elapsed text in place (see updateFxResult).
function renderFxResult(job) {
  const box = $('#fx-result');
  if (!box) return;
  // Other Fusion-queued jobs waiting behind the shown card. Keep the active
  // render on screen and list follow-ups instead of clobbering its progress
  // when another track is queued from the Fusion tab.
  const pending = state.fxJobIds
    .filter(id => id !== job.id)
    .map(id => {
      const j = state.jobs.find(x => x.id === id);
      if (!j) return 'queued render';
      if (j.status !== 'queued') return null;
      return j.label || j.title || `${j.a || ''} × ${j.b || ''}`.trim() || 'queued render';
    })
    .filter(Boolean);
  const pendingHtml = pending.length
    ? `<div class="fx-res-queued">${pending.length} more queued — ${esc(pending.join(', '))}</div>` : '';
  const sig = [job.status, job.cover_url || '', job.wall_s || 0,
    job.cover_status || '', state.radio.ids.includes(job.id) ? 'in' : 'out',
    pending.join('|')].join('|');
  if (box.dataset.jobId === job.id && box.dataset.sig === sig) return;
  box.dataset.jobId = job.id;
  box.dataset.status = job.status;
  box.dataset.sig = sig;
  const elapsed = fmtElapsed((Date.now() / 1000) - (job.started || job.created));
  if (job.status === 'queued' || job.status === 'rendering') {
    box.innerHTML = `
      <div class="fx-card fx-res-card active">
        <div class="fx-res-head">
          <span class="add-spin" aria-hidden="true"></span>
          <strong>${job.status === 'queued' ? 'Queued — waiting for the music slot' : 'Rendering…'}</strong>
          <span class="fx-res-elapsed">${elapsed}</span>
        </div>
        <div class="fx-res-meta">${esc(fxMeta(job))}</div>
        ${pendingHtml}
        <div class="fx-indet"><div></div></div>
        <div class="fx-res-actions">
          <button type="button" class="fx-ghost fx-res-open">Open in Queue</button>
          <button type="button" class="fx-ghost fx-res-dismiss">Dismiss</button>
        </div>
      </div>`;
  } else if (job.status === 'done') {
    const url = job.url || `/api/audio/${encodeURIComponent(job.id)}.mp3`;
    const mono = `<div class="fx-res-art fx-mono" hidden>${esc(initials(job.a || job.b || jobTitle(job)))}</div>`;
    const thumb = job.cover_url
      ? `<img class="fx-res-art" src="${esc(job.cover_url)}" alt="">${mono}`
      : `<div class="fx-res-art fx-mono">${esc(initials(job.a || job.b || jobTitle(job)))}</div>`;
    const inPlayer = state.radio.ids.includes(job.id);
    const coverBusy = job.cover_status === 'queued' || job.cover_status === 'rendering';
    box.innerHTML = `
      <div class="fx-card fx-res-card done">
        <div class="fx-res-head">
          <strong class="fx-res-title">${esc(jobTitle(job))}</strong>
          <span class="fx-res-badge">✓ rendered</span>
          <span class="fx-res-elapsed">${job.wall_s >= 1 ? 'took ' + fmtElapsed(job.wall_s) : ''}</span>
        </div>
        <div class="fx-res-body">
          ${thumb}
          <div class="fx-res-meta">${esc(fxMeta(job))}</div>
        </div>
        ${pendingHtml}
        <audio controls preload="metadata" src="${esc(url)}"></audio>
        <div class="fx-res-actions">
          <button type="button" class="primary fx-res-add" data-id="${esc(job.id)}"${inPlayer ? ' disabled' : ''}>${inPlayer ? 'In player' : 'Add to player'}</button>
          <button type="button" class="fx-ghost fx-res-cover" data-id="${esc(job.id)}"${coverBusy ? ' disabled' : ''}>${coverBusy ? 'cover…' : 'Re-roll cover'}</button>
          <button type="button" class="fx-ghost fx-res-open">Open in Queue</button>
          <button type="button" class="fx-ghost fx-res-dismiss">Dismiss</button>
        </div>
      </div>`;
    const coverImg = box.querySelector('img.fx-res-art');
    if (coverImg) coverImg.onerror = () => {
      coverImg.hidden = true;
      const ph = box.querySelector('div.fx-res-art.fx-mono');
      if (ph) ph.hidden = false;
    };
  } else if (job.status === 'failed') {
    box.innerHTML = `
      <div class="fx-card fx-res-card failed">
        <div class="fx-res-head"><strong>Render failed</strong></div>
        <div class="job-error">${esc(job.error || 'render failed')}</div>
        ${pendingHtml}
        <div class="fx-res-actions">
          <button type="button" class="primary fx-res-retry" data-id="${esc(job.id)}">Try again</button>
          <button type="button" class="fx-ghost fx-res-open">Open in Queue</button>
          <button type="button" class="fx-ghost fx-res-dismiss">Dismiss</button>
        </div>
      </div>`;
  } else {
    return; // unknown status — leave the previous card alone
  }
  box.classList.remove('hidden');
}

// Poll-driven refresh of the result card: skip while the job is outside the
// polling window, carry a playing <audio> across any rebuild, and tick the
// elapsed clock in place for active statuses.
function updateFxResult(force) {
  const box = $('#fx-result');
  if (!box) return;
  if (state.fxDismissed) { box.classList.add('hidden'); return; }
  if (!state.fxJobIds.length && !state.fxJobId) { box.classList.add('hidden'); return; }
  const tracked = state.fxJobIds
    .map(id => state.jobs.find(j => j.id === id))
    .filter(Boolean);
  let job = null;
  if (tracked.length) {
    // keep showing the render in flight; queued follow-ups are listed in the
    // card instead of replacing it. When nothing is active, show the most
    // recently queued finished/failed job.
    job = tracked.find(j => j.status === 'rendering')
      || tracked.find(j => j.status === 'queued')
      || tracked[tracked.length - 1];
  } else if (state.fxJobId) {
    job = state.jobs.find(j => j.id === state.fxJobId) || null;
  }
  if (!job) return; // older than the 200-job window — keep whatever is showing
  state.fxJobId = job.id;
  if (force) delete box.dataset.jobId;
  const playing = box.querySelector('audio');
  const wasPlaying = playing && !playing.paused && playing.currentTime > 0;
  const src = playing ? playing.getAttribute('src') : null;
  renderFxResult(job);
  if (job.status === 'queued' || job.status === 'rendering') {
    const el = box.querySelector('.fx-res-elapsed');
    if (el) el.textContent = fmtElapsed((Date.now() / 1000) - (job.started || job.created));
  }
  if (wasPlaying && playing) {
    const slot = [...box.querySelectorAll('audio')].find(a => a.getAttribute('src') === src);
    if (slot) slot.replaceWith(playing);
    else playing.pause();
  }
}

function pruneFxRunning() {
  const now = Date.now();
  const seen = state.fxQueuedAt || (state.fxQueuedAt = {});
  state.fxRunningIds = (state.fxRunningIds || []).filter(id => {
    const j = state.jobs.find(x => x.id === id) || state.historyJobs.find(x => x.id === id);
    if (j) {
      if (j.status === 'queued' || j.status === 'rendering') return true;
      delete seen[id];
      return false;
    }
    // just submitted: wait for the next poll to confirm; a job vanished by
    // another tab/session should not wedge the button forever
    if (now - (seen[id] || 0) < 15000) return true;
    delete seen[id];
    return false;
  });
}

function forgetFxJob(id) {
  state.fxRunningIds = (state.fxRunningIds || []).filter(x => x !== id);
  delete (state.fxQueuedAt || {})[id];
  state.fxJobIds = (state.fxJobIds || []).filter(x => x !== id);
  if (state.fxJobId === id) state.fxJobId = state.fxJobIds[state.fxJobIds.length - 1] || null;
  if (!state.fxJobId && !state.fxJobIds.length) {
    state.fxDismissed = true;
    const box = $('#fx-result');
    if (box) {
      box.innerHTML = '';
      box.classList.add('hidden');
      delete box.dataset.jobId;
      delete box.dataset.status;
    }
  } else {
    state.fxDismissed = false;
    updateFxResult(true);
  }
  updateRenderEnabled();
}

function dismissFxResult() {
  state.fxDismissed = true;
  state.fxJobId = null;
  state.fxJobIds = [];
  const box = $('#fx-result');
  if (box) {
    box.innerHTML = '';
    box.classList.add('hidden');
    delete box.dataset.jobId;
    delete box.dataset.status;
  }
}

// "Try again" on a failed render: re-POST the exact body that failed.
async function retryFxRender() {
  const body = state.fxBody;
  if (!body) return toast('nothing to retry — queue a new render');
  if (state.fxSubmitting || (state.fxRunningIds || []).length) return;
  state.fxSubmitting = true;
  updateRenderEnabled();
  try {
    const d = await api('/api/jobs/music', { method: 'POST', body: JSON.stringify(body) });
    state.fxJobIds = [d.job_id];
    state.fxJobId = d.job_id;
    state.fxRunningIds = [d.job_id];
    state.fxQueuedAt[d.job_id] = Date.now();
    state.fxBody = body;
    state.fxDismissed = false;
    renderFxResult({
      id: d.job_id, kind: 'music', status: 'queued', created: Date.now() / 1000,
      duration_sec: body.duration_sec, seed: body.seed,
      a: state.curA, b: state.curB, lead: state.lead, label: body.label,
    });
    toast('render queued');
    startPolling(true);
  } catch (e) { toast('queue failed: ' + e.message); }
  finally { state.fxSubmitting = false; updateRenderEnabled(); }
}

/* ---------------------------------------------------------------- covers */

async function genCover() {
  const body = {
    a_slug: $('#cover-a').value, b_slug: $('#cover-b').value,
    prompt: $('#cover-prompt').value.trim() || undefined,
    seed: parseInt($('#cover-seed').value, 10) || 42,
    steps: parseInt($('#cover-steps').value, 10),
  };
  if (!body.a_slug || !body.b_slug) return toast('pick two artists');
  $('#cover-btn').disabled = true;
  try {
    const d = await api('/api/jobs/cover', { method: 'POST', body: JSON.stringify(body) });
    $('#cover-hint').textContent = `queued as ${d.job_id} — watch the Queue tab`;
    toast('cover queued');
    startPolling(true);
  } catch (e) {
    $('#cover-hint').textContent = e.message;
    toast('cover failed: ' + e.message);
  } finally { $('#cover-btn').disabled = false; }
}

/* --------------------------------------------------------- attribution */

const LINK_FIELDS = [['homepage', 'homepage'], ['wikipedia', 'wikipedia'], ['wikidata', 'wikidata'],
                     ['bandcamp', 'bandcamp'], ['youtube', 'youtube'], ['soundcloud', 'soundcloud']];

function linksHtml(links) {
  if (!links) return '';
  const chips = [];
  for (const [key, label] of LINK_FIELDS) {
    const u = links[key];
    // link values come from MusicBrainz url-rels: render an anchor only for
    // http(s) URLs — javascript:/data:/etc. are skipped, never href'd
    if (u && /^https?:\/\//i.test(String(u).trim()))
      chips.push(`<a class="chip link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`);
  }
  if (!chips.length) return '';
  return `<div class="chip-row">${chips.join('')}</div>`;
}

// Resolve a display name (a plain artist, a comma credit, or a polluted credit
// string) into member blocks for the attribution UI. Never throws: unknown
// components become name-only stubs. A component resolves against the catalog
// (state.byName) first, then against the credit's sidecar members (backfill
// fetched per-member links for credits whose components aren't roster records).
function artistAttribution(name) {
  const n = String(name ?? '').trim();
  if (!n) return { name: n, members: [] };
  const rec = artistRec(n);
  const sideMembers = rec && Array.isArray(rec.members) ? rec.members : [];
  const block = comp => {
    const r = artistRec(comp);
    const m = sideMembers.find(x => x && x.artist &&
      String(x.artist).toLowerCase() === String(comp).toLowerCase()) || null;
    return {
      name: (r && r.artist) || comp,
      style: (r && r.style) || '',
      about: (r && r.about) || (m && m.about) || '',
      links: (r && r.links) || (m && m.links) || {},
      known: !!r,
    };
  };
  if (n.includes(',')) {
    return { name: n, rec, members: n.split(',').map(s => s.trim()).filter(Boolean).map(block) };
  }
  return { name: n, rec, members: [block(n)] };
}

/* ----------------------------------------------------------------- jobs */

function startPolling(immediate) {
  if (immediate) pollJobs();
  if (state.pollTimer) return;
  schedulePoll();
}

// adaptive cadence: 2.5 s while any job is queued/rendering, 15 s once all idle.
// Self-rescheduling timeout chain (not setInterval) so the interval can change
// between polls; the signature guards in renderJobs/renderCoverResults still do
// all the "rebuild only on real change" work, so playback survives re-renders.
function schedulePoll() {
  if (state.pollTimer) clearTimeout(state.pollTimer);
  const active = state.jobs.some(j => j.status === 'queued' || j.status === 'rendering');
  state.pollTimer = setTimeout(() => { state.pollTimer = null; pollJobs(); }, active ? 2500 : 15000);
}

async function pollJobs() {
  try {
    const data = await api('/api/jobs?meta=1');
    if (Array.isArray(data)) {
      state.jobs = data;
      state.jobsMeta = { total: data.length, hidden: 0 };
    } else {
      state.jobs = data.jobs || [];
      state.jobsMeta = { total: data.total ?? state.jobs.length, hidden: data.hidden || 0 };
    }
  } catch {
    schedulePoll(); // fetch failed — keep the cadence alive
    return;
  }
  const active = state.jobs.filter(j => j.status === 'queued' || j.status === 'rendering');
  $('#queue-badge').textContent = active.length;
  $('#queue-badge').classList.toggle('hidden', !active.length);
  const h = $('#header-jobs');
  if (active.length) {
    const j = active[0];
    const el = j.started ? fmtElapsed((Date.now() / 1000) - j.started) : '…';
    h.textContent = `${j.kind === 'music' ? '♪' : '▣'} ${j.status} ${el}`;
  } else h.textContent = '';
  pruneFxRunning();
  if (state.historyJobs.length) {
    const freshIds = new Set(state.jobs.map(j => j.id));
    state.historyJobs = state.historyJobs.filter(h =>
      !(h && (h.status === 'queued' || h.status === 'rendering') && !freshIds.has(h.id)));
  }
  renderJobs();
  updateFxResult();
  updateRenderEnabled();
  renderCoverResults();
  // the finished-music set changed? That is the only time /api/library can
  // differ — fetch it then, not on every 2.5 s poll (covers are included so a
  // late mashup cover still shows up in the lists)
  const dsig = state.jobs
    .filter(j => j.kind === 'music' && j.status === 'done')
    .map(j => j.id + ':' + (j.cover_url || ''))
    .sort()
    .join('|');
  if (dsig !== state.librarySig) {
    state.librarySig = dsig;
    try { await loadLibrary(); } catch { /* library refresh is best-effort */ }
  }
  if (state.activeTab === 'library') loadRadio();
  // deferred apply: a publish or reorder while radioDirty keeps the inline
  // player in sync — the poll applies the fresh export in place
  if (state.activeTab === 'radio' && state.radioDirty) applyRadioUpdate();
  if (state.pendingJob) {
    const j = state.jobs.find(x => x.id === state.pendingJob);
    if (j) { openJobModal(j); state.pendingJob = null; }
    else if (state.jobs.length) {
      // published id outside the 200-newest window: fetch it once; openJobById
      // toasts on a genuine 404 instead of silently dropping the deep link
      const pid = state.pendingJob;
      state.pendingJob = null;
      openJobById(pid);
    }
  }
  schedulePoll();
}

function artistSlug(name) {
  // the catalog's own slug — the single source of truth for art paths. A name
  // that is not in the catalog (polluted credit strings, one-off typos) resolves
  // to '' so callers skip the art request instead of fabricating a 404 URL.
  const a = artistRec(name);
  return a && a.slug ? a.slug : '';
}

function jobArt(name) {
  const a = artistRec(name);
  const s = artistSlug(name);
  return a && s && a.has_art ? `/art/${encodeURIComponent(s)}.jpg` : '';
}

function jobStyle(name) {
  const a = artistRec(name);
  return a && a.style ? a.style : '';
}

function jobTime(ts) {
  if (!ts) return '';
  return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function musicJobCard(j, badge, el, wall) {
  const a = j.a || '', b = j.b || '';
  const lyricText = (j.lyrics || '').trim();
  const sungLines = lyricText ? lyricText.split('\n').filter(l => l.trim() && !l.trim().startsWith('[')).length : 0;
  const vocalChip = lyricText
    ? `<button class="chip vocal chip-lyrics" data-id="${j.id}" title="open the track's details — jumps to the lyrics">♪ vocals · ${sungLines} line${sungLines === 1 ? '' : 's'}</button>`
    : '<span class="chip">instrumental</span>';
  const capLen = (j.caption || '').trim().length;
  const captionChip = capLen
    ? `<button class="chip chip-caption" data-id="${j.id}" title="open the track's details — jumps to the caption">caption · ${capLen} char${capLen === 1 ? '' : 's'}</button>`
    : '';
  // jobArt() is '' for names that aren't in the catalog (polluted credits) or
  // that have no art on disk — skip the <img> in that case so we never fire a
  // broken-image request (onerror removes the element as belt-and-braces).
  const artA = jobArt(a), artB = jobArt(b);
  const coverHtml = j.cover_url
    ? `<img class="job-cover" src="${j.cover_url}" loading="lazy" alt="mashup cover">`
    : `<div class="job-cover-ph">${a && b && artA && artB ? `<img class="job-art" src="${artA}" loading="lazy" alt=""><img class="job-art" src="${artB}" loading="lazy" alt="">` : '♪'}</div>`;
  const coverBadge = j.cover_status === 'rendering' ? '<span class="job-cover-badge">cover…</span>'
    : j.cover_status === 'failed' ? `<span class="job-cover-badge err" title="${esc(j.cover_error || '')}">no cover</span>` : '';
  const aDisp = artistName(a), bDisp = artistName(b);
  const pairHtml = a && b ? `
      <div class="job-pair">
        <span class="jp-artist ${j.lead === 'a' ? 'lead' : ''}">${artA ? `<img class="job-art" src="${artA}" loading="lazy" alt="">` : ''}<span><b>${esc(aDisp)}</b>${j.lead === 'a' ? ' <span class="lead-mark">leads</span>' : ''}</span></span>
        <span class="jp-x">×</span>
        <span class="jp-artist ${j.lead === 'b' ? 'lead' : ''}">${artB ? `<img class="job-art" src="${artB}" loading="lazy" alt="">` : ''}<span><b>${esc(bDisp)}</b>${j.lead === 'b' ? ' <span class="lead-mark">leads</span>' : ''}</span></span>
      </div>
      <div class="job-styles muted small">${esc(jobStyle(a))}${jobStyle(a) && jobStyle(b) ? ' × ' : ''}${esc(jobStyle(b))}</div>` : '';
  const title = j.label ? esc(j.label) : (j.title ? esc(j.title) : (a && b ? `${esc(aDisp)} × ${esc(bDisp)}` : 'music'));
  return `<article class="job music ${j.status}" data-id="${esc(j.id)}">
    <div class="job-cover-wrap">${coverHtml}${coverBadge}</div>
    <div class="job-body">
      <div class="job-head">
        <span class="job-kind">${title}</span>
        <span class="job-status ${j.status}">${badge}${el ? ' · ' + el : ''}${wall}</span>
      </div>
      ${pairHtml}
      <div class="job-params">
        ${vocalChip}
        ${captionChip}
        <span class="chip">dur ${fmtElapsed(j.duration_sec)}</span>
        <span class="chip">seed ${j.seed}</span>
        <span class="chip">steps ${j.steps ?? 15}</span>
        ${j.created ? `<span class="chip">queued ${jobTime(j.created)}</span>` : ''}
        <span class="job-id muted">${j.id}</span>
      </div>
      ${j.error ? `<div class="job-error">${esc(j.error)}</div>` : ''}
      <div class="job-actions">
        ${j.status === 'done' && j.url ? `<a class="small" href="${j.url}" download>download wav</a> <a class="small" href="${j.url.replace(/\.wav$/, '.mp3')}" download>download mp3</a>` : ''}
        ${j.status === 'done' ? `<button class="small job-reroll" data-id="${esc(j.id)}" title="write a new cover prompt and draw a fresh cover"${j.cover_status === 'rendering' || j.cover_status === 'queued' ? ' disabled' : ''}>${j.cover_status === 'rendering' || j.cover_status === 'queued' ? 'cover…' : 're-roll cover'}</button>` : ''}
        <button class="small job-detail" data-id="${j.id}" title="everything used to make this track">details</button>
        ${j.status === 'failed' ? `<button class="small retry" data-id="${j.id}">retry</button>` : ''}
        ${j.status === 'done' || j.status === 'failed' || j.status === 'queued' ? `<button class="small danger del-job" data-id="${esc(j.id)}" title="${j.status === 'queued' ? 'delete this queued render before it starts' : 'delete job and its files'}">delete</button>` : ''}
      </div>
    </div>
  </article>`;
}

function coverJobCard(j, badge, el, wall) {
  const img = j.status === 'done' && j.url
    ? `<a href="${j.url}" download><img class="job-cover" src="${j.url}" loading="lazy" alt="cover"></a>`
    : `<div class="job-cover-ph single">▣</div>`;
  return `<article class="job cover ${j.status}" data-id="${esc(j.id)}">
    <div class="job-cover-wrap">${img}</div>
    <div class="job-body">
      <div class="job-head">
        <span class="job-kind">cover · ${esc(j.a_slug)} × ${esc(j.b_slug)}</span>
        <span class="job-status ${j.status}">${badge}${el ? ' · ' + el : ''}${wall}</span>
      </div>
      <div class="job-params">
        <span class="chip">seed ${j.seed}</span>
        <span class="chip">${j.steps} steps</span>
        ${j.created ? `<span class="chip">queued ${jobTime(j.created)}</span>` : ''}
        <span class="job-id muted">${j.id}</span>
      </div>
      ${j.error ? `<div class="job-error">${esc(j.error)}</div>` : ''}
      <details class="job-details"><summary>prompt</summary><div class="job-caption">${esc(j.prompt || '')}</div></details>
      ${j.status === 'done' && j.url ? `<div class="job-actions"><a class="small" href="${j.url}" download>download</a></div>` : ''}
      <div class="job-actions">
        <button class="small job-detail" data-id="${j.id}" title="everything used to make this cover">details</button>
        ${j.status === 'failed' ? `<button class="small retry" data-id="${j.id}">retry</button>` : ''}
        ${j.status === 'failed' || j.status === 'done' || j.status === 'queued' ? `<button class="small danger del-job" data-id="${esc(j.id)}" title="${j.status === 'queued' ? 'delete this queued cover before it starts' : 'delete job and its file'}">delete</button>` : ''}
      </div>
    </div>
  </article>`;
}

function jobCard(j) {
  // live elapsed only while the job is in flight; finished jobs show final wall time only
  const active = j.status === 'queued' || j.status === 'rendering';
  const el = active ? fmtElapsed((Date.now() / 1000) - (j.started || j.created)) : '';
  const wall = j.wall_s ? ` · took ${fmtElapsed(j.wall_s)}` : '';
  const badge = { queued: 'queued', rendering: 'rendering', done: 'done', failed: 'failed' }[j.status] || j.status;
  return j.kind === 'cover' ? coverJobCard(j, badge, el, wall) : musicJobCard(j, badge, el, wall);
}

function jobSig(j) {
  return [j.id, j.status, j.wall_s || '', j.error ? 1 : 0, j.url || '',
    j.duration_sec ?? '', j.seed ?? '', j.steps ?? '', j.label || '', j.title || '', j.lead || '',
    j.a || '', j.b || '', j.cover_status || '', j.cover_url || '',
    (j.caption || '').length, (j.lyrics || '').length, j.a_slug || '', j.b_slug || ''].join(':');
}

function updateJobCard(card, j) {
  const st = card.querySelector('.job-status');
  if (!st) return;
  const active = j.status === 'queued' || j.status === 'rendering';
  const el = active ? fmtElapsed((Date.now() / 1000) - (j.started || j.created)) : '';
  const wall = j.wall_s ? ` · took ${fmtElapsed(j.wall_s)}` : '';
  const badge = { queued: 'queued', rendering: 'rendering', done: 'done', failed: 'failed' }[j.status] || j.status;
  st.textContent = `${badge}${el ? ' · ' + el : ''}${wall}`;
  st.className = `job-status ${j.status}`;
}

function findJob(id) {
  if (id == null) return null;
  return state.jobs.find(x => x.id === id) || state.historyJobs.find(x => x.id === id) || null;
}

function syncQueueSeg() {
  $$('#queue-seg button').forEach(b => b.classList.toggle('active', b.dataset.qf === state.queueFilter));
}

function queueVisible() {
  const q = (state.queueSearch || '').trim();
  const merged = AIQueueView.mergeJobs(state.jobs, state.historyJobs);
  if (q) {
    const flat = AIQueueView.searchJobs(merged, q, nameForSlug);
    return { mode: 'search', flat, sections: null, loaded: merged.length };
  }
  if (state.queueFilter === 'all') {
    return { mode: 'all', flat: merged, sections: null, loaded: merged.length };
  }
  const sections = AIQueueView.opsView(state.jobs);
  const flat = [...sections.active, ...sections.failed, ...sections.recent];
  return { mode: 'ops', flat, sections, loaded: state.jobs.length };
}

function updateQueueNote(view) {
  const hn = $('#job-history-note');
  if (!hn) return;
  const total = state.jobsMeta.total || 0;
  let text = '';
  if (view.mode === 'ops') {
    if (total > view.flat.length) {
      text = `${total} jobs total — Queue shows active renders, recent failures and the last ${AIQueueView.RECENT_MAX} completions. Finished music lives in Library, covers in Covers.`;
    }
  } else if (view.mode === 'all') {
    if (state.historyLoading) text = 'Loading older jobs…';
    else if (!state.historyComplete) text = `showing the newest ${view.flat.length} of ${total} jobs`;
  } else if (view.mode === 'search') {
    const hasOlder = total > state.jobs.length;
    text = `across ${view.loaded} loaded jobs` +
      (hasOlder && !state.historyComplete ? ' — open All history to include older jobs' : '');
  }
  hn.classList.toggle('hidden', !text);
  hn.textContent = text;
}

async function loadAllHistory(force = false) {
  if (state.historyLoading) return;
  if (!state.jobs.length && !(state.jobsMeta.total || 0)) { renderJobs(); return; }
  if (state.historyComplete && !force) { renderJobs(); return; }
  state.historyLoading = true;
  renderJobs();
  try {
    let off = 200;
    let total = state.jobsMeta.total || 0;
    const older = [];
    while (off < total && off < 5000) {
      const d = await api('/api/jobs?meta=1&limit=200&offset=' + off);
      const batch = Array.isArray(d) ? d : (d.jobs || []);
      older.push(...batch);
      if (d && typeof d.total === 'number') total = d.total;
      if (!batch.length) break;
      off += 200;
    }
    state.historyJobs = older;
    state.historyComplete = off >= total || off >= 5000;
  } catch (e) {
    toast('history load failed: ' + e.message);
  } finally {
    state.historyLoading = false;
    renderJobs();
  }
}

function renderJobs() {
  const list = $('#job-list');
  if (!list) return;
  const view = queueVisible();
  updateQueueNote(view);
  if (!state.jobs.length) {
    if (list.dataset.sig !== 'empty') {
      list.innerHTML = '<p class="muted">No jobs yet. Queue a render from the Fusion or Covers tab.</p>';
      list.dataset.sig = 'empty';
    }
    return;
  }
  const flat = view.flat;
  if (!flat.length) {
    const q = (state.queueSearch || '').trim();
    const msg = view.mode === 'search'
      ? `<p class="muted">No jobs match “${esc(q)}” <button type="button" class="small queue-clear">Clear search</button></p>`
      : '<p class="muted">No jobs in this view.</p>';
    const esig = 'empty-view|' + view.mode + '|' + state.queueSearch;
    if (list.dataset.sig !== esig || list.querySelectorAll('.job').length) {
      list.innerHTML = msg;
      list.dataset.sig = esig;
    }
    return;
  }
  // The 2.5s poll must never rebuild the DOM under a playing <audio> element:
  // rebuild only when the viewed jobs/state actually change, update the live
  // clock in place otherwise, and carry live audio elements across rebuilds.
  const keep = [...list.querySelectorAll('audio')].filter(a => !a.paused && a.currentTime > 0);
  const sec = view.sections ? [
    view.sections.active.length, view.sections.failed.length,
    view.sections.failedExtra, view.sections.recent.length
  ].join(',') : '';
  const sig = [view.mode, state.queueSearch, state.historyLoading ? '1' : '0', sec]
    .concat(flat.map(jobSig)).join('|');
  if (list.dataset.sig !== sig || list.querySelectorAll('.job').length !== flat.length) {
    let html = '';
    if (view.mode === 'ops') {
      const s = view.sections;
      if (s.active.length) {
        html += `<div class="job-section-head"><h3>Active <span class="badge">${s.active.length}</span></h3></div>` +
          s.active.map(jobCard).join('');
      }
      if (s.failed.length) {
        html += `<div class="job-section-head"><h3>Recent failures</h3>` +
          (s.failedExtra ? `<span class="muted small">+${s.failedExtra} older — <button type="button" class="small linklike queue-goto" data-goto="all">All history</button></span>` : '') +
          `</div>` + s.failed.map(jobCard).join('');
      }
      if (s.recent.length) {
        html += `<div class="job-section-head"><h3>Recently finished</h3>` +
          `<span class="job-section-links">` +
          `<button type="button" class="small linklike queue-goto" data-goto="library">Library →</button>` +
          `<button type="button" class="small linklike queue-goto" data-goto="covers">Covers →</button>` +
          `</span></div>` + s.recent.map(jobCard).join('');
      }
    } else {
      if (view.mode === 'search') {
        html += `<p class="muted small queue-search-count">${flat.length} match${flat.length === 1 ? '' : 'es'} for “${esc((state.queueSearch || '').trim())}”</p>`;
      }
      html += flat.map(jobCard).join('');
    }
    list.innerHTML = html;
    list.dataset.sig = sig;
    $$('.retry', list).forEach(b => b.addEventListener('click', async () => {
      const j = findJob(b.dataset.id);
      if (!j) return;
      const path = j.kind === 'music' ? '/api/jobs/music' : '/api/jobs/cover';
      const body = j.kind === 'music'
        ? { caption: j.caption, lyrics: j.lyrics, duration_sec: j.duration_sec, seed: j.seed, steps: j.steps, label: j.label, a: j.a, b: j.b, lead: j.lead }
        : { a_slug: j.a_slug, b_slug: j.b_slug, prompt: j.prompt, seed: j.seed, steps: j.steps };
      try { await api(path, { method: 'POST', body: JSON.stringify(body) }); toast('re-queued'); pollJobs(); }
      catch (e) { toast('retry failed: ' + e.message); }
    }));
    $$('.del-job', list).forEach(b => b.addEventListener('click', async () => {
      const j = findJob(b.dataset.id);
      if (!j) return;
      const queued = j.status === 'queued';
      const what = j.kind === 'music'
        ? (j.label || `${j.a} × ${j.b}` || j.id)
        : `cover ${nameForSlug(j.a_slug)} × ${nameForSlug(j.b_slug)}`;
      if (!confirm(queued
        ? `Delete queued render ${what}? It has not started yet — nothing will be rendered.`
        : `Delete ${what}? This removes it from the app — a copy stays in the backup library. This cannot be undone.`)) return;
      try {
        await api('/api/jobs/delete', { method: 'POST', body: JSON.stringify({ id: j.id }) });
        clearPlaybackForJob(j.id);
        state.historyJobs = state.historyJobs.filter(x => x.id !== j.id);
        forgetFxJob(j.id);
        state.radioDirty = true;   // a published id may have been pruned from the player
        toast(queued ? 'queued render deleted' : 'deleted');
        pollJobs();
      } catch (e) { toast(queued ? 'cancel failed: ' + e.message : 'delete failed: ' + e.message); }
    }));
    maybeRestorePlayback();
    for (const au of keep) {
      const slot = [...list.querySelectorAll('audio')].find(a => a.getAttribute('src') === au.getAttribute('src'));
      if (slot) slot.replaceWith(au);
      else au.pause();
    }
  } else {
    flat.forEach((j, i) => updateJobCard(list.querySelectorAll('.job')[i], j));
  }
}

function nameForSlug(s) {
  const a = state.artists.find(x => x.slug === s);
  return a ? a.artist : s;
}

// Cover grid entries: manual cover jobs (blends, kind 'cover') AND the covers
// attached to music jobs (mashup covers made at render time / regenerated from
// the job modal's new-cover button). f filters: 'all' | 'blend' | 'mashup'.
function coverEntries(f = 'all') {
  const out = [];
  for (const j of state.jobs) {
    if (j.kind === 'cover') {
      if (f === 'mashup') continue;
      out.push({
        key: j.id, status: j.status, url: j.status === 'done' ? j.url : null, error: j.error,
        title: `${nameForSlug(j.a_slug)} × ${nameForSlug(j.b_slug)}`,
        sub: j.wall_s ? `took ${fmtElapsed(j.wall_s)}` : '',
        id: j.id, kind: 'cover',
        aSlug: j.a_slug, bSlug: j.b_slug,
        aName: nameForSlug(j.a_slug), bName: nameForSlug(j.b_slug),
      });
    } else if (j.kind === 'music' && j.cover_status) {
      if (f === 'blend') continue;
      out.push({
        key: `${j.id}:${j.cover_url || j.cover_status}`, status: j.cover_status,
        url: j.cover_status === 'done' ? j.cover_url : null, error: j.cover_error,
        title: j.a && j.b ? `${j.a} × ${j.b}` : (j.label || j.id),
        sub: `mashup cover${j.cover_wall_s ? ' · ' + fmtElapsed(j.cover_wall_s) : ''}`,
        id: j.id, kind: 'mashup',
        aSlug: artistSlug(j.a), bSlug: artistSlug(j.b),
        aName: j.a || '', bName: j.b || '',
      });
    }
  }
  return out;
}

function renderCoverResults() {
  const grid = $('#cover-grid');
  if (!grid) return;
  const covers = coverEntries(state.coverFilter);
  const sig = [state.coverFilter].concat(covers.map(c => [c.key, c.status, c.url || ''].join(':'))).join('|');
  const empty = covers.length === 0;
  const unchanged = grid.dataset.sig === sig && (empty ? grid.dataset.empty === '1' : grid.children.length === covers.length);
  if (unchanged) return; // same DOM, skip rebuild
  grid.dataset.sig = sig;
  grid.dataset.empty = empty ? '1' : '0';
  grid.innerHTML = covers.length ? covers.map(c => `
    <div class="cover-card ${c.status}">
      ${c.status === 'done' && c.url ? `<button class="cover-open" data-url="${esc(c.url)}" data-id="${esc(c.id)}" data-kind="${esc(c.kind)}" data-a-slug="${esc(c.aSlug || '')}" data-b-slug="${esc(c.bSlug || '')}" data-a-name="${esc(c.aName || '')}" data-b-name="${esc(c.bName || '')}" title="open full size"><img src="${esc(c.url)}" loading="lazy" alt=""></button>`
        : c.status === 'failed' ? `<div class="cover-failed">${esc((c.error || 'failed').slice(0, 80))}</div>`
        : `<div class="cover-pending">${esc(c.status)}…</div>`}
      <div class="muted small">${esc(c.title)}${c.sub ? ' · ' + esc(c.sub) : ''}</div>
    </div>`).join('') : '<p class="muted">Nothing generated yet.</p>';
}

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

async function openJobById(id) {
  let j = findJob(id);
  if (!j) {
    try { j = await api('/api/jobs/' + encodeURIComponent(id)); } catch { j = null; }
  }
  if (!j || j.id === undefined) return toast('job not found: ' + id);
  openJobModal(j);
}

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

/* ------------------------------------------------------- playback memory */

const PLAY_KEY = 'radio_playback';
let playSaveAt = 0;

function savePlayback(a) {
  try {
    const src = a.getAttribute('src');
    if (!src) return;
    localStorage.setItem(PLAY_KEY, JSON.stringify({
      src, t: a.currentTime, playing: !a.paused, at: Date.now(),
    }));
  } catch { /* storage unavailable */ }
}

function clearPlaybackForJob(jid) {
  try {
    const s = JSON.parse(localStorage.getItem(PLAY_KEY) || 'null');
    if (s && (s.src || '').includes(jid)) localStorage.removeItem(PLAY_KEY);
  } catch { /* ignore */ }
}

// After a page reload the <audio> elements are new; resume the track that was
// playing (position + play state saved in localStorage on timeupdate/play/pause).
function maybeRestorePlayback() {
  if (state.audioRestored) return;
  state.audioRestored = true;
  let s = null;
  try { s = JSON.parse(localStorage.getItem(PLAY_KEY) || 'null'); } catch { return; }
  if (!s || !s.src) return;
  if (Date.now() - (s.at || 0) > 24 * 3600 * 1000) return;
  const au = [...document.querySelectorAll('#fx-result audio, #job-list audio')].find(a => a.getAttribute('src') === s.src);
  if (!au) return;
  const setup = () => {
    try { if (s.t > 0) au.currentTime = s.t; } catch { /* not seekable yet */ }
    if (s.playing) au.play().catch(() => { /* autoplay blocked: position kept */ });
  };
  if (au.readyState >= 1) setup();
  else au.addEventListener('loadedmetadata', setup, { once: true });
}

function sungLineCount(text) {
  return (text || '').split('\n').filter(l => l.trim() && !l.trim().startsWith('[')).length;
}

function jobTitle(j) {
  return j.label || j.title || (j.a && j.b ? `${j.a} × ${j.b}` : j.id);
}

function lyricsHtml(text) {
  const out = [];
  for (const raw of (text || '').split('\n')) {
    const s = raw.trim();
    if (!s) { out.push('<div class="lyr-gap"></div>'); continue; }
    if (s.startsWith('[') && s.endsWith(']')) out.push(`<div class="lyr-section">${esc(s.slice(1, -1))}</div>`);
    else out.push(`<div class="lyr-line">${esc(raw)}</div>`);
  }
  return out.join('');
}

/* ------------------------------------------------------- job detail modal */

function fmtBytes(n) {
  if (!n) return '';
  if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
  if (n >= 1024) return Math.round(n / 1024) + ' KB';
  return n + ' B';
}

function fmtDateTime(ts) {
  if (!ts) return '';
  const d = new Date(ts * 1000);
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' +
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function statCell(k, v) {
  if (v === undefined || v === null || v === '') return '';
  return `<div class="jm-stat"><div class="jm-k">${esc(k)}</div><div class="jm-v">${esc(String(v))}</div></div>`;
}

function openJobModal(j) {
  const isMusic = j.kind !== 'cover';
  const a = j.a || '', b = j.b || '';
  $('#jm-title').textContent = isMusic ? jobTitle(j)
    : `cover · ${nameForSlug(j.a_slug || '')} × ${nameForSlug(j.b_slug || '')}`;
  const subBits = [];
  if (isMusic) {
    if (a && b) subBits.push(`${artistName(a)} × ${artistName(b)}`);
    if (j.lead) subBits.push(`${j.lead === 'a' ? artistName(a) : artistName(b)} leads`);
    if (j.title && j.label) subBits.push(`auto title: ${j.title}`);
  } else {
    subBits.push('FLUX.3 Image Klein multi-reference blend');
  }
  $('#jm-sub').textContent = subBits.join(' · ');

  const coverUrl = isMusic ? j.cover_url : (j.status === 'done' ? j.url : null);
  $('#jm-cover').innerHTML = coverUrl
    ? `<img src="${esc(coverUrl)}" alt="cover">`
    : `<div class="jm-noimg">${isMusic ? (j.cover_status === 'rendering' ? 'cover rendering…' : 'no cover yet') : 'no image'}</div>`;
  if (coverUrl) {
    // cover opens the lightbox, same as the Covers grid (whose delete button
    // knows the kind: blend → /api/jobs/delete, mashup → strip cover only)
    $('#jm-cover img').addEventListener('click', () => openLightbox(coverUrl, j.id,
      isMusic ? 'mashup' : 'cover',
      isMusic ? artistSlug(a) : (j.a_slug || ''),
      isMusic ? artistSlug(b) : (j.b_slug || ''),
      isMusic ? a : nameForSlug(j.a_slug || ''),
      isMusic ? b : nameForSlug(j.b_slug || '')));
  }

  let actions = '';
  if (isMusic && j.status === 'done' && j.url) {
    actions += `<a class="small" href="${j.url}" download>download wav</a> <a class="small" href="${j.url.replace(/\.wav$/, '.mp3')}" download>download mp3</a>`;
  }
  if (isMusic && a && b && j.status === 'done') {
    actions += `<button class="small jm-newcover" title="write a new cover prompt with qwen4 and draw a fresh cover">re-roll cover</button>`;
  }
  if (!isMusic && j.status === 'done' && j.url) actions += `<a class="small" href="${j.url}" download>download png</a>`;
  if (j.status === 'queued') actions += `<button class="small danger jm-cancel" title="delete this queued render before it starts">delete queued render</button>`;
  if (j.status === 'done' || j.status === 'failed') actions += `<button class="small danger jm-delete" title="delete job and its files">delete</button>`;
  $('#jm-actions').innerHTML = actions;
  const nc = $('#jm-actions .jm-newcover');
  if (nc) nc.addEventListener('click', async () => {
    nc.disabled = true;
    await rerollCover(j.id, nc);
    closeJobModal();
  });
  $$('#jm-actions .jm-cancel, #jm-actions .jm-delete').forEach(btn => btn.addEventListener('click', async () => {
    const queued = j.status === 'queued';
    const what = isMusic ? jobTitle(j) : `cover · ${nameForSlug(j.a_slug || '')} × ${nameForSlug(j.b_slug || '')}`;
    if (!confirm(queued
      ? `Delete queued render ${what}? It has not started yet — nothing will be rendered.`
      : `Delete ${what}? This removes it from the app — a copy stays in the backup library. This cannot be undone.`)) return;
    btn.disabled = true;
    try {
      await api('/api/jobs/delete', { method: 'POST', body: JSON.stringify({ id: j.id }) });
      clearPlaybackForJob(j.id);
      state.historyJobs = state.historyJobs.filter(x => x.id !== j.id);
      forgetFxJob(j.id);
      state.radioDirty = true;
      closeJobModal();
      toast(queued ? 'queued render deleted' : 'deleted');
      pollJobs();
    } catch (e) { toast(queued ? 'cancel failed: ' + e.message : 'delete failed: ' + e.message); btn.disabled = false; }
  }));

  const cells = [];
  if (isMusic) {
    cells.push(statCell('duration', j.duration_sec ? `${fmtElapsed(j.duration_sec)} · ${Math.round(j.duration_sec)} s` : ''));
    cells.push(statCell('seed', j.seed));
    cells.push(statCell('steps', j.steps ?? 15));
    cells.push(statCell('lead', j.lead ? `${String(j.lead).toUpperCase()} — ${j.lead === 'a' ? artistName(a) : artistName(b)}` : ''));
    cells.push(statCell('model', 'ACE-Music-V1-Flash (ace-music-flash)'));
    cells.push(statCell('vocals', (j.lyrics || '').trim() ? `${sungLineCount(j.lyrics)} sung lines` : 'instrumental'));
    cells.push(statCell('render wall', j.wall_s ? `${fmtElapsed(j.wall_s)} · ${Math.round(j.wall_s)} s` : ''));
    cells.push(statCell('speed', j.wall_s && j.duration_sec ? `${(j.wall_s / j.duration_sec).toFixed(1)}× realtime` : ''));
    cells.push(statCell('audio size', fmtBytes(j.bytes)));
    cells.push(statCell('cover', j.cover_status === 'done'
      ? `FLUX.3 Klein · 16 steps${j.cover_wall_s ? ' · ' + fmtElapsed(j.cover_wall_s) : ''}${j.cover_bytes ? ' · ' + fmtBytes(j.cover_bytes) : ''}`
      : (j.cover_status || 'none')));
    cells.push(statCell('queued', fmtDateTime(j.created)));
    cells.push(statCell('finished', fmtDateTime(j.finished)));
    cells.push(statCell('lyrics size', (j.lyrics || '').trim() ? `${(j.lyrics || '').trim().length} chars` : ''));
    cells.push(statCell('caption size', j.caption ? `${j.caption.length} chars` : ''));
    cells.push(statCell('job id', j.id));
  } else {
    cells.push(statCell('seed', j.seed));
    cells.push(statCell('steps', j.steps));
    cells.push(statCell('model', 'FLUX.3 Image Klein int8 (distilled) · 1024²'));
    cells.push(statCell('wall', j.wall_s ? `${fmtElapsed(j.wall_s)} · ${Math.round(j.wall_s)} s` : ''));
    cells.push(statCell('size', fmtBytes(j.bytes)));
    cells.push(statCell('queued', fmtDateTime(j.created)));
    cells.push(statCell('comfy prompt', j.comfy_prompt_id));
    cells.push(statCell('job id', j.id));
  }
  $('#jm-stats').innerHTML = cells.join('');

  if (isMusic) {
    // per-side attribution: band style, writeup, link chips; names clickable when known
    const attrSide = (sideName, label) => {
      const att = artistAttribution(sideName);
      const blocks = att.members.map(m => `
        <div class="jm-artist">
          <div class="jm-artist-name">${m.known
            ? `<button class="linklike" data-attr="${esc(m.name)}">${esc(m.name)}</button>`
            : esc(m.name)}</div>
          ${m.style ? `<div class="jm-artist-style">${esc(m.style)}</div>` : ''}
          ${m.about ? `<div class="jm-artist-about">${esc(m.about)}</div>` : ''}
          ${linksHtml(m.links)}
        </div>`).join('');
      return att.members.length
        ? `<div class="jm-side"><span class="jm-side-label">${label}</span>${blocks}</div>` : '';
    };
    const attr = (a ? attrSide(a, 'A') : '') + (b ? attrSide(b, 'B') : '');
    $('#jm-attribution').innerHTML = attr ? `<div class="jm-label">attribution</div>${attr}` : '';
    $$('#jm-attribution [data-attr]').forEach(btn => btn.addEventListener('click', () => {
      closeJobModal();
      openArtist(btn.dataset.attr);
    }));
  } else {
    $('#jm-attribution').innerHTML = '';
  }

  if (isMusic) {
    let capHtml = `<div class="jm-label">caption</div><div class="jm-text">${esc(j.caption || '')}</div>`;
    if (j.cover_prompt_used) {
      capHtml += `<div class="jm-label" style="margin-top:12px">cover prompt</div><div class="jm-text jm-dim">${esc(j.cover_prompt_used)}</div>`;
    }
    $('#jm-caption-wrap').innerHTML = capHtml;
    const lt = (j.lyrics || '').trim();
    $('#jm-lyrics-wrap').innerHTML = '<div class="jm-label">lyrics</div>' +
      (lt ? `<div class="lyrics-scroll">${lyricsHtml(j.lyrics)}</div>` : '<div class="muted">instrumental — no lyrics</div>');
  } else {
    $('#jm-caption-wrap').innerHTML = `<div class="jm-label">prompt</div><div class="jm-text">${esc(j.prompt || '')}</div>`;
    $('#jm-lyrics-wrap').innerHTML = '';
  }
  $('#job-modal').classList.remove('hidden');
  overlayFocus($('#job-modal'), $('#jm-close'));
}

function closeJobModal() {
  const m = $('#job-modal');
  if (!m || m.classList.contains('hidden')) return;
  m.classList.add('hidden');
  overlayClosed(m);
}

function openLightbox(url, id, kind, aSlug, bSlug, aName, bName) {
  $('#lightbox-img').src = url;
  $('#lightbox-dl').href = url;
  const del = $('#lightbox-del');
  del.dataset.id = id || '';
  del.dataset.kind = kind || '';
  del.classList.toggle('hidden', !id);
  const jb = $('#lightbox-job');
  if (jb) {
    jb.dataset.id = id || '';
    jb.classList.toggle('hidden', !id);
  }
  // mashup = the music job's own cover: removing it only strips the image
  // (the track stays). Everything else is a standalone cover job: full delete.
  del.textContent = kind === 'mashup' ? 'remove cover' : 'delete';
  // the two artist covers that were merged into this image
  const figures = [];
  for (const [slug, name] of [[aSlug, aName], [bSlug, bName]]) {
    if (!slug) continue;
    const art = state.artists.find(x => x.slug === slug);
    if (art && !art.has_art) continue;
    figures.push(`<figure><img src="/art/${encodeURIComponent(slug)}.jpg" alt="${esc(name || slug)}" loading="lazy"><figcaption>${esc(name || slug)}</figcaption></figure>`);
  }
  const box = $('#lightbox-sources');
  box.innerHTML = figures.join('');
  box.classList.toggle('hidden', !figures.length);
  $('#lightbox .lightbox-inner').classList.toggle('no-src', !figures.length);
  $('#lightbox').classList.remove('hidden');
  overlayFocus($('#lightbox'), $('#lightbox-close'));
}

function closeLightbox() {
  const m = $('#lightbox');
  if (!m || m.classList.contains('hidden')) return;
  m.classList.add('hidden');
  overlayClosed(m);
}

/* -------------------------------------------------------------- UI bind */

function switchTab(name) {
  state.activeTab = name;
  window.RADIO_TAB_ACTIVE = (name === 'radio');
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  $$('.tabpage').forEach(p => p.classList.toggle('hidden', p.id !== 'tab-' + name));
  if (name === 'queue') pollJobs();
  if (name === 'library') { pollJobs(); loadRadio(); loadLibrary().catch(() => {}); }
  if (name === 'radio') { loadRadio(); if (state.radioDirty) applyRadioUpdate(); }
  if (name === 'roster' && state.setup && !state.setup.running) loadSetup();
}

async function rerollCover(id, btn) {
  if (!id) return;
  const old = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'cover…'; }
  try {
    await api(`/api/jobs/${encodeURIComponent(id)}/cover`, { method: 'POST', body: '{}' });
    toast('re-rolling cover — new prompt and seed');
    startPolling(true);
  } catch (e) {
    toast('cover re-roll failed: ' + e.message);
    if (btn) { btn.disabled = false; btn.textContent = old || 're-roll cover'; }
  }
}

function bindUI() {
  $$('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
  $('#lp-open-player')?.addEventListener('click', () => switchTab('radio'));

  // Queue views: bounded operational view (default) / full history / search
  $('#queue-seg')?.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const qf = b.dataset.qf;
    const refetch = (qf === 'all' && state.queueFilter === 'all');
    state.queueFilter = qf;
    syncQueueSeg();
    if (qf === 'all' && (!state.historyComplete || refetch)) loadAllHistory(refetch);
    renderJobs();
  });
  $('#queue-search')?.addEventListener('input', e => {
    state.queueSearch = e.target.value;
    renderJobs();
  });

  $$('#src-seg button').forEach(b => b.addEventListener('click', () => setSrc(b.dataset.src)));

  // pairing-mode filter (Compatible / Contrast) inside the Pairings segment
  $$('.fx-mode-filter .fx-chip').forEach(b => b.addEventListener('click', () => {
    state.pairingMode = b.dataset.mode;
    $$('.fx-mode-filter .fx-chip').forEach(x => x.classList.toggle('active', x === b));
    loadPairings(state.pairingMode);
  }));

  $('#focus-artist').addEventListener('change', e => selectFocusArtist(e.target.value.trim()).catch(err => toast('pairings failed: ' + err.message)));
  $('#focus-artist').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); selectFocusArtist(e.target.value.trim()).catch(err => toast('pairings failed: ' + err.message)); }
  });

  $('#free-go').addEventListener('click', () => {
    const ra = artistRec($('#free-a').value), rb = artistRec($('#free-b').value);
    if (!ra || !rb) return toast('unknown artist — use the dropdown suggestions');
    state.captionEdited = false;
    setPair(ra.artist, rb.artist, 'a', true);
  });
  for (const id of ['#free-a', '#free-b'])
    $(id).addEventListener('change', e => {
      const rec = artistRec(e.target.value);
      if (!rec) return;
      const v = rec.artist;
      if (e.target.value !== v) e.target.value = v;
      const a = id === '#free-a' ? v : state.curA;
      const b = id === '#free-b' ? v : state.curB;
      // once both sides are set, draft the caption/lyrics like any other pair pick
      if (a && b) { state.captionEdited = false; setPair(a, b, state.lead || 'a', true); }
      else { if (id === '#free-a') setPair(v, state.curB); else setPair(state.curA, v); }
    });

  // clicking either artist's card (or pressing Enter/Space on it) selects
  // that side as the lead; the swap button flips the pair orientation
  $('#slot-a').title = 'click to make A the lead';
  $('#slot-b').title = 'click to make B the lead';
  $('#slot-a').addEventListener('click', () => setLead('a'));
  $('#slot-b').addEventListener('click', () => setLead('b'));
  for (const [id, lead] of [['#slot-a', 'a'], ['#slot-b', 'b']]) {
    $(id).addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLead(lead); }
    });
  }
  $('#swap-lead').addEventListener('click', swapPair);

  $('#suggest-btn').addEventListener('click', () => suggestCaption().catch(e => toast('suggest failed: ' + e.message)));
  $('#caption').addEventListener('input', () => { state.captionEdited = true; updateCaptionCount(); updateRenderEnabled(); });
  $('#render-label')?.addEventListener('input', updateRenderEnabled);

  $('#dur-input').addEventListener('input', e => applyDuration(e.target.value));
  $$('.fx-preset').forEach(b => b.addEventListener('click', () => applyDuration(b.dataset.d)));
  applyDuration($('#dur-input').value); // highlight the default preset (3:20)
  $('#seed-dice').addEventListener('click', () => { $('#seed').value = Math.floor(Math.random() * 1e6); });
  $('#cover-dice').addEventListener('click', () => { $('#cover-seed').value = Math.floor(Math.random() * 1e6); });

  $('#lyrics').addEventListener('input', () => {
    state.lyricsEdited = true;
    updateVocalsNote();
    updateLyricsCount();
  });
  $('#lyrics-btn').addEventListener('click', writeLyrics);
  $('#lyrics-expand').addEventListener('click', () => {
    const dlg = $('#lyrics-dialog'), inp = $('#lyrics-dialog-input');
    inp.value = $('#lyrics').value;
    updateLyricsCount();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    inp.focus();
  });
  $('#lyrics-dialog-close').addEventListener('click', () => $('#lyrics-dialog').close());
  $('#lyrics-dialog-x').addEventListener('click', () => $('#lyrics-dialog').close());
  $('#lyrics-dialog-input').addEventListener('input', e => {
    $('#lyrics').value = e.target.value;
    state.lyricsEdited = true;
    updateVocalsNote();
    updateLyricsCount();
  });
  $('#lyrics-dialog').addEventListener('close', () => {
    const b = $('#lyrics-expand');
    if (b && b.focus) b.focus();
  });
  updateVocalsNote();
  updateLyricsCount();
  updateCaptionCount();
  refreshPairUI(false);

  $('#render-btn').addEventListener('click', async () => {
    if (state.fxSubmitting || (state.fxRunningIds || []).length || duplicateActiveDraft()) return;
    const body = {
      caption: $('#caption').value.trim(),
      lyrics: $('#lyrics').value.trim(),
      duration_sec: parseInt($('#dur-input').value, 10),
      seed: parseInt($('#seed').value, 10) || 42,
      steps: parseInt($('#steps').value, 10) || 15,
      label: $('#render-label').value.trim(),
      a: state.curA, b: state.curB, lead: state.lead,
    };
    state.fxSubmitting = true;
    updateRenderEnabled();
    $('#render-hint').textContent = 'queueing…';
    try {
      const d = await api('/api/jobs/music', { method: 'POST', body: JSON.stringify(body) });
      // in-place result: keep an in-flight render on screen and show a
      // follow-up as queued beneath it instead of clobbering its progress
      const curTracked = state.jobs.find(j => j.id === state.fxJobId);
      const keepActive = !!(curTracked && (curTracked.status === 'queued' || curTracked.status === 'rendering'));
      state.fxJobIds.push(d.job_id);
      state.fxRunningIds.push(d.job_id);
      state.fxQueuedAt[d.job_id] = Date.now();
      if (!keepActive) state.fxJobId = d.job_id;
      state.fxBody = body;
      state.fxDismissed = false;
      $('#render-hint').textContent = '';
      if (keepActive) updateFxResult(true);
      else renderFxResult({
        id: d.job_id, kind: 'music', status: 'queued', created: Date.now() / 1000,
        duration_sec: body.duration_sec, seed: body.seed,
        a: body.a, b: body.b, lead: body.lead, label: body.label,
      });
      toast(keepActive ? 'render queued — starts after the current one' : 'render queued');
      startPolling(true);
    } catch (e) {
      $('#render-hint').textContent = e.message;
      toast('queue failed: ' + e.message);
    } finally { state.fxSubmitting = false; updateRenderEnabled(); }
  });

  // in-place result card actions (delegated: the card rebuilds on status change)
  setInterval(() => {
    const job = state.jobs.find(j => j.id === state.fxJobId);
    if (!job || (job.status !== 'queued' && job.status !== 'rendering')) return;
    const el = document.querySelector('#fx-result .fx-res-elapsed');
    if (el) el.textContent = fmtElapsed((Date.now() / 1000) - (job.started || job.created));
  }, 1000);

  $('#fx-result').addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.classList.contains('fx-res-open')) {
      state.queueFilter = 'ops';
      state.queueSearch = '';
      const qs = $('#queue-search');
      if (qs) qs.value = '';
      syncQueueSeg();
      switchTab('queue');
      renderJobs();
      let card = document.querySelector(`#job-list .job[data-id="${state.fxJobId}"]`);
      if (!card) {
        state.queueFilter = 'all';
        syncQueueSeg();
        if (!state.historyComplete) await loadAllHistory(true);
        renderJobs();
        card = document.querySelector(`#job-list .job[data-id="${state.fxJobId}"]`);
      }
      if (card) card.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    if (b.classList.contains('fx-res-dismiss')) { dismissFxResult(); return; }
    if (b.classList.contains('fx-res-add')) {
      try {
        await setPublished(b.dataset.id, true);
        toast('added to the player');
        updateFxResult(true);
      } catch (err) { toast('player update failed: ' + err.message); }
      return;
    }
    if (b.classList.contains('fx-res-cover')) { rerollCover(b.dataset.id, b); return; }
    if (b.classList.contains('fx-res-retry')) retryFxRender();
  });

  $('#cover-btn').addEventListener('click', genCover);
  $('#add-artist-btn')?.addEventListener('click', openAddArtist);

  // First-run setup: start (user-triggered), then cooperative stop / dismiss
  $('#setup-dismiss')?.addEventListener('click', () => {
    try { localStorage.setItem('radio_setup_dismissed', setupSig(state.setup)); } catch { /* ignore */ }
    renderSetup();
  });
  $('#setup-start')?.addEventListener('click', async () => {
    try { localStorage.removeItem('radio_setup_dismissed'); } catch { /* ignore */ }
    try {
      await api('/api/setup/start', { method: 'POST', body: '{}' });
      toast('provisioning started');
      await loadSetup();
    } catch (e) { toast('start failed: ' + e.message); }
  });
  $('#setup-stop')?.addEventListener('click', async () => {
    try {
      await api('/api/setup/stop', { method: 'POST', body: '{}' });
      toast('stopping after the current artist');
    } catch (e) { toast('stop failed: ' + e.message); }
  });

  // Covers filter: All | Blends (manual cover jobs) | Track covers (mashups)
  $('#cover-seg').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    state.coverFilter = b.dataset.f;
    $$('#cover-seg button').forEach(x => x.classList.toggle('active', x === b));
    renderCoverResults();
  });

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
  // the Library tab's track list AND the add-picker share one handler
  $('#lib-rows').addEventListener('click', onTrackListClick);
  document.addEventListener('error', e => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    if (t.classList.contains('thumb-img')) t.style.display = 'none';
    else if (t.classList.contains('job-art') && t.remove) t.remove();
  }, true);
  $('#picker-rows').addEventListener('click', onTrackListClick);

  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#add-chip')?.addEventListener('click', openAddArtist);
  $('#cover-grid').addEventListener('click', e => {
    const b = e.target.closest('.cover-open');
    if (b) openLightbox(b.dataset.url, b.dataset.id, b.dataset.kind,
      b.dataset.aSlug, b.dataset.bSlug, b.dataset.aName, b.dataset.bName);
  });
  $('#job-list').addEventListener('click', e => {
    const goto = e.target.closest('.queue-goto');
    if (goto) {
      const to = goto.dataset.goto;
      if (to === 'all') {
        state.queueFilter = 'all';
        syncQueueSeg();
        if (!state.historyComplete) loadAllHistory();
        renderJobs();
      } else {
        switchTab(to);
      }
      return;
    }
    const clear = e.target.closest('.queue-clear');
    if (clear) {
      state.queueSearch = '';
      const qs = $('#queue-search');
      if (qs) qs.value = '';
      renderJobs();
      return;
    }
    const rr = e.target.closest('.job-reroll');
    if (rr) {
      if (!rr.disabled) rerollCover(rr.dataset.id, rr);
      return;
    }
    const d = e.target.closest('.job-detail');
    if (d) {
      const j = findJob(d.dataset.id);
      if (j) openJobModal(j);
      return;
    }
    // chips: open the job modal and jump to the relevant read-only section
    const lyr = e.target.closest('.chip-lyrics');
    const cap = e.target.closest('.chip-caption');
    const b = lyr || cap;
    if (!b) return;
    const j = findJob(b.dataset.id);
    if (!j) return;
    openJobModal(j);
    $(lyr ? '#jm-lyrics-wrap' : '#jm-caption-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#job-modal').addEventListener('click', e => {
    if (e.target.id === 'job-modal' || e.target.id === 'jm-close') closeJobModal();
  });
  $('#lightbox-job')?.addEventListener('click', () => {
    const id = $('#lightbox-del')?.dataset.id || '';
    closeLightbox();
    if (id) openJobById(id);
  });
  $('#lightbox-del').addEventListener('click', async () => {
    const del = $('#lightbox-del');
    const id = del.dataset.id, kind = del.dataset.kind;
    if (!id) return;
    // kind 'cover' is a standalone manual-cover job: delete it the same way the
    // queue card does (job record + png). kind 'mashup' is a music job's auto
    // cover: /api/covers/delete strips only the image, the track stays.
    const mashup = kind === 'mashup';
    const msg = mashup
      ? "Remove this track's cover? The music job stays — only the cover image is deleted. This cannot be undone."
      : 'Delete this cover? This removes it from the app — a copy stays in the backup library. This cannot be undone.';
    if (!confirm(msg)) return;
    del.disabled = true;
    try {
      if (mashup) await api('/api/covers/delete', { method: 'POST', body: JSON.stringify({ id, kind }) });
      else await api('/api/jobs/delete', { method: 'POST', body: JSON.stringify({ id }) });
      toast(mashup ? 'cover removed' : 'deleted');
      closeLightbox();
      state.radioDirty = true;   // cover add/remove must refresh the inline player
      pollJobs();
    } catch (e) { toast('delete failed: ' + e.message); }
    finally { del.disabled = false; }
  });
  $('#lightbox').addEventListener('click', e => {
    if (e.target.id === 'lightbox' || e.target.id === 'lightbox-close') closeLightbox();
  });

  // remember playback across page reloads (media events don't bubble → capture)
  // ignore the inline Radio-tab player: it isn't a job preview, and saving it
  // into radio_playback would clobber the job-preview resume.
  function isRadioAudio(t) { return !!(t && t.closest && t.closest('#radio-root')); }
  document.addEventListener('play', e => { if (e.target.tagName === 'AUDIO' && !isRadioAudio(e.target)) savePlayback(e.target); }, true);
  // one preview audio at a time across the desk (queue, library, fusion result)
  document.addEventListener('play', e => {
    const t = e.target;
    if (!t || t.tagName !== 'AUDIO' || isRadioAudio(t)) return;
    if (!t.closest('#job-list, #lib-rows, #fx-result')) return;
    document.querySelectorAll('#job-list audio, #lib-rows audio, #fx-result audio')
      .forEach(a => { if (a !== t && !a.paused) a.pause(); });
  }, true);
  document.addEventListener('pause', e => { if (e.target.tagName === 'AUDIO' && !isRadioAudio(e.target)) savePlayback(e.target); }, true);
  document.addEventListener('ended', e => {
    if (e.target.tagName !== 'AUDIO' || isRadioAudio(e.target)) return;
    try { localStorage.removeItem(PLAY_KEY); } catch { /* ignore */ }
  }, true);
  document.addEventListener('timeupdate', e => {
    if (e.target.tagName !== 'AUDIO' || isRadioAudio(e.target)) return;
    const now = Date.now();
    if (now - playSaveAt > 1000) { playSaveAt = now; savePlayback(e.target); }
  }, true);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const top = activeOverlay();
      if (!top) return;
      if (top.id === 'modal') closeModal();
      else if (top.id === 'lightbox') closeLightbox();
      else if (top.id === 'job-modal') closeJobModal();
      else if (top.id === 'lib-picker') closeLibraryPicker();
      return;
    }
    if (e.key === 'Tab') {
      const top = activeOverlay();
      if (!top) return;
      const items = $$(FOCUSABLE, top).filter(el => el.getClientRects().length > 0);
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      const active = document.activeElement;
      if (!top.contains(active)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    }
  });
}

boot();