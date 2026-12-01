# Orbit-Duell – offene Punkte

Stand 29.11.2026. Phase 1 (Umbau) und Phase 2 (Online über Relay-Server, Einladungslink) sind fertig und auf master,
ebenso die Vorhersage beim Gast (28.11.) und das neue Punktesystem (29.11.).
Alle offenen Punkte und Ideen stehen hier, das README beschreibt nur das fertige Spiel.

## Als Nächstes (Übergabe 30.11. abends)

**Offener Branch `schwerkraft`** (nicht in master): Schwerkraft als Liste von Quellen und **Singularität als erste
spielbare Fassung (Version 2026-11-30.12), auch online fertig**. Alle Tests grün, neue Tests `sing.test.js` und
`singonline.test.js`. Fingerabdruck: mit
Singularitäts-Kapsel auf Gewicht 0 identisch zu master (klassisches Spiel unverändert).

**Angespielt (30.11. abends, Gernot):** Funktioniert. Extreme Schwerkraft und starke Druckwelle machen das Spiel deutlich
lustiger. Beim Kollaps lässt sich die Wurfrichtung mit Drehen und vollem Schub gut steuern (leicht außermittig →
genau in diese Richtung). Wirklich gefährlich ist nur: festsitzen und beschossen werden – so gewollt. Laser werden
stark gebogen, sieht sehr cool aus. Optik noch etwas „lame“ → später überarbeiten.
Danach umgesetzt (.11): 2 pro Kapsel / Vorrat 4, Verschlungenes wird beim Kollaps ausgespuckt, Laser-Eigentreffer.

**Nächster Schritt (1.12.): Computer-Gegner und Singularität.** Stand heute: Sie rechnen ihre Bahnen mit grav(), spüren
die Anziehung also beim Zielen und Kapsel-Anflug mit, wissen aber nichts von der Singularität. Sie setzen sie nie ein
(botAmmo kennt sie nicht, capValue 0), erkennen nur die Sonne als Gefahr und reagieren gefangen nicht besonders.
Geplant (je nach Stufe Rookie … Ass abgestuft):
1. **Meiden:** möglichst nicht direkt hineinfliegen (Fangzone in die Gefahrenerkennung `B.danger`, ausweichen wie bei
   der Sonne). Klargestellt 30.11.: „bewusst eingesetzte Waffe, Pech“ galt nur für die Assistenz-Systeme.
2. **Einsetzen:** absetzen, wenn der Gegner in ~2–4 s nahe an die Absetzstelle kommt oder gerade nah dran ist (Rookie selten
   und planlos, Ass gezielt); Kapselwert, damit Pilot und Ass sie anfliegen.
3. **Gefangen:** Schild gegen Beschuss; Pilot/Ass drehen sich kurz vor dem Kollaps so, dass Schub sie weg von der Sonne
   schleudert. Rettungskapsel ist kein gezielter Ausweg (siehe unten), also nicht gezielt einsetzen.

**Entschieden 1.12. (Gernot hat es ausprobiert):** Rettungskapsel in der Singularität bleibt, wie sie ist. Kapsel und
Wrack bleiben gefangen (die Kapsel wird ~14 px neben dem Kern auf die Sonnenbahn gesetzt und von der Schwerkraft
gehalten) und werden beim Kollaps mit Wucht herausgeschossen; das Rettungsschiff erwischt die schnelle Kapsel kaum.
Spektakulär, passt. Keine Sperre, kein gezielter Ausstoß.
Zum Beobachten: Wer Dauerfeuer auf einen Gefangenen gibt, macht die Druckwelle stärker (+25 je Verschlungenem) und
bekommt Verschlungenes zurück (rundum verteilt, also wenig in seine Richtung). Falls Draufhalten zu billig wirkt: das
Verschlungene in die Richtung zurückschleudern, aus der es kam.
4. **Ausnutzen:** auf einen Gefangenen draufhalten (stehendes Ziel).
Außerdem offen: Optik aufwerten, Drall beim Wegschleudern (online prüfen), Wurmloch bei zwei Singularitäten (ob und
wie: offen). Übernahme in master: Gernot entscheidet (vor oder nach den Computer-Gegnern).

**Vereinbart 30.11. abends:** Kein neuer Knopf und keine Regler im Testmenü (nur die neue Kapsel, kommt automatisch).
Name „Singularität“ (deutsch). Inventar 2 Plätze, Kapsel bringt 1. Startwerte hat Claude gewählt, siehe Abschnitt unten.

**Arbeitsweise (Lehren aus diesem Chat)**
- Tests auf dem Mac in Gruppen laufen lassen (Zeitgrenze ~3 min): `ls tests/*.test.js` ohne `bots`, in drei Gruppen,
  `bots.test.js` allein (~110 s). Ergebnis prüfen, erst dann committen.
- Reine Umbauten mit Fingerabdruck absichern: `git show master:Orbit-Duell.html > "Claude outputs/master.html"`,
  dann `node tests/trace.js "Claude outputs/master.html"` und `node tests/trace.js Orbit-Duell.html` vergleichen (~70 s).
- Keine Sicherungskopien nach /tmp und zurück (dort lag eine fremde alte Datei, hat einmal die Spieldatei überschrieben).
- Versionszeile bei jeder Änderung hochzählen; sie ist jetzt auch die Spielversion für die Online-Prüfung.
- Optik-Prüfung: Datei per `device_stage_files` in den Container, `tests/screenshot.py` (Playwright, Chrome vorhanden).
  Bilder nur, wenn nötig (Token).
- Neue Chats pro Thema, damit der Verlauf kurz bleibt.

## Spielbalance und neue Ausrüstung (Ideen vom 29.11.)

Alles aus diesem Abschnitt ist erledigt, siehe unten.

## Laser (fertig, in master seit 29.11.)

Neue Waffe aus einer roten Laser-Kapsel. Grundidee: Ziel erfassen, aufladen, Blitz. Je länger man lädt, desto stärker,
aber desto größer das Risiko, das Ziel zu verlieren.

**Entschieden**
- Kein Dauerstrahl, sondern ein Blitz nach Erfassung und Laden.
- Bedienung: Feuer **halten** = erfassen und laden, **loslassen** = Blitz. (Halten ist unproblematisch, an einer Tastatur
  wie übers Netz; das Loslassen kommt online mit der Netzverzögerung an.)
- Der Laser führt selbst nach (Toleranzwinkel), kein eigenes Assistenz-Item. Der Ziel-Assistent vergrößert den Winkel.
- Licht wird von der Schwerkraft gebogen, bewusst stark übertrieben (real wäre es winzig).
- Zielen und Erfassen bewirken nichts. Der Einschlag stößt das Ziel weg (je voller die Ladung, desto stärker; voller Blitz
  etwa wie eine Granaten-Druckwelle, dazu Taumeln). Kein Rückstoß für den Schützen.
- Ziel verloren während des Ladens: Ladung verpufft (Zischen), der Schuss aus der Kapsel ist verbraucht.
- Der Blitz ist kein fliegendes Geschoss, sondern ein Strahl, der im Moment des Loslassens auf einmal berechnet wird
  (gebogen, bis zum ersten Treffer). Der Schild muss in genau diesem Moment an sein.
- Schild spiegelt den Blitz mit halber Wucht (Einfallswinkel = Ausfallswinkel, die andere Hälfte schluckt der Schild).
  Weil meist fast senkrecht getroffen wird, geht der Rest oft direkt zum Schützen zurück. Trifft der gespiegelte Strahl
  den Angreifer, zählt das als Treffer des Verteidigers (Punkt, falls er dabei zerstört wird).
- Der Erfasste hört einen Warnton, der mit der Ladung schneller wird.
- Überhitzen: Ist die Ladung voll, beginnt eine Hitzephase (Zielstrahl flackert rot, Alarm wird schneller). Loslassen darin
  gibt den vollen Blitz. Wer zu lange wartet, dem explodiert der Laser am eigenen Schiff (Schaden, Stoß, Schuss weg);
  zählt als Selbstzerstörung (kein Punktabzug, außer der Gegner hat nachgeholfen).
- Erfasst werden nur gegnerische Schiffe (auch in der Rettungskapsel: Blitz kostet Wärme). Frachter, Hilfsschiff,
  Raketen, Minen und Kapseln ignoriert der Strahl. Nur die Sonne blockt (biegt sich der Strahl hinein, ist die Erfassung weg).

**Parameter (Startwerte zum Tunen)**
| Parameter | Wert |
|---|---|
| Nachführ-Toleranz | ±14° (mit Ziel-Assistent ±28°; vorher ±10° / ±20°) |
| Erfassungszeit bis „gesperrt“ | 0,6 s ununterbrochen |
| verziehener Aussetzer | bis 0,15 s außerhalb der Toleranz |
| Schaden bei Sperre (sofort loslassen) | 5 (vor allem Unterbrecher: jeder Treffer wirft den Gegner zurück) |
| Schaden in der Ladephase | 5 + 20 · k² (k = 0 … 1 über 2,5 s): 8 nach 1 s, 18 nach 2 s, 25 am Ende |
| Ladezeit bis voll | 2,5 s nach der Sperre |
| Abkühlen nach dem Blitz | 1,5 s |
| Drehen beim Erfassen/Laden | halbe Geschwindigkeit |
| Blitze pro Kapsel / Vorrat | 3 / 6 (Statusbalken in Segmenten) |
| Biegung durch die Sonne | Schwerkraft abgeschwächt, Strahl als sehr schnelles Teilchen gerechnet |
| Stoß beim Einschlag | bis etwa Granaten-Druckwelle (120 px/s) bei voller Ladung, anteilig weniger |
| Hitzephase bei voller Ladung | 1,5 s, danach Explosion am eigenen Schiff: 25 Schaden plus Stoß |
| Schaden in der Hitzephase | springt auf 40, dann 40 + 80 · h² (h = 0 … 1 über 1,5 s): 49 nach 0,5 s, 76 nach 1 s, 110 nach 1,4 s. Stoß wächst mit (voll bei 60) |
| Signal letzte 0,3 s | unmissverständlich (Dauerton oder Flackern), Strahl immer greller und röter |

**Online-Fairness (beobachten)**
- Ist der Gast Verteidiger, sieht er seinen Schild sofort (Vorhersage), der Host aber 20–40 ms später. In knappen Fällen
  fühlt sich ein Treffer trotz Schild unfair an. Entschärfung bei Bedarf: kurze Entladung (~0,15 s) zwischen Loslassen und
  Einschlag, der Schild zählt im ganzen Fenster. Plan: erst lokal ohne Entladung testen, dann online mit `DELAY=40`.

**Entschieden (30.11.)**
- Loslassen vor der Sperre kostet nichts.
- Reichweite bis zum Rand.

**Fertigstellung in drei Schritten**
1. ✅ Computer-Gegner (Version .6): wählen den Laser auf mittlere Distanz (Neigung je Stufe), laden bis zu einem gewürfelten
   Ziel (Rookie 0–0,6 s nach der Sperre, Kadett 0,5–2, Pilot 1,8–3,1, Ass 3,3–3,8 s, also tief in der Hitzephase) und lassen
   immer vor dem Überhitzen los. Hat das Ziel den Schild oben, warten Pilot und Ass, bis er unten ist. Abwehr: beim Erfassen
   quer ausweichen, nach der Sperre den Schild zum vermuteten Blitz heben (Ass hält ihn in der ganzen Hitzephase oben,
   Rookie rät). Trifft der Zielstrahl auf einen Schild, sprühen Funken. Tests: `laserbot.test.js`.
   Nachtrag (Version .7/.8): Zielstrahl wird am Schild schon sichtbar gespiegelt. Strahlen und Ringe in der Farbe des
   Schützen (Erfassen blasser, Hitze zunehmend rot). Laser-Duell: erfassen sich beide, treffen sich die Strahlen an einem
   knisternden Kontaktpunkt, der zum schwächer Geladenen wandert; jeder Treffer (Geschoss, Druckwelle, Rammen,
   Laserblitz) wirft den Laser auf Anfang zurück, Sperre und Ladung weg, der Schuss bleibt (wer zuerst schießt, gewinnt;
   Pilot und Ass schießen im Duell sofort). Verpuffen (Schuss weg) nur noch bei verlorenem Ziel und eigenem Schild. Spiegeltreffer: Blitz kräftig gezeichnet, Ring ums
   Schiff, Hinweis „Eigener Blitz zurück!“. Ziel-Assistent mit Laser: gestrichelte Vorschau des (gebogenen) Strahls.
   Schild-Assistent: hebt den Schild in der Hitzephase eines Lasers, der uns gesperrt hat (nicht in der Ladephase);
   bleibt aus, solange man selbst den Laser erfasst oder lädt.
   Laser-Pause für Computer-Gegner bewusst weggelassen (mit 3 Schuss pro Kapsel vermutlich unnötig), bei Bedarf nachrüsten.
2. Online (Version .13): Laserzustand gehört zum Schiff und kommt mit jedem Zustandspaket, Blitz und Töne als Ereignisse.
   Die Drehvorhersage des Gasts kennt jetzt das halbe Drehtempo beim Laden (vorher ~6° Überdrehen und Zurückziehen pro
   Korrektur), der eigene Zielstrahl des Gasts wird aus der vorhergesagten Nase gezielt. Lade- und Warnton kommen beim
   Gast mit der Netzverzögerung (bewusst nicht vorhergesagt: bei verlorenem Ziel wären die Töne sonst falsch).
   Test: `laseronline.test.js` (DELAY=60). Offen: von Hand mit `DELAY=40` das Schild-Timing für den Gast prüfen,
   bei Bedarf Entladefenster (~0,15 s).
3. ✅ Einbau (Version .15): Laser-Kapseln vom Frachter (Gewicht 10), Laser in der Super-Waffe (.12), Regeltext, README.
   Noch offen: wackelige Tests `predict` („Host hat den Schuss abgegeben“) und `sunwarn` („Pausen werden kürzer“).

## Gravity Bomb (Idee vom 30.11.)

Kleinerer Einstieg in mehrere Schwerkraftquellen, ohne Karten-Umbau. Seltene neue Waffe: ein unheimliches schwarzes Ding,
das ein Schiff absetzt. Es hängt starr im Raum (keine Umlaufbahn, bewegt sich nicht) und wird langsam zu einem immer
stärkeren Schwerkraftfeld (z. B. 10 s Wachsen, kurz halten, dann Kollaps mit Stoß nach außen). Reichweite begrenzt.

- **Wirkt wie ein kleines schwarzes Loch.** Außen nur Schwerkraft (ehrliche Physik: Schiffe werden abgelenkt und
  herumgeschleudert, stürzen aber nicht hinein, nur bei direkter Bahn auf den Kern; das Wachsen kann sie einfangen).
- **Ereignishorizont = Fangzone:** innen starke Reibung, wächst mit der Bombe. Wer hineingerät, stirbt nicht, sondern wird
  festgehalten (Drehen, Schild, Schießen gehen noch). Reibung **nur für Schiffe** (vielleicht Kapseln): Geschosse spüren
  nur die Schwerkraft, werden zur Mitte gezogen und dabei beschleunigt, rasen also genau durch den Gefangenen
  (Schaden hängt am Aufprall-Tempo). Gefangen = Zielscheibe, der Schild wird entscheidend, eigene Schüsse kommen zurück.
- Ausweg: Kollaps der Bombe; solange sie jung ist, mit vollem Schub; Rettungskapsel; Wurmloch.
- **Zwei Bomben gleichzeitig** (nicht „gleichzeitig gelegt“, sondern gleichzeitig vorhanden) → Wurmloch zwischen ihnen,
  Gefangene werden am anderen Ende ausgespuckt. Vorschlag: eine Kapsel enthält zwei Bomben, dann kann man es bewusst bauen.
- Punkte: Abschuss des Gefangenen zählt normal; eigenes Geschoss → Punkt an den Leger („nachgeholfen“).
- Kapseln, Minen, Nadeln, die den Kern erreichen, werden verschlungen (weg). Gefangene sammeln nichts ein.
- Kollaps: ca. 1 s Aufbäumen als Vorwarnung (Spiralen schneller und enger, Kern flackert, tiefer Ton anschwellend), dann
  greller Blitz, Spiralen rollen nach außen auf, sichtbare Welle verzerrt kurz die Sterne. Wirkung im Spiel nur eine
  Druckwelle (Stärke wächst mit dem Verschlungenen, feste Obergrenze), das Verschlungene kommt nicht zurück (kein
  Splitterregen: Chaos und Leistung). Gefangenes Schiff wird mit schwer kontrollierbarem Schwung weggeschleudert;
  dazu evtl. starker Drall (1–2 s Trudeln, Gegenlenken bremst) – gesondert ausprobieren, vor allem online ruckelfrei
  (Vorhersage des Gasts müsste den Drall vom Host mitrechnen).
- Basisarbeit (entschieden 30.11.): Schwerkraft als Liste von Quellen (Sonne + Singularitäten, je Ort, Stärke,
  Reichweite); Laserstrahl und Nadel-Geschwindigkeitsgrenze rechnen heute an grav() vorbei, mit umstellen. Online: Quellen
  im Zustand. Fingerabdruck-Tests müssen das klassische Spiel unverändert zeigen.
  **Bahnvorschau muss die Singularität richtig zeigen** (Schwerkraft und Fangzone, also auch das Festhalten).
  **Nicht** nötig: Gefahrenerkennung für Crash-Assistent und Bahnwarnung. Die Singularität ist eine bewusst eingesetzte
  Waffe; steuert ein Assistent hinein, ist das Pech. **Computer-Gegner dagegen sollen möglichst nicht direkt
  hineinfliegen** (klargestellt 30.11. abends, siehe „Als Nächstes“).
  Bahnen bauen (Start, Kapseln, Frachter) bleibt um die Sonne; nur Rückkehr nicht direkt in einer aktiven Singularität.
- **Stand 30.11. (Branch `schwerkraft`): Basisarbeit erledigt.** `wells` (Sonne zuerst, dann Zusatzquellen mit rng und
  cap), `grav()` summiert, Nadel-Grenze über `wellSpeed2()`, Rückkehr meidet Zusatzquellen (`nearWell`), Bahnvorschau
  endet in einer Fangzone (`inCapture`), Quellen im Online-Zustand. Fingerabdruck gegen master identisch.
- **Umgesetzt 30.11. (Version .8), Startwerte zum Tunen** (in `SING`):
  | Wert | Start |
  |---|---|
  | Wachsen / Halten / Aufbäumen | 10 s / 3 s / 1 s |
  | Schwerkraft | **4 × Sonne** am Ende (zuerst 0,25, beim Anspielen bewusst extrem gemacht), wächst mit **k³** |
  | Reichweite / Fangzone | 140 px / 4 → 45 px |
  | Fangzone (nur Schiffe) | statt der Schwerkraft dieser Quelle Traktorstrahl: Zug 300 · k zur Mitte, Dämpfung 4 · k. Mit der extremen Schwerkraft gibt es kein Entkommen per Schub mehr (die Schwerkraft rund um die Zone zieht zurück), nur Rettungskapsel oder Kollaps |
  | Kern (Verschlingen) | 6 px; Geschoss +1, Kapsel +2, Rakete +3 |
  | Kollaps | Druckwelle Radius 200, Stoß 450 + 25 je Verschlungenem, max. 700, Schaden 12 (wie Granate), Drall wie Granate. Verschlungenes (max. 40) wird strahlenförmig ausgespuckt (Start außerhalb des Schildradius, Geschosse 220–380 px/s mit Besitzer, Raketen ohne Treibstoff, Kapseln) |
  | Absetzen | 24 px hinter dem Heck, überall erlaubt (auch nahe der Sonne), nicht mit erhobenem Schild |
  | Kapsel | Gewicht 3 (~1 von 60), 2 Stück, Vorrat 4; auch in der Super-Waffe enthalten |
  | Laser | Strahl trifft jedes Schiff, den Schützen erst, wenn er sich 20 px über den Schiffsrand entfernt hat. Strahlen nahe am Kern können endlos kreisen (bis zur Maximallänge) |
  | Punkte | in der Fangzone und durch die Druckwelle `touch()` durch den Leger (5-s-Regel) |
  Computer-Gegner: sammeln die Kapsel nicht gezielt und setzen sie nicht ein. Rettungskapsel ist ein Ausweg (die Kapsel
  spürt nur Schwerkraft, keine Fangzone). Gast: kein vorhergesagter Schussklang beim Absetzen (Klang kommt vom Host).
- Aus dem alten Chat (30.11.) noch offen: stärkere Biegung des Laserstrahls?; Ton beim Wachsen; Drall beim
  Kollaps (Vorschlag: 1–2 s Trudeln, Gegenlenken bremst; Gast-Vorhersage müsste s.w vom Host mitrechnen).
  Verworfen: Tod im Kern, Gefangene an zufälliger Stelle ausspucken (nimmt dem Wurmloch
  die Besonderheit), Trägheitssteuerung wie XPilot (ändert das Spielgefühl komplett).
- Kategorie „Sonderwaffen“ (Laser, Rakete, Singularität; Minen Grenzfall, eher Projektil): zunächst nicht nötig,
  Durchschalten ist kein Problem. Später evtl. bessere Anzeige der gewählten und der nächsten Waffe und eine stimmigere
  Reihenfolge.
- Optik: wirkt wie eine **Singularität, nicht wie ein zweiter Planet**. Kern winzig (schwarzer Punkt, 3–7 px, mit
  gleißendem Lichtpunkt), dünne violett-weiße Fäden spiralen von der Fangzone hinein, Sterne in der Nähe werden zu
  Bögen verzerrt (Gravitationslinse), Fangzone als feiner gestrichelter violetter Ring. Größen: Fangzone mit der Bombe
  wachsend bis ca. 45 px Radius (groß genug, dass sie im Spiel wirkt), Schwerkraft-Reichweite ca. 140 px.
  Skizze vom 30.11.: Singularität statt schwarzer Scheibe mit Akkretionsscheibe (die wirkte wie ein Planet).

## Wurmlöcher (Idee vom 30.11., nächstes größeres Thema)

Statt eines Wanderers (zu groß fürs Feld) oder eines Doppelsterns (großer Umbau): Wurmlöcher tauchen paarweise an
verschiedenen Stellen auf, haben eine starke, aber nur lokal wirkende Schwerkraft (Reichweite ~80–100 px, am Rand sanft
auf null) und bleiben eine Zeit lang offen. **Entschieden: Variante B**, echte Wurmlöcher: Was in das eine fällt, kommt
aus dem anderen wieder heraus (wie ein Hyperraum-Sprung von A nach B). Gilt auch für Geschosse, Raketen, Minen, Kapseln.

Vorschläge zum Ablauf: Ankündigung ~3 s (Wirbel baut sich auf), offen 15–20 s, dann Kollaps; nie zu nah an der Sonne
oder direkt bei einem Schiff; kurze Sperre nach dem Durchqueren gegen Hin-und-her-Springen. Bahnvorschau zeigt den
Ausgang. Online: Wurmlöcher im Zustand, Optik als Wirbel mit Sog. Computer-Gegner meiden sie zuerst nur.

Offen:
- Sofort durch oder mit Verzögerung? Idee: das Schiff ist eine Weile „im Tunnel“ (unsichtbar, keine Steuerung), der
  Ausgang pulsiert sichtbar, der Gegner kann dort lauern.
- Ungewollte Effekte beim Durchqueren? Noch unklar. Mögliche Kandidaten: Ausgang in zufälliger Richtung oder mit Drall,
  Schild/Akku leer, Steuerung kurz vertauscht, manchmal falscher Ausgang (instabil).
- Wurmlöcher bewegen sich langsam (Idee 30.11.). Mit der Verzögerung ist dann nicht ganz klar, wo man herauskommt;
  der Lauernde muss mitwandern. Nebenbei schleppt ein wanderndes Wurmloch mit seinem Sog Minen, Kapseln und Nadeln mit
  (ein kleiner „Wanderer“). Frage: Bewegung auf geraden Bahnen, in einer Umlaufbahn um die Sonne oder zufällig driftend?
- Abschaltbar im Menü (klassisches Spiel erhalten)?
- Zuerst im Testmenü ausprobieren (Knopf „Wurmlöcher öffnen“, Regler für Stärke und Reichweite).

## NPCs (Ideen, noch nichts entschieden)

Ziel: etwas Überraschendes, kein weiterer Computer-Gegner. Soll mit Schwerkraft, Schild, Kapseln und Frachter spielen.

- **Parasit („heiße Kartoffel“):** heftet sich an das erste Schiff in der Nähe und saugt Treibstoff und Schildakku ab.
  Loswerden durch Sonnennähe, Rammen des Gegners (springt über) oder Rettungskapsel. Favorit.
- **Elster:** Alien-Sammler schnappt Kapseln, Wrackteile und Minen weg, seine Ladung wächst sichtbar. Wer ihn abschießt
  (er hat einen Schild), bekommt alles. Favorit.
- **Wanderer:** riesiges Wesen mit eigener Schwerkraft zieht durchs Feld und bringt alle Bahnen durcheinander.
- **Wächter:** neutral, verfolgt, wer ihn beschießt; man kann ihn auf den Gegner lenken.
- **Ausgleicher:** greift immer den Führenden an.

## Spielideen für später

Aus dem README übernommen (30.11.):

- Geschoss gegen Geschoss (Kugeln, die sich treffen, zerplatzen)
- Schiffsmasse abhängig vom Tankinhalt
- Schaden an Bauteilen (z. B. Triebwerk oder Kanone getroffen)
- Schiffsklassen
- Zeitlupe beim entscheidenden Treffer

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
   Weitere Ideen: Planet mit Mond, Asteroidengürtel.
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
- **Nachrichtengröße:** Seit den gebufften Minen dringender (bis 60 Minen, bei Ketten kurz ~280 Geschosse). Bei vielen Geschossen werden die Zustandsnachrichten groß (ca. 15 KB bei 100 Geschossen,
  20-mal pro Sekunde). Abhilfe wären nur Änderungen senden oder ein kompakteres Format. Wird bei mehr Spielern wichtiger.
- **Von Hand zu prüfen:** Sound (Granate, Streubombe, Minen, Ausstieg, Lautstärke der Demo, neuer
  Klang für Raketen am Schild), Gamepads, Leistung bei vielen Objekten, Spielgefühl der Computer-Stufen gegen Menschen.

## Erledigt

- [x] **Kategorien neu geordnet** – 01.12. Ballistik (rot, Sechseck: Nadeln, Granaten, Streubomben, Minen), Apex (schwarz, Sechseck: Raketen, Laser, Singularität), Versorgung (40 %), Assistenz (12 %). Super-Ballistik und Super-Apex getrennt. Singularität jetzt etwa jede 14. Kapsel. Bots setzen zufällig ab, Mindestabstand 90 px, keine Bahnplanung mehr. Version 2026-12-01.2.

- [x] **Statistik nach dem Match** – 30.11. Tabelle im Endbildschirm (lokal und online): Abschüsse mit Hergang,
  verbrauchte Schiffe, Selbstzerstörungen, Trefferquote, Lieblingswaffe (am meisten Schaden), Kapseln, Rettungen, Laser
  (Treffer, Duelle), knappster überlebter Streifflug. Zeilen ohne Ereignis entfallen.

- [x] **Versionsprüfung beim Beitreten** – 30.11. Host und Gast schicken die Spielversion (aus der Versionszeile) mit,
  der Server lässt nur gleiche Versionen zusammen; sonst Hinweis „bitte beide die Seite neu laden“ bei Gast und Host.

- [x] **Sonne optisch** – 30.11. Korona diffus und größer (fünf gefederte, auslaufende Schichten), Scheibe mittig ohne
  seitlichen Glanzpunkt, brodelnde Schlieren (drei Varianten weich überblendet). Zwei andere Versuche verworfen (realistisch,
  Feuerball). Sonnensturz ohne Bildschirmwackeln. Neu: Streifflug knapp an der Sonne mit Glühen, Flammen und Funken.

- [x] **Minen gebufft** – 29.11. 20 pro Kapsel, Vorrat 40, 30 gleichzeitig, gut 8 pro Sekunde legen, 30 s Lebensdauer.
  Minen-Nadeln vergehen nach etwa 3 s, damit das Feld nicht dauerhaft voll ist (Rettungsschiffe kommen durch).

- [x] **Laser** – 29.11. Neue Waffe, Details oben im Abschnitt Laser.

- [x] **Mayday auch bei 3 Punkten Rückstand** (z. B. 3:0) – 29.11. Weiterhin einmal pro Match.

- [x] **Mayday-Zeitpunkt** – 29.11. Notruf erst bei Bedrängnis (Hülle < 75 %, Akku < 35 % oder gesperrt, Tank < 35 %,
  Rettungskapsel verbraucht, Rakete im Anflug, gerade getroffen), spätestens nach 12 s, nie im Rückkehr-Schild. Hilfe
  schneller (erste Kapsel ~2,5 s nach dem Notruf), Kapseln nach Bedarf (zuerst Versorgung, wenn etwas fehlt).

- [x] **Statusanzeige neu** – 29.11. Statt dünner Bögen vier gleich lange Balken mit Symbol über dem Schiff (Hülle, Schild-Akku,
  Tank, Munition der gewählten Waffe, segmentiert bis 16 Schuss). Nachlauf bei Abnahme, Aufleuchten bei Zunahme, gesperrt
  gestrichelt, blass nach 1,2 s Ruhe. Rettungskapsel als Punkt am Rumpf. Oben nur noch Namen und Punkte. Hüllenanzeige
  des Mayday-Hilfsschiffs ebenfalls oben (wie beim Frachter).

- [x] **Wackelige Tests stabil** – 29.11. „Rettungsquote“ (eject) und „Autopilot“ (supply) laufen mit festen Zufallswerten.

- [x] **Mayday-Verstärkung** (statt „Hilfs-Frachter“) – 29.11. Bei Matchball des Gegners und höchstens 2 eigenen
  Punkten funkt das Schiff einmal pro Match Mayday. Ein kleines Verstärkungsschiff begleitet es 30 s, legt zwei
  Super-Kapseln auf seine Bahn und schießt gemächlich Nadeln auf den Gegner; abschießbar, dann platzt die Ladung frei.

- [x] **Assistenz-Modus** (früher „Easy-Mode“) – 29.11. Im Menü pro Spieler einschaltbar, online für sich selbst.
  Dauerhaft Schild-, Ziel- und Crash-Assistent, Crash-Assistent 10 s nach dem Notschub wieder bereit. Violette Kapseln
  wirkungslos („Assistenz schon aktiv“). Computer-Gegner nie. Test `assist.test.js`.

- [x] **Super-Kapseln** – 29.11. Super-Waffe (jede Munition), Super-Versorgung (alles voll, Rettungskapsel bereit),
  Super-Assistenz (alle drei Assistenten). Etwa 1 von 35 Kapseln, beim Abschuss des Frachters ≈ 45 %. Goldener
  Doppelrahmen, Stern, Funkeln, größer, Fanfare beim Abwurf. Test `super.test.js`.

- [x] **Crash-Assistent** – 29.11. Neues Assistenz-System: rettet genau einmal per Notschub vor dem Sonnensturz
  (ohne Treibstoff, violetter Strahl, eigener Klang, „Notschub!“), danach verbraucht. Erkennungszeichen: pulsierendes
  violettes Düsenzeichen am Heck. Computer-Gegner sammeln ihn auch. Test `crash.test.js`.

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
