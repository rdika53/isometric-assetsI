import json, pathlib
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parent
out = here.parent
url = (here / 'embed_harness.html').as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True); pg = b.new_page(viewport={'width': 360, 'height': 323})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(url)
    res = pg.evaluate('''() => {
      const before = new Set(window.__before.concat(['__before']));
      const added = window.__after.filter(k => !before.has(k));
      const A = window.ART_V37;
      return { S: window.S, S_is_obj: typeof window.S === 'object' && window.S.rpm === 0.7, noUI: window.__noUI,
        added, W: A.W, H: A.H, Y0: A.Y0, Y1: A.Y1, ids: Object.keys(A.byId), frozen: Object.isFrozen(A),
        clash: ['OX','OY','W','H','P','iso','uiDraw','sProf','draw'].filter(k => k in window) };
    }''')
    print(json.dumps(res))
    # draw-call text audit + screenshots; __noUI deliberately left unset
    for spd, name in [(0.7, 'ss_embed_rpm07.png'), (0.0, 'ss_embed_rpm00.png')]:
        info = pg.evaluate('''(spd) => {
          const cv = document.getElementById('c'), A = window.ART_V37, dpr = 2, cw = 360;
          cv.width = cw * dpr; cv.height = Math.round((A.Y1 - A.Y0) * dpr); cv.style.width = cw + 'px'; cv.style.height = (A.Y1 - A.Y0) + 'px';
          const g = cv.getContext('2d'); const texts = [];
          const ft = g.fillText.bind(g); g.fillText = (s, ...r) => { texts.push(s); return ft(s, ...r); };
          A.draw(g, 'laptop_starter', 1.37, spd, cw, dpr);
          return { texts, raf: typeof window.__raf };
        }''', spd)
        print(spd, json.dumps(info))
        pg.locator('#c').screenshot(path=str(out / name))
    print('errors', errs)
    b.close()
