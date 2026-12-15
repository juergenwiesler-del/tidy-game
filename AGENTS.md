# AGENTS.md

Regeln für KI-Agenten (Mistral Vibe und andere) in diesem Repository.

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

- Vorhandene Struktur und Konventionen übernehmen, statt neue Muster zu
  erfinden.
- Nach Änderungen an der Einrichtung (`.vibe/`, CI, Abhängigkeiten) die
  `README.md` mitziehen, damit die Befehle dort stimmen.
- Wenn eine Anweisung nicht ausführbar ist (fehlende Zugänge, fehlende
  Werkzeuge), das offen sagen statt es zu umgehen.

## Wissen: OKF

- Projektwissen liegt im Bundle `knowledge/`. Das Format ist OKF (Open
  Knowledge Format, Version 0.3).
- Jede Datei ist ein Konzept und beginnt mit einer Frontmatter. Das Feld `type`
  ist Pflicht.
- `knowledge/index.md` listet die Konzepte. Ein neues Konzept trägt sich dort
  ein.
- `knowledge/log.md` ist die Chronik. Jede Änderung bekommt einen Eintrag mit
  ISO-Datum. Das neueste Datum steht oben.
- `python3 tools/okf_check.py` prüft das Bundle.
