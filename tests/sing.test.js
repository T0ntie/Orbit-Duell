// Singularität: Kapsel, Absetzen, Wachsen, Fangzone (Festhalten), Verschlingen, Kollaps mit Ausspucken, Laser-Eigentreffer.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Singularität');
const g = load({ mode: 'duo', seed: 3 });
g.peek('fr=null;frT=1e9;caps=[]');
const P = (e) => g.peek(e);
const place = (i, x, y, a = 0) => P(`Object.assign(ships[${i}],{alive:true,pod:false,x:${x},y:${y},vx:0,vy:0,a:${a},w:0,sh:false,spawnT:0})`);
const sing = (x, y, tt) => P(`(wells=[SUN_WELL],wells.push({id:++eid,x:${x},y:${y},gm:0,rng:SING.rng,cap:SING.cap0,kind:'sing',o:1,t:${tt},k:0,eat:0,rear:0,food:[]}),wells[1])`);

// Kapseln: 1 pro Kapsel, Vorrat 2
place(0, 300, 200); g.peek('ships[0].inv.sing=0');
for (let n = 0; n < 3; n++) { P('caps.push({id:++eid,x:ships[0].x,y:ships[0].y,vx:ships[0].vx,vy:ships[0].vy,kind:"sing",life:20,rot:0,vr:0})'); g.run(2); }
t.check('Kapsel bringt zwei, höchstens vier', P('ships[0].inv.sing') === 4, P('ships[0].inv.sing'));
t.check('Apex-Kapsel, regelmäßig (Gewicht 5–10)', P('CAPS.sing.w') >= 5 && P('CAPS.sing.w') <= 10);

// Absetzen: hinter dem Schiff, steht still
place(0, 300, 200, 0); place(1, 1000, 650);
t.check('Waffe wählbar', g.selectAmmo(0, 'Singularität'));
place(0, 300, 200, 0); P('wells=[SUN_WELL]');
g.down('ShiftLeft'); g.run(2); g.up('ShiftLeft'); g.run(2);
t.check('Feuer setzt eine Singularität ab', P('wells.length') === 2 && P('wells[1].kind') === 'sing');
t.check('hinter dem Schiff', P('wells[1].x') < 300 && P('wells[1].x') > 260, P('wells[1].x'));
t.check('eine verbraucht', P('ships[0].inv.sing') === 3);
const x0 = P('wells[1].x');
g.seconds(5);
t.check('steht still', P('wells[1].x') === x0);
t.check('wächst (nach 5 s etwa halb)', Math.abs(P('wells[1].k') - 0.5) < 0.05 && P('wells[1].cap') > 20 && P('wells[1].cap') < 30, P('wells[1].k'));

// Fangzone: hält fest, Schiff stirbt nicht im Kern (Haltezeit für diese Prüfungen verlängert)
P('SING.hold=100');
sing(950, 200, 10); g.run(1); place(0, 930, 210); place(1, 300, 650);
g.seconds(3);
t.check('Gefangener wird zur Mitte gezogen und gehalten', P('Math.hypot(ships[0].x-950,ships[0].y-200)') < 8 && P('ships[0].alive'), P('Math.hypot(ships[0].x-950,ships[0].y-200)'));
t.check('Gefangener ist markiert, Leger hat nachgeholfen', P('!!ships[0].caught') && P('ships[0].lastBy') === 1);
P('caps.push({id:++eid,x:ships[0].x+1,y:ships[0].y,vx:0,vy:0,kind:"repair",life:20,rot:0,vr:0})'); P('ships[0].hp=50'); g.run(2);
t.check('Gefangene sammeln nichts ein', P('ships[0].hp') === 50);
// voller Schub nach außen bei ausgewachsener Singularität: kein Entkommen
place(0, 930, 200, Math.PI); g.down('KeyW'); g.seconds(2);
t.check('ausgewachsen: voller Schub reicht nicht', P('Math.hypot(ships[0].x-950,ships[0].y-200)') < P('wells[1].cap'));
g.up('KeyW');
// Geschosse werden verschlungen
sing(950, 200, 10); g.run(1); place(0, 300, 650);
P('bullets.push({id:++eid,x:950,y:120,vx:0,vy:20,o:0,t:AMMO[1],m:AMMO[1].m,age:1,life:6,tr:[]})');
g.seconds(2);
t.check('Geschoss wird verschlungen', P('bullets.filter(b=>b.t===AMMO[1]).length') === 0 && P('wells[1].eat') >= 1, P('wells[1].eat'));

// Kollaps mit Druckwelle
P('SING.hold=3');
sing(950, 200, 10); g.run(1); place(0, 940, 205); g.seconds(2);
t.check('aufbäumen vor dem Kollaps', g.peek('(wells[1].t=SING.grow+SING.hold+.1,true)') && (g.run(2), P('wells[1].rear') === 1));
g.seconds(1.2);
t.check('kollabiert und verschwindet', P('wells.length') === 1);
t.check('Druckwelle schleudert den Gefangenen weg', P('Math.hypot(ships[0].vx,ships[0].vy)') > 100, P('Math.hypot(ships[0].vx,ships[0].vy)'));

// Ausspucken: Verschlungenes kommt beim Kollaps strahlenförmig wieder heraus
P('SING.hold=100;bullets=[];missiles=[];caps=[]'); sing(950, 200, 10); g.run(1); place(0, 300, 650); place(1, 300, 150);
P('for(let i=0;i<5;i++)bullets.push({id:++eid,x:950,y:150-i*3,vx:0,vy:10,o:0,t:AMMO[1],m:AMMO[1].m,age:1,life:6,tr:[]});caps.push({id:++eid,x:950,y:160,vx:0,vy:0,kind:"repair",life:20,rot:0,vr:0})');
g.seconds(2);
t.check('verschlungen und gemerkt', P('wells[1].food.length') === 6 && P('bullets.length') === 0 && P('caps.length') === 0, P('wells[1].food.length'));
P('singCollapse(wells.splice(1,1)[0])');
t.check('beim Kollaps wieder ausgespuckt', P('bullets.filter(b=>b.t===AMMO[1]&&b.o===0).length') === 5 && P('caps.filter(k=>k.kind==="repair").length') === 1);
t.check('fliegen nach außen', P('bullets.every(b=>(b.x-950)*b.vx+(b.y-200)*b.vy>0)'));
t.check('Obergrenze für Gemerktes', P('(()=>{const w={food:[]};for(let i=0;i<100;i++)singFeed(w,{k:"b",t:1,o:0});return w.food.length===SING.foodMax})()'));
P('SING.hold=3;bullets=[];caps=[]');

// Laser: der Strahl trifft den Schützen nicht beim Austritt, nach einem Haken um eine Singularität aber schon
const lzShot = (wy) => P(`(()=>{wells=[SUN_WELL];const s=ships[0];Object.assign(s,{alive:true,pod:false,x:600,y:150,a:0,sh:false,hp:100,vx:0,vy:0,lastBy:-1});
  Object.assign(ships[1],{alive:true,pod:false,x:1150,y:750});Object.assign(s.lz,{ph:2,t:1,aim:0});const orig=lzAim;lzAim=()=>({hit:false,a:0});
  ${wy ? `wells.push({id:++eid,x:700,y:${wy},gm:GM*4,rng:140,cap:0,kind:"test",t:0,k:1,food:[]});` : ''}
  try{lzFire(s,ships[1])}finally{lzAim=orig;wells=[SUN_WELL]}return s.hp<100})()`);
t.check('Laser trifft den Schützen nicht beim Austritt', lzShot(0) === false);
t.check('gebogener Laser kann den Schützen selbst treffen', lzShot(155.5) === true);

t.check('Online: Singularität geht mit dem Zustand mit', (sing(900, 220, 4), P('(()=>{const st=JSON.parse(JSON.stringify(serializeState()));wells=[SUN_WELL];applyState(st);return wells.length===2&&wells[1].kind==="sing"&&wells[1].k>=0})()')));
P('wells=[SUN_WELL]');
t.check('ohne Skriptfehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
