# PBI-010: Spielauswahl und Flip-7-Zähler

- **Status:** fertig
- **Datum:** 2026-12-24

## Direktive

Ergänze eine Start-Auswahl für Tidy Game und Flip 7. Nach der Auswahl wechselt eine Reiter-Leiste zwischen beiden Spielen. Flip 7 erhält einen einfachen Zähler für manuell eingegebene Rundenpunkte.

## Kontext

Die Spec beschreibt die Spielauswahl, die Reiter und den Flip-7-Zähler. `index.html` enthält die neuen Bereiche. `src/main.js` verbindet die Auswahl mit dem vorhandenen Spiel. `src/flip7.js` kapselt Zähler und Speicher. Die vorhandenen Tidy-Game-Regeln bleiben unverändert.

## Abnahme

- [x] Beim Öffnen ist zuerst die Auswahl zwischen Tidy Game und Flip 7 sichtbar.
- [x] Die Reiter wechseln nach der Auswahl zwischen beiden Bereichen.
- [x] Flip 7 startet mit zwei Spielern und lässt Namen ändern sowie Spieler hinzufügen und entfernen.
- [x] Plus und Minus ändern die Rundenpunkte um 1. „Addieren“ rechnet sie zur Gesamtpunktzahl.
- [x] „Partie zurücksetzen“ setzt nur die Gesamtpunktzahlen auf 0.
- [x] Namen und Gesamtpunktzahlen liegen lokal im Browser und überstehen ein Neuladen.
- [x] Das vorhandene Tidy Game verhält sich unverändert, sobald es ausgewählt ist.
- [x] `python3 tools/check.py` endet mit Exit-Code 0.

## Nicht-Ziel

- Keine automatische Erkennung von Karten, Duplikaten, Modifikatoren oder Flip-7-Boni.
- Keine automatische Ermittlung eines Gewinners.
- Keine Konten, kein Netzwerk und keine neuen Abhängigkeiten.
- Keine Änderung an Tidy-Game-Leveln oder Spielregeln.
- Kein Push und kein Pull Request ohne ausdrückliche Freigabe.

## Ergebnis

Branch `vibe/flip-7-score-7c6da6`. PR und Merge sind auf ausdrücklichen Wunsch der
Nutzerin freigegeben. Die Selbstprüfung ohne zweiten Agenten fand zwei Fehler:
„Addieren“ löschte fremde Rundeneingaben, und Namensänderungen erreichten nicht
alle Vorlesehilfe-Texte. Beide Funde sind behoben und mit Tests abgedeckt.
`python3 tools/check.py` endet mit Exit-Code 0. Die Browser-Sichtprüfung bleibt
offen, weil in der Sandbox kein Browser installiert ist.
