# AGENTS.md

Regeln für KI-Agenten (Mistral Vibe und andere) in diesem Repository.

## Sprache: ASD-STE100

Für alle Texte in diesem Repository gilt **ASD-STE100** (Simplified Technical
English, aktuelles Issue 9). Das betrifft Code-Kommentare, Commit-Nachrichten,
`README.md`, die Dokumentation und Antworten an die Nutzerin oder den Nutzer.
Die wichtigsten Regeln in Kurzform:

- Ein Satz enthält höchstens 20 Wörter in einer Anweisung und höchstens 25
  Wörter in einer Beschreibung.
- Ein Satz enthält einen Gedanken. Eine Anweisung ist ein Satz.
- Schreibe aktiv, nicht passiv. Nutze den Imperativ für Anweisungen.
- Nutze die einfache Gegenwart. Vermeide Verlaufsform, Perfekt und
  `würde`-Konstruktionen.
- Nutze ein Wort für eine Sache. Nutze keine Synonyme für denselben Begriff.
- Schreibe Verben statt Hauptwörter: `prüfen` statt `eine Prüfung durchführen`.
- Schreibe den Artikel: `das Feld`, nicht `Feld`.
- Vermeide Umgangssprache, Bilder, Metaphern und Jargon.
- Ein Absatz in einer Anweisung enthält höchstens sechs Sätze.
- Erkläre einen Fachbegriff beim ersten Gebrauch. Nutze ihn dann immer gleich.

Das Wörterbuch von ASD-STE100 ist englisch. Für deutsche Texte gelten die
Regeln sinngemäß: Halte `ein Wort für eine Sache` ein, statt Wörter wörtlich
zu übersetzen. Neue Texte folgen dieser Form sofort.

## Git-Ablauf: immer Branch + Pull Request

- **`main` ist geschützt.** Nie direkt auf `main` committen oder pushen.
- Für jede Aufgabe einen eigenen Branch anlegen, benannt nach der Arbeit:
  - `feat/kurzbeschreibung` — neue Funktion
  - `fix/kurzbeschreibung` — Fehlerbehebung
  - `docs/kurzbeschreibung` — nur Dokumentation
  - `chore/kurzbeschreibung` — Werkzeuge, Abhängigkeiten, Aufräumen
- Ein Branch pro Aufgabe, kurzlebig. Kein Sammelbranch.
- Pull Request gegen `main` erstellen, sobald der Branch einen ersten
  sinnvollen Commit hat:
  ```bash
  git push -u origin <branch>
  gh pr create --base main --fill
  ```
- Pull Requests werden **nicht** selbstständig gemergt. Merge entscheidet die
  Nutzerin bzw. der Nutzer.

## Commits

- Aufbau: eine Zeile Kurzfassung (Imperativ, unter 72 Zeichen), dann eine
  Leerzeile und bei Bedarf eine kurze Begründung, was und warum.
- Eine logische Änderung pro Commit. Formatierungsänderungen nicht mit
  inhaltlichen Änderungen mischen.
- Keine Secrets, Tokens oder `.env`-Dateien committen.

## Vor dem Commit prüfen

- Tests laufen lassen (sobald es einen Testbefehl gibt — er steht dann in der
  `README.md`).
- `git diff` lesen: keine Debug-Ausgaben, keine auskommentierten Blöcke,
  keine fremden Änderungen mitschleppen.
- Kein `git push --force` auf einen geteilten Branch.
- Kein `git reset --hard` oder `git clean -fd`, wenn ungespeicherte Arbeit im
  Arbeitsverzeichnis liegt.

## Arbeitsweise

- Frage bei Unklarheiten nach, bevor du arbeitest. Rate nicht.
- Eine Rückfrage ist nötig, wenn eine Angabe fehlt und das Ergebnis davon
  abhängt: Ziel, Umfang, Format, Zielgruppe, Werkzeug oder Freigabe.
- Eine Rückfrage ist nicht nötig, wenn die Antwort im Repository, in der
  Aufgabe oder über die Werkzeuge zu finden ist. Suche zuerst.
- Stelle eine Frage pro Entscheidung. Nenne die Optionen und deine Empfehlung.
- Vorhandene Struktur und Konventionen übernehmen, statt neue Muster zu
  erfinden.
- Nach Änderungen an der Einrichtung (`.vibe/`, CI, Abhängigkeiten) die
  `README.md` mitziehen, damit die Befehle dort stimmen.
- Wenn eine Anweisung nicht ausführbar ist (fehlende Zugänge, fehlende
  Werkzeuge), das offen sagen statt es zu umgehen.
