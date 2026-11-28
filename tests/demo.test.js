// Demo hinter dem Hauptmenü: Ass gegen Ass läuft, Menü blendet aus, erste Taste holt es zurück, Einstellungen bleiben.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Demo im Hauptmenü');

{
  const g = load(); // ohne Modus: Spiel steht im Hauptmenü
  const modeBefore = g.peek('opts.mode'), diffBefore = g.peek('opts.diff');
  t.check('Demo aktiv, Namen Ass gegen Ass', g.peek('demo') && g.$('#nm0').textContent === 'Computer 1 (Ass)' && g.$('#nm1').textContent === 'Computer 2 (Ass)');
  let shots = 0; const seen = new Set();
  for (let i = 0; i < 14 * 60; i++) { g.run(1); for (const b of g.peek('bullets')) if (!seen.has(b)) { seen.add(b); shots++; } }
  t.check('Im Hintergrund wird gekämpft', shots > 10, `${shots} Schüsse in 14 s`);
  t.check('Oben steht „Demo“ statt Punkten', g.$('#score').textContent === 'Demo');
  t.check('Menü vor 15 s noch sichtbar', !g.$('#ov').classList.contains('fade'));
  g.seconds(2);
  t.check('Menü nach 15 s ausgeblendet, Hinweis sichtbar', g.$('#ov').classList.contains('fade') && g.$('#demoHint').classList.contains('on'));
  g.tap('Enter');
  t.check('Erste Taste holt nur das Menü zurück (startet nichts)', !g.$('#ov').classList.contains('fade') && g.peek('state') === 'menu' && g.peek('demo'));
  // Esc und Klick neben die Karte blenden das Menü aus
  g.tap('Escape');
  t.check('Esc blendet das Menü aus', g.$('#ov').classList.contains('fade') && g.peek('state') === 'menu');
  g.tap('KeyW');
  t.check('Danach holt eine Taste es zurück', !g.$('#ov').classList.contains('fade'));
  g.$('#ov').dispatchEvent(new g.w.MouseEvent('click', { bubbles: true }));
  t.check('Klick neben die Menükarte blendet aus', g.$('#ov').classList.contains('fade'));
  g.tap('KeyW');
  // Bahnvorschau wird auch in der Demo gezeichnet
  g.peek("window.__pc=0;{const o=drawPreview;drawPreview=function(){window.__pc++;return o()}}");
  g.peek('opts.prev=true'); g.run(10);
  t.check('Bahnvorschau in der Demo', g.w.__pc > 0, `${g.w.__pc} Bilder`);
  g.peek('opts.prev=false');
  // Demo läuft endlos weiter, auch nach Abschüssen
  g.seconds(120);
  t.check('Demo läuft endlos (kein Match-Ende)', g.peek('state') === 'menu' && g.peek('demo'));
  t.check('Einstellungen unverändert', g.peek('opts.mode') === modeBefore && g.peek('opts.diff') === diffBefore);
  t.check('Demo ohne Skriptfehler', g.errors.length === 0, g.errors[0] || '');
  // Echtes Spiel starten beendet die Demo
  g.w.document.querySelectorAll('#ovB .btn')[1].click(); g.run(5);
  t.check('Spielstart beendet die Demo', !g.peek('demo') && g.peek('state') === 'play' && g.$('#score').textContent === '0 : 0' && g.$('#nm0').textContent === 'Spieler 1');
  // Hauptmenü aus der Pause führt zurück in die Demo
  g.tap('Escape'); g.w.document.querySelectorAll('#ovB .btn')[2].click(); g.run(5);
  t.check('Hauptmenü aus der Pause startet die Demo', g.peek('demo') && g.peek('state') === 'menu');
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
