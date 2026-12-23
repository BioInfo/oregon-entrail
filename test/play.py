# /// script
# dependencies = ["playwright"]
# ///
"""Plays whole trips through the real buttons at high speed, and checks the arcade controls. uv run test/play.py [trips]"""
import sys, pathlib, random, collections
from playwright.sync_api import sync_playwright
url = (pathlib.Path(__file__).parent.parent / 'dist/index.html').as_uri(); errs = []; ends = collections.Counter(); seen = set(); N = int(sys.argv[1]) if len(sys.argv) > 1 else 6; random.seed(int(sys.argv[2]) if len(sys.argv) > 2 else 1); bad = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 800}); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(500)
    if N <= 2: # controls, at normal speed
        pg.evaluate("[...document.querySelectorAll('#body button')].find(b=>b.textContent.includes('Travel the')).click()")
        for t in ['Farmer', 'These will', 'housefly', 'recommends', 'Leave for']: pg.locator('#body button', has_text=t).first.click()
        pg.evaluate("__entrail.S.inch=100;__entrail.S.next=6;__entrail.run('cling')"); pg.keyboard.down(' '); pg.wait_for_timeout(700); pg.keyboard.up(' '); pg.wait_for_timeout(200)
        pg.evaluate("__entrail.mini.done=true"); pg.wait_for_timeout(150); pg.evaluate("__entrail.run('hunt')"); pg.wait_for_timeout(300); bx = pg.locator('#c').bounding_box()
        for i in range(3): pg.mouse.click(bx['x'] + 200 + i * 200, bx['y'] + 300); pg.wait_for_timeout(350)
        pg.keyboard.press(' '); pg.wait_for_timeout(300); s = pg.evaluate("__entrail.mini.shots"); print('shots fired', s); bad += [] if s >= 3 else ['shooting']
        pg.evaluate("__entrail.mini.done=true"); pg.wait_for_timeout(150)
        k = []
        for hold in (True, False):
            pg.evaluate("__entrail.run('cling')"); pg.evaluate("__entrail.speed=3")
            for _ in range(60):
                m = pg.evaluate("__entrail.mini&&__entrail.mini.time>0.3"); 
                if not m: break
                if hold and _ % 2 == 0: pg.keyboard.down(' ')
                pg.wait_for_timeout(60)
                if hold and _ % 2: pg.keyboard.up(' ')
            k.append(pg.evaluate("__entrail.mini?__entrail.mini.k:-1")); pg.keyboard.up(' '); pg.wait_for_timeout(300)
        print('cling score, holding vs not', k); bad += [] if k[0] > k[1] else ['cling']
        pg.reload(); pg.wait_for_timeout(400); print('save offered', pg.locator('#body button', has_text='Continue your trip').count()); bad += [] if pg.locator('#body button', has_text='Continue your trip').count() else ['save']
        b.close(); print('ERRORS', errs, 'BAD', bad); sys.exit(bool(errs or bad))
    pg.evaluate("__entrail.speed=30; __entrail.wise=%s" % ("true" if len(sys.argv) > 3 else "false")); trips = steps = 0; last = None
    while trips < N and steps < 6000:
        steps += 1
        r = pg.evaluate("""(r) => { const E=__entrail; const bl=document.querySelector('#black button'); if(bl){ if(!bl.hidden) bl.click(); return 'black'; } if(E.mini){ E.mini.k=E.wise?0.6+r*0.4:r; E.mini.time=0.001; return 'mini'; }
          const t=document.querySelector('#body').innerText; if(/undefined|NaN|null|\\[object/.test(t)) return 'BADTEXT '+t; const h=document.querySelector('#body h2')?.innerText||''; let bs=[...document.querySelectorAll('#body button[data-i]:not(:disabled)')].filter(b=>!/^.?(Back$|Read about|Load a saved|See the colon)/.test(b.textContent)); if(!bs.length) return 'NOBUTTON '+t;
          const rec=bs.find(b=>/recommends/.test(b.textContent)); if(rec&&!E.bought){E.bought=1;rec.click();return 'store';} if(/General Store/.test(h)){E.bought=0;bs.at(-1).click();return 'leave';}
          if(/size up/.test(bs[0].textContent)&&(E.wise||r<0.93)) return 'walk'; if(E.wise&&/^You have reached Fort Peyer|Ileocecal|Pyloric|Bile/.test(h)){bs[0].click();return 'at '+h;} const b=bs[Math.floor(r*997)%bs.length]; const l=h.slice(0,60); b.click(); return 'at '+l; }""", random.random())
        if r.startswith(('BADTEXT', 'NOBUTTON')): bad.append(r[:200]); break
        if r.startswith('at '): seen.add(r)
        o = pg.evaluate("__entrail.S&&__entrail.S.over?JSON.stringify(__entrail.S.over):''")
        if o and o != last: trips += 1; ends[('win' if '"win":true' in o else o[14:35])] += 1
        last = o; pg.wait_for_timeout(12)
    print('trips', trips, 'steps', steps, dict(ends), 'different screens', len(seen)); b.close()
print('ERRORS', errs[:5], 'BAD', bad[:3]); sys.exit(bool(errs or bad or trips < N))
