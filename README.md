# tidy-game

Ein Sortier-Spiel im Browser — gedacht für Desktop und Handy.

Stand: **fünf Level sind spielbar**. Die Seite ist bewusst ohne Build gebaut:
reines HTML, CSS und JavaScript (ES-Module), keine Abhängigkeiten, kein
`node_modules`.

## Spielen

Das Regal hat sechs Fächer. In ein Fach passen drei oder vier Sachen. Am Start
liegen die Sorten gemischt im Regal. Einige Fächer sind leer.

Ziehe eine Sache mit der Maus oder dem Finger in ein anderes Fach. Du kannst
jede Sache greifen, nicht nur die oberste. Eine Ausnahme gibt es: ein fertiges
Fach gibt nichts mehr her.

Das Zielfach bekommt einen grünen Rand, wenn es die Sache aufnimmt. Nimmt das
Fach die Sache nicht auf, schüttelt es sich kurz. Liegt die Sache über keinem
Fach, gleitet sie zurück.

Ein Fach nimmt jede Sorte auf, solange Platz frei ist. Ein Fach ist fertig, wenn
es voll ist und nur eine Sorte enthält. Es wird grün und nimmt nichts mehr an.
Sind alle Sorten fertig, meldet das Spiel das Ende des Levels.

Links und rechts vom Level-Namen stehen zwei Pfeile. Damit wechselst du das
Level in beide Richtungen. Der Wechsel läuft im Kreis: nach Level 5 kommt
Level 1. Mit „Neu starten“ beginnt das aktuelle Level von vorn.

Es gibt keine Tastaturbedienung. Das Spiel ist auf Zeigen und Ziehen ausgelegt.

## Die Level

| Level | Name           | Sorten | Plätze je Fach | Fächer |
| ----- | -------------- | ------ | -------------- | ------ |
| 1     | Kleiner Vorrat | 3      | 3              | 6      |
| 2     | Vier Sorten    | 4      | 3              | 6      |
| 3     | Fünf Sorten    | 5      | 3              | 6      |
| 4     | Große Fächer   | 5      | 4              | 6      |
| 5     | Voller Schrank | 5      | 4              | 6      |

Die Schwierigkeit steigt von Level zu Level. `tools/levels.mjs` baut für jedes
Level eine Zugfolge und spielt sie mit den echten Regeln nach. Damit ist das
Level lösbar. Das Werkzeug prüft auch, ob jede Sorte genau einmal in ein Fach
passt, und ob die Zahl der wandernden Sachen steigt.

Die Level stehen als Daten in `src/levels.js`. Ein Level ist eine Liste von
Fächern, von unten nach oben. Die letzte Sorte liegt oben.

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

Der Befehl prüft zwei Bereiche:

- **Ohne Node:** `index.html` ist wohlgeformt. Alle IDs aus den Skripten
  existieren im HTML. Jede Klasse aus HTML und Skript hat eine CSS-Regel, und
  keine CSS-Regel ist übrig. Jede lokale Bild- und Dateireferenz existiert. Das
  Modul-Script ist eingebunden, und es gibt keine Debug-Reste.
- **Mit Node:** alle Level sind lösbar, und die Schwierigkeit steigt
  (`node tools/levels.mjs`).

Ohne Node auf dem Rechner läuft nur der erste Teil. Das Skript sagt das offen.
Exit-Code 0 heißt: alles gut.

## Aufbau

```text
index.html                  Seite und leerer Rahmen für das Regal
styles.css                  Gestaltung, responsiv, heller Holz-Look
src/items.js                die Sorten und ihre Bilder
src/levels.js               die fünf Level als Daten
src/rules.js                die Regeln als reine Funktionen, ohne DOM
src/view.js                 zeichnet den Zustand ins DOM
src/main.js                 Einstieg: Zeiger, Züge, Level-Wechsel
tools/levels.mjs            Solver und Level-Prüfung (braucht Node)
tools/check.py              statische Prüfung, siehe oben
tools/add-item.py           holt ein Bild aus dem Emoji-Projekt
assets/items/               Bilder der Sorten (256 × 256, transparent)
assets/CREDITS.md           Herkunft und Lizenz der Bilder
package.json                sagt Node, dass src/ aus ES-Modulen besteht
```

## Eine Sorte ergänzen

Das Skript holt das 3D-Bild aus dem Projekt Microsoft Fluent Emoji:

```bash
python3 tools/add-item.py brot "Bread"
```

Dann zwei Zeilen eintragen: die Sorte in `src/items.js` und die Herkunft in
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

## Mitarbeit

Bitte keine direkten Commits auf `main`. Der Ablauf steht in
[AGENTS.md](AGENTS.md) und [CONTRIBUTING.md](CONTRIBUTING.md).
