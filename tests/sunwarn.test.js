// Bahnvorschau warnt vor dem Sturz in die Sonne: Bahn rot; bleibt sie rot, piept es immer lauter und schneller
'use strict';
const { load, suite } = require('./harness');
const t = suite('Sonnenwarnung in der Bahnvorschau');
const g = load({ mode: 'bot', diff: 'rookie' });
g.park(1);
g.peek('opts.prev=true;window.__b=[];sfx.sunWarn=(x,a,k)=>window.__b.push([simT,a,k])');
const V = Math.sqrt(3.6e6 / 250);
const course = (vx, vy, x = -250) => g.peek(`(()=>{const s=ships[0];s.x=CX+(${x});s.y=CY;s.vx=${vx};s.vy=${vy};s.fuel=1;s.hp=100})()`);
const beeps = () => JSON.parse(g.peek('JSON.stringify(__b)'));
const hold = (secs, vx, vy) => { for (let i = 0; i < secs * 30; i++) { course(vx, vy); g.run(2); } };

hold(1, 0, -V);
t.check('Kreisbahn: rot nein, Ton nein', g.peek('previewPath(ships[0]).hit') < 0 && beeps().length === 0);
hold(0.6, 0, 0);
t.check('kurz auf Sonnenkurs: nur rot, noch kein Ton', g.peek('previewPath(ships[0]).hit') > 0 && beeps().length === 0);
hold(0.6, 0, -V);
hold(0.9, 0, 0);
t.check('erneut kurz: Wartezeit beginnt von vorn, kein Ton', beeps().length === 0);
hold(3, 0, 0);
const b = beeps();
t.check('bleibt der Kurs, piept es', b.length >= 5, `${b.length} Pieptöne in 3 s`);
t.check('immer lauter', b[b.length - 1][1] > b[0][1] * 2, `${b[0][1].toFixed(3)} -> ${b[b.length - 1][1].toFixed(3)}`);
t.check('Lautstärke gedeckelt (weit unter Explosionen)', b.every((x) => x[1] <= 0.1));
const n = b.length;
hold(2, 0, -V);
t.check('Kurskorrektur beendet den Ton sofort', beeps().length === n);

// freier Fall: je näher der Einschlag, desto schneller
g.peek('__b=[]'); course(0, 0, -330); g.seconds(6);
const f = beeps(), gaps = f.slice(1).map((x, i) => x[0] - f[i][0]);
t.check('freier Fall: Pieptöne werden schneller', gaps.length >= 4 && gaps[gaps.length - 1] < gaps[0], gaps.map((x) => x.toFixed(2)).join(' '));
const t0 = g.peek('simT'), last = f[f.length - 1][0];
t.check('Einschlag beendet den Ton (danach Ruhe, auch nach der Rückkehr)', t0 - last > 2, `letzter Ton ${(t0 - last).toFixed(1)} s vor Ende`);

g.peek('__b=[];opts.prev=false'); hold(3, 0, 0);
t.check('ohne Bahnvorschau keine Warnung', beeps().length === 0);
g.peek('opts.prev=true;ships[0].alive=false;ships[0].respT=1e9;ships[1].alive=true;ships[1].respT=0;ships[1].x=CX+250;ships[1].y=CY;ships[1].vx=0;ships[1].vy=0'); g.seconds(2);
t.check('Computer-Schiff löst keinen Ton aus', beeps().length === 0);
t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
