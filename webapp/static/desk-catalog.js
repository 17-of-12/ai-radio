// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Desk catalog: artist lookups, the roster grid, cover selects and the
artist/attribution helpers. Public API: indexArtistNames, artistRec,
artistName, loadCatalog, rosterListFor, rosterCountText, refreshRoster,
fillCoverSelects, renderRoster (plus its top-level #roster-search filter
listener), artistSlug, jobArt, jobStyle, nameForSlug, LINK_FIELDS,
linksHtml, artistAttribution. */
'use strict';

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

function nameForSlug(s) {
  const a = state.artists.find(x => x.slug === s);
  return a ? a.artist : s;
}
