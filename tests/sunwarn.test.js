// Bahnvorschau warnt vor dem Sturz in die Sonne: Bahn rot, Warnton nur beim Wechsel auf Sonnenkurs
'use strict';
const { load, suite } = require('./harness');
const t = suite('Sonnenwarnung in der Bahnvorschau');
const g = load({ mode: 'bot', diff: 'rookie' });
g.park(1);
g.peek('opts.prev=true;window.__w=0;sfx.sunWarn=()=>window.__w++');
const course = (vx, vy) => g.peek(`(()=>{const s=ships[0];s.x=CX-250;s.y=CY;s.vx=${vx};s.vy=${vy};s.fuel=1})()`);

course(0, -Math.sqrt(3.6e6 / 250)); g.run(2); // stabile Kreisbahn
t.check('Kreisbahn: keine Warnung', g.peek('previewPath(ships[0]).hit') < 0 && g.peek('__w') === 0);
course(0, 0); g.run(2); // fällt direkt in die Sonne
const hit = g.peek('previewPath(ships[0]).hit');
t.check('direkter Sonnenkurs wird erkannt', hit > 0 && hit < 8, `Einschlag in ${hit.toFixed(2)} s`);
t.check('Warnton beim Wechsel auf Sonnenkurs', g.peek('__w') === 1, `${g.peek('__w')}x`);
for (let i = 0; i < 20; i++) { course(0, 0); g.run(2); }
t.check('kein Dauerton, solange der Kurs bleibt', g.peek('__w') === 1, `${g.peek('__w')}x`);
course(0, -Math.sqrt(3.6e6 / 250)); g.run(2); course(0, 0); g.run(2);
t.check('erneuter Wechsel innerhalb von 2 s: kein zweiter Ton', g.peek('__w') === 1, `${g.peek('__w')}x`);
for (let i = 0; i < 80; i++) { course(0, -Math.sqrt(3.6e6 / 250)); g.run(2); }
course(0, 0); g.run(2);
t.check('nach der Pause warnt es wieder', g.peek('__w') === 2, `${g.peek('__w')}x`);
g.peek('opts.prev=false;warnOn.length=0;warnNext.length=0'); course(0, -Math.sqrt(3.6e6 / 250)); g.run(2); course(0, 0); g.run(2);
t.check('ohne Bahnvorschau keine Warnung', g.peek('__w') === 2);
g.peek('opts.prev=true;ships[1].alive=true;ships[1].x=CX+250;ships[1].y=CY;ships[1].vx=0;ships[1].vy=0'); g.run(2);
t.check('Computer-Schiff löst keinen Ton aus', g.peek('warnOn[1]') === false);
t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
