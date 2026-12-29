# /// script
# dependencies = ["playwright"]
# ///
"""Stops, saves and keys that must not lose your place on the trail. uv run test/resume.py"""
import sys, pathlib
from playwright.sync_api import sync_playwright
url = (pathlib.Path(__file__).parent.parent / 'dist/index.html').as_uri(); bad = []; errs = []
def ck(n, ok, info=''): print('ok  ' if ok else 'FAIL', n, info); (None if ok else bad.append(n))
# One step short of a landmark, with one party member about to die on that step.
DYING = "([inch, next]) => { const S = __entrail.S; S.inch = inch; S.next = next; S.pending = []; S.over = null; S.settler.mi = 60; S.inv.sugar = 500; S.inv.ox = 3; S.party.forEach((p) => { p.hp = 100; p.ill = null; }); const p = S.party.findLast((q) => q.alive); p.hp = 0.01; p.ill = { name: 'mucus fever', left: 9 }; __entrail.trail(); }"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 800}); pg.set_default_timeout(5000); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url); pg.wait_for_timeout(500)
    btn = lambda t: pg.locator('#body button', has_text=t).first; head = lambda: pg.locator('#body h2').first.inner_text() if pg.locator('#body h2').count() else ''
    go = lambda: btn('Continue').click() if btn('Continue').count() else None
    def die(inch, nx): pg.evaluate(DYING, [inch, nx]); pg.wait_for_function("__entrail.scene.kind === 'grave'")
    btn('Travel the').click(); btn('Plasmid banker').click(); box = pg.locator('.names input').first; box.fill('Zeb'); box.press('Enter')
    ck('Enter in a name box goes forward', 'swallow' in head(), head())
    if 'swallow' not in head(): btn('Plasmid banker').click(); btn('These will').click()
    btn('In a cup').click(); btn('recommends').click()
    pg.evaluate("__entrail.menu('save')"); pg.locator('#menu button', has_text='Slot 1').click(); btn('Leave for').click()
    pg.evaluate("__entrail.menu('load')"); pg.locator('#menu button', has_text='Slot 1').click(); pg.wait_for_timeout(2500)
    ck('a trip loaded at the store stays at the store', 'General Store' in head(), head())
    die(164, 7); btn('Continue').click(); ck('a death on arrival does not skip Fort Peyer', 'Fort Peyer' in head(), head())
    die(203, 8); pg.reload(); pg.wait_for_timeout(500); btn('Continue your trip').click(); ck('the death is still shown after a reload', 'has died' in head(), head()); go(); ck('and the landmark after it', 'Paneth' in head(), head())
    die(299, 10); btn('Continue').click(); pg.wait_for_timeout(1800); ck('a death on the last step still reaches the colon', pg.evaluate("!!__entrail.S.over?.win"), pg.evaluate("[__entrail.S.inch, __entrail.S.over]"))
    pg.goto(url); pg.wait_for_timeout(500); btn('Travel the').click(); btn('Plasmid banker').click(); btn('These will').click(); btn('In a cup').click(); pg.evaluate("__entrail.S.over = { win: false, why: 'surgeon' }; __entrail.ending()")
    btn('Send the same').click(); btn('Back').click(); btn('Travel the').click(); btn('Plasmid banker').click(); btn('These will').click(); btn('Back').click(); ck('Back from the meal returns to the names after a replay', 'Name your party' in head(), head()); b.close()
ck('no page errors', not errs, errs[:3]); sys.exit(bool(bad))
