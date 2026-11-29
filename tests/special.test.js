// Assistenz-Systeme: Schild-Assistent und Ziel-Assistent (zeitlich begrenzt).
'use strict';
const { load, suite } = require('./harness');
const t = suite('Assistenz-Systeme');

{ // Einsammeln, Anzeige, Ablauf (ohne Frachter: sonst sammelt das Schiff manchmal neue Assistenz-Kapseln ein)
  const g = load({ mode: 'duo' }); g.peek('fr=null;frT=1e9;caps=[]');
  g.peek("collect(ships[0],{kind:'aShield',x:0,y:0});collect(ships[0],{kind:'aAim',x:0,y:0})"); g.run(2);
  t.check('Anzeige mit Restzeit', /Schild-Assistent 20/.test(g.$('#bf0').textContent) && /Ziel-Assistent 30/.test(g.$('#bf0').textContent), g.$('#bf0').textContent);
  g.seconds(21);
  t.check('Schild-Assistent läuft nach 20 s ab', g.peek('ships[0].aShield') === 0 && g.peek('ships[0].aAim') > 0, g.$('#bf0').textContent);
  g.seconds(10);
  t.check('Ziel-Assistent läuft nach 30 s ab', g.peek('ships[0].aAim') === 0 && g.$('#bf0').textContent === '');
}

// Ruhige Testanordnung weit weg von der Sonne
const place = (g, i, x, y, a = 0) => g.peek(`Object.assign(ships[${i}],{x:${x},y:${y},vx:0,vy:0,a:${a},w:0,hp:100,collT:0,bat:1,lock:false})`);

{ // Schild-Assistent wehrt einen Schuss ab, ohne dass die Schild-Taste gedrückt wird
  for (const on of [false, true]) {
    const g = load({ mode: 'duo' }); g.park(1); place(g, 0, 200, 150);
    if (on) g.peek("collect(ships[0],{kind:'aShield',x:0,y:0})");
    g.peek('bullets.push({x:ships[0].x+120,y:ships[0].y,vx:-270,vy:0,o:1,t:AMMO[1],m:AMMO[1].m,age:1,life:3,tr:[]})');
    let minBat = 1, shOn = 0;
    for (let i = 0; i < 60; i++) { g.run(1); minBat = Math.min(minBat, g.peek('ships[0].bat')); if (g.peek('ships[0].sh')) shOn++; }
    const hp = g.peek('ships[0].hp');
    if (on) t.check('Schild-Assistent wehrt ab (Hülle bleibt 100, Schild nur kurz an)', hp === 100 && minBat < 1 && shOn > 0 && shOn < 40, `Hülle ${hp.toFixed(0)}, Schild ${(shOn / 60).toFixed(2)} s an`);
    else t.check('Ohne Schild-Assistent trifft der Schuss', hp < 100, `Hülle ${hp.toFixed(0)}`);
  }
}

{ // Ziel-Assistent: Schiff zeigt 15° neben das Ziel, Kanone korrigiert
  const hits = {};
  for (const on of [false, true]) {
    let h = 0;
    for (let k = 0; k < 6; k++) {
      const g = load({ mode: 'duo' });
      place(g, 0, 250, 140, 0.26); place(g, 1, 470, 140);
      if (on) { g.peek("collect(ships[0],{kind:'aAim',x:0,y:0})"); g.run(12); place(g, 0, 250, 140, 0.26); place(g, 1, 470, 140); g.peek('ships[0].aimNext=0'); g.run(1); }
      g.tap('ShiftLeft', 1); g.seconds(1.2);
      if (g.peek('ships[1].hp') < 100) h++;
    }
    hits[on ? 'mit' : 'ohne'] = h;
  }
  t.check('Ziel-Assistent trifft bei 15° Abweichung (ohne Hilfe nicht)', hits.mit >= 5 && hits.ohne <= 1, `mit ${hits.mit}/6, ohne ${hits.ohne}/6`);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
