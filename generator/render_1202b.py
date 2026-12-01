#!/usr/bin/env python3
"""v1202b: re-render HashBrick (DOGE badge + PRO BTC badge), TideM1–4, contact sheets."""
import sys, io, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

OUT = Path('/workspace/idle-miner-proto/tiles')
FINAL = OUT / 'final'
HTML = (OUT / 'render_contact.html').as_uri()
DPR, STILL_T, SPD = 2, 0.38, 0.62

# id, display name, filename, transparent
RENDER = [
    ('c2',  'TideM1', 'c2-tidem1.png', False),
    ('c3',  'TideM2', 'c3-tidem2.png', False),
    ('c4',  'TideM3', 'c4-tidem3.png', False),
    ('c5',  'TideM4', 'c5-tidem4.png', False),
    ('c7',  'HashBrick H1', 'c7-hashbrick-h1.png', False),
    ('c12', 'HashBrick H2 Dual', 'c12-hashbrick-h2-dual.png', False),
    ('c8',  'HashBrick H3', 'c8-hashbrick-h3.png', False),
    ('c10', 'HashBrick H4', 'c10-hashbrick-h4.png', False),
    ('c13', 'HashBrick H4 Dual', 'c13-hashbrick-h4-dual.png', False),
    ('c11', 'HashBrick H5 Hydro', 'c11-hashbrick-h5-hydro.png', False),
    ('c14', 'HashBrick H5 Hydro Dual', 'c14-hashbrick-h5-hydro-dual.png', False),
    ('c25', 'HashBrick H1 PRO', 'c25-hashbrick-h1-pro.png', False),
    ('c26', 'HashBrick H2 Dual PRO', 'c26-hashbrick-h2-dual-pro.png', False),
    ('c27', 'HashBrick H3 PRO', 'c27-hashbrick-h3-pro.png', False),
    ('c28', 'HashBrick H4 PRO', 'c28-hashbrick-h4-pro.png', False),
    ('c29', 'HashBrick H4 Dual PRO', 'c29-hashbrick-h4-dual-pro.png', False),
    ('c30', 'HashBrick H5 Hydro PRO', 'c30-hashbrick-h5-hydro-pro.png', False),
    ('c31', 'HashBrick H5 Hydro Dual PRO', 'c31-hashbrick-h5-hydro-dual-pro.png', False),
]
ALL = [
    ('c0-tidebook.png', 'Tidebook'),
    ('c2-tidem1.png', 'TideM1'), ('c3-tidem2.png', 'TideM2'),
    ('c4-tidem3.png', 'TideM3'), ('c5-tidem4.png', 'TideM4'),
    ('c18-tiderx.png', 'TideRX'), ('c19-tidertx.png', 'TideRTX'),
    ('c15-gt-rig.png', 'GT Rig'), ('c16-rx-rig.png', 'RX Rig'), ('c17-rtx-rig.png', 'RTX Rig'),
    ('c20-tidecore.png', 'TideCore'), ('c21-tidecore-x2.png', 'TideCore x2'),
    ('c22-tidecore-x3.png', 'TideCore x3'), ('c23-tidecore-x4.png', 'TideCore x4'), ('c24-tidecore-x5.png', 'TideCore x5'),
    ('c7-hashbrick-h1.png', 'HashBrick H1'), ('c12-hashbrick-h2-dual.png', 'HashBrick H2 Dual'),
    ('c8-hashbrick-h3.png', 'HashBrick H3'), ('c10-hashbrick-h4.png', 'HashBrick H4'),
    ('c13-hashbrick-h4-dual.png', 'HashBrick H4 Dual'), ('c11-hashbrick-h5-hydro.png', 'HashBrick H5 Hydro'),
    ('c14-hashbrick-h5-hydro-dual.png', 'HashBrick H5 Hydro Dual'),
    ('c25-hashbrick-h1-pro.png', 'HashBrick H1 PRO'), ('c26-hashbrick-h2-dual-pro.png', 'HashBrick H2 Dual PRO'),
    ('c27-hashbrick-h3-pro.png', 'HashBrick H3 PRO'), ('c28-hashbrick-h4-pro.png', 'HashBrick H4 PRO'),
    ('c29-hashbrick-h4-dual-pro.png', 'HashBrick H4 Dual PRO'), ('c30-hashbrick-h5-hydro-pro.png', 'HashBrick H5 Hydro PRO'),
    ('c31-hashbrick-h5-hydro-dual-pro.png', 'HashBrick H5 Hydro Dual PRO'),
]
CHANGES = [
    ('c2-tidem1.png', 'TideM1'), ('c3-tidem2.png', 'TideM2'),
    ('c4-tidem3.png', 'TideM3'), ('c5-tidem4.png', 'TideM4'),
    ('c7-hashbrick-h1.png', 'HashBrick H1'), ('c12-hashbrick-h2-dual.png', 'HashBrick H2 Dual'),
    ('c8-hashbrick-h3.png', 'HashBrick H3'), ('c10-hashbrick-h4.png', 'HashBrick H4'),
    ('c13-hashbrick-h4-dual.png', 'HashBrick H4 Dual'), ('c11-hashbrick-h5-hydro.png', 'HashBrick H5 Hydro'),
    ('c14-hashbrick-h5-hydro-dual.png', 'HashBrick H5 Hydro Dual'),
    ('c25-hashbrick-h1-pro.png', 'HashBrick H1 PRO'), ('c26-hashbrick-h2-dual-pro.png', 'HashBrick H2 Dual PRO'),
    ('c27-hashbrick-h3-pro.png', 'HashBrick H3 PRO'), ('c28-hashbrick-h4-pro.png', 'HashBrick H4 PRO'),
    ('c29-hashbrick-h4-dual-pro.png', 'HashBrick H4 Dual PRO'), ('c30-hashbrick-h5-hydro-pro.png', 'HashBrick H5 Hydro PRO'),
    ('c31-hashbrick-h5-hydro-dual-pro.png', 'HashBrick H5 Hydro Dual PRO'),
]

def decode(url):
    return Image.open(io.BytesIO(base64.b64decode(url.split(',', 1)[1]))).convert('RGBA')

def fnt(sz, bold=True):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), sz)

def sheet(items, dest, title, cols, tile_w=280):
    th = int(round(tile_w * 646 / 720))
    pad, gap, label_h, header = 28, 18, 38, 60
    rows = (len(items) + cols - 1) // cols
    W = pad * 2 + cols * tile_w + (cols - 1) * gap
    H = header + pad + rows * (th + label_h + gap) + pad
    im = Image.new('RGBA', (W, H), (244, 246, 249, 255))
    d = ImageDraw.Draw(im)
    ft, fl = fnt(22), fnt(14)
    bb = d.textbbox((0, 0), title, font=ft)
    d.text(((W - (bb[2] - bb[0])) // 2, 18), title, fill=(43, 47, 56, 255), font=ft)
    for i, (fn, name) in enumerate(items):
        r, c = divmod(i, cols)
        x = pad + c * (tile_w + gap); y = header + r * (th + label_h + gap)
        im.paste(Image.new('RGBA', (tile_w + 12, th + 12), (255, 255, 255, 255)), (x - 6, y - 6))
        t = Image.open(FINAL / fn).convert('RGBA').resize((tile_w, th), Image.Resampling.LANCZOS)
        im.alpha_composite(t, (x, y))
        bb = d.textbbox((0, 0), name, font=fl)
        d.text((x + (tile_w - (bb[2] - bb[0])) // 2, y + th + 10), name, fill=(43, 47, 56, 255), font=fl)
    im.convert('RGB').save(dest)
    print('wrote', dest, im.size)

def main():
    only = sys.argv[1:]
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome',
                              args=['--no-sandbox', '--disable-gpu'])
        page = b.new_page(viewport={'width': 400, 'height': 500})
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        page.goto(HTML, wait_until='networkidle')
        page.wait_for_function('() => window.IsoArt && window.renderTile && window.IsoArt.byId.c31 && window.IsoArt.byId.c2')
        titles = page.evaluate('() => Object.fromEntries(IsoArt.RIGS.map(r => [r.id, r.title]))')
        print('titles', {k: titles[k] for k in ('c2','c5','c21','c7','c25')})
        for tid, name, fn, transp in RENDER:
            if only and tid not in only: continue
            page.evaluate('(v)=>{window.__transparent=v}', transp)
            u = page.evaluate('(a)=>renderTile(a.id,a.t,a.spd,2,false)', {'id': tid, 't': STILL_T, 'spd': SPD})
            page.evaluate('()=>{window.__transparent=false}')
            im = decode(u)
            assert im.size == (720, 646), im.size
            im.save(FINAL / fn)
            print('png', fn, im.size)
        print('errors:', errs)
        b.close()
    if not only:
        sheet(ALL, OUT / 'all-tiles-named.png',
              'Bitcoin Idle: Cloud Mining Farm  ·  daftar miner (29 tile)', 5, 280)
        # 4 TideM + 7 DOGE + 7 BTC = 18, 6 columns: row of 4 TideM, then 7+7 HashBrick
        sheet(CHANGES, OUT / 'changes-1202b.png',
              'Revisi 1202b  ·  TideM1–4 + HashBrick DOGE (biasa) dan BTC (PRO)', 6, 260)

if __name__ == '__main__':
    main()
