# tidy-game

Ein Sortier-Spiel im Browser — gedacht für Desktop und Handy.

Stand: **Level 1 ist spielbar**. Die Seite ist bewusst ohne Build gebaut: reines
HTML, CSS und JavaScript (ES-Module), keine Abhängigkeiten, kein `node_modules`.

## Level 1

Das Regal hat sechs Fächer. In ein Fach passen drei Sachen. Am Start liegen drei
Sorten im Regal: Milch, Schokolade und Konserve. Drei Fächer sind leer.

Ziehe die oberste Sache mit der Maus oder dem Finger in ein anderes Fach. Nur die
oberste Sache eines Fachs ist greifbar. Das Zielfach bekommt einen grünen Rand,
wenn es die Sache aufnimmt. Nimmt das Fach die Sache nicht auf, schüttelt es sich
kurz. Liegt die Sache über keinem Fach, gleitet sie zurück.

Ein Fach ist fertig, wenn drei gleiche Sachen darin liegen. Es wird grün und
nimmt nichts mehr an. Sind alle drei Sorten fertig, meldet das Spiel das Ende des
Levels. Der Zähler über dem Regal zählt die fertigen Sorten. Mit „Neu starten“
beginnt das Level von vorn.

Jedes Fach ist ein Knopf. Mit der Tastatur: Tab bis zu einem Fach, dann Enter
oder Leertaste. Das wählt das Fach. Ein zweites Fach wählen legt die oberste
Sache um. Ein Klick mit der Maus wählt kein Fach. Dort zieht man die Sache.

Die Sachen sind 3D-Bilder aus dem Projekt Microsoft Fluent Emoji (Lizenz MIT).
Regal und Bühne sind mit CSS gezeichnet, im gleichen weichen Look: helle
Glanzkanten, weiche Schatten. Die Herkunft der Bilder steht in
`assets/CREDITS.md`.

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

Der Befehl prüft ohne Browser, was ohne Browser prüfbar ist: dass `index.html`
wohlgeformt ist, dass alle IDs und Klassen aus `src/app.js` im HTML existieren,
dass jede im HTML und im Skript verwendete Klasse eine CSS-Regel hat, dass jede lokale Bild-
und Dateireferenz existiert und dass keine Debug-Reste im Code stehen.
Exit-Code 0 heißt: alles gut.

Die Sortier-Logik prüft `check.py` nicht. Dafür braucht es einen Browser.

GitHub Actions führt denselben Befehl bei jedem Pull Request und bei jedem Push
auf `main` aus. Der Workflow steht in `.github/workflows/check.yml`. Ein roter
Lauf stoppt den Merge nur, wenn `main` geschützt ist und den Check als Pflicht
verlangt. `main` ist derzeit nicht geschützt, ein roter Lauf ist also ein
Hinweis, keine Sperre.

## Aufbau

```text
index.html                  Seite und Startzustand von Level 1
styles.css                  Gestaltung, responsiv, heller Holz-Look
src/app.js                  Sortier-Logik als ES-Modul (Zeiger und Tastatur)
assets/items/               drei 3D-Bilder der Sorten (256 × 256, transparent)
assets/CREDITS.md           Herkunft und Lizenz der Bilder
tools/check.py              statische Prüfung, siehe oben
.github/workflows/check.yml Prüfung in GitHub Actions
```

## Veröffentlichen

Die Seite läuft über GitHub Pages, Quelle ist der Branch `main`, Ordner `/`
(Wurzel). Ein Push auf `main` löst den Build aus, nach ein bis zwei Minuten ist
die neue Fassung online:

<https://juergenwiesler-del.github.io/tidy-game/>

Weil die Projektseite unter einem Unterpfad liegt, bleiben alle Pfade in den
Dateien **relativ** (`styles.css`, `src/app.js`). Absolute Pfade wie
`/styles.css` würden dort ins Leere zeigen.

## Mitarbeit

Bitte keine direkten Commits auf `main`. Der Ablauf steht in
[AGENTS.md](AGENTS.md) und [CONTRIBUTING.md](CONTRIBUTING.md).
