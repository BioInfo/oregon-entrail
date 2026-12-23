# /// script
# dependencies = ["playwright","pillow"]
# ///
"""Screens of every scene, on desktop and phone, plus any page error. uv run test/shots.py [outdir]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
only = sys.argv[2].split(',') if len(sys.argv) > 2 else ['desk', 'phone']
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'shots'); out.mkdir(exist_ok=True)
url = (pathlib.Path(__file__).parent.parent / 'dist/index.html').as_uri(); errs = []
SETUP = "() => { const b=[...document.querySelectorAll('#body button')]; }"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for name, w, h in [v for v in [('desk', 1440, 900), ('phone', 390, 844)] if v[0] in only]:
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        def shot(n, wait=500): pg.wait_for_timeout(wait); pg.screenshot(path=str(out / f'{name}-{n}.png'))
        def click(t): pg.locator('#body button', has_text=t).first.click()
        pg.goto(url); shot('01-title', 900); click('Travel the trail'); shot('02-prof', 200); click('Membrane'); shot('03-names', 200); click('These will'); shot('04-meal', 200); click('In a cup'); shot('05-store', 300); click('Buy what'); click('Leave for'); shot('06-mouth', 1000)
        for i, l in enumerate(['tonsil', 'acid', 'pylorus', 'bile', 'worm', 'post', 'peyer', 'paneth', 'valve']):
            pg.evaluate(f"__entrail.landmark('{l}')"); shot(f'1{i}-{l}')
        pg.evaluate("__entrail.S.next=6; __entrail.S.inch=100; __entrail.trail()"); shot('20-jejunum', 700); click('Stop'); shot('21-menu', 200); click('Look at the map'); shot('22-map', 300); click('Fold')
        for e in ['macro', 'iga', 'phage', 'creek', 'calomel', 'fast', 'corn', 'sourdough', 'fog', 'steak', 'plasmid']:
            pg.evaluate(f"__entrail.event('{e}')"); shot(f'3-{e}', 1100)
        pg.evaluate("__entrail.run('hunt')"); shot('40-hunt', 4500); pg.evaluate("__entrail.mini.done=true; __entrail.mini.time=0"); pg.wait_for_timeout(200)
        pg.evaluate("__entrail.run('cling')"); shot('41-cling', 2300); pg.evaluate("__entrail.mini.done=true"); pg.wait_for_timeout(200)
        for k in ['acid', 'colon']: pg.evaluate(f"__entrail.run('river',{{kind:'{k}'}})"); shot(f'42-{k}', 4200); pg.evaluate("__entrail.mini.done=true"); pg.wait_for_timeout(200)
        pg.evaluate("__entrail.S.pending.push({n:'Mabel',cause:'defensins'}); __entrail.S.sinceEvent=0; __entrail.trail()"); shot('50-death', 1800)
        pg.evaluate("__entrail.S.next=11; __entrail.S.inch=300; __entrail.S.pending=[]; __entrail.landmark('colon')"); shot('60-black', 2900); pg.locator('#black button').click(); shot('61-win', 500)
        over = pg.evaluate("document.documentElement.scrollWidth>innerWidth"); print(name, 'overflowX', over, pg.evaluate("JSON.stringify(__entrail.audio())")); pg.close()
    b.close()
print('ERRORS', errs)
from PIL import Image
for name, w in [v for v in [('desk', 480), ('phone', 230)] if v[0] in only]:
    fs = sorted(out.glob(name + '-*.png')); ims = [Image.open(f).convert('RGB') for f in fs]; ims = [i.resize((w, int(i.height * w / i.width)), Image.LANCZOS) for i in ims]; cols = 4 if name == 'desk' else 8; hh = ims[0].height
    for part in range(0, len(ims), cols * 3):
        s = ims[part:part + cols * 3]; sh = Image.new('RGB', (cols * w, hh * ((len(s) + cols - 1) // cols))); [sh.paste(im, ((i % cols) * w, (i // cols) * hh)) for i, im in enumerate(s)]; sh.save(out / f'sheet-{name}-{part // (cols * 3)}.png')
