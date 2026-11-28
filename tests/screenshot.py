"""Screenshot einer Spielszene in einem echten (unsichtbaren) Chrome, zum Prüfen der Optik.

Anders als die jsdom-Tests zeichnet hier ein richtiger Browser, man sieht also genau, was Spieler sehen.
Benötigt Python mit Playwright (pip install playwright && playwright install chromium)
oder einen vorhandenen Chrome (--chrome /pfad/zu/chrome).

Beispiele:
  python3 tests/screenshot.py --out frachter.png --setup "spawnFreighter();fr.x=600;fr.y=200" --wait 300
  python3 tests/screenshot.py --out explosion.png --setup "const b={x:640,y:200,vx:0,vy:0,o:0,t:AMMO[2],m:AMMO[2].m,age:1,life:5,tr:[]};bullets.push(b);explode(b)" --wait 110 --clip 560,130,180,140
  python3 tests/screenshot.py --out hud.png --element .hud

--setup  JavaScript, das im Inneren des Spielskripts ausgeführt wird (alle internen Variablen und Funktionen sind sichtbar)
--wait   Millisekunden zwischen Setup und Foto; danach wird das Spiel angehalten (state='pause', ohne Pause-Menü)
--clip   Ausschnitt in Spielkoordinaten (1200 × 800): x,y,breite,höhe
--mode   duo (Standard), bot, cvc oder menu (Hauptmenü mit Demo, ohne Spielstart)
"""
import argparse, asyncio, os, re, tempfile
from playwright.async_api import async_playwright

GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'Orbit-Duell.html')


def with_peek(html: str) -> str:
    # gleiche Technik wie harness.js: Einblick-Funktion ans Ende des Spielblocks hängen
    i = html.rindex('</script>')
    j = html.rindex('}', 0, i)
    return html[:j] + "\nwindow.__peek=(e)=>eval(e);\n" + html[j:]


async def main(a):
    html = with_peek(open(GAME, encoding='utf-8').read())
    tmp = os.path.join(tempfile.gettempdir(), 'orbit-duell-shot.html')
    open(tmp, 'w', encoding='utf-8').write(html)
    async with async_playwright() as p:
        kw = {'args': ['--no-sandbox']}
        if a.chrome: kw['executable_path'] = a.chrome
        b = await p.chromium.launch(**kw)
        pg = await b.new_page(viewport={'width': 1300, 'height': 1050}, device_scale_factor=a.scale)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + tmp)
        await pg.wait_for_timeout(400)
        if a.mode != 'menu':  # 'menu' = im Hauptmenü bleiben (Demo läuft dahinter)
            await pg.click('#ovB .btn >> nth=%d' % {'bot': 0, 'duo': 1, 'cvc': 2}[a.mode])
        await pg.wait_for_timeout(500)
        if a.setup: await pg.evaluate('(s)=>__peek(s)', a.setup)
        await pg.wait_for_timeout(a.wait)
        await pg.evaluate("__peek(\"state='pause'\")")
        await pg.wait_for_timeout(60)
        if a.element:
            el = await pg.query_selector(a.element)
            await el.screenshot(path=a.out)
        elif a.clip:
            x, y, w, h = [float(v) for v in a.clip.split(',')]
            r = await pg.evaluate("(()=>{const r=document.getElementById('cv').getBoundingClientRect();return [r.left,r.top,r.width/1200]})()")
            await pg.screenshot(path=a.out, clip={'x': r[0] + x * r[2], 'y': r[1] + y * r[2], 'width': w * r[2], 'height': h * r[2]})
        else:
            el = await pg.query_selector('#cv')
            await el.screenshot(path=a.out)
        await b.close()
        print('gespeichert:', a.out, '| Fehler:', errs or 'keine')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='shot.png')
    ap.add_argument('--setup', default='')
    ap.add_argument('--wait', type=int, default=300)
    ap.add_argument('--clip', default='')
    ap.add_argument('--element', default='')
    ap.add_argument('--mode', default='duo')
    ap.add_argument('--scale', type=float, default=2)
    ap.add_argument('--chrome', default='')
    asyncio.run(main(ap.parse_args()))
