// Statistik am Matchende: Abschüsse, verbrauchte Schiffe, Selbstzerstörungen, Trefferquote, Lieblingswaffe, Kapseln, Laser, Streifflug.
'use strict';
const { load, suite } = require('./harness');
const t = suite('Statistik nach dem Match');

{ // einzelne Ereignisse zählen
  const g = load({ mode: 'duo', seed: 3 }); g.peek('fr=null;frT=1e9;caps=[]');
  const S = (k) => g.peek(`stats[${k}]||mkStat()`);
  g.peek('damage(ships[1],200,0,"std")'); g.run(1);
  t.check('Abschuss zählt beim Schützen', S(0).kills === 1 && S(0).hits === 1 && S(0).dmg.std > 0, JSON.stringify(S(0)));
  t.check('verbrauchtes Schiff beim Getroffenen', S(1).ships === 1 && S(1).selfd === 0);
  g.seconds(4); g.peek('ships[0].lastBy=-1;destroy(ships[0],true)'); g.run(1);
  t.check('Sonnensturz ohne Hilfe: Selbstzerstörung', S(0).selfd === 1 && S(0).ships === 1);
  g.seconds(4); g.peek("collect(ships[0],{kind:'granate',x:0,y:0})");
  t.check('Kapsel gezählt', S(0).caps === 1);
  g.peek('eject(ships[1])');
  t.check('Rettungskapsel: Schiff verbraucht', S(1).ships === 2);
  g.peek('ships[0].lastBy=1;ships[0].lastByT=simT;destroy(ships[0],true)'); g.run(1);
  t.check('in die Sonne geschickt: Abschuss mit Hergang', S(1).kills === 1 && S(1).killSun === 1);
  t.check('Statistik in der Demo nicht gezählt', g.peek('(()=>{demo=true;const n=stats[0].caps;collect(ships[0],{kind:"granate",x:0,y:0});demo=false;return stats[0].caps===n})()'));
  t.check('Tabelle ohne Fehler', /Verbrauchte Schiffe/.test(g.peek('statsHtml()')) && g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
  t.check('neues Match setzt zurück', g.peek('(newMatch(),stats.length)') === 0);
}

{ // ganzes Match Computer gegen Computer: Tabelle am Ende, Abschüsse passen zum Endstand
  const g = load({ mode: 'cvc', cvc: ['ass', 'rookie'], free: true, seed: 8 });
  for (let i = 0; i < 400 && g.peek('state') !== 'matchEnd'; i++) g.seconds(1);
  const st = g.peek('stats'), w = g.peek('wins');
  t.check('Match zu Ende', g.peek('state') === 'matchEnd', `Stand ${w.join(':')}`);
  t.check('Statistik-Tabelle im Endbildschirm', !!g.$('#ovX .stats'), g.$('#ovX').innerHTML.slice(0, 80));
  t.check('Abschüsse = Punkte', st.every((x, k) => (x ? x.kills : 0) === w[k]), JSON.stringify(st.map((x) => x && x.kills)) + ' / ' + w.join(':'));
  t.check('Schüsse und Treffer gezählt', st.some((x) => x && x.shots > 0 && x.hits > 0));
  t.info('Tabelle', g.$('#ovX .stats').textContent.replace(/\s+/g, ' ').slice(0, 300));
  t.check('ohne Skriptfehler', g.errors.length === 0, (g.errors[0] || '').split('\n')[0]);
}

process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
