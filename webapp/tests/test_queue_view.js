#!/usr/bin/env node
// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
'use strict';
const path = require('path');
const QV = require(path.join(__dirname, '..', 'static', 'queue-view.js'));
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log(`  ok  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}${extra ? ' — ' + extra : ''}`); }
}
const ids = (list) => list.map(j => j.id).join(',');

/* opsView: order + caps + failed vs done-with-failed-cover */
const jobs = [];
for (let i = 0; i < 20; i++) {
  jobs.push({ id: 'f' + i, kind: 'music', status: 'failed', created: 1000 + i });
}
jobs.push({ id: 'a2', kind: 'cover', status: 'queued', created: 300 });
jobs.push({ id: 'a1', kind: 'music', status: 'queued', created: 100 });
jobs.push({ id: 'a3', kind: 'music', status: 'rendering', created: 200 });
for (let i = 0; i < 8; i++) {
  jobs.push({ id: 'd' + i, kind: 'music', status: 'done', created: 2000 + i, finished: 5000 + i });
}
jobs.push({ id: 'df', kind: 'music', status: 'done', created: 3000, finished: 6000, cover_status: 'failed', cover_error: 'x' });
const ops = QV.opsView(jobs);
check('active is created-ascending (execution order) across kinds',
  ids(ops.active) === 'a1,a3,a2', ids(ops.active));
check('failed is created-descending and capped at 10',
  ops.failed.length === 10 && ops.failed[0].id === 'f19' && ops.failed[9].id === 'f10', ids(ops.failed));
check('failedExtra reports overflow beyond cap', ops.failedExtra === 10, String(ops.failedExtra));
check('recent is finished-descending and capped at RECENT_MAX',
  ops.recent.length === QV.RECENT_MAX && ids(ops.recent) === 'df,d7,d6,d5,d4', ids(ops.recent));
check('done job with failed cover is not in Recent failures',
  !ops.failed.some(j => j.id === 'df'));
check('queued cover job is Active', ops.active.some(j => j.id === 'a2'));
check('opsView tolerates missing/non-array input',
  QV.opsView(null).active.length === 0 && QV.opsView([null, 1, {}]).recent.length === 0);

/* search */
const searchable = [
  { id: '20261231-abc', kind: 'music', a: 'God Module', b: 'Wumpscut', caption: 'EBM bass', label: 'Night Track' },
  { id: '20261231-def', kind: 'music', a: 'Chiasm', b: 'Zombie Girl', caption: 'dark synth', title: 'Hollow' },
  { id: 'cover-1', kind: 'cover', a_slug: 'a-slug', b_slug: 'b-slug', prompt: 'neon cover prompt', error: 'boom failure' },
];
const resolve = (s) => ({ 'a-slug': 'Alpha Band', 'b-slug': 'Beta Band' }[s] || s);
check('search empty query returns all',
  QV.searchJobs(searchable, '  ', resolve).length === 3);
check('search matches id substring',
  ids(QV.searchJobs(searchable, 'abc', resolve)) === '20261231-abc');
check('search matches label/title/artist/caption case-insensitively',
  QV.searchJobs(searchable, 'night track', resolve).length === 1 &&
  QV.searchJobs(searchable, 'wumpscut', resolve).length === 1 &&
  QV.searchJobs(searchable, 'EBM', resolve).length === 1 &&
  QV.searchJobs(searchable, 'hollow', resolve).length === 1);
check('search resolves slugs through resolver and matches prompt/error',
  QV.searchJobs(searchable, 'alpha band', resolve).length === 1 &&
  QV.searchJobs(searchable, 'neon cover', resolve).length === 1 &&
  QV.searchJobs(searchable, 'boom failure', resolve).length === 1);
check('search excludes non-matching and tolerates bad input',
  QV.searchJobs(searchable, 'zzz', resolve).length === 0 &&
  QV.searchJobs(null, 'x', resolve).length === 0);

/* merge */
const fresh = [
  { id: 'b', status: 'done', created: 20, v: 'fresh' },
  { id: 'a', status: 'done', created: 30, v: 'fresh' },
];
const older = [
  { id: 'b', status: 'queued', created: 20, v: 'stale' },
  { id: 'c', status: 'done', created: 10, v: 'old' },
];
const merged = QV.mergeJobs(fresh, older);
check('merge dedupes by id with fresh winning and sorts created desc',
  ids(merged) === 'a,b,c' && merged.find(j => j.id === 'b').v === 'fresh', JSON.stringify(merged));
check('merge tolerates empty/non-array inputs',
  QV.mergeJobs(null, null).length === 0 && QV.mergeJobs([{ id: 'x', created: 1 }], []).length === 1);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
