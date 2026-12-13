from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 p=b.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
 p.on("pageerror",lambda e: print(e))
 p.goto((root/"index.html").as_uri())
 p.evaluate("selectCase(0);enter()")
 for n,(a,t,z) in enumerate([(16,40,1.04),(-15,39,1.02),(-22,36,1.6)]):
    p.evaluate("orbit=%s;tilt=%s;zoom=%s;resizeBoard()"%(a,t,z))
    p.wait_for_timeout(350)
    p.locator('.viewport').screenshot(path=str(root/'tests'/('angle'+str(n)+'.jpg')),quality=95)
 b.close()