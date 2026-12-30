/* SPDX-License-Identifier: LicenseRef-MITNC-1.1
 * Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
 * Pure validation for messages the inline player sends to the desk. Loaded
 * before app.js in the browser and required by Node tests directly. */
(function (root) {
  'use strict';

  /* A reorder request may only permute the already-published ids: same length,
     same multiset, and different order. Returns the normalised id list or null. */
  function validReorder(ids, current) {
    if (!Array.isArray(ids) || !Array.isArray(current)) return null;
    var next = ids.map(function (x) { return String(x); });
    var cur = current.map(function (x) { return String(x); });
    if (next.length !== cur.length) return null;
    if ([].concat(next).sort().join('\u0001') !== [].concat(cur).sort().join('\u0001')) return null;
    for (var i = 0; i < next.length; i++) if (next[i] !== cur[i]) return next;
    return null;  // identical order: nothing moved
  }

  var api = { validReorder: validReorder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AIRadioValidate = api;
})(typeof window !== 'undefined' ? window : null);
