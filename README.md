# tidy-game

Ein Aufräum-Spiel im Browser — gedacht für Desktop und Handy.

Stand: **Level 1 ist spielbar**. Die Seite ist bewusst ohne Build gebaut: reines
HTML, CSS und JavaScript (ES-Module), keine Abhängigkeiten, kein `node_modules`.

## Level 1

Der Schrank hat vier Fächer: Kleidung, Schuhe, Taschen und Spielzeug. In zwei
Kisten liegen neun Sachen. Zieh jede Sache in das Fach mit der gleichen Sorte.
Ein falsches Fach nimmt die Sache nicht an und schüttelt sich kurz. Ein Zähler
über dem Schrank zeigt den Fortschritt. Sind alle neun Sachen einsortiert,
meldet das Spiel das Ende des Levels.

Die Gegenstände sind 3D-Bilder aus dem Projekt Microsoft Fluent Emoji (Lizenz
MIT). Schrank und Kisten sind mit CSS gezeichnet, im gleichen weichen Look:
helle Glanzkanten, weiche Schatten. Die Herkunft der Bilder steht in
`assets/CREDITS.md`.

Die Steuerung nutzt Pointer Events, also Maus, Stift und Finger. Mit der
Tastatur geht es auch: Tab bis zu einer Sache, dann Enter oder Leertaste.
Die Sache springt dann selbst ins richtige Fach.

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
dass jede im HTML verwendete Klasse eine CSS-Regel hat, dass jede lokale Bild-
und Dateireferenz existiert und dass keine Debug-Reste im Code stehen.
Exit-Code 0 heißt: alles gut.

Die Zieh- und Zähl-Logik prüft `check.py` nicht. Dafür braucht es einen Browser.

GitHub Actions führt denselben Befehl bei jedem Pull Request und bei jedem Push
auf `main` aus. Der Workflow steht in `.github/workflows/check.yml`. Ein roter
Lauf stoppt den Merge nur, wenn `main` geschützt ist und den Check als Pflicht
verlangt. `main` ist derzeit nicht geschützt, ein roter Lauf ist also ein
Hinweis, keine Sperre.

## Aufbau

```text
index.html                  Seite und Markup von Level 1
styles.css                  Gestaltung, responsiv, Knet-Look
src/app.js                  Spiellogik als ES-Modul (Pointer Events für Maus und Touch)
assets/items/               neun 3D-Bilder der Gegenstände (256 × 256, transparent)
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
