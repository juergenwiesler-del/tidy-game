# PBI-005: Review-Funde beheben

- **Status:** fertig
- **Datum:** 2026-12-17

## Direktive

Behebe die Funde aus dem Repo-Review. Korrigiere den Sortenzähler, vereinheitliche
die Zugprüfung und validiere die gespeicherten Ergebnisse. Aktualisiere README und
Tests.

## Kontext

Die Spec beschreibt die Spielregeln in `specs/game/spec.md`. Betroffen sind
`src/view.js`, `src/main.js`, `src/rules.js`, `src/progress.js`,
`tools/levels.mjs` und die Tests.

## Abnahme

- [x] `python3 tools/check.py` endet mit Exit-Code 0.
- [x] Showcase-Level zählen ihre Sorten korrekt.
- [x] Zielmarkierung, Drop und Solver verwenden dieselbe Zugprüfung.
- [x] Ungültige Speicherstände erzeugen keine ungültige Zeitanzeige.
- [x] README beschreibt alle 13 Level.
- [x] Neue Regeln und Speicherfälle haben Tests.

## Nicht-Ziel

- Keine neue Spielmechanik.
- Keine Tastatursteuerung des Spiels.
- Keine Abhängigkeiten und kein Build-Schritt.

## Ergebnis

Branch `vibe/review-funde-aff476`. Geprüft mit `python3 tools/check.py` und dem
CI-Selbsttest. Die Pull-Request-Adresse wird nach dem Push ergänzt.
