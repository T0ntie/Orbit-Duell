// Führt alle *.test.js nacheinander aus und fasst zusammen.
// Aufruf: node tests/run-all.js          (vollständig, ca. 1 Minute)
//         node tests/run-all.js quick    (statistische Tests mit weniger Durchläufen)
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.test.js')).sort();
const args = process.argv.slice(2);
let failed = 0;
const t0 = Date.now();
for (const f of files) {
  const r = spawnSync(process.execPath, [path.join(dir, f), ...args], { stdio: 'inherit' });
  if (r.status !== 0) failed++;
}
const secs = ((Date.now() - t0) / 1000).toFixed(0);
console.log(`\n${files.length - failed}/${files.length} Testdateien bestanden (${secs} s)`);
process.exitCode = failed ? 1 : 0;
