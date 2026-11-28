// Grundfunktionen: Spiel startet, läuft ohne Fehler, Munition lässt sich wechseln, Tasten umbelegen.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Smoke: Grundfunktionen');

{ // Match gegen den Computer läuft ohne Skriptfehler
  const g = load({ mode: 'bot', diff: 'pilot' });
  let shots = 0, seen = new Set();
  for (let i = 0; i < 90 * 60; i++) {
    g.run(1);
    for (const b of g.peek('bullets')) if (b.o === 1 && !seen.has(b)) { seen.add(b); shots++; }
    if (g.peek('state') === 'matchEnd') break;
  }
  t.check('Match gegen Computer ohne Skriptfehler', g.errors.length === 0, g.errors[0] || '');
  t.check('Computer schießt', shots > 20, `${shots} Schüsse`);
  t.check('Punkte werden vergeben', g.peek('wins[0]+wins[1]') > 0, `Stand ${g.peek('wins').join(':')}`);
}

{ // Computer gegen Computer: eigene Namen, eigene Stufen, läuft fehlerfrei
  const g = load({ mode: 'cvc', cvc: ['ass', 'rookie'] });
  t.check('Computer gegen Computer: Namen', g.$('#nm0').textContent === 'Computer 1 (Ass)' && g.$('#nm1').textContent === 'Computer 2 (Rookie)');
  g.seconds(60);
  t.check('Computer gegen Computer läuft fehlerfrei', g.errors.length === 0 && g.peek('wins[0]+wins[1]') > 0, `Stand ${g.peek('wins').join(':')}`);
}

{ // Training: alle Munitionsarten wählbar und abfeuerbar
  const g = load({ mode: 'duo', free: true });
  const names = ['Nadeln', 'Granate', 'Raketen', 'Streubombe', 'Minen', 'Standard'];
  for (const n of names) {
    const ok = g.selectAmmo(0, n);
    g.down('ShiftLeft'); g.seconds(1.5); g.up('ShiftLeft'); g.seconds(.5);
    t.check(`Munition „${n}“ wählbar`, ok, g.$('#am0').textContent);
  }
  g.seconds(6);
  t.check('Alle Munitionsarten ohne Skriptfehler', g.errors.length === 0, g.errors[0] || '');
}

{ // Tasten umbelegen nur in der Pause, Tausch wird gemeldet, Standardbelegung setzt zurück
  const g = load({ mode: 'duo' });
  const chip = (k, a) => g.$(`.chip[data-k="${k}"][data-a="${a}"]`);
  const kbd = (k, a) => chip(k, a).querySelector('kbd').textContent;
  chip(1, 'thrust').click();
  t.check('Umbelegen im laufenden Spiel gesperrt', /pausieren/.test(g.$('#keyMsg').textContent));
  g.tap('Escape');
  chip(1, 'thrust').click(); g.down('KeyW'); g.up('KeyW');
  t.check('Umbelegen in der Pause mit Tausch', kbd(1, 'thrust') === 'W' && kbd(0, 'thrust') === '↑', g.$('#keyMsg').textContent);
  g.$('#keyReset').click();
  t.check('Standardbelegung stellt zurück', kbd(0, 'thrust') === 'W' && kbd(1, 'thrust') === '↑');
}

{ // Ton aus und wieder an, Lautstärke bleibt erhalten
  const g = load({});
  g.$('#opVol').value = '0.4'; g.$('#opVol').dispatchEvent(new g.w.Event('input'));
  g.$('#opMute').click();
  t.check('Ton aus: Knopf an, Lautstärke gemerkt', g.peek('opts.mute') === true && g.peek('volGain()') === 0 && g.peek('opts.vol') === 0.4 && g.$('#opMute').getAttribute('aria-pressed') === 'true');
  g.$('#opMute').click();
  t.check('Ton wieder an: alte Lautstärke', g.peek('opts.mute') === false && g.peek('volGain()') === 0.4);
  g.$('#opMute').click(); g.$('#opVol').value = '0.6'; g.$('#opVol').dispatchEvent(new g.w.Event('input'));
  t.check('Regler bewegen schaltet den Ton wieder an', g.peek('opts.mute') === false && g.peek('volGain()') === 0.6);
  t.check('Ton-Knopf ohne Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
