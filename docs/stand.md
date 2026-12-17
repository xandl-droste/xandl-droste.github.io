# Arbeitsstand

Übergabe-Notiz für die nächste Sitzung (z. B. Claude Code lokal). Spezifikation: `docs/spezifikation.md`. Regeln: `CLAUDE.md`.

## Erledigt (auf `develop`)

| Schritt | Inhalt |
|---|---|
| 1 | Datenmodell, Validator, Seed-Plan, Unit-Tests |
| 2 | Live-Training: Liste, Supersets, Fokus, Timer, Autosave, Wake Lock |
| 3 | Verlauf: Liste, Detail, SVG-Graph je Übung |
| 4 | Onboarding, Import (Mehrfachauswahl, Vorschau, Merge), Export, Backup-Hinweise, Plan-Tab, CSV |
| 5 | PWA: Service Worker, Manifest, Icons, Startseite der Domain |
| 6 | Info-Seite (Impressum & Datenschutz), README, diese Notiz |
| 7a | Garmin-Spike: eigener FIT-Encoder `training/src/garmin/fit.js`, Unit-Tests `tests/fit.test.js`. Die Spike-Datei (`spike/test.fit`, `scripts/garmin-spike.mjs`) ist nach dem erfolgreichen Import in Garmin Connect wieder entfernt |
| 8, Runde 2 | Frische Reviews (`reviews/*-r2.md`), Fixes und Antworten in `reviews/umsetzung-r2.md`. Zwei hohe Findings (iOS H-1, H-2) behoben, daher folgt Runde 3 (die letzte laut Spezifikation) |
| 8, Runde 1 | Drei Reviews (`reviews/security.md`, `legal.md`, `ios-ux.md`), Fixes und Antworten in `reviews/umsetzung-r1.md` |
| 9 | Nach einer Konzeptprüfung (2026-11-15), drei Pakete: (1) Durchgänge (`cycle`), Plan-Import mit „Anpassen / Von vorn / Ganz neu“, „Plan erneut starten“, „Woche wiederholen“, Vorbelegung nach Wochenvorgabe, Steigerung nur ohne Wiederholungs-Anhebung, Einheit zählt ab der Hälfte der Sätze, Verlauf korrigieren und löschen (`deletedSessionIds`). (2) Signalton (Aus/Leise/Laut), Halte-Countdown, Gewichtsschritte 0,5 und 2,5 kg, „Später“, Notiz vom letzten Mal. (3) Garmin-Export am Abschluss, „Zuletzt“-Zeile, Folgeplan per KI, Prompt mit letzten Ergebnissen und ID-Regeln, Import-Abgleich (mit Verlauf / neu / entfallen) |
| 7b | Rückmeldung zum Spike: Import in Garmin Connect sieht gut aus. Garmin-Export: `training/src/garmin/session-fit.js`, Button „Für Garmin exportieren“ in der Verlaufs-Detailansicht, Kategorien im Seed-Plan, `doneAt` pro Satz |

Veröffentlicht wird mit `develop` → `main` als Merge-Commit (README: GitHub Pages einrichten).

## Offen

### Version 3.2: Rückmeldungen vom iPhone 13 mini (live seit 2026-12-11, Tag `v3.2.0`)

Version 3.2.0 (Minor: Dateien unverändert, Schema 3), `CHANGELOG.md` eingetragen, `npm run sw`. Auf Wunsch des Betreibers alles in einem Feature und einem Release.

| Rückmeldung des Betreibers | Stand |
|---|---|
| Pausenleiste bleibt nicht unten (seit 3.1, auch ohne Tippen; wandert beim Scrollen mit, nicht in beide Richtungen gleich) | umgesetzt, **Ursache offen**, am iPhone prüfen und dabei die iOS-Version notieren. Zweiter möglicher Auslöser laut Review r8: bekannter Fehler in iOS 26 (und Beta 27), `visualViewport` bleibt nach der Tastatur verschoben; dagegen jetzt die Selbstheilung `healViewport`. Erster Fix: Vermutete Ursache ist `scrollIntoView` aus 3.1 (Sprung zum aktuellen Satz). Safari verschiebt damit am Seitenende den sichtbaren Ausschnitt gegen das Layout-Viewport, sticky Elemente hängen dann mitten im Bild. Jetzt `window.scrollTo`, begrenzt auf den scrollbaren Bereich (`scrollPageTo` in `app.js`). Auch die Fehlermeldung im Sheet „Anderes Training“ nutzt kein `scrollIntoView` mehr |
| Tastatur verdeckt das Notizfeld im Sheet, im Hochformat nicht scrollbar | umgesetzt, am iPhone zu prüfen: Sheet-Fläche folgt `visualViewport` (CSS-Variablen `--vv-top`, `--vv-h`), Sheet endet über der Tastatur und scrollt in sich; das fokussierte Feld wird in der Sheet-Karte ins Bild gescrollt (`revealInSheet`). Bei offener Tastatur (Klasse `kb-open`) stehen die Sheet-Aktionen im Fluss |
| Seitenwechsel-Zeit beim Halten wählbar (bisher fest 5 s) | erledigt: Menü „Seitenwechsel beim Halten“ 5/10/15/20 s. Entscheidung Betreiber: nur auf dem Gerät gespeichert (`localStorage`, Schlüssel `training.holdSwitchSec`), nicht in der Trainingsdatei, daher kein Major-Sprung. Ein laufender Countdown behält seine Zeit |

`npm test` 212/212, `npm run e2e` grün (Chromium).

Selbst getroffene Entscheidungen: Ungültige gespeicherte Werte fallen auf 5 s zurück. Der Hinweis im Menü ohne Plan lautet jetzt „Stil und Signalton werden gespeichert, sobald ein Plan geöffnet ist.“ (der Seitenwechsel gilt sofort).

Per Squash-Merge in `develop` (2026-12-11).

**Review Runde 8 (2026-12-11, auf Wunsch des Betreibers nur Reviewer 3 iOS/UX und 4 Code-Qualität):** erledigt, keine kritischen oder hohen Findings. Berichte `reviews/ios-ux-r8.md`, `reviews/code-qualitaet-r8.md`, Antworten in `reviews/umsetzung-r8.md`. Umgesetzt: Selbstheilung des Ausschnitts nach der Tastatur (`healViewport`), Sheet folgt `visualViewport` nur bei offener Tastatur, kein Umbau während eines Taps, kein Springen bei Fehlermeldungen, Menütext und `aria-label`, Begriffe „Geräteeinstellung“, „Haltezeit-Übung“, „Seitenwechsel“, neue Browser-Prüfung `tests/e2e/tastatur.e2e.mjs`. `npm test` 213/213, `npm run e2e` grün (Chromium), Tastatur-Prüfung auch in WebKit. Zurückgestellt: „Seite wechseln“ vorzeitig beenden (`docs/wishlist.md`).

**Übergabe ins öffentliche Repo (2026-12-11):** wie bei 3.1. Ein Squash-Commit auf `feature/rueckmeldungen-3-2` ab `develop`, eigene Commit-Nachricht, Verweise auf das private Repo aus `docs/stand.md` entfernt (Legal N6). Squash-Merge nach `develop`, Merge nach `main`, Tag `v3.2.0`, ausgeliefert. Danach alle Feature-Branches gelöscht: Das öffentliche Repo hat nur noch `main` und `develop`, das private nur noch `develop`, auf dem Stand des öffentlichen `develop`.

**Nächster Schritt:** Der Betreiber prüft am iPhone: Pausenleiste nach Rückkehr in die App und nach „Training fortsetzen“ (dabei die iOS-Version notieren), Notiz zur Übung im Hochformat, Seitenwechsel 15 s.

**Nächste Arbeit im privaten Repo:** Das private `develop` steht seit der Übergabe (2026-12-11) auf dem Stand des öffentlichen `develop`. Neue Features wie gewohnt auf einem Feature-Branch ab `develop`. Nach jeder Übergabe das private `develop` wieder auf den Stand des öffentlichen `develop` setzen (Entscheidung Betreiber: Neuanfang statt Merge).

**Regel für kleine Patches (Entscheidung Betreiber, 2026-12-17):** Kleine Patches (Fehlerbehebung oder Textkorrektur, nur Patch-Version, keine Review-Runde) laufen direkt im öffentlichen Repo auf einem Feature-Branch ab `develop`, alles andere weiter im privaten Repo. Details in `CLAUDE.md`, Abschnitt „Öffentliches Repo und privates Repo“. Nach einem solchen Patch das private `develop` wieder auf den Stand des öffentlichen `develop` setzen. Angelegt: `feature/bugfix-3-2-1` (noch ohne Änderungen, der Fehler ist noch nicht benannt).

### Version 3.1: Rückmeldungen aus dem Training (live seit 2026-12-05, Tag `v3.1.0`)

Per Squash-Merge in `develop` (2026-12-05), Version 3.1.0 (Minor: Dateien unverändert, Schema 3), `CHANGELOG.md` eingetragen.

| Rückmeldung des Betreibers | Stand |
|---|---|
| Nur noch die Liste, kein Fokus | erledigt: Ansicht „Fokus“, Menüpunkt „Ansicht im Training“, Umschalter und RIR-Chips in der Pausenleiste entfernt. `settings.view` bleibt im Validator erlaubt (ältere Dateien), neue Dateien schreiben weiter `view: 'list'` als Vorgabe von `createTrainingFile` |
| Rückkehr in die App springt nicht zum aktuellen Satz | erledigt: Sprung bei `visibilitychange` (sichtbar), beim Start mit laufendem Training und bei „Training fortsetzen“ |
| Datumsfeld im Sheet „Anderes Training“ | erledigt: Datumsfeld ohne eigenes Aussehen, feste Höhe 44 px, bleibt in seiner Spalte. In Chromium und WebKit geprüft |
| Steigerungsvorschläge im Superset nebeneinander | erledigt: eigene Zeile unter den Sätzen, je Vorschlag unter der Spalte seiner Übung, zweizeilig („Alle Wdh. geschafft:“ / „+2,5 kg“) |

`npm test` 211/211, `npm run e2e` grün (Chromium). Browser-Prüfungen auf die Liste umgestellt (`runListSession`, `leaveAndReturn`, `activeVisible` in `tests/e2e/helpers.mjs`), neue Prüfungen für Sprung zum aktuellen Satz, Superset-Vorschläge und Datumsfeld.

Selbst getroffene Entscheidungen:
- Fokus ersatzlos entfernt: Alles, was er konnte (Stepper, Halten, RIR, Notiz vom letzten Mal), gibt es auch in der Liste bzw. im Bearbeiten-Sheet.
- Der Sprung zum aktuellen Satz passiert nur, wenn er nicht schon ganz über der Pausenleiste sichtbar ist, und nicht bei offenem Sheet oder während des Tippens. Beim Starten eines neuen Trainings bleibt die Liste oben (Warm-up sichtbar).
- Ab ca. 150 % Zoom (unter 280 px) stehen die Superset-Vorschläge untereinander wie die Sätze.
- Der Test „Dialog Training beenden passt ohne Scrollen“ prüfte bisher die Seite hinter dem Sheet. Er prüft jetzt, dass „Speichern“ ohne Scrollen sichtbar ist (das Sheet selbst scrollt bei 375 × 630 um ca. 40 px, schon vor 3.1).

**Entscheidung des Betreibers (2026-12-05):** Keine Reviews für 3.1, der Test am iPhone reicht.

**Übergabe ins öffentliche Repo (2026-12-05):** erledigt wie bei 2.0 und 3.0. Ein Squash-Commit auf `feature/rueckmeldungen-3-1` ab `develop`, eigene Commit-Nachricht, Verweise auf das private Repo aus `docs/stand.md` entfernt (Legal N6). Squash-Merge nach `develop`, Merge nach `main`, Tag `v3.1.0`, ausgeliefert. Danach alle Feature-Branches gelöscht: Das öffentliche Repo hat nur noch `main` und `develop`, das private nur noch `develop`.

### Version 3.0: andere Trainingsarten (live seit 2026-11-24, Tag `v3.0.0`)

Vorhaben: Trainings anderer Art (z. B. „Beachvolleyball · 90 min · RPE 6“) im selben Log wie die Krafttrainings. Ausgangspunkt: `docs/entwurf-2.0.md`, Abschnitt 2.4, und `docs/wishlist.md`. Der Betreiber arbeitet vom iPhone aus über die Claude-App mit einer Cloud-Sitzung.


**Ablauf wie bei 2.0:**

1. Entwurf `docs/entwurf-<name>.md` mit offenen Fragen, mit dem Betreiber abstimmen, Entscheidungen eintragen. Erst danach Code.
2. Neue Begriffe (z. B. für die Art eines Trainings) zuerst in `docs/begriffe.md` festlegen.
3. Versionsfrage im Entwurf klären: Der Validator von 2.0 lehnt unbekannte Felder ab. Sind neue Trainingsdateien für 2.0 nicht lesbar, ist es laut `CLAUDE.md` ein Major-Sprung (3.0.0, `SCHEMA_VERSION` 3), sonst 2.1.0.
4. Umsetzung in Schritten, jeder mit Tests (`npm test` grün), nach jedem Schritt committen, pushen und diesen Abschnitt nachführen.
5. Zum Schluss Spezifikation, README, `CHANGELOG.md`, `npm run sw`, Browser-Prüfung, danach Reviews (Spezifikation Abschnitt 9).

**Erledigt:** Entwurf `docs/entwurf-andere-trainingsarten.md` mit zwölf offenen Fragen (F1–F12, Übersicht in Abschnitt 8, je mit Vorschlag). Kernvorschläge: eigenes Feld `activities[]` neben `sessions[]`, nur nachträglich eintragen (Trainingsart, Datum, Dauer, RPE, Notiz), zählt nicht für Woche und Progression, erscheint in Verlauf, Archiv, Coach-Export und zusammengefasst im Agent-Prompt, kein Garmin-Export, Version 3.0.0.

**Abgestimmt (Betreiber, 2026-11-23):** alle Vorschläge F1–F12 angenommen, eingetragen in Abschnitt 9 des Entwurfs. Neue Begriffe („Krafttraining“, „anderes Training“, „Trainingsart“) stehen in `docs/begriffe.md`.

| Schritt (Entwurf Abschnitt 7) | Stand |
|---|---|
| 1 Begriffe, Datenmodell Schema 3 | erledigt: `SCHEMA_VERSION` 3, Version 3.0.0, `CHANGELOG.md` „in Arbeit“. Validator für `activities` (Grenzen `maxActivities` 2000, `maxActivityType` 60, `maxActivityMin` 600), IDs über Trainings und andere Trainings eindeutig. Neues Modul `training/src/model/activities.js` (eintragen, korrigieren, löschen, Vorschläge). Merge in `mergeTrainingFiles`. Tests `tests/activities.test.js`, `npm test` 194/194 |
| 2 UI: Sheet „Anderes Training eintragen“, Button im Heute-Tab und im Verlauf | erledigt: `training/src/views/activity.js` (Trainingsart mit Vorschlag-Chips, Datum als Datumsfeld bis heute, Dauer-Stepper ±5 ab 60 min, RPE-Regler, Notiz, Fehlermeldungen vor dem Speichern). Karte „Anderes Training eintragen“ im Heute-Tab, Button oben im Verlauf, beides nicht während eines laufenden Trainings. Backup-Status zählt andere Trainings als ungesichert. Neuer Browser-Test `tests/e2e/anderes-training.e2e.mjs` (auch in `npm run e2e`). `npm test` 196/196 |
| 3 Verlauf und Archiv: gemischte Liste, Detailansicht mit Korrektur und Löschen | erledigt: `historyEntries` in `model/history.js` (Krafttrainings und andere Trainings, neueste zuerst). Listeneintrag mit Trainingsart und „Anderes Training · 65 Min · RPE 6“, Sicherungs-Tag wie bei Trainings. Detailansicht mit Dauer, RPE, Notiz, Woche des Eintrags; im Verlauf „Korrigieren“ (Sheet mit vorbelegten Werten) und „Training löschen“ mit Rückfrage, im Archiv nur lesen. Archiv-Kopf zählt andere Trainings mit. Browser-Test erweitert. `npm test` 197/197 |
| 4 Coach-Export und Agent-Prompt | erledigt: Coach-Export mischt andere Trainings ins Log („2026-11-18 Beachvolleyball · W3 · 90 min · RPE 6“, Notiz darunter), Legende mit Zusatz nur bei vorhandenen anderen Trainings. Agent-Prompt: `activitySummaryLines` (letzte 4 Wochen bis heute, pro Trainingsart Anzahl, Dauer- und RPE-Spanne, Trainingsart als JSON-Text, Backticks maskiert), eigener Codeblock nach den letzten Ergebnissen, nur mit Plan. Button „Mit Plan und letzten Ergebnissen kopieren“ erscheint auch, wenn es nur andere Trainings gibt; Datenschutz-Hinweis nennt sie. `npm test` 199/199 |
| 5 Spezifikation, README, CHANGELOG, `npm run sw`, Browser-Prüfung, Reviews | Doku erledigt (Spezifikation: Datenmodell, Heute, Sheet, Verlauf, Coach-Export, Agent-Prompt, Nicht-Ziele, Prüfumfang Abschnitt 9; README „Andere Trainings“; CHANGELOG 3.0.0 weiter „in Arbeit“). `npm test` 199/199, `npm run e2e` grün (Chromium). Review Runde 5: ein hohes Finding (iOS H-1, erster Tap nach dem Tippen geht mit Touch verloren, betraf auch „Satz fertig“), vier mittlere; alle behoben, Antworten in `reviews/umsetzung-r5.md`. `npm test` 205/205, `npm run e2e` grün. Runde 6: ein hohes Finding (Code-Qualität H1 / iOS H-1: −/+ direkt nach dem Tippen rechnete vom alten Wert, Folge des Fixes aus Runde 5), sonst nur niedrige; alles behoben bzw. begründet in `reviews/umsetzung-r6.md`. `npm test` 207/207, `npm run e2e` grün. Es folgt Runde 7, für 3.0 die dritte und letzte. Entscheidungen des Betreibers (2026-11-24): Zweckangabe auf der Info-Seite lautet jetzt „… zum persönlichen Protokollieren von Krafttraining und anderen Trainings“ (Legal r5 N1, auch Spezifikation Abschnitt 6). Verweise auf das private Repo (Repo- und Branchnamen) werden vor der Übergabe auch aus den Berichten in `reviews/` entfernt; das geht der Regel „Berichte nicht umschreiben“ vor (Legal r6 N5) |

Selbst getroffene Entscheidungen in Schritt 1: Das Feld `activities` fehlt in der Datei, solange es keine anderen Trainings gibt (auch nach dem Löschen des letzten). Gelöschte andere Trainings nutzen `deletedSessionIds` mit, deshalb müssen IDs über beide Listen eindeutig sein. Beim Zusammenführen zählen andere Trainings in „Training(s) zusammengeführt“ mit (beides sind Trainings laut `docs/begriffe.md`). Trainingsart: Leerzeichen am Rand entfernt, mehrfache Leerzeichen zu einem. Vorschläge ohne Unterschied von Groß- und Kleinschreibung, angezeigt in der zuletzt verwendeten Schreibweise. Datum in der Zukunft lehnt das Modell ab (nicht der Validator, der kennt das heutige Datum nicht). `updateActivity` lässt die Woche beim Ändern des Datums unverändert.

Selbst getroffene Entscheidungen in Schritt 2: Die Karte im Heute-Tab steht unter der nächsten Einheit (bzw. unter „Plan abgeschlossen“) und über dem Backup, mit einer Zeile Erklärung. Dauer startet bei 60 min, Schritt 5 min. Betreiber: Der große Stepper aus dem Training war im Sheet zu wuchtig, ersetzt durch ein kompaktes Feld „Dauer (Minuten)“ mit −/+ in Feldhöhe (44 px). Danach auf Wunsch Datum und Dauer nebeneinander (unter 340 px Breite untereinander). (Das in Schritt 2 vorbereitete „Löschen“ im Sheet ist in Schritt 3 wieder entfallen, gelöscht wird in der Detailansicht.) Toast nach dem Speichern: „<Trainingsart> eingetragen.“ Nebenbei behoben: Lange Wörter ohne Leerzeichen in Überschriften (z. B. ein Planname) verbreiterten die Seite, dann rutschte die Tab-Leiste aus dem Bild (aufgefallen im Import-Test mit präpariertem Plan, sichtbar erst durch die zusätzliche Karte). Jetzt `overflow-wrap: anywhere` für h1 bis h3. `npm run e2e` komplett grün (Chromium). Im Sheet der Hinweis „Zählt nicht für die Woche und ändert keine Gewichte im Plan.“

Selbst getroffene Entscheidungen in Schritt 3: Korrigieren läuft über dasselbe Sheet wie das Eintragen (Titel „Anderes Training korrigieren“), Löschen nur in der Detailansicht, nicht im Sheet. Reihenfolge am selben Tag: Krafttraining nach Beginn, anderes Training nach dem Zeitpunkt des Eintrags. Der Archiv-Kopf sagt „Krafttrainings“ nur, wenn die Datei auch andere Trainings enthält, sonst wie bisher „Trainings“. Der Verlaufsgraph pro Übung bleibt unverändert, andere Trainings haben keinen.

Selbst getroffene Entscheidungen in Schritt 4: Zusammenfassung im Prompt als Spannen statt „meist 90 min“ (z. B. `"Beachvolleyball": 7× · 60–90 min · RPE 5–7`), weil Spannen eindeutig sind. Der Prompt bittet die KI, die Belastung bei Umfang und Verteilung zu berücksichtigen, die anderen Trainings aber nicht in den Plan aufzunehmen. Notizen anderer Trainings gehen nicht in den Prompt (wie bei den Ergebnissen), nur in den Coach-Export.

Runde 7 (letzte für 3.0): keine kritischen oder hohen Findings, ein mittleres (iOS M-1: Anzeige nach ± bei fokussiertem Feld) und niedrige; behoben bzw. begründet in `reviews/umsetzung-r7.md`. `npm test` 211/211, `npm run e2e` grün (Chromium). `CHANGELOG.md` 3.0.0 ohne „in Arbeit“.

**Übergabe ins öffentliche Repo (2026-11-24):** erledigt wie bei 2.0. Stand als ein Squash-Commit auf `feature/andere-trainingsarten` ab `develop`, eigene Commit-Nachricht ohne Zwischen-Commits und Session-Links, Repo- und Branchnamen des privaten Repos aus `docs/stand.md` und `reviews/` entfernt (Legal N6). Squash-Merge nach `develop`, Merge nach `main` (`a9aee38`), Tag `v3.0.0`, ausgeliefert.

**Nächster Schritt:** Test am iPhone mit der Checkliste aus `reviews/ios-ux-r7.md` (besonders Punkt 1: Tippen und direkt danach tippen bzw. ±, Punkt 6: VoiceOver).

### Version 2.0 (live seit 2026-11-23, Tag `v2.0.0`)

Vorhaben: Hauptübungen, RIR, RPE und Notiz pro Training, Coach-Export, eine Trainingsdatei pro Durchgang, Archiv. Abgestimmter Entwurf: `docs/entwurf-2.0.md`. Begriffe: `docs/begriffe.md`.

| Schritt (Entwurf Abschnitt 6) | Stand |
|---|---|
| 1 Datenmodell Schema 2, Startwerte, RIR/RPE/Notiz im Modell, Dateiname mit Datum | erledigt (Commit „2.0 Schritt 1“), `npm test` 163/163, `npm run e2e` grün |
| 2 UI: Tag „Haupt“, RIR-Chips, RPE und Notiz im Abschluss-Dialog, Korrektur im Verlauf | erledigt: Tag „Haupt“ (Training, Plan-Tab), RIR-Chips in der Pausenleiste nach dem letzten Satz, sonst in der Karte bzw. im Fokus nach der letzten Übung, RPE als Schieberegler (Betreiber: statt 6 + 5 Chips; startet ohne Wert, Wörter von „Ruhe“ bis „maximal“, „Zurücksetzen“) und Notiz im Abschluss-Dialog, Anzeige und Korrektur im Verlauf. `npm test` 179/179, `npm run e2e` grün inkl. neuem `tests/e2e/rir.e2e.mjs` |
| 3 Coach-Export, CSV-Export entfernen, Agent-Prompt (`main`, RIR in den Ergebnissen) | erledigt: Button „Export für Coach“ im Plan-Tab mit Vorschau, „Teilen“ als `<datei>-coach.md` und „Kopieren“. CSV-Export entfernt (`csv.js`, Test, Button). Modell und Agent-Prompt vom Subagenten (u. a. Deload-Wochen mit reduzierten Sätzen in den Vorgaben, RIR im Log als `@4` mit Legende „4 = 4+“, im Prompt „RIR 4+“, Ergebnisse auch aus Startwerten). `npm test` 178/178, `npm run e2e` grün |
| 4 Abläufe Nachfolger / Ganz neu / Plan erneut starten, Sichern vor dem Wechsel, Browserspeicher aufräumen | erledigt: Import-Wahl „Anpassen / Nachfolger / Ganz neu“ („Von vorn“ entfällt, Vorbelegung bei abgeschlossenem Plan „Nachfolger“). „Plan erneut starten“ legt einen Nachfolger mit demselben Plan an. Vor jedem Wechsel auf eine andere Trainingsdatei „Erst sichern“ (nur wenn ungesichert, Abbrechen bricht ab), danach wird die bisherige im selben Schreibvorgang aus dem Browser entfernt. Beim Start: gesicherte ältere Trainingsdateien werden still entfernt, ungesicherte angeboten (Sichern, Verwerfen mit Rückfrage, Später). Plan-Tab zeigt den Vorgänger. `npm test` 178/178, `npm run e2e` grün inkl. neuem `tests/e2e/durchgang.e2e.mjs` |
| 5 Archiv-Tab | erledigt: vierter Tab „Archiv“ (auch vom Start ohne Plan erreichbar). Trainingsdatei oder Plandatei nur lesend ansehen, nur im Arbeitsspeicher: Kopf mit Datei- und Planname, Anzahl Trainings, Vorgänger; Trainings mit Graph und Detailansicht ohne Korrekturen und Löschen; Plan mit Wochenwahl; Export für Coach und Garmin-Export. Hinweis, wenn die aktive Trainingsdatei geöffnet wird. `npm test` 178/178, `npm run e2e` grün inkl. neuem `tests/e2e/archiv.e2e.mjs` |
| 6 Spezifikation, README, CHANGELOG, Browser-Prüfung, danach Reviews (Spezifikation Abschnitt 9) | erledigt: Spezifikation und README auf 2.0, Reviewer 4 Code-Qualität in Abschnitt 9 aufgenommen (Betreiber: vier Reviewer wie seit Runde 3). Review Runde 4 mit vier Reviewern ohne kritische oder hohe Findings, alle mittleren behoben bzw. begründet, Antworten in `reviews/umsetzung-r4.md`. Entscheidungen des Betreibers dazu: Dateinamen mit 4 Zeichen der fileId, Rückfrage nach Sicherung per Download, Legal N1/N2 ohne Änderung (Weitergabe macht der Nutzer selbst). `CHANGELOG.md` 2.0.0 ohne „in Arbeit“. `npm test` 183/183, `npm run e2e` grün (Chromium) |

Selbst getroffene Entscheidungen in Schritt 2: RIR-Chips in der Pausenleiste ersetzen während dieser Pause die Zeile „Als Nächstes“ (Chips 40 px hoch, Tippfläche 44 px), damit der Fokus auf 375 × 630 passt. Ein Tipp auf den gewählten RIR-Wert nimmt ihn heraus. Gewählte Chips waren durch eine CSS-Regel unsichtbar (auch Varianten-Chips in 1.x), behoben.

Entscheidungen aus Schritt 1 (siehe Commit): Namen älterer Trainings werden erst beim Ersetzen des Plans eingetragen, nicht beim Lesen. `main: false` wird nicht gespeichert. RIR entfällt, sobald ein Satz der Übung wieder geöffnet oder ein Satz hinzugefügt wird. Ein Nachfolger übernimmt die Einstellungen. Version steht schon auf 2.0.0 (Test Major = `SCHEMA_VERSION`), `CHANGELOG.md` mit „in Arbeit“.

Selbst getroffene Entscheidungen in Schritt 5: Das Archiv zeigt den Plan ab der Woche, in der die Datei zuletzt stand. Eine geöffnete Plandatei hat keinen Coach-Export (keine Trainings). Ohne aktive Trainingsdatei gibt es im Archiv keine Tabs, sondern „‹ Start“.

Selbst getroffene Entscheidungen in Schritt 4: Ungesicherte ältere Trainingsdateien werden nicht nach dem ersten Angebot gelöscht, sondern bei jedem Start wieder angeboten, bis sie gesichert oder ausdrücklich verworfen sind (sonst ginge Ungesichertes verloren). Eine eben aus einer Datei geöffnete Trainingsdatei gilt als gesichert. `startNewCycle` bleibt im Modell (alte Tests), die App nutzt es nicht mehr. Alte Dateien mit mehreren Durchgängen zeigen weiter „Durchgang N“.

**Übergabe ins öffentliche Repo (2026-11-23):** erledigt. Stand per `git merge --squash` als ein Commit auf `feature/version-2` ab `develop`, eigene Commit-Nachricht ohne Zwischen-Commits und Session-Links, Hinweis auf das private Repo entfernt (Legal N6). Squash-Merge nach `develop`, Merge nach `main`, Tag `v2.0.0`, ausgeliefert.

**Nächster Schritt:** Test am iPhone mit der Checkliste aus `reviews/ios-ux-r4.md` (besonders Punkt 4: RPE-Regler).

Browser-Prüfungen in der Cloud-Sitzung: Playwright ist vorinstalliert unter `/opt/node-tools/node_modules`. Einmal `mkdir -p node_modules && ln -sfn /opt/node-tools/node_modules/playwright node_modules/playwright && ln -sfn /opt/node-tools/node_modules/playwright-core node_modules/playwright-core`, dann App auf Port 8765 ausliefern und `npm run e2e`.

### Wo wir stehen (2026-11-21, nach Review Runde 3)

- Schritt 9, die Rückmeldungen aus der ersten Testfahrt und Review Runde 3 (`reviews/*-r3.md`, Antworten in `reviews/umsetzung-r3.md`) sind auf `main` und live.
- Das Repo wurde danach mit neuer Historie angelegt (Legal N6, siehe „Bereits entschieden“).
- Tests zuletzt: `npm test` 144/144 (e2e-Stand siehe `reviews/umsetzung-r3.md`) (die CSP-Meldungen „Refused to apply a stylesheet“ in der WebKit-Konsole gab es schon vor Schritt 9).
- `page.waitForFunction` läuft in Playwright-WebKit unter der CSP der App nicht. Der Halten-Test fragt deshalb per `evaluate` ab. Andere `waitForFunction`-Stellen mit `.catch(() => {})` warten in WebKit nur ihre Zeit ab.

### Nächste Schritte

1. Rückmeldungen des Betreibers aus dem Test im Studio umsetzen. Erste Runde (nach der ersten Testfahrt): Warm-up bleibt offen, keine Pause nach dem letzten Satz, Liste scrollt zum aktuellen Satz, Auswahl im Verlauf öffnet sich unter iOS nicht neu, nur noch ein Abschluss-Knopf, Umschalter Liste/Fokus in der Pausenleiste. Reviews dazu: `reviews/testfahrt-*.md` (keine kritischen oder hohen Findings; mittlere behoben). Beim nächsten Training prüft der Betreiber: ob beim Hüftbeuger „Halten starten“ da ist, die iPhone-Checkliste in `reviews/testfahrt-ios-ux.md`. Zurückgestellt (jetzt in `docs/wishlist.md`): Klimmzug unterstützt/frei als Variante im Plan.
2. Offene Punkte aus Runde 3 (in `reviews/umsetzung-r3.md` als „später“ oder „Entscheidung Betreiber“ markiert).

### Wunschliste

Feature-Ideen und zurückgestellte Review-Punkte stehen gesammelt in `docs/wishlist.md` (u. a. Querformat im Fokus-Modus, Klimmzug mit Unterstützung, alte Trainingsstände löschbar).

### Später

- Auf dem echten iPhone prüfen (Schritt 9): Signalton nach einem Tap, nach Rückkehr aus dem Hintergrund und mit Stummschalter; Kopieren des Prompts mit Ergebnissen.
- Nach dem Deploy (https) auf dem iPhone prüfen: Teilen-Menü in Safari und Chrome für `.training.json` (Ersetzen statt „(1)“) und `.fit`. Erledigt laut Betreiber: Halte-Countdown mit Seitenwechsel, Gewichts-Buttons mit feuchten Fingern, Garmin-Export und Import in Connect.
- Checkliste für das echte iPhone: `reviews/ios-ux-r2.md`, Abschnitt „Checkliste“.

### Bereits entschieden

- Offenlegung mit echten Angaben in `legal.js` (PR #1 des Betreibers). Datenschutz nach Art. 13 DSGVO ergänzt. Lizenz MIT (Rechteinhaber: GitHub-Account, damit der Name nur in `legal.js` steht).
- Nur die App wird ausgeliefert (Pages-Workflow). `docs/`, `reviews/` und `tests/fixtures/beispielplan.plan.json` bleiben öffentlich im Repo, aber nicht auf der Webseite.
- In der App gibt es keinen „Beispielplan laden“ mehr.
- Merge nach `main` vor Runde 3 (Betreiber, 2026-11-15, ersetzt „erst nach Runde 3“): erst im Studio testen.
- Repo neu angelegt (Legal N6, Betreiber, 2026-11-21): Die alte Historie enthielt persönliche Angaben des Betreibers. Das alte Repo wurde gelöscht (Sicherung als `git bundle` beim Betreiber), das neue beginnt mit einem Commit mit dem Stand nach Runde 3. Commit-IDs in `reviews/` und hier (z. B. `7c00163`, `62ce59a`) beziehen sich auf die alte Historie und sind im neuen Repo nicht auffindbar.
- Versionen (Betreiber, 2026-11-21): MAJOR.MINOR.PATCH in `package.json`, Anzeige auf der Info-Seite, Tag `vX.Y.Z` bei jedem App-Merge nach `main` (manuell, der Workflow bleibt nur lesend), Major = `SCHEMA_VERSION`. Regeln in `CLAUDE.md`, Verlauf in `CHANGELOG.md`.
- GitHub: Ruleset „Schutz main und develop“ (kein Löschen, kein Force-Push), SHA-Pinning für Actions erzwungen, erlaubt bleiben alle Actions, keine PR-Pflicht.

## Selbst getroffene Entscheidungen (bitte prüfen)

- **Pausen**, wo die Vorgabe keine nennt: 45–120 s je Übung, im Superset kürzer nach a.
- **Keine Gewichtssteigerung** (`incrementKg: 0`): Trap Bar Jump, Sprünge, Med-Ball, Klimmzug, Tibialis-Raise, Leg Curl, Hüftbeuger, Copenhagen Plank. Schulterdrücken, Pallof Press, Außenrotation +1 kg, sonst +2,5 kg.
- **Progressionsregel** misst an der oberen Grenze, die beim letzten Training ohne Deload galt (im Block gespeichert), und schlägt nur vor, wenn die aktuelle Woche die Wiederholungen nicht anhebt; Neustart am unteren Ende der aktuellen Woche. Die Schritte der −/+-Buttons sind fest (0,5 und 2,5 kg; bei Körpergewicht kein Gewichts-Stepper), `incrementKg` gilt nur für den Vorschlag.
- **Deload** gilt für jede Übung (ein Satz weniger), auch Hüftbeuger-Knieheben (Woche 7: 1 statt 2 Sätze, obwohl die Vorgabe „wie W5“ sagt). Rundung des Deload-Gewichts auf 0,5 kg, Basis ist das letzte Gewicht vor der Deload-Woche.
- **Dauer-Schätzung:** 10 Min Warm-up + Summe (Sätze × (Arbeitszeit + Pause)); Arbeitszeit = Haltezeit bzw. 3 s pro Wdh. + 20 s, pro Seite doppelt; auf 5 Min gerundet.
- **Grenzwerte beim Import** (`training/src/model/validate.js`, `LIMITS`): 5 MB, Tiefe 12, 52 Wochen, 14 Einheiten, 30 Blöcke, 20 Sätze, 100 Wdh., 1000 kg, 5000 Sessions u. a.
- **Info-Link** steht auf jedem Bildschirm unten, außer im laufenden Training. Dort ist die Info über das Menü erreichbar, damit der Fokus-Modus ohne Scrollen auf 375 × 630 passt.
- **Kein mitgelieferter Plan mehr** (Betreiber, nach Runde 2): „Beispielplan laden“ ist entfernt, der Seed-Plan liegt als `tests/fixtures/beispielplan.plan.json` nur noch im Repo. Unit-Tests und Browser-Tests nutzen ihn, die Browser-Tests laden ihn über „Plan öffnen“. Die App macht keine eigenen Netzwerkzugriffe mehr (`connect-src 'none'`).
- **Einstellungen** (Stil, Ansicht) erhöhen die `revision` nicht. Wochen-Änderung, Trainingsende, Import und Planwechsel schon.
- **FIT-Encoder selbst geschrieben** statt Garmin FIT SDK: keine fremde Lizenz, ca. 200 Zeilen. Nachrichten: file_id (manufacturer = development), event start/stop, je Satz eine `set`-Nachricht (Pausen als `set_type = rest`), lap, session (`sport = training`, `sub_sport = strength_training`, `total_cycles` = Summe der Wdh.), activity. Die Satzanzahl hat im FIT-Profil kein eigenes Session-Feld, sie ergibt sich aus den `set`-Nachrichten. Gewicht skaliert ×16, Dauer in ms.
- **Garmin-Kategorien im Seed-Plan** (Nummern aus dem FIT-Profil, SDK 21.221). Ohne Unterkategorie, weil im Profil nichts passt: Hüftbeuger-Knieheben (leg_raise), Pogo Jumps (plyo), Landmine-Drücken (shoulder_press), Pallof Press (core). Ganz ohne Kategorie (→ unknown): Tibialis-Raise. Näherungen: Trap Bar Jump = barbell_jump_squat, Approach Jump = jump_squat, Med-Ball-Wurf = medicine_ball_side_throw, Copenhagen Plank = side_plank, Schulterdrücken = seated_dumbbell_shoulder_press, Bulgarian Split Squat = dumbbell-Variante, Leg Curl (beide Varianten) = sliding_leg_curl, Außenrotation = cable_external_rotation.
- **Garmin-Kategorien im Agent-Prompt:** Tabelle der Hauptkategorien 0–31 (`training/src/garmin/categories.js`, FIT-Profil SDK 21.221) steht im Prompt, die KI soll `garminCategory` für jede Übung setzen, `garminSubcategory` nur wenn sicher. IDs möglichst nach dem englischen Übungsnamen (hilft auch dem Stichwort-Fallback). Das Beispiel im Prompt hat jetzt Kategorien. Neuere Kategorien ab 32 (Cardio-Geräte u. Ä.) bewusst weggelassen.
- **Fallback ohne `garminCategory`:** Stichwörter in ID und Name (deutsch/englisch) → nächstliegende Kategorie, sonst unknown (65534). Unterkategorie dann leer.
- **Neues optionales Feld `doneAt`** pro Satz (ISO-Zeitstempel beim Abhaken, beim Rückgängig entfernt). `schemaVersion` bleibt 1, weil das Feld optional ist. Achtung: Eine ältere App-Version würde Dateien mit `doneAt` als „unbekanntes Feld“ ablehnen; durch das Service-Worker-Update ist das nur kurz relevant.
- **Zeitachse im FIT:** Mit `doneAt` endet jeder Satz zum Abhak-Zeitpunkt, Arbeitszeit = 3 s pro Wdh. bzw. Haltezeit (pro Seite doppelt), Lücken = Pausen. Ohne `doneAt`: Sätze mit Plan-Pausen hintereinander, das letzte Satzende liegt auf `endedAt`, die freie Zeit davor gilt als Warm-up. Ist die Session kürzer als die Schätzung, werden die Pausen gekürzt.
- **FIT-Datei enthält keine Freitexte** (keine Übungsnamen, Notizen). Dateiname nur aus dem Datum: `training-JJJJ-MM-TT.fit`. MIME-Typ `application/vnd.ant.fit`; wenn das Teilen-Menü den Typ ablehnt (z. B. Chrome), wird heruntergeladen.
- **Pages-Workflow** (`.github/workflows/pages.yml`, seit Runde 1): liefert nur `index.html`, `root.css` und `training/` aus, vorher laufen die Unit-Tests. Actions per SHA gepinnt (checkout v7.0.1, upload-pages-artifact v5.0.0, deploy-pages v5.0.1). Kein `configure-pages`, weil kein Generator im Spiel ist.
- **Beispielplan ohne persönliche Tagesangaben:** `suggestedDay` beschreibt nur noch die Art der Einheit und den Abstand.
- **Doppeltipp-Sperre** 600 ms auf Satz abschließen und wieder öffnen. „Rückgängig“ steht 10 s lang im Timer statt „+30 s“, damit der Fokus-Modus nicht höher wird.
- **Gewicht weitergeben:** nur `kg`, nur an offene Folgesätze mit leerem oder altem Wert. Wiederholungen werden nicht weitergegeben.
- **Speicher voll beim Beenden:** Abschluss trotzdem, Datei-Export mit Warnung. Das laufende Training bleibt dann im Browser liegen und erscheint nach einem Neustart wieder.
- **Service Worker mit SHA-256 je Datei** (`HASHES` in `sw.js`, erzeugt von `npm run sw`). Eine Datei, deren Hash nicht passt, wird nie aus dem Cache ausgeliefert.
- **Neuzeichnen:** Werte gehen beim Tippen (`input`) in den Zustand. Zeitgesteuerte Aktualisierungen warten, solange ein Feld den Fokus hat (`softRender`). Nach einer Eingabe wird erst nach dem Loslassen des Fingers neu gezeichnet (`renderAfterTap`), damit der Tap seinen Button trifft.
- **Laufendes Training beim Start:** wird aus dem Plan neu aufgebaut (`restoreLive`), die Session wird validiert. Ist der Stand kaputt, wird er verworfen. Dazu eine Notfallansicht, falls ein Bildschirm nicht gezeichnet werden kann.
- **Unsicherer Kontext** (z. B. `http://<IP>` im WLAN): IDs über `model/id.js` mit Fallback auf `crypto.getRandomValues()`, weil `crypto.randomUUID()` dort fehlt (Bug: Plan öffnen tat nichts). Fehler beim Öffnen und Übernehmen einer Datei werden angezeigt. Hinweis beim Start. Browser-Prüfung `tests/e2e/insecure.e2e.mjs` (nur Chromium).
- **Training beenden unten:** In der Liste steht am Ende immer „Training beenden“ (nach dem letzten Satz als Haupt-Button mit „Alle Sätze erledigt“). Im Timer ersetzt dann „Abschließen“ den Button „Weiter“, „+30 s“ entfällt.
- **Querformat auf Touch-Geräten:** volle Bildschirmbreite (`orientation: landscape` und `pointer: coarse`), Sheets bis 640 px. Desktop-Browser behalten die 430-px-Spalte.
- **Neue Grenze `LIMITS.maxKeys` = 200** Schlüssel pro Objekt beim Import.
- **Wechsel auf einen anderen Trainingsstand** (Import mit anderer `fileId`): bis 1.x blieb der bisherige im Browserspeicher. Ab 2.0 verlässt er den Browser (vorher gesichert), siehe „In Arbeit: Version 2.0“.

## Bekannte Grenzen

- Browser-Prüfungen laufen jetzt in Chromium (Playwright 1.65) komplett und in WebKit (1.49) für Training und Info. Offline-Neuladen kann Playwright-WebKit nicht. Ein echtes iPhone ist weiter ungeprüft, die Checkliste steht in `reviews/ios-ux.md`.

- Clickjacking: `frame-ancestors` geht nicht per Meta-Tag, und GitHub Pages erlaubt keine eigenen Header. Gegenmaßnahme per JS: Eingebettet leert sich die App.

## Testen

```sh
npm test
npm run sw            # nach Änderungen unter training/
python3 -m http.server 8765 --bind 127.0.0.1
npm run e2e           # braucht Playwright, siehe README
```

Playwright lag in dieser Sitzung außerhalb des Repos unter `/private/tmp/claude-502/` (wird beim Neustart des Macs ggf. gelöscht, dann neu installieren). Aufruf wie zuletzt verwendet:

```sh
BASE_URL=http://127.0.0.1:8766/training/ \
PLAYWRIGHT_MODULE=/private/tmp/claude-502/security-review/node_modules/playwright/index.mjs \
PLAYWRIGHT_BROWSERS_PATH=/private/tmp/claude-502/security-review/browsers npm run e2e      # Chromium
BROWSER=webkit PLAYWRIGHT_MODULE=/private/tmp/claude-502/ios-review/node_modules/playwright/index.mjs \
PLAYWRIGHT_BROWSERS_PATH=/private/tmp/claude-502/ios-review/browsers node tests/e2e/training.e2e.mjs   # WebKit
```

Auf Port 8765 testet der Betreiber selbst, die Browser-Prüfungen liefen deshalb auf 8766.

## Browser-Prüfungen in WebKit (Cloud, Stand 2026-12-05)

Gehört zu 3.1 (nur Tests und Doku).

- Cloud-Umgebung „Workout App“: Setup-Skript installiert WebKit für Playwright 1.63, Host `cdn.playwright.dev` freigegeben, `PLAYWRIGHT_MODULE` gesetzt. Damit laufen `npm run e2e` und `BROWSER=webkit npm run e2e` ohne weitere Vorbereitung (App auf Port 8765 ausliefern).
- `tests/e2e/helpers.mjs`: In WebKit meldet die CSP Playwrights Screenshot-Stylesheet als Konsolenfehler. Diese Meldung zählt nur während `shot()` nicht als Problem.
- `tests/e2e/offline.e2e.mjs`: In WebKit schneidet `ctx.setOffline` auch den Service Worker vom Cache ab (die App selbst läuft offline, gegengeprüft durch Beenden des Servers). In WebKit startet die Prüfung deshalb einen eigenen Server (Port der App + 10, Standard 8775) und beendet ihn.
- Ergebnis vor 3.1: Chromium alle grün. WebKit alle grün bis auf `anderes-training`, das unter Last gelegentlich scheitert (2 von 6 Läufen): Der Touch-Test zu Review r5 iOS H-1 („Speichern“ nach dem Tippen der Dauer) verliert den ersten Tap, wenn zwischen `pointerup` und `click` mehr als `TAP_SETTLE_MS` (450 ms) liegen.
- Ergebnis mit 3.1 (jede Prüfung einzeln): Chromium alle grün. WebKit alle grün (`insecure` nur Chromium), auch die neuen Prüfungen von 3.1 (Sprung zum aktuellen Satz, Superset-Vorschläge, Datumsfeld). Das Datumsfeld ist damit in WebKit geprüft.

