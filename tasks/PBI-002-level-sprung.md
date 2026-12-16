# PBI-002: Sprung zum ersten offenen Level

- **Status:** fertig
- **Datum:** 2026-12-16

## Direktive

Beim Öffnen das erste nicht gelöste Level starten. Im Ergebnis-Dialog per
Klick oder Tastatur zu einem Level wechseln.

## Kontext

Erweitert `specs/game/spec.md` (Oberfläche), `src/main.js`, `src/view.js`,
`styles.css`. Baut auf PBI-001 (Ergebnisse in `localStorage`) auf.

## Abnahme

- [ ] `python3 tools/check.py` endet mit Exit-Code 0.
- [ ] Beim Laden startet das erste nicht gelöste Level; bei allen gelösten Level 1.
- [ ] Einträge in `#results-list` sind klick- und tastaturbedienbar und wechseln zum Level.

## Nicht-Ziel

- Keine Level-Auswahl außerhalb des Dialogs.
- Kein automatisches Weiterschalten nach dem Sieg.

## Ergebnis

Branch `vibe/level-sprung-eed35d`, Pull Request auf `main`.
