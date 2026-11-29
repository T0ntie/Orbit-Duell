// Mayday-Verstärkung: Auslöser, Anflug, Super-Kapseln vor dem Schiff, Störfeuer, Abschuss, Abflug, nur einmal pro Match.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Mayday-Verstärkung');

{ const g = load({ mode: 'duo' }); g.peek('fr=null;frT=999');
  g.peek('window.__m=0;const o=sfx.mayday;sfx.mayday=(...a)=>{window.__m++;return o(...a)}');
  g.peek('wins=[3,3]'); g.seconds(1);
  t.check('kein Mayday bei 3 : 3', g.peek('window.__m') === 0 && g.peek('escorts.length') === 0);
  g.peek('wins=[1,3];damage(ships[0],30,1)'); g.run(3);
  t.check('kein Mayday bei 1 : 3 (nur 2 Punkte Rückstand)', g.peek('window.__m') === 0);
  t.check('Lage auch bei 0 : 3 (3 Punkte Rückstand)', g.peek('wins=[0,3];maydayLage(0)') === true && g.peek('maydayLage(1)') === false);
  g.peek('ships[0].hp=100;wins=[3,3]');
  g.peek('wins=[2,4];ships[0].spawnT=1.5'); g.seconds(1);
  t.check('Rückkehr-Schild an: noch kein Mayday', g.peek('window.__m') === 0);
  g.seconds(2);
  t.check('Matchball-Lage, aber keine Bedrängnis: noch kein Mayday', g.peek('window.__m') === 0);
  g.peek('damage(ships[0],30,1)'); g.run(3);
  t.check('erster Treffer (Hülle unter 75 %): Mayday', g.peek('window.__m') === 1 && g.peek('ships[0].lab&&ships[0].lab.text') === 'Mayday!');
  g.peek('ships[0].hp=100'); // wieder voll, damit die Kapseln nach Zufall kommen
  g.seconds(2);
  t.check('Verstärkungsschiff kommt', g.peek('escorts.length') === 1 && g.peek('escorts[0].o') === 0);
  let near = false, drops = 0, shots = 0;
  g.peek('window.__got=0;const oc=collect;collect=(s,k)=>{if(s.i===0&&CAPS[k.kind].sup)window.__got++;return oc(s,k)}');
  g.peek('window.__sup=0;const od=dropCap;dropCap=(...a)=>{if(a[4]&&CAPS[a[4]].sup)window.__sup++;return od(...a)}');
  for (let i = 0; i < 60 * 20; i++) { g.run(1); if (g.peek("escorts[0]&&escorts[0].ph==='esc'")) near = true; }
  drops = g.peek('window.__sup'); shots = g.peek('bullets.filter(b=>b.esc&&b.o===0).length');
  t.check('schließt zum Schiff auf', near);
  t.check('legt 2 Super-Kapseln ab', drops === 2, `${drops}`);
  t.check('nie zweimal dieselbe Sorte', g.peek('escorts[0]?new Set(escorts[0].got).size===escorts[0].got.length:true'));
  t.check('das Schiff fliegt in die Super-Kapseln hinein (ohne zu steuern)', g.peek('window.__got') === 2, `${g.peek('window.__got')} eingesammelt`);
  t.check('Störfeuer auf den Gegner', g.peek('ships[1].hp<100') || shots > 0 || g.peek('ships[1].lastBy===0'), `${shots} Nadeln unterwegs, Gegner Hülle ${g.peek('Math.round(ships[1].hp)')}`);
  g.seconds(16);
  t.check('fliegt nach 30 s wieder ab', g.peek('escorts.length') === 0);
  g.peek('wins=[2,4];damage(ships[0],30,1)'); g.seconds(4);
  t.check('nur einmal pro Match', g.peek('window.__m') === 1 && g.peek('escorts.length') === 0);
  g.peek('newMatch();wins=[1,4]'); g.seconds(14);
  t.check('ohne Bedrängnis: spätestens nach 12 s', g.peek('window.__m') === 2 && g.peek('escorts.length') === 1);
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}
{ // abschießbar: Restladung platzt frei, kein Punkt; Nadeln treffen den Besitzer nie
  const g = load({ mode: 'duo' }); g.peek('fr=null;frT=999;wins=[0,4];damage(ships[0],30,1)'); g.seconds(3);
  g.park(0); g.peek('escorts[0].drops=2;window.__free=0;const od=dropCap;dropCap=(...a)=>{if(a[4]&&CAPS[a[4]].sup)window.__free++;return od(...a)}'); const w = g.peek('wins.join()');
  g.peek('(()=>{const e=escorts[0];for(let i=0;i<6;i++)bullets.push({id:++eid,x:e.x-20,y:e.y,vx:400,vy:0,o:1,t:AMMO[1],m:AMMO[1].m,age:1,life:2,tr:[]})})()');
  for (let i = 0; i < 30 && g.peek('escorts.length'); i++) { g.peek('(()=>{const e=escorts[0];if(e)bullets.push({id:++eid,x:e.x-12,y:e.y,vx:e.vx+400,vy:e.vy,o:1,t:AMMO[1],m:AMMO[1].m,age:1,life:2,tr:[]})})()'); g.run(2); }
  t.check('abgeschossen: Ladung platzt frei, kein Punkt', g.peek('escorts.length') === 0 && g.peek('window.__free') === 2 && g.peek('wins.join()') === w, `${g.peek('escorts.length')} Schiffe, ${g.peek('window.__free')} freigesetzt, Stand ${g.peek('wins.join()')} (vorher ${w})`);
  g.peek('Object.assign(ships[0],{hp:100});bullets.push({id:++eid,x:ships[0].x-15,y:ships[0].y,vx:ships[0].vx+400,vy:ships[0].vy,o:0,esc:true,t:AMMO[0],m:AMMO[0].m,age:1,life:2,tr:[]})'); g.run(10);
  t.check('Begleit-Nadeln treffen den Besitzer nicht', g.peek('ships[0].hp') === 100);
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}
{ // Besitzer die ganze Zeit abgeschossen: beide Kapseln werden spätestens vor dem Abflug frei abgeworfen
  const g = load({ mode: 'duo' }); g.peek('fr=null;frT=999;wins=[0,4];damage(ships[0],30,1)'); g.run(3);
  g.peek('window.__sup=0;const od=dropCap;dropCap=(...a)=>{if(a[4]&&CAPS[a[4]].sup)window.__sup++;return od(...a)}');
  for (let i = 0; i < 60 * 40; i++) { g.peek('ships[0].alive=false;ships[0].respT=99'); g.run(1); }
  t.check('Besitzer nie da: Kapseln trotzdem vor dem Abflug abgeworfen', g.peek('window.__sup') === 2 && g.peek('escorts.length') === 0, `${g.peek('window.__sup')} abgeworfen`);
}
{ // 200 Hilfsschiffe: die zwei Kapseln sind immer verschiedene Sorten
  const g = load({ mode: 'duo' });
  const same = g.peek('(()=>{let n=0;for(let i=0;i<200;i++){const e={};const a=escPick(e),b=escPick(e);if(a===b)n++}return n})()');
  t.check('Hilfsschiff bringt nie zweimal dieselbe Super-Kapsel', same === 0, `${same} von 200 doppelt`);
}
{ // Inhalt nach Bedarf und schnelle Hilfe
  const run = (hp) => { const g = load({ mode: 'duo' }); g.park(1); g.peek(`fr=null;frT=999;wins=[0,4];ships[0].hp=${hp};ships[0].lastByT=simT`);
    g.peek('window.__first=null;const od=dropCap;dropCap=(...a)=>{if(a[4]&&CAPS[a[4]].sup&&!window.__first){window.__first=a[4];window.__ft=simT}return od(...a)}');
    const t0 = g.peek('simT'); for (let i = 0; i < 60 * 8 && !g.peek('window.__first'); i++) g.run(1);
    return [g.peek('window.__first'), g.peek('window.__ft') - t0]; };
  let [k, dt] = run(50);
  t.check('angeschlagen: erste Kapsel ist Super-Versorgung', k === 'superV', k);
  t.check('erste Kapsel kommt schnell (≤ 4,5 s nach dem Notruf)', dt <= 4.5, `${dt.toFixed(1)} s`);
  const firsts = new Set(); for (let i = 0; i < 6; i++) firsts.add(run(100)[0]);
  t.check('voll ausgerüstet: erst Waffe oder Assistenz, keine Versorgung', !firsts.has('superV'), [...firsts].join(', '));
}
{ const g = load({ mode: 'duo' });
  const lab = g.peek(`(()=>{const s=ships[0];s.hp=100;collect(s,{kind:'repair',x:s.x,y:s.y});return s.lab.text})()`);
  t.check('Reparatur bei voller Hülle: „Hülle voll“', lab === 'Hülle voll', lab);
}
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
