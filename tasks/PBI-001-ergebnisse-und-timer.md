# PBI-001: Ergebnisse und Timer

- **Status:** fertig
- **Datum:** 2026-12-16

## Direktive

Speichere gelöste Level und ihre Zeit lokal im Browser. Zeige einen Live-Timer
pro Level und einen Ergebnis-Dialog mit Zurücksetzen.

## Kontext

Verändert `specs/game/spec.md` (Nicht-Ziel „kein gespeicherter Fortschritt"
fällt weg), `src/main.js`, `src/view.js`, `index.html`, `styles.css`. Neuer
Modul `src/progress.js`, neuer Test `tests/progress.test.js`.

## Abnahme

- [ ] `python3 tools/check.py` endet mit Exit-Code 0.
- [ ] Gelöste Level und beste Zeiten liegen in `localStorage` unter `tidy-game:results`.
- [ ] Der Dialog zeigt alle Level; „Ergebnisse zurücksetzen" löscht den Speicher.
- [ ] `#timer` zeigt die laufende Zeit; es gibt kein Zeitlimit.
- [ ] Neue Versionen löschen die Ergebnisse nicht automatisch.

## Nicht-Ziel

- Kein serverseitiger Speicher, kein Konto, kein Netzwerk.
- Keine Level-Auswahl; der Dialog zeigt nur Ergebnisse.

## Ergebnis

Branch `vibe/fortschritt-timer-eed35d`, Pull Request auf `main`. Gelernt:
`localStorage`-Zugriff kann werfen (privates Fenster), deshalb try/catch um
jeden Zugriff.
