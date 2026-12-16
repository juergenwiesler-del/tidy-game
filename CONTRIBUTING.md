# Contributing

## Vor dem Bauen

Eine Änderung am Verhalten beginnt in `specs/game/spec.md`. Die Spec nennt die
Regeln, die Invarianten und den Vertrag der Oberfläche. Der Code folgt der Spec,
nicht umgekehrt.

Große Entscheidungen gehören als ADR in `docs/adrs/`.

## Branch und Pull Request

1. Von aktuellem `main` abzweigen:
   ```bash
   git switch main && git pull
   git switch -c feat/meine-änderung
   ```
2. Änderung committen (siehe Commit-Nachrichten unten).
3. Vorprüfung als Station: `.vibe/skills/vorpruefung/SKILL.md`. Ein zweiter
   Agent liest den Diff gegen `main` und prüft vier Maßstäbe: Spec, KISS, DRY
   und YAGNI. Jeder Fund wird behoben. Ein abgelehnter Fund gehört mit
   Begründung in die Beschreibung. Ohne zweiten Agenten prüft der Agent den
   Diff selbst und sagt es.
4. Prüfung laufen lassen: `npm test` oder `python3 tools/check.py`.
5. Branch push und Pull Request nur auf Wunsch der Nutzerin bzw. des Nutzers:
   ```bash
   git push -u origin feat/meine-änderung
   gh pr create --base main --title "<Kurzfassung>" --body "<Was, Warum, Wie geprüft>"
   ```
6. Der Pull Request wird nach Review gemergt — nicht vom Autor bzw. der
   Autorin selbst und nicht von einem Agenten.

`main` bleibt immer lauffähig. Was nicht fertig ist, gehört auf einen Branch.

## Wenn ein Agent scheitert

Ein Fehlschlag zeigt oft einen Fehler im Vertrag. Der Ablauf steht in
`AGENTS.md`, Abschnitt „Wenn ein Lauf scheitert“. Kurz: Regel, Spec oder
Werkzeug nachziehen, nicht nur den Code.

## Commit-Nachrichten

```
kurzfassung in imperativ, unter 72 zeichen

Warum diese Änderung nötig ist, in ein bis drei Sätzen.
```

Eine logische Änderung pro Commit.

## Pull-Request-Beschreibung

Die Vorlage `.github/pull_request_template.md` füllt die Abschnitte vor:

- **Was** ändert sich (ein bis drei Stichpunkte).
- **Warum** — Auslöser, Issue-Bezug, behobener Fehler.
- **Wie geprüft** — Befehl und dessen Ergebnis, oder der manuelle Weg.

## Definition of Done

- [ ] `npm test` läuft durch
- [ ] Spec und ADRs passen noch zum Verhalten
- [ ] `README.md` stimmt noch mit der Einrichtung überein
- [ ] keine Secrets, keine Debug-Ausgaben, keine fremden Änderungen im Diff
- [ ] Vorprüfung gelaufen, jeder Fund behoben oder begründet
- [ ] PR-Beschreibung nennt Was, Warum und Wie geprüft
