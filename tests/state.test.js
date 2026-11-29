// Spielzustand als Paket (Grundlage für den Online-Modus): serializeState() / applyState()
'use strict';
const { load, suite } = require('./harness');
const t = suite('Spielzustand: serializeState / applyState');
const quick = process.argv.includes('quick');

// gescriptete Eingaben für beide Spieler (Schub, Drehen, Feuer, Munition, Schild und Doppeltipp)
function scripted(g, f) {
  const keys = [['KeyW', 'KeyA', 'KeyD', 'ShiftLeft', 'KeyS', 'KeyQ'], ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ShiftRight', 'ArrowDown', 'Enter']];
  for (let k = 0; k < 2; k++) {
    const K = keys[k], u = (f + k * 37) % 600, set = (c, on) => (on ? g.down(c) : g.up(c));
    set(K[0], u % 90 < 25); set(K[1], u % 130 < 20); set(K[2], u % 170 > 140); set(K[3], u % 50 < 30);
    set(K[4], (u > 300 && u < 340) || u === 580 || u === 586); set(K[5], u % 240 === 10);
  }
}

// 1) Hin und zurück: Zustand bleibt gleich, Paket ist reines JSON
{
  const g = load({ mode: 'cvc', cvc: ['ass', 'ass'], free: true, seed: 7 });
  g.peek('DIFF.ass.lzP=0'); // ohne Laser, damit sicher Geschosse unterwegs sind
  g.seconds(40);
  g.peek('spawnFreighter()'); g.seconds(4); // damit Frachter und Kapseln sicher dabei sind
  const a = g.peek('JSON.stringify(serializeState())');
  const st = JSON.parse(a);
  t.check('Paket enthält Schiffe, Geschosse, Frachter', st.ships.length === 2 && st.bullets.length > 0 && st.fr, `${st.bullets.length} Geschosse`);
  g.peek(`applyState(${a})`);
  const b = g.peek('JSON.stringify(serializeState())');
  t.check('applyState(serializeState()) ändert nichts', a === b, `${a.length} Zeichen`);
  g.peek('applyState(serializeState())'); g.seconds(10);
  t.check('Spiel läuft nach applyState fehlerfrei weiter', g.errors.length === 0, g.errors[0] || '');
}

// 2) Übertragen mitten im Spiel ändert den Ablauf nicht: dieselbe Partie einmal normal, einmal mit
//    serialize -> JSON -> apply alle 0,5 s. Ohne Computer-Gegner (deren Gedächtnis ist bewusst nicht im Paket).
{
  const secs = quick ? 30 : 60, A = load({ mode: 'duo', free: true, seed: 99 }), B = load({ mode: 'duo', free: true, seed: 99 });
  let same = 0, first = -1, ejects = 0;
  for (let f = 0; f < secs * 60; f++) {
    scripted(A, f); scripted(B, f); A.run(1); B.run(1);
    if (f % 30 === 0) B.peek('applyState(JSON.parse(JSON.stringify(serializeState())))');
    if (f % 60 === 59) {
      const sa = A.peek('JSON.stringify(serializeState())'), sb = B.peek('JSON.stringify(serializeState())');
      if (sa === sb) same++; else if (first < 0) first = (f + 1) / 60;
      ejects += A.peek('ships.filter(s=>s.pod).length');
    }
  }
  t.check('Partie mit ständigem Übertragen verläuft identisch', same === secs, first < 0 ? `${secs} s gleich` : `weicht ab bei ${first} s`);
  t.info('Abdeckung', `Kapsel-Sekunden ${ejects}, Punkte ${A.peek('wins.join(":")')}`);
  t.check('keine Fehler', A.errors.length + B.errors.length === 0, (A.errors[0] || B.errors[0] || '').split('\n')[0]);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
