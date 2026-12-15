# tidy-game

Ein Aufräum-Spiel im Browser — gedacht für Desktop und Handy.

Stand: **Phase 0**, das Grundgerüst steht. Die Seite ist bewusst ohne Build
gebaut: reines HTML, CSS und JavaScript (ES-Module), keine Abhängigkeiten,
kein `node_modules`. Was auf der Seite zu sehen ist, ist noch keine Spielmechanik,
sondern eine Sortier-Demo: Sie prüft, ob Ziehen mit Maus und Finger funktioniert.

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
dass jede im HTML verwendete Klasse eine CSS-Regel hat und dass keine
Debug-Reste im Code stehen. Exit-Code 0 heißt: alles gut.

GitHub Actions führt denselben Befehl bei jedem Pull Request und bei jedem Push
auf `main` aus. Der Workflow steht in `.github/workflows/check.yml`. Ein roter
Lauf stoppt den Merge nur, wenn `main` geschützt ist und den Check als Pflicht
verlangt. `main` ist derzeit nicht geschützt, ein roter Lauf ist also ein
Hinweis, keine Sperre.

## Aufbau

```text
index.html                  Seite und Markup der Demo
styles.css                  Gestaltung, responsiv, hell und dunkel
src/app.js                  Spiellogik als ES-Modul (Pointer Events für Maus und Touch)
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
