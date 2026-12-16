#!/usr/bin/env python3
"""Holt ein Bild für eine neue Sorte aus Microsoft Fluent Emoji.

Das Bild landet in assets/types/. Danach die Sorte in src/types.js
eintragen. Das Skript nennt die Zeile.

Aufruf: python3 tools/add-type.py <dateiname> "<Name im Quellprojekt>"

Beispiel: python3 tools/add-type.py brot "Bread"
"""

from __future__ import annotations

import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

REPO = "microsoft/fluentui-emoji"
TARGET = Path(__file__).resolve().parent.parent / "assets" / "types"


def png_size(data: bytes) -> tuple[int, int]:
    """Liest Breite und Höhe aus dem PNG-Kopf. Ohne Zusatzpaket."""
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("die Antwort ist kein PNG")
    return int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")


def fetch(name: str) -> bytes:
    """Holt die 3D-Fassung eines Emoji aus dem Quellprojekt."""
    slug = name.lower().replace(" ", "_")
    folder = urllib.parse.quote(name)
    url = f"https://raw.githubusercontent.com/{REPO}/main/assets/{folder}/3D/{slug}_3d.png"
    with urllib.request.urlopen(url, timeout=30) as answer:
        return answer.read()


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__.strip())
        return 1

    file_name, source_name = sys.argv[1], sys.argv[2]
    if not file_name.replace("-", "").isalnum():
        print("Der Dateiname darf nur Buchstaben, Ziffern und Bindestriche enthalten.")
        return 1

    try:
        data = fetch(source_name)
    except urllib.error.URLError as error:
        print(f"FEHLER  Download fehlgeschlagen: {error}")
        return 1

    try:
        width, height = png_size(data)
    except ValueError as error:
        print(f"FEHLER  {error}")
        return 1

    TARGET.mkdir(parents=True, exist_ok=True)
    target = TARGET / f"{file_name}.png"
    target.write_bytes(data)

    print(f"OK  {target.relative_to(TARGET.parent.parent)} ({width} × {height})")
    print("\nZeile für src/types.js:")
    print(f"  {file_name}: {{ name: '<Anzeigename>', img: 'assets/types/{file_name}.png' }},")
    print("\nZeile für assets/CREDITS.md:")
    print(f"  | `{file_name}.png` | {source_name} | `assets/{source_name}/3D/"
          f"{source_name.lower().replace(' ', '_')}_3d.png` |")
    return 0


if __name__ == "__main__":
    sys.exit(main())
