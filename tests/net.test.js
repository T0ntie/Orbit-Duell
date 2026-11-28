// Online-Grundlagen ohne Netz: Eingaben über das Netz als dritte Quelle, kein Pausieren bei Fensterwechsel
'use strict';
const { load, suite } = require('./harness');
const t = suite('Online: Eingabequellen');

{
  const g = load({ mode: 'duo' });
  t.check('lokal: beide Schiffe von Tastatur', g.peek('controller(0)+controller(1)') === 'locallocal');
  g.w.dispatchEvent(new g.w.Event('blur')); g.run(2);
  t.check('lokal: Fensterwechsel pausiert wie bisher', g.peek('state') === 'pause');
}
{
  const g = load({ mode: 'duo' });
  g.peek("net.role='host';net.slot=0");
  t.check('Host: Schiff 1 lokal, Schiff 2 über das Netz', g.peek('controller(0)+controller(1)') === 'localremote');
  g.peek('net.remote[1]={thrust:true,left:true}');
  const a0 = g.peek('ships[1].a'), f0 = g.peek('ships[1].fuel');
  g.down('ArrowUp'); g.seconds(1); // Pfeiltasten gehören online niemandem
  t.check('Eingabe vom Netz steuert Schiff 2', g.peek('ships[1].fuel') < f0 && g.peek('ships[1].a') < a0, `Tank ${g.peek('ships[1].fuel').toFixed(2)}`);
  g.up('ArrowUp');
  const f1 = g.peek('ships[0].fuel');
  g.down('KeyW'); g.seconds(0.5); g.up('KeyW');
  t.check('eigene Tastatur steuert Schiff 1', g.peek('ships[0].fuel') < f1);
  g.w.dispatchEvent(new g.w.Event('blur')); g.run(2);
  t.check('online: Fensterwechsel pausiert nicht', g.peek('state') === 'play');
  // Belegung laut „Du fliegst“: Pfeiltasten steuern dann das eigene Schiff, W A S D nicht mehr
  g.peek('opts.human=1'); const f2 = g.peek('ships[0].fuel');
  g.down('KeyW'); g.seconds(0.5); g.up('KeyW');
  t.check('online mit Pfeiltasten-Belegung: W tut nichts', g.peek('ships[0].fuel') >= f2 - 0.001);
  g.down('ArrowUp'); g.seconds(0.5); g.up('ArrowUp');
  t.check('online mit Pfeiltasten-Belegung: Pfeil hoch gibt Schub', g.peek('ships[0].fuel') < f2 - 0.02);
  g.peek('opts.human=0');
  g.peek("net.role='guest';net.slot=1");
  t.check('Gast: eigenes Schiff ist Schiff 2', g.peek('controller(1)+controller(0)') === 'localremote');
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
