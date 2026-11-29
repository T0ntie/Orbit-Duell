// Punktesystem (seit 29.11.2026): Selbstzerstörung kostet nichts, „Nachhelfen“ des Gegners in den letzten 5 s zählt für ihn.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Punkte: keine Strafe für Selbstzerstörung, Nachhelfen zählt');
// Schiff 0 direkt auf Sonnenkurs setzen (fällt in ~1 s hinein), Schiff 1 weit weg parken
const dive = (g) => g.peek('Object.assign(ships[0],{x:CX+120,y:CY,vx:-60,vy:0,sh:false,spawnT:0})');
const fall = (g) => { for (let i = 0; i < 240 && g.peek('ships[0].alive'); i++) g.run(1); return !g.peek('ships[0].alive'); };

{ const g = load({ mode: 'duo' }); g.peek('wins=[2,1]'); g.park(1); dive(g);
  t.check('Sonnensturz ohne Fremdeinwirkung', fall(g));
  t.check('… kostet keinen Punkt, Gegner bekommt keinen', g.peek('wins.join(":")') === '2:1', `${g.peek('wins.join(":")')} · ${g.peek('msg.text')}`); }

{ const g = load({ mode: 'duo' }); g.peek('wins=[0,0]');
  g.peek('Object.assign(ships[1],{x:100,y:100,vx:0,vy:0})'); g.run(2);
  g.peek('damage(ships[0],5,1)'); dive(g); fall(g);
  t.check('Kurz vorher getroffen, dann Sonne: Punkt für den Gegner', g.peek('wins.join(":")') === '0:1', `${g.peek('wins.join(":")')} · ${g.peek('msg.text')}`);
  t.check('Meldung nennt den Verursacher', /schickt .* in die Sonne/.test(g.peek('msg.text')), g.peek('msg.text')); }

{ const g = load({ mode: 'duo' }); g.peek('wins=[0,0]'); g.park(1);
  g.peek('damage(ships[0],5,1)'); g.seconds(5.5); dive(g); fall(g);
  t.check('Treffer liegt länger als 5 s zurück: kein Punkt', g.peek('wins.join(":")') === '0:0', g.peek('wins.join(":")')); }

{ // Granaten-Druckwelle des Gegners stößt Schiff 0 (mit Schild, also ohne Schaden) Richtung Sonne
  const g = load({ mode: 'duo' }); g.peek('wins=[0,0]');
  g.peek('Object.assign(ships[1],{x:100,y:100,vx:0,vy:0})');
  g.peek('Object.assign(ships[0],{x:CX+150,y:CY,vx:-20,vy:0,sh:true,spawnT:1})');
  g.peek('(()=>{const b={id:++eid,x:CX+175,y:CY,vx:0,vy:0,o:1,t:AMMO[2],m:AMMO[2].m,age:1,life:5,tr:[]};bullets.push(b);explode(b)})()');
  t.check('Druckwelle merkt sich den Verursacher', g.peek('ships[0].lastBy') === 1 && g.peek('ships[0].hp') === 100);
  g.peek('ships[0].spawnT=0'); fall(g);
  t.check('In die Sonne gestoßen: Punkt für den Werfer', g.peek('wins.join(":")') === '0:1', `${g.peek('wins.join(":")')} · ${g.peek('msg.text')}`); }

{ const g = load({ mode: 'duo' }); g.peek('wins=[3,0]'); g.park(1);
  g.peek('damage(ships[0],200,0)'); // eigenes Geschoss
  t.check('Eigenes Geschoss: kein Abzug', !g.peek('ships[0].alive') && g.peek('wins.join(":")') === '3:0', `${g.peek('wins.join(":")')} · ${g.peek('msg.text')}`); }

{ const g = load({ mode: 'duo' }); g.peek('wins=[0,0]'); g.park(1);
  g.peek('damage(ships[0],200,1)');
  t.check('Direkter Abschuss zählt wie bisher', g.peek('wins.join(":")') === '0:1', g.peek('msg.text')); }

{ // Meldungen nennen den Hergang (ohne Gegner / mit Nachhelfen)
  const msgOf = (setup) => { const g = load({ mode: 'duo' }); g.peek('wins=[0,0]'); g.park(1); g.peek(setup); return [g.peek('msg&&msg.text'), g.peek('wins.join(":")')]; };
  const cases = [
    ['eigenes Geschoss', 'damage(ships[0],200,0)', 'Spieler 1 trifft sich selbst', '0:0'],
    ['eigenes Geschoss nach Treffer', 'touch(ships[0],1);damage(ships[0],200,0)', 'Spieler 2 treibt Spieler 1 ins eigene Feuer · 0 : 1', '0:1'],
    ['Frachter', 'damage(ships[0],200,-1)', 'Spieler 1 kracht in den Frachter', '0:0'],
    ['Frachter nach Rammen', 'touch(ships[0],1);damage(ships[0],200,-1)', 'Spieler 2 drängt Spieler 1 gegen den Frachter · 0 : 1', '0:1'],
    ['Sonne', 'destroy(ships[0],true)', 'Spieler 1 verglüht', '0:0'],
    ['direkter Abschuss', 'damage(ships[0],200,1)', 'Spieler 2 trifft · 0 : 1', '0:1']];
  for (const [name, setup, want, score] of cases) { const [m, w] = msgOf(setup); t.check(`Meldung ${name}`, m === want && w === score, `„${m}“ ${w}`); }
}

{ // Kapsel erfriert: jeder Eingriff während der ganzen Kapselzeit zählt (auch länger als 5 s her)
  const run = (meddle) => { const g = load({ mode: 'duo' }); g.peek('wins=[0,0]'); g.park(1); g.peek('eject(ships[0])');
    if (meddle) g.peek(meddle);
    // keine Rettung zulassen, damit die Kapsel sicher erfriert
    for (let n = 0; n < 60 * 12 && g.peek('ships[0].alive'); n++) { g.peek('fr=null;drones=[];ships[0].drone=null;frT=99'); g.run(1); }
    return [g.peek('msg&&msg.text'), g.peek('wins.join(":")')]; };
  let [m, w] = run('podHit(ships[0],0.5,1,0,0)');
  t.check('Kapsel früh getroffen, später erfroren: Punkt für den Gegner', w === '0:1' && m === 'Spieler 2 lässt Spieler 1 im All erfrieren · 0 : 1', `„${m}“ ${w}`);
  [m, w] = run('(()=>{const d={x:0,y:0,vx:0,vy:0,a:0,o:0,dead:false};drones.push(d);ships[0].drone=d;droneBoom(d,1)})()');
  t.check('Ersatzschiff abgeschossen, Kapsel erfroren: Punkt für den Gegner', w === '0:1', `„${m}“ ${w}`);
  [m, w] = run('');
  t.check('Ohne Eingriff erfroren: kein Punkt', w === '0:0' && m === 'Spieler 1 erfriert im All', `„${m}“ ${w}`);
}

{ // Computer gegen Computer: Partien enden jetzt zügig
  const g = load({ mode: 'cvc', cvc: ['pilot', 'pilot'] });
  let s = 0; for (; s < 300 && g.peek('state') === 'play'; s += 5) g.seconds(5);
  t.info('Pilot gegen Pilot', `${g.peek('state') === 'play' ? 'nach 300 s noch offen' : 'entschieden nach ' + s + ' s'}, Stand ${g.peek('wins.join(":")')}`);
  t.check('ohne Skriptfehler', g.errors.length === 0, g.errors[0] || ''); }

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
