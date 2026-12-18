# ADR 0002: Das Regal ist ein Stacking Context

- **Status:** angenommen
- **Datum:** 2026-12-16
- **Aktualisiert:** 2026-12-18

## Kontext

Beim Ziehen muss das Item über den Fächern schweben. `.shelf` bildet mit
`isolation: isolate` einen Stacking Context. Design 4 verwendet keine
Pseudo-Ebenen für den Rahmen mehr. Die Tiefe entsteht aus Kanten, Verläufen
und Schatten.

Ein `z-index` an einem Vorfahr erzeugt einen eigenen Stacking Context. Dann
liegt das Item mit `z-index: 5` nur innerhalb dieses Kontexts. Ein Rahmen des
Nachbarfachs kann das Item dann zudecken.

Der frühere Fehler mit `z-index` an `.bin` und `.bin-items` bleibt verboten.

## Entscheidung

`.shelf` bleibt isoliert. `.bin` und `.bin-items` tragen keinen `z-index`.
Das gezogene Item (`.item-wrap.dragging`) hat `z-index: 5`. Das Schloss-Icon
(`.bin.locked::before`) hat `z-index: 3`. Die Zahlen stehen in `styles.css`.

## Folgen

- Das gezogene Item bleibt über allen Fächern sichtbar.
- Ein `z-index` an einem Vorfahr von `.item-wrap` bricht die Anzeige. Die
  Prüfung kann das nicht erkennen. Die Regel steht in `AGENTS.md` und in der
  Spec.
- Für neue Ebenen gilt: erst prüfen, ob der Vorfahr schon einen Stacking
  Context bildet. `transform`, `filter` und `opacity` unter 1 tun dasselbe.
