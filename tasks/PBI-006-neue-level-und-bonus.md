# PBI-006: Zehn Level und Bonus-Kategorie

- **Status:** fertig
- **Datum:** 2026-12-17

## Direktive

Erweitere das Spiel um 10 neue reguläre Level. Verschiebe die bisherigen
Showcase-Level 11–13 in eine separate Bonus-Kategorie. Neue Level verwenden
keine Sondermechaniken, höchstens 3 Items je Fach und höchstens 10 Fächer.

## Kontext

Die Spielinhalte der bestehenden Level bleiben erhalten. `order` bestimmt die
Anzeige-Reihenfolge. Die Bonus-Level und neuen Level behalten stabile
Speicher-Indizes. Die Spec steht in `specs/game/spec.md`. Betroffen sind
Level-Daten, Navigation, Ergebnis-Dialog, Solver und Tests.

## Abnahme

- [x] Es gibt 20 reguläre Level und 3 Bonus-Level.
- [x] Neue Level haben Kapazität 3, höchstens 10 Fächer und keine Sondermechaniken.
- [x] Reguläre und Bonus-Navigation sind getrennt.
- [x] Der Ergebnis-Dialog zeigt reguläre Level und Bonus separat.
- [x] Bestehende Speicher-Indizes bleiben gültig.
- [x] `python3 tools/check.py` endet mit Exit-Code 0.

## Nicht-Ziel

- Keine neuen Bilder oder Abhängigkeiten.
- Keine Sondermechaniken in neuen regulären Leveln.
- Keine Änderung der Spielinhalte der bestehenden Level 1–10.

## Ergebnis

Branch `vibe/level-erweiterung-aff476`. Geprüft mit `python3 tools/check.py` und
dem CI-Selbsttest. Der Pull Request verwendet denselben Branch.
