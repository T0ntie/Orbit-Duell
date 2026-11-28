// Effekte als Ereignisliste: Die Simulation meldet Sound und Partikel nur, die Anzeige spielt sie ab
'use strict';
const { load, suite } = require('./harness');
const t = suite('Effekte: Ereignisliste statt direkter Aufrufe');
const secs = process.argv.includes('quick') ? 40 : 90;

// 1) Spielablauf hängt nicht von den Effekten ab: gleiche Partie einmal mit, einmal ganz ohne Effekte
{
  const o = { mode: 'cvc', cvc: ['ass', 'pilot'], free: true, seed: 4242 };
  const A = load(o), B = load(o);
  B.peek('for(const k in FX)FX[k]=()=>{};ambientFx=()=>{}');
  let same = 0, first = -1;
  for (let s = 0; s < secs; s++) {
    A.seconds(1); B.seconds(1);
    if (A.peek('JSON.stringify(serializeState())') === B.peek('JSON.stringify(serializeState())')) same++;
    else if (first < 0) first = s + 1;
  }
  t.check('Partie verläuft ohne Effekte exakt gleich', same === secs, first < 0 ? `${secs} s gleich, Punkte ${A.peek('wins.join(":")')}` : `weicht ab bei ${first} s`);
  t.check('keine Fehler', A.errors.length + B.errors.length === 0, (A.errors[0] || B.errors[0] || '').split('\n')[0]);
}

// 2) Ereignisse sind reine Daten (lassen sich als JSON verschicken) und decken alle Arten ab
{
  const g = load({ mode: 'cvc', cvc: ['ass', 'ass'], free: true, seed: 5 });
  g.peek('window.__ev=[];const play0=playFx;playFx=l=>{window.__ev.push(...l);play0(l)}');
  g.seconds(secs);
  const n = g.peek('__ev.length'), json = g.peek('JSON.stringify(__ev)');
  const kinds = [...new Set(JSON.parse(json).map((e) => e[0]))].sort().join(',');
  t.check('Ereignisse überstehen JSON unverändert', g.peek(`JSON.stringify(JSON.parse(${JSON.stringify(json)}))`) === json, `${n} Ereignisse`);
  t.check('alle Arten kommen vor', ['burst', 'ring', 'ripple', 'sfx', 'shake'].every((k) => kinds.includes(k)), kinds);
  t.check('Liste wird jedes Bild geleert', g.peek('fxQueue.length') === 0);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
