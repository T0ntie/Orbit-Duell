// Singularität und Computer-Gegner: meiden die Fangzone, setzen die Waffe gezielt ein, bleiben gefangen ohne Sonderregel.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Singularität: Computer-Gegner');

const P = (g, e) => g.peek(e);
const place = (g, i, x, y, vx = 0, vy = 0, a = 0) => g.peek(`Object.assign(ships[${i}],{alive:true,pod:false,x:${x},y:${y},vx:${vx},vy:${vy},a:${a},w:0,sh:false,spawnT:0,caught:0})`);
// ausgewachsene Singularität (k=1, ohne Wachstumsphase), gibt ihre id zurück
const grownSing = (g, x, y) => g.peek(`(wells=[SUN_WELL],wells.push({id:++eid,x:${x},y:${y},gm:SING.gm,rng:SING.rng,cap:SING.cap,kind:'sing',o:1,t:SING.grow,k:1,eat:0,rear:0,food:[]}),wells[1].id)`);

{ // Meiden: Bahn führt mitten in eine Fangzone → der Bot erkennt Gefahr und merkt sich die Quelle
  const g = load({ mode: 'cvc', diff: 'pilot', seed: 3 });
  g.peek('fr=null;frT=1e9;caps=[]');
  place(g, 0, 300, 650, 0, 0);
  place(g, 1, 200, 150, 150, 0, 0);
  grownSing(g, 420, 150);
  g.peek('for(const s of ships){s.hp=100}');
  g.run(6);
  t.check('Bahn in die Fangzone: Gefahr erkannt', P(g, '!!bot(1).trapW') === true, P(g, 'bot(1).danger'));
  t.check('Gefahr kommt von der Singularität', P(g, '!!bot(1).trapW && bot(1).trapW.kind') === 'sing');
}

{ // Gefangene meiden nicht selbst (dort hilft nur der Schub zum Kollaps)
  const g = load({ mode: 'cvc', diff: 'pilot', seed: 4 });
  g.peek('fr=null;frT=1e9;caps=[]');
  const id = grownSing(g, 600, 650);
  place(g, 1, 610, 650, 0, 0);
  g.peek(`ships[1].caught=${id}`);
  g.run(3);
  t.check('Gefangener meidet nicht selbst', P(g, 'bot(1).trapW') === null, P(g, 'bot(1).trapW'));
}

{ // Absetzen: der Gegner rast auf die Absetzstelle zu → der Ass setzt eine Singularität ab (über mehrere Läufe)
  let drops = 0, err = null;
  for (const seed of [1, 2, 3, 4]) {
    const g = load({ mode: 'cvc', diff: 'ass', seed });
    g.peek('fr=null;frT=1e9;caps=[]');
    place(g, 0, 300, 150, 0, 0, 0);
    place(g, 1, 420, 150, -220, 0, Math.PI);
    g.peek('ships[0].inv.sing=2;ships[0].ammo=SING_I');
    g.peek('for(const s of ships){s.hp=100}');
    g.run(6 * 60);
    if (g.errors.length) err = g.errors[0];
    if (P(g, 'wells.length') > 1) drops++;
  }
  t.check('Ass setzt in 4 Läufen mit 6 s mindestens einmal ab', drops >= 1, `${drops}/4`);
  t.check('Absetzen ohne Skriptfehler', !err, err);
}

{ // Stress: Computer gegen Computer mit freier Munition, 40 s ohne Skriptfehler
  for (const d of ['rookie', 'ass']) {
    const g = load({ mode: 'cvc', diff: d, free: true, seed: 7 });
    g.peek('fr=null;frT=1e9;caps=[]');
    for (let i = 0; i < 40 * 60; i++) { g.run(1); g.peek('for(const s of ships){s.hp=100}'); }
    t.check(`${d}: 40 s ohne Skriptfehler`, g.errors.length === 0, g.errors[0]);
    t.info(`${d}: Singularitäten am Ende`, P(g, 'wells.length - 1'));
  }
}
