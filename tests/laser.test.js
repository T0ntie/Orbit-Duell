// Laser (Proof-of-Concept): Erfassen, Sperre, Laden, Blitz, Verpuffen, Überhitzen, Schild spiegelt.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Laser (Entwurf)');
// Szene: Schiff 1 links, schaut nach rechts; Schiff 2 rechts, beide stillgehalten (ohne Schwerkraft-Abdrift)
function scene(opts = {}) {
  const g = load({ mode: 'duo', free: true }); g.peek('fr=null;frT=1e9;caps=[]');
  g.selectAmmo(0, 'Laser');
  const hold = `Object.assign(ships[0],{x:350,y:150,vx:0,vy:0,a:${opts.a0 || 0},w:0,hp:100,spawnT:0});Object.assign(ships[1],{x:850,y:150,vx:0,vy:0,a:Math.PI,w:0,hp:100,spawnT:0,sh:${!!opts.shield},bat:1,lock:false})`;
  g.peek(hold); g.hold = () => g.peek(hold.replace(/hp:100,/g, '').replace(',sh:false', '').replace(',sh:true', ''));
  return g;
}
const step = (g, secs, each) => { for (let i = 0; i < Math.round(secs * 60); i++) { if (each) each(); g.run(1); } };
const keep = (g) => () => g.peek('for(const s of ships){s.vx=0;s.vy=0;s.w=0}');

{ const g = scene(); const k = keep(g);
  t.check('Laser wählbar', g.$('#am0').textContent.startsWith('Laser'), g.$('#am0').textContent);
  g.down('ShiftLeft'); step(g, .3, k);
  t.check('erfasst (noch nicht gesperrt)', g.peek('ships[0].lz.ph') === 1 && g.peek('ships[0].lz.hit'));
  step(g, .5, k);
  t.check('nach 0,6 s gesperrt', g.peek('ships[0].lz.ph') === 2);
  step(g, .1, k); g.up('ShiftLeft'); step(g, .1, k);
  const hp1 = g.peek('ships[1].hp');
  t.check('sofort loslassen: schwacher Blitz (~5)', hp1 < 100 && hp1 > 90, `Hülle ${hp1.toFixed(0)}`);
}
{ const g = scene(); const k = keep(g);
  g.down('ShiftLeft'); step(g, .6 + 2.5 + 1.3, k); g.up('ShiftLeft'); step(g, .1, k);
  t.check('fast bis zum Überhitzen gepokert: vernichtender Blitz', !g.peek('ships[1].alive') || g.peek('ships[1].hp') < 20, `Gegner ${g.peek('ships[1].alive') ? 'Hülle ' + g.peek('ships[1].hp').toFixed(0) : 'zerstört'}`);
}
{ const g = scene(); const k = keep(g);
  g.down('ShiftLeft'); step(g, .6 + 2.5 + 1.6, k);
  t.check('zu lange: Laser explodiert am eigenen Schiff (40 Schaden)', Math.abs(g.peek('ships[0].hp') - 60) < 1 && g.peek('ships[1].hp') === 100, `eigene Hülle ${g.peek('ships[0].hp').toFixed(0)}`);
  step(g, 3.5, k); // Taste weiter gehalten, Abkühlzeit vorbei
  t.check('weiter gehalten: kein neues Erfassen, erst loslassen', g.peek('ships[0].lz.ph') === 0);
  g.up('ShiftLeft'); step(g, .1, k); g.down('ShiftLeft'); step(g, .2, k);
  t.check('nach dem Loslassen erfasst er wieder', g.peek('ships[0].lz.ph') === 1); g.up('ShiftLeft');
}
{ const g = scene(); const k = keep(g);
  g.down('ShiftLeft'); step(g, 1.2, k);
  g.peek('ships[1].y=600'); step(g, .4, () => { k(); g.peek('ships[1].y=600'); });
  t.check('Ziel weg nach der Sperre: Ladung verpufft', g.peek('ships[0].lz.ph') === 0); g.up('ShiftLeft'); step(g, .2, k);
  t.check('… und kein Treffer', g.peek('ships[1].hp') === 100);
}
{ const g = scene({ a0: 0.12 }); const k = keep(g); // Nase 7° daneben: Nachführung gleicht aus
  g.down('ShiftLeft'); step(g, .3, k);
  t.check('Nachführung: 7° daneben wird trotzdem erfasst', g.peek('ships[0].lz.hit'));
  g.up('ShiftLeft'); step(g, .3, k);
}
{ const g = scene({ shield: true }); const k = () => { keep(g)(); g.peek('ships[1].sh=true;ships[1].spawnT=1'); };
  g.peek('window.__lz=0;const ol=FX.laser;FX.laser=(...a)=>{window.__lz++;return ol(...a)}');
  g.down('ShiftLeft'); step(g, .6 + 2.0, k); g.up('ShiftLeft'); step(g, .1, k);
  t.check('Schild: Ziel unverletzt', g.peek('ships[1].hp') === 100);
  t.check('Schild spiegelt den Strahl (zweiter Blitz)', g.peek('window.__lz') >= 2, `${g.peek('window.__lz')} Strahlen`);
  t.info('gespiegelter Strahl trifft den Schützen?', g.peek('ships[0].hp') < 100 ? 'ja' : 'nein (physikalischer Spiegel, knapp daneben)');
}
{ const g = load({ mode: 'cvc', cvc: ['ass', 'pilot'], free: true }); g.seconds(30);
  t.check('Computer gegen Computer mit freier Munition läuft ohne Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}
{ // bewegtes Ziel: Gegner fliegt quer (Kreisbahn), Loslassen nach der Sperre trifft immer
  let hits = 0, n = 0;
  for (let k = 0; k < 10; k++) {
    const g = load({ mode: 'duo', free: true, seed: 300 + k }); g.peek('fr=null;frT=1e9;caps=[]'); g.selectAmmo(0, 'Laser');
    g.peek(`(()=>{const s=ships[0],e=ships[1];Object.assign(s,{x:600-330,y:400,vx:0,vy:0,a:0,w:0,spawnT:0});const r=200,v=Math.sqrt(GM/r),a=${k}*.6;
      Object.assign(e,{x:600+Math.cos(a)*r,y:400+Math.sin(a)*r,vx:-Math.sin(a)*v,vy:Math.cos(a)*v,spawnT:0,hp:100});s.a=Math.atan2(e.y-s.y,e.x-s.x)})()`);
    g.down('ShiftLeft'); let locked = false;
    for (let f = 0; f < 60 * 3 && !locked; f++) { g.peek('ships[0].vx=0;ships[0].vy=0;const s=ships[0],e=ships[1];s.a=Math.atan2(e.y-s.y,e.x-s.x)'); g.run(1); locked = g.peek('ships[0].lz.ph>=2&&ships[0].lz.hit'); }
    if (!locked) { g.up('ShiftLeft'); continue; }
    n++; g.run(10); g.up('ShiftLeft'); g.run(2); if (g.peek('ships[1].hp') < 100) hits++;
  }
  t.check('bewegtes Ziel: gesperrt und losgelassen = Treffer', n >= 6 && hits === n, `${hits} von ${n} Treffern (${n} gesperrt)`);
}
{ // Laser-Duell: beide erfassen sich, wer zuerst loslässt, trifft und lässt die Ladung des anderen verpuffen
  const g = scene(); const k = keep(g); g.selectAmmo(1, 'Laser');
  g.down('ShiftLeft'); g.down('ShiftRight'); step(g, .6 + 1.0, k);
  t.check('Duell: beide gesperrt', g.peek('ships[0].lz.ph') === 2 && g.peek('ships[1].lz.ph') === 2);
  g.peek('drawLasers(1)'); t.check('Duell zeichnen ohne Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
  g.up('ShiftLeft'); step(g, .05, k);
  t.check('Duell: Getroffener verliert Sperre und Ladung', g.peek('ships[1].lz.ph') <= 1 && g.peek('ships[1].hp') < 100, `Phase ${g.peek('ships[1].lz.ph')}, Hülle ${g.peek('ships[1].hp').toFixed(0)}`);
  step(g, .7, k); t.check('… und erfasst bei gehaltenem Feuer von vorne neu', g.peek('ships[1].lz.ph') === 2 && g.peek('ships[1].lz.t') < .3, `Phase ${g.peek('ships[1].lz.ph')}`); g.up('ShiftRight');
  t.check('Schütze unverletzt', g.peek('ships[0].hp') === 100);
}
{ // Treffer durch ein Geschoss: zurück auf Anfang, der Schuss aus der Kapsel bleibt
  const g = load({ mode: 'duo', seed: 3 }); g.peek('fr=null;frT=1e9;caps=[]');
  g.peek(`collect(ships[0],{kind:'laser',x:0,y:0})`); g.selectAmmo(0, 'Laser');
  const k = () => g.peek('Object.assign(ships[0],{x:350,y:150,vx:0,vy:0,a:0,w:0,spawnT:0});Object.assign(ships[1],{x:850,y:150,vx:0,vy:0,a:Math.PI,w:0,spawnT:0})');
  k(); const n0 = g.peek('ships[0].inv.laser');
  g.down('ShiftLeft'); step(g, .6 + 1.5, k);
  t.check('vor dem Treffer gesperrt und geladen', g.peek('ships[0].lz.ph') === 2 && g.peek('ships[0].lz.t') > 1);
  g.peek('damage(ships[0],4,1)'); step(g, 1 / 60, k);
  t.check('Treffer: Sperre und Ladung weg', g.peek('ships[0].lz.ph') <= 1, `Phase ${g.peek('ships[0].lz.ph')}`);
  t.check('Treffer: Schuss bleibt in der Kapsel', g.peek('ships[0].inv.laser') === n0, `${g.peek('ships[0].inv.laser')} von ${n0}`);
  g.up('ShiftLeft');
}
{ // Schild-Assistent: hebt den Schild in der Hitzephase eines Lasers, nicht in der Ladephase
  const g = scene(); const k = keep(g); g.peek('ships[1].aShield=20');
  g.down('ShiftLeft'); step(g, .6 + 2.0, k);
  t.check('Schild-Assistent: in der Ladephase kein Schild', !g.peek('ships[1].sh'));
  step(g, .7, k);
  t.check('Schild-Assistent: in der Hitzephase Schild oben', g.peek('ships[0].lz.ph') === 3 && g.peek('ships[1].sh'));
  g.up('ShiftLeft'); step(g, .1, k);
  t.check('… und der Blitz prallt ab', g.peek('ships[1].hp') === 100, g.peek('ships[1].hp').toFixed(0));
}
{ // Schild-Assistent bleibt aus, solange man selbst lädt (sonst wäre der Schuss weg)
  const g = scene(); const k = keep(g); g.peek('ships[0].aShield=20');
  g.down('ShiftLeft'); step(g, .6 + .5, k);
  const shoot = () => g.peek('bullets.push({id:++eid,x:ships[0].x+60,y:ships[0].y,vx:-270,vy:0,life:3,age:1,o:1,t:AMMO[1],m:AMMO[1].m,tr:[]})');
  shoot(); let up = false; for (let i = 0; i < 12; i++) { k(); g.run(1); up = up || g.peek('ships[0].sh'); }
  t.check('eigener Laser lädt: Schild-Assistent hebt keinen Schild', !up);
  g.up('ShiftLeft'); step(g, .5, k);
  shoot(); up = false; for (let i = 0; i < 12; i++) { k(); g.run(1); up = up || g.peek('ships[0].sh'); }
  t.check('Gegenprobe ohne Laden: Schild-Assistent hebt den Schild', up);
}
{ // Ziel-Assistent mit Laser: Strahlvorschau zeichnen
  const g = scene(); g.peek('ships[0].aAim=10;drawBuffs(ships[0],1)');
  t.check('Ziel-Assistent: Laser-Vorschau ohne Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}
{ // Spiegeltreffer: direkt gespiegelter Blitz trifft den Schützen, er bekommt den Hinweis
  const g = scene({ shield: true }); const k = () => { keep(g)(); g.peek('ships[1].sh=true;ships[1].spawnT=1'); };
  g.peek('lzMirror=(o,r)=>{const sp=Math.hypot(r.vx,r.vy)||1,ux=r.vx/sp,uy=r.vy/sp,dl=Math.hypot(r.x-o.x,r.y-o.y)||1,nx=(r.x-o.x)/dl,ny=(r.y-o.y)/dl,a=Math.atan2(-uy,-ux);return{a,nx,ny,r:lzTrace(r.x-ux*(SHIELD_R+3),r.y-uy*(SHIELD_R+3),a,(x,y)=>{for(const q of ships)if(q!==o&&q.alive&&Math.hypot(q.x-x,q.y-y)<lzRad(q))return q;return null})}}'); // Testspiegel: genau zurück
  g.down('ShiftLeft'); step(g, .6 + 1.0, k); g.up('ShiftLeft'); step(g, .05, k);
  t.check('Spiegeltreffer: Schütze getroffen und benachrichtigt', g.peek('ships[0].hp') < 100 && g.peek('ships[0].lab&&ships[0].lab.text') === 'Eigener Blitz zurück!', `${g.peek('ships[0].hp').toFixed(0)} / ${g.peek('ships[0].lab&&ships[0].lab.text')}`);
}
{ // Schadenskurve: Ladephase schwach, Hitzephase stark
  const g = scene(); const P = (ph, tt) => g.peek(`lzPower({ph:${ph},t:${tt}})`);
  t.check('Kurve: Sperre 5, Ende Ladephase 25', Math.abs(P(2, 0) - 5) < .1 && Math.abs(P(2, 2.5) - 25) < .1, `${P(2, 0)} / ${P(2, 2.5)}`);
  t.check('Kurve: Hitzephase 40 bis 120', Math.abs(P(3, 0) - 40) < .1 && Math.abs(P(3, 1.5) - 120) < .1 && Math.abs(P(3, 1) - 75.6) < .5, `${P(3, 0)} / ${P(3, 1).toFixed(1)} / ${P(3, 1.5)}`);
}
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
