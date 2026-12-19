"""Run from video/ using Python with numpy, opencv-python, Pillow, fonttools and brotli.
Requires ffmpeg on PATH. All timings are in seconds and all UI coordinates in CSS px.
"""
import io
import json
from bisect import bisect_right
import subprocess as sp
from pathlib import Path
from functools import lru_cache
import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont

cv.setNumThreads(4)
assets = Path('assets')
out = Path('renders')
out.mkdir(exist_ok=True)
browser = out/'full'
frames, track = json.loads((browser/'take.json').read_text())
track.insert(0,[6,510,388])
@lru_cache(None)
def shoulder():
    return cv.imread(str(browser/'shoulder.png'))[:1750]
W,H = 1920,1080
ground = (237,237,239)
url = 'fill.aswinxenon-29.workers.dev'
voices = [
 (3.1,5.8,'Third application tonight. Same questions. Again.'),
 (6.4,14.15,'Choose your résumé, marksheet, PAN or Aadhaar. Fill reads the details for scholarships, onboarding and even event registrations.'),
 (15.55,20,'Fill already has your answers, and tells you where each one came from.'),
 (20.4,22.2,'Amber means check this one.'),
 (22.6,25.4,"Wrong? Just say it. I'm a fresher."),
 (27.6,33.45,'One note fixes the related answers too, as suggestions. Nothing is filled behind your back.'),
 (33.9,35.2,'Save it once.'),
 (36.4,40.7,'Next form, different company. Fill already knows.'),
 (43.5,52.2,'Fill all. It never submits. You check, and you press Submit.'),
 (64,67.4,'Fill. Forms that already know you.')]
with (out/'vo-cues.md').open('w') as f:
    f.write('# Fill • VO recording cues\n\nWarm, conversational Indian English. Times in MM:SS.mmm from first frame at 30 fps. Out points are exclusive. The backing mix already ducks by 6 dB.\n\n| Cue | In | Out | Line |\n|---|---|---|---|\n')
    for i,(start,end,line) in enumerate(voices,1):
        def tc(t): return f'{int(t//60):02d}:{t%60:06.3f}'
        cue = 'V1b' if i == 2 else f'V{max(1,i-1)}'
        f.write(f'| {cue} | {tc(start)} | {tc(end)} | {line} |\n')

def ease(x):
    x = min(1,max(0,x))
    return x*x*x*(10+x*(-15+6*x))

@lru_cache(None)
def font(size,face='InterTight-600'):
    source = TTFont(assets/'fonts'/f'{face}-latin.woff2')
    source.flavor = None
    buf = io.BytesIO()
    source.save(buf)
    return ImageFont.truetype(io.BytesIO(buf.getvalue()),size)

def bgr(im):
    return cv.cvtColor(np.asarray(im),cv.COLOR_RGB2BGR)

@lru_cache(None)
def title():
    im = Image.new('RGB',(W,H),ground)
    d = ImageDraw.Draw(im)
    mark = Image.open(assets/'fill-mark.png').convert('RGBA').resize((116,116),Image.Resampling.LANCZOS)
    im.paste(mark,(793,295),mark)
    d.text((945,352),'Fill.',font=font(126,'InterTight-700'),fill='#111111',anchor='lm')
    d.text((960,548),'Forms that already know you.',font=font(100),fill='#111111',anchor='mm')
    d.text((960,710),url,font=font(42,'Manrope-600'),fill='#505058',anchor='mm')
    return bgr(im)

@lru_cache(2)
def screen(n):
    return cv.imread(str(browser/f'{n}.jpg'))

def product(t):
    frame = screen(frames[bisect_right(frames,round(t*30))-1]).copy()
    previous,x,y = track[0]
    press = 0
    for at,tx,ty in track[1:]:
        if t < at:
            travel = min(.44, (at-previous)*.78)
            f = ease((t-at+travel)/travel)
            x += (tx-x)*f
            y += (ty-y)*f - 25*f*(1-f)
            break
        previous,x,y = at,tx,ty
        press = max(0,1-(t-at)/.15)
    shape = np.array([[0,0],[2,38],[12,30],[21,48],[29,44],[20,26],[34,26]])
    arrow = np.int32([x*1.5,y*1.5] + shape*(1-.24*press))
    cv.fillPoly(frame,[arrow],(20,20,20),cv.LINE_AA)
    cv.polylines(frame,[arrow],True,(255,255,255),2,cv.LINE_AA)
    return frame

@lru_cache(None)
def clip(k):
    return cv.VideoCapture(str(next(Path('flow/clips').glob(f'C{k}-*'))))

def scene(k,t):
    v = clip(k)
    n = round(t*24)
    if int(v.get(cv.CAP_PROP_POS_FRAMES)) == n+1:
        return scene.previous
    if int(v.get(cv.CAP_PROP_POS_FRAMES)) != n: v.set(cv.CAP_PROP_POS_FRAMES,n)
    ok,im = v.read()
    if not ok: raise RuntimeError((k,t))
    if k==2:
        # Tracked corners measured on quarter-size frames. Keep hands outside the matte.
        corners = np.array([[101,144],[204,138],[214,202],[113,215]],np.float32)
        corners += np.array([[-.55,.1],[-.7,.1],[-.8,.15],[-.4,.15]],np.float32)*t
        src = shoulder()
        dest = corners*4 - [340,480]
        mat = cv.getPerspectiveTransform(np.float32([[0,0],[2560,0],[2560,1750],[0,1750]]),np.float32(dest))
        screen = im[480:900,340:930]
        cv.warpPerspective(src,mat,(590,420),dst=screen,borderMode=cv.BORDER_TRANSPARENT)
    # Reframe away from the edge mark.
    zoom = 1.10 + (.24*ease((t-3.1)/1.3) if k==2 else 0)
    cx,cy = (800,625) if k==2 and zoom>1.2 else (932,530)
    if k==2:
        cx,cy = 932-220*ease((t-3.1)/1.3),530+110*ease((t-3.1)/1.3)
    scene.previous = cv.warpAffine(im,np.float32([[zoom,0,960-cx*zoom],[0,zoom,540-cy*zoom]]),(W,H))

    return scene.previous

def render(t):
    if t<2.8:
        frame = scene(1,t)
        if t<3.7:
            overlay = Image.fromarray(frame[650:920,85:735,::-1])
            d = ImageDraw.Draw(overlay)
            d.text((30,30),'11:40 PM',font=font(92),fill='white',stroke_width=1,stroke_fill='#655343')
            d.text((34,150),'Bengaluru',font=font(38,'Manrope-600'),fill='white')
            a = ease((t-.2)/.4)*ease((2.8-t)/.4)
            patch = frame[650:920,85:735]
            cv.addWeighted(patch,1-a,bgr(overlay),a,0,dst=patch)
        return frame
    if t<6: return scene(2,t-1.6)
    if t<53: return product(t)
    if t<57.5: return scene(8,t-52.2)
    if t<63.5: return scene(11,t-55.8)
    return title()

def encode():
    proc = sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','renders/picture.tmp.mp4'],stdin=sp.PIPE)
    for n in range(2040):
        proc.stdin.write(render(n/30).tobytes())
    proc.stdin.close()
    assert proc.wait()==0

if __name__=='__main__':
    encode()
