# /// script
# dependencies = ["playwright"]
# ///
"""A slow press on Stop while the wagon rolls, keyboard focus on the trail, and nothing cut off on a small phone. uv run test/press.py"""
import sys, pathlib
from playwright.sync_api import sync_playwright
url = 'https://oregonentrail.jandsgroupllc.com/' if '--live' in sys.argv else (pathlib.Path(__file__).parent.parent / 'dist/index.html').as_uri(); bad = []
def ck(n, ok, info=''): print('ok  ' if ok else 'FAIL', n, info); (None if ok else bad.append(n))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 320, 'height': 640}); pg.set_default_timeout(4000); pg.goto(url); pg.wait_for_timeout(600)
    btn = lambda t: pg.locator('#body button', has_text=t).first
    ck('one main heading', pg.locator('h1').count() == 1)
    start = lambda: pg.evaluate("__entrail.S.pending=[],__entrail.S.inv.sugar=700,__entrail.S.inch=8,__entrail.S.next=2,__entrail.trail()")
    btn('Travel the').click(); btn('Farmer').click(); btn('These will').click(); btn('In a cup').click(); btn('Leave for').click()
    held = kept = tries = 0
    for _ in range(60):          # most steps end in an event, so keep going until four of them just roll on
        if tries == 4: break
        start(); h = pg.evaluate("__entrail.S.hour"); btn('Stop and size up').focus(); q = btn('Stop and size up').bounding_box(); pg.mouse.move(q['x'] + 20, q['y'] + 15); pg.mouse.down()
        try: pg.wait_for_function("h => __entrail.S.hour !== h", arg=h)
        except Exception: pg.mouse.up(); continue
        still = btn('Stop and size up').count() == 1; focus = pg.evaluate("document.activeElement.tagName === 'BUTTON' && document.activeElement.textContent.includes('Stop and size up')"); pg.mouse.up(); pg.wait_for_timeout(60)
        if still: tries += 1; kept += focus; held += btn('Continue on the trail').count()
    ck('a press that spans a step still stops the wagon', tries == 4 and held == tries, f'{held} of {tries}'); ck('Stop keeps the keyboard focus', tries == 4 and kept == tries, f'{kept} of {tries}')
    start(); pg.evaluate("__entrail.menu('main')"); pg.click('#mx'); ck('inches and miles are not cut off', pg.evaluate("[...document.querySelectorAll('#race span')].every((e) => e.scrollWidth <= e.clientWidth)"))
    b.close()
print('BAD', bad); sys.exit(bool(bad))
