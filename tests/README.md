# Tests für Orbit-Duell

Automatische Tests, die das echte `Orbit-Duell.html` ohne Bildschirm laufen lassen und Spielregeln, Physik
und Computer-Gegner prüfen. Dazu ein Werkzeug für Screenshots einzelner Szenen.

## Einrichten

Benötigt [Node.js](https://nodejs.org) (Version 18 oder neuer).

```bash
cd tests
npm install        # installiert jsdom (einmalig)
```

## Ausführen

```bash
node tests/run-all.js          # alle Tests, ca. 1 Minute
node tests/run-all.js quick    # statistische Tests mit weniger Durchläufen, ca. 35 Sekunden
node tests/eject.test.js       # einzelne Testdatei
```

Jede Prüfung meldet `OK` oder `FAIL` mit dem gemessenen Wert in Klammern. Zeilen mit `·` sind reine Messwerte
ohne Bewertung. Der Exit-Code ist 0, wenn alles bestanden ist.

## Was geprüft wird

| Datei | Inhalt |
|---|---|
| `smoke.test.js` | Match gegen Computer und Computer gegen Computer läuft fehlerfrei, alle Munitionsarten wählbar, Tasten umbelegen nur in der Pause |
| `ammo.test.js` | Rückstoß = Masse × Geschwindigkeit, Granaten-Druckwelle (auch durch den Schild), Nadeln schwenken in Umlaufbahnen ein, Streubombe (Fernzünder und Selbstzündung, 20 Nadeln), Minen (hinten, nur Gegner löst aus, 10 Nadeln, 15 s), Lenkrakete trifft |
| `supply.test.js` | Frachter kommt rechtzeitig, Kapseln werden nahe der Sonne abgeworfen und überleben in der Umlaufbahn, Wirkung jeder Kapsel, weicher Stoß und Autopilot des Frachters, Frachter abschießen |
| `eject.test.js` | Doppeltipp löst aus, sichere Bahn aus zufälligen Notlagen, Rettungsquote, Punkte bei Abschuss der Kapsel und bei Sauerstoffmangel, Rettungskapsel |
| `debug.test.js` | Testmenü (Freischalten, Kapseln, Ausrüsten, Unverwundbar, Zeitlupe), Rettungskapseln nur bei Bedarf |
| `demo.test.js` | Demo hinter dem Hauptmenü: Ass gegen Ass läuft endlos, Menü blendet nach 15 s oder per Esc/Klick aus, erste Taste holt es zurück, Bahnvorschau, Spielstart und Hauptmenü wechseln korrekt |
| `special.test.js` | Spezial-Ausrüstung: Anzeige und Ablauf, Auto-Schild wehrt ab, Zielhilfe korrigiert Schüsse |
| `bots.test.js` | Stufen im Vergleich, kein Sonnentod bei Pilot/Ass, Einsatz der Spezialmunition, Schleudersitz- und Minen-Wahrscheinlichkeit je Stufe, Turnier Computer gegen Computer (höhere Stufe gewinnt) |
| `state.test.js` | Spielzustand als Paket: `serializeState()`/`applyState()` hin und zurück, Partie mit ständigem Übertragen verläuft identisch |
| `fx.test.js` | Effekte als Ereignisliste: Partie ohne Effekte verläuft exakt gleich, Ereignisse sind reine Daten (JSON) |
| `assist.test.js` | Assistenz-Modus: pro Spieler, alle drei Assistenten dauerhaft, Crash-Assistent nach 10 s nachgefüllt, violette Kapseln wirkungslos, nicht für Computer, online Gast meldet Wahl an Host |
| `buffer.test.js` | Anpassbarer Glättungspuffer: kleiner bei stabiler Verbindung, wächst bei Schwankungen (Server mit DELAY und JITTER), Bewegung bleibt flüssig |
| `predict.test.js` | Online-Vorhersage mit künstlicher Verzögerung (Server mit DELAY): Gast dreht sofort, gleicher Winkel wie beim Host danach, keine Rücksprünge, Schild sofort an und aus, gesperrter Akku |
| `crash.test.js` | Crash-Assistent: rettet zufällige Sonnen-Notlagen per Notschub (mit Assistent fast alle, ohne keine), danach verbraucht, kein Treibstoff, stabile Bahn löst nichts aus, Kapsel einsammeln |
| `super.test.js` | Super-Kapseln: Seltenheit (≈ 1 von 35), höhere Chance beim Abschuss des Frachters, Fanfare, Inhalt aller drei |
| `score.test.js` | Punkte: Selbstzerstörung kostet nichts, Nachhelfen des Gegners in den 5 s davor (Treffer, Druckwelle, Rammen) bringt ihm den Punkt, direkter Abschuss wie bisher |
| `laser.test.js` | Laser-Entwurf: Erfassen, Sperre nach 0,6 s, schwacher und vernichtender Blitz, Überhitzen, Verpuffen, Nachführung, Schild spiegelt |
| `laserbot.test.js` | Laser und Computer-Gegner: Bots feuern Blitze ohne zu überhitzen, verbrauchen Kapseln, Ass fängt gepokerte Blitze mit dem Schild ab, Rookie seltener |
| `laseronline.test.js` | Laser online (Server mit DELAY=60): Gast wählt Laser, sieht Sperre und Blitz, Drehvorhersage beim Laden ohne Überdrehen |
| `stats.test.js` | Statistik am Matchende: Abschüsse mit Hergang, verbrauchte Schiffe, Selbstzerstörung, Kapseln, Demo zählt nicht, ganzes Match (Abschüsse = Punkte) |
| `wells.test.js` | Schwerkraftquellen als Liste: Sonne wie die alte Formel, Zusatzquelle mit Reichweite und Fangzone, Bahnvorschau endet in der Fangzone, Rückkehr nicht daneben, Quellen im Online-Zustand |
| `singonline.test.js` | Singularität online (Server mit DELAY=40): Gast wählt und setzt ab, Host und Gast sehen sie wachsen, Gast hört das Absetzen, Verschlungenes im Zustand, Kollaps-Effekt und Ausgespucktes beim Gast |
| `sing.test.js` | Singularität: Kapsel (2, Vorrat 4), Absetzen hinter dem Schiff, Wachsen, Fangzone hält fest, Gefangene sammeln nichts, Verschlingen, Aufbäumen und Kollaps mit Druckwelle, Ausspucken des Verschlungenen (mit Obergrenze), Laser-Eigentreffer nach Haken, Online-Zustand |
| `singbot.test.js` | Singularität und Computer-Gegner: meiden Fangzonen, gefangene Schiffe meiden nicht selbst, Ass setzt zufällig ab, Stresslauf ohne Skriptfehler |
| `mayday.test.js` | Mayday: Auslöser bei Matchball, Anflug, 2 Super-Kapseln auf der Bahn (Schiff fliegt hinein), Störfeuer, Abflug, einmal pro Match, abschießbar ohne Punkt, Begleit-Nadeln treffen den Besitzer nicht |
| `ships.test.js` | Schiffe als Liste: Standard 2, Spiel mit 3 und 4 Schiffen (Startplätze, Anzeige, Punkte, Rückkehr), Zustand mit anderer Schiffszahl einsetzen |
| `gamepad.test.js` | Simuliertes Gamepad: Y wechselt Munition, Start pausiert, Select Bahnvorschau, Steuerkreuz und A im Menü, B/Start blendet das Hauptmenü aus |
| `sunwarn.test.js` | Bahnvorschau warnt vor Sonnenkurs: Bahn rot, nach 1 s Piepen wie Einparkhilfe (feste Tonhöhe, Pausen immer kürzer, zuletzt Dauerton), Ende bei Korrektur, Einschlag oder Pause, nicht für Computer und ohne Vorschau |
| `net.test.js` | Eingabequellen: lokal, über das Netz, Computer; online kein Pausieren bei Fensterwechsel |
| `server.test.js` | Relay-Server (echter Prozess): Raum-Code, beitreten, voll, falscher Code, Weiterleiten, Abbrüche |
| `online.test.js` | Ende zu Ende mit echtem Server: Host und Gast verbinden, Steuerung des Gasts, Schüsse und Effekte, Glättung, Matchende und Revanche, Abbrüche |

## So funktioniert es

`harness.js` lädt das Spiel in [jsdom](https://github.com/jsdom/jsdom), einem Browser-Nachbau für Node:

- **Zeichnen:** Die Canvas wird durch einen Platzhalter ersetzt, der alle Zeichenbefehle schluckt. Gerechnet wird ganz normal.
- **Zeit:** Die Uhr wird von außen gesteuert. `run(n)` spielt n Bilder à 1/60 s ab (die Physik rechnet intern mit 120 Hz),
  `seconds(s)` entsprechend. Zwei Minuten Spiel dauern so wenige Sekunden.
- **Eingaben:** echte Tastatur-Ereignisse (`down('KeyW')`, `up(...)`, `tap(...)`), also derselbe Weg wie beim Spielen,
  inklusive Tastenbelegung und Doppeltipp-Erkennung.
- **Einblick:** `peek('ausdruck')` wertet einen Ausdruck im Inneren des Spielskripts aus und sieht alle internen
  Variablen und Funktionen, z. B. `peek('wins')`, `peek('ships[0].hp')`, `peek('eject(ships[0])')`, `peek('caps=[]')`.
  Dafür wird beim Laden nur eine Zeile an das Ende des Spielskripts angehängt. Der Spielcode selbst bleibt unverändert.

```js
const { load, suite } = require('./harness');
const t = suite('Mein Test');
const g = load({ mode: 'duo', free: true });   // mode: 'duo' | 'bot', optional diff, side, free (Trainingsmodus)
g.park(1);                                      // Spieler 2 aus dem Weg nehmen
g.selectAmmo(0, 'Granate');                     // per Q durchschalten
g.down('ShiftLeft'); g.seconds(1); g.up('ShiftLeft');
t.check('Beispiel', g.peek('bullets.length') > 0);
process.exitCode = t.results.every((r) => r.ok) ? 0 : 1;
```

Neue Testdateien heißen `*.test.js` und werden von `run-all.js` automatisch mitgenommen.

### Stolperfallen

- **Anlauf:** In den ersten Bildern nach dem Start rechnet die Simulation noch keine Schritte. `load({mode})` wartet
  deshalb 30 Bilder. Wer direkt nach dem Start Tasten drückt, verliert sonst Eingaben.
- **Zufall:** Viele Abläufe sind zufällig (Frachter, Kapseln, Computer-Gegner). Statistische Prüfungen haben deshalb
  großzügige Grenzen und werten mehrere Durchläufe gemeinsam. Ein einzelnes `FAIL` bei einer statistischen Prüfung
  erst nochmal laufen lassen, bevor man nach einem Fehler sucht.
- **Beobachtungszeit:** Wer Lebensdauern misst, muss Objekte ausklammern, die kurz vor Ende entstanden sind.
- **Zahlen in Ausdrücken:** Werte, die in `peek`-Ausdrücke eingesetzt werden, in Klammern setzen (`(${x})`),
  sonst entstehen bei negativen Zahlen Ausdrücke wie `a--1`.

## Fingerabdruck einer Partie (für Umbauten)

`load({ seed })` setzt einen festen Startwert für den Zufall, dann läuft jede Partie bei gleichen Eingaben exakt gleich ab.
`trace.js` spielt damit feste Szenarien und gibt Prüfsummen des Spielzustands aus. Bei einem reinen Umbau müssen die
Ausgaben vorher und nachher gleich sein:

```bash
git show HEAD:Orbit-Duell.html > /tmp/alt.html
node tests/trace.js /tmp/alt.html > /tmp/a.txt && node tests/trace.js > /tmp/b.txt && diff /tmp/a.txt /tmp/b.txt
```

## Screenshots

`screenshot.py` öffnet das Spiel in einem echten, unsichtbaren Chrome. Dort wird wirklich gezeichnet, man sieht also
genau, was Spieler sehen. Benötigt Python mit Playwright (`pip install playwright && playwright install chromium`).

```bash
python3 tests/screenshot.py --out frachter.png --setup "spawnFreighter();fr.x=600;fr.y=200" --wait 200 --clip 520,150,160,100
python3 tests/screenshot.py --out hud.png --element .hud
```

`--setup` läuft im Inneren des Spielskripts (wie `peek`), `--clip` nimmt Spielkoordinaten (Feld 1200 × 800). `--mode menu` bleibt im Hauptmenü (Demo läuft dahinter).

## Grenzen

Nicht abgedeckt: Sound, Spielgefühl und Fairness (die Testgegner sind sehr einfach), echte Tastatur-Hardware,
Gamepads und die Leistung auf echten Geräten. Das bleibt Sache von echten Partien.

## Arbeitsablauf bei Änderungen

1. Änderung in `Orbit-Duell.html`
2. Syntax prüfen: Skript aus der HTML ziehen und `node --check` (oder einfach einen Test laufen lassen)
3. `node tests/run-all.js quick`, bei Änderungen an Computer-Gegner oder Physik zusätzlich die vollständigen Tests
4. Bei optischen Änderungen ein Screenshot der betroffenen Szene
5. Für neue Funktionen einen Test ergänzen, README im Hauptordner aktualisieren, committen

Grundsatz für die Computer-Stufen: Schwächere Stufen machen das Richtige seltener, aber nie gar nicht. Neues
Bot-Verhalten bekommt eine Wahrscheinlichkeit je Stufe, und `bots.test.js` prüft sie.
