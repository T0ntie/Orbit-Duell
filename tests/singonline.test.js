// Singularität online: Der Gast setzt eine Singularität ab, beide sehen sie wachsen, der Gast hört das Absetzen,
// der Kollaps kommt als Effekt beim Gast an und Ausgespucktes erscheint dort. Server mit künstlicher Verzögerung.
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const { load, suite } = require('./harness');
const t = suite('Online: Singularität beim Gast (mit künstlicher Verzögerung)');
const PORT = 22000 + Math.floor(Math.random() * 1000), DELAY = 40;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (g, text) => { const b = [...g.w.document.querySelectorAll('#ovB .btn')].find((x) => x.textContent === text); if (!b) throw new Error(`Knopf „${text}“ fehlt`); b.click(); };
async function frames(gs, n, each) { for (let i = 0; i < n; i++) { gs.forEach((g) => g.run(1)); if (each) each(i); await sleep(1000 / 60); } }
async function until(gs, cond, secs = 4) { for (let i = 0; i < secs * 60 && !cond(); i++) await frames(gs, 1); return cond(); }

(async () => {
  const env = { ...process.env, PORT: String(PORT), DELAY: String(DELAY), NODE_PATH: path.join(__dirname, 'node_modules') };
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => (out += d)); srv.stderr.on('data', (d) => (out += d));
  for (let i = 0; i < 100 && !out.includes('läuft'); i++) await sleep(50);
  const H = load({}), G = load({}), both = [H, G];
  const pin = () => H.peek('Object.assign(ships[0],{x:300,y:650,vx:0,vy:0,hp:100});Object.assign(ships[1],{x:900,y:180,vx:0,vy:0,a:0,w:0,hp:100,spawnT:0,sh:false})');
  try {
    click(H, 'Online'); H.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(H, 'Raum eröffnen');
    await until([H], () => /^[A-Z2-9]{4}$/.test((H.$('.netcode') || {}).textContent || ''));
    const code = H.$('.netcode').textContent;
    click(G, 'Online'); G.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(G, 'Raum beitreten'); G.$('#netCode').value = code; click(G, 'Beitreten');
    t.check('Partie läuft bei beiden', await until(both, () => H.peek('state') === 'play' && G.peek('state') === 'play'));
    H.peek('fr=null;frT=1e9;caps=[];dbgGod[0]=dbgGod[1]=true;ships[1].inv.sing=2');
    G.peek('window.__drop=0;{const o=sfx.singDrop;sfx.singDrop=(...a)=>{window.__drop++;return o(...a)}};window.__boom=0;{const o=FX.singBoom;FX.singBoom=(...a)=>{window.__boom++;return o(...a)}}');
    await frames(both, 30, pin);
    for (let i = 0; i < 10 && H.peek('AMMO[ships[1].ammo].sing') !== true; i++) { G.down('KeyQ'); await frames(both, 3, pin); G.up('KeyQ'); await frames(both, 12, pin); }
    t.check('Gast hat die Singularität gewählt', H.peek('AMMO[ships[1].ammo].sing') === true);
    await frames(both, 30, pin); // nach dem Wechsel 0,25 s Sperre abwarten
    G.down('ShiftLeft'); await frames(both, 6, pin); G.up('ShiftLeft');
    t.check('Host setzt sie ab', await until(both, () => H.peek('wells.length') === 2, 2));
    t.check('Gast sieht sie', await until(both, () => G.peek('wells.length') === 2 && G.peek('wells[1].kind') === 'sing', 2));
    t.check('Gast hört das Absetzen', await until(both, () => G.peek('window.__drop') > 0, 1));
    H.peek('wells[1].t=9;bullets.push({id:++eid,x:wells[1].x,y:wells[1].y-40,vx:0,vy:20,o:0,t:AMMO[1],m:AMMO[1].m,age:1,life:6,tr:[]})');
    t.check('Gast sieht sie wachsen', await until(both, () => G.peek('wells.length===2&&wells[1].k') > 0.9, 2));
    G.peek('drawSings(1)'); t.check('Zeichnen beim Gast ohne Fehler', G.errors.length === 0, (G.errors[0] || '').split('\n')[0]);
    await until(both, () => H.peek('wells.length===2&&wells[1].food.length') > 0, 2);
    t.check('Verschlungenes kommt im Zustand mit', await until(both, () => G.peek('wells.length===2&&(wells[1].food||[]).length') > 0, 2));
    H.peek('wells[1].t=SING.grow+SING.hold+SING.rear-.05');
    t.check('Kollaps: Gast sieht den Effekt', await until(both, () => G.peek('window.__boom') > 0, 2));
    t.check('… Singularität ist beim Gast weg', await until(both, () => G.peek('wells.length') === 1, 2));
    t.check('… Ausgespucktes erscheint beim Gast', await until(both, () => G.peek('bullets.some(b=>b.t===AMMO[1])'), 2));
    G.peek('drawSingBooms()'); t.check('ohne Skriptfehler', H.errors.length === 0 && G.errors.length === 0, (H.errors[0] || G.errors[0] || '').split('\n')[0]);
  } catch (e) { t.check('ohne Ausnahme', false, String(e.stack || e).split('\n')[0]); }
  srv.kill(); process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
  setTimeout(() => process.exit(process.exitCode), 100);
})();
