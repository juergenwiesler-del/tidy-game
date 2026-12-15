---
type: Architektur
title: Technik
description: Die Seite nutzt HTML, CSS und JavaScript als ES-Modul. Es gibt keinen Build und keine Abhängigkeiten.
tags: [technik, entscheidung]
---

# Aufbau

| Datei | Aufgabe |
| :---- | :---- |
| `index.html` | Seite und Markup der Sortier-Demo. |
| `styles.css` | Gestaltung, responsiv, hell und dunkel. |
| `src/app.js` | Spiellogik als ES-Modul. |
| `tools/check.py` | Statische Prüfung. Das ist der Testbefehl. |

# Entscheidungen

- **Kein Build.** Auf dem Rechner ist kein Node installiert. Ein Bundler bringt
  bei dieser Größe keinen Nutzen. Der Browser lädt die Dateien direkt.
- **Pointer Events.** Ein Code-Pfad deckt Maus, Stift und Finger ab. Das ist die
  Grundlage für Desktop und Handy.
- **Kein Framework.** Ziehen und Ablegen braucht keine Bibliothek. Das DOM
  liefert Trefferflächen und Animationen.
- **Relative Pfade.** Die Seite liegt unter einem Unterpfad auf GitHub Pages.
  Absolute Pfade zeigen dort ins Leere.
- **Keine Speicherung auf einem Server.** Das Spiel läuft ohne Backend. Ein
  Fortschritt bleibt deshalb im Browser.

# Grenzen

Ohne Backend gibt es keine globale Bestenliste und kein Speichern in der Cloud.
Ein späterer Dienst müsste diese Lücke schließen.
