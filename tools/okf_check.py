#!/usr/bin/env python3
"""Prüfung des Wissensbundles nach OKF (Open Knowledge Format, Version 0.3).

Die Regeln, die dieses Skript prüft:

- Das Bundle ist ein Verzeichnis mit Markdown-Dateien.
- `index.md` in der Wurzel hat eine Frontmatter mit `okf_version` als Text.
- `index.md` in einem Unterverzeichnis hat keine Frontmatter.
- `log.md` gruppiert Einträge nach ISO-Datum `YYYY-MM-DD`, das neueste zuerst.
- Jede andere Markdown-Datei ist ein Konzept. Sie braucht eine Frontmatter mit
  einem nicht leeren Feld `type`.
- Verweise in einer `index.md` zeigen auf vorhandene Dateien.

Aufruf: python3 tools/okf_check.py
Exit-Code 0 = Bundle in Ordnung, 1 = Fehler.
"""

from __future__ import annotations

import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "knowledge"
OKF_VERSION = "0.3"

RESERVED = {"index.md", "log.md"}


def split_frontmatter(text: str) -> tuple[list[str] | None, str | None]:
    """Trennt die Frontmatter vom Rumpf. Gibt (Zeilen, None) oder (None, Fehler)."""
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return None, "beginnt nicht mit einer Zeile `---`"
    for index in range(1, len(lines)):
        if lines[index].strip() == "---":
            return lines[1:index], None
    return None, "hat keine schließende Zeile `---`"


def unquote(value: str) -> str:
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        return value[1:-1]
    return value


def parse_frontmatter(lines: list[str]) -> tuple[dict[str, object], list[str]]:
    """Liest die Frontmatter. Nutzt PyYAML, wenn es vorhanden ist."""
    problems: list[str] = []

    keys = []
    for line in lines:
        if not line.strip() or line.lstrip().startswith("#") or line.startswith((" ", "\t")):
            continue
        match = re.match(r"^([A-Za-z0-9_.-]+):", line)
        if match:
            keys.append(match.group(1))

    duplicates = sorted({key for key in keys if keys.count(key) > 1})
    for key in duplicates:
        problems.append(f"doppelter Schlüssel `{key}`")

    try:
        import yaml  # type: ignore
    except ImportError:
        yaml = None

    if yaml is not None:
        try:
            data = yaml.safe_load("\n".join(lines)) or {}
        except Exception as exc:  # noqa: BLE001 - jede YAML-Meldung ist hier ein Fehler
            problems.append(f"kein gültiges YAML ({exc})")
            return {}, problems
        if not isinstance(data, dict):
            problems.append("Frontmatter ist keine Zuordnung aus Schlüsseln und Werten")
            return {}, problems
        return data, problems

    # Ersatz ohne PyYAML: nur einfache Zeilen `schlüssel: wert`.
    data: dict[str, object] = {}
    for line in lines:
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        match = re.match(r"^([A-Za-z0-9_.-]+):\s*(.*)$", line)
        if not match:
            problems.append(f"Zeile nicht lesbar: {line.strip()[:40]}")
            continue
        data[match.group(1)] = unquote(match.group(2))
    return data, problems


def read_concept(path: Path) -> tuple[dict[str, object], list[str]]:
    """Liest eine Datei und gibt (Frontmatter, Fehler) zurück."""
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return {}, ["ist nicht UTF-8"]

    lines, error = split_frontmatter(text)
    if lines is None:
        return {}, [f"Frontmatter fehlt: die Datei {error}"]

    return parse_frontmatter(lines)


def check_index(bundle: Path, path: Path, is_root: bool) -> list[str]:
    """Prüft eine index.md und ihre Verweise."""
    errors: list[str] = []
    name = path.relative_to(bundle)

    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return [f"{name}: ist nicht UTF-8"]

    lines, _ = split_frontmatter(text)

    if not is_root:
        if lines is not None:
            errors.append(f"{name}: eine index.md im Unterverzeichnis hat keine Frontmatter")
    else:
        if lines is None:
            errors.append(f"{name}: Frontmatter mit `okf_version` fehlt")
        else:
            data, problems = parse_frontmatter(lines)
            errors.extend(f"{name}: {problem}" for problem in problems)
            version = data.get("okf_version")
            if version is None:
                errors.append(f"{name}: Feld `okf_version` fehlt")
            elif not isinstance(version, str):
                errors.append(f"{name}: `okf_version` muss ein Text sein, zum Beispiel \"{OKF_VERSION}\"")
            elif version != OKF_VERSION:
                errors.append(f"{name}: `okf_version` ist \"{version}\", erwartet wird \"{OKF_VERSION}\"")
            for field in ("title", "description"):
                if not str(data.get(field) or "").strip():
                    errors.append(f"{name}: Feld `{field}` fehlt")

    for target in re.findall(r"\]\(([^)]+)\)", text):
        if target.startswith(("http://", "https://", "#", "mailto:")):
            continue
        if path.parent.joinpath(target).exists() is False:
            errors.append(f"{name}: Verweis `{target}` zeigt auf keine Datei")

    return errors


def check_log(path: Path, bundle: Path) -> list[str]:
    """Prüft die Datumsüberschriften einer log.md."""
    errors: list[str] = []
    name = path.relative_to(bundle)
    dates: list[date] = []

    for line in path.read_text(encoding="utf-8").splitlines():
        match = re.match(r"^##\s+(\S+)\s*$", line)
        if not match:
            continue
        raw = match.group(1)
        try:
            dates.append(date.fromisoformat(raw))
        except ValueError:
            errors.append(f"{name}: `{raw}` ist kein ISO-Datum (YYYY-MM-DD)")

    if dates != sorted(dates, reverse=True):
        errors.append(f"{name}: die Datumsüberschriften stehen nicht mit dem neuesten Datum zuerst")

    return errors


def check_concept(path: Path, bundle: Path) -> list[str]:
    """Prüft ein Konzept: Frontmatter vorhanden, `type` nicht leer."""
    name = path.relative_to(bundle)
    data, problems = read_concept(path)
    errors = [f"{name}: {problem}" for problem in problems]

    if problems:
        return errors

    kind = data.get("type")
    if kind is None:
        errors.append(f"{name}: Feld `type` fehlt")
    elif not isinstance(kind, str) or not kind.strip():
        errors.append(f"{name}: Feld `type` ist leer")

    return errors


def bundle_errors(bundle: Path = BUNDLE) -> list[str]:
    """Sammelt alle Fehler im Bundle. Gibt eine leere Liste zurück, wenn alles passt."""
    if not bundle.is_dir():
        return [f"OKF: Verzeichnis `{bundle.name}/` fehlt"]

    errors: list[str] = []
    files = sorted(bundle.rglob("*.md"))

    if not files:
        return [f"OKF: `{bundle.name}/` enthält keine Markdown-Datei"]

    for path in files:
        if path.name == "index.md":
            errors.extend(check_index(bundle, path, is_root=path.parent == bundle))
        elif path.name == "log.md":
            errors.extend(check_log(path, bundle))
        else:
            errors.extend(check_concept(path, bundle))

    if not (bundle / "index.md").exists():
        errors.append("OKF: `index.md` in der Wurzel des Bundes fehlt")

    return errors


def main() -> int:
    errors = bundle_errors()

    if errors:
        for error in errors:
            print(f"FEHLER  {error}")
        print(f"\n{len(errors)} Problem(e) im Wissensbundle.")
        return 1

    concepts = [
        path for path in BUNDLE.rglob("*.md") if path.name not in RESERVED
    ]
    print(f"OK  Bundle `{BUNDLE.name}/` passt zu OKF {OKF_VERSION}")
    print(f"OK  {len(concepts)} Konzept(e) mit gültiger Frontmatter")
    print("OK  index.md, Chronik und Verweise in Ordnung")
    return 0


if __name__ == "__main__":
    sys.exit(main())
