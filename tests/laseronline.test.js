// Laser online: Der Gast schießt mit dem Laser auf den Host und sieht/hört alles; seine Vorhersage dreht beim Laden langsamer.
// Der Server hält jede Nachricht künstlich zurück (DELAY), wie bei einer mittleren Verbindung.
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const { load, suite } = require('./harness');
const t = suite('Online: Laser beim Gast (mit künstlicher Verzögerung)');
const PORT = 21000 + Math.floor(Math.random() * 1000), DELAY = 60;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (g, text) => { const b = [...g.w.document.querySelectorAll('#ovB .btn')].find((x) => x.textContent === text); if (!b) throw new Error(`Knopf „${text}“ fehlt`); b.click(); };
async function frames(gs, n, each) { for (let i = 0; i < n; i++) { gs.forEach((g) => g.run(1)); if (each) each(i); await sleep(1000 / 60); } }
async function until(gs, cond, secs = 4) { for (let i = 0; i < secs * 60 && !cond(); i++) await frames(gs, 1); return cond(); }
const ang = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

(async () => {
  const env = { ...process.env, PORT: String(PORT), DELAY: String(DELAY), NODE_PATH: path.join(__dirname, 'node_modules') };
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => (out += d)); srv.stderr.on('data', (d) => (out += d));
  for (let i = 0; i < 100 && !out.includes('läuft'); i++) await sleep(50);
  const H = load({}), G = load({}), both = [H, G];
  // beide Schiffe festhalten: Host links, Gast rechts (oberhalb der Sonne, die den Strahl sonst blockt) und auf den Host gerichtet (Drehung des Gasts bleibt frei)
  const pin = (keepA) => H.peek(`Object.assign(ships[0],{x:350,y:150,vx:0,vy:0,a:0,w:0,hp:100});Object.assign(ships[1],{x:850,y:150,vx:0,vy:0,w:0,bat:1,lock:false,spawnT:0${keepA ? '' : ',a:Math.PI'}})`);
  try {
    click(H, 'Online'); H.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(H, 'Raum eröffnen');
    await until([H], () => /^[A-Z2-9]{4}$/.test((H.$('.netcode') || {}).textContent || ''));
    const code = H.$('.netcode').textContent;
    click(G, 'Online'); G.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(G, 'Raum beitreten'); G.$('#netCode').value = code; click(G, 'Beitreten');
    t.check('Partie läuft bei beiden', await until(both, () => H.peek('state') === 'play' && G.peek('state') === 'play'));
    H.peek('fr=null;frT=1e9;caps=[];opts.free=true;dbgGod[0]=dbgGod[1]=true'); G.peek('opts.free=true');
    G.peek('window.__fl=0;{const o=FX.laser;FX.laser=(...a)=>{window.__fl++;return o(...a)}}');
    await frames(both, 30, () => pin());
    // Laser wählen (Gast schaltet mit Q durch)
    for (let i = 0; i < 10 && H.peek('AMMO[ships[1].ammo].laser') !== true; i++) { G.down('KeyQ'); await frames(both, 3, () => pin()); G.up('KeyQ'); await frames(both, 12, () => pin()); }
    t.check('Gast hat den Laser gewählt', H.peek('AMMO[ships[1].ammo].laser') === true);

    // Erfassen und Laden: Host rechnet, Gast sieht Phase und Zielstrahl
    G.down('ShiftLeft');
    const seen = await until(both, () => G.peek('ships[1].lz.ph') === 2, 3);
    t.check('Gast sieht seine Sperre (Zustand kommt an)', seen && H.peek('ships[1].lz.ph') === 2);
    G.peek('drawLasers(1)'); t.check('Zielstrahl beim Gast zeichnen ohne Fehler', G.errors.length === 0, (G.errors[0] || '').split('\n')[0]);
    await frames(both, 30, () => pin());
    G.up('ShiftLeft');
    const hit = await until(both, () => G.peek('window.__fl') > 0, 2);
    t.check('Gast sieht den Blitz', hit, `${G.peek('window.__fl')} Blitze`);
    await frames(both, 20, () => pin());

    // Drehen beim Laden: kurze Korrektur (wie beim Zielen). Die Vorhersage muss wissen, dass der Host dabei nur halb so
    // schnell dreht, sonst dreht das Schiff beim Gast zu weit und wird danach zurückgezogen (ohne Korrektur ~6°, mit unter 2°).
    await frames(both, 100, () => pin()); // Abkühlen
    G.down('ShiftLeft'); await until(both, () => H.peek('ships[1].lz.ph') === 2, 3); await frames(both, 10, () => pin());
    { let back = 0, peak = 0; const a0 = G.peek('ships[1].a'); let prev = a0; G.down('KeyA');
      const watch = () => { pin(true); const a = G.peek('ships[1].a'), d = ang(a, prev); prev = a; if (d > 0.002) back += d; peak = Math.max(peak, -ang(a, a0)); };
      await frames(both, 3, watch); G.up('KeyA'); await frames(both, 40, watch);
      const diff = Math.abs(ang(G.peek('ships[1].a'), H.peek('ships[1].a'))), fin = -ang(G.peek('ships[1].a'), a0);
      t.check('kurze Korrektur beim Laden: kein Überdrehen und Zurückziehen', back < 0.04 && peak - fin < 0.04, `zurückgezogen ${(back * 57.3).toFixed(1)}°, Spitze ${(peak * 57.3).toFixed(1)}° / Ende ${(fin * 57.3).toFixed(1)}°`);
      t.check('… danach gleicher Winkel wie beim Host', diff < 0.03, `${(diff * 57.3).toFixed(1)}° Abweichung`);
      t.check('… Sperre hält', H.peek('ships[1].lz.ph') >= 2); }
    G.up('ShiftLeft'); await frames(both, 20);
    // Tastenbelegung online ändern: nur bei offenem Online-Menü, das Spiel läuft weiter
    G.w.document.querySelector('.chip[data-k="0"][data-a="thrust"]').click();
    t.check('online im Flug: Umbelegen erst nach Esc', /Menü öffnen/.test(G.$('#keyMsg').textContent), G.$('#keyMsg').textContent);
    G.down('Escape'); G.up('Escape'); await frames(both, 2);
    t.check('Esc öffnet das Online-Menü', !G.$('#ov').hidden);
    G.w.document.querySelector('.chip[data-k="0"][data-a="thrust"]').click(); G.down('KeyI'); G.up('KeyI');
    t.check('online im Menü: Umbelegen möglich', G.peek('binds[0].thrust') === 'KeyI' && G.peek('state') === 'play', G.$('#keyMsg').textContent);
    G.peek('binds=JSON.parse(JSON.stringify(DEF))');
    t.check('keine Skriptfehler', H.errors.length + G.errors.length === 0, (H.errors[0] || G.errors[0] || '').split('\n')[0]);
  } catch (e) { t.check('Ablauf ohne Ausnahme', false, e.message); }
  srv.kill();
  process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
  process.exit();
})();
