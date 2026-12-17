# Spec: Tidy Game

Diese Spec beschreibt den Soll-Zustand des Spiels. Der Code erfüllt sie. Eine
Änderung am Verhalten beginnt hier.

## Zweck

Tidy Game ist ein Sortier-Spiel im Browser. Die Spielerin zieht Items in
Fächer. Ein Fach ist fertig, wenn es voll ist und nur eine Sorte enthält. Sind
alle Fächer fertig, ist das Level gewonnen.

Das Spiel läuft ohne Build und ohne Abhängigkeiten. Ein Push auf `main`
veröffentlicht die Seite über GitHub Pages.

## Begriffe

| Begriff | Bedeutung |
| --- | --- |
| **Item** | Ein Element im Regal. Ein Item hat eine Nummer (`id`) und eine Sorte (`type`). |
| **Sorte** | Die Art eines Items, zum Beispiel `milch`. Die Sorten stehen in `src/types.js`. |
| **Fach** | Ein Platz im Regal. Ein Level hat höchstens 10 Fächer. |
| **Level** | Ein Startzustand aus Fächern und Sorten, mit eigenem Namen. |
| **Zug** | Ein Item aus einem Fach nehmen und rechts an ein anderes Fach legen. |
| **fertig** | Ein Fach ist fertig, wenn es voll ist und nur eine Sorte enthält. |
| **gewonnen** | Das Level ist gewonnen, wenn jedes Fach leer oder fertig ist. |

## Datenmodell

Ein Level steht in `src/levels.js`:

```js
{ name: 'Kleiner Vorrat', order: 1, capacity: 3, bins: [['milch', 'schoko', 'milch'], [], …] }
```

- `name` ist der Name in der Kopfzeile.
- `order` bestimmt die Anzeige und Navigation innerhalb der Kategorie.
- `capacity` ist die Zahl der Plätze je Fach. Erlaubt sind 3 und 4.
- `bins` ist ein Array je Fach, von links nach rechts. Die letzte Sorte liegt rechts. Ein Eintrag ist eine Sorte als Text oder ein Objekt `{ type, fx, frozen }` mit Sonderregel.
- `locked` ist optional: Indizes verschlossener Fächer. Nur ein Item mit `fx: 'key'` öffnet ein verschlossenes Fach.
- `category: 'bonus'` markiert Bonus-Level. Ohne diese Markierung ist ein Level regulär.
- `expanded: true` markiert die 10 neuen regulären Level. Sie haben Kapazität 3, höchstens 10 Fächer und keine Sondermechaniken.

Der Spielzustand ist ein Array von Fächern. Ein Item im Zustand hat die Form
`{ id, type }`. Die Nummer bleibt über alle Züge gleich. So behält das Item
sein Bildelement, und die Bewegung bleibt weich.

Der Fortschritt steht in `localStorage` unter dem Schlüssel `tidy-game:results`:

```js
{ "done": [0, 2], "times": { "0": 42, "2": 17 } }
```

- `done` sind die Indizes der gelösten Level in `LEVELS`.
- `times` hält je Level-Index die beste Zeit in Sekunden.
- Der `LEVELS`-Index bleibt die Speicher-ID. `order` ändert nur Anzeige und Navigation.
- Ungültige Einträge werden beim Laden verworfen.
- Fehlt eine Zeit für ein gelöstes Level, zeigt der Dialog `Zeit nicht verfügbar`.

Der Schlüssel hat keine Versionsnummer. Neue Versionen löschen die Ergebnisse
nicht; nur der Nutzer setzt sie im Dialog zurück.

## Regeln

Die Regeln stehen als reine Funktionen in `src/rules.js`. Sie kennen kein DOM.

| Nr. | Regel | Funktion |
| --- | --- | --- |
| R1 | Jedes Item ist greifbar, solange sein Fach nicht fertig ist. | `isGrabbable` |
| R2 | Ein Fach nimmt jede Sorte auf, solange ein Platz frei ist. | `hasSpace` |
| R3 | Ein Fach ist fertig, wenn es voll ist und nur eine Sorte enthält. | `isComplete` |
| R4 | Ein fertiges Fach gibt nichts mehr her. | `isGrabbable` |
| R5 | Ein Zug legt das Item rechts an das Zielfach. | `moveItem` |
| R6 | Das Level ist gewonnen, wenn jedes Fach leer oder fertig ist. | `isWon` |
| R7 | Ein verschlossenes Fach nimmt nur den Schlüssel (`fx: 'key'`) auf; der Schlüssel öffnet es dauerhaft. | `getMoveBlocker`, `openLock` |
| R8 | Gefrorene Items (`fx: 'ice'`) sind nicht greifbar; jeder Zug taut alle Eis-Items um 1 auf. Das ❄️-Abzeichen verschwindet beim Auftauen. | `isFrozen`, `moveItem` |
| R9 | Eine Bombe (`fx: 'bomb'`) auf einer fremden Sorte öffnet den Bomben-Dialog; danach startet das Level neu. | `getMoveBlocker`, `wouldExplode` |

Ein Zug gibt einen neuen Zustand zurück. Der alte Zustand bleibt unverändert.

## Invarianten

Diese Aussagen müssen jederzeit gelten. Eine Prüfung setzt sie durch.

| Invariante | Prüfung |
| --- | --- |
| Die Kapazität eines Levels ist 3 oder 4. | `tools/levels.mjs` |
| Erweiterte Level haben Kapazität 3, höchstens 10 Fächer und keine Sondermechaniken. | `tools/levels.mjs`, `tests/levels.test.js` |
| Ein Level hat höchstens 10 Fächer. | `tools/levels.mjs` |
| Jede Sorte kommt in einem Level genau `capacity`-mal vor. | `tools/levels.mjs` |
| Kein Fach ist am Start schon fertig. | `tools/levels.mjs` |
| Jedes Level ist lösbar. | `tools/levels.mjs` |
| Die Schwierigkeit fällt in der regulären Reihenfolge nach `order` nicht ab (Bonus-Level ausgenommen). Sie ist die Zahl der Züge in der Lösung; bei Gleichstand zählt die Zahl der wandernden Items. | `tools/levels.mjs` |
| Die Ergebnisse liegen in `localStorage` und bleiben über Versionen erhalten; nur der Nutzer setzt sie zurück. | `tests/progress.test.js` |
| Die Regeln halten ihre Zusagen. | `tests/rules.test.js` |
| Die Seite lädt und zeichnet das erste Level. | `tests/app.test.js` |
| Jede Klasse und jede ID aus dem Code hat eine Gegenstelle. | `tools/check.py` |
| Jede Dateireferenz existiert. | `tools/check.py` |

Alle Prüfungen laufen mit `python3 tools/check.py`. Die CI startet denselben
Befehl bei jedem Pull Request. Fehlt Node, endet die Prüfung mit einem Fehler.
Sie meldet dann nicht, dass alles gut ist.

## Oberfläche

`src/view.js` zeichnet den Zustand ins DOM. `src/main.js` verbindet Zeiger,
Regeln und Anzeige. Der Vertrag zwischen beiden:

| Element | Aufgabe |
| --- | --- |
| `#shelf` | Hält die Fächer als `.bin` mit `data-index`. Jedes Item ist ein `.item`. |
| `#shelf[data-slots]` | Setzt die Spaltenzahl je Fach. `4` ergibt vier Spalten. |
| `#shelf[data-bins]` | Bestimmt das Layout bei mehr als 6 Fächern. |
| `#progress` | Zeigt `n / m Sorten sortiert`. |
| `#status` | Live-Zeile für die Vorlesehilfe. |
| `#done` | Meldung für das Ende. Sie ist versteckt, solange das Level läuft. |
| `#level-name` | Kategorie, Name und Nummer des Levels. |
| `#prev`, `#next`, `#reset` | Wechselt innerhalb der aktuellen Kategorie oder startet neu. |
| `#timer` | Laufende Zeit des Levels als `m:ss`. Es gibt kein Zeitlimit. |
| `#results` | Öffnet den Dialog mit der Ergebnisübersicht. |
| `#results-dialog` | Dialog mit regulären Leveln und Bonus separat, Status und bester Zeit. |
| `#results-list` | Liste der regulären Level. Klick oder Enter wechselt zum Level. |
| `#bonus-list` | Liste der Bonus-Level. Klick oder Enter wechselt zum Bonus-Level. |
| `#results-reset` | Setzt alle gespeicherten Ergebnisse zurück. |
| `#results-close` | Schließt den Dialog. |
| `#boom-dialog` | Dialog nach einer explodierten Bombe. |
| `#boom-ok` | Schließt den Bomben-Dialog; das Level startet danach neu. |
| `document.title` | `Level n – Tidy Game` oder `Bonus n – Tidy Game`. |

Ein Zeigerdruck gilt ab 6 Pixeln Strecke als Ziehen (`DRAG_THRESHOLD`). Kürzer
ist ein Klick. Dann bewegt sich nichts.

Die Meldungen lauten:

- `Level n von m: Name.` oder `Bonus n von m: Name.` beim Start
- `Neu gestartet.`
- `Fach n ist fertig.`
- `Sorte liegt in Fach n.`
- `Fach n ist voll.`
- `Fach n ist verschlossen.`
- `Noch gefroren.`
- `Die Bombe ist explodiert!`
- `Ergebnisse zurückgesetzt.`
- Der Satz aus `#done` für den Sieg

Die Level einer Kategorie laufen im Kreis. Reguläre und Bonus-Navigation sind
getrennt. Beim Öffnen startet das Spiel im ersten nicht gelösten regulären Level;
sind alle regulären Level gelöst, im ersten regulären Level.

## Nicht-Ziele

- Kein Build, kein Bundler, keine Abhängigkeiten. Siehe ADR 0001.
- Keine Tastaturbedienung. Das Spiel ist auf Zeigen und Ziehen ausgelegt.
- Kein Konto, kein Netzwerk. Der Fortschritt liegt nur lokal im Browser.
- Keine Level-Auswahl über die Adresse.
- Erweiterte Level (`expanded: true`) verwenden keine Sondermechaniken.
- Kein `z-index` an `.bin` oder `.bin-items`. Siehe ADR 0002.

## Diese Spec ändern

Eine Änderung am Verhalten beginnt hier. Danach folgen Code und Prüfung. Nenne
die betroffene Regel oder Invariante im Pull Request.
