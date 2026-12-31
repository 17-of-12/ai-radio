// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* ai-radio fusion desk — orchestrator: boot/login, job polling, tab switching
   and the global binds (vanilla, no deps). The tab code lives in the
   desk-*.js modules loaded before this file. */
'use strict';

/* The player bundle inline in this page ignores its keyboard shortcuts
   unless the Radio tab is the active one (switchTab keeps it in sync). */
window.RADIO_TAB_ACTIVE = false;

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

function bindNavControls() {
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
}

function bindGlobalKeys() {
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

function bindUI() {
  bindNavControls();
  bindFusionPairing();
  bindFusionDraft();
  bindRenderAction();
  bindFxResultControls();
  bindAddAndSetupControls();
  bindCoverControls();
  bindLibraryControls();
  bindRadioList();
  bindModalControls();
  bindQueueList();
  bindLightbox();
  bindPlaybackEvents();
  bindGlobalKeys();
}

boot();