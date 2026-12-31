/* SPDX-License-Identifier: LicenseRef-MITNC-1.1
 * Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
 * Pure view selection for the desk Queue tab. Loaded before app.js in the
 * browser and required by Node tests directly. */
(function (root) {
  'use strict';

  var RECENT_MAX = 5;
  var FAILED_MAX = 10;

  function ts(v) {
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function isActive(j) {
    return !!(j && (j.status === 'queued' || j.status === 'rendering'));
  }

  /* Active (oldest first: what runs next is on top), recent failures capped
     at FAILED_MAX, and the last RECENT_MAX completions. */
  function opsView(jobs) {
    var list = Array.isArray(jobs) ? jobs.filter(function (j) {
      return j && typeof j === 'object';
    }) : [];
    var active = list.filter(isActive).slice().sort(function (a, b) {
      return ts(a.created) - ts(b.created);
    });
    var failed = list.filter(function (j) { return j.status === 'failed'; })
      .slice().sort(function (a, b) { return ts(b.created) - ts(a.created); });
    var recent = list.filter(function (j) { return j.status === 'done'; })
      .slice().sort(function (a, b) {
        return ts(b.finished || b.created) - ts(a.finished || a.created);
      })
      .slice(0, RECENT_MAX);
    return {
      active: active,
      failed: failed.slice(0, FAILED_MAX),
      failedExtra: Math.max(0, failed.length - FAILED_MAX),
      recent: recent
    };
  }

  function searchText(j, slugName) {
    if (!j || typeof j !== 'object') return '';
    var resolve = typeof slugName === 'function'
      ? function (s) { try { return slugName(s) || ''; } catch (e) { return ''; } }
      : function () { return ''; };
    var parts = [
      j.id, j.label, j.title, j.a, j.b, resolve(j.a_slug), resolve(j.b_slug),
      j.caption, j.prompt, j.error
    ];
    return parts.map(function (v) { return v == null ? '' : String(v); })
      .join(' ').toLowerCase();
  }

  function searchJobs(jobs, query, slugName) {
    if (!Array.isArray(jobs)) return [];
    var q = String(query == null ? '' : query).trim().toLowerCase();
    if (!q) return jobs.slice();
    return jobs.filter(function (j) {
      return searchText(j, slugName).indexOf(q) !== -1;
    });
  }

  /* Merge fresh poll records over older history pages; fresh wins on id. */
  function mergeJobs(fresh, older) {
    var seen = Object.create(null);
    var out = [];
    function add(list) {
      if (!Array.isArray(list)) return;
      list.forEach(function (j) {
        if (!j || typeof j !== 'object' || j.id == null) return;
        var id = String(j.id);
        if (seen[id]) return;
        seen[id] = true;
        out.push(j);
      });
    }
    add(fresh);
    add(older);
    out.sort(function (a, b) { return ts(b.created) - ts(a.created); });
    return out;
  }

  var api = {
    RECENT_MAX: RECENT_MAX,
    FAILED_MAX: FAILED_MAX,
    opsView: opsView,
    searchText: searchText,
    searchJobs: searchJobs,
    mergeJobs: mergeJobs
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AIQueueView = api;
})(typeof window !== 'undefined' ? window : null);
