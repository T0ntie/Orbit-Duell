// Schwerkraftquellen als Liste (Grundlage für Singularitäten): Sonne wie bisher, Zusatzquelle mit Reichweite und Fangzone.
// Dass sich das klassische Spiel nicht verändert hat, prüft tests/trace.js (Fingerabdruck gegen master).
'use strict';
const { load, suite } = require('./harness');
const t = suite('Schwerkraftquellen');
const g = load({ mode: 'duo', seed: 1 }); g.peek('fr=null;frT=1e9;caps=[]');

t.check('nur die Sonne als Quelle', g.peek('wells.length') === 1 && g.peek('wells[0]===SUN_WELL'));
t.check('Sonne zieht wie die alte Formel', g.peek('(()=>{const x=800,y=300,dx=CX-x,dy=CY-y,r2=dx*dx+dy*dy+100,f=GM/(r2*Math.sqrt(r2)),a=grav(x,y);return a[0]===dx*f&&a[1]===dy*f})()'));

g.peek('wells.push({x:900,y:200,gm:GM*.25,rng:140,cap:40,kind:"test"})');
t.check('Zusatzquelle zieht in ihrer Nähe zu sich', g.peek('(()=>{const a=grav(960,200),s=grav.call(null,960,200);wells.pop();const b=grav(960,200);wells.push({x:900,y:200,gm:GM*.25,rng:140,cap:40,kind:"test"});return a[0]-b[0]<-50})()'));
t.check('außerhalb der Reichweite keine Wirkung', g.peek('(()=>{const a=grav(900,360);wells.pop();const b=grav(900,360);wells.push({x:900,y:200,gm:GM*.25,rng:140,cap:40,kind:"test"});return a[0]===b[0]&&a[1]===b[1]})()'));
t.check('Bahnvorschau endet in der Fangzone', g.peek('(()=>{const s=ships[0];Object.assign(s,{alive:true,pod:false,x:700,y:200,vx:150,vy:0});const p=previewPath(s).p,x=p[p.length-2],y=p[p.length-1];return Math.hypot(x-900,y-200)<45})()'));
t.check('Rückkehr nicht neben der Zusatzquelle', g.peek('(()=>{const s=ships[0];Object.assign(ships[1],{alive:true,x:CX-260,y:CY});ships[1].x=300;ships[1].y=600;respawn(s);return !nearWell(s.x,s.y,0)})()'));
t.check('Quellen gehen mit dem Zustand mit (online)', g.peek('(()=>{const st=JSON.parse(JSON.stringify(serializeState()));wells=[SUN_WELL];applyState(st);return wells.length===2&&wells[0]===SUN_WELL&&wells[1].kind==="test"})()'));
t.check('neues Match entfernt Zusatzquellen', g.peek('(newMatch(),wells.length===1)'));
t.check('ohne Skriptfehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
