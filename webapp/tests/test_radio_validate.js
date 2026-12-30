#!/usr/bin/env node
// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
'use strict';
const path = require('path');
const { validReorder } = require(path.join(__dirname, '..', 'static', 'radio-validate.js'));
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log(`  ok  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}${extra ? ' — ' + extra : ''}`); }
}
const cur = ['a', 'b', 'c'];
const swapped = validReorder(['b', 'a', 'c'], cur);
check('valid permutation returns normalized order', Array.isArray(swapped) && swapped.join(',') === 'b,a,c');
check('same order is a no-op (null)', validReorder(['a', 'b', 'c'], cur) === null);
check('duplicate id rejected', validReorder(['a', 'a', 'c'], cur) === null);
check('invented id rejected', validReorder(['a', 'b', 'x'], cur) === null);
check('wrong length rejected (shorter)', validReorder(['a', 'b'], cur) === null);
check('wrong length rejected (longer)', validReorder(['a', 'b', 'c', 'd'], cur) === null);
check('non-array rejected', validReorder('a,b,c', cur) === null && validReorder(['a'], null) === null);
check('empty lists are a no-op', validReorder([], []) === null);
check('numeric ids normalize to strings',
  (validReorder([2, 1], [1, 2]) || []).join(',') === '2,1');
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
