#!/usr/bin/env python3
"""Generate solid #0a0a0d iOS apple-touch-startup-image PNGs for seamless handoff to the CSS splash."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons" / "splash"
OUT.mkdir(parents=True, exist_ok=True)

# (device-width, device-height, pixel-ratio) for portrait iPhones
SPECS = [
    (440, 956, 3),  # 1320x2868 — iPhone 16 Pro Max
    (402, 874, 3),  # 1206x2622 — iPhone 16 Pro
    (430, 932, 3),  # 1290x2796 — iPhone 14 Pro Max / 15 Plus / 15 Pro Max / 16 Plus
    (393, 852, 3),  # 1179x2556 — iPhone 14 Pro / 15 / 15 Pro / 16
    (428, 926, 3),  # 1284x2778 — iPhone 12/13 Pro Max / 14 Plus
    (390, 844, 3),  # 1170x2532 — iPhone 12/13/14 / 12/13 Pro
    (375, 812, 3),  # 1125x2436 — iPhone X/XS/11 Pro / 12/13 mini
    (414, 896, 2),  # 828x1792  — iPhone XR / 11
    (375, 667, 2),  # 750x1334  — iPhone SE 2/3 / 8
]

BG = (10, 10, 13)  # #0a0a0d

generated = []
for dw, dh, dpr in SPECS:
    w, h = dw * dpr, dh * dpr
    path = OUT / f"splash-{w}x{h}.png"
    img = Image.new("RGB", (w, h), BG)
    img.save(path, format="PNG", optimize=True)
    generated.append((path.name, path.stat().st_size))

for name, size in generated:
    print(f"{name}: {size} bytes")
