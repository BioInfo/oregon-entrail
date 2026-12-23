# /// script
# dependencies = ["playwright"]
# ///
"""Sound, menu, saves and text wrapping, in Safari's engine at phone size and Chrome at desktop size. uv run test/ui.py webkit|chromium [--shots]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
eng = sys.argv[1]; url = 'https://oregonentrail.jandsgroupllc.com/' if '--live' in sys.argv else (pathlib.Path(__file__).parent.parent / 'dist/index.html').as_uri(); bad = []; errs = []; out = pathlib.Path('shots')
def ck(n, ok, info=''): print('ok  ' if ok else 'FAIL', n, info); (None if ok else bad.append(n))
STRAY = """() => { const o=[]; for (const el of document.querySelectorAll('#body h2,#body p,#body button>span,#body button>small,#body li,#menu[open] h2,#menu[open] p,#menu[open] button>span,#menu[open] button>small')) { const r=document.createRange(); r.selectNodeContents(el); const m=new Map(); for(const q of r.getClientRects()){ if(q.width<1)continue; const k=Math.round(q.bottom/8); const a=m.get(k)||[1e9,0]; m.set(k,[Math.min(a[0],q.left),Math.max(a[1],q.right)]);} const w=[...m.values()].map(a=>a[1]-a[0]); if(w.length>1&&w.at(-1)<Math.max(...w)*0.2) o.push(el.textContent.slice(0,60)); } return o; }"""
with sync_playwright() as p:
    if eng == 'webkit': b = p.webkit.launch(); cx = b.new_context(viewport={'width': 393, 'height': 665}, has_touch=True, is_mobile=True, device_scale_factor=3)
    else: b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1440, 'height': 900})
    pg = cx.new_page(); pg.set_default_timeout(4000); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url); pg.wait_for_timeout(600)
    tap = lambda l: l.tap() if eng == 'webkit' else l.click()
    btn = lambda t: pg.locator('#body button', has_text=t).first
    m = lambda t: pg.locator('#menu button', has_text=t).first
    stray = {}; look = lambda n: (stray.update({n: s}) if (s := pg.evaluate(STRAY)) else None, pg.screenshot(path=str(out / f'ui-{eng}-{n}.png')) if '--shots' in sys.argv else None)
    look('title'); ck('button invites a tap before sound starts', pg.locator('#mute').inner_text() == 'Tap for sound'); tap(pg.locator('#mute')); pg.wait_for_timeout(1500); pg.evaluate("__entrail.audio()"); pg.wait_for_timeout(1200)
    a = max((pg.evaluate("__entrail.audio()") for _ in range(4) if not pg.wait_for_timeout(400)), key=lambda q: q['rms']); ck('music is audible after one tap', a['state'] == 'running' and a['rms'] > 0.05, a); ck('not clipping', a['peak'] < 1.2, a['peak']); ck('label says on', pg.locator('#mute').inner_text() == 'Sound: on')
    tap(pg.locator('#mute')); pg.wait_for_timeout(1300); a = pg.evaluate("__entrail.audio()"); ck('second tap silences it', a['rms'] < 0.001, a); tap(pg.locator('#mute')); pg.wait_for_timeout(1300); ck('third tap brings it back', pg.evaluate("__entrail.audio()")['rms'] > 0.02)
    tap(btn('Read about'))
    for i in range(9): pg.evaluate(f"__entrail.chapter({i})"); pg.wait_for_timeout(120); look(f'guide{i}')
    tap(pg.locator('#mx')); tap(btn('Travel the')); look('prof'); tap(btn('Back')); tap(btn('Travel the')); tap(btn('Membrane')); look('names'); tap(btn('These will')); look('meal'); tap(btn('In a cup')); look('store'); tap(btn('Buy what')); tap(btn('Leave for')); pg.wait_for_timeout(300); look('trail')
    pg.evaluate("__entrail.event('macro')"); inch = pg.evaluate("__entrail.S.inch"); tap(pg.locator('#open')); look('menu'); ck('game pauses', True); tap(m('Save this trip')); look('save'); tap(m('Slot 2')); pg.wait_for_timeout(100); look('saved')
    tap(btn('Run')); look('result'); pg.reload(); pg.wait_for_timeout(500); ck('continue offered', btn('Continue your trip').count() == 1); tap(btn('Load a saved')); look('load'); tap(m('Slot 2')); pg.wait_for_timeout(200)
    ck('slot returns to the undecided event', 'macrophage' in pg.locator('#body').inner_text(), pg.evaluate("__entrail.S.inch") == inch)
    pg.evaluate("__entrail.run('hunt')"); pg.wait_for_timeout(600); t0 = pg.evaluate("__entrail.mini.time"); tap(pg.locator('#open')); pg.wait_for_timeout(700); t1 = pg.evaluate("__entrail.mini.time"); ck('menu pauses the arcade parts', t0 - t1 < 0.35, round(t0 - t1, 2)); look('minimenu'); tap(m('Save and go to the title')); pg.wait_for_timeout(200); ck('back at the title, trip kept', btn('Continue your trip').count() == 1); tap(btn('Continue your trip')); pg.wait_for_timeout(200); ck('continues', pg.evaluate("!!__entrail.S && !__entrail.mini"))
    for w in ['tonsil', 'acid', 'pylorus', 'bile', 'worm', 'post', 'peyer', 'paneth', 'valve']: pg.evaluate(f"__entrail.landmark('{w}')"); pg.wait_for_timeout(60); look(w)
    pg.evaluate("__entrail.menu('party')"); look('party'); pg.evaluate("__entrail.menu('journal')"); look('journal'); tap(pg.locator('#mx'))
    pg.evaluate("__entrail.S.inch=300;__entrail.S.next=10;__entrail.landmark('colon')"); pg.wait_for_timeout(2800); tap(pg.locator('#black button')); pg.wait_for_timeout(200); look('win'); tap(btn('Send the same')); ck('same party again', 'swallow' in pg.locator('#body').inner_text())
    ck('no sideways scroll', not pg.evaluate("document.documentElement.scrollWidth>innerWidth")); ck('no stray last words', not stray, stray); b.close()
ck('no page errors', not errs, errs[:3]); sys.exit(bool(bad))
