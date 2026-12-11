# Review Runde 8: iOS-Safari, Barrierefreiheit und Bedienbarkeit auf kleinen Displays

Reviewer 3 (frische Instanz). Grundlage: `docs/spezifikation.md` (vollständig gelesen, Rolle laut Abschnitt 9), `CLAUDE.md`, `docs/begriffe.md`, `docs/stand.md`, `CHANGELOG.md` (3.2.0). Geprüfter Stand: `develop` `85cdf4d` (Version 3.2.0), Schwerpunkt Diff `faa5af2..85cdf4d`.

In dieser Umgebung ist **WebKit** vorhanden (Playwright, `webkit-2359`). Gemessen wurde in WebKit (Desktop-Build für Linux) bei 375 × 630, `hasTouch`, `deviceScaleFactor` 2, `locale` de-AT. Das ist **kein iOS-Safari**: Bildschirmtastatur, das Verhalten von `visualViewport` beim Ein- und Ausfahren der Tastatur, Adressleiste und Home-Bildschirm-Betrieb gibt es dort nicht. Die Tastatur wurde deshalb mit einer `visualViewport`-Attrappe nachgestellt (siehe unten). Beide gemeldeten iOS-Fehler, die 3.2 beheben soll, lassen sich nur auf einem echten iPhone bestätigen.

## Geprüfte Punkte

- **Unit-Tests**: `npm test`, 212/212 bestanden (darunter der neue Test „Seitenwechsel-Zeit wählbar“).
- **Browser-Prüfungen des Repos**: `npm run e2e` vollständig in **Chromium** und in **WebKit** (`BROWSER=webkit`, `BASE_URL=http://127.0.0.1:8781/training/`). Alle zehn Skripte ohne Probleme und ohne externe Requests; `insecure` läuft nur in Chromium (vom Skript so vorgesehen).
- **Menü „Seitenwechsel beim Halten“** (WebKit, eigenes Skript):
  - 375 × 630: Menü-Sheet 506 px hoch, passt ohne Scrollen; vier Knöpfe je 81 × 44 px, Schrift 15 px, `aria-pressed` korrekt, Gruppe mit `aria-label`. Kein horizontaler Überlauf. Screenshots in Hell, Dunkel und Fancy angesehen: Auswahl ist durch Hintergrund und Fettschrift erkennbar (nicht nur Farbe).
  - 320 × 568: Knöpfe 67 × 44 px; das Menü braucht jetzt 27 px Scrollweg (N-5).
  - Querformat 812 × 375: Knöpfe 147 × 44 px; Menü 328 px sichtbar von 500 px, scrollt.
  - „15 s“ wählen: `localStorage['training.holdSwitchSec'] = "15"`, Fokus bleibt auf dem gewählten Knopf, Auswahl nach Neuladen erhalten.
- **Halte-Countdown mit 15 s** (WebKit, Playwright-Uhr): Copenhagen Plank (pro Seite, 20 s). Nach 5 s Vorlauf + 20 s + 0,5 s: „Seite wechseln“ 0:15; 13 s später „Seite wechseln“ 0:01; 2 s später „Halten · Seite 2“ 0:19. Die gewählte Zeit wird also verwendet. Laut Code (`app.js:1098`) wird sie beim Start des Countdowns übernommen; eine Änderung im Menü während eines laufenden Countdowns wirkt erst beim nächsten (nicht im Browser nachgeprüft).
- **Sheets bei offener Tastatur** (WebKit mit `visualViewport`-Attrappe: `innerHeight` bleibt wie unter iOS gleich, `visualViewport.height` sinkt um 335 px, `resize` wird ausgelöst):
  - Optionen-Sheet „Notiz zur Übung“, 375 × 630 (sichtbar 295 px): Klasse `kb-open` gesetzt, Sheet-Fläche 0–295 px, Karte 12–295 px und scrollbar, Notizfeld 188–284 px, also ganz über der Tastatur. Bei 320 × 568 (sichtbar 233 px): Feld 126–222 px. Querformat 812 × 375 mit 245 px Tastatur (sichtbar 130 px): Feld 25–121 px.
  - „Training beenden?“ mit „Notiz zum Training“: Feld 187–283 px sichtbar; „Beenden und speichern“ steht bei offener Tastatur im Fluss (359–409 px), erreichbar durch Scrollen in der Karte.
  - Bearbeiten-Sheet (Gewicht eintragen): Feld 119–158 px sichtbar, „Fertig“ 293–343 px, also knapp unter der Tastatur (N-8).
  - Tastatur zu (`height` zurück, Fokus weg): `kb-open` entfernt, Sheet wieder 630 px hoch.
  - Nachgestellter iOS-26/27-Fehlerzustand (nach dem Schließen bleibt `visualViewport` 24 px kleiner, `offsetTop` 24): Sheet-Fläche 24–630 px. Wie iOS das tatsächlich darstellt, ist hier nicht prüfbar (N-9, Checkliste).
- **Fehlermeldung im Sheet „Anderes Training“** (WebKit, ohne Tastatur): Meldung steht in den festen Aktionen über den Knöpfen und ist sichtbar; `revealInSheet` scrollt die Karte trotzdem um 70 px (N-1).
- **Sprung zum aktuellen Satz** (WebKit, `visibilitychange` nachgestellt): Von ganz oben und von ganz unten aus springt die Liste zum aktuellen Satz (`scrollY` 1456 von max. 1898, also im scrollbaren Bereich), der Satz liegt ganz über der Pausenleiste, Leiste unten bei 622 px von 630. Das prüft nur die Rechnung von `scrollPageTo`, nicht den iOS-Fehler selbst (M-1).
- **Code gelesen**: kompletter Diff (`app.js`, `app.css`, `model/live.js`, Test, `version.js`, `sw.js`), dazu im Zusammenhang `render()`, `openSheet`/`closeSheet`, `sheetFrame`, `seg`, `isEditing`, `softRender`, `optionsSheet`, `finishSheet`, `tickHold`, `views/live.js` (Halten), CSS für `.rest`, `.tabs`, `.sheet`, `.sheet-actions`, `.seg`, `prefers-reduced-motion`. `reviews/ios-ux-r7.md` zum Abgleich.
- **Barrierefreiheit der Änderungen (Code)**: Neue Knöpfe sind `<button>` mit `aria-pressed` in `role="group"` mit Namen; keine neuen Animationen (`prefers-reduced-motion` unberührt); Fokus-Stil unverändert (`:focus-visible`). Die Phasen des Countdowns werden wie bisher über die Live-Region angesagt.
- **Bedienfluss**: Seitenwechsel ändern: 3 Taps (Menü, Wert, Schließen). Übrige Abläufe unverändert gegenüber Runde 7 (erster Satz 2 Taps, pro Satz 1 Tap).
- **Web-Recherche** zum gemeldeten Fehler der Pausenleiste (Quellen bei M-1).

## Nicht prüfbar (mit Grund)

- **iOS-Safari selbst**: Playwright-WebKit ist der Linux-Build ohne Bildschirmtastatur, ohne Adressleiste, ohne Home-Bildschirm-Modus und ohne die iOS-eigene Logik, die beim Fokussieren den sichtbaren Ausschnitt verschiebt. Damit ungeprüft: ob die Pausenleiste nach 3.2 wirklich unten bleibt (M-1), ob die Sheet-Fläche beim Ein- und Ausfahren der Tastatur ruhig bleibt oder springt, ob Safari zusätzlich selbst scrollt, Durchscheinen der Seite unter einer durchsichtigen Tastatur.
- **Kontraste**: Die neuen Elemente nutzen bestehende Klassen (`.seg`, `.mut.small`), deren Farben in Runde 6/7 gemessen wurden. In dieser Runde nicht neu gemessen, nur in Screenshots angesehen.
- **Dynamic Type / größere Systemschrift**: feste px-Größen (seit Runde 1 bewusst so). Nicht emulierbar; ersatzweise 320 × 568 gemessen.
- **VoiceOver**: nicht verfügbar; nur Code (N-4).
- **Wake Lock, Ton, Vibration, Teilen-Menü, Dateien-App, Offline auf dem Gerät, Speicher voll**: nicht Teil der Änderungen, hier nur über die Repo-Prüfungen (`offline`, `speichern`) in Chromium und WebKit; auf dem Gerät nicht prüfbar.

## Findings

### Kritisch

Keine.

### Hoch

Keine.

### Mittel

**M-1: Der Fix der Pausenleiste beseitigt einen möglichen Auslöser, aber wahrscheinlich nicht den bekannten Safari-Fehler dahinter**

- Fundstelle: `training/src/app.js:1461–1481` (`scrollToActiveSetOnce`, `scrollPageTo`); Pausenleiste `training/css/app.css:252` (`.rest { position: sticky; bottom: … }`); `docs/stand.md` („Vermutete Ursache ist `scrollIntoView` aus 3.1“).
- Beschreibung: 3.2 ersetzt `scrollIntoView` durch `window.scrollTo`, begrenzt auf den scrollbaren Bereich. Das ist sinnvoll, die Ursache ist aber nur vermutet. Das gemeldete Bild (Leiste mitten im Bild, wandert beim Scrollen mit, nicht in beide Richtungen gleich) passt genau zu einem bekannten Fehler in iOS 26: Nach dem Schließen der Tastatur bleibt `visualViewport.height` kleiner als `window.innerHeight` bzw. `offsetTop` größer als 0. Feste Kopf- und Fußleisten liegen dann daneben, beim Scrollen nach unten richtig, nach oben verschoben. Gemeldet unter FB19889436 / WebKit-Bug 297779. Laut Apple-Forum war er in einer 26.x-Beta zeitweise behoben und ist in der Beta von iOS 27 (Juni 2026) wieder aufgetaucht. Im Training geht die Tastatur oft auf (Gewicht eintragen im Bearbeiten-Sheet, Notiz zur Übung), danach kann der Fehler auftreten, auch wenn 3.2 nie mehr `scrollIntoView` aufruft. „Auch ohne Tippen“ aus der Rückmeldung spricht für den Sprung aus 3.1 als einen Auslöser, schließt den anderen aber nicht aus.
- Auswirkung: Die Pausenleiste („Weiter“, „+30 s“, „Abschließen“) kann weiter mitten über den Sätzen hängen und den aktuellen Satz oder seinen Haken verdecken. Das betrifft die wichtigste Bedienung zwischen den Sätzen.
- Empfehlung: (1) Auf dem iPhone gezielt beide Auslöser prüfen (Checkliste A1–A3) und die iOS-Version des Betreibers notieren. (2) Eine Selbstheilung ergänzen: Wenn keine Eingabe fokussiert ist und `visualViewport.offsetTop > 0` oder `visualViewport.height < innerHeight − 1` bleibt, nach dem Schließen der Tastatur (`focusout` plus `visualViewport`-`resize`) einmal `window.scrollTo(0, window.scrollY)` ausführen; im Forum als Ausweg genannt, nicht bestätigt. (3) Für die Fehlersuche vorübergehend `innerHeight`, `visualViewport.height` und `offsetTop` auf der Info-Seite anzeigen, damit der Betreiber den Zustand melden kann. (4) In `docs/stand.md` den Fehler als „vermutlich behoben, Ursache offen“ führen, nicht als erledigt.
- Sicherheit: mittel. Dass der Safari-Fehler existiert, ist belegt. Ob er beim Betreiber die Ursache ist, lässt sich ohne Gerät nicht sagen.
- Quellen: [Apple Developer Forums, Thread 800125 (iOS 26 `visualViewport`, feste Elemente nach Tastatur)](https://developer.apple.com/forums/thread/800125), [Seite 2 desselben Threads (Rückkehr in iOS 27 Beta, FB19889436)](https://developer.apple.com/forums/thread/800125?page=2), [Thread 801028 (`position: sticky; bottom: 0` folgt dem Ausschnitt nicht, iOS 26.0)](https://developer.apple.com/forums/thread/801028), [WebKit Bugzilla 297779](https://bugs.webkit.org/show_bug.cgi?id=297779) (aus dieser Umgebung nicht abrufbar, Verweis aus dem Forum).

### Niedrig

**N-1: `revealInSheet` scrollt bei der Fehlermeldung im Sheet „Anderes Training“ unnötig**

- Fundstelle: `training/src/app.js:780` und `1551–1561`; nachgestellt: Sheet öffnen, Notiz eintragen, ohne Trainingsart „Speichern“.
- Beschreibung: Die Meldung steht in den festen Aktionen (`.sheet-actions`, sticky). `revealInSheet` zieht die Höhe dieser Aktionen vom sichtbaren Bereich ab und hält die Meldung deshalb für verdeckt. Gemessen: Die Karte scrollt um 70 px, die Meldung war schon vorher sichtbar. Die Überschrift und das Label „Trainingsart“ rutschen dabei halb aus dem Bild.
- Auswirkung: gering. Das fehlerhafte Feld bleibt sichtbar, der Sprung irritiert aber.
- Empfehlung: In `revealInSheet` nichts tun, wenn `el` in einer sticky `.sheet-actions` liegt; oder bei der Fehlermeldung statt der Meldung das betroffene Feld ins Bild holen.
- Sicherheit: hoch (gemessen in WebKit).

**N-2: Hinweistext im Menü nutzt „Pause“ und „Halte-Übungen“**

- Fundstelle: `training/src/app.js:343` („Pause zwischen den Seiten bei Halte-Übungen pro Seite. Gilt nur auf diesem Gerät.“)
- Beschreibung: „Pause“ ist in der App die Satzpause (Pausentimer, Pausenleiste). Im Countdown heißt der Abschnitt „Seite wechseln“. Spezifikation und Code sagen „Haltezeit-Übung“, nicht „Halte-Übung“.
- Empfehlung: z. B. „Zeit zum Seitenwechsel bei Haltezeit-Übungen pro Seite.“ Falls „Haltezeit-Übung“ ein fester Begriff sein soll, in `docs/begriffe.md` aufnehmen.
- Sicherheit: hoch.

**N-3: „Gilt nur auf diesem Gerät“ stimmt unter iOS nur halb**

- Fundstelle: `training/src/app.js:111–118`, `343`.
- Beschreibung: Der Wert liegt in `localStorage`. Unter iOS haben die Home-Bildschirm-App und ein Safari-Tab getrennte Speicher; ein im Safari-Tab gewählter Wert gilt in der installierten App nicht. Nach dem Löschen der Browserdaten ist er weg, und das Wiederherstellen per Import bringt ihn nicht zurück (gewollt, aber nicht gesagt).
- Empfehlung: Text z. B. „Gilt nur in dieser App auf diesem Gerät, nicht in der Trainingsdatei.“ In der README beim Abschnitt Wiederherstellung erwähnen, dass diese Einstellung neu gewählt werden muss.
- Sicherheit: mittel (Speichertrennung zwischen Home-Bildschirm-App und Safari ist bekanntes iOS-Verhalten, hier nicht auf dem Gerät geprüft).

**N-4: VoiceOver liest „5 s“ voraussichtlich als „5 s“**

- Fundstelle: `training/src/app.js:342`.
- Beschreibung: Die Knöpfe haben nur den sichtbaren Text „5 s“ … „20 s“. VoiceOver spricht Einheiten-Kürzel nicht zuverlässig aus. An anderer Stelle hat die App dafür einen Namen („+30 s, Pause verlängern“).
- Empfehlung: `aria-label` „5 Sekunden“ usw.
- Sicherheit: niedrig bis mittel (ohne VoiceOver nicht geprüft).

**N-5: Menü auf kleinen und quer gehaltenen Displays länger als der Bildschirm**

- Fundstelle: Menü-Sheet, 320 × 568 (27 px Überhang) und 812 × 375 (328 von 500 px sichtbar).
- Beschreibung: Durch den neuen Abschnitt steht „Schließen“ dort unter dem Rand. Die Karte scrollt, ein Tap auf den Hintergrund schließt ebenfalls. Bei 375 × 630 passt alles.
- Empfehlung: keine Pflicht. Optional „Schließen“ als sticky `.sheet-actions` wie in anderen Sheets.
- Sicherheit: hoch (gemessen).

**N-6: Bei 15 oder 20 s Seitenwechsel lässt sich Seite 2 nicht früher starten**

- Fundstelle: `training/src/views/live.js:222–235` (nur „Abbrechen“ während des Countdowns).
- Beschreibung: Wer schneller bereit ist, muss die volle Wechselzeit abwarten. „Abbrechen“ verwirft auch Seite 1.
- Empfehlung: Im Abschnitt „Seite wechseln“ zusätzlich „Jetzt weiter“ anbieten, das den Wechsel beendet (aus Zeitstempeln: `switchSec` des laufenden Countdowns auf die bisher vergangene Zeit kürzen). Alternativ bewusst ablehnen, die Spezifikation verlangt es nicht.
- Sicherheit: hoch (Code).

**N-7: Keine automatische Prüfung für Tastatur-Sheets und den Sprung zum Satz unter iOS-Bedingungen**

- Fundstelle: `tests/e2e/*` (kein Test für `kb-open`, `revealInSheet`, `scrollPageTo` am Seitenende).
- Beschreibung: Die neuen Pfade sind nur auf dem Gerät geprüft (laut `docs/stand.md` noch gar nicht). Mit einer `visualViewport`-Attrappe per `addInitScript` (Höhe setzen, `resize` auslösen) lassen sich zumindest die Rechnungen in Chromium und WebKit absichern; so wurden die Messungen dieses Berichts gemacht.
- Empfehlung: e2e-Fall „Notiz zur Übung bei Tastatur“: Feld ganz in `[0, visualViewport.height]`, `kb-open` gesetzt und wieder entfernt.
- Sicherheit: hoch.

**N-8: Bearbeiten-Sheet: „Fertig“ liegt bei offener Tastatur knapp darunter**

- Fundstelle: Bearbeiten-Sheet (Gewicht eintragen), 375 × 630 mit nachgestellter Tastatur: Karte endet bei 295 px, „Fertig“ 293–343 px.
- Beschreibung: Die Dezimaltastatur hat keine Eingabetaste. Wer ein Gewicht tippt, braucht „Fertig“ in der iOS-Leiste über der Tastatur und dann „Fertig“ im Sheet, oder muss die Karte scrollen. Vor 3.2 lag „Fertig“ ganz hinter der Tastatur, es ist also keine Verschlechterung. Gleiches gilt für „Beenden und speichern“ beim Tippen der Notiz zum Training (bewusst, damit das Feld Platz hat).
- Empfehlung: Bei `kb-open` im Bearbeiten-Sheet den Zeilenabstand straffen oder „Fertig“ neben das Feld stellen. Auf dem Gerät prüfen, ob die iOS-Leiste über der Tastatur erscheint (Checkliste B3).
- Sicherheit: mittel (Tastaturhöhe geschätzt: ca. 335 pt inkl. Vorschlagsleiste).

**N-9: Bleibt `visualViewport` nach der Tastatur zu klein (iOS-Fehler aus M-1), enden Sheets über dem unteren Rand**

- Fundstelle: `training/css/app.css:286–292` (`top: var(--vv-top)`, `height: var(--vv-h)`), `training/src/app.js:1564–1574`.
- Beschreibung: Die Sheet-Fläche folgt `visualViewport` auch ohne Tastatur. Im Fehlerzustand (24 px zu klein bzw. verschoben) entsteht unten oder oben ein Streifen ohne Abdunklung, und die festen Aktionen sitzen entsprechend höher.
- Empfehlung: `--vv-top`/`--vv-h` nur bei offener Tastatur setzen (wenn `kb` wahr ist), sonst `inset: 0` wie vor 3.2.
- Sicherheit: mittel (Rechnung nachgestellt, Darstellung auf iOS nicht geprüft).

## Checkliste: nur auf einem echten iPhone prüfbar

Am besten als installierte App (Home-Bildschirm) und einmal im Safari-Tab. iOS-Version notieren, ebenso ob „Bewegung reduzieren“ an ist.

**A. Pausenleiste (M-1)**
1. Training fortsetzen, Liste ganz nach unten scrollen, App wechseln und zurück: Springt die Liste zum Satz, bleibt die Pausenleiste unten? Danach langsam nach oben und unten scrollen.
2. Gewicht im Bearbeiten-Sheet tippen, mit „Fertig“ schließen, dann scrollen: Bleibt die Leiste unten? Dasselbe mit „Notiz zur Übung“.
3. Kommt die Leiste trotzdem in die Mitte: notieren, was vorher passiert war (Tastatur, Rückkehr, Fortsetzen), und ob Weiterscrollen sie zurückholt.

**B. Tastatur in Sheets**
1. „Notiz zur Übung“ im Hochformat: Feld ganz über der Tastatur, Sheet in sich scrollbar, keine sichtbaren Sprünge beim Ein- und Ausfahren.
2. „Notiz zum Training“ im Sheet „Training beenden?“: Feld sichtbar, „Beenden und speichern“ durch Scrollen erreichbar, nach dem Schließen der Tastatur wieder fest unten.
3. Bearbeiten-Sheet: Gewicht tippen. Erscheint die Leiste mit „Fertig“ über der Tastatur? Wie viele Taps bis zum gespeicherten Wert?
4. Sheet „Anderes Training eintragen“: Trainingsart, Datum (Datumsauswahl), Notiz nacheinander; Fehlermeldung bei leerer Trainingsart sichtbar.
5. Querformat mit Tastatur: Feld noch sichtbar und bedienbar.
6. Nach dem Schließen der Tastatur: Sheet reicht bis ganz unten, kein heller Streifen (N-9).

**C. Seitenwechsel beim Halten**
1. 15 s wählen, Copenhagen Plank oder Hüftbeuger-Knieheben (pro Seite) starten: Ton und Vibration am Ende von Seite 1 und am Beginn von Seite 2, Wechsel dauert 15 s.
2. Während des Wechsels App verlassen, nach 20 s zurück: richtige Phase und Restzeit.
3. Wert im Safari-Tab ändern und prüfen, ob die installierte App ihn übernimmt (erwartet: nein, N-3).
4. VoiceOver: Wie werden „5 s“ … „20 s“ vorgelesen (N-4)? Wird „Seite wechseln“ angesagt?

**D. Weiterhin aus früheren Runden (durch 3.2 nicht verändert, aber nur am Gerät prüfbar)**
1. Statusleiste und Safe Areas im Home-Bildschirm-Betrieb, Home-Indikator verdeckt nichts.
2. Wake Lock nach Rückkehr in die App; Timer läuft nach Sperre korrekt weiter; Autosave nach App-Beenden.
3. Teilen-Menü „In Dateien sichern“, Ersetzen, Abbruch zählt nicht als Export; Import aus Dateien.
4. Flugmodus nach erster Ladung; Update auf 3.2.0 ohne hängenden alten Stand (Info-Seite zeigt 3.2.0).
5. Pull-to-Refresh bzw. Überscrollen stört im Training nicht; Scroll hinter offenen Sheets.
6. Kontraste im Fancy-Stil bei Sonnenlicht, Blur-Leistung.
