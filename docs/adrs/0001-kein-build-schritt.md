# ADR 0001: Kein Build-Schritt

- **Status:** angenommen
- **Datum:** 2026-12-16

## Kontext

Das Spiel ist klein: rund 500 Zeilen JavaScript in fünf Modulen. Die Seite läuft
über GitHub Pages, Quelle ist der Ordner `/` im Branch `main`.

Ein Build-Schritt bringt Werkzeugversionen, Wartezeit und einen zweiten Ablauf,
der brechen kann. Der Nutzen wäre klein. Der Browser lädt ES-Module selbst.

## Entscheidung

Der Browser lädt `index.html`, `styles.css` und `src/*.js` direkt. Es gibt keinen
Build-Schritt, keinen Bundler und keine Abhängigkeiten.

`package.json` teilt Node nur mit, dass `src/` aus ES-Modulen besteht.

## Folgen

- Ein lokaler Server ist nötig. `file://` lädt keine Module.
- `node_modules` entsteht nicht. Es gibt keine Werkzeugversionen zu pflegen.
- Neue Werkzeuge müssen ohne Build auskommen. Ein Test-Framework mit
  Installation ist deshalb ausgeschlossen. `node --test` genügt.
- Die Prüfung nutzt `tools/check.py` und `tools/levels.mjs`, beide ohne
  Installation.
