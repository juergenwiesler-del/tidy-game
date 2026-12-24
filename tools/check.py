#!/usr/bin/env python3
"""Statische Prüfung des Grundgerüsts — der Testbefehl für dieses Repo.

Es gibt keinen Bundler und kein Test-Framework. Dieses Skript prüft, was sich
ohne Browser prüfen lässt:

- `index.html` ist wohlgeformt und alle Tags sind geschlossen
- alle IDs, die `src/*.js` sucht, existieren im HTML
- jede Klasse aus HTML und Skript hat eine CSS-Regel, und keine CSS-Regel ist übrig
- jede lokale Bild- und Dateireferenz existiert
- das Modul-Script ist eingebunden, keine Debug-Reste im Code
- die Level sind lösbar und werden schwerer (`node tools/levels.mjs`)
- die Regeln halten und die Seite lädt (`node --test tests/*.test.js`)

Aufruf: python3 tools/check.py
Exit-Code 0 = alles gut, 1 = Fehler.
"""

from __future__ import annotations

import html.parser
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "index.html"
CSS = ROOT / "styles.css"
SRC = ROOT / "src"
LEVEL_TEST = ROOT / "tools" / "levels.mjs"
# Die Prüfung nennt ihre Testdateien. Ein Glob würde eine gelöschte Datei
# stillschweigend überspringen.
TEST_FILES = (
    ROOT / "tests" / "rules.test.js",
    ROOT / "tests" / "app.test.js",
    ROOT / "tests" / "progress.test.js",
    ROOT / "tests" / "flip7.test.js",
    ROOT / "tests" / "view.test.js",
    ROOT / "tests" / "levels.test.js",
)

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


def js_classes(js: dict[str, str]) -> set[str]:
    """Alle Klassen, die ein Skript setzt oder abfragt."""
    found: set[str] = set()
    for src in js.values():
        found |= set(re.findall(r"classList\.(?:add|remove|toggle|contains)\('([^']+)'", src))
        for selector in re.findall(r"(?:closest|querySelector|querySelectorAll)\('([^']+)'\)", src):
            if selector.startswith("."):
                found.add(selector[1:])
    return found


def css_classes(css_src: str) -> set[str]:
    """Alle Klassennamen, die in einer CSS-Regel vorkommen."""
    return set(re.findall(r"\.([a-zA-Z][\w-]*)", css_src))


def check_ids(html_src: str, js: dict[str, str]) -> None:
    ids = set(re.findall(r'id="([^"]+)"', html_src))
    for name, src in js.items():
        for wanted in sorted(set(re.findall(r"querySelector\('#([^']+)'\)", src))):
            if wanted not in ids:
                errors.append(f"{name}: querySelector('#{wanted}') findet kein Element")


def check_css(html_src: str, css_src: str, js: dict[str, str]) -> None:
    if css_src.count("{") != css_src.count("}"):
        errors.append(f"CSS: unbalancierte Klammern ({css_src.count('{')} / {css_src.count('}')})")

    styled = css_classes(css_src)
    used = html_classes(html_src) | js_classes(js)

    for missing in sorted(used - styled):
        errors.append(f"CSS: keine Regel für .{missing}")

    # Eine Regel ohne Klasse im HTML oder im Skript ist ein Rest.
    for stale in sorted(styled - used):
        errors.append(f"CSS: Regel für .{stale} wird nirgends benutzt")


def check_assets(html_src: str, js: dict[str, str]) -> None:
    """Jede lokale Datei aus src=, href= und aus den Skripten muss im Repo liegen."""
    refs = set(re.findall(r'(?:src|href)="([^"]+)"', html_src))
    for src in js.values():
        refs |= set(re.findall(r"'(assets/[^']+)'", src))

    for ref in sorted(refs):
        if ref.startswith(("data:", "http:", "https:", "#", "//")):
            continue
        if not (ROOT / ref).exists():
            errors.append(f"Datei fehlt: {ref}")


def check_misc(html_src: str, css_src: str, js: dict[str, str]) -> None:
    if 'type="module" src="src/main.js"' not in html_src:
        errors.append('HTML: <script type="module" src="src/main.js"> fehlt')

    sources = {"index.html": html_src, "styles.css": css_src, **js}
    for marker in ("console.log", "debugger", "TODO", "FIXME"):
        for name, text in sources.items():
            if marker in text:
                errors.append(f"{name}: Debug-Rest '{marker}'")


def node_env() -> dict[str, str]:
    """Umgebung für Node ohne LD_*-Variablen.

    Eine fremde `libstdc++` in `LD_LIBRARY_PATH` bricht das System-Node. Dann
    meldet die Prüfung einen Fehler, der nicht im Code liegt.
    """
    return {
        name: value
        for name, value in os.environ.items()
        if name not in ("LD_LIBRARY_PATH", "LD_PRELOAD")
    }


def run_node(node: str, args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(
        [node, *args], capture_output=True, text=True, check=False, env=node_env()
    )


def check_with_node() -> None:
    """Prüft die Spiel-Logik in Node: Level und Regeln."""
    node = shutil.which("node")
    if node is None:
        errors.append(
            "node fehlt: Level und Regeln bleiben ungeprüft. Installiere Node, "
            "sonst ist die Prüfung nicht vollständig."
        )
        return

    # Die Level-Prüfung hat eine lesbare Zusammenfassung. Die TAP-Ausgabe der
    # Tests erscheint nur bei einem Fehler.
    test_files = [str(path) for path in TEST_FILES]
    runs = (
        ("Level-Prüfung", [str(LEVEL_TEST)], True),
        ("Node-Tests", ["--test", *test_files], False),
    )
    for label, args, show_output in runs:
        result = run_node(node, args)
        if show_output or result.returncode != 0:
            print(result.stdout.rstrip())
        if result.returncode != 0:
            errors.append(f"{label} fehlgeschlagen, siehe Ausgabe oben")
        else:
            print(f"OK  {label}")
        if result.stderr.strip():
            errors.append(f"{label} meldet: {result.stderr.strip()}")


def main() -> int:
    js_files = sorted(SRC.glob("*.js"))
    missing = [
        str(p.relative_to(ROOT))
        for p in (HTML, CSS, LEVEL_TEST, *TEST_FILES)
        if not p.exists()
    ]
    if not js_files:
        missing.append("src/*.js")
    if missing:
        print("Fehlende Dateien: " + ", ".join(missing))
        return 1

    html_src = HTML.read_text(encoding="utf-8")
    css_src = CSS.read_text(encoding="utf-8")
    js = {path.name: path.read_text(encoding="utf-8") for path in js_files}

    check_html(html_src)
    check_ids(html_src, js)
    check_css(html_src, css_src, js)
    check_assets(html_src, js)
    check_misc(html_src, css_src, js)
    check_with_node()

    if errors:
        for err in errors:
            print(f"FEHLER  {err}")
        print(f"\n{len(errors)} Problem(e) gefunden.")
        return 1

    size = sum(len(text.encode()) for text in (html_src, css_src, *js.values()))
    print("OK  index.html wohlgeformt")
    print("OK  IDs aus den Skripten existieren im HTML")
    print("OK  jede Klasse hat eine CSS-Regel, keine Regel ist übrig")
    print("OK  alle lokalen Dateireferenzen existieren")
    print("OK  Modul-Script eingebunden, keine Debug-Reste")
    print(f"\nAusgelieferte Größe: {size} Bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
