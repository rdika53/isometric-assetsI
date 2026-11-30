# v37 starter laptop tile: 360x440, 25 fps, 100 frames (4 s loop). Renders laptop_v37.html via file:// (no server).
import asyncio, base64, io, os, subprocess, tempfile, json
from PIL import Image, ImageChops
from playwright.async_api import async_playwright
D = '/workspace/rig-samples/v37'
def img(d): return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
async def main():
    async with async_playwright() as p:
        try: b = await p.chromium.launch(channel='chrome', headless=True)
        except Exception: b = await p.chromium.launch(headless=True)
        pg = await b.new_page(viewport={'width': 600, 'height': 600}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script('window.__capture=true; window.__dpr=1;')
        await pg.goto(f'file://{D}/laptop_v37.html'); await pg.wait_for_timeout(300)
        fr = []
        for i in range(101):
            fr.append(img(await pg.evaluate(f"(()=>{{window.renderAt({i*0.04}); return document.getElementById('lap').toDataURL()}})()")))
        await b.close()
    td = tempfile.mkdtemp()
    for i, f in enumerate(fr[:100]): f.convert('RGB').save(f'{td}/f{i:03d}.png')
    out = f'{D}/laptop_starter_v37.gif'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '25', '-i', f'{td}/f%03d.png', '-filter_complex',
        '[0:v]split[a][b];[a]palettegen=max_colors=255:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
        '-loop', '0', out], check=True)
    fr[50].convert('RGB').save(f'{D}/ss_laptop_starter_v37.png')
    seam = ImageChops.difference(fr[0], fr[100]).convert('L').point(lambda v: 255 if v > 24 else 0).getbbox()
    g = Image.open(out)
    print(json.dumps({'errors': errs, 'seamless_t0_vs_t4': seam is None, 'gif_bytes': os.path.getsize(out),
        'frames': g.n_frames, 'size': g.size, 'duration_ms': g.info.get('duration')}))
asyncio.run(main())
