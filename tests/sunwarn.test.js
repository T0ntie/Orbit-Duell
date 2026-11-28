// Bahnvorschau warnt vor dem Sturz in die Sonne: Bahn rot; bleibt sie rot, pfeift es in Stößen,
// lauter und dichter je näher der Einschlag, in der letzten Sekunde durchgehend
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
t.check('bleibt der Kurs, pfeift es in Stößen', ons.length >= 4 && on.length < w.length, `${ons.length} Töne, ${Math.round(100 * on.length / w.length)} % an`);
t.check('Töne sind lang (kein Klicken)', on.length / ons.length >= 5, `${(on.length / ons.length / 60).toFixed(2)} s je Ton`);
t.check('immer lauter, gedeckelt', on[on.length - 1][1] > on[0][1] * 1.5 && on.every((x) => x[1] <= 0.1), `${on[0][1].toFixed(3)} -> ${on[on.length - 1][1].toFixed(3)}`);
hold(0.2, 0, -V);
t.check('Kurskorrektur beendet den Ton sofort', take().every((x) => x[1] === 0));

// freier Fall: Töne werden dichter und höher, die letzte Sekunde durchgehend, nach dem Einschlag Ruhe
hold(2, 0, -V); take();
course(0, 0, -330);
let alive = true, w2 = [];
for (let i = 0; i < 600 && alive; i++) { g.run(1); alive = g.peek('ships[0].alive'); }
w2 = take();
const end = w2.length, last1 = w2.slice(end - 50, end - 2), first = w2.slice(60, 160);
t.check('kurz vor dem Einschlag durchgehend', last1.length > 40 && last1.every((x) => x[1] > 0), `${last1.filter((x) => x[1] > 0).length}/${last1.length} Bilder an`);
t.check('Ton steigt zum Einschlag hin', loud(w2).length > 0 && loud(w2).slice(-1)[0][2] > loud(first)[0][2], `${loud(first)[0] && Math.round(loud(first)[0][2])} -> ${Math.round(loud(w2).slice(-1)[0][2])} Hz`);
g.seconds(0.5);
t.check('nach dem Einschlag Ruhe', take().every((x) => x[1] === 0));

g.peek('opts.prev=false'); hold(3, 0, 0);
t.check('ohne Bahnvorschau keine Warnung', loud(take()).length === 0);
g.peek('opts.prev=true'); hold(2, 0, 0); g.tap('Escape'); take(); g.run(5);
t.check('Pause schaltet den Ton ab', take().every((x) => x[1] === 0) && g.peek('state') === 'pause');
g.tap('Escape');
g.peek("sfx.whistle=(k,a)=>{if(k===1&&a>0)window.__w.push([simT,a])};__w=[];ships[0].alive=false;ships[0].respT=1e9;ships[1].alive=true;ships[1].respT=0;ships[1].x=CX+250;ships[1].y=CY;ships[1].vx=0;ships[1].vy=0"); g.seconds(2);
t.check('Computer-Schiff pfeift nicht', take().length === 0);
t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
