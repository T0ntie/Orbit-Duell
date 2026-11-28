// Online-Partie von Ende zu Ende: echter Server, zwei Spiele (Host und Gast) im selben Test, verbunden über Websocket
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const { load, suite } = require('./harness');
const t = suite('Online: Host und Gast über den Server');
const PORT = 19000 + Math.floor(Math.random() * 1000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const btn = (g, text) => [...g.w.document.querySelectorAll('#ovB .btn')].find((b) => b.textContent === text);
const click = (g, text) => { const b = btn(g, text); if (!b) throw new Error(`Knopf „${text}“ fehlt (${g.$('#ovT').textContent})`); b.click(); };
// beide Spiele weiterlaufen lassen und dem Netz Zeit geben
async function play(gs, secs, each) { for (let i = 0; i < secs * 20; i++) { gs.forEach((g) => g.run(3)); if (each) each(); await sleep(15); } }
async function until(gs, cond, secs = 3) { for (let i = 0; i < secs * 20 && !cond(); i++) await play(gs, 0.05); return cond(); }

(async () => {
  const env = { ...process.env, PORT: String(PORT), NODE_PATH: path.join(__dirname, 'node_modules') };
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => (out += d)); srv.stderr.on('data', (d) => (out += d));
  for (let i = 0; i < 100 && !out.includes('läuft'); i++) await sleep(50);
  const H = load({}), G = load({}), both = [H, G];
  try {
    // ohne Server: verständliche Meldung
    click(G, 'Online'); G.$('#netSrv').value = 'ws://127.0.0.1:1'; click(G, 'Raum beitreten'); G.$('#netCode').value = 'ABCD'; click(G, 'Beitreten');
    t.check('Server nicht erreichbar: Meldung', await until([G], () => G.$('#ovT').textContent === 'Keine Verbindung'), G.$('#ovT').textContent);
    click(G, 'Zurück');

    click(H, 'Online'); H.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(H, 'Raum eröffnen');
    t.check('Host: Raum mit Code', await until([H], () => /^[A-Z2-9]{4}$/.test((H.$('.netcode') || {}).textContent || '')));
    const code = H.$('.netcode').textContent;

    G.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(G, 'Raum beitreten'); G.$('#netCode').value = 'XXXX'; click(G, 'Beitreten');
    t.check('falscher Code: Meldung', await until([G], () => G.$('#ovP').textContent === 'Raum nicht gefunden'));
    click(G, 'Nochmal'); G.$('#netCode').value = code.toLowerCase(); click(G, 'Beitreten');
    t.check('Spiel startet bei beiden', await until(both, () => H.peek('state') === 'play' && G.peek('state') === 'play' && H.$('#ov').hidden && G.$('#ov').hidden),
      `Host ${H.peek('state')}, Gast ${G.peek('state')} / ${G.$('#ovT').textContent}`);
    t.check('Rollen und Namen', H.peek('net.role') === 'host' && G.peek('net.role') === 'guest' && G.$('#nm1').textContent === 'Spieler 2 (du)' && H.$('#nm0').textContent === 'Spieler 1 (du)');

    await play(both, 2);
    const dist = () => Math.hypot(H.peek('ships[0].x') - G.peek('ships[0].x'), H.peek('ships[0].y') - G.peek('ships[0].y'));
    t.check('Gast sieht das Spiel des Hosts', dist() < 60, `Abstand Schiff 1: ${dist().toFixed(1)} px`);
    t.check('Gast rechnet nicht selbst (Uhr kommt vom Host)', Math.abs(H.peek('simT') - G.peek('simT')) < 0.5);

    // Gast gibt Schub mit W: beim Host verbraucht Schiff 2 Treibstoff
    const f0 = H.peek('ships[1].fuel');
    G.down('KeyW'); await play(both, 1); G.up('KeyW'); await play(both, 0.3);
    t.check('Eingabe des Gasts steuert Schiff 2 beim Host', H.peek('ships[1].fuel') < f0 - 0.05, `Tank ${f0.toFixed(2)} -> ${H.peek('ships[1].fuel').toFixed(2)}`);
    // Glättung: Schiff 1 bewegt sich beim Gast in (fast) jedem Bild, nicht nur bei jedem neuen Zustand
    { let moved = 0, n = 0, px = G.peek('ships[0].x'), py = G.peek('ships[0].y');
      for (let i = 0; i < 40; i++) { H.run(1); G.run(1); const x = G.peek('ships[0].x'), y = G.peek('ships[0].y');
        if (Math.hypot(x - px, y - py) > 0.01) moved++; n++; px = x; py = y; if (i % 4 === 3) await sleep(10); }
      const lag = Math.hypot(H.peek('ships[0].x') - G.peek('ships[0].x'), H.peek('ships[0].y') - G.peek('ships[0].y'));
      t.check('Gast: flüssige Bewegung (Interpolation)', moved >= n * 0.85, `${moved}/${n} Bilder mit Bewegung`);
      t.check('Gast: Verzögerung klein', lag < 40, `Abstand zum Host ${lag.toFixed(1)} px`); }
    // Host schießt: Gast bekommt Geschosse und Effekte
    H.peek('window.__n=0'); G.peek('window.__n=0;const p0=playFx;playFx=l=>{window.__n+=l.length;p0(l)}');
    H.down('ShiftLeft'); await play(both, 1); H.up('ShiftLeft');
    t.check('Gast sieht Schüsse und bekommt Effekte', G.peek('bullets.length') > 0 && G.peek('__n') > 0, `${G.peek('bullets.length')} Geschosse, ${G.peek('__n')} Ereignisse`);

    // Esc pausiert online nicht
    H.tap('Escape'); await play(both, 0.5);
    t.check('Esc online: Spiel läuft weiter', H.peek('state') === 'play' && !H.$('#ov').hidden);
    H.tap('Escape');

    // Matchende beim Gast, Revanche durch den Host
    H.peek('wins[0]=4;destroy(ships[1],false,0)');
    t.check('Gast sieht das Matchende', await until(both, () => G.peek('state') === 'matchEnd' && !G.$('#ov').hidden, 6), G.$('#ovT').textContent);
    click(H, 'Revanche');
    t.check('Revanche des Hosts startet auch beim Gast', await until(both, () => G.peek('state') === 'play' && G.$('#ov').hidden && G.peek('wins.join()') === '0,0'));

    // Größe der Zustandsnachricht
    H.peek('opts.free=true'); H.down('ShiftLeft'); await play(both, 3); H.up('ShiftLeft');
    const size = H.peek("JSON.stringify({t:'st',s:serializeState(),e:[]},(k,v)=>k==='tr'?undefined:typeof v==='number'?Math.round(v*100)/100:v).length");
    t.info('Zustandsnachricht', `${size} Zeichen bei ${H.peek('bullets.length')} Geschossen`);

    // Gast verlässt das Spiel: Host bekommt Bescheid
    G.tap('Escape'); click(G, 'Spiel verlassen');
    t.check('Gast geht: Host wartet', await until(both, () => H.$('#ovT').textContent === 'Mitspieler ist weg' && H.peek('state') === 'pause'));
    t.check('Gast ist wieder lokal im Hauptmenü', G.peek('net.role') === null && G.peek('state') === 'menu' && G.peek('opts.mode') !== 'online');
    // erneut beitreten, dann verlässt der Host
    t.check('Gast weg: Code und Link stehen im Dialog', (H.$('.netcode') || {}).textContent === code && ((H.$('#netLink') || {}).value || '').endsWith('#' + code));
    click(G, 'Online'); click(G, 'Raum beitreten'); G.$('#netCode').value = code; click(G, 'Beitreten');
    t.check('erneut beigetreten', await until(both, () => G.peek('state') === 'play' && H.peek('state') === 'play'));
    H.tap('Escape'); click(H, 'Spiel verlassen');
    t.check('Host geht: Gast bekommt Bescheid', await until([G], () => G.$('#ovT').textContent === 'Spiel beendet'), G.$('#ovT').textContent);
    click(G, 'Hauptmenü');
    t.check('danach lokal wie vorher', H.peek('net.role') === null && G.peek('net.role') === null && H.peek('state') === 'menu');
    // Einladungslink: Host bekommt Link mit Code, Gast öffnet ihn und tritt mit einem Klick bei
    click(H, 'Online'); click(H, 'Raum eröffnen');
    t.check('Host: neuer Raum', await until([H], () => /^[A-Z2-9]{4}$/.test((H.$('.netcode') || {}).textContent || '')));
    const code2 = H.$('.netcode').textContent, link = (H.$('#netLink') || {}).value;
    t.check('Einladungslink mit Code', link === `http://127.0.0.1:${PORT}/#${code2}`, link);
    t.check('Knopf zum Kopieren/Teilen', !!btn(H, 'Link kopieren') || !!btn(H, 'Link teilen'));
    G.peek(`opts.server='ws://127.0.0.1:${PORT}';net.url='';inviteCode=()=>'${code2.toLowerCase()}';checkInvite()`);
    t.check('Gast: Einladung mit Code', G.$('#ovT').textContent === `Einladung zu Raum ${code2}` && !!btn(G, 'Beitreten'), G.$('#ovT').textContent);
    click(G, 'Beitreten');
    t.check('Einladung: Spiel startet bei beiden', await until(both, () => G.peek('state') === 'play' && H.peek('state') === 'play' && G.peek('net.code') === code2));
    H.tap('Escape'); click(H, 'Spiel verlassen');
    await until([G], () => G.$('#ovT').textContent === 'Spiel beendet'); click(G, 'Hauptmenü');
    t.check('keine Fehler', H.errors.length + G.errors.length === 0, (H.errors[0] || G.errors[0] || '').split('\n')[0]);
  } catch (e) { t.check('kein Fehler im Ablauf', false, e.message); console.log(H.errors[0] || G.errors[0] || ''); }
  srv.kill();
  process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
  process.exit();
})();
