#!/usr/bin/env python3
"""v1205: re-render the 14 HashBrick tiles without coin logos; PRO lettering on top. TILE_OUT env = output dir."""
import sys, io, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

OUT = Path('/workspace/idle-miner-proto/tiles')
FINAL = Path(__import__('os').environ.get('TILE_OUT', str(OUT / 'final')))
HTML = (OUT / 'render_1205.html').as_uri()
DPR, STILL_T, SPD = 2, 0.38, 0.62

# id, display name, filename, transparent
RENDER = [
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

def before_after(dest):
    """Before (coin logos, from _superseded) vs after, 14 HashBrick tiles."""
    names = [(fn, n) for fn, n in CHANGES if 'hashbrick' in fn]
    tw = 300; th = int(round(tw * 646 / 720)); pad, gap, header, lab = 28, 14, 70, 36
    rows = len(names)
    cols = 2
    # layout: 2 big columns (Regular/DOGE line left, PRO/BTC line right), each cell = before | after
    W = pad * 2 + 4 * tw + 3 * gap + 30
    H = header + 30 + 7 * (th + lab + gap) + pad
    im = Image.new('RGBA', (W, H), (244, 246, 249, 255)); d = ImageDraw.Draw(im)
    ft, fl, fs = fnt(24), fnt(14), fnt(16)
    title = 'HashBrick revisi 1205  ·  logo Doge/BTC dihapus, PRO di atas chassis'
    bb = d.textbbox((0, 0), title, font=ft); d.text(((W - (bb[2] - bb[0])) // 2, 16), title, fill=(43, 47, 56, 255), font=ft)
    reg = [x for x in names if '-pro' not in x[0]]; pro = [x for x in names if '-pro' in x[0]]
    for ci, (grp, head) in enumerate(((reg, 'Biasa (DOGE)'), (pro, 'PRO (BTC)'))):
        x0 = pad + ci * (2 * tw + gap + 30 + gap)
        for k, lbl in enumerate(('Sebelum', 'Sesudah')):
            bb = d.textbbox((0, 0), head + ' · ' + lbl, font=fs)
            d.text((x0 + k * (tw + gap) + (tw - (bb[2] - bb[0])) // 2, header - 6), head + ' · ' + lbl, fill=(43, 47, 56, 255), font=fs)
        for r, (fn, n) in enumerate(grp):
            y = header + 30 + r * (th + lab + gap)
            stem = fn[:-4]
            for k, src in enumerate((SUP / (stem + '-coinlogo-1205.png'), FINAL / fn)):
                x = x0 + k * (tw + gap)
                im.paste(Image.new('RGBA', (tw + 8, th + 8), (255, 255, 255, 255)), (x - 4, y - 4))
                t = Image.open(src).convert('RGBA').resize((tw, th), Image.Resampling.LANCZOS)
                im.alpha_composite(t, (x, y))
            bb = d.textbbox((0, 0), n, font=fl)
            d.text((x0 + (2 * tw + gap - (bb[2] - bb[0])) // 2, y + th + 8), n, fill=(43, 47, 56, 255), font=fl)
    im.convert('RGB').save(dest); print('wrote', dest, im.size)

SUP = OUT / '_superseded'

def main():
    only = [a for a in sys.argv[1:] if not a.startswith('-')]
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome',
                              args=['--no-sandbox', '--disable-gpu'])
        page = b.new_page(viewport={'width': 400, 'height': 500})
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        page.goto(HTML, wait_until='networkidle')
        page.wait_for_function('() => window.IsoArt && window.renderTile && window.IsoArt.byId.c31 && window.IsoArt.byId.c7')
        for tid, name, fn, transp in RENDER:
            if only and tid not in only: continue
            u = page.evaluate('(a)=>renderTile(a.id,a.t,a.spd,2,false)', {'id': tid, 't': STILL_T, 'spd': SPD})
            im = decode(u)
            assert im.size == (720, 646), im.size
            im.save(FINAL / fn)
            print('png', fn, im.size)
        print('errors:', errs)
        b.close()

if __name__ == '__main__':
    main()
