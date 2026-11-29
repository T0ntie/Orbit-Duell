// Versorgung: Frachter, Kapseln, Einsammeln, Frachter-Physik.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Versorgung: Frachter und Kapseln');

{ // Frachter kommt, Kapseln gehen in eine Umlaufbahn und überleben (3 Läufe à 90 s gemeinsam gewertet;
  // gewertet werden nur Kapseln, die mindestens 20 s vor Ende abgeworfen wurden)
  const all = [], firsts = [], errs = [];
  for (let run = 0; run < 3; run++) {
    const g = load({ mode: 'duo' });
    g.park(0); g.park(1);
    let firstFr = null; const caps = new Map();
    for (let i = 0; i < 90 * 60; i++) {
      g.run(1);
      if (firstFr == null && g.peek('fr')) firstFr = i / 60;
      for (const k of g.peek('caps')) if (!caps.has(k)) caps.set(k, { born: i / 60, life: 0, r0: Math.hypot(k.x - 600, k.y - 400) });
      for (const [k, v] of caps) if (k.life > 0) v.life += 1 / 60;
    }
    firsts.push(firstFr); all.push(...caps.values()); errs.push(...g.errors);
  }
  t.check('Erster Frachter innerhalb von 15 s', firsts.every((f) => f != null && f < 15), firsts.map((f) => f && f.toFixed(1)).join(' / ') + ' s');
  const judged = all.filter((v) => v.born < 69), survived = judged.filter((v) => v.life > 19).length;
  t.check('Frachter wirft Kapseln ab', all.length >= 9, `${all.length} Kapseln in 3 × 90 s`);
  t.check('Abwurf innerhalb von 360 px um die Sonne', all.every((v) => v.r0 <= 365), 'max ' + Math.max(...all.map((v) => v.r0)).toFixed(0) + ' px');
  t.check('Kapseln überleben ihre 20 s in der Umlaufbahn (≥ 80 %)', judged.length && survived >= judged.length * 0.8, `${survived}/${judged.length}`);
  t.check('Ohne Skriptfehler', errs.length === 0, errs[0] || '');
}

{ // Wirkung jeder Kapsel
  const g = load({ mode: 'duo' });
  const col = (kind) => g.peek(`(()=>{const s=ships[0];collect(s,{kind:'${kind}',x:s.x,y:s.y});return s.lab.text})()`);
  t.check('Nadeln-Kapsel', col('nadel') === '+200 Nadeln' && g.peek('ships[0].inv.nadel') === 200);
  t.check('Granaten-Kapsel (+8)', col('granate') === '+8 Granaten');
  t.check('Raketen-Kapsel', col('rakete') === '+3 Raketen');
  t.check('Streubomben-Kapsel', col('streu') === '+3 Streubomben');
  g.peek('ships[0].hp=40'); col('repair'); t.check('Reparatur +30', g.peek('ships[0].hp') === 70);
  g.peek('ships[0].fuel=.1;ships[0].fuelLock=true'); col('fuel'); t.check('Treibstoff füllt den Tank', g.peek('ships[0].fuel') === 1 && !g.peek('ships[0].fuelLock'));
  g.peek('ships[0].bat=0;ships[0].lock=true'); col('battery'); t.check('Schildbatterie lädt und entsperrt', g.peek('ships[0].bat') === 1 && !g.peek('ships[0].lock'));
  t.check('Rettungskapsel einsammeln, eigene noch bereit', col('rettung') === 'Rettungskapsel vorhanden');
  g.peek('ships[0].ejectUsed=true'); t.check('Rettungskapsel einsammeln bringt eine neue', col('rettung') === '+1 Rettungskapsel' && !g.peek('ships[0].ejectUsed'));
}

{ // Frachter: weicher Stoß, wird weggedrückt, Autopilot fängt ihn wieder
  // feste Zufallswerte und Schiff 2 geparkt: früher verließ der Frachter gelegentlich vorher das Feld oder wurde getroffen
  const g = load({ mode: 'duo', seed: 7 }); g.park(1);
  g.peek('spawnFreighter()'); g.seconds(2);
  const F = g.peek('fr'), ux = Math.cos(F.ang), uy = Math.sin(F.ang), nx = -uy, ny = ux, fv = [F.vx, F.vy];
  g.peek(`Object.assign(ships[0],{x:fr.x+(${nx})*60,y:fr.y+(${ny})*60,vx:fr.vx-(${nx})*150,vy:fr.vy-(${ny})*150,collT:0})`);
  g.run(30);
  const s = g.peek('ships[0]'), rel = (s.vx - F.vx) * nx + (s.vy - F.vy) * ny, side = (F.vx - fv[0]) * nx + (F.vy - fv[1]) * ny;
  t.check('Schiff prallt weich ab (< 80 px/s aus 150, früher ~105)', rel > 0 && rel < 80, rel.toFixed(0) + ' px/s');
  t.check('Frachter wird weggedrückt', Math.abs(side) > 10, side.toFixed(1) + ' px/s');
  g.seconds(3);
  const rest = Math.abs((F.vx - F.cvx) * nx + (F.vy - F.cvy) * ny);
  t.check('Autopilot bringt ihn zurück auf Kurs (nach 3 s < 30 % der Querbewegung)', g.peek('fr') === F && rest < Math.abs(side) * 0.3, `${rest.toFixed(1)} von ${Math.abs(side).toFixed(1)} px/s`);
}

{ // Abgeschossener Frachter wirft seine Ladung ab
  const g = load({ mode: 'duo' });
  g.peek('spawnFreighter()'); g.seconds(2);
  const n0 = 0;
  g.peek('caps=[];fr.hp=1;bullets.push({x:fr.x+4,y:fr.y+4,vx:fr.vx+300,vy:fr.vy,o:0,t:AMMO[1],m:AMMO[1].m,age:1,life:3,tr:[]})');
  g.run(10);
  t.check('Frachter zerstörbar, wirft Kapseln ab', !g.peek('fr') && g.peek('caps.length') > n0, `${n0} → ${g.peek('caps.length')} Kapseln`);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
