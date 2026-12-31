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

   Rules that keep it safe next to the bundle:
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
  var SVG_SHARE =
    '<svg class="ti-ico" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M10 13a5 5 0 0 0 7.07 0l2-2a5 5 0 0 0-7.07-7.07l-1.1 1.1"/>' +
    '<path d="M14 11a5 5 0 0 0-7.07 0l-2 2a5 5 0 0 0 7.07 7.07l1.1-1.1"/></svg>';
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

  var REQUESTED_TRACK_ID = '';
  try {
    if (!localMode()) {
      var qTrack = new URLSearchParams(location.search).get('track');
      if (qTrack != null) REQUESTED_TRACK_ID = String(qTrack).trim();
    }
  } catch (e) { REQUESTED_TRACK_ID = ''; }

  /* Fusion desk manage mode: the app copy running in the desk's Radio tab
     gets first-class add/remove affordances. Inline (window.RADIO_INLINE) it
     is always managed unless ?local; a host page may still opt into the old
     framed integration by setting RADIO_DESK explicitly (embed.js does NOT).
     Messages go to the desk SPA (AIRadio.handle inline, postMessage for an
     explicit framed host); the desk owns the picker and all mutations.
     Standalone iframe embeds and ?local pages are listen-only: manageMode()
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
    if (base.length > 120) base = base.slice(0, 120).trim();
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

  /* Download/audio src: generated playlists use ./tracks/... or
     /radio/tracks/...; reject scheme-prefixed values (javascript:, data:)
     so a hand-edited playlist.js cannot put a script URL in href. */
  function safeSrc(u) {
    var s = String(u == null ? '' : u).trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return '';   // javascript:, data:, blob: ...
    if (/^(?:\/\/|\/\\)/.test(s)) return '';       // protocol-relative / backslash host
    return s;
  }

  /* Share links are built from the page's own origin/player path: a
     standalone /radio/ page shares itself (preserving other query params),
     while the desk's inline player uses RADIO_BASE (/radio/) on the current
     origin so recipients land on the public player, not the login-protected
     desk. Never embed a hostname. */
  function shareBaseUrl() {
    var href = '';
    try { href = String(location.href || ''); } catch (e) { href = ''; }
    if (window.RADIO_INLINE) {
      var base = String(window.RADIO_BASE || '/radio/');
      try {
        if (typeof URL === 'function') {
          var ref = href || ((String(location.origin || '')) + '/');
          var iu = new URL(base, ref);
          iu.search = '';
          iu.hash = '';
          return iu.href;
        }
      } catch (e) {}
      var origin = '';
      try { origin = String(location.origin || ''); } catch (e) {}
      return (origin && origin !== 'null' ? origin : '') + base;
    }
    if (href) {
      try {
        if (typeof URL === 'function') {
          var u = new URL(href);
          u.hash = '';
          return u.href;
        }
      } catch (e) {}
      return href.split('#')[0];
    }
    var fallbackOrigin = '';
    try { fallbackOrigin = String(location.origin || ''); } catch (e) {}
    var path = '';
    try { path = String(location.pathname || ''); } catch (e) {}
    var search = '';
    try { search = String(location.search || ''); } catch (e) {}
    return (fallbackOrigin && fallbackOrigin !== 'null' ? fallbackOrigin : '') + path + search;
  }

  function shareUrlFor(jobId) {
    var id = String(jobId == null ? '' : jobId).trim();
    if (!id) return '';
    var base = '';
    try { base = shareBaseUrl(); } catch (e) { base = ''; }
    if (!base) return '';
    try {
      if (typeof URL === 'function') {
        var u = new URL(base);
        u.searchParams.set('track', id);
        u.hash = '';
        return u.href;
      }
    } catch (e) {}
    var clean = base.split('#')[0];
    var q = clean.indexOf('?') >= 0 ? clean.slice(clean.indexOf('?') + 1) : '';
    var parts = q ? q.split('&').filter(function (p) { return p && p.indexOf('track=') !== 0; }) : [];
    parts.push('track=' + encodeURIComponent(id));
    return clean.split('?')[0] + '?' + parts.join('&');
  }

  function legacyCopy(text) {
    try {
      if (!document || !document.createElement || !document.body) return false;
      var ta = document.createElement('textarea');
      ta.value = String(text);
      ta.setAttribute('readonly', '');
      try { ta.setAttribute('style', 'position:fixed;left:-9999px;top:0;opacity:0'); } catch (e) {}
      document.body.appendChild(ta);
      if (ta.select) { try { ta.select(); } catch (e) {} }
      var ok = false;
      try { ok = !!(document.execCommand && document.execCommand('copy')); } catch (e) { ok = false; }
      if (ta.parentNode) {
        if (ta.parentNode.removeChild) ta.parentNode.removeChild(ta);
        else if (ta.parentNode._remove) ta.parentNode._remove(ta);
      }
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    var nav = (typeof navigator !== 'undefined') ? navigator : null;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      try {
        var p = nav.clipboard.writeText(String(text));
        if (p && typeof p.then === 'function') {
          return p.then(function () { return true; }, function () { return legacyCopy(text); });
        }
        return Promise.resolve(legacyCopy(text));
      } catch (e) { return Promise.resolve(legacyCopy(text)); }
    }
    return Promise.resolve(legacyCopy(text));
  }

  function showPlayerMessage(msg) {
    var box = document.querySelector ? document.querySelector('#error') : null;
    if (!box) return;
    box.textContent = msg;
    box.hidden = false;
    if (box.removeAttribute) box.removeAttribute('hidden');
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
    var dlHref = safeSrc(entry.src);
    if (dlHref) h += '<a class="ti-dl" href="' + esc(dlHref) + '" download="' + esc(dlName(entry)) + '">' +
      SVG_DL + '<span>Download MP3</span></a>';
    var jobId = info && info.job_id != null ? String(info.job_id).trim() : '';
    var shareHref = jobId ? shareUrlFor(jobId) : '';
    if (jobId) {
      h += '<button class="ti-share" type="button" data-ti-share data-share-url="' + esc(shareHref) +
        '" title="Copy a link that opens this track" aria-label="Copy a link to this track">' +
        SVG_SHARE + '<span>Copy link</span></button>';
    }
    if (jobId && (window.RADIO_INLINE || (window.RADIO_DESK && window.self !== window.top))) {
      h += '<a class="ti-desk" href="/?job=' + encodeURIComponent(jobId) +
        '">Open in fusion desk</a>';
    }
    h += '</div>';
    if (jobId) {
      h += '<div class="ti-share-out" hidden>' +
        '<input type="text" class="ti-share-url" readonly aria-label="Track link" value="' +
        esc(shareHref) + '" />' +
        '<span class="ti-share-status" role="status" aria-live="polite"></span></div>';
    }
    return h;
  }

  function shareDialog(dialog, jobId, shareBtn) {
    var id = String(jobId == null ? '' : jobId).trim();
    var url = shareUrlFor(id);
    var btn = shareBtn || (dialog && dialog.querySelector ? dialog.querySelector('.ti-share') : null);
    var label = btn && btn.querySelector ? btn.querySelector('span') : null;
    var out = dialog && dialog.querySelector ? dialog.querySelector('.ti-share-out') : null;
    var input = dialog && dialog.querySelector ? dialog.querySelector('.ti-share-url') : null;
    var status = dialog && dialog.querySelector ? dialog.querySelector('.ti-share-status') : null;
    if (out) {
      out.hidden = false;
      if (out.removeAttribute) out.removeAttribute('hidden');
      if (out.scrollIntoView) {
        try { out.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
      }
    }
    if (!url) {
      if (status) status.textContent = 'Could not build a link for this track.';
      return;
    }
    if (input) {
      input.value = url;
      if (input.setAttribute) input.setAttribute('value', url);
    }
    if (status) status.textContent = 'Copying link…';
    copyText(url).then(function (ok) {
      if (label) label.textContent = ok ? 'Copied!' : 'Copy link';
      if (btn && btn.setAttribute) btn.setAttribute('data-copied', ok ? '1' : '0');
      if (status) status.textContent = ok ? 'Link copied' : 'Copy failed — select the link and copy it';
      if (!ok && input) {
        if (input.focus) { try { input.focus(); } catch (e) {} }
        if (input.select) { try { input.select(); } catch (e) {} }
      }
    });
  }

  function openDialog(entry, info) {
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'track-info';
      dlg.addEventListener('click', function (e) {
        if (!e) return;
        if (e.target === dlg) {
          /* only a click outside the dialog box closes it; clicks on its
             own padding also target the dialog element */
          var rect = dlg.getBoundingClientRect ? dlg.getBoundingClientRect() : null;
          var outside = !rect || e.clientX == null || e.clientY == null ||
            e.clientX < rect.left || e.clientX > rect.right ||
            e.clientY < rect.top || e.clientY > rect.bottom;
          if (outside) dlg.close();
          return;
        }
        var share = e.target && e.target.closest ? e.target.closest('.ti-share') : null;
        if (share) {
          if (e.preventDefault) e.preventDefault();
          shareDialog(dlg, dlg.dataset ? dlg.dataset.jobId : '', share);
          return;
        }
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

  function makeRowDragHandle() {
    /* span role=button: Safari historically refuses to start a drag
       from a <button draggable>, while keyboard focus/activation still
       works through tabindex + role. */
    var drag = document.createElement('span');
    drag.className = 'drag-btn';
    drag.setAttribute('role', 'button');
    drag.setAttribute('tabindex', '0');
    drag.setAttribute('draggable', 'true');
    drag.setAttribute('aria-label', 'Drag to reorder');
    drag.setAttribute('title', 'Drag to reorder (or focus and press ↑ ↓)');
    drag.innerHTML = SVG_GRIP;
    return drag;
  }

  function makeRowInfoButton(entry, info) {
    var infoBtn = document.createElement('button');
    infoBtn.className = 'info-btn';
    infoBtn.setAttribute('type', 'button');
    infoBtn.setAttribute('aria-label', 'Musical influences and lyrics');
    infoBtn.setAttribute('title', 'Musical influences, links and lyrics');
    infoBtn.innerHTML = SVG_INFO;
    infoBtn.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      openDialog(entry, info);
    });
    return infoBtn;
  }

  function makeRowDownloadLink(entry) {
    var dlHrefRow = safeSrc(entry.src);
    if (!dlHrefRow) return null;
    var dl = document.createElement('a');
    dl.className = 'dl-btn';
    dl.setAttribute('href', dlHrefRow);
    dl.setAttribute('download', dlName(entry));
    dl.setAttribute('aria-label', 'Download MP3');
    dl.setAttribute('title', 'Download MP3');
    dl.innerHTML = SVG_DL;
    dl.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
    });
    return dl;
  }

  function makeRowMoveControl() {
    var moveCtl = document.createElement('span');
    moveCtl.className = 'move-ctl';
    ['up', 'down'].forEach(function (dir) {
      var mb = document.createElement('button');
      mb.className = 'move-btn move-' + dir;
      mb.setAttribute('type', 'button');
      mb.setAttribute('tabindex', '0');
      mb.setAttribute('aria-label', 'Move track ' + dir);
      mb.setAttribute('title', 'Move track ' + dir);
      mb.textContent = dir === 'up' ? '\u2191' : '\u2193';
      moveCtl.appendChild(mb);
    });
    return moveCtl;
  }

  function makeRowRemoveButton(info) {
    var rm = document.createElement('button');
    rm.className = 'rm-btn';
    rm.setAttribute('type', 'button');
    rm.setAttribute('aria-label', 'Remove from player');
    rm.setAttribute('title', 'Remove from player');
    rm.innerHTML = SVG_X;
    rm.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      post({ type: 'airadio:removeTrack', id: info.job_id });
    });
    return rm;
  }

  function insertRowControls(row, track, drag, infoBtn, dl, rm, moveCtl) {
    if (track && row.insertBefore) {
      /* after button.track, never before it (bundle reads row.firstElementChild);
         final button order: .track, grip, info, dl, remove */
      var after = track;
      if (drag) { row.insertBefore(drag, after.nextSibling); after = drag; }
      row.insertBefore(infoBtn, after.nextSibling);
      after = infoBtn;
      if (dl) { row.insertBefore(dl, after.nextSibling); after = dl; }
      if (rm) { row.insertBefore(rm, after.nextSibling); after = rm; }
      if (moveCtl) row.insertBefore(moveCtl, after.nextSibling);
    } else if (row.appendChild) {
      if (drag) row.appendChild(drag);
      row.appendChild(infoBtn);
      if (dl) row.appendChild(dl);
      if (rm) row.appendChild(rm);
      if (moveCtl) row.appendChild(moveCtl);
    }
  }

  function decorateRow(row, entry, info) {
    var track = row.querySelector ? row.querySelector('.track') : null;
    var manage = manageMode();
    var hasJob = !!(manage && info && info.job_id);
    var drag = null;
    if (hasJob) {
      /* the reorder reads the ids back off the DOM rows, so each row carries
         its own job id; a row without one is skipped from the id list */
      if (row.dataset) {
        row.dataset.jobId = String(info.job_id);
        if (entry.src) row.dataset.src = String(entry.src);
      }
      drag = makeRowDragHandle();
    }
    var infoBtn = makeRowInfoButton(entry, info);
    var dl = makeRowDownloadLink(entry);
    var moveCtl = hasJob ? makeRowMoveControl() : null;
    var rm = hasJob ? makeRowRemoveButton(info) : null;
    insertRowControls(row, track, drag, infoBtn, dl, rm, moveCtl);
  }

  /* ---- "Influences & lyrics" in the now-playing bar ----
     Surfaces the same per-artist attribution (style/about/links) and lyrics
     dialog that the row i buttons open, without hunting for a tiny icon.
     The button lives in .current .copy; the bundle only rewrites #song and
     #byline text, so it survives track changes. Visibility is synced on
     track changes (#song MutationObserver + audio loadstart) and after
     radio-info.json loads. */
  var inflBtn = null;

  function currentEntryInfo() {
    var fp = window.FUSION_PLAYER;
    if (!fp || typeof fp.current !== 'function') return null;
    var cur = null;
    try { cur = fp.current(); } catch (e) { cur = null; }
    if (!cur) return null;
    var list = window.FUSION_PLAYLIST || [];
    var entry = (typeof cur.index === 'number' && cur.index >= 0) ? list[cur.index] : null;
    if ((!entry || (cur.src && norm(entry.src) !== norm(cur.src))) && cur.src) {
      entry = null;  /* indexed entry disagrees with the playing src: rescan, never reuse it */
      var key = norm(cur.src);
      for (var i = 0; i < list.length; i++) {
        if (list[i] && norm(list[i].src) === key) { entry = list[i]; break; }
      }
    }
    if (!entry) return null;
    var info = bySrc.get(norm(entry.src || cur.src));
    if (!info) return null;
    return { entry: entry, info: info };
  }

  function syncInfluences() {
    if (!inflBtn) return;
    var ci = localMode() ? null : currentEntryInfo();
    if (!ci) { inflBtn.hidden = true; return; }
    inflBtn.hidden = false;
  }

  function wireInfluences() {
    if (inflBtn) return;
    var curEl = document.querySelector ? document.querySelector('.current') : null;
    var copy = curEl && curEl.querySelector ? curEl.querySelector('.copy') : null;
    if (!copy || !copy.appendChild) return;
    inflBtn = document.createElement('button');
    inflBtn.setAttribute('type', 'button');
    inflBtn.setAttribute('id', 'influences-btn');
    inflBtn.className = 'infl-btn';
    inflBtn.textContent = 'Influences & lyrics';
    inflBtn.setAttribute('aria-label', 'Musical influences and lyrics');
    inflBtn.setAttribute('title', 'Who inspired this track \u2014 artist links, captions and lyrics');
    inflBtn.hidden = true;
    inflBtn.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      var ci = currentEntryInfo();
      if (ci) openDialog(ci.entry, ci.info);
    });
    copy.appendChild(inflBtn);
    if (typeof MutationObserver !== 'undefined') {
      var songEl = document.querySelector ? document.querySelector('#song') : null;
      if (songEl) {
        new MutationObserver(syncInfluences).observe(songEl, {
          childList: true, characterData: true, subtree: true
        });
      }
    }
    var audioEl = document.querySelector ? document.querySelector('#audio') : null;
    if (audioEl && audioEl.addEventListener) {
      audioEl.addEventListener('loadstart', syncInfluences);
      audioEl.addEventListener('play', syncInfluences);
    }
  }

  /* ---- loading/buffering indicator in the now-playing bar ----
     On a slow connection there is otherwise no feedback while the first
     bytes of a track arrive. This adds a spinner + text pill inside
     .current .copy — built here, never in the HTML, so the same companion
     file serves the standalone page, the inline desk (#radio-root), framed
     embeds (which may have no .current at all) and the public copy. The
     vendored bundle only rewrites #song/#byline text and replaceChildren()
     #rows, so an element appended to .copy survives every re-render.
     Visibility is driven purely by #audio events: a legitimately paused or
     merely selected track never shows it. "Loading\u2026" covers the first
     load, "Buffering\u2026" once the track has started (currentTime > 0 or
     it already reached 'playing'). */
  var loadEl = null;        /* the indicator element (null when .copy is absent) */
  var loadTxt = null;       /* its text holder */
  var loadWired = false;
  var loadStarted = false;  /* the current src reached 'playing' at least once */
  var loadSrc = '';         /* last src seen on loadstart, for the source-change reset */

  function ensureLoadingEl() {
    if (loadEl) return loadEl;
    var curEl = document.querySelector ? document.querySelector('.current') : null;
    var copy = curEl && curEl.querySelector ? curEl.querySelector('.copy') : null;
    if (!copy || !copy.appendChild) return null;
    loadEl = document.createElement('span');
    loadEl.className = 'radio-loading';
    loadEl.setAttribute('role', 'status');
    loadEl.setAttribute('aria-live', 'polite');
    loadEl.hidden = true;
    var spin = document.createElement('span');
    spin.className = 'radio-loading-spin';
    spin.setAttribute('aria-hidden', 'true');
    loadTxt = document.createElement('span');
    loadTxt.className = 'radio-loading-text';
    loadEl.appendChild(spin);
    loadEl.appendChild(loadTxt);
    copy.appendChild(loadEl);
    return loadEl;
  }

  function showLoading() {
    var el0 = ensureLoadingEl();
    if (!el0 || !loadTxt) return;
    var audioEl = document.querySelector ? document.querySelector('#audio') : null;
    var ct = (audioEl && typeof audioEl.currentTime === 'number') ? audioEl.currentTime : 0;
    loadTxt.textContent = (loadStarted || ct > 0) ? 'Buffering\u2026' : 'Loading\u2026';
    el0.hidden = false;
  }

  function hideLoading() {
    var el0 = ensureLoadingEl();
    if (el0) el0.hidden = true;
  }

  function wireLoading() {
    /* create the hidden indicator up front (no-op without .current/.copy);
       plain listeners on #audio — no interference with the bundle's own */
    ensureLoadingEl();
    if (loadWired) return;
    var audioEl = document.querySelector ? document.querySelector('#audio') : null;
    if (!audioEl || !audioEl.addEventListener) return;
    loadWired = true;
    var HAVE_FUTURE_DATA = 3;
    audioEl.addEventListener('loadstart', function () {
      var s = '';
      try {
        s = String((audioEl.getAttribute && audioEl.getAttribute('src')) || audioEl.currentSrc || '');
      } catch (e) { s = ''; }
      /* a new source resets the "already started" flag: a fresh track is a
         Loading\u2026 even if the previous one was Buffering\u2026 */
      if (s && s !== loadSrc) { loadSrc = s; loadStarted = false; }
      if (!audioEl.paused) showLoading();
    });
    /* a slow play(): the play event lands before the first bytes arrive */
    audioEl.addEventListener('play', function () {
      if (audioEl.readyState < HAVE_FUTURE_DATA) showLoading();
    });
    audioEl.addEventListener('waiting', function () { if (!audioEl.paused) showLoading(); });
    audioEl.addEventListener('stalled', function () { if (!audioEl.paused) showLoading(); });
    audioEl.addEventListener('playing', function () { loadStarted = true; hideLoading(); });
    audioEl.addEventListener('canplay', hideLoading);
    audioEl.addEventListener('canplaythrough', hideLoading);
    audioEl.addEventListener('pause', hideLoading);
    audioEl.addEventListener('ended', hideLoading);
    audioEl.addEventListener('error', hideLoading);
    audioEl.addEventListener('abort', hideLoading);
    audioEl.addEventListener('emptied', function () { loadStarted = false; hideLoading(); });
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
    syncInfluences();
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
  var dragRow = null;      /* the row being dragged */
  var dragOrder = null;    /* its id order before the move, for the diff */
  var kbTimer = null;      /* pending coalesced keyboard reorder */
  var kbBase = null;       /* DOM order before the keyboard burst started */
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

  /* Move one row up/down in the DOM; used by keyboard arrows and the touch
     up/down buttons. Returns false at the ends (no-op). */
  function moveRowOne(row, up) {
    var rowsEl = rowsHost();
    if (!row || !rowsEl || !rowsEl.children) return false;
    var kids = rowsEl.children;
    var i = -1;
    for (var k = 0; k < kids.length; k++) { if (kids[k] === row) { i = k; break; } }
    var to = up ? i - 1 : i + 1;
    if (i < 0 || to < 0 || to >= kids.length) return false;
    if (up) rowsEl.insertBefore(row, kids[to]);
    else rowsEl.insertBefore(row, kids[to + 1] || null);
    return true;
  }

  /* Arrow-key bursts coalesce into one reorder message 250 ms after the last
     press; the DOM moves immediately so repeated presses feel responsive. */
  function flushKeyboardReorder() {
    if (kbTimer) { clearTimeout(kbTimer); kbTimer = null; }
    var before = kbBase;
    kbBase = null;
    if (!before) return;
    var ids = rowJobIds(rowsHost());
    if (!ids.length || before.length !== ids.length || before.join('\u0001') === ids.join('\u0001')) return;
    post({ type: 'airadio:reorderTracks', ids: ids });
  }

  function queueKeyboardReorder(rowsEl, row, up) {
    if (!kbTimer) kbBase = rowJobIds(rowsEl);
    if (!moveRowOne(row, up)) {
      if (!kbTimer) kbBase = null;
      return false;
    }
    if (kbTimer) clearTimeout(kbTimer);
    kbTimer = setTimeout(flushKeyboardReorder, 250);
    return true;
  }

  function flushKeyboardNow() {
    if (kbTimer) flushKeyboardReorder();
  }

  function onMoveClick(e) {
    var tgt = e && e.target && e.target.closest ? e.target : null;
    var btn = tgt ? tgt.closest('.move-btn') : null;
    /* Move-only affordances (the up/down buttons and the drag grip): isolate
       their clicks from any row-level activation, the same stopPropagation
       discipline as the direct .info/.dl/.rm listeners — a move-only touch,
       tap or keyboard activation must not also fire the row's default action. */
    var grip = !btn && tgt ? tgt.closest('.drag-btn') : null;
    if ((btn || grip) && e.stopPropagation) e.stopPropagation();
    if (!btn) return;
    var row = btn.closest ? btn.closest('.row') : null;
    var rowsEl = rowsHost();
    if (!row || !rowsEl) return;
    flushKeyboardNow();
    if (e.preventDefault) e.preventDefault();
    if (!dragRow) { dragRow = row; dragOrder = rowJobIds(rowsEl); }
    if (!moveRowOne(row, btn.classList && btn.classList.contains('move-up'))) {
      clearDragState();
      return;
    }
    commitReorder();
  }

  function onRowsFocusOut() { if (kbTimer) flushKeyboardReorder(); }

  function rowUnder(e, rowsEl) {
    var row = e && e.target && e.target.closest ? e.target.closest('.row') : null;
    if (!row || row === dragRow) return null;
    if (!rowsEl.children || row.parentNode !== rowsEl) return null;  /* not a playlist row */
    return row;
  }

  function onDragStart(e) {
    var rowsEl = rowsHost();
    if (!rowsEl) return;
    flushKeyboardNow();  /* a pending keyboard burst becomes one message first */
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
     step. Bursts are coalesced (see queueKeyboardReorder). Touch devices get
     explicit up/down buttons rendered after the row actions. */
  function onKeyDown(e) {
    if (!e) return;
    var grip = e.target && e.target.closest ? e.target.closest('.drag-btn') : null;
    if (!grip) return;
    var row = grip.closest ? grip.closest('.row') : null;
    var rowsEl = rowsHost();
    if (!row || !rowsEl || !rowsEl.children) return;
    var up = e.key === 'ArrowUp';
    if (!up && e.key !== 'ArrowDown') return;
    if (e.preventDefault) e.preventDefault();
    queueKeyboardReorder(rowsEl, row, up);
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
    rowsEl.addEventListener('click', onMoveClick);
    rowsEl.addEventListener('focusout', onRowsFocusOut);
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

  /* ---- remember radio volume/mute, last track and per-track position ----
     Separate key from radio_playback (Fusion previews). Restored selection is
     paused — never autoplay — and positions resume when a track is selected. */
  var RADIO_STATE_KEY = 'radio_player_state';
  var skipRestoreSrcKey = '';   /* ?track= links start at the beginning */
  var playMemWired = false;
  function readRadioState() {
    try {
      var s = JSON.parse(localStorage.getItem(RADIO_STATE_KEY) || 'null');
      return (s && typeof s === 'object') ? s : {};
    } catch (e) { return {}; }
  }
  function writeRadioState(st) {
    try {
      st.at = Date.now();
      localStorage.setItem(RADIO_STATE_KEY, JSON.stringify(st));
    } catch (e) { /* storage unavailable */ }
  }
  /* Stable playlist-relative key: browsers resolve the audio src IDL property
     to an absolute URL, and the base path differs between inline and standalone. */
  function srcKey(s) {
    var raw = String(s == null ? '' : s);
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
      try { raw = new URL(raw, location.href || 'http://local/').pathname; } catch (e) { /* ignore */ }
    }
    return norm(raw);
  }
  function playbackMuted(muteBtn) {
    if (!muteBtn) return false;
    var l = (muteBtn.getAttribute('aria-label') || muteBtn.getAttribute('title') || '').toLowerCase();
    return l.indexOf('unmute') === 0;
  }

  function applySavedVolume(volInput, saved, persist) {
    if (!volInput) return;
    if (typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1) {
      volInput.value = String(saved.volume);
      try {
        if (typeof volInput.oninput === 'function') volInput.oninput({ target: volInput });
        else if (volInput.dispatchEvent) volInput.dispatchEvent(new Event('input'));
      } catch (e) { /* ignore */ }
    }
    volInput.addEventListener('input', persist);
  }

  function applySavedMute(muteBtn, saved, persist) {
    if (!muteBtn) return;
    // Apply mute after volume, but never click when a saved volume of 0 is
    // already muted: the bundle's mute handler treats volume 0 as "unmute to
    // 0.75", which would destroy a saved {volume: 0, muted: true} state.
    if (saved.muted && saved.volume !== 0) {
      try { muteBtn.click(); } catch (e) { /* ignore */ }
    }
    muteBtn.addEventListener('click', function () { setTimeout(persist, 0); });
  }

  function restoreLastSelectedTrack(lastSrc) {
    if (!lastSrc || !window.FUSION_PLAYER || typeof window.FUSION_PLAYER.select !== 'function') return;
    var list = window.FUSION_PLAYLIST || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && srcKey(list[i].src) === lastSrc) {
        try { window.FUSION_PLAYER.select(i); } catch (e) { /* ignore */ }
        break;
      }
    }
  }

  function wireAudioPositionMemory(audioEl, positions, mem, persist) {
    audioEl.addEventListener('loadstart', function () {
      var src = srcKey(audioEl.getAttribute('src') || '');
      if (!src) return;
      mem.lastSrc = src;
      mem.restorePos = (skipRestoreSrcKey && src === skipRestoreSrcKey)
        ? null : ((typeof positions[src] === 'number') ? positions[src] : null);
      persist();
    });
    audioEl.addEventListener('loadedmetadata', function () {
      if (skipRestoreSrcKey && srcKey(audioEl.getAttribute('src') || '') === skipRestoreSrcKey) {
        mem.restorePos = null;
        skipRestoreSrcKey = '';
      }
      if (mem.restorePos == null || mem.restorePos < 1) { mem.restorePos = null; return; }
      try {
        if (isFinite(audioEl.duration) && audioEl.duration > 0 &&
            mem.restorePos < audioEl.duration - 1 && audioEl.currentTime < 1) {
          audioEl.currentTime = mem.restorePos;
        }
      } catch (e) { /* not seekable */ }
      mem.restorePos = null;
    });
    audioEl.addEventListener('timeupdate', function () {
      var now = Date.now();
      if (now - mem.saveAt < 1000) return;
      var t = Number(audioEl.currentTime);
      var src = srcKey(audioEl.getAttribute('src') || '');
      if (!src || !isFinite(t) || t <= 0) return;
      mem.saveAt = now;
      positions[src] = Math.round(t * 10) / 10;
      var keys = Object.keys(positions);
      while (keys.length > 40) { try { delete positions[keys.shift()]; } catch (e) { break; } }
      persist();
    });
  }

  function wirePlaybackMemory() {
    if (playMemWired) return;
    playMemWired = true;
    if (typeof localStorage === 'undefined') return;
    var audioEl = document.querySelector ? document.querySelector('#audio') : null;
    var volInput = document.querySelector ? document.querySelector('#volume') : null;
    var muteBtn = document.querySelector ? document.querySelector('#mute') : null;
    var saved = readRadioState();
    var positions = (saved.positions && typeof saved.positions === 'object') ? saved.positions : {};
    var mem = {
      lastSrc: typeof saved.lastSrc === 'string' ? saved.lastSrc : '',
      restorePos: null,
      saveAt: 0
    };
    function persist() {
      var vol = volInput ? Number(volInput.value) : 0.75;
      writeRadioState({
        volume: (typeof vol === 'number' && isFinite(vol)) ? vol : 0.75,
        muted: playbackMuted(muteBtn), lastSrc: mem.lastSrc, positions: positions,
      });
    }
    if (volInput) applySavedVolume(volInput, saved, persist);
    if (muteBtn) applySavedMute(muteBtn, saved, persist);
    if (mem.lastSrc) restoreLastSelectedTrack(mem.lastSrc);
    if (audioEl && audioEl.addEventListener) wireAudioPositionMemory(audioEl, positions, mem, persist);
  }

  function init(skipDecorate) {
    wirePlaybackMemory();
    wireInfluences();
    wireLoading();
    if (!skipDecorate) decorateRows();
    wireReorder();
    if (manageMode()) restoreRowsScroll();
    ensureQueueSummary();
    syncInfluences();
    var rowsEl = document.querySelector('#rows');
    if (rowsEl && typeof MutationObserver !== 'undefined') {
      /* childList on #rows only: fires on the bundle's replaceChildren() and
         local-mode adds, never on play/pause (which only toggles classes). */
      var obs = new MutationObserver(decorateRows);
      obs.observe(rowsEl, { childList: true });
    }
  }

  if (manageMode()) buildDeskManage();

  function findTrackByJobId(jobId) {
    var id = String(jobId == null ? '' : jobId).trim();
    if (!id) return null;
    var info = null;
    bySrc.forEach(function (t) {
      if (!info && t && String(t.job_id == null ? '' : t.job_id).trim() === id) info = t;
    });
    if (!info) return null;
    var key = norm(info.src || '');
    var list = window.FUSION_PLAYLIST || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && norm(list[i].src) === key) {
        return { index: i, entry: list[i], info: info };
      }
    }
    return null;
  }

  var trackRequestAttempted = false;
  function applyRequestedTrack() {
    if (trackRequestAttempted) return;
    if (!REQUESTED_TRACK_ID || localMode()) return;
    trackRequestAttempted = true;
    var hit = findTrackByJobId(REQUESTED_TRACK_ID);
    if (!hit) {
      showPlayerMessage('That track link is no longer available.');
      return;
    }
    var fp = window.FUSION_PLAYER;
    if (!fp || typeof fp.select !== 'function') {
      showPlayerMessage('Press Play to start this track.');
      return;
    }
    try {
      if (hit.entry && hit.entry.src) skipRestoreSrcKey = srcKey(hit.entry.src);
      fp.select(hit.index);
    } catch (e) {
      showPlayerMessage('That track link could not be opened.');
      return;
    }
    var playBtn = document.querySelector ? document.querySelector('.play') : null;
    if (playBtn && typeof playBtn.click === 'function') {
      try { playBtn.click(); return; } catch (e) {}
    }
    var audioEl = document.querySelector ? document.querySelector('#audio') : null;
    if (audioEl && typeof audioEl.play === 'function') {
      try {
        var p = audioEl.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function (err) {
            if (err && err.name === 'NotAllowedError') showPlayerMessage('Press Play to enable audio.');
            else showPlayerMessage('This track could not be played.');
          });
        }
        return;
      } catch (e) {
        showPlayerMessage('Press Play to enable audio.');
        return;
      }
    }
    showPlayerMessage('Press Play to start this track.');
  }

  var infoLoading = false, lastMissing = '';

  function loadInfo() {
    return fetch(INFO_URL, { cache: 'no-store' })
      .then(function (r) {
        if (!r || !r.ok) {
          /* Consume/cancel the error body: over HTTP/1.1 keep-alive a
             discarded fetch response to a no-store 404 stays pending in
             Chromium forever (and blocks networkidle in real browsers). */
          try {
            if (r && r.body && r.body.cancel) { r.body.cancel(); }
            else if (r && r.text) { r.text().catch(function () {}); }
          } catch (e) {}
          throw new Error('radio-info.json status');
        }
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
      .catch(function () {
        infoLoading = false;
        lastMissing = '';   // transient failure: allow the next decorateRows to retry
      });
  }

  loadInfo()
    .then(function () { init(false); applyRequestedTrack(); })
    .catch(function () {
      /* radio-info.json missing/unreachable (fresh checkout before the first
         export): still wire the row observer and reorder hooks so the next
         playlist change can decorate and retry the fetch without a reload.
         The music keeps playing either way. */
      try { init(true); ensureQueueSummary(); } catch (e) { /* stay silent */ }
      try { applyRequestedTrack(); } catch (e) { /* stay silent */ }
    });
})();
