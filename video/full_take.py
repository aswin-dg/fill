"""Record the app in Chrome. Times in seconds. Save changes plus a cursor track."""
from pathlib import Path
from datetime import datetime, timezone, timedelta
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json

cache = Path('renders/full')
cache.mkdir(exist_ok=True)
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='../app'))
Thread(target=server.serve_forever,daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
samples = [
    'Résumé\nFull name: Priya Raman\nEmail: priya@example.org\nPhone: 0000000000',
    'Class 12 Marksheet\nSchool: Garden City School\nPassing year: 2023\nBoard: CBSE\nPercentage: 92.4%',
    'PAN\nXXXXX0000X',
    'Aadhaar\nXXXX XXXX 0000\nDate of birth: 01/01/2005\nCity: Bengaluru']
with sync_playwright() as driver:
    browser = driver.chromium.launch(channel='chrome')
    p = browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.5)
    files = []
    for i,text in enumerate(samples):
        p.set_content('<h3>FICTIONAL SAMPLE</h3><p>'+text.replace('\n','</p><p>')+'</p>')
        files.append(dict(name=f'sample-{i}.pdf',mimeType='application/pdf',buffer=p.pdf()))
    def route(r):
        url = r.request.url
        if url.endswith('.woff2'):
            r.fulfill(path=Path('assets/fonts')/url.split('/')[-1])
        elif url.startswith(base):
            r.continue_()
        elif 'fonts.googleapis.com' in url:
            css = ''
            for file in Path('assets/fonts').glob('*.woff2'):
                family,weight,_ = file.stem.split('-')
                family = family.replace('InterTight','Inter Tight')
                css += f'@font-face{{font-family:"{family}";font-weight:{weight};src:url({base}{file.name})}}'
            r.fulfill(content_type='text/css',body=css)
        else:
            r.abort()
    p.route('**/*',route)
    p.on('pageerror',lambda e:print('Page error',e,flush=True))
    now = datetime(2026,12,19,tzinfo=timezone.utc)
    p.clock.install(time=now)
    p.clock.pause_at(now+timedelta(seconds=10))
    track,frames = [],[]
    def tick(ms):
        p.clock.run_for(ms)
        p.evaluate("""ms => {
          for (const a of document.getAnimations()) {
            if(a.playState !== 'paused') {a.pause(); a.currentTime=0}
            else a.currentTime += ms;
          }
        }""",ms)
    def open_page(path,sel):
        p.goto(base+path)
        p.wait_for_selector(sel,state='attached')
        p.evaluate('document.fonts.ready')
        tick(1)
        tick(800)
    def snap(t):
        frame = round(t*30)
        p.screenshot(path=cache/f'{frame}.jpg',quality=96)
        frames.append(frame)
    def record(t,duration=.45):
        print(t,flush=True)
        tick(1)
        for j in range(round(duration*30)):
            tick(33 if j%3 else 34)
            snap(t+j/30)
    def aim(t,el):
        box = el.bounding_box()
        x,y = box['x']+box['width']*.55,box['y']+box['height']*.55
        assert 0<x<1280 and 0<y<720,(t,box)
        track.append([t,x,y])
    def click(t,label,scope='body'):
        el=p.locator(scope).get_by_text(label,exact=True).first
        aim(t,el)
        el.evaluate('b=>b.click()')
    def scroll(t,y):
        start=p.evaluate('scrollY')
        for j in range(1,19):
            f=j/18
            p.evaluate('y=>scrollTo(0,y)',start+(y-start)*f*f*(3-2*f))
            tick(33)
            snap(t+j/30)
    open_page('Documents.html','#fill')
    snap(6)
    aim(6.7,p.locator('.upload'))
    p.locator('input[type=file]').set_input_files(files)
    p.wait_for_function("document.querySelectorAll('.row').length===4",polling=100)
    print(p.locator('#files').inner_text(),flush=True)
    snap(6.8)
    for t,name in [(8,'Scholarship'),(10.4,'Onboarding'),(12.9,'Event')]:
        if name!='Scholarship':
            click(t-.68,name)
            snap(t-.66)
        click(t,'Fill form')
        record(t,.74)
        values=p.locator('.fields input').evaluate_all('els=>els.map(e=>e.value)')
        print(values,flush=True)
        assert all(values)
    aim(14.6,p.locator('a'))
    open_page('Fill.dc.html','#exp')
    p.screenshot(path=cache/'shoulder.png',full_page=True)
    snap(14.65)
    click(15.4,'Review')
    record(15.4,.7)
    click(17.9,'Fill','.card')
    record(17.9,.94)
    scroll(19,365)
    def experience(t):
        el=p.locator('#exp')
        aim(t,el)
        el.evaluate('el=>el.focus()')
        record(t,.53)
        assert p.locator('.card').locator('..').locator('.inp').first.get_attribute('id')=='exp'
    experience(20)
    click(22.3,'Change','.card')
    p.locator('.card textarea').evaluate('el=>el.focus()')
    snap(22.35)
    aim(22.75,p.locator('.card textarea'))
    for j,ch in enumerate('I’m a fresher'):
        p.keyboard.insert_text(ch)
        tick(100)
        snap(23+j*.11)
    rewrite=p.locator('[aria-label="Rewrite"]')
    aim(25,rewrite)
    rewrite.evaluate('el=>el.click()')
    record(25,1.6)
    assert '+2 suggestions' in p.locator('.card').inner_text()
    click(27.2,'Fill','.card')
    record(27.2,1.8)
    aim(29.4,p.locator('#role'))
    scroll(30,610)
    aim(31.2,p.locator('#why'))
    p.locator('#why').evaluate('el=>el.focus()')
    record(31.2,.6)
    close=p.locator('.card [aria-label="Close"]')
    aim(33,close)
    close.evaluate('el=>el.click()')
    snap(33.04)
    click(34.2,'Save to Profile')
    snap(34.3)
    scroll(35,0)
    aim(36,p.get_by_text('Orbit application',exact=True))
    open_page('Fill.dc.html?application=orbit','#exp')
    snap(36.05)
    click(37,'Review')
    record(37,.5)
    scroll(37.8,365)
    experience(38.8)
    assert 'Learned' in p.locator('.card').inner_text()
    click(41,'Fill','.card')
    record(41,1)
    p.locator('.card [aria-label="Close"]').evaluate('el=>el.click()')
    snap(42.1)
    scroll(42.25,0)
    click(43.5,'Fill all')
    record(43.5,2.5)
    assert 'Not submitted' in p.locator('body').inner_text()
    scroll(46.4,620)
    aim(47.6,p.get_by_text('Review',exact=True))
    click(49.1,'Review')
    record(49.1,.6)
    p.locator('.card [aria-label="Close"]').evaluate('el=>el.click()')
    snap(50.1)
    check=p.locator('input[type=checkbox]')
    aim(51,check)
    check.evaluate('el=>el.click()')
    snap(51.03)
    click(52.2,'Submit application')
    snap(52.3)
    (cache/'take.json').write_text(json.dumps([frames,track]))
    browser.close()
