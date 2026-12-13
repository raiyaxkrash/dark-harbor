from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True)
    p=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
    p.on("pageerror",lambda e: print(e))
    p.set_default_timeout(3000)
    p.goto((root/"index.html").as_uri())
    def snap(name):
        p.wait_for_timeout(280)
        p.screenshot(path=str(root/"tests"/(name+".jpg")),quality=86,full_page=True)
    snap("home")
    p.locator('.card').first.click()
    snap("brief")
    p.locator('[data-do=start]').click()
    snap("map")
    p.locator('.marker').first.click()
    snap("place")
    p.keyboard.press('Escape')
    p.set_viewport_size(dict(width=390,height=844))
    snap("mobile-map")
    p.locator('[data-do=home]').click()
    snap("mobile")
    p.set_viewport_size(dict(width=1366,height=768))
    snap("laptop")
    browser.close()