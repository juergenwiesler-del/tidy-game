---
type: Betrieb
title: Betrieb
description: So geht die Seite über GitHub Pages online, und das sind die Grenzen.
tags: [betrieb, github-pages]
---

# Veröffentlichung

Die Seite läuft über GitHub Pages.

- Quelle: Branch `main`, Ordner `/`.
- Adresse: <https://juergenwiesler-del.github.io/tidy-game/>
- HTTPS ist erzwungen.
- Ein Push auf `main` löst den Build aus. Nach ein bis zwei Minuten ist die neue
  Fassung online.

Weil die Seite unter einem Unterpfad liegt, bleiben alle Pfade in den Dateien
relativ (`styles.css`, `src/app.js`).

# Grenzen von GitHub Pages

- Ein Build läuft nur bei einem öffentlichen Repository im kostenlosen Plan. Bei
  einem privaten Repository antwortet die API mit
  `Your current plan does not support GitHub Pages for this repository`.
- Der Plan erlaubt 1 GB pro Seite, etwa 100 GB Bandbreite pro Monat und 10
  Builds pro Stunde. Diese Grenzen sind für dieses Spiel unkritisch.
- Es gibt keinen Server. Bestenliste und Speichern in der Cloud sind damit nicht
  möglich.

# Einrichtung

Die Quelle setzt dieses Kommando:

```bash
gh api -X POST repos/juergenwiesler-del/tidy-game/pages \
  -f 'source[branch]=main' -f 'source[path]=/'
```

Den Stand zeigt dieses Kommando:

```bash
gh api repos/juergenwiesler-del/tidy-game/pages
```
