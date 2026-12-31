// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Desk core: the desk globals and shared helpers. Public API: $, $$, state,
discardResponse, api, toast, fmtElapsed, esc, showLogin, overlayStack,
FOCUSABLE, overlayFocus, overlayClosed, activeOverlay, showModal, initials,
jobTime, sungLineCount, jobTitle, lyricsHtml, fmtBytes, fmtDateTime. */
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

// Monogram fallback: up to two letters (first+last initial for multi-word
// names, first two letters otherwise) for artists without cover art.
function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '·';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function jobTime(ts) {
  if (!ts) return '';
  return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
