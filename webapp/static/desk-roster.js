// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Desk roster: the first-run setup (provisioning) card, the add-band wizard
and the artist detail modal. Public API: setupComplete, fmtSetupDur,
loadSetup, syncSetupPolling, pollSetup, setupSig, setupDismissed,
setupCoveragePct, renderSetup, shortAddError, addModalOpen, addStartedMs,
addElapsedMs, addProgSetFill, closeModal, syncAddChip, resumeAddOnBoot,
openAddArtist, renderAddForm, showAddFormError, addPostError, submitAddArtist,
renderAddRunning, renderAddStatus, watchAddProgress, renderAddError, retryAdd,
renderAddDone, openArtist, bindAddAndSetupControls (module-private:
addWatchGen, addUiGen, ADD_STEP_MARK). */
'use strict';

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

function bindAddAndSetupControls() {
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
}
