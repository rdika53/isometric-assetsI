from playwright.sync_api import sync_playwright
import pathlib
url=(pathlib.Path(__file__).resolve().parent/'embed_harness.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True); pg=b.new_page(); pg.goto(url)
    r=pg.evaluate('''()=>{const A=ART_V37;const f=(t,s)=>{const c=document.createElement('canvas');c.width=360;c.height=323;const g=c.getContext('2d');A.draw(g,'laptop_starter',t,s,360,1);return c.toDataURL()};
      return {idle_static: f(0.3,0)===f(2.9,0), run_moves: f(0.3,0.7)!==f(2.9,0.7), bad_id_noop: (A.draw(document.createElement('canvas').getContext('2d'),'nope',0,0.7,360,1), true)}}''')
    print(r); b.close()
