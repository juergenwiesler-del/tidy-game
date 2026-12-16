# PBI-004: Eis-Anzeige und Bomben-Popup

- **Status:** fertig
- **Datum:** 2026-12-16

## Direktive

Das ❄️-Abzeichen eines Eis-Items verschwindet, sobald es aufgetaut ist. Bei
explodierter Bombe öffnet ein Popup; danach startet das Level neu.

## Kontext

Erweitert `src/view.js`, `src/main.js`, `index.html`, `styles.css`,
`specs/game/spec.md`.

## Abnahme

- [ ] `python3 tools/check.py` endet mit Exit-Code 0.
- [ ] Eis-Abzeichen ist nur sichtbar, solange `frozen > 0`.
- [ ] Bomben-Popup erscheint bei Explosion; nach dem Schließen startet das Level neu.

## Nicht-Ziel

- Keine neuen Mechaniken, keine neuen Bilder.

## Ergebnis

Branch `vibe/eis-badge-bomben-popup-eed35d`, Pull Request auf `main`.
