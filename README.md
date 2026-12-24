# tidy-game

Tidy Game und ein Punktezähler für Flip 7 im Browser — gedacht für Desktop und Handy.

Stand: **20 reguläre Level und 3 Bonus-Level sind spielbar**. Die Seite ist
bewusst ohne Build gebaut:
reines HTML, CSS und JavaScript (ES-Module), keine Abhängigkeiten, kein
`node_modules`.

## Spielauswahl

Beim Öffnen der Seite wählst du **Tidy Game** oder **Flip 7**. Nach der Auswahl
wechselst du über die Reiter-Leiste zwischen beiden Bereichen. Die Auswahl
erscheint bei jedem Neuladen wieder. Gespielte Level und Flip-7-Punktzahlen
bleiben trotzdem lokal gespeichert.

## Spielen

Das Regal hat höchstens zehn Fächer. In ein Fach passen drei oder vier Items.
Am Start liegen die Sorten gemischt im Regal. Einige Fächer sind leer.

Ziehe ein Item mit der Maus oder dem Finger in ein anderes Fach. Du kannst
jedes Item greifen, auch das gerade abgelegte. Eine Ausnahme gibt es: ein
fertiges Fach gibt nichts mehr her.

Das Zielfach bekommt einen grünen Rand, wenn es das Item aufnimmt. Nimmt das
Fach das Item nicht auf, schüttelt es sich kurz. Liegt das Item über keinem
Fach, gleitet es zurück.

Ein Fach nimmt jede Sorte auf, solange Platz frei ist. Ein Fach ist fertig, wenn
es voll ist und nur eine Sorte enthält. Es wird grün und nimmt nichts mehr an.
Sind alle Sorten fertig, meldet das Spiel das Ende des Levels.

Links und rechts vom Level-Namen stehen zwei Pfeile. Damit wechselst du innerhalb
der aktuellen Kategorie in beide Richtungen. Reguläre Level laufen im Kreis:
nach Level 20 kommt Level 1. Bonus-Level öffnest du im separaten Bonus-Bereich
im Ergebnis-Dialog. Mit „Neu starten“ beginnt das aktuelle Level von vorn.

Das Spiel selbst hat keine Tastaturbedienung. Es ist auf Zeigen und Ziehen ausgelegt.

## Flip 7 Punktezähler

Der Zähler startet mit zwei Spielern. Namen lassen sich ändern. Über
„Spieler hinzufügen“ und „Entfernen“ passt du die Runde an. Mindestens ein
Spieler bleibt bestehen.

Trage die Rundenpunkte in das Zahlfeld ein. Plus und Minus ändern den Wert um
1. „Addieren“ rechnet den Wert zur Gesamtpunktzahl des Spielers. Negative Werte
korrigieren eine falsche Eingabe. „Partie zurücksetzen“ löscht nach einer
Rückfrage alle Punktzahlen, aber nicht die Namen.

Namen und Punktzahlen liegen unter `tidy-game:flip7` im `localStorage`. Der
Zähler berechnet keine Kartenwerte und ermittelt keinen Gewinner. Das
offizielle Spielziel sind 200 Punkte.

## Die Level

### Regulär

| Level | Name | Sorten | Plätze je Fach | Fächer |
| --- | --- | --- | --- | --- |
| 1 | Kleiner Vorrat | 3 | 3 | 6 |
| 2 | Vier Sorten | 4 | 3 | 6 |
| 3 | Fünf Sorten | 5 | 3 | 6 |
| 4 | Frischer Mix | 5 | 3 | 6 |
| 5 | Bunter Vorrat | 5 | 3 | 6 |
| 6 | Weites Regal | 5 | 3 | 7 |
| 7 | Acht Fächer | 5 | 3 | 8 |
| 8 | Neun Fächer | 5 | 3 | 9 |
| 9 | Dichter Mix | 5 | 3 | 6 |
| 10 | Sieben Fächer | 5 | 3 | 7 |
| 11 | Breites Regal | 5 | 3 | 8 |
| 12 | Voller Mix | 5 | 3 | 6 |
| 13 | Zehn Fächer | 5 | 3 | 10 |
| 14 | Große Fächer | 5 | 4 | 6 |
| 15 | Voller Schrank | 5 | 4 | 6 |
| 16 | Ohne leeres Fach | 5 | 4 | 6 |
| 17 | Eng gefüllt | 5 | 4 | 6 |
| 18 | Viele halbe Fächer | 5 | 4 | 6 |
| 19 | Letzter freier Platz | 5 | 4 | 6 |
| 20 | Voll und bunt | 5 | 4 | 6 |

### Bonus

| Bonus | Name | Sorten | Plätze je Fach | Fächer |
| --- | --- | --- | --- | --- |
| 1 | Verschlossen | 5 | 4 | 6 |
| 2 | Eiszeit | 5 | 4 | 6 |
| 3 | Vorsicht, Bombe! | 5 | 4 | 6 |

`tools/levels.mjs` baut für jedes Level eine Zugfolge und spielt sie mit den
echten Regeln nach. Die reguläre Reihenfolge folgt `order`. Die Schwierigkeit
fällt dabei nicht ab. Die zehn neuen Level stehen auf den Plätzen 4 bis 13. Sie haben Kapazität 3,
höchstens 10 Fächer und keine Sondermechaniken. Bonus-Level mit Schlüssel, Eis
und Bombe stehen außerhalb der Schwierigkeits-Reihenfolge.

Die Level stehen als Daten in `src/levels.js`. Ein Level ist eine Liste von
Fächern, von links nach rechts. Die letzte Sorte liegt rechts. `order` bestimmt
Anzeige und Navigation. Der `LEVELS`-Index bleibt die Speicher-ID.

## Lokal starten

ES-Module laden im Browser nicht über `file://`. Deshalb braucht es einen
kleinen lokalen Server — Python 3 genügt:

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen. Auf dem Handy im selben WLAN geht das über
die IP des Rechners, zum Beispiel `http://192.168.1.20:8000`.

## Prüfen

```bash
python3 tools/check.py
```

Der Befehl prüft drei Bereiche:

- **Dateien:** `index.html` ist wohlgeformt. Alle IDs aus den Skripten
  existieren im HTML. Jede Klasse aus HTML und Skript hat eine CSS-Regel, und
  keine CSS-Regel ist übrig. Jede lokale Bild- und Dateireferenz existiert. Das
  Modul-Script ist eingebunden, und es gibt keine Debug-Reste.
- **Level:** alle Level sind lösbar, und die reguläre Schwierigkeit fällt nicht ab
  (`node tools/levels.mjs`).
- **Tests:** `node --test tests/*.test.js` prüft die Regeln in `src/rules.js`,
  den Flip-7-Zähler, seinen Speicher, die Spielauswahl und das Laden der Seite.

Der manuelle Testplan für Browser-Interaktion steht in
[docs/manual-test.md](docs/manual-test.md).

Exit-Code 0 heißt: alles gut. Fehlt Node auf dem Rechner, endet der Befehl mit
einem Fehler. Er meldet dann nicht, dass alles gut ist.

Die Prüfung startet Node ohne `LD_LIBRARY_PATH`. Eine fremde `libstdc++` bricht
den Lauf sonst.

Bei jedem Pull Request läuft derselbe Befehl in GitHub Actions. Der Workflow
prüft auch sich selbst: Zwei eingebaute Fehler müssen auffallen.

## Aufbau

```text
index.html                  Seite und leerer Rahmen für das Regal
styles.css                  Gestaltung, responsiv, heller Holz-Look
src/types.js                die Sorten und ihre Bilder
src/levels.js               Level, Kategorien und Reihenfolge
src/rules.js                die Regeln als reine Funktionen, ohne DOM
src/progress.js             Speicher für Ergebnisse und Zeiten
src/flip7.js                Flip-7-Zähler und sein lokaler Speicher
src/view.js                 zeichnet den Zustand ins DOM
src/main.js                 Einstieg: Spielauswahl, Zeiger, Züge, Level-Wechsel
tests/rules.test.js         Tests der Regeln (node --test)
tests/app.test.js           Tests für Spielauswahl, Reiter und Level 1
tests/flip7.test.js         Tests für Zähler und gespeicherte Punktzahlen
tests/progress.test.js      Tests für gespeicherte Ergebnisse
tests/view.test.js          Tests für Zähler und Ergebnisanzeige
tests/levels.test.js        Tests für Kategorien und Level-Reihenfolge
specs/game/spec.md          der Soll-Zustand: Regeln, Invarianten, Oberfläche
docs/adrs/                  Architekturentscheidungen mit Begründung
tasks/                      Aufträge, eine Datei je Auftrag (Vorlage: vorlage.md)
tools/levels.mjs            Solver und Level-Prüfung (braucht Node)
tools/check.py              die Prüfung, siehe oben
tools/add-type.py           holt ein Bild aus dem Emoji-Projekt
assets/types/               Bilder der Sorten (256 × 256, transparent)
assets/CREDITS.md           Herkunft und Lizenz der Bilder
.vibe/skills/review/        Station für das Review vor dem Pull Request
.github/workflows/check.yml Prüfung bei jedem Pull Request
package.json                sagt Node, dass src/ aus ES-Modulen besteht
```

## Eine Sorte ergänzen

Das Skript holt das 3D-Bild aus dem Projekt Microsoft Fluent Emoji:

```bash
python3 tools/add-type.py brot "Bread"
```

Dann zwei Zeilen eintragen: die Sorte in `src/types.js` und die Herkunft in
`assets/CREDITS.md`. Das Skript nennt beide Zeilen. Danach ist die Sorte in
jedem Level benutzbar.

## Veröffentlichen

Die Seite läuft über GitHub Pages, Quelle ist der Branch `main`, Ordner `/`
(Wurzel). Ein Push auf `main` löst den Build aus, nach ein bis zwei Minuten ist
die neue Fassung online:

<https://juergenwiesler-del.github.io/tidy-game/>

Weil die Projektseite unter einem Unterpfad liegt, bleiben alle Pfade in den
Dateien **relativ** (`styles.css`, `src/main.js`). Absolute Pfade wie
`/styles.css` würden dort ins Leere zeigen.

## Wie eine Änderung entsteht

Die Seite hat eine Kette und vier Tore:

```text
Auftrag  →  Branch  →  Spec lesen  →  Code und Test  →  Prüfung
         →  Review  →  Pull Request  →  Merge  →  Pages
```

- **Auftrag:** Eine Datei in `tasks/`, angelegt nach `tasks/vorlage.md`.
- **Spec:** `specs/game/spec.md` beschreibt den Soll-Zustand. Eine Änderung am
  Verhalten beginnt dort.
- **Prüfung:** `python3 tools/check.py` und die CI prüfen. Ohne grünen Lauf gibt
  es keinen Merge.
- **Review:** Ein zweiter Agent liest den Diff gegen Spec, KISS, DRY und
  YAGNI. Der Ablauf steht in `.vibe/skills/review/SKILL.md`.
- **Merge:** Entscheidet die Nutzerin. Pages veröffentlicht danach automatisch.

## Mitarbeit

Bitte keine direkten Commits auf `main`. Der Ablauf steht in
[AGENTS.md](AGENTS.md) und [CONTRIBUTING.md](CONTRIBUTING.md).
