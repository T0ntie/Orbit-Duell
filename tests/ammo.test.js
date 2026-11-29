// Munition und Physik: Rückstoß, Granaten-Druckwelle, Nadeln in Umlaufbahn, Streubombe, Lenkrakete.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Munition und Physik');

// Ein Schiff ruhig hinstellen (oben links, weit weg von der Sonne) und nach rechts schauen lassen
const still = (g, i, x, y, a = 0) => g.peek(`Object.assign(ships[${i}],{x:${x},y:${y},vx:0,vy:0,a:${a},w:0,hp:100,collT:0})`);

{ // Rückstoß = Masse × Abschussgeschwindigkeit (Schiff = 1)
  for (const [name, expect] of [['Standard', 5], ['Nadeln', 2], ['Granate', 24.4], ['Raketen', 7.5]]) {
    const g = load({ mode: 'duo', free: true });
    g.park(1); g.selectAmmo(0, name); still(g, 0, 150, 150);
    const grav = g.peek('grav(150,150)');
    g.down('ShiftLeft'); g.run(1); g.up('ShiftLeft');
    const s = g.peek('ships[0]');
    // Schwerkraft eines Bildes (2 Schritte) herausrechnen
    const dv = Math.hypot(s.vx - grav[0] / 60, s.vy - grav[1] / 60);
    t.check(`Rückstoß ${name} ≈ ${expect} px/s`, Math.abs(dv - expect) < expect * 0.15 + 0.3, dv.toFixed(1));
  }
}

{ // Granate: Druckwelle stößt kräftig, Schild hält Schaden ab, aber nicht den Stoß
  for (const shield of [false, true]) {
    const g = load({ mode: 'duo', free: true });
    g.selectAmmo(0, 'Granate'); still(g, 0, 150, 150); still(g, 1, 270, 150, Math.PI);
    if (shield) g.down('ArrowDown');
    g.down('ShiftLeft'); g.run(1); g.up('ShiftLeft');
    for (let i = 0; i < 120 && g.peek('bullets.some(b=>b.o===0)'); i++) { if (shield) g.peek('ships[1].bat=1'); g.run(1); }
    g.run(2); if (shield) g.up('ArrowDown');
    const b = g.peek('ships[1]'), sp = Math.hypot(b.vx, b.vy);
    t.check(`Granate stößt ${shield ? 'mit' : 'ohne'} Schild`, sp > 70, `${sp.toFixed(0)} px/s, Hülle ${b.hp.toFixed(0)}`);
    if (shield) t.check('Schild hält Granatenschaden ab', b.hp === 100);
    else t.check('Granate macht ohne Schild Schaden', b.hp < 100);
  }
}

{ // Nadeln schwenken in Umlaufbahnen ein statt herumzuprallen
  const g = load({ mode: 'duo', free: true });
  g.park(1); g.selectAmmo(0, 'Nadeln');
  const fired = new Set();
  g.down('ShiftLeft'); g.down('KeyD');
  for (let i = 0; i < 120; i++) { g.run(1); g.peek('ships[0].hp=100'); for (const b of g.peek('bullets')) if (b.o === 0) fired.add(b); }
  g.up('ShiftLeft'); g.up('KeyD'); g.seconds(4);
  const live = [...fired].filter((b) => b.life > 0);
  const bound = live.filter((b) => { const r = Math.hypot(b.x - 600, b.y - 400); return (b.vx * b.vx + b.vy * b.vy) / 2 - 3.6e6 / r < 0; });
  t.check('Nadeln in Umlaufbahn (≥ 80 % der verbliebenen)', live.length > 10 && bound.length >= live.length * 0.8, `${bound.length}/${live.length} von ${fired.size}`);
}

{ // Streubombe: Fernzünder und Selbstzündung, jeweils 20 Nadeln
  const g = load({ mode: 'duo', free: true });
  g.park(1); g.selectAmmo(0, 'Streubombe');
  const needles = () => g.peek("bullets.filter(b=>b.o===0&&b.t.id==='nadel'&&b.life>0).length");
  g.tap('ShiftLeft', 2); g.seconds(.6);
  const before = g.peek("bullets.filter(b=>b.t.cluster).length");
  g.tap('ShiftLeft', 2);
  t.check('Fernzünder zündet die Streubombe', before === 1 && g.peek("bullets.filter(b=>b.t.cluster).length") === 0 && needles() === 20, `Nadeln ${needles()}`);
  g.seconds(1.5); const old = new Set(g.peek('bullets')); g.tap('ShiftLeft', 2); g.seconds(3.5);
  const fresh = g.peek("bullets.filter(b=>b.t.id==='nadel')").filter((b) => !old.has(b)).length;
  t.check('Streubombe zündet nach 3 s selbst', fresh === 20, `${fresh} neue Nadeln`);
}

{ // Minen: schnell aussetzen, eigene Bahn, nur der Gegner löst aus, 10 Nadeln, nach 30 s von selbst
  const g = load({ mode: 'duo', free: true });
  g.park(1); g.selectAmmo(0, 'Minen');
  const mines = () => g.peek("bullets.filter(b=>b.t.mine&&b.life>0)");
  g.down('ShiftLeft'); g.seconds(1.05); g.up('ShiftLeft');
  const n = mines().length;
  t.check('Minen schnell hintereinander (≥ 8 in 1 s)', n >= 8, `${n} Minen`);
  const s = g.peek('ships[0]'), m0 = mines()[0];
  const behind = ((m0.x - s.x) * s.vx + (m0.y - s.y) * s.vy) < 0;
  t.check('Minen werden nach hinten ausgesetzt', behind);
  g.seconds(5); g.peek('ships[0].hp=100');
  t.check('Eigenes Schiff löst nicht aus', mines().length === n && g.peek('ships[0].hp') === 100, `${mines().length} Minen nach 5 s`);
  // Gegner direkt neben eine scharfe Mine setzen
  const old = new Set(g.peek('bullets')), m = mines()[0];
  g.peek(`Object.assign(ships[1],{alive:true,respT:0,x:${m.x}+30,y:${m.y},vx:${m.vx},vy:${m.vy},hp:100})`);
  g.run(2);
  const fresh = g.peek("bullets.filter(b=>b.t.id==='nadel')").filter((b) => !old.has(b)).length;
  t.check('Gegner in der Nähe löst aus (10 Nadeln)', m.boom && fresh >= 10, `${fresh} neue Nadeln`);
  { const ids = new Set(g.peek("bullets.filter(b=>b.t.id==='nadel').map(b=>b.id)")); g.seconds(3.5);
    t.check('Minen-Nadeln vergehen nach etwa 3 s', g.peek("bullets.filter(b=>b.t.id==='nadel'&&b.life>0)").filter((b) => ids.has(b.id)).length === 0); }
  g.park(1); g.seconds(22.5);
  t.check('Übrige Minen explodieren nach 30 s', mines().length === 0, `${mines().length} übrig`);
  t.check('Minen ohne Skriptfehler', g.errors.length === 0, g.errors[0] || '');
}

{ // Lenkrakete trifft ein passives Ziel in der Umlaufbahn meistens
  let hits = 0; const n = 6;
  for (let k = 0; k < n; k++) {
    const g = load({ mode: 'duo', free: true });
    g.seconds(k * 0.8); g.selectAmmo(0, 'Raketen');
    g.tap('ShiftLeft', 2); g.seconds(9);
    if (g.peek('ships[1].hp<100||!ships[1].alive')) hits++;
  }
  t.check('Lenkrakete trifft passives Ziel (≥ 4 von 6)', hits >= 4, `${hits}/${n}`);
}

{ // Lenkrakete zerschellt am Schild: explodiert, kein Schaden, kein Abprall, eigener Klang
  let ok = 0, dmg = 0, snd = 0; const n = 4;
  for (let k = 0; k < n; k++) {
    const g = load({ mode: 'duo', free: true });
    g.peek(`(()=>{const o=sfx.shieldBoom;sfx.shieldBoom=(...a)=>{window.__sb=(window.__sb||0)+1;return o(...a)}})()`);
    g.seconds(k * 0.8); g.selectAmmo(0, 'Raketen');
    g.tap('ShiftLeft', 2);
    // Ziel hält den Schild, sobald die Rakete nahe ist
    let shielded = false;
    for (let f = 0; f < 60 * 9; f++) {
      const near = g.peek('missiles.some(m=>m.o===0&&Math.hypot(m.x-ships[1].x,m.y-ships[1].y)<90)');
      if (near && !shielded) { g.down('ArrowDown'); shielded = true; }
      if (!near && shielded && g.peek('missiles.length===0')) { g.up('ArrowDown'); shielded = false; break; }
      g.run(1);
    }
    if (shielded) g.up('ArrowDown');
    g.run(5);
    if (g.peek('missiles.length===0')) ok++;
    if (g.peek('ships[1].hp<100')) dmg++;
    snd += g.peek('window.__sb||0');
  }
  t.check('Rakete verschwindet am Schild (≥ 3 von 4)', ok >= 3, `${ok}/${n}`);
  t.check('Kein Schaden durch Rakete am Schild', dmg === 0, `${dmg} beschädigt`);
  t.check('Eigener Schild-Knall erklingt', snd >= 3, `${snd}×`);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
