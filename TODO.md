# Orbit-Duell – offene Punkte

Stand 29.11.2026. Phase 1 (Umbau) und Phase 2 (Online über Relay-Server, Einladungslink) sind fertig und auf master,
ebenso die Vorhersage beim Gast (28.11.) und das neue Punktesystem (29.11.).
Spielideen ohne Netzbezug stehen weiter im README unter „Nächste Schritte“.

## Als Nächstes

1. **Anzeige von Hülle, Schild und Tank verständlicher machen.** Heute sind es dünne, dezente Bögen am Schiff
   (links Hülle, rechts Schild, unten Tank), die nur bei Treffern oder niedrigem Stand hell werden. Ideen, kombinierbar:
   Balken mit Symbol oben in der Anzeigeleiste; deutlichere Bögen in eigenen Farben mit sichtbarem leeren Teil;
   Warnung „Schild leer“; Treffer-Nachlauf am Hüllenbalken. Offen: Was genau stört am meisten?
2. **Echte Partie mit zwei Laptops über Fly.io** mit Vorhersage und neuer Punkteregel. Bei `DELAY=40`/`60` lokal „ganz ok“.
   Falls Schüsse dann noch zu spät wirken: Platzhalter-Kugel beim Gast, oder das Schussgeräusch nur bei kleiner
   Verzögerung sofort abspielen.
3. **Zeitlimit als Option** (z. B. 5 Minuten, danach entscheidet der nächste Abschuss), falls Partien trotz neuer
   Punkteregel zu lang dauern.

## Spielbalance und neue Ausrüstung (Ideen vom 29.11.)

1. **Crash-Assistent** (neue lila Ausrüstung, wie Schild-Assistent und Ziel-Assistent): Ist das Schiff auf Sonnenkurs
   (rote Bahn, Warnpiepen), bringt ihn kurz vor dem Aufprall ein Sonderschub in eine sichere Umlaufbahn.
   **Entschieden:** nicht zeitlich begrenzt, rettet genau einmal, danach ist er verbraucht und muss neu gesammelt werden
   (Ausnahme von der Regel „lila wirkt auf Zeit“). Baut auf der Sonnenwarnung und der Bahnberechnung der Rettungskapsel auf.
   Vorschlag: sichtbarer kurzer Schub (~0,3 s) mit großer Flamme und eigenem Klang, ohne Treibstoff.
   Name: Crash-Assistent (entschieden), „Notschub“ ist das, was er tut.
2. **Erkennungszeichen für den Crash-Assistenten** (Schild-Assistent und Ziel-Assistent haben ihres schon, siehe Erledigt).
   Idee: kleines Düsensymbol am Heck. Dann braucht der Easy-Mode keine eigene Darstellung.
3. **Easy-Mode / Assistenz pro Spieler** (entschieden: pro Spieler): Wer will, spielt dauerhaft mit Schild-Assistent,
   Ziel-Assistent und Crash-Assistent, damit schwächere gegen stärkere Spieler bestehen. Online stellt jeder für sich ein,
   der Gegner sieht es an den Erkennungszeichen. Offen: Ist das zu stark, braucht es Stufen? Was passiert mit lila
   Kapseln, die man schon dauerhaft hat (verbrauchter Crash-Assistent wird nachgefüllt?)
4. **Super-Kapseln** (seltener als alle anderen, „besser als lila“), jeweils eine Kombination einer Kategorie:
   - **Super-Waffe:** von jeder Munitionssorte eine Kapsel auf einmal.
   - **Super-Versorgung:** Hülle, Schild, Tank voll und eine neue Rettungskapsel.
   - **Super-Assistenz:** Schild-Assistent, Ziel-Assistent und Crash-Assistent zusammen.
   Erkennbar an goldenem Doppelrahmen um die bekannte Kategorieform, Funkeln, etwas größer, eigener Fanfaren-Ton beim
   Abwurf (keine Texteinblendung). Seltenheit etwa 1 von 30–40 Kapseln (ca. alle 5 min), keine Begrenzung auf eine im
   Feld. Wer den Frachter abschießt, hat eine deutlich höhere Chance auf eine Super-Kapsel.
5. **Hilfs-Frachter für den Zurückliegenden** (Idee, eigens zu überlegen): Liegt ein Spieler deutlich zurück, bringt
   ein eigener Frachter eine Super-Kapsel gezielt in seine Nähe. Bewusst getrennt von der normalen Super-Kapsel-Regel.

## NPCs (Ideen, noch nichts entschieden)

Ziel: etwas Überraschendes, kein weiterer Computer-Gegner. Soll mit Schwerkraft, Schild, Kapseln und Frachter spielen.

- **Parasit („heiße Kartoffel“):** heftet sich an das erste Schiff in der Nähe und saugt Treibstoff und Schildakku ab.
  Loswerden durch Sonnennähe, Rammen des Gegners (springt über) oder Rettungskapsel. Favorit.
- **Elster:** Alien-Sammler schnappt Kapseln, Wrackteile und Minen weg, seine Ladung wächst sichtbar. Wer ihn abschießt
  (er hat einen Schild), bekommt alles. Favorit.
- **Wanderer:** riesiges Wesen mit eigener Schwerkraft zieht durchs Feld und bringt alle Bahnen durcheinander.
- **Wächter:** neutral, verfolgt, wer ihn beschießt; man kann ihn auf den Gegner lenken.
- **Ausgleicher:** greift immer den Führenden an.

## Online ausbauen

Neue Reihenfolge (entschieden 28.11.): Die Physik bleibt vorerst beim Host, siehe „Entschieden“.

1. **Mehr Spieler (3–4) und Warteraum.** Das Spiel kann schon N Schiffe, die Vorhersage arbeitet pro Spieler.
   Es fehlen: mehr Plätze pro Raum im Server; ein Warteraum beim Host mit Spielerliste und „Starten“; Weiterspielen,
   wenn einer geht; Farben und Anzeigeleiste für mehr als zwei; Regeln jeder gegen jeden.
   Offene Fragen: Einstieg mitten ins Match? Leere Plätze mit Computer-Gegnern füllen?
   Später vielleicht eine Liste offener Räume zum Beitreten ohne Code.
2. **Karten mit mehreren Himmelskörpern** (zwei Sonnen, Sonne mit Mond …), zuerst in der heutigen Feldgröße.
   Die Schwerkraft auf eine Liste umzustellen ist leicht. Aufwendig ist alles, was „eine Sonne in der Mitte und stabile
   Kreisbahnen“ annimmt: Start und Rückkehr, Bahn der Rettungskapsel, Frachter und Kapselabwurf, Computer-Gegner,
   Ersatzschiff, Nadeln in der Umlaufbahn, Sonnenwarnung. Einstieg: Sonne mit kleinem Mond.
3. **Größere Karte.** Kamera pro Spieler, Radar bzw. Minikarte, Pfeile am Rand, größerer Sternenhimmel.
   Lokal zu zweit: gemeinsame Kamera, die herauszoomt. Heute ist das Spielfeld fest 1200 × 800.
4. **Wiederverbinden mit Spielstand.** Heute bleibt der Raum offen und Code und Link stehen im Dialog, ein
   Wiedereinstieg startet aber ein neues Match.
5. **Hinweis beim Host, wenn sein Tab im Hintergrund ist.** Dann steht das Spiel für alle.
6. **Touch-Steuerung** für Handy und Tablet, mit Knöpfen am Bildschirmrand. Bisher gibt es bewusst keine.
7. **Google Fonts lokal einbetten** (Chakra Petch als Datei mitliefern). Dann lädt die Seite nichts mehr von Google,
   und der Hinweis im Datenschutztext kann weg.
8. **Physik auf den Server** (zurückgestellt). Lohnt sich erst bei Lobby mit mehreren Spielern oder wenn Partien den
   Abgang des Hosts überleben sollen. Dafür muss die Spiellogik in ein Modul, das Browser und Node gemeinsam nutzen;
   die Fingerabdrücke (tests/trace.js) sichern das ab.

## Kleinere offene Punkte

- **Raketen-Werte prüfen:** Treibstoff 5 s, Schaden 35, 3 pro Kapsel, Vorrat 6, Kapsel häufiger. Das ist ein erster Wurf,
  und nach ein paar Partien wird entschieden, ob sie zu stark sind.
- **Einladungslink am Handy prüfen:** Das Teilen-Menü (z. B. WhatsApp) ist nur am Computer getestet,
  dort mit „Link kopieren“.
- **Nachrichtengröße:** Bei vielen Geschossen werden die Zustandsnachrichten groß (ca. 15 KB bei 100 Geschossen,
  20-mal pro Sekunde). Abhilfe wären nur Änderungen senden oder ein kompakteres Format. Wird bei mehr Spielern wichtiger.
- **Wackelige Tests:** Die statistischen Tests „Rettungsquote“ (eject) und „Autopilot“ (supply) schlagen gelegentlich fehl.
  Mit fester Zufallszahl oder mehr Durchläufen wären sie stabil.
- **Von Hand zu prüfen** (aus dem README): Sound (Granate, Streubombe, Minen, Ausstieg, Lautstärke der Demo, neuer
  Klang für Raketen am Schild), Leistung bei vielen Objekten, Spielgefühl der Computer-Stufen gegen Menschen.
- **Alte Branches aufräumen:** `online` und `vorhersage` sind in master enthalten und können weg.

## Erledigt

- [x] **Namen vereinheitlicht** – 29.11. Lila heißt jetzt „Assistenz-Systeme“: Schild-Assistent (früher Auto-Schild),
  Ziel-Assistent (früher Zielhilfe), dazu kommt der Crash-Assistent. „Schleudersitz“ gibt es nicht mehr, alles heißt
  Rettungskapsel: Man löst die Rettungskapsel aus, treibt in ihr, und eine grüne Rettungskapsel bringt eine neue.

- [x] **Granaten stärker** – 29.11. Alle 0,5 s statt 1,1 s (erst 0,7 s, nach Test nochmal schneller), 8 pro Kapsel
  statt 6, Vorrat 16 statt 12, höchstens 8 gleichzeitig im Feld. Nach ein paar Partien prüfen: zu viel Rückstoß oder
  Kettenreaktionen?
- [x] **Kategorien zusammengelegt** – 29.11. Energie (gelb) und Überleben (grün) sind jetzt eine Kategorie
  „Versorgung“: grün mit Quadrat, je Kapsel ein eigener Grünton (Treibstoff, Schildbatterie, Reparatur, Rettungskapsel).
  Drei Kategorien: Waffen (rot, Sechseck), Versorgung (grün, Quadrat), Spezial (violett, Raute).
- [x] **Assistenzsysteme sichtbar** – 29.11. Schild-Assistent: feiner, kreisender gestrichelter Ring um das Schiff (blass bei
  leerem oder gesperrtem Akku); Ziel-Assistent: Zielmarkierung wie bisher. Das allgemeine Lila-Leuchten ist weg.
- [x] **Vorhersage fürs eigene Schiff (Gast)** – 28.11. Drehen und Schild sofort, ebenso Schubflamme und Triebwerk,
  Klicken bei leerem Tank, Munitionswechsel und Schussgeräusch. Position, Geschosse, Treffer und Punkte bleiben beim
  Host. Abschaltbar im Testmenü („Online-Vorhersage“). Funktioniert ohne Physik auf dem Server.
- [x] **Kurze Tastendrücke gehen online nicht mehr verloren** (Host merkt sie sich bis zum nächsten Bild) – 28.11.
- [x] **Anpassbarer Glättungspuffer** beim Gast (55–250 ms statt fest 100 ms), Anzeige im Online-Menü – 28.11.
- [x] **Testoptionen für den Server:** `DELAY` und `JITTER` stellen lokal eine weite bzw. wackelige Verbindung nach – 28.11.
- [x] **Raketen zerschellen am Schild** ohne Schaden und mit eigenem Klang, statt heftig abzuprallen – 28.11.
- [x] **Menükarte scrollt**, wenn das Spielfeld zu niedrig ist (z. B. zwei Fenster nebeneinander) – 28.11.
- [x] **Dialog „Mitspieler ist weg“ zeigt Raumcode und Einladungslink** zum Wiedereinstieg – 28.11.
- [x] **Punktesystem** – 29.11. Selbstzerstörung kostet keinen Punkt mehr. Wer in den 5 s davor nachgeholfen hat
  (getroffen, weggestoßen, gerammt), bekommt ihn. Meldungen nennen den Hergang („… schickt … in die Sonne“).
- [x] **Rettungskapsel erfriert statt Sauerstoff**, und jeder Eingriff des Gegners während der Kapselzeit
  (Kapsel getroffen, Ersatzschiff abgeschossen) bringt ihm den Punkt – 29.11.

## Entschieden

- **Testmenü online:** Es bleibt online gesperrt, damit niemand schummeln kann. Lokal geht es weiter über die Pause oder
  mit `#debug` in der Adresse.
- **Physik bleibt vorerst beim Host** (28.11.). Für zwei Spieler reicht das. Die Verzögerung beim Gast wird mit der
  Vorhersage aufgefangen. Realistisch für Österreich ↔ Frankfurt sind etwa `DELAY=20–40`.
- **Bewusst nicht vorhergesagt:** Position und Bewegung (Gummiband-Effekt bei Treffern), Geschosse (Geisterschüsse),
  Rettungskapsel.
- **Arbeitsweise:** Kleine Änderungen direkt auf master, je ein Commit nach grünen Tests. Eigene Branches nur bei
  größeren Umbauten.
