// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Desk queue: the Queue tab job cards, the bounded ops/full-history/search
views and the job-list click delegation. Public API: musicJobCard,
coverJobCard, jobCard, jobSig, updateJobCard, findJob, syncQueueSeg,
queueVisible, updateQueueNote, loadAllHistory, renderJobs, bindQueueList. */
'use strict';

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

function bindQueueList() {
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
}
