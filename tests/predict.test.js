// Online-Vorhersage beim Gast: eigenes Schiff dreht sofort, Schild erscheint sofort, danach stimmt alles mit dem Host überein.
// Der Server hält jede Nachricht künstlich zurück (DELAY), wie bei einer weiten Verbindung.
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const { load, suite } = require('./harness');
const t = suite('Online: Vorhersage beim Gast (mit künstlicher Verzögerung)');
const PORT = 20000 + Math.floor(Math.random() * 1000), DELAY = 200; // je Richtung und Abschnitt, also 400 ms Umweg (so lang wie beim Fehler mit DELAY=200)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (g, text) => { const b = [...g.w.document.querySelectorAll('#ovB .btn')].find((x) => x.textContent === text); if (!b) throw new Error(`Knopf „${text}“ fehlt`); b.click(); };
// ein Bild je 1/60 s, die echte Zeit läuft mit, damit die Verzögerung des Servers zur Spielzeit passt
async function frames(gs, n, each) { for (let i = 0; i < n; i++) { gs.forEach((g) => g.run(1)); if (each) each(i); await sleep(1000 / 60); } }
async function until(gs, cond, secs = 4) { for (let i = 0; i < secs * 60 && !cond(); i++) await frames(gs, 1); return cond(); }
const ang = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

(async () => {
  const env = { ...process.env, PORT: String(PORT), DELAY: String(DELAY), NODE_PATH: path.join(__dirname, 'node_modules') };
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => (out += d)); srv.stderr.on('data', (d) => (out += d));
  for (let i = 0; i < 100 && !out.includes('läuft'); i++) await sleep(50);
  const H = load({}), G = load({}), both = [H, G];
  // Gast-Schiff ruhig stellen, damit nur die Drehung zählt (Host rechnet, Gast zeigt)
  const calm = () => H.peek('Object.assign(ships[1],{w:0,hp:100,bat:1,lock:false})');
  try {
    click(H, 'Online'); H.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(H, 'Raum eröffnen');
    await until([H], () => /^[A-Z2-9]{4}$/.test((H.$('.netcode') || {}).textContent || ''));
    const code = H.$('.netcode').textContent;
    click(G, 'Online'); G.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(G, 'Raum beitreten'); G.$('#netCode').value = code; click(G, 'Beitreten');
    t.check('Partie läuft bei beiden', await until(both, () => H.peek('state') === 'play' && G.peek('state') === 'play'));
    H.peek('dbgGod[0]=dbgGod[1]=true'); // keine Abschüsse während der Messung
    await frames(both, 60, calm);

    // Drehen: wie weit hat sich das Schiff beim Gast 4 Bilder (67 ms) nach dem Drücken gedreht?
    const turn = async (pred) => {
      G.peek(`opts.pred=${pred}`); await frames(both, 30, calm);
      const a0 = G.peek('ships[1].a'); G.down('KeyA'); await frames(both, 4, calm);
      const quick = Math.abs(ang(G.peek('ships[1].a'), a0)); await frames(both, 20, calm); G.up('KeyA');
      await frames(both, 45, calm);
      return { quick, diff: Math.abs(ang(G.peek('ships[1].a'), H.peek('ships[1].a'))) };
    };
    const off = await turn(false), on = await turn(true);
    t.info('ohne Vorhersage', `nach 67 ms ${(off.quick * 57.3).toFixed(0)}° gedreht`);
    t.check('mit Vorhersage dreht das Schiff sofort', on.quick > 0.15 && on.quick > off.quick + 0.1, `${(on.quick * 57.3).toFixed(0)}° nach 67 ms`);
    t.check('danach gleicher Winkel wie beim Host', on.diff < 0.06, `${(on.diff * 57.3).toFixed(1)}° Abweichung`);

    // ruckelt nicht: Winkel ändert sich beim Dauerdrehen gleichmäßig (kein Rücksprung, kein großer Sprung)
    { let back = 0, jump = 0, prev = G.peek('ships[1].a'); G.down('KeyA');
      await frames(both, 240, () => { calm(); const a = G.peek('ships[1].a'), d = ang(a, prev); prev = a; if (d > 0.005) back++; if (Math.abs(d) > 0.12) jump++; });
      G.up('KeyA'); await frames(both, 40, calm);
      t.check('4 s Dauerdrehen ohne Rücksprünge und Sprünge', back <= 2 && jump === 0, `${back} Rücksprünge, ${jump} Sprünge`); }

    // Schild: beim Gast sofort sichtbar, beim Host kurz danach; ohne Akku kein Schild
    G.down('KeyS'); await frames(both, 2, calm);
    const shQuick = G.peek('ships[1].sh'); await frames(both, 20, calm);
    const shHost = H.peek('ships[1].sh'); G.up('KeyS'); await frames(both, 3, calm);
    const shOff = !G.peek('ships[1].sh'); await frames(both, 40);
    t.check('Schild erscheint beim Gast sofort', shQuick === true);
    t.check('Host hat den Schild auch', shHost === true);
    t.check('Loslassen nimmt ihn sofort weg', shOff);
    H.peek('Object.assign(ships[1],{bat:0,lock:true})'); await frames(both, 20);
    G.down('KeyS'); await frames(both, 3);
    t.check('gesperrter Akku: kein vorhergesagter Schild', G.peek('ships[1].sh') === false);
    G.up('KeyS'); await frames(both, 10);

    // Schub: Flamme und Triebwerk sofort
    G.down('KeyW'); await frames(both, 2, calm); const thrQ = G.peek('ships[1].thr'); G.up('KeyW'); await frames(both, 3, calm);
    t.check('Schubflamme erscheint sofort', thrQ === true && G.peek('ships[1].thr') === false);
    await frames(both, 40, calm);
    // Munitionswechsel: Anzeige sofort (Training: alle Munition frei)
    H.peek('opts.free=true'); await frames(both, 40, calm);
    const am0 = G.$('#am1').textContent; G.tap('KeyQ', 2);
    const am1 = G.$('#am1').textContent; await frames(both, 60, calm);
    t.check('Munitionswechsel sofort angezeigt', am1 !== am0, `${am0.split(' ')[0]} → ${am1.split(' ')[0]}`);
    t.check('Host übernimmt dieselbe Munition (auch bei ganz kurzem Tastendruck)', G.peek('ships[1].ammo') === H.peek('ships[1].ammo') && H.peek('ships[1].ammo') !== 1, `Gast ${G.peek('ships[1].ammo')}, Host ${H.peek('ships[1].ammo')}`);
    // Schuss: Geräusch sofort und nur einmal (das Echo des Hosts wird übersprungen)
    while (G.peek('ships[1].ammo') !== 1 && G.peek('ships[1].ammo') !== 2 || G.peek('ships[1].ammo') !== H.peek('ships[1].ammo')) { G.tap('KeyQ', 2); await frames(both, 50, calm); }
    G.peek('window.__shots=[];const o=sfx.shot;sfx.shot=(...a)=>{window.__shots.push(window.__f);return o(...a)};window.__f=0');
    const fr = () => G.peek('window.__f++');
    G.down('ShiftLeft'); await frames(both, 2, () => { calm(); fr(); }); G.up('ShiftLeft');
    const early = G.peek('window.__shots.length'); await frames(both, 60, () => { calm(); fr(); });
    t.check('Schussgeräusch sofort', early === 1, `${early} in den ersten 2 Bildern`);
    t.check('Schuss nur einmal zu hören', G.peek('window.__shots.length') === 1, `${G.peek('window.__shots.length')}×`);
    t.check('Host hat den Schuss abgegeben', H.peek('bullets.some(b=>b.o===1)'));
    // Schalter im Testmenü
    t.check('Schalter im Testmenü vorhanden', !!G.$('#dbgPred'));
    t.check('keine Fehler', H.errors.length + G.errors.length === 0, (H.errors[0] || G.errors[0] || '').split('\n')[0]);
  } catch (e) { t.check('kein Fehler im Ablauf', false, e.message); console.log(H.errors[0] || G.errors[0] || ''); }
  srv.kill();
  process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
  process.exit();
})();
