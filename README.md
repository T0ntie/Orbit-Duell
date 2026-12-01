# Orbit-Duell

Ein kleines 2D-Weltraumduell im Browser, inspiriert von „Spacewar!“ (1962) und der Steuerung von X-Pilot.
Zwei Raumschiffe kreisen um eine Sonne, deren Schwerkraft alles anzieht: Schiffe, Geschosse und Kapseln.
Man kann nur nach vorne beschleunigen. Wer bremsen will, muss sich umdrehen und gegenhalten.

Das ganze Spiel steckt in einer einzigen Datei, `Orbit-Duell.html`, ohne externe Abhängigkeiten
(nur die Schrift kommt von Google Fonts). Zum Spielen die Datei im Browser öffnen und einmal ins Spielfeld klicken.

## Stand (27.11.2026)

### Spielmodi
- **Demo im Hauptmenü:** Beim Start und nach „Hauptmenü“ läuft hinter dem Menü ein endloser Kampf Ass gegen Ass
  (mit Ton, ohne Punkte, oben steht „Demo“). Nach 15 s ohne Eingabe blendet sich das Menü aus, die erste Taste oder
  der erste Klick holt es zurück, ohne etwas zu starten. Esc oder ein Klick neben die Menükarte blendet es sofort aus.
  Die Bahnvorschau gilt auch für die Demo. Gespeicherte Einstellungen bleiben unberührt.
- **Gegen Computer**, wahlweise als Spieler 1 (W A S D) oder Spieler 2 (Pfeiltasten)
- **2 Spieler** an einer Tastatur
- Computer-Stufen: Rookie, Kadett, Pilot, Ass
- Durchgehendes Match: Wer zuerst 5 Abschüsse schafft, gewinnt
- Ein Abschuss (Geschoss oder Rammen) bringt dem Gegner einen Punkt. Wer sich selbst zerstört (Sonne, eigenes Geschoss,
  Frachter, Kapsel erfriert), verliert **keinen** Punkt mehr, nur 3 s und seine Ausrüstung (geändert am 29.11.2026, vorher
  ein Punkt Abzug: Partien zogen sich zu lange).
- **Nachhelfen zählt:** Hat ein Gegner das Schiff in den 5 s davor getroffen, weggestoßen (z. B. Granaten-Druckwelle,
  Geschoss am Schild) oder gerammt, bekommt er den Punkt, auch wenn es danach in die Sonne stürzt
  („… schickt … in die Sonne“). Dafür merkt sich jedes Schiff, wer es zuletzt berührt hat (`touch`, `lastBy`).
- **Meldungen** nennen immer den Hergang. Steht der Gegner vorne, hat er den Punkt:
  | Fall | ohne Gegner | Gegner hat nachgeholfen |
  |---|---|---|
  | Sonne | Spieler 1 verglüht | Spieler 2 schickt Spieler 1 in die Sonne |
  | Eigenes Geschoss | Spieler 1 trifft sich selbst | Spieler 2 treibt Spieler 1 ins eigene Feuer |
  | Frachter | Spieler 1 kracht in den Frachter | Spieler 2 drängt Spieler 1 gegen den Frachter |
  | Kapsel erfriert | Spieler 1 erfriert im All | Spieler 2 lässt Spieler 1 im All erfrieren |
  | Direkter Abschuss | – | Spieler 2 trifft |
- Nach einem Abschuss kehrt man nach 3 s zurück: frisch ausgerüstet (Hülle, Tank, Schild voll, Vorrat leer),
  in stabiler Bahn gegenüber dem Gegner, mit 2 s eingeschaltetem Schild. Das Wrack wirft eine Kapsel aus seinem Vorrat ab.
- Trainingsschalter „Alle Munition frei“
- **Computer gegen Computer** zum Zuschauen, Stufe je Seite wählbar (z. B. Ass gegen Rookie). Jeder Computer hat
  sein eigenes Gedächtnis. Turnier vom 28.11.2026 (je 8 Partien mit Seitenwechsel): Ass–Rookie 8:0, Pilot–Kadett 8:0,
  Kadett–Rookie 8:0, Ass–Pilot 7:0 bei einer offenen Partie (sehr knapp, Punkte 31:13).

### Physik
- Schwerkraft der Sonne (1/r²) auf alles außer dem Versorgungsschiff, feste Zeitschritte (120 Hz) für stabile Umlaufbahnen
- Echte Massen: Schub ist eine Kraft, Rückstoß, Treffer und Stöße rechnen mit Impuls (Masse × Geschwindigkeit)
- Geschosse erben die Geschwindigkeit des Schiffs
- Rückstoß beim Schießen, Ablenkung und Taumeln bei Treffern (außermittige Treffer drehen das Schiff)
- Schaden hängt von der Aufprallgeschwindigkeit ab, sehr langsame Berührungen sind harmlos
- Schiffe prallen am Rand ab, Zusammenstöße mit Schaden je nach Aufprallgeschwindigkeit
- Wer in die Sonne stürzt, verglüht. Auch eigene Geschosse treffen.

### Schiff
- **Hülle:** 100 Punkte
- **Schild:** Akku für ca. 1,8 s. Leer muss er erst ganz aufladen (ca. 6 s). Kein Schießen mit Schild, kein Schutz vor der Sonne.
  Geschosse und Kapseln prallen ab und übertragen dabei ihren Impuls.
- **Treibstoff:** ca. 8 s Dauerschub. Lädt beim Gleiten mit Sonnenenergie nach, je näher an der Sonne, desto schneller.
  Leer springt der Antrieb erst ab 20 % wieder an, fast leer stottert er.
- **Statusanzeige am Schiff** (seit 29.11., ersetzt die Bögen): über dem Schiff (am oberen Rand darunter) vier gleich lange
  Balken mit Symbol, jeweils in der Farbe der Kapsel, die den Wert auffüllt: Kreuz = Hülle (sattgrün wie Reparatur),
  Blitz = Schild-Akku (türkisgrün wie Schildbatterie), Tropfen = Tank (gelbgrün wie Treibstoff), Waffensymbol = Vorrat der
  gewählten Munition (Rotton der Waffenkapsel; bis 16 Schuss in Segmenten je Schuss, Nadeln durchgehend, Standard blass rot).
  Leerer Teil als dunkle Spur; Abnahme bleibt kurz weiß stehen und rutscht nach, Zunahme leuchtet auf, gesperrt gestrichelt,
  wenig Hülle/Tank pulsiert. Nur der Balken, der sich gerade ändert, leuchtet 1,2 s hell auf; die übrigen bleiben
  gedämpft, Warnungen (wenig Hülle/Tank, gesperrt) immer deutlich. Hinweise wie
  „+8 Granaten“ stehen darüber.
- **Rettungskapsel am Rumpf:** heller Punkt hinter dem Cockpit; verbraucht bleibt eine dunkle Halterung.
- **Anzeigeleiste oben:** nur Namen und Punkte. Munition, Rettungskapsel und Assistenz stehen dort nur noch unsichtbar für
  Screenreader (und Tests).

### Munition
| Typ | Stärke | Schwäche |
|---|---|---|
| Nadeln | höchster Dauerschaden, sehr hohe Feuerrate, lange Lebensdauer, leichte Streuung (Hagel), schwenken in Umlaufbahnen ein | wenig Schaden pro Treffer, kaum Impuls |
| Standard | Allrounder, unbegrenzt | geringerer Dauerschaden |
| Granate | explodiert bei Kontakt oder nach 4 s, Druckwelle stößt alles im Umkreis weg (auch den Schützen), wirkt auch durch den Schild | wenig Schaden, langsame Feuerrate, heftiger Rückstoß |

Nadeln und Granaten gibt es nur aus Kapseln (200 Nadeln bzw. 8 Granaten pro Kapsel, höchstens zwei Kapseln Vorrat).
Granaten lassen sich alle 0,5 s abfeuern, höchstens 8 gleichzeitig im Feld (seit 29.11., vorher 1,1 s, 6 pro Kapsel, 6 im Feld).
Der Schild hält bei Granaten den Schaden ab, aber nicht den Stoß. Granaten in der Nähe einer Explosion zünden mit.
Nadeln starten schnell (400 px/s) und werden sanft gebremst, solange sie mehr als ca. 12 % schneller als die Kreisbahngeschwindigkeit sind.
So schwenken sie nach kurzer Zeit in Umlaufbahnen ein und bilden einen losen Nadelgürtel um die Sonne.
Am Rand verlieren sie 70 % ihrer Geschwindigkeit.
Gewechselt wird nur zwischen vorhandener Munition. Ist eine Sorte leer, schaltet das Schiff automatisch auf Standard zurück.

### Assistenz-Systeme (violett, Raute)
Grundregel: Assistenz-Systeme wirken eine Zeit lang (dauerhaft sind nur Munition und Vorräte). Wer abgeschossen
wird, verliert sie. Anzeige mit Restzeit neben dem Namen. Jedes System hat sein eigenes Erkennungszeichen am Schiff, das auch der Gegner sieht
(blinkt in den letzten 3 s): Schild-Assistent = feiner, kreisender gestrichelter Ring knapp außerhalb des Schilds (blass, solange
der Akku leer oder gesperrt ist), Ziel-Assistent = Zielmarkierung. Das frühere allgemeine Lila-Leuchten gibt es seit 29.11. nicht mehr.
- **Schild-Assistent (20 s):** Der Schild schaltet sich kurz vor jedem Einschlag selbst ein (Reflex wie das Ass) und gleich
  wieder aus. Die Akku-Regeln bleiben, ohne Akku hilft auch der Automat nicht.
- **Ziel-Assistent (30 s):** Die Steuerung bleibt komplett beim Spieler. Zeigt das Schiff höchstens 20° neben die berechnete
  Schussbahn zum Gegner, lenkt die Kanone den Schuss auf diese Bahn (gilt für alle Munition außer Minen; Raketen lenken
  ohnehin selbst). Eine violette Markierung zeigt die Richtung und leuchtet hell, sobald die Kanone sie erreicht.
  Test: bei 15° Abweichung 6 von 6 Treffern mit, 0 von 6 ohne Ziel-Assistent.
- **Crash-Assistent (einmalig):** Ausnahme von der Zeitregel: wirkt, bis er gebraucht wird, und rettet genau einmal. Alle 50 ms
  wird die Bahn ohne Schub vorausgerechnet; führt sie in weniger als 0,45 s in die Sonne, zündet der Notschub: 0,3 s lang
  zieht er die Geschwindigkeit auf eine Bahn im bisherigen Drehsinn mit der aktuellen Höhe als sonnennächstem Punkt
  (Kreisbahn × 1,12), ohne Treibstoff, mit violettem Strahl, eigenem Klang und „Notschub!“ am Schiff. Erkennungszeichen:
  pulsierendes violettes Düsenzeichen am Heck. Test: 26 von 26 zufälligen Notlagen gerettet (ohne Assistent 0 von 26),
  ausgelöst in 115–160 px Abstand, sonnennächster Punkt danach 87–125 px.
- **Assistenz-Modus** (seit 29.11.): Im Menü „Assistenz für [ ] Spieler 1 [ ] Spieler 2“ (gegen Computer zählt nur der
  Mensch, Computer-Gegner bekommen nie Assistenz), online „Mit Assistenz fliegen“ für sich selbst; der Gast meldet seine Wahl
  mit `{t:'opt',assist}`, der Host rechnet. Wer Assistenz hat, fliegt dauerhaft mit Schild-, Ziel- und Crash-Assistent; der
  Crash-Assistent ist 10 s nach einem Notschub wieder bereit, nach einem Abschuss sofort. Violette Kapseln (auch
  Super-Assistenz) bringen dann nichts („Assistenz schon aktiv“), man kann sie dem Gegner aber wegschnappen. Neben dem Namen
  steht „Assistenz“; die Erkennungszeichen am Schiff zeigen dem Gegner die Hilfe. Einstellung wird gespeichert.
- Der Computer-Gegner sammelt sie ebenfalls und profitiert genauso (auch ein Rookie bekommt Ass-Reflexe bzw. -Zielgenauigkeit).

### Rettungskapsel
- Doppeltipp auf die Schild-Taste oder am Gamepad beide Sticks eindrücken (L3 + R3): Die Rettungskapsel wird in eine sichere Umlaufbahn (mind. 130 px von der Sonne)
  geschleudert, das Schiff fliegt als brennendes Wrack weiter. Der Vorrat ist verloren.
- Die Kapsel ist nicht steuerbar und hält 10 s die Wärme (schrumpfender Ring, Signalton, unter 3 s rot)
- Ist kein Frachter im Feld, kommt sofort einer. Er setzt ein leeres Ersatzschiff aus, das sich selbst zur Kapsel
  lenkt (Abfangpunkt, weicht der Sonne aus). Andocken = weiterspielen ohne Punktverlust, frisch ausgerüstet.
- Die Wärme ist zugleich die Lebensanzeige der Kapsel: Treffer schlagen Lecks und kosten Wärme (Standard 1,8 s, Nadel 0,35 s,
  Granate bis 3 s, Rakete 4 s, Streubombe bis 1,5 s, Mine bis 1,2 s) und stoßen die leichte Kapsel weg.
  Leeren Treffer die Kapsel: Punkt für den Gegner, das Ersatzschiff zerstört sich selbst.
  Messung Ass gegen Ass (6 Partien): vorher 3 von 26 Ausstiegen gerettet (meist sofort abgeschossen), jetzt 11 von 22. Ersatzschiff abgeschossen:
  kein Punkt, der Frachter schickt ein neues. Kapsel erfriert: kein Punkt, außer der Gegner hat während der Kapselzeit eingegriffen (Kapsel getroffen oder
  Ersatzschiff abgeschossen, `podBy`): dann bekommt er ihn („… lässt … im All erfrieren“).
- Einmal pro Leben, das Ersatzschiff hat keine Rettungskapsel. Eine grüne Rettungskapsel aus der Versorgung bringt eine neue.
  Rettungskapseln kommen nur, wenn mindestens ein Spieler seine Rettungskapsel verbraucht hat.
  Das Symbol neben dem Namen (Kreis mit Pfeil) zeigt, ob die Rettungskapsel bereit ist. In Tests wurden ohne Gegner-Eingriff 39 von 40 Kapseln gerettet.
- Computer-Gegner steigt bei aussichtslosem Sonnenkurs oder fast zerstört ohne Schild aus, mit einer Wahrscheinlichkeit
  je Stufe: Rookie 15 %, Kadett 50 %, Pilot 85 %, Ass 97 % (einmal gewürfelt pro Notlage).

### Streubombe
- Fliegt wie eine Granate (3 Stück pro Kapsel, Vorrat höchstens 6)
- Fernzünder: erneuter Druck auf die Feuertaste zündet alle eigenen Streubomben im Flug, sonst nach 3 s oder bei Kontakt
- Schwache Druckwelle, dazu 20 Nadeln strahlenförmig, die die Geschwindigkeit der Bombe übernehmen und
  durch die Bremsung als kleine Wolke in Umlaufbahnen einschwenken. Die Nadeln treffen auch den Werfer.
- Blinkendes Licht und leises Piepen im Flug
- Computer-Gegner (alle Stufen) setzt sie auf mittlere Distanz ein und zündet sie nahe am Gegner

### Minen
- Werden schnell hintereinander (gut 8 pro Sekunde) nach hinten ausgesetzt, ohne eigenen Antrieb. Sie kreisen in der
  Umlaufbahn des Schiffs weiter und verteilen sich durch eine kleine Varianz mit der Zeit zu einem Ring.
- Scharf nach 1,5 s (rotes Licht), Stacheln in der Farbe des Besitzers (vor dem Scharfwerden blass)
- Auslösen nur durch den Gegner (Freund-Feind-Kennung, 50 px), außerdem nach 30 s oder wenn sie getroffen werden;
  Explosionen in der Nähe lösen Kettenreaktionen aus. 10 Nadeln, die alle treffen können und nach etwa 3 s
  vergehen (Nadeln der Streubombe und normale Nadeln leben 10 s)
- Leises Ticken, wenn der Gegner in die Nähe kommt
- 20 pro Kapsel, Vorrat höchstens 40, höchstens 30 gleichzeitig im Feld (seit 29.11. deutlich mehr: ein echtes Minenfeld)
- Computer-Gegner legt Minen, wenn ihn jemand auf ähnlicher Bahn verfolgt (Wahrscheinlichkeit je Stufe,
  alle 2 s gewürfelt: Rookie 20 %, Kadett 50 %, Pilot 85 %, Ass 95 %)

### Lenkraketen
- Aus Kapseln (3 Stück pro Kapsel, Vorrat höchstens 6). Werden wie Munition mit Q bzw. Enter angewählt
  und mit der Feuertaste gezündet, nicht mit Schild
- 5 s eigener Antrieb: lenkt auf den Abfangpunkt des Gegners und gleicht dabei die Schwerkraft aus,
  danach ballistischer Flug (Lebensdauer 10 s). Treffer: 35 Schaden plus Impuls
- Gestrichelte Ziellinie mit Markierung am Abfangpunkt, Warnton beim Verfolgten (schneller, je näher)
- Zerschellt am Schild: Explosion an der Schildhülle ohne Schaden, nur der Impuls der Rakete stößt das Schiff leicht an.
  Eigener Klang (dumpfer Knall mit Schildklang statt Treffergeräusch). Schüsse und Granaten zerstören sie,
  in der Sonne verglüht sie, am Frachter explodiert sie

### Laser (seit 29.11.)
- Aus Kapseln (3 Schuss pro Kapsel, Vorrat höchstens 6), auch in der Super-Apex. Dunkelrote Sechseck-Kapsel (Apex)
- Feuer **halten** = erfassen (0,6 s, Toleranz ±14°, mit Ziel-Assistent ±28°, der Laser führt selbst nach) und laden,
  **loslassen** = Blitz. Der Blitz ist ein Strahl, der sofort einschlägt; die Sonne biegt ihn (übertrieben) und blockt ihn
- Schaden: Ladephase 5 + 20 · k² (bis 25 nach 2,5 s), Hitzephase 40 + 80 · h² (bis 120 nach 1,5 s). Danach explodiert
  der Laser am eigenen Schiff (40 Schaden, Stoß). Der Einschlag stößt das Ziel weg, voll ab 60 Schaden
- Jeder Treffer am Schützen wirft den Laser auf Anfang zurück (Sperre und Ladung weg, der Schuss bleibt).
  Ziel verloren oder eigener Schild: Ladung verpufft, Schuss weg
- Schild spiegelt Zielstrahl und Blitz (halbe Wucht), der gespiegelte Blitz kann den Schützen treffen
  („Eigener Blitz zurück!“). Laser-Duell: erfassen sich beide, treffen sich die Strahlen an einem Kontaktpunkt;
  wer zuerst loslässt, gewinnt
- Strahl und Ring in der Farbe des Schützen, Hitzephase rot flackernd mit Alarm; der Erfasste hört einen Warnton
- Beim Erfassen und Laden dreht das Schiff mit halber Geschwindigkeit
- Schild-Assistent: Schild hoch in der Hitzephase eines Gegners, der einen gesperrt hat; aus, solange man selbst lädt.
  Ziel-Assistent: gestrichelte Vorschau des Strahls
- Computer-Gegner: laden je Stufe unterschiedlich lange (Rookie kurz, Ass tief in die Hitzephase), überhitzen nie,
  warten bei erhobenem Schild, heben den Schild selbst zum vermuteten Blitz
- Online: Laserzustand kommt mit dem Zustand, Drehvorhersage des Gasts kennt das halbe Drehtempo

### Singularität (seit 30.11., Branch `schwerkraft`)

- Apex-Kapsel (Gewicht 7, etwa jede 14. Kapsel), 2 pro Kapsel, Vorrat 4. Feuer setzt sie 24 px hinter dem Schiff
  ab, dort steht sie still. Eigene Schwerkraftquelle in `wells` (Reichweite 140 px).
- Ablauf: 10 s Wachsen (k = 0 … 1), 3 s Halten, 1 s Aufbäumen (Fäden schneller und enger, Kern flackert, Grollen), dann
  Kollaps mit Druckwelle (Radius 200, Stoß 450 + 25 je Verschlungenem, höchstens 700, 12 Schaden wie eine Granate).
  Verschlungenes (höchstens 40 Stück) fliegt dabei strahlenförmig wieder hinaus: Geschosse mit Besitzer und frischer
  Lebensdauer, Raketen ohne Treibstoff, Kapseln.
- Schwerkraft wächst mit k³ (am Ende 4 × Sonne, bewusst extrem), Fangzone von 4 auf 45 px. In der Fangzone wirkt auf
  Schiffe statt ihrer Schwerkraft ein Traktorstrahl (Zug 300 · k zur Mitte, Dämpfung 4 · k). Heraus kommt man nur mit
  der Rettungskapsel oder beim Kollaps; durch Drehen und Schub (leicht außermittig) lenkt man die Flugrichtung. Gefangene drehen, schießen, nutzen den Schild, sammeln aber nichts ein; Schiffe werden nie
  verschlungen. Geschosse, Minen, Raketen und Kapseln spüren nur die Schwerkraft, im Kern (6 px) werden sie verschlungen.
- Punkte: In der Fangzone und durch die Druckwelle gilt der Leger als „nachgeholfen“ (bestehende 5-s-Regel).
- Optik: winziger schwarzer Kern mit gleißendem Lichtpunkt, violett-weiße Spiralfäden, Gravitationslinse auf den
  Sternen, gestrichelter Fangzonen-Ring, Schleier über der Reichweite. Kollaps: Blitz, Fäden rollen nach außen auf,
  Welle läuft durch die Sterne.
- Der Laserstrahl wird stark gebogen und kann den Schützen selbst treffen (erst nachdem er sich ein Stück entfernt hat).
- Computer-Gegner setzen sie (noch) nicht ein und meiden sie nicht. Online: Quellen (samt Verschlungenem) kommen mit dem
  Zustand, Absetzen und Kollaps als Ereignisse; der Gast sagt das Absetzen nicht vorher (Klang kommt vom Host).

### Mayday-Verstärkung (seit 29.11.)
- Lage: Ein Gegner hat Matchball (4 Punkte) und man selbst höchstens 2, oder man liegt mindestens 3 Punkte zurück
  (bei Sieg mit 5 kommt damit 3:0 dazu). Einmal pro Match und Spieler, auch für
  Computer-Gegner, immer aktiv (kein Schalter). Die Lage entsteht meist durch den eigenen Abschuss; darum wird nicht sofort
  gefunkt, sondern beim ersten Anzeichen von Bedrängnis: Hülle unter 75 %, Schild-Akku unter 35 % oder gesperrt, Tank unter
  35 %, Rettungskapsel verbraucht, gegnerische Lenkrakete im Anflug (< 600 px) oder gerade getroffen bzw. weggestoßen.
  Spätestens nach 12 s, nie während des Rückkehr-Schilds. Achtung: Bei Matchball beendet ein Abschuss durch den Gegner das
  Match, die Hilfe muss also früh und schnell kommen.
- Das Schiff funkt „Mayday“ (Morse · · · – – – · · ·, „Mayday!“ am Schiff). Nach 1,5 s kommt vom nächstgelegenen Rand ein
  kleines Verstärkungsschiff in der eigenen Farbe (kleiner, heller, weiße Kennstreifen, Blinklicht).
- Es setzt sich knapp vor das Schiff auf dessen Bahn und legt 0,5 s nach dem Aufschließen und nach 14 s je eine Super-Kapsel
  direkt auf die Bahn (etwas langsamer als das Schiff, es fliegt von selbst hinein); erste Kapsel etwa 2,5 s nach dem Notruf.
  Inhalt nach Bedarf: fehlt etwas (Hülle < 70 %, Akku < 50 % oder gesperrt, Tank < 40 %, Rettungskapsel verbraucht),
  zuerst Super-Versorgung, sonst eine Super-Waffe (Ballistik oder Apex) und Super-Assistenz; nie zweimal dieselbe Sorte. Nebenbei feuert es alle 0,5 s
  eine Nadel auf den Gegner, nur bei guter Schusslinie. Treffer zählen für den Besitzer, die Nadeln treffen ihn nie.
- Nach 30 s fliegt es ab. Was es bis dahin nicht abwerfen konnte (etwa weil man gerade abgeschossen war), gibt es vor dem
  Abflug in jedem Fall ab: auf die eigene Bahn, wenn man in der Nähe ist, sonst frei ins Feld. Es hat 40 Hülle und lässt sich abschießen (Geschosse, Raketen, Druckwellen); dann platzt die
  restliche Ladung als Super-Kapseln frei, Punkte gibt es keine. Ist der Besitzer gerade abgeschossen, wartet es auf einer
  Kreisbahn. Test: `mayday.test.js`.

### Versorgung
- Ein Frachtschiff fliegt alle 15–25 s quer übers Feld und wirft 1–2 Kapseln ab, die in eine Umlaufbahn gehen.
- Kapseln nach Kategorien (Farbe und Rahmenform, kein Orange/Cyan wegen der Spielerfarben):
  | Kategorie | Farbe / Rahmen | Kapseln |
  |---|---|---|
  | Ballistik | Rottöne, Sechseck | Nadeln, Granaten, Streubomben, Minen (Anteil etwa 30 %) |
  | Apex | Dunkelrot, Sechseck | Raketen, Laser, Singularität (Anteil etwa 18 %) |
  | Versorgung | Grüntöne, abgerundetes Quadrat | Treibstoff (voll), Schildbatterie (voll), Reparatur (+30), Rettungskapsel (bringt eine neue) |
  | Spezial | Violett, Raute | Schild-Assistent (20 s), Ziel-Assistent (30 s) |
- **Super-Kapseln** (seit 29.11.): etwa 1 von 35 Kapseln. Wer den Frachter abschießt, bekommt mit 35 % Wahrscheinlichkeit
  eine Super-Kapsel als erste Kapsel der Ladung (gemessen insgesamt ≈ 45 %). Goldener Doppelrahmen um die Kategorieform,
  goldener Stern, funkelnde goldene Sternchen (ohne Leuchtscheibe), 1,3-mal so groß, Fanfare beim Abwurf, eigener Klang beim Einsammeln, keine Texteinblendung.
  | Super-Kapsel | Inhalt |
  |---|---|
  | Super-Ballistik (rot) | je eine Kapsel jeder Projektilwaffe (Nadeln, Granaten, Streubomben, Minen) |
  | Super-Apex (dunkelrot) | je eine Kapsel Raketen, Laser und Singularität |
  | Super-Versorgung (grün) | Hülle, Schild, Tank voll, Rettungskapsel wieder bereit |
  | Super-Assistenz (violett) | Schild-Assistent, Ziel-Assistent und Crash-Assistent |
  Computer-Gegner schätzen sie besonders. Im Testmenü lassen sie sich wie alle Kapseln abwerfen.
- Die Container am Frachter tragen dieselben Farben. Versorgung fasst seit 29.11. die früheren Kategorien Energie
  (gelb, Kreis) und Überleben (grün) zusammen.
- Einsammeln durch Berührung, nur ohne Schild. Kapseln verglühen in der Sonne, lassen sich wegschießen und verschwinden nach 20 s.
- Wird der Frachter abgeschossen, wirft er seine ganze Ladung ab.
- Kapseln werden nur im Abschnitt der Strecke abgeworfen, der höchstens 360 px von der Sonne entfernt ist, und
  kollidieren in den ersten 1,5 s nicht mit dem Frachter. So stoßen ihre Umlaufbahnen nicht an den Rand.
- Der Frachter ist ein modularer Raumfrachter (Gitterträger, Container, Kommandomodul, Triebwerk, Solarflügel).
  Abgeworfene Container fehlen sichtbar.
- Er hat die sechsfache Schiffsmasse und eine längliche Kollisionsform. Bei Zusammenstößen und Treffern wird er
  etwas weggedrückt, sein Autopilot bringt ihn wieder auf Reisegeschwindigkeit. Stöße sind weich (Elastizität 0,3).
- Die Schwerkraft gleicht er mit Steuerdüsen aus, deren Ausstoß man auf der sonnenzugewandten Seite sieht.

### Computer-Gegner
- Spielt nach denselben Regeln wie ein Mensch (gleiche Tasten, Physik und Ressourcen)
- Zielt mit vorausberechneten Flugbahnen unter Schwerkraft, schaltet den Schild vor Einschlägen ein,
  weicht der Sonne aus und hält eine Treibstoffreserve für Notmanöver
- Stufen unterscheiden sich in Reaktionszeit, Zielgenauigkeit, Feuerbereitschaft und Aufmerksamkeit
- Kapseln: Rookie und Kadett sammeln nur zufällig ein, Pilot und Ass rechnen Bahnen 4 s voraus und holen
  lohnende Kapseln mit kurzen Kurskorrekturen (nur wenn die neue Bahn nicht zu nah an die Sonne führt).
  Was lohnt, hängt vom Zustand ab: Reparatur bei wenig Hülle, Treibstoff bei leerem Tank usw.
- Munition: Rookie und Kadett nehmen immer die Spezialmunition, die sie haben. Pilot und Ass wählen nach Lage:
  Granate bei Gegner nahe der Sonne, mit Schild oder auf mittlere Distanz (nie zu nah), Nadeln auf Distanz oder
  gegen einen angeschlagenen Gegner, sonst Standard.
- Das Ass schießt ohne gute Schusslinie auf den Gegner auch auf den Frachter.
- Kadett, Pilot und Ass feuern Lenkraketen auf 200–700 px Distanz und wehren anfliegende Raketen mit dem Schild ab.
- Gefahrenvorschau 6 s: Führt die Bahn zu nah an die Sonne, gibt er Schub quer zur Sonne und nach außen.

### Statistik (seit 30.11.)
- Am Matchende eine Tabelle pro Spieler: Abschüsse (davon in die Sonne geschickt oder ausgetrickst), verbrauchte
  Schiffe (auch das Wrack nach der Rettungskapsel), Selbstzerstörungen, Trefferquote (Treffer pro Schuss), Lieblingswaffe
  (am meisten Schaden), gesammelte Kapseln; nur wenn vorgekommen: Rettungen, Laser (Treffer, Duelle), knappster überlebter
  Streifflug. Online zählt der Host, der Gast bekommt die Statistik mit dem Zustand.

### Optik und Sound
- Sternenhimmel, glühende Sonne mit Korona, Partikel für Antrieb, Funken, Rauch und Explosionen
- Schild als flimmernde Energieblase mit Blitzbögen, Wellen und Blitzen an der Einschlagstelle
- Sichtbarer Schaden: Farbe wird matter, Rauch und Funken
- Alle Sounds werden live erzeugt (Web Audio): metallisches Klicken am Schild (Granaten: Gong), Antrieb, Schüsse,
  Treffer, Explosionen, Knistern des Schilds
- Bahnvorschau (Taste B), seit 30.11. standardmäßig an (gilt für neue Browser; wer sie schon einmal umgeschaltet hat,
  behält seine Einstellung)
- Zu Beginn eines Matches steht 4 s lang unten blass „Pause: Esc oder P“ (online: „Esc: Menü …“)

### Steuerung
| | Spieler 1 | Spieler 2 |
|---|---|---|
| Schub | W | ↑ |
| Drehen | A / D | ← / → |
| Feuer | Shift links (Shift L) | Shift rechts (Shift R) |
| Schild | S | ↓ |
| Rettungskapsel | S doppelt tippen | ↓ doppelt tippen |
| Munition / Raketen wählen | Q | Enter |

Pause mit Esc oder P. Mit Bahnvorschau (B) wird die eigene Bahn rot, sobald sie in die Sonne führt. Bleibt sie länger als 1 s rot, piept es wie eine Einparkhilfe: gleich lange Pieptöne, immer lauter, je näher der Einschlag desto kürzer die Pausen, in den letzten 0,3 s ein Dauerton, bis zur Kurskorrektur. Unter dem Spielfeld zeigt ein Tastentest live, welche Tasten ankommen. In der Pause lassen sich
dort Tasten umbelegen, „Standardbelegung“ setzt alles zurück.

Gamepad (Standard-Belegung): Stick oder Steuerkreuz dreht, A/RT/Stick hoch = Schub, X/RB = Feuer, B/LB/LT = Schild
(doppelt tippen = Rettungskapsel), L3 + R3 (beide Sticks eindrücken) = Rettungskapsel, Y = Munition, Start = Pause/Weiter, Select = Bahnvorschau. In Menü und Pause wählt das
Steuerkreuz einen Knopf, A bestätigt, im Hauptmenü blendet B oder Start das Menü aus. Mit simuliertem Gamepad getestet,
mit echter Hardware noch von Hand zu prüfen.

## Version

Ganz unten auf der Seite steht „Version JJJJ-MM-TT.N“ (Datum und laufende Nummer des Tages). Sie wird bei jeder
Änderung an `Orbit-Duell.html` von Hand hochgezählt (Zeile mit `class="ver"`). So sieht man sofort, ob online
(orbit-duell.fly.dev) derselbe Stand läuft wie lokal.

## Online spielen

Ein Spieler ist **Host** (sein Browser rechnet das Spiel), der andere **Gast** (schickt nur seine Eingaben und zeigt,
was der Host schickt). Dazwischen sitzt ein kleiner Server (`server/`), der Räume mit 4-stelligem Code verwaltet und
Nachrichten weiterreicht. Er liefert auch das Spiel selbst aus. Jeder fliegt mit der Tastenbelegung, die im Hauptmenü
unter „Deine Tasten“ gewählt ist (W A S D oder Pfeiltasten), bzw. dem ersten Gamepad. Die Farbe ergibt sich aus der Rolle:
der Host fliegt Spieler 1 (blau), der Gast Spieler 2 (orange).

**Einladungslink:** Nach „Raum eröffnen“ zeigt das Spiel neben dem Code einen Link wie `https://orbit-duell.fly.dev/#ABCD`.
„Link teilen“ öffnet auf dem Handy das Teilen-Menü (WhatsApp usw.), am Computer heißt der Knopf „Link kopieren“ und legt
den Link in die Zwischenablage. Wer den Link öffnet, sieht „Einladung zu Raum ABCD“ und ist mit einem Klick auf
„Beitreten“ im Spiel. Der Link zeigt immer auf den Spielserver, auch wenn der Host die Datei lokal geöffnet hat.

**Anpassbarer Puffer:** Der Gast misst laufend, wie gleichmäßig die Zustände ankommen, und hält den Glättungspuffer so klein
wie möglich (55–250 ms statt fest 100 ms): bei stabiler Verbindung reagiert alles etwas schneller, bei wackeliger ruckelt
nichts. Den aktuellen Wert zeigt beim Gast das Online-Menü (Esc). Mit ausgeschalteter Vorhersage gilt wie früher fest 100 ms.
Lokal wackelige Verbindung nachstellen: `DELAY=40 JITTER=60 npm start` (zufällig bis zu 60 ms zusätzlich).

**Mitspieler weg:** Bricht die Verbindung des Gasts ab, bleibt der Raum offen. Der Host sieht im Dialog gleich Code und
Einladungslink. Tritt jemand wieder bei, startet ein neues Match (der alte Spielstand wird nicht fortgesetzt).

**Vorhersage beim Gast:** Ohne Hilfe sähe der Gast sein eigenes Schiff um den Netzweg plus 0,1 s Glättung verspätet.
Darum dreht er sein Schiff sofort mit den eigenen Tasten, und der eigene Schild erscheint sofort beim Drücken (wenn der
Akku laut Host reicht). Dazu nummeriert der Gast seine Eingaben, der Host meldet mit jedem Zustand zurück, bis zu welcher
Eingabe er gerechnet hat, und der Gast rechnet nur die noch unbekannte Drehung dazu und gleicht weich zum Host ab.
Ebenfalls sofort: Schubflamme und Triebwerksgeräusch, Klicken bei leerem Tank, Munitionswechsel (Anzeige und Klick)
und das Schussgeräusch (die Ereignisse des Hosts dazu sind als `own` markiert und werden beim Gast dann übersprungen,
sonst hörte man alles doppelt). Position, Bewegung, Geschosse, Treffer und Punkte entscheidet weiterhin allein der Host.
Kurze Tastendrücke (Feuer, Munition, Schild) merkt sich der Host bis zum nächsten Bild, damit sie nicht verloren gehen,
wenn Drücken und Loslassen gleichzeitig ankommen. Abschalten lässt sich die Vorhersage
im Testmenü („Online-Vorhersage“, wird gespeichert; das Testmenü ist online gesperrt, also vorher lokal umstellen).

Host und Gast müssen dieselbe Spielversion haben (Versionszeile unten im Menü). Sonst lehnt der Server den Beitritt ab
und beide sehen den Hinweis, die Seite neu zu laden. Darum nach jeder Änderung die Versionszeile hochzählen.

### Lokal testen (zwei Browserfenster auf einem Mac)

```bash
cd server
npm install        # einmalig, installiert die Websocket-Bibliothek ws
npm start          # Server läuft auf http://localhost:8080/
DELAY=40 npm start # wie oben, aber jede Nachricht wird 40 ms zurückgehalten (fühlt sich an wie eine weite Verbindung)
```

1. http://localhost:8080/ in **zwei Fenstern nebeneinander** öffnen (nicht zwei Tabs im selben Fenster: ein verdeckter
   Tab bekommt vom Browser keine Bilder mehr, dann steht beim Host das Spiel).
2. Fenster 1: **Online → Raum eröffnen**, Code ablesen.
3. Fenster 2: **Online → Raum beitreten**, Code eingeben, Enter.
4. Die Tastatur geht immer an das Fenster, das man zuletzt angeklickt hat. Zum Ausprobieren also abwechselnd klicken,
   oder ein Gamepad pro Fenster bzw. ein zweites Gerät im selben WLAN verwenden: dort `http://<IP-des-Macs>:8080/`
   öffnen (IP unter Systemeinstellungen → WLAN → Details; macOS fragt beim ersten Mal, ob Node Verbindungen annehmen darf).

Die Seite kann auch weiterhin direkt als Datei geöffnet werden; dann steht im Online-Menü als Server
`ws://localhost:8080`, das Feld lässt sich ändern.

### Auf Fly.io veröffentlichen

Einmalig: `brew install flyctl` und `fly auth login`. Dann im Hauptordner:

```bash
fly apps create orbit-duell      # Name muss weltweit frei sein, sonst anderen wählen und in fly.toml bei app eintragen
fly deploy --ha=false            # genau eine Maschine, die Räume liegen im Speicher
fly open                         # öffnet https://orbit-duell.fly.dev/
```

Danach öffnen beide die Fly-Adresse und gehen auf **Online**. Die Maschine schläft, wenn niemand verbunden ist, und wacht
beim ersten Aufruf auf (dauert dann ein paar Sekunden). Neue Fassung veröffentlichen: wieder `fly deploy --ha=false`.

### Grenzen (Stand Phase 2)

- Der Gast sieht das Spiel etwa 0,1 s plus Netzlaufzeit verzögert; auch sein eigenes Schiff reagiert entsprechend später.
- Das Fenster des Hosts muss sichtbar bleiben (Browser halten verdeckte Seiten an).
- Bricht die Verbindung ab, ist die Partie vorbei; ein Wiederverbinden gibt es noch nicht.
- Viele Geschosse machen die Nachrichten größer (ca. 2 KB bei 10, ca. 15 KB bei 100 Geschossen, 20-mal pro Sekunde).

## Grundsatz für die Computer-Stufen

Schwächere Stufen machen das Richtige seltener, aber nie gar nicht: Verhalten wird über Wahrscheinlichkeiten je Stufe
gesteuert, damit auch der Rookie gelegentlich richtig reagiert.

## Testmenü (geheim)

Im Pausenmenü gibt es ein verstecktes Testmenü. Freischalten mit `#debug` am Ende der Artefakt-Adresse
oder indem man in der Pause „debug“ tippt. Darin: Kapsel jeder Art direkt vor dem gewählten Schiff abwerfen,
Frachter rufen, Schiff voll ausrüsten (Vorrat, Hülle, Tank, Schild, Rettungskapsel), Gegner ohne Punkte zerstören,
Punkte auf 0, Unverwundbarkeit und Zeitlupe (halbe Geschwindigkeit). Solange Unverwundbarkeit oder Zeitlupe aktiv ist,
zeigt oben ein „TEST“-Abzeichen.

## Tests

Im Ordner `tests/` liegen automatische Tests, die das Spiel ohne Bildschirm laufen lassen und Regeln, Physik und
Computer-Gegner prüfen, dazu ein Screenshot-Werkzeug. Einrichten mit `cd tests && npm install`, ausführen mit
`node tests/run-all.js` (oder `quick`). Details und Arbeitsablauf in [tests/README.md](tests/README.md).

## Anpassen

Die wichtigsten Werte stehen als Konstanten am Anfang des Skripts, zum Beispiel `THRUST`, `ROT`, `SPIN_KICK`,
die `FUEL_…`-Werte, die Munitionstabelle `AMMO`, die Kapseltabelle `CAPS` und die Computer-Stufen `DIFF`.
Ein neuer Munitionstyp ist eine weitere Zeile in `AMMO`.

## Offene Punkte

Was als Nächstes kommt, Ideen und Dinge, die noch von Hand zu prüfen sind, stehen in [TODO.md](TODO.md).
