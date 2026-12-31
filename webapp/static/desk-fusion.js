// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Desk fusion: pair selection, caption/lyrics drafting, the render action and
the in-place render result card. Public API: artThumb, renderStarters,
updateStarterSelection, setSrc, selectFocusArtist, loadPairings, setPair,
setLead, swapPair, refreshPairUI, setCaptionAuto, followLeadCaption,
renderSlot, suggestCaption, setLyricsAuto, lyricsSummary, updateLyricsCount,
writeLyrics, updateVocalsNote, updateCaptionCount, duplicateActiveDraft,
updateRenderEnabled, applyDuration, fxMeta, fxPendingLabels, fxPendingBar,
fxActiveCard, fxDoneCard, wireFxCoverFallback, fxFailedCard, renderFxResult,
updateFxResult, pruneFxRunning, forgetFxJob, dismissFxResult, retryFxRender,
bindFusionPairing, bindFusionDraft, bindRenderAction, bindFxResultControls. */
'use strict';

/* ---------------------------------------------------------------- fusion */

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
function fxPendingLabels(job) {
  return state.fxJobIds
    .filter(id => id !== job.id)
    .map(id => {
      const j = state.jobs.find(x => x.id === id);
      if (!j) return 'queued render';
      if (j.status !== 'queued') return null;
      return j.label || j.title || `${j.a || ''} × ${j.b || ''}`.trim() || 'queued render';
    })
    .filter(Boolean);
}

function fxPendingBar(pending) {
  return pending.length
    ? `<div class="fx-res-queued">${pending.length} more queued — ${esc(pending.join(', '))}</div>` : '';
}

function fxActiveCard(job, pendingHtml, elapsed) {
  return `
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
}

function fxDoneCard(job, pendingHtml) {
  const url = job.url || `/api/audio/${encodeURIComponent(job.id)}.mp3`;
  const mono = `<div class="fx-res-art fx-mono" hidden>${esc(initials(job.a || job.b || jobTitle(job)))}</div>`;
  const thumb = job.cover_url
    ? `<img class="fx-res-art" src="${esc(job.cover_url)}" alt="">${mono}`
    : `<div class="fx-res-art fx-mono">${esc(initials(job.a || job.b || jobTitle(job)))}</div>`;
  const inPlayer = state.radio.ids.includes(job.id);
  const coverBusy = job.cover_status === 'queued' || job.cover_status === 'rendering';
  return `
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
}

function wireFxCoverFallback(box) {
  const coverImg = box.querySelector('img.fx-res-art');
  if (coverImg) coverImg.onerror = () => {
    coverImg.hidden = true;
    const ph = box.querySelector('div.fx-res-art.fx-mono');
    if (ph) ph.hidden = false;
  };
}

function fxFailedCard(job, pendingHtml) {
  return `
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
}

// Build (or skip) the in-place result card for the job queued from the
// Fusion tab. Rebuilds only when the job id or status actually changed — the
// 2.5s poll must never destroy a playing <audio>. Active statuses update only
// the elapsed text in place (see updateFxResult).
function renderFxResult(job) {
  const box = $('#fx-result');
  if (!box) return;
  const pending = fxPendingLabels(job);
  const pendingHtml = fxPendingBar(pending);
  const sig = [job.status, job.cover_url || '', job.wall_s || 0,
    job.cover_status || '', state.radio.ids.includes(job.id) ? 'in' : 'out',
    pending.join('|')].join('|');
  if (box.dataset.jobId === job.id && box.dataset.sig === sig) return;
  box.dataset.jobId = job.id;
  box.dataset.status = job.status;
  box.dataset.sig = sig;
  const elapsed = fmtElapsed((Date.now() / 1000) - (job.started || job.created));
  if (job.status === 'queued' || job.status === 'rendering') {
    box.innerHTML = fxActiveCard(job, pendingHtml, elapsed);
  } else if (job.status === 'done') {
    box.innerHTML = fxDoneCard(job, pendingHtml);
    wireFxCoverFallback(box);
  } else if (job.status === 'failed') {
    box.innerHTML = fxFailedCard(job, pendingHtml);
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

function bindFusionPairing() {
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
}

function bindFusionDraft() {
  $('#caption').addEventListener('input', () => { state.captionEdited = true; updateCaptionCount(); updateRenderEnabled(); });
  $('#render-label')?.addEventListener('input', updateRenderEnabled);

  $('#dur-input').addEventListener('input', e => applyDuration(e.target.value));
  $$('.fx-preset').forEach(b => b.addEventListener('click', () => applyDuration(b.dataset.d)));
  applyDuration($('#dur-input').value); // highlight the default preset (3:20)
  $('#seed-dice').addEventListener('click', () => { $('#seed').value = Math.floor(Math.random() * 1e6); });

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
}

function bindRenderAction() {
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

  setInterval(() => {
    const job = state.jobs.find(j => j.id === state.fxJobId);
    if (!job || (job.status !== 'queued' && job.status !== 'rendering')) return;
    const el = document.querySelector('#fx-result .fx-res-elapsed');
    if (el) el.textContent = fmtElapsed((Date.now() / 1000) - (job.started || job.created));
  }, 1000);
}

function bindFxResultControls() {
  // in-place result card actions (delegated: the card rebuilds on status change)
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
}
