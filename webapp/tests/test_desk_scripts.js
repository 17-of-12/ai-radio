#!/usr/bin/env node
// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* Script-load safety net for the desk, run from the repo root:
 *   node webapp/tests/test_desk_scripts.js
 *
 * The desk is classic scripts sharing one global scope (no build step, no
 * modules). This checks the failure modes that split only shows up in a
 * browser:
 *   1. every <script src> the desk page loads exists on disk;
 *   2. every desk script compiles on its own (vm.Script);
 *   3. the desk scripts concatenated in load order compile — classic scripts
 *      share one scope, so a duplicate top-level const/let across files is a
 *      hard load failure (SyntaxError) that per-file checks cannot see;
 *   4. no two desk modules define the same top-level function or var name —
 *      a silent overwrite the concatenation check cannot see either;
 *   5. the desk module manifest: every desk module is referenced exactly once
 *      in index.html and the relative order is the dependency order (a
 *      dropped or reordered module breaks the page at load time). */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.join(__dirname, '..', '..');
const STATIC_DIR = path.join(REPO, 'webapp', 'static');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log(`  ok  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}${extra ? ' — ' + extra : ''}`); }
}

/* every <script src="..."> in load order */
const html = fs.readFileSync(path.join(STATIC_DIR, 'index.html'), 'utf8');
const srcs = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1]);
check('index.html references scripts', srcs.length > 0, `${srcs.length} found`);

function diskPath(src) {
  const clean = src.split('?')[0];
  return clean.startsWith('/radio/')
    ? path.join(REPO, 'webapp', 'radio', clean.slice('/radio/'.length))
    : path.join(STATIC_DIR, clean);
}

/* 1. every referenced script exists on disk (query strings stripped) */
for (const src of srcs) {
  const file = diskPath(src);
  check(`script exists: ${src}`, fs.existsSync(file), file);
}

/* desk scripts: loaded by the desk page, excluding the vendored /radio/* bundle */
const deskSrcs = srcs.filter(s => !s.startsWith('/radio/'));
const cleanSrcs = srcs.map(s => s.split('?')[0]);

/* 1b. the desk module manifest in dependency order: every module is
   referenced exactly once and the relative order is core -> catalog ->
   roster -> fusion -> queue -> jobs -> radio. A dropped module or a
   reordered tag breaks the page at load time in ways per-file checks
   cannot see. */
const DESK_MANIFEST = [
  '/desk-core.js', '/desk-catalog.js', '/desk-roster.js', '/desk-fusion.js',
  '/desk-queue.js', '/desk-jobs.js', '/desk-radio.js',
];
for (const m of DESK_MANIFEST) {
  const n = cleanSrcs.filter(s => s === m).length;
  check(`desk module referenced exactly once: ${m}`, n === 1, `${n} script tags`);
}
const manifestOrder = cleanSrcs.filter(s => DESK_MANIFEST.includes(s));
check('desk modules in dependency order',
  manifestOrder.join(',') === DESK_MANIFEST.join(','),
  `found: ${manifestOrder.join(', ') || '(none)'}`);

const sources = new Map();

/* 2. each desk script compiles on its own */
for (const src of deskSrcs) {
  const file = diskPath(src);
  let text;
  try { text = fs.readFileSync(file, 'utf8'); }
  catch (e) { check(`compile ${src}`, false, e.message); continue; }
  sources.set(src, text);
  try { new vm.Script(text, { filename: file }); check(`compile ${src}`, true); }
  catch (e) { check(`compile ${src}`, false, e.message); }
}

/* 3. concatenation in load order: duplicate top-level const/let fails here */
const joinable = deskSrcs.filter(s => sources.has(s));
const joined = joinable.map(s => sources.get(s)).join('\n;\n');
try {
  new vm.Script(joined, { filename: 'desk-concatenated.js' });
  check('concatenated desk scripts compile (no duplicate top-level const/let)', true);
} catch (e) {
  check('concatenated desk scripts compile (no duplicate top-level const/let)', false, e.message);
}

/* 4. unique top-level function/var names across the desk modules loaded
   after queue-view.js (the vendored /radio/* bundle and queue-view.js itself
   are excluded: the bundle is third-party and queue-view is an IIFE). A
   duplicate `function` is a silent overwrite; a duplicate top-level `var`
   is too (const/let duplicates are a hard SyntaxError, covered by check 3). */
const qi = deskSrcs.indexOf('/queue-view.js');
const scanSrcs = (qi < 0 ? deskSrcs : deskSrcs.slice(qi + 1));
const FN_RE = /^(?:async\s+)?function\s+([A-Za-z0-9_$]+)/;
const VAR_RE = /^var\s+([A-Za-z0-9_$]+)/;
const seen = new Map();
let fnCount = 0, dupCount = 0;
for (const src of scanSrcs) {
  const text = sources.get(src);
  if (text == null) continue;
  for (const line of text.split('\n')) {
    const m = FN_RE.exec(line) || VAR_RE.exec(line);
    if (!m) continue;
    fnCount++;
    const name = m[1];
    if (seen.has(name)) {
      dupCount++;
      check(`unique top-level function/var name: ${name}`, false,
        `defined in both ${seen.get(name)} and ${src}`);
    } else {
      seen.set(name, src);
    }
  }
}
check('no duplicate top-level function/var names', dupCount === 0, `${dupCount} duplicates`);

console.log(`\ndesk scripts: ${srcs.length} script tags, ${deskSrcs.length} desk scripts, ` +
  `${fnCount} top-level functions scanned in ${scanSrcs.length} modules`);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);