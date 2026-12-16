---
name: vorpruefung
description: Lädt vor einem Pull Request oder wenn die Nutzerin eine Prüfung des Diffs verlangt. Ein zweiter Agent liest den Diff gegen main und die Spec und meldet Funde.
---

# Vorprüfung

Diese Station prüft einen Diff, bevor ein Pull Request entsteht. Sie ist
adversarisch: Sie sucht Fehler, nicht Bestätigung.

## Wann laden

- Vor `gh pr create`.
- Wenn die Nutzerin „prüfe den Diff“ sagt.
- Nach einem größeren Umbau, bevor du weiterarbeitest.

## Eingang

Lies diese Quellen, bevor du urteilst:

1. `specs/game/spec.md` — der Soll-Zustand.
2. `AGENTS.md`, Abschnitt „Wenn die Nutzerin einen Pull Request will“ — die
   Maßstäbe Spec, KISS, DRY und YAGNI.
3. `git diff main...HEAD` — die Änderung.
4. Die betroffenen Dateien ganz. Ein Diff zeigt keine Nachbarstellen.
5. Der Auftrag in `tasks/`, wenn es einen gibt. Seine Abnahme ist ein Vertrag.

## Ablauf

1. Lies die Spec. Notiere die Regeln und Invarianten, die der Diff berührt.
2. Lies den Diff. Prüfe jede geänderte Stelle gegen die Spec.
3. Prüfe die vier Maßstäbe.
4. Suche nach Fehlern, die `python3 tools/check.py` nicht findet: Stapelkontext,
   Zeigerereignisse, Vorlesehilfe, deutsche Texte.
5. Melde die Funde. Repariere nichts.

## Ausgabe

Eine Zeile Urteil, dann die Funde. Sonst nichts.

```text
Urteil: 2 Funde, 1 offene Frage

FEHLER  src/view.js:41 — Spec R6 — Der Sieg wird gemeldet, obwohl ein Fach halb voll ist.
FRAGE   styles.css:212 — ADR 0002 — Warum bekommt .bin hier einen z-index?
```

Regeln für die Ausgabe:

- Jeder Fund nennt Datei, Zeile, Maßstab und einen Satz.
- Ein Fund ohne Maßstab ist Geschmack. Lass ihn weg.
- Lob gehört nicht in die Ausgabe.
- Ohne Fund lautet das Urteil `Urteil: keine Funde`.

## Grenzen

- Ändere keinen Code. Der Bau-Agent behebt die Funde.
- Prüfst du deinen eigenen Diff ohne zweiten Kontext, sage das offen:
  `Hinweis: Selbstprüfung ohne zweiten Agenten.`
- Die Prüfung ist probabilistisch. Ein grüner Lauf ist kein Beweis.
