# ADR 0002: Das Regal ist ein Stapelkontext

- **Status:** angenommen
- **Datum:** 2026-12-16

## Kontext

Beim Ziehen muss die Sache über dem Rahmen schweben. Der Rahmen besteht aus
`.shelf::before`, `.shelf::after` und `.bin::after`, alle mit `z-index: 2`. Die
gezogene Sache hat `z-index: 5`.

Ein `z-index` an einem Vorfahr erzeugt einen eigenen Stapelkontext. Dann liegt
die Sache mit `z-index: 5` nur innerhalb dieses Kontexts. Der Rahmen des
Nachbarfachs liegt darüber und deckt die Sache zu.

Genau das war der Fehler bis Commit `afff44c`. `.bin` hatte `z-index: 0` und
`.bin-items` hatte `z-index: 1`.

## Entscheidung

`.bin` und `.bin-items` tragen keinen `z-index`. Nur `.piece.dragging` hat einen
Wert. Die Zahlen stehen in `styles.css`.

## Folgen

- Die gezogene Sache bleibt über allen Fächern sichtbar.
- Ein `z-index` an einem Vorfahr von `.piece` bricht die Anzeige. Die Prüfung
  kann das nicht erkennen. Die Regel steht in `AGENTS.md` und in der Spec.
- Für neue Ebenen gilt: erst prüfen, ob der Vorfahr schon einen Stapelkontext
  bildet. `transform`, `filter` und `opacity` unter 1 tun dasselbe.
