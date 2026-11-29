// Gamepad: Munition, Pause, Bahnvorschau, Menü bedienen (Standard-Belegung, simuliertes Gamepad)
'use strict';
const { load, suite } = require('./harness');
const t = suite('Gamepad: Menü, Pause, Munition, Bahnvorschau');

// simuliertes Gamepad mit Standard-Belegung (0 A, 1 B, 2 X, 3 Y, 8 Select, 9 Start, 14/15 Steuerkreuz links/rechts)
function withPad(g) {
  const pad = { index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
  Object.defineProperty(g.w.navigator, 'getGamepads', { value: () => [pad], configurable: true });
  const press = (n, frames = 3) => { pad.buttons[n].pressed = true; g.run(frames); pad.buttons[n].pressed = false; g.run(frames); };
  return press;
}
const go = (g) => g.$('#ovB .go').textContent;

{
  const g = load({}), press = withPad(g);
  g.run(10);
  t.check('Hauptmenü sichtbar', !g.$('#ov').hidden && go(g) === 'Gegen Computer');
  press(1);
  t.check('B blendet das Hauptmenü aus (Demo zusehen)', g.$('#ov').classList.contains('fade'));
  press(0);
  t.check('danach holt ein Knopf das Menü zurück, ohne etwas zu starten', !g.$('#ov').classList.contains('fade') && g.peek('state') === 'menu');
  press(9);
  t.check('Start blendet das Hauptmenü ebenfalls aus', g.$('#ov').classList.contains('fade'));
  press(9);
  press(15); press(15); press(14);
  t.check('Steuerkreuz wählt einen Knopf (markiert)', g.$('#ovB .padsel') && g.$('#ovB .padsel').textContent === '2 Spieler', (g.$('#ovB .padsel') || {}).textContent);
  press(0);
  t.check('A bestätigt den gewählten Knopf', g.peek('state') === 'play' && g.peek('opts.mode') === 'duo' && g.$('#ov').hidden, g.peek('opts.mode'));
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}

{
  const g = load({ mode: 'bot', free: true }), press = withPad(g);
  g.run(10);
  const a0 = g.$('#am0').textContent;
  press(3, 4); g.run(20);
  t.check('Y wechselt die Munition', g.$('#am0').textContent !== a0, `${a0.split(' ')[0]} -> ${g.$('#am0').textContent.split(' ')[0]}`);
  const prev = g.peek('opts.prev');
  press(8);
  t.check('Select schaltet die Bahnvorschau um', g.peek('opts.prev') === !prev);
  press(8);
  press(9);
  t.check('Start pausiert', g.peek('state') === 'pause' && !g.$('#ov').hidden);
  t.check('mit Controller ist sofort ein Knopf markiert', g.$('#ovB .padsel') && g.$('#ovB .padsel').textContent === 'Weiter');
  press(9);
  t.check('Start setzt fort', g.peek('state') === 'play' && g.$('#ov').hidden);
  press(9); press(0);
  t.check('A wählt in der Pause „Weiter“', g.peek('state') === 'play');
  g.peek('wins[1]=4;destroy(ships[0],false,1)'); g.seconds(4);
  t.check('Matchende erreicht', g.peek('state') === 'matchEnd', g.$('#ovT').textContent);
  press(0);
  t.check('A startet die Revanche', g.peek('state') === 'play' && g.peek('wins.join()') === '0,0');
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}

{ // Rettungskapsel: L3 allein tut nichts, L3 + R3 gleichzeitig löst aus
  const g = load({ mode: 'bot', free: true }), press = withPad(g);
  g.run(10);
  press(10, 4);
  t.check('L3 allein: keine Rettungskapsel', !g.peek('ships[0].pod'));
  const pad = g.w.navigator.getGamepads()[0];
  pad.buttons[10].pressed = pad.buttons[11].pressed = true; g.run(4); pad.buttons[10].pressed = pad.buttons[11].pressed = false; g.run(4);
  t.check('L3 + R3: Rettungskapsel ausgelöst', g.peek('ships[0].pod') && g.peek('ships[0].ejectUsed'));
  t.check('Tastenfeld nennt die Rettungskapsel (nur Tastatur)', /Ausstieg 2× S/.test(g.$('#keys').textContent) && !/L3/.test(g.$('#keys').textContent), g.$('#keys .ejc') && g.$('#keys .ejc').textContent);
  t.check('Anleitung: Gamepad-Belegung mit L3 + R3', /Rettungskapsel\s*L3 \+ R3/.test(g.$('.padmap').textContent));
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
