/* SPDX-License-Identifier: LicenseRef-MITNC-1.1
 * Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
 * Legacy iframe embed detection (external file for CSP script-src 'self'). */
if (window.self !== window.top) {
  document.documentElement.classList.add('embedded');
  window.RADIO_DESK = true;
}
