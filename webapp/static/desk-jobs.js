// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Desk jobs: the cover pipeline, the job detail modal, the lightbox, playback
memory and their bindings. Public API: genCover, coverEntries,
renderCoverResults, openJobById, savePlayback, clearPlaybackForJob,
maybeRestorePlayback, statCell, renderJobModalHead, renderJobModalActions,
jobModalStats, renderJobModalAttribution, renderJobModalText, openJobModal,
closeJobModal, openLightbox, closeLightbox, rerollCover, bindCoverControls,
bindModalControls, bindLightbox, bindPlaybackEvents (module-private:
PLAY_KEY, playSaveAt). */
'use strict';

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

async function openJobById(id) {
  let j = findJob(id);
  if (!j) {
    try { j = await api('/api/jobs/' + encodeURIComponent(id)); } catch { j = null; }
  }
  if (!j || j.id === undefined) return toast('job not found: ' + id);
  openJobModal(j);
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

/* ------------------------------------------------------- job detail modal */

function statCell(k, v) {
  if (v === undefined || v === null || v === '') return '';
  return `<div class="jm-stat"><div class="jm-k">${esc(k)}</div><div class="jm-v">${esc(String(v))}</div></div>`;
}

function renderJobModalHead(j, isMusic, a, b) {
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
}

function renderJobModalActions(j, isMusic, a, b) {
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
}

function jobModalStats(isMusic, j, a, b) {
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
  return cells;
}

function renderJobModalAttribution(j, isMusic, a, b) {
  if (!isMusic) { $('#jm-attribution').innerHTML = ''; return; }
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
}

function renderJobModalText(j, isMusic) {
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
}

function openJobModal(j) {
  const isMusic = j.kind !== 'cover';
  const a = j.a || '', b = j.b || '';
  renderJobModalHead(j, isMusic, a, b);
  renderJobModalActions(j, isMusic, a, b);
  $('#jm-stats').innerHTML = jobModalStats(isMusic, j, a, b).join('');
  renderJobModalAttribution(j, isMusic, a, b);
  renderJobModalText(j, isMusic);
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

function bindCoverControls() {
  $('#cover-btn').addEventListener('click', genCover);
  $('#cover-dice').addEventListener('click', () => { $('#cover-seed').value = Math.floor(Math.random() * 1e6); });
  // Covers filter: All | Blends (manual cover jobs) | Track covers (mashups)
  $('#cover-seg').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    state.coverFilter = b.dataset.f;
    $$('#cover-seg button').forEach(x => x.classList.toggle('active', x === b));
    renderCoverResults();
  });
}

function bindModalControls() {
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#add-chip')?.addEventListener('click', openAddArtist);
  $('#cover-grid').addEventListener('click', e => {
    const b = e.target.closest('.cover-open');
    if (b) openLightbox(b.dataset.url, b.dataset.id, b.dataset.kind,
      b.dataset.aSlug, b.dataset.bSlug, b.dataset.aName, b.dataset.bName);
  });
  $('#job-modal').addEventListener('click', e => {
    if (e.target.id === 'job-modal' || e.target.id === 'jm-close') closeJobModal();
  });
}

function bindLightbox() {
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
}

function bindPlaybackEvents() {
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
}
