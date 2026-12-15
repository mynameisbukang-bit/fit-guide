#!/usr/bin/env python3
"""Render Fit Guide icon PNGs matching the user's cropped Fit Guide✦ image."""
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "icons"
ICONS.mkdir(parents=True, exist_ok=True)

HTML = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    background: #0a0a0d;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .lockup {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    font-family: "DejaVu Sans", "Liberation Sans", sans-serif;
    font-weight: 800;
    font-size: 214px;
    line-height: 1.02;
    letter-spacing: -0.04em;
    color: #f4f4f6;
  }
  .line2 {
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
  }
  .spark {
    width: 164px;
    height: 164px;
    margin-left: 6px;
    margin-top: 22px;
    flex: none;
  }
</style>
</head>
<body>
  <div class="lockup">
    <div>Fit</div>
    <div class="line2">
      <span>Guide</span>
      <svg class="spark" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 4 C54 34 66 46 96 50 C66 54 54 66 50 96 C46 66 34 54 4 50 C34 46 46 34 50 4 Z" fill="#e2ff32"/>
      </svg>
    </div>
  </div>
</body>
</html>
"""

master = ICONS / "icon-1024.png"
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1024, "height": 1024}, device_scale_factor=1)
    page.set_content(HTML)
    page.screenshot(path=str(master))
    browser.close()

im = Image.open(master).convert("RGBA")
for size in (512, 192, 180):
    resized = im.resize((size, size), Image.Resampling.LANCZOS)
    resized.save(ICONS / f"icon-{size}.png", format="PNG", optimize=True)

print("Generated icons:", sorted(p.name for p in ICONS.iterdir()))
