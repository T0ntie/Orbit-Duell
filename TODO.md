# Orbit-Duell – offene Punkte

Stand 29.11.2026. Phase 1 (Umbau) und Phase 2 (Online über Relay-Server, Einladungslink) sind fertig und auf master.
Spielideen ohne Netzbezug stehen weiter im README unter „Nächste Schritte“.

## Phase 3: Online ausbauen

Reihenfolge ist Absicht: Erst wenn der Server rechnet, lohnt sich die Vorhersage, und erst dann mehr Spieler.

1. **Physik auf den Server.** Die Spielrechnung läuft auf dem Fly-Server statt im Browser des Hosts.
   Vorteile: Der Host hat keinen Vorteil mehr und kann nicht schummeln, sein Fenster darf verdeckt sein,
   und beide Spieler sind gleich weit vom Spiel entfernt. Dafür muss die Spiellogik aus Orbit-Duell.html
   in ein Modul, das Browser und Node gemeinsam nutzen. Die bit-genauen Fingerabdrücke (tests/trace.js)
   sichern das Herauslösen ab.
2. **Vorhersage fürs eigene Schiff.** Das eigene Schiff reagiert sofort auf die eigenen Tasten
   und wird mit dem Server-Stand abgeglichen. Heute reagiert es beim Gast etwa 0,1 s plus Netzlaufzeit zu spät.
3. **Mehr Spieler und Lobby.** Das Spiel kann schon N Schiffe. Es fehlen eine Liste offener Räume zum Beitreten
   ohne Code, ein Raum für 3 oder 4 Spieler, Farben und Anzeigeleiste für mehr als zwei, und ein Start durch den Host,
   wenn alle da sind.
4. **Größere Karte.** Für mehr Spieler ist mehr Platz nötig, also eine Kamera, die mitfährt oder herauszoomt.
   Heute ist das Spielfeld fest 1200 × 800.
5. **Wiederverbinden.** Bricht die Verbindung kurz ab, kommt man in dieselbe Partie zurück, statt dass sie endet.
6. **Touch-Steuerung** für Handy und Tablet, mit Knöpfen am Bildschirmrand. Bisher gibt es bewusst keine.
7. **Google Fonts lokal einbetten** (Chakra Petch als Datei mitliefern). Dann lädt die Seite nichts mehr von Google,
   und der Hinweis im Datenschutztext kann weg.

## Kleinere offene Punkte

- **Testmenü online:** Bisher ist es online nicht erreichbar, weil es dort keine Pause gibt.
  Vorschlag: nur für den Host, nur mit `#debug` in der Adresse, mit sichtbarem „TEST“ bei beiden Spielern. Noch offen, ob gewünscht.
- **Raketen-Werte prüfen:** Treibstoff 5 s, Schaden 35, 3 pro Kapsel, Vorrat 6, Kapsel häufiger. Das ist ein erster Wurf,
  und nach ein paar Partien wird entschieden, ob sie zu stark sind.
- **Einladungslink am Handy prüfen:** Das Teilen-Menü (z. B. WhatsApp) ist nur am Computer getestet,
  dort mit „Link kopieren“.
- **Nachrichtengröße:** Bei vielen Geschossen werden die Zustandsnachrichten groß (ca. 15 KB bei 100 Geschossen,
  20-mal pro Sekunde). Abhilfe wären nur Änderungen senden oder ein kompakteres Format. Das wird mit Punkt 1 ohnehin neu gebaut.
- **Wackelige Tests:** Die statistischen Tests „Rettungsquote“ (eject) und „Autopilot“ (supply) schlagen gelegentlich fehl.
  Mit fester Zufallszahl oder mehr Durchläufen wären sie stabil.
- **Von Hand zu prüfen** (aus dem README): Sound (Granate, Streubombe, Minen, Ausstieg, Lautstärke der Demo),
  Leistung bei vielen Objekten, Spielgefühl der Computer-Stufen gegen Menschen.
