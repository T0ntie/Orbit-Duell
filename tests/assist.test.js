// Assistenz-Modus: dauerhaft Schild-, Ziel- und Crash-Assistent für gewählte Spieler, Crash-Assistent wird nachgefüllt.
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const { load, suite } = require('./harness');
const t = suite('Assistenz-Modus');
const check = (g, id, on) => { const el = g.$('#' + id); el.checked = on; el.onchange(); };
const startMode = (g, i) => { g.w.document.querySelectorAll('#ovB .btn')[i].click(); g.run(30); };

{ const g = load({}); check(g, 'opAs0', true); startMode(g, 1); // 2 Spieler
  g.peek('fr=null;frT=1e9;caps=[]'); // ohne Frachter, damit nichts Zufälliges dazwischenkommt
  g.seconds(0.5);
  t.check('Spieler 1 mit Assistenz: alle drei Assistenten', g.peek('(s=>s.assist&&s.aShield>0&&s.aAim>0&&s.aCrash)(ships[0])'));
  t.check('Spieler 2 ohne', g.peek('(s=>!s.assist&&!s.aShield&&!s.aCrash)(ships[1])'));
  t.check('Anzeige „Assistenz“ neben dem Namen', g.$('#bf0').textContent === 'Assistenz' && g.$('#bf1').textContent === '', g.$('#bf0').textContent);
  g.seconds(40);
  t.check('läuft nicht ab', g.peek('ships[0].aShield>15&&ships[0].aAim>25'));
  g.park(1); g.peek('fr=null;frT=99;Object.assign(ships[0],{x:750,y:400,vx:-160,vy:20,spawnT:0})'); g.seconds(1.5);
  t.check('Crash-Assistent rettet', g.peek('ships[0].alive') && !g.peek('ships[0].aCrash'));
  g.seconds(10.5);
  t.check('nach 10 s wieder bereit', g.peek('ships[0].aCrash'));
  const lab = g.peek(`(()=>{const s=ships[0];collect(s,{kind:'aAim',x:s.x,y:s.y});return s.lab.text})()`);
  t.check('violette Kapsel: „Assistenz schon aktiv“', lab === 'Assistenz schon aktiv', lab);
  g.peek('damage(ships[0],500,1)'); g.seconds(3.5);
  t.check('nach dem Abschuss sofort wieder alle Assistenten', g.peek('(s=>s.alive&&s.assist&&s.aCrash&&s.aShield>0)(ships[0])'));
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}
{ const g = load({}); check(g, 'opAs1', true); startMode(g, 0); // gegen Computer, Mensch = Spieler 1
  g.seconds(0.5);
  t.check('gegen Computer: Computer bekommt keine Assistenz', !g.peek('ships[1].assist') && !g.peek('ships[0].assist'));
  check(g, 'opAs0', true); g.seconds(0.2);
  t.check('gegen Computer: Mensch mit Assistenz', g.peek('ships[0].assist'));
}

(async () => {
  const PORT = 23000 + Math.floor(Math.random() * 1000), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const env = { ...process.env, PORT: String(PORT), NODE_PATH: path.join(__dirname, 'node_modules') };
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => (out += d));
  for (let i = 0; i < 100 && !out.includes('läuft'); i++) await sleep(50);
  const H = load({}), G = load({}), both = [H, G];
  const click = (g, text) => { const b = [...g.w.document.querySelectorAll('#ovB .btn')].find((x) => x.textContent === text); b.click(); };
  const play = async (n) => { for (let i = 0; i < n; i++) { both.forEach((g) => g.run(1)); await sleep(16); } };
  try {
    check(G, 'opAsMe', true);
    click(H, 'Online'); H.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(H, 'Raum eröffnen');
    for (let i = 0; i < 200 && !/^[A-Z2-9]{4}$/.test((H.$('.netcode') || {}).textContent || ''); i++) await play(1);
    const code = H.$('.netcode').textContent;
    click(G, 'Online'); G.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(G, 'Raum beitreten'); G.$('#netCode').value = code; click(G, 'Beitreten');
    for (let i = 0; i < 300 && !(H.peek("state==='play'") && G.peek("state==='play'")); i++) await play(1);
    await play(40);
    t.check('online: Gast mit Assistenz, Host rechnet sie', H.peek('ships[1].assist') && !H.peek('ships[0].assist'));
    t.check('online: Gast sieht „Assistenz“ bei sich', G.$('#bf1').textContent === 'Assistenz', G.$('#bf1').textContent);
    G.tap('Escape'); await play(5);
    t.check('online Esc-Menü zeigt „Mit Assistenz fliegen“ statt der lokalen Häkchen', G.$('#ov').classList.contains('online') && !G.$('#ov').hidden);
    G.tap('Escape'); await play(5);
    check(G, 'opAsMe', false); await play(40);
    t.check('online: Abschalten wirkt beim Host', !H.peek('ships[1].assist'));
    check(G, 'opAsMe', true); await play(10);
    t.check('online: keine Fehler', H.errors.length + G.errors.length === 0, (H.errors[0] || G.errors[0] || '').split('\n')[0]);
  } catch (e) { t.check('online-Ablauf', false, e.message); }
  srv.kill();
  process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
  process.exit();
})();
