// Laser und Computer-Gegner: Bots feuern den Laser (ohne zu überhitzen) und wehren sich mit dem Schild.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Laser: Computer-Gegner');

// Zählt Blitze und Überhitzungen je Schiff (Wrapper um lzFire, Abkühlzeit > 2 s nur nach Überhitzen)
const spy = (g) => g.peek(`window.__lz={fire:[0,0],over:[0,0]};{const f=lzFire;lzFire=function(s,t){__lz.fire[s.i]++;return f(s,t)}}`);
const countOver = (g, k) => g.peek(`ships.forEach((s,i)=>{if(s.lz.cd>2&&!s.__o){__lz.over[i]++;s.__o=1}if(s.lz.cd<=0)s.__o=0})`);

{ // Computer gegen Computer mit freier Munition: beide setzen den Laser ein
  for (const d of ['rookie', 'ass']) {
    let fire = 0, over = 0, err = null;
    for (const seed of [1, 2, 3]) {
      const g = load({ mode: 'cvc', diff: d, free: true, seed }); g.peek('fr=null;frT=1e9;caps=[]'); spy(g);
      g.peek(`for(const s of ships){s.ammo=AMMO_LASER}`);
      for (let i = 0; i < 40 * 60; i++) { g.run(1); countOver(g); g.peek('for(const s of ships){s.hp=100}'); }
      const L = g.peek('__lz'); fire += L.fire[0] + L.fire[1]; over += L.over[0] + L.over[1];
      if (g.errors.length) err = g.errors[0];
    }
    t.check(`${d}: ohne Skriptfehler`, !err, err);
    t.check(`${d}: feuert Laserblitze`, fire >= 3, `${fire} Blitze in 3×40 s`);
    t.info(`${d}: Überhitzungen`, over);
    if (d === 'ass') t.check('Ass überhitzt nie', over === 0, over);
  }
}

{ // Computer wählt den Laser, wenn er eine Laser-Kapsel hat, und verbraucht sie
  const g = load({ mode: 'bot', diff: 'pilot', seed: 5 }); g.peek('fr=null;frT=1e9;caps=[]'); spy(g);
  g.peek(`collect(ships[1],{kind:'laser',x:0,y:0})`);
  const n0 = g.peek('ships[1].inv.laser');
  for (let i = 0; i < 60 * 60 && g.peek('ships[1].inv.laser') > 0; i++) { g.run(1); g.peek('for(const s of ships){s.hp=100}'); }
  t.check('Kapsel gibt Laserladungen', n0 > 0, n0);
  t.check('Pilot verbraucht Laserladungen', g.peek('ships[1].inv.laser') < n0, `${g.peek('ships[1].inv.laser')} von ${n0} übrig, ${g.peek('__lz').fire[1]} Blitze`);
}

// Verteidigung: Mensch (Schiff 1) lädt lange auf, der Computer (Schiff 2) soll den Blitz mit dem Schild abfangen
function defend(diff, seed, charge) {
  const g = load({ mode: 'bot', diff, free: true, seed }); g.peek('fr=null;frT=1e9;caps=[]');
  g.selectAmmo(0, 'Laser');
  const pin = () => g.peek('Object.assign(ships[0],{x:350,y:150,vx:0,vy:0,a:0,w:0});Object.assign(ships[1],{x:850,y:150,vx:0,vy:0,a:Math.PI,w:0});ships[1].ammo=0');
  pin(); g.peek('ships[1].hp=100;ships[1].bat=1;ships[0].spawnT=0;ships[1].spawnT=0');
  g.down('ShiftLeft');
  for (let i = 0; i < Math.round((0.6 + charge) * 60); i++) { pin(); g.run(1); }
  const shUp = g.peek('ships[1].sh');
  g.up('ShiftLeft'); for (let i = 0; i < 6; i++) { pin(); g.run(1); }
  return { blocked: g.peek('ships[1].alive') && g.peek('ships[1].hp') > 95, shUp, err: g.errors[0] };
}
{
  const res = {};
  for (const d of ['rookie', 'ass']) {
    let b = 0, n = 0;
    for (let seed = 1; seed <= 8; seed++) { const r = defend(d, seed, 3.6); n++; if (r.blocked) b++; if (r.err) t.check(`${d} Verteidigung ohne Skriptfehler`, false, r.err); }
    res[d] = b / n;
  }
  t.info('abgefangene Hitze-Blitze (Anteil)', JSON.stringify(res));
  t.check('Ass fängt gepokerte Blitze meistens ab', res.ass >= 0.75, res.ass);
  t.check('Rookie fängt seltener ab als Ass', res.rookie < res.ass, JSON.stringify(res));
}

