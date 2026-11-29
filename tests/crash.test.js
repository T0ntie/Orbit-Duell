// Crash-Assistent: rettet einmal per Notschub vor dem Sonnensturz, danach verbraucht.
'use strict';
const { load, suite, mulberry32 } = require('./harness');
const t = suite('Crash-Assistent (Notschub)');
const quick = process.argv.includes('quick');

// Zufällige Notlagen: Schiff in 120–260 px Abstand, Geschwindigkeit grob Richtung Sonne (±35°), 80–220 px/s
function scenario(g, rnd, crash) {
  const r = 120 + rnd() * 140, th = rnd() * 6.283, sp = 80 + rnd() * 140, dev = (rnd() - 0.5) * 1.2;
  const x = 600 + Math.cos(th) * r, y = 400 + Math.sin(th) * r, a = th + Math.PI + dev;
  g.peek(`Object.assign(ships[0],{x:${x},y:${y},vx:${Math.cos(a) * sp},vy:${Math.sin(a) * sp},a:${a},aCrash:${crash},hp:100,sh:false,spawnT:0,burnT:0})`);
}
function trial(crash, n) {
  let ok = 0, used = 0, doomed = 0; const rnd = mulberry32(7);
  for (let k = 0; k < n; k++) {
    const g = load({ mode: 'duo' }); g.park(1); g.peek('fr=null;frT=99'); scenario(g, rnd, crash);
    // nur echte Notlagen werten: ohne Eingriff ginge es binnen 4 s in die Sonne
    if (!g.peek('(()=>{const s=ships[0],p=path(s.x,s.y,s.vx,s.vy,240,1/60);return !!p.dead})()')) continue;
    doomed++; let died = false; // nach einem Absturz kehrt das Schiff nach 3 s zurück, darum jedes Bild prüfen
    for (let f = 0; f < 240 && !died; f++) { g.run(1); if (!g.peek('ships[0].alive')) died = true; }
    if (!died) ok++;
    if (!g.peek('ships[0].aCrash')) used++;
  }
  return { ok, used, doomed };
}
const n = quick ? 30 : 80;
const without = trial(false, n), withA = trial(true, n);
t.info('ohne Assistent', `${without.ok}/${without.doomed} überleben`);
t.check('mit Crash-Assistent überleben fast alle Notlagen (≥ 90 %)', withA.doomed > 10 && withA.ok >= withA.doomed * 0.9, `${withA.ok}/${withA.doomed}`);
t.check('Assistent ist danach verbraucht', withA.used === withA.doomed, `${withA.used}/${withA.doomed}`);

{ // in stabiler Umlaufbahn passiert nichts
  const g = load({ mode: 'duo' }); g.park(1); g.peek('fr=null;frT=99;ships[0].aCrash=true'); g.seconds(10);
  t.check('stabile Bahn: Assistent bleibt unberührt', g.peek('ships[0].aCrash') === true && g.peek('ships[0].alive'));
  t.check('Anzeige neben dem Namen', /Crash-Assistent/.test(g.$('#bf0').textContent), g.$('#bf0').textContent);
}
{ // Notschub: Meldung, Klang, kein Treibstoff verbraucht, nur einmal
  const g = load({ mode: 'duo' }); g.park(1); g.peek('fr=null;frT=99');
  g.peek('window.__n=0;const o=sfx.notschub;sfx.notschub=(...a)=>{window.__n++;return o(...a)}');
  g.peek('Object.assign(ships[0],{x:600+150,y:400,vx:-160,vy:20,aCrash:true,fuel:.5,spawnT:0})');
  g.seconds(1.5);
  t.check('Notschub: Klang und Hinweis am Schiff', g.peek('window.__n') === 1 && g.peek('ships[0].alive'), g.peek('ships[0].lab&&ships[0].lab.text'));
  t.check('Notschub kostet keinen Treibstoff', g.peek('ships[0].fuel') >= 0.5);
  g.peek('Object.assign(ships[0],{x:600+150,y:400,vx:-160,vy:20,spawnT:0})'); let died = false;
  for (let f = 0; f < 120 && !died; f++) { g.run(1); if (!g.peek('ships[0].alive')) died = true; }
  t.check('zweiter Sonnenkurs: keine Rettung mehr', died && g.peek('window.__n') === 1);
}
{ // Kapsel einsammeln
  const g = load({ mode: 'duo' }); g.park(1);
  const col = () => g.peek(`(()=>{const s=ships[0];collect(s,{kind:'aCrash',x:s.x,y:s.y});return s.lab.text})()`);
  t.check('Kapsel gibt den Crash-Assistenten', col() === 'Crash-Assistent bereit' && g.peek('ships[0].aCrash'));
  t.check('zweite Kapsel: schon vorhanden', col() === 'Crash-Assistent vorhanden');
  t.check('keine Fehler', g.errors.length === 0, g.errors[0] || '');
}
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
