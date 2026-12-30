/* SPDX-License-Identifier: LicenseRef-MITNC-1.1
 * Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
 * Iframe embed detection (external file for CSP script-src 'self').
 *
 * An iframe embed of the public player is LISTEN-ONLY. Only the desk's inline
 * player (RADIO_INLINE, see webapp/static/bootstrap.js) enters manage mode;
 * setting RADIO_DESK here would hand every third-party embed dead add/remove
 * and reorder controls whose postMessage the external parent cannot handle. */
if (window.self !== window.top) {
  document.documentElement.classList.add('embedded');
}
