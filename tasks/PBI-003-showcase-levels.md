# PBI-003: Showcase-Level mit Sonderregeln

- **Status:** fertig
- **Datum:** 2026-12-16

## Direktive

Drei Showcase-Level: Level 11 Schlüssel/Schloss, Level 12 Eis, Level 13 Bombe.

## Kontext

Erweitert `specs/game/spec.md` (Sonderregeln R7–R9, Datenmodell), `src/rules.js`,
`src/main.js`, `src/view.js`, `src/levels.js`, `tools/levels.mjs`.

## Abnahme

- [ ] `python3 tools/check.py` endet mit Exit-Code 0.
- [ ] Level 11: verschlossenes Fach öffnet sich nur per Schlüssel-Item.
- [ ] Level 12: gefrorene Items sind nicht greifbar und tauen pro Zug um 1 auf.
- [ ] Level 13: Bombe auf fremder Sorte startet das Level neu.
- [ ] Showcase-Level sind lösbar und von der Schwierigkeits-Reihenfolge ausgenommen.

## Nicht-Ziel

- Keine neuen Bilder; Sonderregeln zeigen sich als Abzeichen (Emoji) am Item.
- Keine weiteren Mechaniken.

## Ergebnis

Branch `vibe/showcase-levels-eed35d`, Pull Request auf `main`.
