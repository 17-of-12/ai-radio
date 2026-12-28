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
*/
(function () {
  'use strict';

  if (typeof document === 'undefined' || typeof window === 'undefined' ||
      typeof fetch === 'undefined') return;

  var INFO_URL = './radio-info.json';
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

  /* Same rule the generator uses for its keys: decode, then strip one leading ./ */
  function norm(s) {
    var out;
    try { out = decodeURIComponent(String(s == null ? '' : s)); }
    catch (e) { out = String(s == null ? '' : s); }
    return out.replace(/^\.\//, '');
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

  /* Fusion desk manage mode: the app copy embedded in the desk's Radio tab
     (iframe) gets first-class add/remove affordances. The iframe only posts
     messages; the desk SPA owns the picker and all mutations. Standalone and
     ?local pages keep today's behaviour: not embedded (window.self ===
     window.top), no RADIO_DESK, or local mode means manageMode() is false
     and none of this changes the page. */
  function manageMode() {
    try {
      return !!window.RADIO_DESK && window.self !== window.top && !localMode();
    } catch (e) { return false; }
  }

  function post(msg) {
    try { window.parent.postMessage(msg, location.origin); }
    catch (e) { /* no reachable parent — the button is inert there anyway */ }
  }

  function fmtDur(sec) {
    if (typeof sec !== 'number' || !isFinite(sec) || sec < 0) return '';
    var s = Math.round(sec);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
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
           (iframe), don't navigate the frame — hand the job id to the parent. */
        var desk = e.target && e.target.closest ? e.target.closest('.ti-desk') : null;
        if (desk && window.parent && window.parent !== window) {
          if (e.preventDefault) e.preventDefault();
          window.parent.postMessage({ type: 'airadio:openJob', id: dlg.dataset.jobId || '' }, location.origin);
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
      document.body.appendChild(dlg);
    }
    if (dlg.dataset) dlg.dataset.jobId = info.job_id || '';
    dlg.innerHTML = dialogHtml(entry, info);
    dlg.showModal();
  }

  function decorateRow(row, entry, info) {
    var track = row.querySelector ? row.querySelector('.track') : null;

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
    if (manageMode() && info && info.job_id) {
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
         final button order: .track, info, dl, remove */
      row.insertBefore(infoBtn, track.nextSibling);
      row.insertBefore(dl, infoBtn.nextSibling);
      if (rm) row.insertBefore(rm, dl.nextSibling);
    } else if (row.appendChild) {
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
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row) continue;
      if (row.dataset && row.dataset.infoDecorated) continue;
      var entry = playlist[i];
      if (!entry || !entry.src) continue;
      var info = bySrc.get(norm(entry.src));
      if (!info) continue;
      var img = row.querySelector ? row.querySelector('img') : null;
      if (img && img.src && String(img.src).indexOf('blob:') === 0) continue;
      decorateRow(row, entry, info);
      if (row.dataset) row.dataset.infoDecorated = '1';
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
    var rowsEl = document.querySelector('#rows');
    if (rowsEl && typeof MutationObserver !== 'undefined') {
      /* childList on #rows only: fires on the bundle's replaceChildren() and
         local-mode adds, never on play/pause (which only toggles classes). */
      var obs = new MutationObserver(decorateRows);
      obs.observe(rowsEl, { childList: true });
    }
  }

  if (manageMode()) buildDeskManage();

  fetch(INFO_URL, { cache: 'no-store' })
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
      init();
    })
    .catch(function () {
      /* no overlay — the music keeps playing */
    });
})();
