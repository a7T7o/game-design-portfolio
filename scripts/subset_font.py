#!/usr/bin/env python3
"""Build one compact Noto Serif SC Variable woff2 containing every character
currently used in src/. Run after copy changes:  npm run font:build

Source font: notofonts/noto-cjk — Serif/Variable/OTF/Subset/NotoSerifSC-VF.otf
Place it at .font-work/NotoSerifSC-VF.otf (not committed).
"""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
WORK = ROOT / ".font-work"
SOURCE_FONT = WORK / "NotoSerifSC-VF.otf"
OUT = SRC / "assets" / "fonts" / "site-serif-sc.woff2"
CHARS = WORK / "chars.txt"

if not SOURCE_FONT.exists():
    sys.exit(
        "Missing source font: .font-work/NotoSerifSC-VF.otf\n"
        "Download NotoSerifSC-VF.otf from notofonts/noto-cjk (Serif/Variable/OTF/Subset/) first."
    )

WORK.mkdir(exist_ok=True)
OUT.parent.mkdir(parents=True, exist_ok=True)

chunks = []
for path in sorted(SRC.rglob("*")):
    if path.suffix.lower() in {".astro", ".ts", ".js", ".md", ".json"} and path.is_file():
        if "assets" in path.parts:
            continue
        chunks.append(path.read_text(encoding="utf-8"))
text = "".join(chunks)
chars = sorted({c for c in text if ord(c) >= 0x20 and c != "\ufeff"})
CHARS.write_text("".join(chars), encoding="utf-8")

subprocess.run(
    [
        "pyftsubset",
        str(SOURCE_FONT),
        f"--text-file={CHARS}",
        "--flavor=woff2",
        f"--output-file={OUT}",
        "--no-hinting",
        "--desubroutinize",
        "--layout-features=kern,liga,clig,calt",
    ],
    check=True,
)
cjk = sum(1 for c in chars if 0x3400 <= ord(c) <= 0x9FFF)
print(f"font subset: {len(chars)} chars ({cjk} CJK) -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.1f} KB)")