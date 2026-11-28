// Fingerabdruck einer Partie: spielt feste Szenarien mit festem Zufallsstartwert und gibt alle 1 s eine Prüfsumme
// des Spielzustands aus. Zwei Fassungen des Spiels verhalten sich genau dann gleich, wenn die Ausgaben gleich sind.
// Gedacht für reine Umbauten (Refactoring), die das Spielverhalten nicht ändern sollen.
//
// Aufruf: node tests/trace.js [datei.html] [--no-parts]  > a.txt
//         git show master:Orbit-Duell.html > /tmp/alt.html && node tests/trace.js /tmp/alt.html > b.txt && diff a.txt b.txt
// --no-parts lässt die Partikel weg (wenn ein Umbau nur die Effekte anders erzeugt, die Physik aber gleich bleibt).
'use strict';
const crypto = require('crypto');
const { load } = require('./harness');
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const noParts = args.includes('--no-parts');
// Laufnummern (id) zählen nicht zum Verhalten und bleiben außen vor
const STATE = `JSON.stringify({ships,bullets,missiles,caps,fr,hulks,drones,wins,simT,stepN,state,frT,msg${noParts ? '' : ',np:parts.length'}},(k,v)=>k==='id'?undefined:v)`;

const scenarios = [
  { name: 'cvc ass-rookie', o: { mode: 'cvc', cvc: ['ass', 'rookie'] }, secs: 200 },
  { name: 'cvc ass-ass frei', o: { mode: 'cvc', cvc: ['ass', 'ass'], free: true }, secs: 200 },
  { name: 'cvc pilot-kadett frei', o: { mode: 'cvc', cvc: ['pilot', 'kadett'], free: true }, secs: 150 },
  { name: 'demo', o: {}, secs: 90 },
  { name: 'bot mensch steuert', o: { mode: 'bot', diff: 'pilot', free: true }, secs: 120, script: true },
  { name: 'duo', o: { mode: 'duo', free: true }, secs: 90, script: true },
];

// gescriptete Eingaben: wiederkehrendes Muster aus Schub, Drehen, Feuer, Munition, Schild-Doppeltipp
function scripted(g, f) {
  const keys = [['KeyW', 'KeyA', 'KeyD', 'ShiftLeft', 'KeyS', 'KeyQ'], ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ShiftRight', 'ArrowDown', 'Enter']];
  for (let k = 0; k < 2; k++) {
    const K = keys[k], t = (f + k * 37) % 600;
    const set = (code, on) => (on ? g.down(code) : g.up(code));
    set(K[0], t % 90 < 25);
    set(K[1], t % 130 < 20);
    set(K[2], t % 170 > 140);
    set(K[3], t % 50 < 30);
    set(K[4], (t > 300 && t < 340) || t === 580 || t === 586);
    set(K[5], t % 240 === 10);
  }
}

for (const sc of scenarios) {
  const g = load({ ...sc.o, seed: 12345 });
  const lines = [];
  let matches = 0;
  for (let s = 0; s < sc.secs; s++) {
    for (let f = 0; f < 60; f++) { if (sc.script) scripted(g, s * 60 + f); g.run(1); }
    if (g.peek("state==='matchEnd'")) { g.$('#ovB .go').click(); matches++; } // Revanche, damit die ganze Zeit gespielt wird
    const st = g.peek(STATE);
    lines.push(crypto.createHash('md5').update(st).digest('hex').slice(0, 10));
  }
  const all = crypto.createHash('md5').update(lines.join()).digest('hex').slice(0, 12);
  console.log(`${sc.name}: ${all}  matches=${matches} wins=${g.peek('wins.join(":")')} err=${g.errors.length}`);
  if (process.env.TRACE_DETAIL) lines.forEach((l, i) => console.log(`  ${i + 1}s ${l}`));
  if (g.errors.length) console.log(g.errors[0]);
}
