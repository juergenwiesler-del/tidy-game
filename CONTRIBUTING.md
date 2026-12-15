# Contributing

## Branch und Pull Request

1. Von aktuellem `main` abzweigen:
   ```bash
   git switch main && git pull
   git switch -c feat/meine-änderung
   ```
2. Änderung committen (siehe Commit-Regeln unten).
3. Vorprüfung: ein zweiter Agent liest den Diff gegen `main` und prüft KISS,
   DRY und YAGNI. Jeder Fund wird behoben, ein abgelehnter Fund gehört mit
   Begründung in die Beschreibung. Ohne zweiten Agenten prüft der Agent den
   Diff selbst und sagt es.
4. Branch push und Pull Request nur auf Wunsch der Nutzerin bzw. des Nutzers:
   ```bash
   git push -u origin feat/meine-änderung
   gh pr create --base main --title "<Kurzfassung>" --body "<Was, Warum, Wie geprüft>"
   ```
5. Der Pull Request wird nach Review gemergt — nicht vom Autor bzw. der
   Autorin selbst und nicht von einem Agenten.

`main` bleibt immer lauffähig. Was nicht fertig ist, gehört auf einen Branch.

## Commit-Nachrichten

```
kurzfassung in imperativ, unter 72 zeichen

Warum diese Änderung nötig ist, in ein bis drei Sätzen.
```

Eine logische Änderung pro Commit.

## Pull-Request-Beschreibung

- **Was** ändert sich (ein bis drei Stichpunkte).
- **Warum** — Auslöser, Issue-Bezug, behobener Fehler.
- **Wie geprüft** — Testbefehl und dessen Ergebnis, oder der manuelle Weg.

## Definition of Done

- [ ] Tests laufen durch (sobald es welche gibt)
- [ ] `README.md` stimmt noch mit der Einrichtung überein
- [ ] keine Secrets, keine Debug-Ausgaben, keine fremden Änderungen im Diff
- [ ] PR-Beschreibung nennt Was, Warum und Wie geprüft
