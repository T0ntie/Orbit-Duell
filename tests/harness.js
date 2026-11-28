// Test-Harness für Orbit-Duell: lädt die echte Orbit-Duell.html in jsdom und lässt das Spiel ohne Bildschirm laufen.
//
// - Zeichnen: Die Canvas wird durch einen Platzhalter ersetzt, der alle Zeichenbefehle schluckt. Gerechnet wird normal.
// - Zeit: Die Uhr wird von außen gesteuert. run(n) spielt n Bilder à 1/60 s ab (die Physik rechnet intern mit 120 Hz).
// - Eingaben: echte KeyboardEvents (code = 'KeyW', 'ShiftLeft', ...), also derselbe Weg wie beim Spielen.
// - Einblick: peek('ausdruck') wertet einen Ausdruck im Inneren des Spielskripts aus, z. B. peek('wins'),
//   peek('ships[0].hp') oder peek('bullets.length'). Damit kann man auch Funktionen aufrufen: peek('eject(ships[0])').
//   Dafür wird beim Laden nur eine Zeile an das Ende des Spielskripts angehängt, der Spielcode selbst bleibt unverändert.
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const GAME = path.join(__dirname, '..', 'Orbit-Duell.html');

// kleiner Zufallsgenerator mit Startwert (für reproduzierbare Läufe)
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function load(opts = {}) {
  const html = fs.readFileSync(opts.file || GAME, 'utf8');
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  const w = dom.window;
  const ctx = new Proxy({}, {
    get: (t, k) => (String(k).startsWith('create') ? () => ({ addColorStop() {} }) : k in t ? t[k] : () => {}),
    set: (t, k, v) => ((t[k] = v), true),
  });
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  w.ResizeObserver = class { observe() {} };
  let rafs = [], T = 0;
  w.requestAnimationFrame = (f) => rafs.push(f);
  // eigene Uhr: einfache Zuweisung reicht in jsdom nicht, performance ist dort schreibgeschützt
  Object.defineProperty(w, 'performance', { value: { now: () => T }, configurable: true });
  const errors = [];

  const scripts = html.match(/<script>([\s\S]*?)<\/script>/g);
  let src = scripts[scripts.length - 1].replace(/<\/?script>/g, '');
  // Einblick-Funktion ans Ende des Spielblocks hängen (direktes eval sieht die Variablen des Blocks)
  const end = src.lastIndexOf('}');
  if (end < 0) throw new Error('Spielskript nicht erkannt');
  src = src.slice(0, end) + '\nwindow.__peek=(e)=>eval(e);\n' + src.slice(end);
  // seed: fester Startwert für Math.random, dann läuft jede Partie bei gleichen Eingaben exakt gleich ab
  if (opts.seed != null) w.Math.random = mulberry32(opts.seed);
  w.eval(src);

  const run = (frames = 1) => {
    for (let i = 0; i < frames; i++) {
      T += 1000 / 60;
      const f = rafs; rafs = [];
      try { f.forEach((fn) => fn(T)); } catch (e) { errors.push(e.stack || String(e)); }
    }
  };
  const seconds = (s) => run(Math.round(s * 60));
  const down = (code) => w.dispatchEvent(new w.KeyboardEvent('keydown', { code }));
  const up = (code) => w.dispatchEvent(new w.KeyboardEvent('keyup', { code }));
  const tap = (code, frames = 3) => { down(code); run(frames); up(code); run(frames); };
  const peek = (expr) => w.__peek(expr);
  const $ = (sel) => w.document.querySelector(sel);

  // Optionen vor dem Start setzen (wie ein Spieler im Menü)
  if (opts.free) { const f = $('#opFree'); f.checked = true; f.onchange(); }
  if (opts.diff) { const d = $('#opDiff'); d.value = opts.diff; d.onchange(); }
  if (opts.cvc) opts.cvc.forEach((v, k) => { const d = $('#opC' + k); d.value = v; d.onchange(); });
  if (opts.side != null) { const s = $('#opSide'); s.value = String(opts.side); s.onchange(); }
  if (opts.mode) {
    const btns = w.document.querySelectorAll('#ovB .btn');
    btns[{ bot: 0, duo: 1, cvc: 2 }[opts.mode]].click();
    run(30); // Anlauf: in den ersten Bildern nach dem Start rechnet die Simulation noch keine Schritte
  }

  // Munition per Q (Spieler 1) bzw. Enter (Spieler 2) durchschalten, bis die gewünschte aktiv ist
  const selectAmmo = (player, name) => {
    const key = player === 0 ? 'KeyQ' : 'Enter', el = $('#am' + player);
    for (let i = 0; i < 8 && !el.textContent.startsWith(name); i++) tap(key, 2);
    run(20); // kurze Pause nach dem Wechsel abwarten
    return el.textContent.startsWith(name);
  };
  // Spieler aus dem Weg nehmen (für Messungen ohne Störung)
  const park = (i) => peek(`(()=>{const s=ships[${i}];s.alive=false;s.respT=1e9;s.x=-9999;s.y=-9999})()`);

  return { w, run, seconds, down, up, tap, peek, $, errors, selectAmmo, park };
}

// Kleine Prüf-Hilfen: sammeln Ergebnisse, statt beim ersten Fehler abzubrechen
function suite(name) {
  const results = [];
  const check = (label, ok, detail = '') => {
    results.push({ label, ok: !!ok, detail });
    console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${label}${detail ? '  (' + detail + ')' : ''}`);
  };
  const info = (label, detail) => console.log(`  ·    ${label}  ${detail}`);
  console.log(`\n${name}`);
  return { check, info, results };
}

module.exports = { load, suite, GAME, mulberry32 };
