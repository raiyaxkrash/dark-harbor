from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
issues=[]
with sync_playwright() as pw:
 for gpu in (True,False):
    browser=pw.chromium.launch(channel='chrome',headless=True,args=[] if gpu else ['--disable-webgl'])
    p=browser.new_page(viewport=dict(width=1440,height=900),reduced_motion='reduce')
    p.on('pageerror',lambda e:issues.append(str(e)))
    p.on('requestfailed',lambda r:issues.append(r.url[:100]))
    p.set_default_timeout(6000)
    p.goto((base/'Тёмная гавань.html').as_uri())
    def hit(a):
        p.locator('[data-do="'+a+'"]:visible').last.click()
    assert p.evaluate("cases.length===9&&city.length===108&&cases.every((c,n)=>new Set([...c.places.map(p=>p[0]),...errands[n][2].map(x=>x[0]),...trails[n][2].map(t=>city[t[0]].name)]).size===15)")
    hit('open:0');hit('start')
    if gpu:
        assert p.locator('.relief').count()==1
        before=p.locator('.marker').first.bounding_box()
        hit('right');hit('pitch');hit('zoomin')
        after=p.locator('.marker').first.bounding_box()
        assert before!=after
        hit('points')
        assert p.locator('.smallpin').count()==100
        hit('center');hit('points')
        hit('plane')
        assert p.locator('.relief').count()==0
        hit('plane')
        assert p.locator('.relief').count()==1
        p.mouse.move(800,520);p.mouse.down(button='right');p.mouse.move(885,550,steps=4);p.mouse.up(button='right')
        assert p.evaluate('orbit!==17')
        hit('center')
    else:
        assert p.locator('.relief').count()==0
    hit('place:0');hit('doc:ticket')
    assert p.locator('.snapshot').count()==1
    assert p.evaluate("getComputedStyle(document.querySelector('.snapshot span')).backgroundImage.includes('data:image')")
    p.keyboard.press('Escape')
    p.reload();assert p.evaluate("loadCase(0).read.includes('ticket')")
    print('3D' if gpu else 'Flat fallback','passed, no external resources required')
    browser.close()
assert not issues,issues

