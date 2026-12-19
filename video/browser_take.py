"""Capture live CSS animation and state changes from the local app at 30 fps."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from datetime import datetime, timezone, timedelta
from playwright.sync_api import sync_playwright
from film import views

cache = Path('renders/browser')
cache.mkdir(exist_ok=True)
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='../app'))
Thread(target=server.serve_forever,daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as driver:
    browser = driver.chromium.launch(channel='chrome',headless=True)
    p = browser.new_page(viewport={'width':1280,'height':1300},device_scale_factor=2)
    def local_only(route):
        u = route.request.url
        if u.startswith(base):
            route.continue_()
        elif 'fonts.googleapis.com' in u:
            css = ''
            for file in Path('assets/fonts').glob('*.woff2'):
                family,weight,_ = file.stem.split('-')
                family = family.replace('InterTight','Inter Tight')
                css += f'@font-face{{font-family:"{family}";font-weight:{weight};src:url({base}{file.name})}}'
            route.fulfill(content_type='text/css',body=css)
        else:
            route.abort()
    p.route('**/*',local_only)
    p.route('**/*.woff2',lambda route:route.fulfill(path=Path('assets/fonts')/route.request.url.split('/')[-1]))
    now = datetime(2026,12,19,tzinfo=timezone.utc)
    p.clock.install(time=now)
    p.clock.pause_at(now+timedelta(seconds=10))
    def advance(ms):
        p.clock.run_for(ms)
        p.evaluate("""ms => {
          for (const a of document.getAnimations()) {
            if(a.playState !== 'paused') {a.pause(); a.currentTime=0}
            else a.currentTime += ms;
          }
        }""",ms)
    def open_form(path):
        p.goto(base+path)
        p.wait_for_selector('#exp',state='attached')
        p.evaluate('document.fonts.ready')
        advance(1)
        advance(900)
    def press(text,scope='body'):
        p.locator(scope).get_by_text(text,exact=True).first.evaluate('b=>b.click()')
    def experience():
        p.locator('#exp').evaluate('el=>el.focus()')
        advance(1)
        assert p.locator('.card').locator('..').locator('.inp').first.get_attribute('id')=='exp'
    def take(i,count,typing=False):
        x,y,w,h = views[i][2]
        print('Capturing',i,flush=True)
        advance(1)
        for j in range(count):
            if typing and j>=26 and (j-26)%4==0 and (j-26)//4<len('I’m a fresher'):
                p.keyboard.insert_text('I’m a fresher'[(j-26)//4])
            advance(round((j+1)*1000/30)-round(j*1000/30))
            p.screenshot(path=cache/f'{i}-{j:03}.png',clip=dict(x=x,y=y,width=w,height=h),timeout=5000)
        advance(650)
    open_form('Fill.dc.html')
    p.screenshot(path=cache/'shoulder.png',full_page=True)
    take(0,1)
    press('Review')
    take(1,18)
    press('Fill','.card')
    advance(900)
    experience()
    take(2,18)
    press('Change','.card')
    p.locator('.card textarea').evaluate('el=>el.focus()')
    take(3,84,True)
    print(p.locator('.card textarea').input_value(),flush=True)
    p.locator('[aria-label="Rewrite"]').evaluate('b=>b.click()')
    take(4,46)
    assert '+2 suggestions' in p.locator('.card').inner_text()
    press('Fill','.card')
    take(5,48)
    take(6,1)
    press('Save to Profile')
    take(7,2)
    open_form('Fill.dc.html?application=orbit')
    take(8,1)
    press('Review')
    advance(500)
    experience()
    assert 'Learned' in p.locator('.card').inner_text()
    take(9,18)
    p.locator('.card [aria-label="Close"]').evaluate('b=>b.click()')
    take(10,1)
    press('Fill all')
    take(11,52)
    assert 'Not submitted' in p.locator('body').inner_text()
    take(12,18)
    take(13,1)
    press('Submit application')
    browser.close()
