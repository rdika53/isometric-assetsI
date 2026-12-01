#!/usr/bin/env python3
"""v1202: render new HashBrick PRO (DOGE) tiles, TideCore cluster tiles (+GIFs), H3 rename, and the two preview sheets.
Same v36 pipeline: 30deg iso, transparent crop 720x646 @2x, GIF 40 frames @16fps, <1 MB."""
import sys, io, base64, subprocess, shutil, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

OUT = Path('/workspace/idle-miner-proto/tiles')
FINAL = OUT / 'final'
HTML = (OUT / 'render_contact.html').as_uri()
DPR = 2
ART_T, STILL_T, SPD = 4.0, 0.38, 0.62
GIF_FPS, GIF_SECONDS, GIF_WIDTH = 16, 2.5, 720
GIF_FRAMES = int(GIF_FPS * GIF_SECONDS)

# id, name, file slug, transparent bg, gif
NEW = [
    ('c22', 'TideCore x3', 'c22-tidecore-x3', True, True),
    ('c23', 'TideCore x4', 'c23-tidecore-x4', True, True),
    ('c24', 'TideCore x5', 'c24-tidecore-x5', True, True),
    ('c25', 'HashBrick H1 PRO', 'c25-hashbrick-h1-pro', False, False),
    ('c26', 'HashBrick H2 Dual PRO', 'c26-hashbrick-h2-dual-pro', False, False),
    ('c27', 'HashBrick H3 PRO', 'c27-hashbrick-h3-pro', False, False),
    ('c28', 'HashBrick H4 PRO', 'c28-hashbrick-h4-pro', False, False),
    ('c29', 'HashBrick H4 Dual PRO', 'c29-hashbrick-h4-dual-pro', False, False),
    ('c30', 'HashBrick H5 Hydro PRO', 'c30-hashbrick-h5-hydro-pro', False, False),
    ('c31', 'HashBrick H5 Hydro Dual PRO', 'c31-hashbrick-h5-hydro-dual-pro', False, False),
]
# canonical order for all-tiles-named.png: (id, name, existing final file or None to render)
ALL = [
    ('c0', 'Tidebook', 'c0-tidebook.png'),
    ('c2', 'CPU · Stock', 'c2-cpu-stock.png'), ('c3', 'CPU · Tower', 'c3-cpu-tower.png'),
    ('c4', 'CPU · Dual', 'c4-cpu-dual.png'), ('c5', 'CPU · AIO', 'c5-cpu-aio.png'),
    ('c18', 'TideRX', 'c18-tiderx.png'), ('c19', 'TideRTX', 'c19-tidertx.png'),
    ('c15', 'GT Rig', 'c15-gt-rig.png'), ('c16', 'RX Rig', 'c16-rx-rig.png'), ('c17', 'RTX Rig', 'c17-rtx-rig.png'),
    ('c20', 'TideCore', 'c20-tidecore.png'), ('c21', 'TideCore Dual', 'c21-tidecore-dual.png'),
    ('c22', 'TideCore x3', 'c22-tidecore-x3.png'), ('c23', 'TideCore x4', 'c23-tidecore-x4.png'), ('c24', 'TideCore x5', 'c24-tidecore-x5.png'),
    ('c7', 'HashBrick H1', 'c7-hashbrick-h1.png'), ('c12', 'HashBrick H2 Dual', 'c12-hashbrick-h2-dual.png'),
    ('c8', 'HashBrick H3', 'c8-hashbrick-h3.png'), ('c10', 'HashBrick H4', 'c10-hashbrick-h4.png'),
    ('c13', 'HashBrick H4 Dual', 'c13-hashbrick-h4-dual.png'), ('c11', 'HashBrick H5 Hydro', 'c11-hashbrick-h5-hydro.png'),
    ('c14', 'HashBrick H5 Hydro Dual', 'c14-hashbrick-h5-hydro-dual.png'),
    ('c25', 'HashBrick H1 PRO', 'c25-hashbrick-h1-pro.png'), ('c26', 'HashBrick H2 Dual PRO', 'c26-hashbrick-h2-dual-pro.png'),
    ('c27', 'HashBrick H3 PRO', 'c27-hashbrick-h3-pro.png'), ('c28', 'HashBrick H4 PRO', 'c28-hashbrick-h4-pro.png'),
    ('c29', 'HashBrick H4 Dual PRO', 'c29-hashbrick-h4-dual-pro.png'), ('c30', 'HashBrick H5 Hydro PRO', 'c30-hashbrick-h5-hydro-pro.png'),
    ('c31', 'HashBrick H5 Hydro Dual PRO', 'c31-hashbrick-h5-hydro-dual-pro.png'),
]
SECTIONS = {  # start index in ALL -> section header
    'c0': 'Tidebook', 'c2': 'CPU', 'c18': 'Gaming laptop / PC', 'c15': 'GPU Rig', 'c20': 'Server', 'c22': 'Cluster',
    'c7': 'ASIC BTC (SHA-256)', 'c25': 'ASIC PRO DOGE (Scrypt)',
}

def decode(url): return Image.open(io.BytesIO(base64.b64decode(url.split(',', 1)[1]))).convert('RGBA')
def fnt(sz, bold=True):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), sz)

def draw_tile(page, tid, transparent, t=STILL_T, spd=SPD, auto=False):
    page.evaluate('(v)=>{window.__transparent=v}', transparent)
    u = page.evaluate('(a)=>renderTile(a.id,a.t,a.spd,2,a.auto)', {'id': tid, 't': t, 'spd': spd, 'auto': auto})
    page.evaluate('()=>{window.__transparent=false}')
    return decode(u)

def make_gif(page, tid, name, dest):
    font = fnt(22)
    tmp = Path(tempfile.mkdtemp(prefix='gif1202-'))
    try:
        pad, label_h, footer = 24, 36, 14
        tw = GIF_WIDTH - pad * 2
        th = int(round(tw * 646 / 720))
        W, H = GIF_WIDTH, pad + label_h + th + footer
        for i in range(GIF_FRAMES):
            fr = draw_tile(page, tid, True, ART_T * i / GIF_FRAMES, SPD, True)
            im = Image.new('RGBA', (W, H), (244, 246, 249, 255))
            dr = ImageDraw.Draw(im)
            im.paste(Image.new('RGBA', (tw + 12, th + 12), (255, 255, 255, 255)), (pad - 6, pad + label_h - 6))
            im.alpha_composite(fr.resize((tw, th), Image.Resampling.LANCZOS), (pad, pad + label_h))
            bb = dr.textbbox((0, 0), name, font=font)
            dr.text(((W - (bb[2] - bb[0])) // 2, pad + 6), name, fill=(43, 47, 56, 255), font=font)
            im.convert('RGB').save(tmp / f'f{i:03d}.png')
        pal = tmp / 'palette.png'
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(GIF_FPS), '-i', str(tmp / 'f%03d.png'),
            '-vf', f'fps={GIF_FPS},scale={GIF_WIDTH}:-1:flags=lanczos,palettegen=max_colors=180:stats_mode=diff', str(pal)])
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(GIF_FPS), '-i', str(tmp / 'f%03d.png'), '-i', str(pal),
            '-lavfi', f'fps={GIF_FPS},scale={GIF_WIDTH}:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=sierra2_4a',
            '-loop', '0', str(dest)])
        g = Image.open(dest)
        print('gif', dest.name, g.size, g.n_frames, 'frames', f'{dest.stat().st_size/1024:.0f} KB')
        assert dest.stat().st_size < 1024 * 1024, 'gif over 1 MB'
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

def sheet(items, dest, title, cols, tile_w=300, sections=False):
    th = int(round(tile_w * 646 / 720))
    pad, gap, label_h, header = 28, 18, 38, 60
    rows = (len(items) + cols - 1) // cols
    W = pad * 2 + cols * tile_w + (cols - 1) * gap
    sec_h = 34
    H = header + pad + rows * (th + label_h + gap) + pad
    im = Image.new('RGBA', (W, H), (244, 246, 249, 255))
    d = ImageDraw.Draw(im)
    ft, fl = fnt(22), fnt(15)
    bb = d.textbbox((0, 0), title, font=ft)
    d.text(((W - (bb[2] - bb[0])) // 2, 18), title, fill=(43, 47, 56, 255), font=ft)
    for i, (path, name) in enumerate(items):
        r, c = divmod(i, cols)
        x = pad + c * (tile_w + gap); y = header + r * (th + label_h + gap)
        im.paste(Image.new('RGBA', (tile_w + 12, th + 12), (255, 255, 255, 255)), (x - 6, y - 6))
        t = Image.open(path).convert('RGBA').resize((tile_w, th), Image.Resampling.LANCZOS)
        im.alpha_composite(t, (x, y))
        bb = d.textbbox((0, 0), name, font=fl)
        d.text((x + (tile_w - (bb[2] - bb[0])) // 2, y + th + 10), name, fill=(43, 47, 56, 255), font=fl)
    im.convert('RGB').save(dest)
    print('wrote', dest, im.size)

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-gpu'])
        page = b.new_page(viewport={'width': 400, 'height': 500})
        msgs = []
        page.on('pageerror', lambda e: msgs.append(str(e)))
        page.on('console', lambda m: msgs.append(m.text) if m.type == 'error' else None)
        page.goto(HTML, wait_until='networkidle')
        page.wait_for_function('() => window.IsoArt && window.renderTile && window.IsoArt.byId.c31 && window.IsoArt.byId.c24')
        only = sys.argv[1:]  # optional ids
        for tid, name, slug, transp, gif in NEW:
            if only and tid not in only: continue
            im = draw_tile(page, tid, transp)
            assert im.size == (720, 646), im.size
            im.save(FINAL / f'{slug}.png')
            bb = im.getbbox()
            print('png', slug, im.size, 'alpha-bbox', im.getchannel('A').getbbox() if transp else 'opaque', )
            if gif: make_gif(page, tid, name, FINAL / f'{slug}.gif')
        if not only or 'c8' in only:
            im = draw_tile(page, 'c8', False)
            im.save(FINAL / 'c8-hashbrick-h3.png'); print('png c8-hashbrick-h3 (renamed from h3-pro)')
        print('errors:', msgs)
        b.close()
    if not only:
        sheet([(FINAL / f, n) for _, n, f in ALL], OUT / 'all-tiles-named.png', 'Bitcoin Idle: Cloud Mining Farm  ·  daftar miner (29 tile)', 5, 280)
        pick = [x for x in ALL if x[0] in ('c25','c26','c27','c28','c29','c30','c31','c22','c23','c24')]
        sheet([(FINAL / f, n) for _, n, f in pick], OUT / 'new-tiles-1202.png', 'Baru 1202  ·  HashBrick PRO (DOGE / Scrypt) + TideCore Cluster', 4, 340)

if __name__ == '__main__':
    main()
