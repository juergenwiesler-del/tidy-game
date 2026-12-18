# PBI-009: Regal-Design 4 im Spiel umsetzen

- **Status:** in Arbeit
- **Datum:** 2026-12-18

## Direktive

Übertrage Design 4 aus der Preview auf das Spiel. Vergrößere die Items und reduziere den Leerraum. Gib dem Regal und seinen Fächern mehr Tiefe. Entferne die alten Regal-Ebenen und festen Item-Breiten.

## Kontext

Die Spec beschreibt die unveränderten Spielregeln. `styles.css` enthält die Gestaltung. ADR 0002 beschreibt den Stacking Context beim Ziehen. Der manuelle Testplan beschreibt die Browser-Prüfung.

## Abnahme

- [x] Das Spiel verwendet das runde Regal mit tieferen Fächern aus Design 4.
- [x] Items füllen ihre Fächer mit weniger Leerraum.
- [x] Leere Fächer bleiben als Zieh-Ziel nutzbar.
- [x] Die alten Pseudo-Ebenen und festen Item-Breiten sind entfernt.
- [x] `.bin` und `.bin-items` haben keinen `z-index`.
- [x] Ziehen, Zielmarkierung und Vorlesehilfe bleiben unverändert.
- [x] ADR 0002 beschreibt die neue Gestaltung.
- [x] `python3 tools/check.py` endet mit Exit-Code 0.
- [ ] Das Review hat keine offenen Funde.
- [ ] Der Pull Request ist erstellt.

## Nicht-Ziel

- Keine Änderung an Spielregeln, Leveln oder Speicher.
- Keine neuen Abhängigkeiten und kein Build.
- Die separate Design-Vorschau ist nicht Teil des Pull Requests.
- Kein Merge.

## Ergebnis

Browser-Prüfung: Desktop und Handy sichtbar. Ein Pointer-Zug von Fach 1 nach
Fach 4 war erfolgreich. Review und Pull Request stehen noch aus.
