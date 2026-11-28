// Bahnvorschau warnt vor dem Sturz in die Sonne: Bahn rot; bleibt sie rot, piept es wie eine Einparkhilfe:
// gleich lange Pieptöne in fester Tonhöhe, Pausen immer kürzer, in den letzten 0,3 s Dauerton
'use strict';
const { load, suite } = require('./harness');
const t = suite('Sonnenwarnung in der Bahnvorschau');
const g = load({ mode: 'bot', diff: 'rookie' });
g.park(1);
// jeder Aufruf = ein Bild: [Zeit, Lautstärke, Tonhöhe] für Schiff 1
g.peek('opts.prev=true;window.__w=[];sfx.whistle=(k,a,f)=>{if(k===0)window.__w.push([simT,a,f])}');
const V = Math.sqrt(3.6e6 / 250);
const course = (vx, vy, x = -250) => g.peek(`(()=>{const s=ships[0];s.x=CX+(${x});s.y=CY;s.vx=${vx};s.vy=${vy};s.fuel=1;s.hp=100})()`);
const take = () => { const w = JSON.parse(g.peek('JSON.stringify(__w)')); g.peek('__w=[]'); return w; };
const hold = (secs, vx, vy) => { for (let i = 0; i < secs * 30; i++) { course(vx, vy); g.run(2); } };
const loud = (w) => w.filter((x) => x[1] > 0);
const onsets = (w) => w.filter((x, i) => x[1] > 0 && (i === 0 || w[i - 1][1] === 0));

hold(1, 0, -V);
t.check('Kreisbahn: kein Ton', g.peek('previewPath(ships[0]).hit') < 0 && loud(take()).length === 0);
hold(0.6, 0, 0); hold(0.6, 0, -V); hold(0.9, 0, 0);
t.check('nur kurz auf Sonnenkurs: rot, aber still', loud(take()).length === 0);
hold(3, 0, 0);
let w = take();
const on = loud(w), ons = onsets(w);
t.check('bleibt der Kurs, piept es', ons.length >= 5 && on.length < w.length, `${ons.length} Pieptöne in 3 s`);
t.check('Pieptöne ca. 0,1 s lang (kein Klicken, kein Dauerton)', on.length / ons.length >= 5 && on.length / ons.length <= 8, `${(on.length / ons.length / 60).toFixed(2)} s je Ton`);
t.check('feste Tonhöhe (kein Gleiten)', new Set(on.map((x) => x[2])).size === 1, `${on[0][2]} Hz`);
t.check('immer lauter, gedeckelt', on[on.length - 1][1] > on[0][1] * 1.5 && on.every((x) => x[1] <= 0.1), `${on[0][1].toFixed(3)} -> ${on[on.length - 1][1].toFixed(3)}`);
hold(0.2, 0, -V);
t.check('Kurskorrektur beendet den Ton sofort', take().every((x) => x[1] === 0));

// freier Fall: Töne werden dichter und höher, die letzte Sekunde durchgehend, nach dem Einschlag Ruhe
hold(2, 0, -V); take();
course(0, 0, -330);
let alive = true, w2 = [];
for (let i = 0; i < 600 && alive; i++) { g.run(1); alive = g.peek('ships[0].alive'); }
w2 = take();
const end = w2.length, last = w2.slice(end - 15, end - 2), ofs = onsets(w2), gaps = ofs.slice(1).map((x, i) => x[0] - ofs[i][0]);
t.check('Pausen werden zum Einschlag hin kürzer', gaps.length >= 4 && gaps[gaps.length - 1] < gaps[0] * 0.6, gaps.map((x) => x.toFixed(2)).join(' '));
t.check('kurz vor dem Einschlag Dauerton', last.every((x) => x[1] > 0), `${last.filter((x) => x[1] > 0).length}/${last.length} Bilder an`);
t.check('auch dann feste Tonhöhe', new Set(loud(w2).map((x) => x[2])).size === 1);
g.seconds(0.5);
t.check('nach dem Einschlag Ruhe', take().every((x) => x[1] === 0));

// knapp an der Sonne vorbei, aber innerhalb des Verglühradius: muss rot sein
{ let worst = 0, n = 0;
  for (let vy = 60; vy <= 140; vy += 0.25) {
    const r = g.peek(`(()=>{let x=CX-250,y=CY,vx=0,vy=-(${vy}),m=1e9;for(let k=0;k<2000;k++){const q=grav(x,y);vx+=q[0]/400;vy+=q[1]/400;x+=vx/400;y+=vy/400;m=Math.min(m,Math.hypot(x-CX,y-CY))}return m})()`);
    if (r > 30 && r < 38) { n++; course(0, -vy); g.run(1); if (g.peek('previewPath(ships[0]).hit') < 0) worst++; }
  }
  t.check('Bahn knapp am Sonnenrand vorbei (tödlich) wird rot', n >= 2 && worst === 0, `${n} knappe Bahnen geprüft, ${worst} ohne Warnung`);
  take(); }
g.peek('opts.prev=false'); hold(3, 0, 0);
t.check('ohne Bahnvorschau keine Warnung', loud(take()).length === 0);
g.peek('opts.prev=true'); hold(2, 0, 0); g.tap('Escape'); take(); g.run(5);
t.check('Pause schaltet den Ton ab', take().every((x) => x[1] === 0) && g.peek('state') === 'pause');
g.tap('Escape');
g.peek("sfx.whistle=(k,a)=>{if(k===1&&a>0)window.__w.push([simT,a])};__w=[];ships[0].alive=false;ships[0].respT=1e9;ships[1].alive=true;ships[1].respT=0;ships[1].x=CX+250;ships[1].y=CY;ships[1].vx=0;ships[1].vy=0"); g.seconds(2);
t.check('Computer-Schiff pfeift nicht', take().length === 0);
t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
