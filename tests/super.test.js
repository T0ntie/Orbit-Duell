// Super-Kapseln: Inhalt, Seltenheit, höhere Chance beim Abschuss des Frachters, Fanfare beim Abwurf.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Super-Kapseln');

{ const g = load({ mode: 'duo' });
  const n = 20000, sup = g.peek(`(()=>{let c=0;for(let i=0;i<${n};i++)if(CAPS[pickCap()].sup)c++;return c})()`);
  t.check('Seltenheit: etwa 1 von 35 Kapseln ist super', sup > n / 35 * 0.75 && sup < n / 35 * 1.25, `${sup} von ${n} (1 von ${(n / sup).toFixed(0)})`);
  const kills = 300, fsup = g.peek(`(()=>{let c=0;for(let i=0;i<${kills};i++){caps=[];spawnFreighter();killFreighter();if(caps.some(k=>CAPS[k.kind].sup))c++}caps=[];return c})()`);
  t.check('Frachter abgeschossen: deutlich öfter super (≈ 35–45 %)', fsup > kills * 0.25 && fsup < kills * 0.6, `${fsup} von ${kills}`);
  g.run(2); // Ereignisse aus der Messung oben abspielen lassen
  g.peek('window.__f=0;const o=sfx.fanfare;sfx.fanfare=(...a)=>{window.__f++;return o(...a)}');
  g.peek("dropCap(600,200,0,0,'nadel');dropCap(600,200,0,0,'superW')"); g.run(2);
  t.check('Fanfare nur bei Super-Kapseln', g.peek('window.__f') === 1);
}
{ const g = load({ mode: 'duo' }); g.park(1);
  const col = (k) => g.peek(`(()=>{const s=ships[0];collect(s,{kind:'${k}',x:s.x,y:s.y});return s.lab.text})()`);
  col('superW');
  t.check('Super-Ballistik: alle Projektilsorten auf einmal', g.peek("['nadel','granate','streu','mine'].every(k=>ships[0].inv[k]>0)"), g.peek('JSON.stringify(ships[0].inv)'));
  t.check('Super-Ballistik: keine Apex-Waffen', g.peek("['rakete','laser','sing'].every(k=>!ships[0].inv[k])"), g.peek('JSON.stringify(ships[0].inv)'));
  g.peek('ships[0].inv.laser=0;ships[0].inv.rakete=0;ships[0].inv.sing=0'); col('superX');
  t.check('Super-Apex: Raketen, Laser, Singularität', g.peek("['rakete','laser','sing'].every(k=>ships[0].inv[k]>0)"), g.peek('JSON.stringify(ships[0].inv)'));
  g.peek('Object.assign(ships[0],{hp:20,fuel:0,fuelLock:true,bat:0,lock:true,ejectUsed:true})'); col('superV');
  t.check('Super-Versorgung: alles voll, Rettungskapsel wieder bereit', g.peek('(s=>s.hp===100&&s.fuel===1&&!s.fuelLock&&s.bat===1&&!s.lock&&!s.ejectUsed)(ships[0])'));
  const lab = col('superA');
  t.check('Super-Assistenz: alle drei Assistenten', g.peek('(s=>s.aShield>0&&s.aAim>0&&s.aCrash)(ships[0])'), lab);
  // zeichnen mit Super-Kapseln im Feld
  g.peek("caps=[];for(const k of SUPERS)dropCap(400+Math.random()*400,200,0,60,k)"); g.seconds(1);
  t.check('keine Fehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
