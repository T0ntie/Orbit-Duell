// Schiffe als Liste: Standard 2, das Spiel läuft aber auch mit 3 oder 4 Schiffen (Grundlage für Online mit mehr Spielern)
'use strict';
const { load, suite } = require('./harness');
const t = suite('Schiffe als Liste (N Schiffe)');
const secs = process.argv.includes('quick') ? 90 : 150; // 60 s waren zu knapp: mit festem Zufallswert gab es je nach Spielwerten mal nur 1 Abschuss

{
  const g = load({ mode: 'bot' });
  t.check('Standard: 2 Schiffe, 2 Anzeigen', g.peek('ships.length') === 2 && g.$('#am1') && !g.$('#am2'));
  t.check('Spieler 1 links, Spieler 2 rechts', g.$('#hudL #nm0') && g.$('#hudR #nm1'));
}

for (const n of [3, 4]) {
  const g = load({ mode: 'cvc', cvc: ['ass', 'pilot'], free: true, seed: n });
  g.peek(`nShips=${n};newMatch()`); g.run(30);
  const pos = g.peek('ships.map(s=>Math.round(Math.hypot(s.x-CX,s.y-CY))).join()');
  t.check(`${n} Schiffe: Startplätze auf dem Kreis`, g.peek('ships.length') === n && pos.split(',').every((r) => +r > 240 && +r < 280), pos);
  t.check(`${n} Schiffe: Anzeige für jedes Schiff`, !!g.$(`#am${n - 1}`) && g.$('#score').textContent.split(':').length === n, g.$('#score').textContent);
  let matches = 0, kills = 0, respawns = 0, prevDead = new Set();
  for (let s = 0; s < secs; s++) {
    for (let f = 0; f < 4; f++) {
      g.run(15);
      const dead = new Set(JSON.parse(g.peek('JSON.stringify(ships.filter(s=>!s.alive).map(s=>s.i))')));
      for (const i of dead) if (!prevDead.has(i)) kills++;
      for (const i of prevDead) if (!dead.has(i)) respawns++;
      prevDead = dead;
    }
    if (g.peek("state==='matchEnd'")) { matches++; t.info('Matchende', g.$('#ovT').textContent + ' · ' + g.$('#ovP').textContent); g.$('#ovB .go').click(); }
  }
  t.check(`${n} Schiffe: Abschüsse und Rückkehr`, kills > 2 && respawns > 1, `${kills} Abschüsse, ${respawns} Rückkehr, ${matches} Matches, Punkte ${g.peek('wins.join(":")')}`);
  t.check(`${n} Schiffe: Punkte für jedes Schiff`, g.peek('wins.length') === n);
  t.check(`${n} Schiffe: keine Fehler`, g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}

// Zustand mit 3 Schiffen in ein Spiel mit 2 Schiffen einsetzen: Liste und Anzeige passen sich an
{
  const a = load({ mode: 'cvc', seed: 1 }), b = load({ mode: 'cvc', seed: 2 });
  a.peek('nShips=3;newMatch()'); a.seconds(5);
  const st = a.peek('JSON.stringify(serializeState())');
  b.peek(`applyState(${st})`); b.run(2);
  t.check('applyState übernimmt die Anzahl der Schiffe', b.peek('ships.length') === 3 && !!b.$('#am2') && b.peek('JSON.stringify(serializeState())').length > 0);
  t.check('keine Fehler nach dem Einsetzen', b.errors.length === 0, (b.errors[0] || '').split('\n')[0]);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
