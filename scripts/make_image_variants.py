#!/usr/bin/env python3
"""Generate responsive WebP variants (-480.webp / -960.webp) beside each project image.
Run after adding or replacing files in public/media: python scripts/make_image_variants.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MEDIA = ROOT / "public" / "media"

for src in sorted(MEDIA.rglob("*.webp")):
    if src.stem.endswith(("-480", "-640", "-960")):
        continue
    im = Image.open(src).convert("RGB")
    w, h = im.size
    for target in (480, 640, 960):
        if w <= target + 120:
            continue
        nh = round(h * target / w)
        out = src.with_name(f"{src.stem}-{target}.webp")
        resized = im.resize((target, nh), Image.LANCZOS)
        resized.save(out, "WEBP", quality=82, method=6)
        print(f"{out.relative_to(MEDIA)}: {w}x{h} -> {target}x{nh}, {out.stat().st_size / 1024:.1f} KB")