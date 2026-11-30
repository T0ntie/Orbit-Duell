// Relay-Server (server/server.js): Räume, Weiterleiten, Abbrüche. Startet den echten Server wie mit npm start.
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const WebSocket = require('ws');
const { suite } = require('./harness');
const t = suite('Online: Relay-Server');

const PORT = 18000 + Math.floor(Math.random() * 1000);
const URL = `ws://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Client mit Briefkasten: wait(typ) wartet auf die nächste Nachricht dieses Typs
function client() {
  const ws = new WebSocket(URL), box = [];
  ws.on('message', (d) => box.push(JSON.parse(d.toString())));
  const wait = async (type, ms = 2000) => {
    for (let i = 0; i < ms / 20; i++) { const k = box.findIndex((m) => m.t === type); if (k >= 0) return box.splice(k, 1)[0]; await sleep(20); }
    return null;
  };
  const open = new Promise((r) => ws.on('open', r));
  const send = (m) => ws.send(JSON.stringify(m));
  return { ws, wait, open, send, box };
}

(async () => {
  // Server als eigener Prozess; ws kommt aus tests/node_modules, falls server/node_modules fehlt
  const env = { ...process.env, PORT: String(PORT), NODE_PATH: path.join(__dirname, 'node_modules') };
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => (out += d)); srv.stderr.on('data', (d) => (out += d));
  for (let i = 0; i < 100 && !out.includes('läuft'); i++) await sleep(50);
  t.check('Server startet', out.includes('läuft'), out.trim().split('\n')[0]);
  try {
    const html = await (await fetch(`http://127.0.0.1:${PORT}/`)).text();
    t.check('liefert das Spiel aus', html.includes('<title>Orbit-Duell</title>'));

    const h = client(); await h.open; h.send({ t: 'host' });
    const room = await h.wait('room');
    t.check('Host bekommt einen Raum-Code', room && /^[A-Z2-9]{4}$/.test(room.code) && room.slot === 0, room && room.code);

    const bad = client(); await bad.open; bad.send({ t: 'join', code: 'ZZZZ' });
    t.check('falscher Code wird abgelehnt', (await bad.wait('error') || {}).why === 'Raum nicht gefunden');

    const g = client(); await g.open; g.send({ t: 'join', code: room.code.toLowerCase() });
    const j = await g.wait('joined'), peer = await h.wait('peer');
    t.check('Gast tritt bei (Code ohne Groß/Klein)', j && j.slot === 1 && peer && peer.on && peer.slot === 1);

    const full = client(); await full.open; full.send({ t: 'join', code: room.code });
    t.check('dritter Spieler: Raum ist voll', (await full.wait('error') || {}).why === 'Raum ist schon voll');

    g.send({ t: 'in', c: { thrust: true } });
    const inp = await h.wait('in');
    t.check('Eingabe des Gasts kommt beim Host an, mit Schiffsnummer', inp && inp.c.thrust && inp.slot === 1);
    h.send({ t: 'st', s: { simT: 1.5 }, e: [['sfx', 'hit', 300]] });
    const st = await g.wait('st');
    t.check('Zustand des Hosts kommt beim Gast an', st && st.s.simT === 1.5 && st.e[0][1] === 'hit');

    g.ws.close();
    const gone = await h.wait('peer');
    t.check('Gast geht: Host wird benachrichtigt', gone && gone.on === false && gone.slot === 1);
    const g2 = client(); await g2.open; g2.send({ t: 'join', code: room.code });
    t.check('Platz ist danach wieder frei', !!(await g2.wait('joined')));
    await h.wait('peer');

    h.ws.close();
    t.check('Host geht: Gast wird benachrichtigt', ((await g2.wait('bye')) || {}).why === 'Der Host hat das Spiel verlassen');
    const late = client(); await late.open; late.send({ t: 'join', code: room.code });
    t.check('Raum ist danach weg', (await late.wait('error') || {}).why === 'Raum nicht gefunden');
    [bad, full, late].forEach((c) => c.ws.close());
    // Spielversion: nur gleiche Versionen kommen zusammen
    const hv = client(); await hv.open; hv.send({ t: 'host', ver: '2026-11-30.5' }); const rv = await hv.wait('room');
    const gv = client(); await gv.open; gv.send({ t: 'join', code: rv.code, ver: '2026-11-29.1' });
    const ev = await gv.wait('error'), hverr = await hv.wait('verr');
    t.check('andere Version: Gast bekommt Hinweis', !!ev && /andere Spielversion/.test(ev.why), ev && ev.why);
    t.check('andere Version: Host wird benachrichtigt', !!hverr);
    const gs = client(); await gs.open; gs.send({ t: 'join', code: rv.code, ver: '2026-11-30.5' });
    t.check('gleiche Version: Beitritt klappt', !!(await gs.wait('joined')));
    [hv, gv, gs].forEach((c) => c.ws.close());
  } catch (e) { t.check('kein Fehler', false, e.stack); }
  srv.kill();
  process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
})();
