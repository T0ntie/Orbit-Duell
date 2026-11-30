// Testmenü (Pause): Freischalten, Kapseln abwerfen, Ausrüsten, Unverwundbar, Zeitlupe; Rettungskapseln nur bei Bedarf.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Testmenü und Rettungskapsel-Bedarf');

{ // Freischalten per Geheimwort in der Pause
  const g = load({ mode: 'duo' });
  g.tap('Escape');
  t.check('Testmenü ohne Freischaltung verborgen', g.$('#dbg').hidden);
  const prev0 = g.peek('opts.prev');
  for (const ch of 'debug') g.w.dispatchEvent(new g.w.KeyboardEvent('keydown', { key: ch, code: 'Key' + ch.toUpperCase() }));
  t.check('Geheimwort „debug“ schaltet frei', !g.$('#dbg').hidden, g.$('#dbgMsg').textContent);
  t.check('B schaltet in der Pause die Bahnvorschau nicht um', g.peek('opts.prev') === prev0);
  // Kapseln abwerfen
  const n0 = g.peek('caps.length');
  g.$('#dbgCaps [data-k="mine"]').click();
  t.check('Kapsel abwerfen (Minen)', g.peek('caps.length') === n0 + 1 && g.peek('caps[caps.length-1].kind') === 'mine');
  g.$('#dbgFull').click();
  t.check('Voll ausrüsten', g.peek('ships[0].inv.mine') === 40 && g.peek('ships[0].inv.rakete') === 6);
  g.$('#dbgGod').click(); g.$('#dbgSlow').click();
  t.check('TEST-Abzeichen bei aktiven Testschaltern', !g.$('#tbadge').hidden);
  g.tap('Escape');
  g.peek('damage(ships[0],50,1)');
  t.check('Unverwundbar', g.peek('ships[0].hp') === 100);
  const t0 = g.peek('simT'); g.seconds(1);
  t.check('Zeitlupe: halbe Geschwindigkeit', Math.abs(g.peek('simT') - t0 - 0.5) < 0.05, (g.peek('simT') - t0).toFixed(2) + ' s Spielzeit pro Sekunde');
  g.tap('Escape'); g.$('#dbgKill').click();
  t.check('Gegner zerstören ohne Punkte', !g.peek('ships[1].alive') && g.peek('wins').join(':') === '0:0');
  t.check('Ohne Skriptfehler', g.errors.length === 0, g.errors[0] || '');
}

{ // Rettungskapseln nur bei Bedarf
  const g = load({ mode: 'duo' });
  const count = () => { let r = 0; for (let i = 0; i < 400; i++) if (g.peek('pickCap()') === 'rettung') r++; return r; };
  const none = count();
  g.peek('ships[1].ejectUsed=true');
  const need = count();
  t.check('Keine Rettungskapsel, wenn alle eine Rettungskapsel haben', none === 0, `${none}/400`);
  t.check('Rettungskapsel, wenn einer keine mehr hat', need > 15, `${need}/400`);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
