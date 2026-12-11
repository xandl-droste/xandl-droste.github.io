# Review Runde 8: Code-Qualität

Rolle: Reviewer 4 (Code-Qualität) nach `docs/spezifikation.md`, Abschnitt 9.
Geprüfter Stand: `develop`, Commit `85cdf4d`, Version 3.2.0. Schwerpunkt: Änderungen seit `faa5af2` (`git diff faa5af2 85cdf4d`, CHANGELOG 3.2.0).
Ich habe nur gelesen. Hilfsskripte lagen außerhalb des Repos (`/tmp/claude-0/s/439970501162/scratchpad/cq-r8/`). Server: `python3 -m http.server 8782 --bind 127.0.0.1` (aktueller Stand) und `8783` (Stand `faa5af2` aus `git archive`, nur zum Vergleich). Beide habe ich am Ende beendet.

## Geprüfte Punkte

- **Tests:** `npm test` hat 212 von 212 bestanden. `BASE_URL=http://127.0.0.1:8782/training/ npm run e2e` (Chromium): alle zehn Prüfungen bestanden, jeweils „externe Requests: keine“ und „Probleme: keine“.
- **Repo-Regeln aus `CLAUDE.md`:**
  - Version 3.2.0 steht in `package.json` und `training/src/version.js`. Minor ist richtig: Es gibt kein neues Dateifeld, Schema 3 bleibt unverändert, `version.test.js` ist grün.
  - CHANGELOG-Eintrag ist vorhanden.
  - `node scripts/update-sw.mjs --check` meldet „sw.js aktuell (c6185f6e043c, 43 Dateien)“. Die Arbeitskopie blieb danach unverändert.
  - Suche unter `training/` nach `innerHTML`, `insertAdjacentHTML`, `outerHTML`, `document.write`, `eval(` und `new Function`: keine Treffer.
  - Keine neuen externen Adressen.
  - Die neuen UI-Texte enthalten keine Nutzerdaten, alles läuft über `h()` und `textContent`.
- **Diff vollständig gelesen:** `training/src/app.js`, `training/src/model/live.js`, `training/css/app.css`, `tests/live-bedienung.test.js`, `docs/spezifikation.md`, `docs/stand.md`, `CHANGELOG.md`, `sw.js`. Den Umfeld-Code habe ich ebenfalls gelesen:
  - `render()`, `isEditing`, `softRender` und `renderAfterTap` samt Tap-Logik (`app.js:135-192`, `1411-1455`)
  - `tickHold` (`app.js:1488-1525`) und `holdDisplay`/`holdControl` (`views/live.js:213-235`)
  - Sheet „Anderes Training“ (`views/activity.js:40-75`) und das CSS für Sheets und Pausenleiste
- **Seitenwechsel beim Halten im Browser nachgestellt** (Playwright, Chromium, 375 × 630). Ergebnis: alles spezifikationsgemäß.
  - Das Menü zeigt 5, 10, 15 und 20 s, jeweils 44 px hoch, mit `aria-pressed`.
  - Die Wahl landet in `localStorage['training.holdSwitchSec']` und bleibt auch ohne Plan erhalten. Der Hinweis „Stil und Signalton werden gespeichert, sobald …“ stimmt.
  - Ein ungültiger gespeicherter Wert (`'abc'`) wird als 5 s angezeigt.
  - Halten mit 10 s: Die Phase „Seite wechseln“ dauerte gemessen 9979 ms, danach kam Seite 2 und der Satz wurde abgeschlossen.
  - `holdPhase` wird überall mit dem `S.hold`-Objekt aufgerufen, das `switchSec` enthält: im Takt, in der Anzeige und in der Ansage. Ein laufender Countdown behält also seine Zeit.
- **Sheet und visualViewport nachgestellt** (Chromium und Playwright-WebKit, Desktop-Engine):
  - `--vv-top` und `--vv-h` folgen einer Größenänderung des Fensters.
  - Ohne Tastatur reicht das Sheet von oben bis unten, `kb-open` wird nicht gesetzt.
  - Notizfeld im Sheet „Anderes Training“ bei 375 × 500: Nach dem Fokus steht es über den festen Aktionen. Auf `faa5af2` lag es noch dahinter (Feld unten bei 562 px, Aktionen ab 367 px), das ist eine echte Verbesserung.
  - Fehlermeldung im Sheet: siehe N2.
- **Sprung zum aktuellen Satz** (`scrollToActiveSetOnce`/`scrollPageTo`):
  - Logik gelesen: Begrenzung auf `0 … scrollHeight − innerHeight`. Die Bedingung „schon ganz sichtbar, über der Pausenleiste“ ist unverändert.
  - Die vorhandenen Browser-Prüfungen für Rückkehr, Neustart, offenes Sheet und „Alle Sätze erledigt“ sind grün.
- **Konsistenz:** Spezifikation vollständig gelesen, dazu `docs/begriffe.md`, `docs/stand.md`, `docs/wishlist.md`, README (Abschnitte zum Speicher), Info-Text zum Browserspeicher und `reviews/code-qualitaet-r7.md` (Format).
- **Web-Recherche** zum Verhalten von `visualViewport` und Tastatur unter iOS (Quellen bei N1 und N3).

## Nicht geprüft (mit Grund)

- **Echtes iPhone oder iOS-Safari:** kein Gerät vorhanden. Beide Fehlerbehebungen aus 3.2.0 (Pausenleiste nach dem Sprung, Tastatur über dem Notizfeld) beruhen auf iOS-Eigenheiten. Chromium und Playwright-WebKit (Desktop) haben keine Bildschirmtastatur und verschieben das Visual Viewport nicht gegen das Layout-Viewport. Den Zweig `kb-open` und die Ursache „scrollIntoView verschiebt den sichtbaren Ausschnitt“ konnte ich deshalb nur lesend bewerten. `docs/stand.md` führt beides selbst als „am iPhone zu prüfen“.
- **Fachlogik außerhalb des Diffs:** Validator, Wochen-Ableitung, Progression, Abgleich, Exporte und FIT. Diese Teile sind seit Runde 7 und 3.1 unverändert. Ich habe sie in dieser Runde nicht erneut gelesen, nur über `npm test` und `npm run e2e` abgedeckt.
- **Layout, Kontraste, Touch-Ziele über die Menü-Knöpfe hinaus:** gehört zur Rolle iOS/UX.

## Findings

### Kritisch

Keine.

### Hoch

Keine.

### Mittel

#### M1: Die iOS-Fehlerbehebungen aus 3.2.0 sind ohne jede automatische Prüfung

- **Fundstelle:**
  - `training/src/app.js:1466-1481` (`scrollToActiveSetOnce`, `scrollPageTo`)
  - `app.js:1544-1586` (`revealInSheet`, `syncViewport`, Handler für `focusin`/`focusout`)
  - `app.js:108-118` und `342` (Menü „Seitenwechsel beim Halten“)
  - `training/css/app.css:284-327`
  - Neu ist nur ein Unit-Test in `tests/live-bedienung.test.js:100-113`.
- **Beschreibung:** Der Unit-Test deckt nur `holdSwitchSec`/`holdPhase` ab. Alle anderen Teile von 3.2.0 haben keinen Test:
  - Einstellung im Menü und ihre Speicherung
  - Übergabe von `switchSec` in `S.hold`
  - Begrenzung von `scrollPageTo` am Seitenende
  - Sheet-Fläche nach `--vv-h`
  - `revealInSheet` und die Klasse `kb-open`

  Die e2e-Prüfungen laufen auf 3.2.0 grün, weil sie diese Wege nicht prüfen. Die Halte-Prüfung (`tests/e2e/training.e2e.mjs:232-246`) nutzt nur die Vorgabe von 5 s.
- **Auswirkung:** Die beiden behobenen Fehler wurden nur am Gerät gemeldet und lassen sich nur dort sicher bestätigen. Ohne Test fällt ein Rückfall frühestens beim nächsten Training am iPhone auf. Das gilt etwa, wenn wieder jemand `scrollIntoView` einbaut oder die Menü-Einstellung beim Neuzeichnen verloren geht. Ich habe die Menü-Einstellung und den 10-s-Seitenwechsel nur mit eigenen Skripten geprüft (siehe oben), sie sind nicht im Repo.
- **Empfehlung:** Ergänze in `tests/e2e/training.e2e.mjs` oder einer neuen Datei diese Testfälle:
  1. Menü → „15 s“ → neu laden → „15 s“ ist gewählt, `localStorage['training.holdSwitchSec'] === '15'`. Mit `'abc'` im Speicher ist „5 s“ gewählt.
  2. Copenhagen Plank mit 1 s Haltezeit und Seitenwechsel 10 s: Bei Seite 1 + 6 s steht noch „Seite wechseln“, danach kommt „Halten · Seite 2“.
  3. Seite ganz nach unten scrollen, dann `leaveAndReturn`: `window.scrollY <= scrollHeight − innerHeight`.
  4. Quelltext-Test wie bei `sw.test.js`: `training/src` enthält kein `scrollIntoView`. Das schützt die Entscheidung aus 3.2.
  5. Sheet „Anderes Training“ bei 375 × 500: Nach `focus()` auf das Notizfeld liegt sein unterer Rand über `.sheet-actions`. Das lässt sich auch in Chromium prüfen und schlägt auf `faa5af2` fehl.
  6. `.sheet` hat `getBoundingClientRect().bottom === innerHeight`, nachdem das Fenster mit `page.setViewportSize` verkleinert wurde.
- **Sicherheit:** hoch (Tests gelesen, Lücke durch eigene Skripte bestätigt).

#### M2: „Browserspeicher“ ist jetzt widersprüchlich definiert (Spezifikation §2/§5, `docs/begriffe.md`)

- **Fundstelle:**
  - `docs/begriffe.md:49`: „Browserspeicher … (IndexedDB). Hält nur die aktive Trainingsdatei, das laufende Training und das Datum der letzten Sicherung.“
  - `docs/spezifikation.md:93` (§2): „Dort liegt nur die aktive Trainingsdatei (plus laufendes Training und Stand der letzten Sicherung)“
  - `docs/spezifikation.md:208` (§5): „gespeichert nur im Browserspeicher des Geräts unter `training.holdSwitchSec`“
  - Code: `training/src/app.js:111-117` (`localStorage`)
- **Beschreibung:** Mit 3.2.0 nutzt die App erstmals `localStorage`, und §5 nennt das „Browserspeicher“. Nach `docs/begriffe.md` ist der Browserspeicher aber IndexedDB und hält *nur* die drei genannten Dinge. Nach der Vorrangregel der Spezifikation geht §2 vor §5. Die Seitenwechsel-Zeit dürfte demnach dort gar nicht liegen. Der Grundsatz „Ein Begriff, eine Bedeutung“ (`docs/begriffe.md`, `CLAUDE.md` „Begriffe“) ist damit verletzt.
- **Auswirkung:** Kein Fehlverhalten der App. Spätere Prüfungen und Änderungen gehen aber von einer falschen Annahme aus. Beispiele:
  - Reviewer 1 prüft laut §9 ausdrücklich, „was in localStorage/IndexedDB“ liegt.
  - Ein späteres „alle Daten löschen“ oder das Aufräumen beim Wechsel der Trainingsdatei würde sich auf die Definition verlassen.
  - Der Wert liegt zudem in der Origin `xandl-droste.github.io`, die laut `CLAUDE.md` alle Pages-Seiten des Kontos teilen. Das ist harmlos, gehört aber in die Beschreibung des Speichers.
- **Empfehlung:**
  - `docs/begriffe.md:49` und Spezifikation §2 ergänzen: „Geräteeinstellungen (ab 3.2: Seitenwechsel beim Halten) liegen in `localStorage`, nicht in IndexedDB und nicht in der Trainingsdatei.“
  - Alternativ in §5 einen eigenen Begriff verwenden (z. B. „Geräteeinstellung“) und ihn vorher in `docs/begriffe.md` eintragen.
  - Spalte „im Code“ bei Browserspeicher anpassen.
- **Sicherheit:** hoch.

### Niedrig

#### N1: Sheet-Höhe hängt ganz von `visualViewport` ab, ohne Schutz gegen bekannte iOS-26-Fehler und Zoom

- **Fundstelle:** `training/css/app.css:286-288` (`top: var(--vv-top); height: var(--vv-h)` statt `inset: 0`), `training/src/app.js:1564-1578`.
- **Beschreibung:** Die Sheet-Fläche endet nicht mehr am unteren Rand des Layout-Viewports, sondern bei `vv.offsetTop + vv.height`. Dafür gibt es zwei Meldungen:
  - Für iOS 26.0 berichten Entwickler, dass `visualViewport.height` nach dem Schließen der Tastatur dauerhaft kleiner bleibt als `window.innerHeight`. Gemessen wurde z. B. ein Rest von 24 px (Apple Developer Forums, Thread 800125). In 26.1 soll das teils behoben sein.
  - In der Standalone-PWA sollen `innerHeight`, `visualViewport.height` und `100dvh` gemeinsam schrumpfen und so bleiben (WebKit-Bugzilla und dev.to, siehe Quellen).

  Bei Zoom (Pinch) folgt das Sheet ebenfalls dem sichtbaren Ausschnitt, die Breite (`left: 0; right: 0`) aber nicht.
- **Auswirkung (vermutet):**
  - Im ersten Fall endet das Sheet nach einmal Tippen einige Pixel über dem Bildschirmrand. Darunter ist die Seite ohne Abdunklung sichtbar und antippbar.
  - Im zweiten Fall erkennt `vv.height < innerHeight * 0.8` die Tastatur nicht, und `kb-open` wird nie gesetzt.

  Beides kann ich nur am Gerät bestätigen.
- **Empfehlung:**
  - Die Abdunklung weiter mit `inset: 0` über die ganze Fläche legen und nur die Karte (bzw. einen inneren Container) per `--vv-top`/`--vv-h` begrenzen.
  - Alternativ `--vv-h` nur bei `kb-open` setzen und sonst auf `100%` zurückfallen.
  - Auf die Checkliste fürs iPhone: Sheet öffnen, Notiz tippen, Tastatur schließen, prüfen, ob das Sheet wieder bis ganz unten reicht (iOS 26, Safari und Home-Bildschirm).
- **Sicherheit:** mittel (Mechanismus im Code sicher, Auftreten am Gerät des Betreibers unklar).

#### N2: `revealInSheet` scrollt auch für Elemente in den festen Aktionen

- **Fundstelle:** `training/src/app.js:1551-1561`, Aufrufe in `showActivityError` (`app.js:777-781`) und im `focusin`-Handler (`app.js:1580-1585`).
- **Beschreibung:** Liegt das Element selbst in `.sheet-actions` (sticky), rechnet `revealInSheet` die Höhe der Aktionen als verdeckt. Das Element gilt deshalb immer als „zu weit unten“, und die Karte scrollt. Betroffen sind zwei Fälle:
  - die Fehlermeldung im Sheet „Anderes Training“ (`views/activity.js:71`, steht in den Aktionen)
  - jeder fokussierte Knopf dort, denn der `focusin`-Handler reagiert auf alle Elemente, nicht nur auf Eingabefelder

  Nachgestellt bei 375 × 500, Sheet „Anderes Training“:
  - „Speichern“ ohne Trainingsart: Die Karte springt von `scrollTop` 0 auf 200 (ans Ende, Chromium und WebKit). Die Meldung war auch vorher sichtbar.
  - Der Hinweis betrifft das Feld „Trainingsart“ ganz oben, das jetzt aus dem Bild scrollt.
  - Fokus per Tastatur auf „Speichern“ (Chromium): Die Karte scrollt um 131 px.

  Vor 3.2 hat `scrollIntoView` ebenfalls gescrollt (125 px), daher ist das kein neuer Fehler, aber auch nicht behoben.
- **Auswirkung:** Die Meldung nennt ein Feld, das danach nicht mehr zu sehen ist. Wer mit der Tastatur zwischen den Aktionen wechselt, sieht unruhig springende Inhalte.
- **Empfehlung:**
  - In `revealInSheet` früh zurückkehren, wenn `el.closest('.sheet-actions')` gesetzt ist und die Aktionen sticky sind.
  - Den `focusin`-Handler auf `INPUT`, `TEXTAREA` und `SELECT` beschränken.
  - Bei Validierungsfehlern besser das betroffene Feld zeigen und fokussieren (z. B. `act-type`).
- **Sicherheit:** hoch (gemessen).

#### N3: `kb-open` wechselt beim `focusout` ohne Rücksicht auf einen laufenden Tap

- **Fundstelle:** `training/src/app.js:1586` (`focusout` → `setTimeout(syncViewport, 0)`), CSS `app.css:325-327`.
- **Beschreibung:** Tippt man bei offener Tastatur von der Notiz direkt auf „Speichern“ oder „Fertig“, passiert Folgendes:
  - Das Feld verliert den Fokus, und `kb-open` fällt sofort weg.
  - Die Aktionen springen von „im Fluss am Ende der Karte“ zu „sticky unten“, das Padding der Karte ändert sich.

  `app.js:135-142` dokumentiert, dass unter iOS `mousedown`, `blur` und `click` erst nach `pointerup` kommen und dass Neuzeichnen dazwischen den Tap ins Leere laufen ließ (Review r5 iOS H-1). Für das Neuzeichnen gibt es dafür `renderAfterTap`, für diesen Layoutwechsel nicht. Ob WebKit den `click` nach dem Wechsel neu am Tap-Punkt prüft, konnte ich nicht klären.
- **Auswirkung (vermutet):** Der erste Tap auf „Speichern“ nach dem Tippen einer Notiz könnte ins Leere gehen oder einen anderen Knopf treffen. Das wäre derselbe Fehlertyp, wie er in 3.0 behoben wurde.
- **Empfehlung:**
  - Den Wegfall von `kb-open` wie das Neuzeichnen aufschieben, solange `pointerDown` gilt oder bis `TAP_SETTLE_MS` nach `pointerup` vorbei ist. Alternativ erst entscheiden, wenn `visualViewport` wieder groß ist (dann ist der Tap abgeschlossen).
  - Auf die Checkliste fürs iPhone: Notiz zur Übung tippen, direkt „Fertig“ antippen, und im Sheet „Anderes Training“ nach der Notiz direkt „Speichern“.
- **Sicherheit:** niedrig (nur Code-Analyse).

#### N4: `syncViewport` arbeitet bei jedem `visualViewport`-Scroll

- **Fundstelle:** `training/src/app.js:1564-1578`.
- **Beschreibung:** Bei jedem `scroll`- und `resize`-Ereignis von `visualViewport` setzt `syncViewport` zwei CSS-Variablen auf `<html>`, auch wenn sich nichts geändert hat. Das macht die Stile des ganzen Dokuments ungültig. Bei offener Tastatur und Fokus im Sheet plant es zusätzlich jedes Mal `revealInSheet` per `requestAnimationFrame`. Unter iOS verschiebt Safari den sichtbaren Ausschnitt bei offener Tastatur auch beim Scrollen. Dann holt `revealInSheet` das fokussierte Feld bei jedem Ereignis zurück.
- **Auswirkung (vermutet):** Unnötige Stilberechnungen während des Scrollens. Wer bei offener Tastatur im Sheet etwas weiter oben lesen will, wird möglicherweise zum Feld zurückgezogen.
- **Empfehlung:**
  - Variablen nur bei geänderten Werten setzen.
  - `revealInSheet` nur bei `resize` (Tastatur fährt ein) und beim `focusin` auslösen, nicht bei `scroll`.
- **Sicherheit:** niedrig bis mittel (Leistungsteil sicher, Wirkung auf die Bedienung nur am Gerät prüfbar).

#### N5: Wunschliste veraltet, Begriffe im neuen Menütext

- **Fundstelle:** `docs/wishlist.md:15`, `training/src/app.js:343`.
- **Beschreibung:**
  - `docs/wishlist.md:15` führt „Pause beim Seitenwechsel im Halte-Countdown einstellbar: heute fest 5 s“ noch als Idee, obwohl 3.2.0 das umsetzt.
  - Der Hinweis im Menü lautet „Pause zwischen den Seiten bei Halte-Übungen pro Seite“. „Pause“ ist in der App sonst die Satzpause (Pausentimer, `restSec`).
  - „Halte-Übung“ und „Seitenwechsel“ stehen nicht in `docs/begriffe.md`. Die Spezifikation sagt „Haltezeit-Übung“ (§5 „Halten“, `views/live.js` „Haltezeit-Übung“).
- **Auswirkung:** Die Doku ist veraltet. Im Menü können Satzpause und Wechselzeit verwechselt werden.
- **Empfehlung:**
  - Eintrag in der Wunschliste als erledigt (3.2) entfernen.
  - Den Text z. B. so fassen: „Zeit zum Seitenwechsel bei Haltezeit-Übungen pro Seite. Gilt nur auf diesem Gerät.“
  - „Seitenwechsel“ in `docs/begriffe.md` eintragen (`CLAUDE.md`: neue Begriffe vor der Verwendung eintragen).
- **Sicherheit:** hoch.

## Für die Checkliste am echten iPhone (aus dieser Prüfung)

1. Training fortsetzen bzw. in die App zurückkehren, wenn der aktuelle Satz weit unten steht (Seitenende): Pausenleiste und Tab-Leiste bleiben unten, auch beim Scrollen in beide Richtungen.
2. Notiz zur Übung im Hochformat: Feld über der Tastatur, Sheet scrollbar, nach dem Schließen der Tastatur reicht das Sheet wieder bis ganz unten (N1).
3. Direkt nach dem Tippen der Notiz „Fertig“ bzw. „Speichern“ antippen: Der erste Tap wirkt (N3).
4. Bei offener Tastatur im Sheet nach oben scrollen: Das Feld zieht nicht zurück (N4).
5. Seitenwechsel 15 s: Countdown nach Wechsel in eine andere App und zurück weiterhin korrekt.

## Quellen

- Apple Developer Forums, „visualViewport … iOS 26“: https://developer.apple.com/forums/thread/800125
- WebKit Bug 297779 (dort verlinkt): https://bugs.webkit.org/show_bug.cgi?id=297779
- WebKit Bug 191204, „Broken viewport mechanics when software keyboard is visible“: https://bugs.webkit.org/show_bug.cgi?id=191204
- dev.to, „Fixing the iOS standalone PWA keyboard bug that shrinks your viewport“: https://dev.to/cederhook/fixing-the-ios-standalone-pwa-keyboard-bug-that-shrinks-your-viewport-for-good-63d
- quirksmode, „Toolbars, keyboards, and the viewports“: https://www.quirksmode.org/blog/archives/2017/06/toolbars_keyboa.html
