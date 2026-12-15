#!/usr/bin/env python3
"""Statische Prüfung des Grundgerüsts — der Testbefehl für dieses Repo.

Es gibt (noch) keinen Bundler und kein Test-Framework. Dieses Skript prüft, was
sich ohne Browser prüfen lässt:

- `index.html` ist wohlgeformt und alle Tags sind geschlossen
- alle IDs und Klassen, die `src/app.js` sucht, existieren im HTML
- alle im HTML verwendeten Klassen haben eine CSS-Regel
- jede lokale Bild- und Dateireferenz existiert
- das Modul-Script ist eingebunden, keine Debug-Reste im Code

Aufruf: python3 tools/check.py
Exit-Code 0 = alles gut, 1 = Fehler.
"""

from __future__ import annotations

import html.parser
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "index.html"
CSS = ROOT / "styles.css"
JS = ROOT / "src" / "app.js"

VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}

errors: list[str] = []


class StrictParser(html.parser.HTMLParser):
    """HTML-Parser, der unbalancierte Tags als Fehler meldet."""

    def __init__(self) -> None:
        super().__init__()
        self.stack: list[str] = []
        self.problems: list[str] = []

    def handle_startendtag(self, tag, attrs):  # <meta ... /> ist in HTML5 erlaubt
        pass

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1] != tag:
            self.problems.append(f"</{tag}> ohne passendes Start-Tag")
        else:
            self.stack.pop()


def check_html(html_src: str) -> None:
    parser = StrictParser()
    parser.feed(html_src)
    for problem in parser.problems:
        errors.append(f"HTML: {problem}")
    for tag in parser.stack:
        errors.append(f"HTML: <{tag}> bleibt offen")


def html_classes(html_src: str) -> set[str]:
    """Alle Klassen aus class="..." im HTML."""
    return {cls for m in re.findall(r'class="([^"]+)"', html_src) for cls in m.split()}


def css_classes(css_src: str) -> set[str]:
    """Alle Klassennamen, die in einer CSS-Regel vorkommen."""
    return set(re.findall(r"\.([a-zA-Z][\w-]*)", css_src))


def check_js_against_html(html_src: str, js_src: str) -> None:
    ids = set(re.findall(r'id="([^"]+)"', html_src))
    classes = html_classes(html_src)

    for wanted in sorted(set(re.findall(r"querySelector\('#([^']+)'\)", js_src))):
        if wanted not in ids:
            errors.append(f"JS: querySelector('#{wanted}') findet kein Element")

    for wanted in sorted(set(re.findall(r"querySelectorAll\('\.([^']+)'\)", js_src))):
        if wanted not in classes:
            errors.append(f"JS: querySelectorAll('.{wanted}') findet kein Element")


def check_css(html_src: str, css_src: str, js_src: str) -> None:
    if css_src.count("{") != css_src.count("}"):
        errors.append(f"CSS: unbalancierte Klammern ({css_src.count('{')} / {css_src.count('}')})")

    styled = css_classes(css_src)
    for missing in sorted(html_classes(html_src) - styled):
        errors.append(f"CSS: keine Regel für .{missing}")

    # Klassen, die das Skript setzt oder abfragt, brauchen ebenfalls eine Regel.
    in_js = re.findall(r"classList\.(?:add|remove|toggle|contains)\('([^']+)'", js_src)
    for missing in sorted(set(in_js) - styled):
        errors.append(f"CSS: keine Regel für .{missing} (aus src/app.js)")


def check_assets(html_src: str) -> None:
    """Jede lokale Datei aus src= und href= muss im Repo liegen."""
    for ref in sorted(set(re.findall(r'(?:src|href)="([^"]+)"', html_src))):
        if ref.startswith(("data:", "http:", "https:", "#", "//")):
            continue
        if not (ROOT / ref).exists():
            errors.append(f"HTML: Datei fehlt: {ref}")


def check_misc(html_src: str, css_src: str, js_src: str) -> None:
    if 'type="module" src="src/app.js"' not in html_src:
        errors.append('HTML: <script type="module" src="src/app.js"> fehlt')

    for marker in ("console.log", "debugger", "TODO", "FIXME"):
        for name, text in (("index.html", html_src), ("styles.css", css_src), ("src/app.js", js_src)):
            if marker in text:
                errors.append(f"{name}: Debug-Rest '{marker}'")


def main() -> int:
    missing_files = [str(p.relative_to(ROOT)) for p in (HTML, CSS, JS) if not p.exists()]
    if missing_files:
        print("Fehlende Dateien: " + ", ".join(missing_files))
        return 1

    html_src = HTML.read_text(encoding="utf-8")
    css_src = CSS.read_text(encoding="utf-8")
    js_src = JS.read_text(encoding="utf-8")

    check_html(html_src)
    check_js_against_html(html_src, js_src)
    check_css(html_src, css_src, js_src)
    check_assets(html_src)
    check_misc(html_src, css_src, js_src)

    if errors:
        for err in errors:
            print(f"FEHLER  {err}")
        print(f"\n{len(errors)} Problem(e) gefunden.")
        return 1

    size = sum(len(t.encode()) for t in (html_src, css_src, js_src))
    print("OK  index.html wohlgeformt")
    print("OK  IDs und Klassen aus src/app.js existieren im HTML")
    print("OK  alle Klassen aus HTML und app.js haben eine CSS-Regel")
    print("OK  alle lokalen Dateireferenzen existieren")
    print("OK  Modul-Script eingebunden, keine Debug-Reste")
    print(f"\nAusgelieferte Größe: {size} Bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
