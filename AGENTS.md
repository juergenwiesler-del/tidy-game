# AGENTS.md

Regeln für KI-Agenten in diesem Repository.

## Karte

Hier steht, was wo liegt.

- `specs/game/spec.md` — der Soll-Zustand des Spiels.
- `docs/adrs/` — Entscheidungen mit Begründung.
- `tasks/` — Aufträge. Eine Datei je Auftrag, `PBI-NNN-kurztitel.md`, Vorlage:
  `tasks/vorlage.md`.
- `CONTRIBUTING.md` — der Ablauf für Menschen.
- `.vibe/skills/review/SKILL.md` — das Review vor dem Pull Request.

## Sprache

Nutze **ASD-STE100** (Simplified Technical English, Issue 9) für alle Texte:
Code-Kommentare, Commits, Dokumentation und Antworten. Die wichtigsten Regeln:

- Ein Satz hat einen Gedanken und höchstens 25 Wörter.
- Schreibe aktiv. Nutze den Imperativ für Anweisungen.
- Nutze ein Wort für eine Sache.
- Erkläre einen Fachbegriff beim ersten Gebrauch.
- Nutze den englischen Begriff, wenn er der gängige ist. Beispiele: Branch,
  Commit, Pull Request, Merge, Issue, Spec, Test, Build, Workflow, Item.
- Übersetze nicht, was auf Englisch klarer ist. Begriffe aus dem Spiel bleiben
  deutsch: Fach, Sorte, Regal.
- Erfinde keine deutsche Fassung für einen englischen Begriff. „Stacking
  Context“ bleibt „Stacking Context“, nicht „Stapelkontext“.

Für deutsche Texte gelten die Regeln sinngemäß.

## Git-Ablauf

- **`main` bleibt sauber.** Committe und pushe nie direkt auf `main`.
- Lege für jede Aufgabe einen eigenen Branch an: `feat/`, `fix/`, `docs/` oder
  `chore/` und eine Kurzbeschreibung.
- Committe auf diesem Branch. Erstelle **keinen** Pull Request und pushe nicht,
  bis die Nutzerin es sagt. Ein Commit allein ist kein Grund für einen PR.
- Merge einen Pull Request nie selbst. Das entscheidet die Nutzerin.

Wenn die Nutzerin einen Pull Request will:

1. Starte das Review als Station. Der Ablauf steht in
   `.vibe/skills/review/SKILL.md`. Ein zweiter Sub-Agent liest den Diff
   gegen `main` und die betroffenen Dateien. Ein Sub-Agent ist ein eigener
   Agent mit eigenem Kontext. Er prüft vier Maßstäbe:
   - **Spec**: Der Code hält `specs/game/spec.md` ein.
   - **KISS**: Die Lösung ist so einfach wie möglich.
   - **DRY**: Es gibt keine doppelten Stellen.
   - **YAGNI**: Es gibt keinen Code für spätere Fälle.

   Ohne zweiten Agenten prüfst du den Diff selbst und sagst es.
2. Behebe jeden Fund. Hältst du einen Fund für falsch, begründe das in der
   Beschreibung des Pull Requests.
3. Lasse `python3 tools/check.py` erneut laufen.
4. Erstelle den Pull Request:

   ```bash
   git push -u origin <branch>
   gh pr create --base main --title "<Kurzfassung>" --body "<Was, Warum, Wie geprüft>"
   ```

## Commits

- Schreibe eine Zeile Kurzfassung im Imperativ, unter 72 Zeichen. Setze danach
  eine Leerzeile und eine kurze Begründung.
- Committe eine logische Änderung pro Commit.
- Committe keine Secrets und keine `.env`-Dateien.

## Vor dem Commit

- Lasse die Prüfung laufen: `python3 tools/check.py`.
- Lies `git diff`. Entferne Debug-Ausgaben und auskommentierte Blöcke. Wenn ein
  Skript Text ersetzt hat, lies den Diff danach erneut. Ein Austausch kann
  Nachbarstellen treffen.
- Nutze kein `git push --force` auf einem geteilten Branch.
- Nutze kein `git reset --hard` und kein `git clean -fd`, wenn Arbeit
  ungespeichert ist.

## Wenn ein Lauf scheitert

Ein Fehlschlag zeigt oft einen Fehler im Vertrag, nicht nur im Code. Suche die
Ursache in dieser Reihenfolge:

1. **Regel fehlt** → ergänze `AGENTS.md`.
2. **Wissen fehlt** → ergänze `specs/game/spec.md` oder ein ADR in `docs/adrs/`.
3. **Werkzeug fehlt** → ergänze `tools/check.py` oder `tests/`.
4. **Nur der Code war falsch** → ändere den Vertrag nicht.

Nimm die Änderung in denselben Branch auf. Nenne den Fund im Pull Request.

## Bilder

Nutze für neue Bilder die 3D-Bilder aus Microsoft Fluent Emoji (Lizenz MIT):

```text
https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/<Name>/3D/<slug>_3d.png
```

Schreibe Leerzeichen im Namen als `%20`. Trage jede neue Datei in
`assets/CREDITS.md` ein.

## Regal

Das Regal ist ein Stacking Context. Ein Stacking Context bestimmt, welche Elemente
vor anderen erscheinen. Trage keinen `z-index` an `.bin` oder `.bin-items` ein.
Ein `z-index` am Vorfahr begrenzt das Item auf diesen Stacking Context. Dann deckt der
Rahmen das gezogene Item zu. Die Zahlen stehen in `styles.css`.

## Umgebung

- Die Sandbox startet `google-chrome` headless. Die Nutzerin muss den Start
  freigeben. Beispiel:
  `google-chrome --headless --screenshot=bild.png --window-size=660,430 file:///pfad/seite.html`
- Eine Probeseite mit dem CSS und einem Element, das `.item-wrap.dragging`
  entspricht, zeigt den Zustand beim Ziehen. Ein `transform` im `style`
  verschiebt das Item dorthin, wo der Zeiger es hält.
- Ein direkter Node-Aufruf scheitert in der Sandbox an `GLIBCXX ... not found`,
  weil `LD_LIBRARY_PATH` auf eine fremde `libstdc++` zeigt. Nutze deshalb
  `python3 tools/check.py`. Der Befehl startet Node ohne diese Variablen.

## Arbeitsweise

- Suche zuerst im Repository, in der Aufgabe und über die Werkzeuge.
- Eine neue Anforderung wird zuerst eine Datei in `tasks/`. Der Auftrag nennt
  Direktive, Abnahme und Nicht-Ziel.
- Lies `specs/game/spec.md`, bevor du das Verhalten änderst.
- Frage nach, wenn eine Angabe fehlt und das Ergebnis davon abhängt. Nenne die
  Optionen und deine Empfehlung.
- Übernimm die vorhandene Struktur und die Konventionen.
- Ziehe die `README.md` nach, wenn du die Einrichtung änderst.
- Sage es offen, wenn eine Anweisung nicht ausführbar ist.
- Die Prüfung deckt Dateien, Level und Regeln ab. Das Zusammenspiel im Browser
  deckt sie nicht ab. Eine Sichtprüfung bleibt nötig. Schreibe „geprüft“ nur
  nach einer Prüfung, die du ausgeführt hast.
