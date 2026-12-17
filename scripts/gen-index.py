#!/usr/bin/env python3
"""
Regenerate assets/db.json by scanning the resource bins.

Usage:  python3 scripts/gen-index.py

Emits one record per file: name, path, category, byte size, extension, and
tags parsed from the filename (java/bedrock hints, pack name).
"""
from __future__ import annotations

import json
import os
import re
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "db.json")

BINS = {
    "skinbin": "skins",
    "resourcepacks": "resourcepacks",
    "shaders": "shaders",
    "modpacks": "modpacks",
}

EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".zip", ".mrpack"}

TAG_PATTERNS = [
    (re.compile(r"java", re.I), "java"),
    (re.compile(r"bedrock", re.I), "bedrock"),
    (re.compile(r"unstable", re.I), "unstable"),
    (re.compile(r"festive", re.I), "festive"),
]


def human_size(n: int) -> str:
    for unit in ("B", "KB", "MB", "GB"):
        if n < 1024 or unit == "GB":
            return f"{n:.0f} {unit}" if unit == "B" else f"{n / 1:.1f} {unit}".replace(".0 ", " ")
        n /= 1024
    return f"{n:.1f} GB"


def scan() -> dict:
    entries = []
    for bin_dir, category in BINS.items():
        path = os.path.join(ROOT, bin_dir)
        if not os.path.isdir(path):
            continue
        for fname in sorted(os.listdir(path)):
            fpath = os.path.join(path, fname)
            if not os.path.isfile(fpath):
                continue
            ext = os.path.splitext(fname)[1].lower()
            if ext not in EXTS:
                continue
            size = os.path.getsize(fpath)
            tags = [tag for pat, tag in TAG_PATTERNS if pat.search(fname)]
            entries.append(
                {
                    "name": os.path.splitext(fname)[0],
                    "file": f"{bin_dir}/{fname}",
                    "category": category,
                    "size": size,
                    "sizeLabel": human_size(size),
                    "ext": ext.lstrip("."),
                    "tags": tags,
                }
            )
    return {
        "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "entries": entries,
    }


def main() -> None:
    db = scan()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(db, f, indent=2)
        f.write("\n")
    counts: dict[str, int] = {}
    for e in db["entries"]:
        counts[e["category"]] = counts.get(e["category"], 0) + 1
    print(f"wrote {OUT}")
    for cat, n in sorted(counts.items()):
        print(f"  {cat}: {n}")


if __name__ == "__main__":
    main()