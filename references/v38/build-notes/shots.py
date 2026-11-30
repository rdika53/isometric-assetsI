# Stills + motion check for ART_V38 (harness, file://). No server, no network.
import asyncio, os, json
from playwright.async_api import async_playwright
from PIL import Image, ImageChops
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '..', 'shots'); os.makedirs(OUT, exist_ok=True)
URL = 'file://' + os.path.abspath(os.path.join(D, '..', 'laptop_v38_harness.html'))
def diff(a, b):
    d = ImageChops.difference(Image.open(a).convert('RGB'), Image.open(b).convert('RGB'))
    px = sum(1 for p in d.getdata() if max(p) > 8); return px
async def main():
    res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (w, h) in [(390, 844), (390, 900), (412, 915)]:
            pg = await br.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
            await pg.goto(URL + '?spd=0'); await pg.wait_for_timeout(200)
            for s in (0.7, 0.0):
                f = f'{OUT}/v38_{w}x{h}_spd{str(s).replace(".","")}.png'
                await pg.evaluate(f'freeze(12.3,{s})'); await pg.screenshot(path=f); res[f] = 'ok'
            if (w, h) == (390, 844):
                fr = {}
                for s in (0.0, 0.35, 0.7, 1.0):
                    a = f'{OUT}/_m_{s}_a.png'; b = f'{OUT}/_m_{s}_b.png'
                    await pg.evaluate(f'freeze(10.0,{s})'); await pg.screenshot(path=a)
                    await pg.evaluate(f'freeze(10.25,{s})'); await pg.screenshot(path=b)
                    fr[s] = diff(a, b)
                # double-multiply check: (t, spd) frames depend only on t*spd for motion parts:
                # t=20,spd=.35 should equal t=10,spd=.7 for phase terms (levels differ), so compare t=10/spd .7 vs t=10/spd .7 recomputed
                await pg.evaluate('freeze(10.0,0.7)'); await pg.screenshot(path=f'{OUT}/_r1.png')
                await pg.evaluate('freeze(10.0,0.7)'); await pg.screenshot(path=f'{OUT}/_r2.png')
                res['framediff_0.25s_px'] = fr; res['repeat_same_t_px'] = diff(f'{OUT}/_r1.png', f'{OUT}/_r2.png')
            await pg.close()
        # live RAF run: t=now/1000 path, two shots 300ms apart at spd .7 and 0
        for s in (0.7, 0):
            pg = await br.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
            await pg.goto(URL + f'?spd={s}'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{OUT}/_live_a.png'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/_live_b.png')
            res[f'live_raf_diff_spd{s}'] = diff(f'{OUT}/_live_a.png', f'{OUT}/_live_b.png'); await pg.close()
        await br.close()
    for f in os.listdir(OUT):
        if f.startswith('_'): os.remove(os.path.join(OUT, f))
    print(json.dumps(res, indent=1))
asyncio.run(main())
