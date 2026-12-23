# /// script
# dependencies = ["playwright", "pillow"]
# ///
"""Share card, icon and README pictures from the built game. uv run test/art.py"""
import pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
root = pathlib.Path(__file__).parent.parent; url = (root / 'dist/index.html').as_uri()
import base64, io
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(viewport={'width': 1200, 'height': 900}).new_page(); pg.goto(url); pg.wait_for_timeout(900)
    im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate("c.toDataURL()").split(',')[1]))).convert('RGB'); b.close()
w, h = im.size
big = im.resize((w * 4, h * 4), Image.NEAREST).resize((w * 630 // h, 630), Image.LANCZOS); x = (big.width - 1200) // 2
big.crop((x, 0, x + 1200, 630)).save(root / 'dist/og.png', optimize=True)
cx, cy = w // 2 - 49, 146
im.crop((cx - 13, cy - 13, cx + 13, cy + 13)).resize((520, 520), Image.NEAREST).save(root / 'dist/icon.png'); print(w, h)
