// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* player-info.js — track-info overlay + download buttons for the AI Fusion
   Radio player (the vendored assets/radio.js bundle, which this file must
   never modify).

   Fetches ./radio-info.json (per-track metadata keyed by normalised src,
   built by webapp/radio_info.py), then decorates each playlist row in #rows
   with an info button and a download link. The info button opens a single
   <dialog> with the track's chips, per-artist attribution (style, about,
   links) and the lyrics.

   Rules that keep it safe next to the bundle (RELEASE_PLAN.md §D / §H):
   - rows are matched to window.FUSION_PLAYLIST by index; rows past the end
     of the playlist (user-added local MP3s) get nothing
   - decoration is skipped entirely in ?local mode, and any row whose cover
     img is a blob: URL is skipped (local-mode rows)
   - buttons are appended AFTER button.track inside .row, never before it —
     the bundle relies on row.firstElementChild for aria updates
   - any failure (missing JSON, missing fields) bails silently: the music
     keeps playing
   - manage mode also adds a drag grip per row and reorders by moving the DOM
     row, then posting the new id order to the desk — the desk re-validates it
     as a permutation before it touches the server
*/
(function () {
  'use strict';

  if (typeof document === 'undefined' || typeof window === 'undefined' ||
      typeof fetch === 'undefined') return;

  var INFO_URL = (window.RADIO_BASE || './') + 'radio-info.json';
  var LINK_LABELS = {
    homepage: 'homepage',
    wikipedia: 'wikipedia',
    wikidata: 'wikidata',
    bandcamp: 'bandcamp',
    youtube: 'youtube',
    soundcloud: 'soundcloud'
  };
  var SVG_INFO =
    '<svg class="ti-ico" viewBox="0 0 24 24" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/></svg>';
  var SVG_DL =
    '<svg class="ti-ico" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M4 19h16"/></svg>';
  var SVG_X =
    '<svg class="ti-ico" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M6 6l12 12M18 6 6 18"/></svg>';
  /* 2×3 dot grip, filled (player-info.css overrides .ti-ico's stroke defaults) */
  var SVG_GRIP =
    '<svg class="ti-ico ti-grip" viewBox="0 0 24 24" aria-hidden="true">' +
    '<circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/>' +
    '<circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>' +
    '<circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>';

  /* Same rule the generator uses for its keys: decode, then strip one leading ./;
     inline mode (window.RADIO_BASE) normalises entry src through the player base
     ('/radio/tracks/...') while radio-info.json keeps 'tracks/...' keys, so strip
     that base and any leading slash too. */
  function norm(s) {
    var out;
    try { out = decodeURIComponent(String(s == null ? '' : s)); }
    catch (e) { out = String(s == null ? '' : s); }
    out = out.replace(/^\.\//, '').replace(/^\/+/, '');
    var base = String(window.RADIO_BASE || '').replace(/^\.?\/+|\/+$/g, '');
    if (base && out.indexOf(base + '/') === 0) out = out.slice(base.length + 1);
    return out.replace(/^\/+/, '');
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function localMode() {
    try { return new URLSearchParams(location.search).has('local'); }
    catch (e) { return false; }
  }

  /* Fusion desk manage mode: the app copy running in the desk's Radio tab
     gets first-class add/remove affordances. Inline (window.RADIO_INLINE) it
     is always managed unless ?local; the legacy ?embed iframe path keeps the
     old RADIO_DESK + framed check. Messages go to the desk SPA (AIRadio.handle
     inline, postMessage for the iframe); the desk owns the picker and all
     mutations. Standalone and ?local pages keep today's behaviour: manageMode()
     is false and none of this changes the page. */
  function manageMode() {
    if (window.RADIO_INLINE) return !localMode();
    try {
      return !!window.RADIO_DESK && window.self !== window.top && !localMode();
    } catch (e) { return false; }
  }

  function post(msg) {
    if (window.RADIO_INLINE && window.AIRadio && window.AIRadio.handle) {
      /* handle() may be async: swallow a late rejection so it can never
         surface as an unhandled promise rejection in the desk page */
      try {
        var ret = window.AIRadio.handle(msg);
        if (ret && ret.catch) ret.catch(function () {});
      } catch (err) { /* ignore */ }
      return;
    }
    try { window.parent.postMessage(msg, location.origin); }
    catch (e) { /* no reachable parent — the button is inert there anyway */ }
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function fmtDur(sec) {
    if (typeof sec !== 'number' || !isFinite(sec) || sec < 0) return '';
    var t = Math.floor(sec);
    if (t >= 3600) {
      return Math.floor(t / 3600) + ':' + pad2(Math.floor(t / 60) % 60) + ':' + pad2(t % 60);
    }
    return Math.floor(t / 60) + ':' + pad2(t % 60);
  }

  /* "Title — A × B.mp3" (the playlist's artist string is already "A × B"),
     with characters that break a download filename stripped. */
  function dlName(entry) {
    var t = entry && entry.title ? String(entry.title) : 'track';
    var a = entry && entry.artist ? String(entry.artist) : '';
    var base = a ? t + ' \u2014 ' + a : t;
    base = base.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s{2,}/g, ' ').trim();
    return base ? base + '.mp3' : 'track.mp3';
  }

  var bySrc = new Map();
  var dlg = null;

  /* Attribution links may come from MusicBrainz url-rels — render an anchor
     only for http(s) URLs; javascript:/data:/etc. are skipped, never href'd. */
  function safeHref(u) {
    var s = String(u == null ? '' : u).trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }

  function linksHtml(links) {
    if (!links || typeof links !== 'object') return '';
    var out = '';
    Object.keys(LINK_LABELS).forEach(function (k) {
      var href = safeHref(links[k]);
      if (href) {
        out += '<a class="ti-link" href="' + esc(href) + '" target="_blank" rel="noopener">' +
          esc(LINK_LABELS[k]) + '</a>';
      }
    });
    return out ? '<div class="ti-links">' + out + '</div>' : '';
  }

  function personHtml(name, style, about, links) {
    var h = '<h5>' + esc(name || '') +
      (style ? ' <span class="ti-style">' + esc(style) + '</span>' : '') + '</h5>';
    if (about) h += '<p class="ti-about">' + esc(about) + '</p>';
    return h + linksHtml(links);
  }

  function artistHtml(a) {
    if (!a || typeof a !== 'object') return '';
    var h = '<section class="ti-artist">';
    h += '<h4>' + esc(a.name || '') +
      (a.style ? ' <span class="ti-style">' + esc(a.style) + '</span>' : '') + '</h4>';
    if (a.about) h += '<p class="ti-about">' + esc(a.about) + '</p>';
    h += linksHtml(a.links);
    var members = Array.isArray(a.members) ? a.members : [];
    if (members.length) {
      h += '<div class="ti-members">' + members.map(function (m) {
        return '<div class="ti-member">' +
          personHtml(m && (m.name || m.artist), m && m.style, m && m.about, m && m.links) +
          '</div>';
      }).join('') + '</div>';
    }
    return h + '</section>';
  }

  function dialogHtml(entry, info) {
    var h = '';
    h += '<button class="ti-close" type="button" data-ti-close aria-label="Close">' + SVG_X + '</button>';
    h += '<h3 class="ti-title">' + esc(info.title || entry.title || '') + '</h3>';
    if (entry.artist) h += '<p class="ti-artist-line">' + esc(entry.artist) + '</p>';
    var chips = [];
    var d = fmtDur(info.duration_sec);
    if (d) chips.push(d);
    if (info.seed != null && info.seed !== '') chips.push('seed ' + info.seed);
    if (info.steps != null && info.steps !== '') chips.push(info.steps + ' steps');
    if (chips.length) {
      h += '<div class="ti-chips">' + chips.map(function (c) {
        return '<span class="ti-chip">' + esc(c) + '</span>';
      }).join('') + '</div>';
    }
    var artists = Array.isArray(info.artists) ? info.artists : [];
    artists.forEach(function (a) { h += artistHtml(a); });
    if (info.lyrics) {
      h += '<details class="ti-lyrics"><summary>Lyrics</summary><pre>' +
        esc(info.lyrics) + '</pre></details>';
    }
    h += '<div class="ti-actions">';
    h += '<a class="ti-dl" href="' + esc(entry.src) + '" download="' + esc(dlName(entry)) + '">' +
      SVG_DL + '<span>Download MP3</span></a>';
    if (window.RADIO_DESK && info.job_id) {
      h += '<a class="ti-desk" href="/?job=' + encodeURIComponent(info.job_id) +
        '">Open in fusion desk</a>';
    }
    return h + '</div>';
  }

  function openDialog(entry, info) {
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'track-info';
      dlg.addEventListener('click', function (e) {
        if (!e) return;
        if (e.target === dlg) { dlg.close(); return; }  /* backdrop click */
        /* "open in fusion desk": when the player runs inside the desk's Radio tab
           (inline, or the legacy iframe), don't navigate — hand the job id to
           the desk (AIRadio.handle inline, postMessage to the parent). */
        var desk = e.target && e.target.closest ? e.target.closest('.ti-desk') : null;
        if (desk && (window.RADIO_INLINE || (window.parent && window.parent !== window))) {
          if (e.preventDefault) e.preventDefault();
          post({ type: 'airadio:openJob', id: dlg.dataset.jobId || '' });
          dlg.close();
          return;
        }
        var t = e.target;                                /* close button */
        while (t && t !== dlg) {
          /* hasAttribute, not getAttribute: a bare data-ti-close attribute
             returns "" which is falsy and the close button would never match */
          if (t.hasAttribute && t.hasAttribute('data-ti-close')) { dlg.close(); return; }
          t = t.parentNode;
        }
      });
      /* Inline, the desk's scoped player CSS lives under #radio-root: mount
         the dialog there so it inherits the page theme instead of the UA's
         white <dialog>. Standalone keeps document.body. (Reuse above finds an
         existing dialog via the dlg closure regardless of where it was
         mounted; getElementById on #radio-root is the only lookup needed.) */
      var mountRoot = (window.RADIO_INLINE && document.getElementById &&
        document.getElementById('radio-root')) || document.body;
      mountRoot.appendChild(dlg);
    }
    if (dlg.dataset) dlg.dataset.jobId = info.job_id || '';
    dlg.innerHTML = dialogHtml(entry, info);
    dlg.showModal();
  }

  function decorateRow(row, entry, info) {
    var track = row.querySelector ? row.querySelector('.track') : null;
    var manage = manageMode();

    var drag = null;
    if (manage && info && info.job_id) {
      /* the reorder reads the ids back off the DOM rows, so each row carries
         its own job id; a row without one is skipped from the id list */
      if (row.dataset) {
        row.dataset.jobId = String(info.job_id);
        if (entry.src) row.dataset.src = String(entry.src);
      }
      drag = document.createElement('button');
      drag.className = 'drag-btn';
      drag.setAttribute('type', 'button');
      drag.setAttribute('draggable', 'true');
      drag.setAttribute('aria-label', 'Drag to reorder');
      drag.setAttribute('title', 'Drag to reorder (or focus and press ↑ ↓)');
      drag.innerHTML = SVG_GRIP;
    }

    var infoBtn = document.createElement('button');
    infoBtn.className = 'info-btn';
    infoBtn.setAttribute('type', 'button');
    infoBtn.setAttribute('aria-label', 'Track info');
    infoBtn.setAttribute('title', 'Track info');
    infoBtn.innerHTML = SVG_INFO;
    infoBtn.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      openDialog(entry, info);
    });

    var dl = document.createElement('a');
    dl.className = 'dl-btn';
    dl.setAttribute('href', entry.src);
    dl.setAttribute('download', dlName(entry));
    dl.setAttribute('aria-label', 'Download MP3');
    dl.setAttribute('title', 'Download MP3');
    dl.innerHTML = SVG_DL;
    dl.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
    });

    var rm = null;
    if (manage && info && info.job_id) {
      rm = document.createElement('button');
      rm.className = 'rm-btn';
      rm.setAttribute('type', 'button');
      rm.setAttribute('aria-label', 'Remove from player');
      rm.setAttribute('title', 'Remove from player');
      rm.innerHTML = SVG_X;
      rm.addEventListener('click', function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        post({ type: 'airadio:removeTrack', id: info.job_id });
      });
    }

    if (track && row.insertBefore) {
      /* after button.track, never before it (bundle reads row.firstElementChild);
         final button order: .track, grip, info, dl, remove */
      var after = track;
      if (drag) { row.insertBefore(drag, after.nextSibling); after = drag; }
      row.insertBefore(infoBtn, after.nextSibling);
      after = infoBtn;
      row.insertBefore(dl, after.nextSibling);
      after = dl;
      if (rm) row.insertBefore(rm, after.nextSibling);
    } else if (row.appendChild) {
      if (drag) row.appendChild(drag);
      row.appendChild(infoBtn);
      row.appendChild(dl);
      if (rm) row.appendChild(rm);
    }
  }

  function decorateRows() {
    if (localMode()) return;
    var rowsEl = document.querySelector ? document.querySelector('#rows') : null;
    if (!rowsEl || !rowsEl.querySelectorAll) return;
    var rows = rowsEl.querySelectorAll('.row');
    var playlist = window.FUSION_PLAYLIST || [];
    var missing = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row) continue;
      if (row.dataset && row.dataset.infoDecorated) continue;
      var entry = playlist[i];
      if (!entry || !entry.src) continue;
      var key = norm(entry.src);
      var info = bySrc.get(key);
      if (!info) { missing.push(key); continue; }
      var img = row.querySelector ? row.querySelector('img') : null;
      if (img && img.src && String(img.src).indexOf('blob:') === 0) continue;
      decorateRow(row, entry, info);
      if (row.dataset) row.dataset.infoDecorated = '1';
    }
    /* A newly added track's entry appears in the live playlist before
       radio-info.json has been refetched — refresh once and redecorate. */
    if (missing.length) maybeRefreshInfo(missing);
    ensureQueueSummary();
  }

  /* ---- queue summary: track count + total runtime in .queue-head ----
     The vendored bundle renders a per-row <span class="length"> from the
     playlist's duration; this adds the whole-list total next to the
     #playlist-heading. It is rebuilt on every decoration pass (the bundle
     replaceChildren()s #rows), so it tracks playlist changes. */
  function ensureQueueSummary() {
    /* the #desk-add empty hint follows the live playlist, not just build
       time: it must clear when tracks are added and return when removed */
    var hint = document.getElementById ? document.getElementById('desk-add-empty') : null;
    if (hint) hint.hidden = !!(window.FUSION_PLAYLIST || []).length;
    var head = document.querySelector ? document.querySelector('.queue-head') : null;
    if (!head) return;
    var span = head.querySelector ? head.querySelector('#queue-summary') : null;
    if (!span) {
      span = document.createElement('span');
      span.setAttribute('id', 'queue-summary');
      span.className = 'queue-summary';
      var h2 = head.querySelector ? head.querySelector('#playlist-heading') : null;
      if (h2 && head.insertBefore) head.insertBefore(span, h2.nextSibling);
      else if (head.appendChild) head.appendChild(span);
      else return;
    }
    var playlist = window.FUSION_PLAYLIST || [];
    var n = playlist.length;
    var total = 0;
    for (var i = 0; i < n; i++) {
      var d = playlist[i] && playlist[i].duration;
      if (typeof d === 'number' && isFinite(d) && d > 0) total += d;
    }
    if (n === 0) {
      span.hidden = true;
      span.textContent = '';
      return;
    }
    span.hidden = false;
    var text = n + (n === 1 ? ' track' : ' tracks');
    if (total > 0) text += ' \u00b7 ' + fmtDur(total);
    span.textContent = text;
  }

  /* ---- click-and-drag reordering (manage mode only) ----
     The desk owns the published playlist; the player only moves its own DOM
     rows and posts the resulting id order. The desk validates it as a
     permutation of what it already knows (see app.js handleRadioMessage),
     so a forged or stale message can never add, drop or invent a track.

     Listeners are delegated on #rows: the bundle replaceChildren()s it on
     every playlist change, so per-row listeners would be lost — and they are
     wired once (dndWired) because #rows itself survives. */
  var dragRow = null;      /* the row being dragged (or keyboard-moved) */
  var dragOrder = null;    /* its id order before the move, for the diff */
  var dropAfter = false;   /* the current drop marker's side */
  var dndWired = false;
  var dragActive = false;  /* a pointer drag (not a keyboard move) is in flight */
  var dragLastY = null;    /* last dragover clientY, fed to the auto-scroll loop */
  var scrollGen = 0;       /* auto-scroll generation; bumping it retires stale loops */
  var scrollTimer = null;  /* setInterval fallback handle when rAF is unavailable */
  var scrollRunning = false;
  var SCROLL_EDGE = 56;    /* px band around the scroller edges that scrolls */
  var SCROLL_MAX = 18;     /* px per tick at full depth */
  var SCROLL_KEY = 'airadio.rowsScroll';

  function rowsHost() {
    return document.querySelector ? document.querySelector('#rows') : null;
  }

  /* job ids in DOM order, skipping rows without one (undecorated / unknown) */
  function rowJobIds(rowsEl) {
    var out = [];
    var rows = rowsEl && rowsEl.querySelectorAll ? rowsEl.querySelectorAll('.row') : [];
    for (var i = 0; i < rows.length; i++) {
      var id = rows[i] && rows[i].dataset ? rows[i].dataset.jobId : '';
      if (id) out.push(String(id));
    }
    return out;
  }

  function clearDropMarks() {
    var rowsEl = rowsHost();
    var rows = rowsEl && rowsEl.querySelectorAll ? rowsEl.querySelectorAll('.row') : [];
    for (var i = 0; i < rows.length; i++) {
      if (!rows[i] || !rows[i].classList) continue;
      rows[i].classList.remove('drop-before');
      rows[i].classList.remove('drop-after');
    }
  }

  /* ---- drag auto-scroll ----
     While a pointer drag is in flight, dragging near the top or bottom edge
     of the scroller scrolls it — the pointer cannot leave the window, so the
     list has to move under it. The loop runs on requestAnimationFrame with a
     setInterval fallback; scrollGen retires stale loops. Every browser access
     is guarded so the Node harness cannot throw. */
  function docScroller() {
    return document.scrollingElement || document.documentElement;
  }

  function isScrollBox(node) {
    if (!node) return false;
    var cs = null;
    try {
      if (typeof window.getComputedStyle !== 'function') return false;
      cs = window.getComputedStyle(node);
    } catch (err) { return false; }
    if (!cs) return false;
    if (cs.overflowY !== 'auto' && cs.overflowY !== 'scroll') return false;
    return node.scrollHeight > node.clientHeight;
  }

  function scrollTarget() {
    var rowsEl = rowsHost();
    if (rowsEl && isScrollBox(rowsEl)) return rowsEl;
    var node = rowsEl && rowsEl.parentNode ? rowsEl.parentNode : null;
    while (node) {
      if (typeof node.nodeType !== 'number') break;   /* not a DOM node */
      if (isScrollBox(node)) return node;
      node = node.parentNode;
    }
    return docScroller();
  }

  function autoScrollStep(y) {
    var target = scrollTarget();
    if (!target) return true;
    var top, bottom;
    if (target === docScroller()) {
      top = 0;
      bottom = typeof window.innerHeight === 'number' ? window.innerHeight : 0;
    } else {
      var rect = target.getBoundingClientRect ? target.getBoundingClientRect() : null;
      if (!rect) return true;
      top = rect.top;
      bottom = rect.bottom;
    }
    var delta = 0;
    if (y >= top - SCROLL_EDGE && y < top + SCROLL_EDGE) {
      delta = -(SCROLL_MAX * Math.min(1, (SCROLL_EDGE - (y - top)) / SCROLL_EDGE));
    } else if (y > bottom - SCROLL_EDGE && y <= bottom + SCROLL_EDGE) {
      delta = SCROLL_MAX * Math.min(1, (y - (bottom - SCROLL_EDGE)) / SCROLL_EDGE);
    } else {
      return false;   /* pointer outside both edge bands: the loop ends */
    }
    if (delta !== 0) {
      var cur = typeof target.scrollTop === 'number' ? target.scrollTop : 0;
      var next = cur + delta;
      if (next < 0) next = 0;
      if (typeof target.scrollHeight === 'number' && typeof target.clientHeight === 'number') {
        var hi = target.scrollHeight - target.clientHeight;
        if (hi > 0 && next > hi) next = hi;
      }
      target.scrollTop = next;
    }
    return true;
  }

  function stopAutoScroll() {
    scrollGen++;
    dragLastY = null;
    if (scrollTimer != null) {
      try { clearInterval(scrollTimer); } catch (err) { /* noop */ }
      scrollTimer = null;
    }
    scrollRunning = false;
  }

  function startAutoScroll() {
    if (scrollRunning || !dragRow || typeof dragLastY !== 'number') return;
    scrollRunning = true;
    var gen = scrollGen;
    function tick() {
      if (gen !== scrollGen) return;
      if (!dragRow) { stopAutoScroll(); return; }
      var cont = autoScrollStep(dragLastY);
      if (!cont) { stopAutoScroll(); return; }
      if (typeof window.requestAnimationFrame === 'function') schedule();
    }
    function schedule() {
      if (typeof window.requestAnimationFrame === 'function') {
        try {
          window.requestAnimationFrame(function () { tick(); });
          return;
        } catch (err) { /* fall through to the timer */ }
      }
      if (typeof setInterval === 'function') {
        scrollTimer = setInterval(function () { tick(); }, 16);
      }
    }
    schedule();
  }

  function clearDragState() {
    stopAutoScroll();
    if (dragRow && dragRow.classList) dragRow.classList.remove('dragging');
    clearDropMarks();
    dragRow = null;
    dragOrder = null;
    dropAfter = false;
  }

  /* The only path to the parent: DOM order vs the pre-move order. Identical
     (or a length change, i.e. rows we do not own) means nothing moved, so no
     message is posted — a cancelled drag ends up here too. */
  function commitReorder() {
    var rowsEl = rowsHost();
    /* A re-render mid-drag (the bundle replaceChildren()s #rows) detaches
       dragRow; re-inserting it into the fresh list would duplicate its job
       id, so drop the stale drag instead of committing it. */
    if (dragRow && (!rowsEl || dragRow.parentNode !== rowsEl)) {
      clearDragState();
      return;
    }
    var ids = rowJobIds(rowsEl);
    var before = dragOrder;
    var same = !!before && before.length === ids.length && before.join('\u0001') === ids.join('\u0001');
    clearDragState();
    if (!before || before.length !== ids.length || same) return;
    post({ type: 'airadio:reorderTracks', ids: ids });
  }

  function rowUnder(e, rowsEl) {
    var row = e && e.target && e.target.closest ? e.target.closest('.row') : null;
    if (!row || row === dragRow) return null;
    if (!rowsEl.children || row.parentNode !== rowsEl) return null;  /* not a playlist row */
    return row;
  }

  function onDragStart(e) {
    var rowsEl = rowsHost();
    if (!rowsEl) return;
    var grip = e && e.target && e.target.closest ? e.target.closest('.drag-btn') : null;
    var row = grip && grip.closest ? grip.closest('.row') : null;
    if (!row || row.parentNode !== rowsEl) return;
    dragRow = row;
    dragOrder = rowJobIds(rowsEl);
    dropAfter = false;
    if (row.classList) row.classList.add('dragging');
    try {
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', (row.dataset && row.dataset.jobId) || '');
        if (e.dataTransfer.setDragImage) e.dataTransfer.setDragImage(row, 0, 0);
      }
    } catch (err) { /* some UAs refuse setData outside a real drag */ }
    dragActive = true;
    post({ type: 'airadio:dragStart' });
  }

  function onDragOver(e) {
    if (!dragRow) return;
    if (e && e.preventDefault) e.preventDefault();   /* no preventDefault, no drop */
    if (e && typeof e.clientY === 'number') {
      dragLastY = e.clientY;
      startAutoScroll();
    }
    var rowsEl = rowsHost();
    if (!rowsEl) return;
    var row = rowUnder(e, rowsEl);
    if (!row) { clearDropMarks(); dropAfter = false; return; }
    /* mark the side the pointer is over; the DOM only moves on drop */
    var rect = row.getBoundingClientRect ? row.getBoundingClientRect() : null;
    var after = !!rect && e && typeof e.clientY === 'number' &&
      e.clientY > rect.top + rect.height / 2;
    clearDropMarks();
    if (row.classList) row.classList.add(after ? 'drop-after' : 'drop-before');
    dropAfter = after;
  }

  function onDrop(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!dragRow) return;
    var rowsEl = rowsHost();
    /* same stale-drag guard as commitReorder: never move a row that a
       mid-drag re-render detached into the fresh list */
    if (dragRow.parentNode !== rowsEl) { clearDragState(); return; }
    var row = rowsEl ? rowUnder(e, rowsEl) : null;
    if (!row) { commitReorder(); return; }  /* dropped off a row: nothing moves */
    /* the drop's own clientY decides the side — the last dragover's flag can
       be stale if the pointer moved between dragover and drop */
    var rect = row.getBoundingClientRect ? row.getBoundingClientRect() : null;
    var after = !!rect && e && typeof e.clientY === 'number' &&
      e.clientY > rect.top + rect.height / 2;
    rowsEl.insertBefore(dragRow, after ? row.nextSibling : row);
    commitReorder();
  }

  function onDragEnd(e) {
    /* No drop fired (browser suppressed it after an auto-scroll, or the
       release landed off a row): resolve the row under the release point
       from the dragend coordinates so the move still lands. When the drop
       path already ran, dragRow is null and this is skipped. */
    if (dragRow && e && typeof e.clientX === 'number' && typeof e.clientY === 'number' &&
        typeof document.elementFromPoint === 'function') {
      var rowsEl2 = rowsHost();
      var under = null;
      try { under = document.elementFromPoint(e.clientX, e.clientY); } catch (err) { under = null; }
      var target = under && under.closest ? under.closest('.row') : null;
      if (target && target !== dragRow && rowsEl2 && target.parentNode === rowsEl2 &&
          dragRow.parentNode === rowsEl2) {
        var rect = target.getBoundingClientRect ? target.getBoundingClientRect() : null;
        var after = !!rect && e.clientY > rect.top + rect.height / 2;
        rowsEl2.insertBefore(dragRow, after ? target.nextSibling : target);
      }
    }
    /* no drop landed (cancelled, or dropped outside): commit() diffs against
       the unchanged order and posts nothing, then clears the marks */
    commitReorder();
    if (dragActive) {
      dragActive = false;
      post({ type: 'airadio:dragEnd' });
    }
  }

  /* Document-level guards (capture): a pointer drag that leaves #rows keeps
     feeding the auto-scroll loop (the bands above/below the list), and a drop
     released outside #rows is prevented so the browser never navigates to the
     drag payload. Wired once with the #rows listeners, manage mode only. */
  function onDocDragOver(e) {
    if (!dragRow) return;
    if (e && e.preventDefault) e.preventDefault();
    if (e && typeof e.clientY === 'number') {
      dragLastY = e.clientY;
      startAutoScroll();
    }
  }

  function onDocDrop(e) {
    if (dragRow && e && e.preventDefault) e.preventDefault();
  }

  /* #rows scroll offset: persisted for a manual refresh. Harmless legacy —
     the inline desk no longer reloads the page on reorder (only the old
     ?embed iframe path did), so the restore below usually finds nothing. */
  function onRowsScroll() {
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage) {
        sessionStorage.setItem(SCROLL_KEY, String(rowsHost().scrollTop));
      }
    } catch (err) { /* private mode / storage disabled */ }
  }

  function restoreRowsScroll() {
    try {
      if (typeof sessionStorage === 'undefined' || !sessionStorage) return;
      var v = sessionStorage.getItem(SCROLL_KEY);
      if (v == null) return;
      var n = Number(v);
      if (!isFinite(n)) return;
      var rowsEl = rowsHost();
      if (rowsEl) rowsEl.scrollTop = n;
    } catch (err) { /* private mode / storage disabled */ }
  }

  /* Keyboard equivalent: focus a grip, ArrowUp/ArrowDown moves the row one
     step. Same commit, same message — the handle is the accessible path. */
  function onKeyDown(e) {
    if (!e) return;
    var grip = e.target && e.target.closest ? e.target.closest('.drag-btn') : null;
    if (!grip) return;
    var row = grip.closest ? grip.closest('.row') : null;
    var rowsEl = rowsHost();
    if (!row || !rowsEl || !rowsEl.children) return;
    var up = e.key === 'ArrowUp';
    if (!up && e.key !== 'ArrowDown') return;
    var kids = rowsEl.children;
    var i = -1;
    for (var k = 0; k < kids.length; k++) { if (kids[k] === row) { i = k; break; } }
    var to = up ? i - 1 : i + 1;
    if (i < 0 || to < 0 || to >= kids.length) return;  /* no-op at the ends */
    if (e.preventDefault) e.preventDefault();
    if (!dragRow) { dragRow = row; dragOrder = rowJobIds(rowsEl); }  /* keyboard move */
    if (up) rowsEl.insertBefore(row, kids[to]);
    else rowsEl.insertBefore(row, kids[to + 1] || null);
    commitReorder();
    if (grip.focus) grip.focus();
  }

  function wireReorder() {
    if (dndWired || !manageMode()) return;
    var rowsEl = rowsHost();
    if (!rowsEl || !rowsEl.addEventListener) return;
    dndWired = true;
    rowsEl.addEventListener('dragstart', onDragStart);
    rowsEl.addEventListener('dragover', onDragOver);
    rowsEl.addEventListener('drop', onDrop);
    rowsEl.addEventListener('dragend', onDragEnd);
    rowsEl.addEventListener('keydown', onKeyDown);
    rowsEl.addEventListener('scroll', onRowsScroll, { passive: true });
    if (document.addEventListener) {
      document.addEventListener('dragover', onDocDragOver, true);
      document.addEventListener('drop', onDocDrop, true);
    }
  }

  /* Manage-mode chrome: the html class (drops the standalone empty-state and
     local-mp3 button via player-info.css) and the #desk-add slot. Built at
     top level, before the radio-info fetch, so it works even if that fetch
     fails. The slot lives OUTSIDE #rows — the bundle replaceChildren()s
     #rows on every playlist change and would wipe anything inside it. */
  function buildDeskManage() {
    var docEl = document.documentElement;
    if (docEl && docEl.classList) docEl.classList.add('desk-manage');
    /* the desk's scoped player CSS also keys manage-mode rules off
       #radio-root.desk-manage (html-level rules sit outside the inline scope) */
    var root = document.getElementById && document.getElementById('radio-root');
    if (root && root.classList) root.classList.add('desk-manage');
    var rowsEl = document.querySelector ? document.querySelector('#rows') : null;
    if (!rowsEl || !rowsEl.insertAdjacentElement) return;
    var slot = document.createElement('div');
    slot.setAttribute('id', 'desk-add');
    var btn = document.createElement('button');
    btn.setAttribute('type', 'button');
    btn.setAttribute('id', 'desk-add-btn');
    btn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg><span>Add from library</span>';
    var empty = document.createElement('p');
    empty.setAttribute('id', 'desk-add-empty');
    empty.textContent = 'Nothing in the player yet \u2014 add finished tracks from your library.';
    empty.hidden = !!(window.FUSION_PLAYLIST || []).length;
    slot.appendChild(btn);
    slot.appendChild(empty);
    rowsEl.insertAdjacentElement('afterend', slot);
    slot.addEventListener('click', function () { post({ type: 'airadio:browseLibrary' }); });
  }

  function init() {
    decorateRows();
    wireReorder();
    if (manageMode()) restoreRowsScroll();
    ensureQueueSummary();
    var rowsEl = document.querySelector('#rows');
    if (rowsEl && typeof MutationObserver !== 'undefined') {
      /* childList on #rows only: fires on the bundle's replaceChildren() and
         local-mode adds, never on play/pause (which only toggles classes). */
      var obs = new MutationObserver(decorateRows);
      obs.observe(rowsEl, { childList: true });
    }
  }

  if (manageMode()) buildDeskManage();

  var infoLoading = false, lastMissing = '';

  function loadInfo() {
    return fetch(INFO_URL, { cache: 'no-store' })
      .then(function (r) {
        if (!r || !r.ok) throw new Error('radio-info.json status');
        return r.json();
      })
      .then(function (data) {
        var tracks = data && Array.isArray(data.tracks) ? data.tracks : [];
        bySrc = new Map();
        tracks.forEach(function (t) {
          if (t && t.src) bySrc.set(norm(t.src), t);
        });
      });
  }

  function maybeRefreshInfo(missing) {
    var sig = missing.join('|');
    if (infoLoading || sig === lastMissing) return;
    lastMissing = sig;
    infoLoading = true;
    loadInfo()
      .then(function () { infoLoading = false; decorateRows(); })
      .catch(function () { infoLoading = false; });
  }

  loadInfo()
    .then(init)
    .catch(function () {
      /* no overlay — the music keeps playing */
    });
})();
