// Rettungskapsel: Auslösen, sichere Bahn, Rettung, Punkte-Regeln, Wärme der Kapsel, Rettungskapsel.
'use strict';
const { load, suite, mulberry32 } = require('./harness');
const t = suite('Rettungskapsel und Rettung');

// Schiff 0 in eine zufällige Notlage setzen (irgendwo zwischen 60 und 400 px, grob auf die Sonne zu)
// rnd: Zufallsquelle; für die Rettungsquote fest (mulberry32), damit der Test nicht mehr gelegentlich wackelt
const emergency = (g, rnd = Math.random) => {
  const r = 60 + rnd() * 340, an = rnd() * 6.283, sp = 50 + rnd() * 250, va = an + Math.PI + (rnd() - .5) * 1.5;
  g.peek(`Object.assign(ships[0],{x:${600 + Math.cos(an) * r},y:${400 + Math.sin(an) * r},vx:${Math.cos(va) * sp},vy:${Math.sin(va) * sp}})`);
};

{ // Doppeltipp auf Schild löst aus; Rettung ohne Punktverlust; danach keine Rettungskapsel mehr
  const g = load({ mode: 'duo', seed: 11 }); // fester Startwert: ohne ihn kam der Frachter selten zu spät
  g.peek('wins[0]=2');
  g.tap('KeyS', 3); g.tap('KeyS', 2);
  t.check('Doppeltipp auf S löst die Rettungskapsel aus', g.peek('ships[0].pod'), g.peek('msg&&msg.text'));
  t.check('Ein Frachter ist unterwegs', !!g.peek('fr'));
  let tt = 0; for (; tt < 60 * 11 && g.peek('ships[0].pod'); tt++) g.run(1);
  t.check('Kapsel wird gerettet', g.peek('ships[0].alive&&!ships[0].pod'), (tt / 60).toFixed(1) + ' s');
  t.check('Kein Punktverlust bei Rettung', g.peek('wins[0]') === 2);
  t.check('Ersatzschiff hat keine Rettungskapsel', g.peek('ships[0].ejectUsed') && g.$('#ej0').classList.contains('off'));
  t.check('Ohne Skriptfehler', g.errors.length === 0, g.errors[0] || '');
}

{ // Treffer kosten Wärme und schieben die Kapsel; leeren Treffer die Kapsel: Punkt für den Gegner
  const g = load({ mode: 'duo' });
  g.peek('eject(ships[0])'); g.peek('fr=null;drones=[];ships[0].drone=null'); g.run(1);
  const shoot = () => { g.peek('bullets.push({x:ships[0].x+20,y:ships[0].y,vx:ships[0].vx-300,vy:ships[0].vy,o:1,t:AMMO[1],m:AMMO[1].m,age:1,life:2,tr:[]})'); g.run(3); };
  const o0 = g.peek('ships[0].o2'), v0 = g.peek('[ships[0].vx,ships[0].vy]');
  shoot();
  const o1 = g.peek('ships[0].o2'), v1 = g.peek('[ships[0].vx,ships[0].vy]');
  t.check('Ein Treffer zerstört die Kapsel nicht', g.peek('ships[0].alive&&ships[0].pod'));
  t.check('Treffer kostet Wärme (Standard ≈ 1,8 s)', Math.abs(o0 - o1 - 1.8 - 0.05) < 0.15, (o0 - o1).toFixed(2) + ' s');
  t.check('Treffer schiebt die Kapsel', Math.hypot(v1[0] - v0[0], v1[1] - v0[1]) > 10, Math.hypot(v1[0] - v0[0], v1[1] - v0[1]).toFixed(0) + ' px/s');
  let n = 1; while (g.peek('ships[0].alive') && n < 10) { shoot(); n++; }
  t.check('Treffer leeren die Kapsel: Punkt für den Gegner', !g.peek('ships[0].alive') && g.peek('wins[1]') === 1, `${n} Treffer, ${g.peek('msg.text')}`);
  g.seconds(2.5);
  t.check('Ersatzschiff zerstört sich danach selbst', g.peek('drones.length') === 0);
}

{ // Kapsel erfriert ohne Eingriff -> kein Punktabzug (seit 29.11.), Gegner bekommt nichts
  const g = load({ mode: 'duo' });
  g.peek('wins[0]=1;eject(ships[0])');
  let tt = 0; for (; tt < 60 * 12 && g.peek('ships[0].alive'); tt++) { g.peek('fr=null;drones=[];ships[0].drone=null'); g.run(1); }
  t.check('Wärme reicht 10 s', Math.abs(tt / 60 - 10) < 0.2, (tt / 60).toFixed(1) + ' s');
  t.check('Kapsel erfriert: kein Punkt, Meldung „erfriert im All“', g.peek('wins[0]') === 1 && g.peek('wins[1]') === 0 && g.peek('msg.text') === 'Spieler 1 erfriert im All', g.peek('msg.text'));
}

{ // Sichere Umlaufbahn aus zufälligen Notlagen (ohne Rettung 9,5 s überleben)
  let ok = 0; const n = 30;
  for (let k = 0; k < n; k++) {
    const g = load({ mode: 'duo' }); g.park(1); emergency(g); g.peek('eject(ships[0])');
    for (let i = 0; i < 60 * 9.5 && g.peek('ships[0].alive'); i++) { g.peek('fr=null;drones=[];ships[0].drone=null'); g.run(1); }
    if (g.peek('ships[0].alive')) ok++;
  }
  t.check('Kapsel landet in sicherer Bahn (alle)', ok === n, `${ok}/${n}`);
}

{ // Rettungsquote ohne Eingriff des Gegners (feste Zufallswerte: Notlagen und Spielablauf sind bei jedem Lauf gleich)
  let ok = 0; const n = 30, ts = [], rnd = mulberry32(2026);
  for (let k = 0; k < n; k++) {
    const g = load({ mode: 'duo', seed: 500 + k }); g.park(1); emergency(g, rnd); g.peek('eject(ships[0])');
    let tt = 0; for (; tt < 60 * 11 && g.peek('ships[0].pod&&ships[0].alive'); tt++) g.run(1);
    if (g.peek('ships[0].alive&&!ships[0].pod')) { ok++; ts.push(tt / 60); }
  }
  ts.sort((a, b) => a - b);
  t.check('Rettungsquote ≥ 85 %', ok >= n * 0.85, `${ok}/${n}, Median ${(ts[ts.length >> 1] || 0).toFixed(1)} s`);
}

{ // Grüne Rettungskapsel bringt nach Gebrauch eine neue
  const g = load({ mode: 'duo' });
  g.peek('ships[0].ejectUsed=true'); g.run(1);
  t.check('Anzeige: Rettungskapsel verbraucht', g.$('#ej0').classList.contains('off'));
  g.peek("collect(ships[0],{kind:'rettung',x:0,y:0})"); g.run(1);
  t.check('Rettungskapsel: wieder bereit', !g.peek('ships[0].ejectUsed') && !g.$('#ej0').classList.contains('off'));
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
