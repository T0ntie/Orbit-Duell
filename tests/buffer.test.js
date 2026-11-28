// Anpassbarer Glättungspuffer beim Gast: klein bei stabiler Verbindung, größer bei wackeliger, Bewegung bleibt flüssig.
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const { load, suite } = require('./harness');
const t = suite('Online: anpassbarer Puffer beim Gast');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (g, text) => { const b = [...g.w.document.querySelectorAll('#ovB .btn')].find((x) => x.textContent === text); if (!b) throw new Error(`Knopf „${text}“ fehlt`); b.click(); };
async function frames(gs, n, each) { for (let i = 0; i < n; i++) { gs.forEach((g) => g.run(1)); if (each) each(i); await sleep(1000 / 60); } }
async function until(gs, cond, secs = 5) { for (let i = 0; i < secs * 60 && !cond(); i++) await frames(gs, 1); return cond(); }

// Partie mit DELAY/JITTER: liefert Puffer des Gasts und Anteil der Bilder, in denen sich Schiff 1 beim Gast bewegt
async function measure(delay, jitter, pred) {
  const PORT = 22000 + Math.floor(Math.random() * 1000);
  const env = { ...process.env, PORT: String(PORT), DELAY: String(delay), JITTER: String(jitter), NODE_PATH: path.join(__dirname, 'node_modules') };
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => (out += d));
  for (let i = 0; i < 100 && !out.includes('läuft'); i++) await sleep(50);
  const H = load({}), G = load({}), both = [H, G];
  try {
    G.peek(`opts.pred=${pred}`);
    click(H, 'Online'); H.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(H, 'Raum eröffnen');
    await until([H], () => /^[A-Z2-9]{4}$/.test((H.$('.netcode') || {}).textContent || ''));
    const code = H.$('.netcode').textContent;
    click(G, 'Online'); G.$('#netSrv').value = `ws://127.0.0.1:${PORT}`; click(G, 'Raum beitreten'); G.$('#netCode').value = code; click(G, 'Beitreten');
    await until(both, () => H.peek('state') === 'play' && G.peek('state') === 'play');
    H.peek('dbgGod[0]=dbgGod[1]=true');
    await frames(both, 240);
    let moved = 0, n = 0, px = G.peek('ships[0].x'), py = G.peek('ships[0].y');
    await frames(both, 180, () => { const x = G.peek('ships[0].x'), y = G.peek('ships[0].y'); if (Math.hypot(x - px, y - py) > 0.01) moved++; n++; px = x; py = y; });
    return { dly: G.peek('bufDelay()'), smooth: moved / n, err: H.errors[0] || G.errors[0] };
  } finally { srv.kill(); }
}

(async () => {
  try {
    const calm = await measure(40, 0, true);
    t.check('stabile Verbindung: kleinerer Puffer (< 95 ms statt 100; im echten Browser ohne Test-Ruckeln weniger)', calm.dly < 0.095, `${(calm.dly * 1000).toFixed(0)} ms`);
    t.check('stabile Verbindung: flüssig', calm.smooth >= 0.9, `${(calm.smooth * 100).toFixed(0)} % der Bilder mit Bewegung`);
    const shaky = await measure(40, 90, true), old = await measure(40, 90, false);
    t.check('wackelige Verbindung: Puffer wächst', shaky.dly > 0.1 && shaky.dly > calm.dly + 0.02, `${(shaky.dly * 1000).toFixed(0)} ms`);
    t.info('wackelig mit festem Puffer (früher)', `${(old.smooth * 100).toFixed(0)} % der Bilder mit Bewegung`);
    t.check('wackelige Verbindung: flüssig (≥ 90 %)', shaky.smooth >= 0.9, `${(shaky.smooth * 100).toFixed(0)} % der Bilder mit Bewegung`);
    t.check('keine Fehler', !calm.err && !shaky.err && !old.err, (calm.err || shaky.err || old.err || '').split('\n')[0]);
  } catch (e) { t.check('kein Fehler im Ablauf', false, e.message); }
  process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
  process.exit();
})();
