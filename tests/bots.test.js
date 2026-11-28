// Computer-Gegner: Stufen, Überleben an der Sonne, Munitionseinsatz, Schleudersitz-Wahrscheinlichkeit.
// Grundsatz: schwächere Stufen machen das Richtige seltener, aber nie gar nicht (Wahrscheinlichkeiten je Stufe).
// Hinweis: Diese Tests sind statistisch und dauern am längsten. `node tests/bots.test.js quick` halbiert die Durchläufe.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Computer-Gegner');
const quick = process.argv.includes('quick');

// Gegner, der sich dreht und dauernd feuert (sehr einfacher Testgegner)
function vsSprayer(diff, secs) {
  const g = load({ mode: 'bot', diff });
  g.down('ShiftLeft'); g.down('KeyD');
  for (let i = 0; i < secs * 60 && g.peek('state') !== 'matchEnd'; i++) g.run(1);
  return { g, wins: g.peek('wins') };
}

{ // Stärkere Stufen gewinnen schneller bzw. höher gegen denselben einfachen Gegner
  const res = {};
  for (const d of ['rookie', 'pilot', 'ass']) { const r = vsSprayer(d, 120); res[d] = r.wins[1] - r.wins[0]; if (r.g.errors.length) t.check(`${d} ohne Skriptfehler`, false, r.g.errors[0]); }
  t.info('Punktedifferenz in 120 s gegen Dauerfeuer-Gegner', JSON.stringify(res));
  t.check('Ass ist mindestens so stark wie Rookie', res.ass >= res.rookie);
}

{ // Pilot/Ass überleben an der Sonne und nutzen eingesammelte Munition
  for (const d of ['pilot', 'ass']) {
    const g = load({ mode: 'bot', diff: d });
    for (const k of ['granate', 'nadel', 'rakete', 'streu']) g.peek(`collect(ships[1],{kind:'${k}',x:0,y:0})`);
    let sunDeaths = 0, was = true; const used = new Set(), seen = new Set();
    for (let i = 0; i < (quick ? 90 : 150) * 60; i++) {
      g.run(1); g.peek('ships[0].hp=100');
      for (const b of g.peek('bullets')) if (b.o === 1 && !seen.has(b)) { seen.add(b); used.add(b.t.id); }
      if (g.peek('missiles.some(m=>m.o===1)')) used.add('rakete');
      const alive = g.peek('ships[1].alive');
      if (was && !alive && /verglüht/.test(g.peek('msg.text'))) sunDeaths++;
      was = alive;
    }
    t.check(`${d}: höchstens 1 Sonnentod`, sunDeaths <= 1, `${sunDeaths}`);
    t.check(`${d}: setzt Spezialmunition ein`, used.size >= 3, [...used].join(', '));
    t.check(`${d}: ohne Skriptfehler`, g.errors.length === 0, g.errors[0] || '');
  }
}

{ // Schleudersitz: Wahrscheinlichkeit je Stufe (Bot auf direkten Sonnenkurs setzen)
  const expect = { rookie: .15, kadett: .5, pilot: .85, ass: .97 }, n = quick ? 12 : 24;
  for (const d of Object.keys(expect)) {
    let ej = 0;
    for (let k = 0; k < n; k++) {
      const g = load({ mode: 'bot', diff: d }); g.park(0);
      const an = Math.random() * 6.283;
      g.peek(`Object.assign(ships[1],{x:${600 + Math.cos(an) * 200},y:${400 + Math.sin(an) * 200},vx:${-Math.cos(an) * 230},vy:${-Math.sin(an) * 230}})`);
      let e = false; for (let i = 0; i < 60 * 4 && g.peek('ships[1].alive'); i++) { g.run(1); if (g.peek('ships[1].pod')) { e = true; break; } }
      if (e) ej++;
    }
    const p = ej / n, tol = 0.3; // großzügig, da wenige Durchläufe
    t.check(`${d}: steigt in ~${Math.round(expect[d] * 100)} % der Fälle aus`, Math.abs(p - expect[d]) <= tol, `${ej}/${n} = ${Math.round(p * 100)} %`);
  }
}

{ // Minen: Bot legt sie, wenn ihn jemand auf gleicher Bahn verfolgt (Wahrscheinlichkeit je Stufe, alle 2 s gewürfelt)
  for (const [d, min] of [['pilot', 0.75], ['rookie', 0.15]]) {
    let laid = 0; const n = quick ? 6 : 12;
    for (let k = 0; k < n; k++) {
      const g = load({ mode: 'bot', diff: d });
      g.peek("collect(ships[1],{kind:'mine',x:0,y:0})");
      for (let i = 0; i < 60 * 8; i++) {
        g.peek('(()=>{const b=ships[1],h=ships[0],sp=Math.hypot(b.vx,b.vy)||1;Object.assign(h,{x:b.x-b.vx/sp*120,y:b.y-b.vy/sp*120,vx:b.vx,vy:b.vy,hp:100})})()');
        g.run(1);
      }
      if (g.peek('ships[1].inv.mine<6')) laid++;
    }
    t.check(`${d}: legt Minen gegen Verfolger (≥ ${Math.round(min * 100)} %)`, laid >= n * min, `${laid}/${n}`);
  }
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
