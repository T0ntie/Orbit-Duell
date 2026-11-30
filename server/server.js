// Orbit-Duell Relay-Server: Räume mit kurzem Code für Online-Partien.
// Der Host rechnet das Spiel, der Server reicht nur Nachrichten weiter:
//   Gast -> Host:   Eingaben (der Server ergänzt die Schiffsnummer des Gasts als slot)
//   Host -> Gäste:  Spielzustand und Ereignisse (unverändert durchgereicht)
// Außerdem liefert er das Spiel selbst aus (http://…/ -> Orbit-Duell.html), damit alle dieselbe Fassung spielen.
//
// Nachrichten (JSON):
//   {t:'host'}            -> {t:'room',code,slot:0}            Raum eröffnen
//   {t:'join',code}       -> {t:'joined',code,slot}            Raum beitreten; Host bekommt {t:'peer',slot,on:true}
//                         -> {t:'error',why}                   Raum unbekannt, voll oder andere Spielversion
//   host/join tragen ver (Spielversion); weicht sie ab, bekommt der Host {t:'verr'} und der Gast eine Fehlermeldung
//   Gast verlässt Raum    -> Host bekommt {t:'peer',slot,on:false}
//   Host verlässt Raum    -> Gäste bekommen {t:'bye',why}, der Raum ist danach weg
//
// Start: npm start (Port aus PORT, sonst 8080). Test mit Verzögerung: DELAY=40 npm start (40 ms je Richtung und Abschnitt), wackelig: DELAY=40 JITTER=60 npm start
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const GAME = process.env.GAME_FILE || path.join(__dirname, '..', 'Orbit-Duell.html');
const PLAYERS = 2;                                  // Host + 1 Gast
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';  // ohne leicht verwechselbare Zeichen (I, O, 0, 1)

function createServer({ port = 8080, log = console.log, delay = 0, jitter = 0 } = {}) {
  const rooms = new Map(); // code -> { host, guests: [ws|null] }

  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (url === '/' || url === '/Orbit-Duell.html') {
      fs.readFile(GAME, (err, data) => {
        if (err) { res.writeHead(500); res.end('Spiel-Datei nicht gefunden'); return; }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
        res.end(data);
      });
    } else if (url === '/health') {
      res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end(`ok ${rooms.size} Räume`);
    } else { res.writeHead(404); res.end('nicht gefunden'); }
  });

  const wss = new WebSocketServer({ server, maxPayload: 512 * 1024 });
  // DELAY (ms): jede Nachricht künstlich zurückhalten, um lokal eine weite Verbindung nachzustellen (Host->Server->Gast und zurück)
  const now = (ws, m) => { if (ws && ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
  // JITTER (ms): zusätzlich eine zufällige Verzögerung bis zu diesem Wert (wackelige Verbindung); Reihenfolge bleibt erhalten
  const send = delay > 0 || jitter > 0 ? (ws, m) => {
    if (!ws) return; const t = Date.now(), at = Math.max(t + delay + Math.random() * jitter, ws.nextAt || 0); ws.nextAt = at;
    setTimeout(() => now(ws, m), at - t);
  } : now;
  const newCode = () => { let c; do { c = Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join(''); } while (rooms.has(c)); return c; };

  wss.on('connection', (ws) => {
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('message', (data, isBinary) => {
      if (isBinary) return;
      const raw = data.toString();
      // Host -> Gäste: ohne Auspacken durchreichen (häufigste und größte Nachricht)
      if (ws.role === 'host') {
        const r = rooms.get(ws.code);
        if (r && !raw.startsWith('{"t":"host"')) { for (const g of r.guests) send(g, raw); return; }
      }
      let m; try { m = JSON.parse(raw); } catch (e) { return; }
      if (m.t === 'host' && !ws.role) {
        const code = newCode();
        rooms.set(code, { host: ws, guests: Array(PLAYERS - 1).fill(null), ver: m.ver });
        ws.role = 'host'; ws.code = code; ws.slot = 0;
        send(ws, { t: 'room', code, slot: 0 });
        log(`Raum ${code} eröffnet (${rooms.size} Räume)`);
      } else if (m.t === 'join' && !ws.role) {
        const code = String(m.code || '').trim().toUpperCase(), r = rooms.get(code);
        if (!r) { send(ws, { t: 'error', why: 'Raum nicht gefunden' }); return; }
        if (r.ver !== m.ver) {
          send(ws, { t: 'error', why: 'Du hast eine andere Spielversion als der Host. Bitte ladet beide die Seite neu (Strg/Cmd + Umschalt + R) und versucht es noch einmal.' });
          send(r.host, { t: 'verr' }); log(`Raum ${code}: Beitritt mit anderer Version abgelehnt (${m.ver} statt ${r.ver})`); return;
        }
        const i = r.guests.indexOf(null);
        if (i < 0) { send(ws, { t: 'error', why: 'Raum ist schon voll' }); return; }
        r.guests[i] = ws; ws.role = 'guest'; ws.code = code; ws.slot = i + 1;
        send(ws, { t: 'joined', code, slot: ws.slot });
        send(r.host, { t: 'peer', slot: ws.slot, on: true });
        log(`Raum ${code}: Gast ${ws.slot} beigetreten`);
      } else if (ws.role === 'guest') {
        const r = rooms.get(ws.code);
        if (r) { m.slot = ws.slot; send(r.host, m); }
      }
    });
    ws.on('close', () => {
      const r = rooms.get(ws.code);
      if (!r) return;
      if (ws.role === 'host') {
        for (const g of r.guests) { send(g, { t: 'bye', why: 'Der Host hat das Spiel verlassen' }); if (g) g.close(); }
        rooms.delete(ws.code);
        log(`Raum ${ws.code} geschlossen (${rooms.size} Räume)`);
      } else if (ws.role === 'guest' && r.guests[ws.slot - 1] === ws) {
        r.guests[ws.slot - 1] = null;
        send(r.host, { t: 'peer', slot: ws.slot, on: false });
        log(`Raum ${ws.code}: Gast ${ws.slot} gegangen`);
      }
    });
  });

  // tote Verbindungen (z. B. WLAN weg) erkennen: alle 10 s anpingen, wer nicht antwortet, fliegt raus
  const beat = setInterval(() => {
    for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
  }, 10000);

  server.listen(port, () => log(`Orbit-Duell-Server läuft: http://localhost:${server.address().port}/`));
  const close = () => new Promise((res) => { clearInterval(beat); for (const c of wss.clients) c.terminate(); wss.close(); server.close(res); });
  return { server, wss, rooms, close };
}

if (require.main === module) createServer({ port: Number(process.env.PORT) || 8080, delay: Number(process.env.DELAY) || 0, jitter: Number(process.env.JITTER) || 0 });
module.exports = { createServer };
