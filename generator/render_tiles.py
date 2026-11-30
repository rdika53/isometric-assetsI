#!/usr/bin/env python3
"""Render new isometric desk tiles, side-by-side preview, and an animated GIF."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
import io, base64, subprocess, shutil, tempfile

OUT = Path('/workspace/idle-miner-proto/tiles')
HTML = (OUT / 'render.html').as_uri()
DPR = 2
# a frame where fan blades stay readable (stills)
STILL_T, SPD = 0.38, 0.58
# art loop period in iso-art.js is T = 4
ART_T = 4.0
GIF_SPD = 0.62
GIF_FPS = 16
GIF_SECONDS = 2.5
GIF_FRAMES = int(GIF_FPS * GIF_SECONDS)  # 40
GIF_WIDTH = 720

def decode(data_url):
    raw = base64.b64decode(data_url.split(',', 1)[1])
    return Image.open(io.BytesIO(raw)).convert('RGBA')

def fonts():
    try:
        return (
            ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22),
            ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16),
            ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18),
        )
    except Exception:
        d = ImageFont.load_default()
        return d, d, d

def render_one(page, tid, mode, t, spd, dpr=DPR, auto=False):
    url = page.evaluate(
        '(args) => renderTile(args.id, args.mode, args.t, args.spd, args.dpr, args.auto)',
        {'id': tid, 'mode': mode, 't': t, 'spd': spd, 'dpr': dpr, 'auto': auto},
    )
    return decode(url)

def compose_preview(tiles):
    font, font_s, _ = fonts()
    labels = [
        ('Breeze S1 (existing)', tiles['breeze-s1-ref-crop']),
        ('Driftbook Home', tiles['driftbook-home-crop']),
        ('Driftbook Apex', tiles['driftbook-apex-crop']),
    ]
    pad, gap, label_h, footer = 36, 28, 48, 36
    tw, th = labels[0][1].size
    W = pad * 2 + tw * 3 + gap * 2
    H = pad + label_h + th + footer
    preview = Image.new('RGBA', (W, H), (244, 246, 249, 255))
    draw = ImageDraw.Draw(preview)
    for i, (label, im) in enumerate(labels):
        x = pad + i * (tw + gap)
        y = pad + label_h
        card = Image.new('RGBA', (tw + 16, th + 16), (255, 255, 255, 255))
        preview.paste(card, (x - 8, y - 8))
        preview.alpha_composite(im, (x, y))
        bbox = draw.textbbox((0, 0), label, font=font)
        tx = x + (tw - (bbox[2] - bbox[0])) // 2
        draw.text((tx, pad + 10), label, fill=(43, 47, 56, 255), font=font)
    note = 'Same 30° iso camera, 360×323 art @2x, transparent tile PNGs (shown on white cards)'
    bbox = draw.textbbox((0, 0), note, font=font_s)
    draw.text(((W - (bbox[2] - bbox[0])) // 2, H - 28), note, fill=(90, 96, 108, 255), font=font_s)
    prev_path = OUT / 'preview-new-tiles.png'
    preview.save(prev_path, 'PNG')
    print('wrote', prev_path, preview.size)
    return prev_path

def compose_gif_frame(home, apex, tile_w, font):
    pad, gap, label_h, footer = 24, 20, 34, 16
    scale = tile_w / home.width
    tile_h = int(round(home.height * scale))
    def fit(im):
        return im.resize((tile_w, tile_h), Image.Resampling.LANCZOS)
    W = pad * 2 + tile_w * 2 + gap
    H = pad + label_h + tile_h + footer
    frame = Image.new('RGBA', (W, H), (244, 246, 249, 255))
    draw = ImageDraw.Draw(frame)
    for i, (label, im) in enumerate([('Driftbook Home', home), ('Driftbook Apex', apex)]):
        x = pad + i * (tile_w + gap)
        y = pad + label_h
        card = Image.new('RGBA', (tile_w + 12, tile_h + 12), (255, 255, 255, 255))
        frame.paste(card, (x - 6, y - 6))
        frame.alpha_composite(fit(im), (x, y))
        bbox = draw.textbbox((0, 0), label, font=font)
        tx = x + (tile_w - (bbox[2] - bbox[0])) // 2
        draw.text((tx, pad + 8), label, fill=(43, 47, 56, 255), font=font)
    return frame.convert('RGB')

def write_gif(page):
    _, _, font = fonts()
    n = GIF_FRAMES
    # tile width so the composed frame is ~720px
    pad, gap = 24, 20
    tile_w = (GIF_WIDTH - pad * 2 - gap) // 2
    tmp = Path(tempfile.mkdtemp(prefix='tilegif-'))
    try:
        for i in range(n):
            t = ART_T * i / n
            home = render_one(page, 'c18', 'crop', t, GIF_SPD, auto=True)
            apex = render_one(page, 'c19', 'crop', t, GIF_SPD, auto=True)
            frame = compose_gif_frame(home, apex, tile_w, font)
            frame.save(tmp / f'f{i:03d}.png')
            if i == 0 or i == n // 2:
                # stash a check frame
                frame.save(OUT / f'_gif-frame-{i:03d}.png')
        pal = tmp / 'palette.png'
        gif = OUT / 'preview-new-tiles.gif'
        # scale should already be ~720; force exact width
        vf_pal = f'fps={GIF_FPS},scale={GIF_WIDTH}:-1:flags=lanczos,palettegen=max_colors=180:stats_mode=diff'
        subprocess.check_call([
            'ffmpeg', '-y', '-loglevel', 'error',
            '-framerate', str(GIF_FPS), '-i', str(tmp / 'f%03d.png'),
            '-vf', vf_pal, str(pal),
        ])
        vf_use = f'fps={GIF_FPS},scale={GIF_WIDTH}:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=sierra2_4a:bayer_scale=3'
        subprocess.check_call([
            'ffmpeg', '-y', '-loglevel', 'error',
            '-framerate', str(GIF_FPS), '-i', str(tmp / 'f%03d.png'),
            '-i', str(pal),
            '-lavfi', vf_use,
            '-loop', '0', str(gif),
        ])
        size = gif.stat().st_size
        print('wrote', gif, f'{size/1024/1024:.2f} MB', 'frames', n, 'fps', GIF_FPS)
        return gif, size
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

def main(gif_only=False):
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-gpu'])
        page = browser.new_page(viewport={'width': 400, 'height': 500})
        page.goto(HTML, wait_until='networkidle')
        page.wait_for_function('() => window.IsoArt && window.IsoArt.byId.c18 && window.renderTile')
        if not gif_only:
            tiles = {}
            for tid, name in [('c2', 'breeze-s1-ref'), ('c18', 'driftbook-home'), ('c19', 'driftbook-apex')]:
                for mode in ('crop', 'full'):
                    im = render_one(page, tid, mode, STILL_T, SPD)
                    tiles[f'{name}-{mode}'] = im
                    if tid != 'c2' and mode == 'crop':
                        dest = OUT / f'{name}.png'
                        im.save(dest, 'PNG')
                        print('wrote', dest, im.size, im.mode)
                    if tid != 'c2' and mode == 'full':
                        dest = OUT / f'{name}-full.png'
                        im.save(dest, 'PNG')
                        print('wrote', dest, im.size, im.mode)
            compose_preview(tiles)
        write_gif(page)
        browser.close()

    for name in ('driftbook-home.png', 'driftbook-apex.png'):
        im = Image.open(OUT / name)
        a = im.getchannel('A')
        hist = a.histogram()
        print(name, im.size, 'transparent', hist[0], 'opaque', hist[255], 'partial', sum(hist[1:255]))

if __name__ == '__main__':
    import sys
    main(gif_only='--gif-only' in sys.argv)
