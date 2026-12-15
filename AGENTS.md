# AGENTS.md

Regeln für KI-Agenten in diesem Repository.

## Sprache

Nutze **ASD-STE100** (Simplified Technical English, Issue 9) für alle Texte:
Code-Kommentare, Commits, Dokumentation und Antworten. Die wichtigsten Regeln:

- Ein Satz hat einen Gedanken und höchstens 25 Wörter.
- Schreibe aktiv. Nutze den Imperativ für Anweisungen.
- Nutze ein Wort für eine Sache.
- Erkläre einen Fachbegriff beim ersten Gebrauch.

Für deutsche Texte gelten die Regeln sinngemäß.

## Git-Ablauf

- **`main` ist geschützt.** Committe und pushe nie direkt auf `main`.
- Lege für jede Aufgabe einen eigenen Branch an: `feat/`, `fix/`, `docs/` oder
  `chore/` und eine Kurzbeschreibung.
- Committe auf diesem Branch. Erstelle **keinen** Pull Request und pushe nicht,
  bis die Nutzerin es sagt. Ein Commit allein ist kein Grund für einen PR.
- Merge einen Pull Request nie selbst. Das entscheidet die Nutzerin.

Wenn die Nutzerin einen Pull Request will:

1. Starte einen zweiten Sub-Agenten für das Review. Ein Sub-Agent ist ein
   eigener Agent mit eigenem Kontext. Nenne ihm Branch und Aufgabe. Der Review
   prüft vor allem drei Dinge:
   - **KISS**: Die Lösung ist so einfach wie möglich.
   - **DRY**: Es gibt keine doppelten Stellen.
   - **YAGNI**: Es gibt keinen Code für spätere Fälle.
2. Lies den Review und behebe die berechtigten Funde.
3. Erstelle den Pull Request:

   ```bash
   git push -u origin <branch>
   gh pr create --base main --fill
   ```

## Commits

- Schreibe eine Zeile Kurzfassung im Imperativ, unter 72 Zeichen. Setze danach
  eine Leerzeile und eine kurze Begründung.
- Committe eine logische Änderung pro Commit.
- Committe keine Secrets und keine `.env`-Dateien.

## Vor dem Commit

- Lasse die Tests laufen: `python3 tools/check.py`.
- Lies `git diff`. Entferne Debug-Ausgaben und auskommentierte Blöcke.
- Nutze kein `git push --force` auf einem geteilten Branch.
- Nutze kein `git reset --hard` und kein `git clean -fd`, wenn Arbeit
  ungespeichert ist.

## Arbeitsweise

- Suche zuerst im Repository, in der Aufgabe und über die Werkzeuge.
- Frage nach, wenn eine Angabe fehlt und das Ergebnis davon abhängt. Nenne die
  Optionen und deine Empfehlung.
- Übernimm die vorhandene Struktur und die Konventionen.
- Ziehe die `README.md` nach, wenn du die Einrichtung änderst.
- Sage es offen, wenn eine Anweisung nicht ausführbar ist.
