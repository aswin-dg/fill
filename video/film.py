"""Run from video/ using Python with numpy, opencv-python, Pillow, fonttools and brotli.
Requires ffmpeg on PATH. All timings are in seconds and all UI coordinates in CSS px.
"""
import io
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
browser = out/'browser'
@lru_cache(None)
def take(index):
    return sorted(browser.glob(f'{index}-*.png'))

@lru_cache(None)
def shoulder():
    return cv.imread(str(browser/'shoulder.png'))[:1750]
W,H = 1920,1080
ground = (237,237,239)
url = 'fill.aswinxenon-29.workers.dev'
voices = [
 (4.6,7.8,'Third application tonight. Same questions. Again.'),
 (11,16.6,'Fill already has your answers, and tells you where each one came from.'),
 (18,20.4,'Amber means check this one.'),
 (22,25.5,"Wrong? Just say it. I'm a fresher."),
 (29,35.6,'One note fixes the related answers too, as suggestions. Nothing is filled behind your back.'),
 (36.6,38.1,'Save it once.'),
 (40.6,44.6,'Next form, different company. Fill already knows.'),
 (48,54.8,'Fill all. It never submits. You check, and you press Submit.'),
 (67,70.4,'Fill. Forms that already know you.')]
with (out/'vo-cues.md').open('w') as f:
    f.write('# Fill • VO recording cues\n\nWarm, conversational Indian English. Times in MM:SS.mmm from first frame at 30 fps. Out points are exclusive. The backing mix already ducks by 6 dB.\n\n| Cue | In | Out | Line |\n|---|---|---|---|\n')
    for i,(start,end,line) in enumerate(voices,1):
        def tc(t): return f'{int(t//60):02d}:{t%60:06.3f}'
        f.write(f'| V{i} | {tc(start)} | {tc(end)} | {line} |\n')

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

# Each view uses an unaltered region of the live page. The last two values
# locate the click in that screenshot. Titles are outside the product window.
views = [
 (8.4,3, (283,156,718,532), 'The same form.\nAgain.',None),
 (10.5,4,(296,303,394,292),'Your answer.\nIts source.',(610,480)),
 (17.2,5,(296,583,394,292),'Amber means\ncheck.',(533,767)),
 (21.6,6,(296,583,394,292),'Say it in your\nown words.',(622,769)),
 (26,7,(296,583,394,292),'One correction.',(612,767)),
 (28.4,8,(304,592,674,375),'Three fields.\nOne filled.',None),
 (36,8,(302,578,354,263),'Remember it?',(391,757)),
 (38.5,9,(302,578,354,263),'Saved.',None),
 (40,10,(283,149,718,532),'Next up.\nOrbit.',None),
 (42.2,11,(296,583,394,292),'Fill remembers.',None),
 (46,11,(809,1108,462,192),'One click.',(1152,1222)),
 (48.6,12,(288,300,704,520),'Filled.',None),
 (50.4,12,(775,1026,502,260),'You stay\nin control.',None),
 (54,12,(294,988,370,175),'You submit.',(420,1066))]
# Compose once at full resolution, then cache for frame-accurate holds.
@lru_cache(4)
def panel(index,number=-1):
    _,num,(x,y,w,h),copy,_ = views[index]
    wide = index in (5,11)
    scale = min(1740/w,960/h) if wide else min(1120/w,840/h)
    pw,ph = round(w*scale),round(h*scale)
    left,top = (W-pw)//2 if wide else 84,(H-ph)//2
    layer = Image.new('RGB',(W,H),ground)
    mask = Image.new('L',(pw,ph))
    ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),24,fill=255)
    shadow = Image.new('L',(W,H))
    shadow.paste(mask,(left,top+24))
    layer.paste((17,17,17),(0,0,W,H),shadow.filter(ImageFilter.GaussianBlur(32)).point(lambda p:p*.09))
    crop = cv.imread(str(take(index)[number]))
    pic = cv.resize(crop,(pw,ph),interpolation=cv.INTER_LANCZOS4)
    layer.paste(Image.fromarray(pic[:,:,::-1]),(left,top),mask)
    draw = ImageDraw.Draw(layer)
    if wide: return bgr(layer),left,top,scale
    lines = copy.split('\n')
    size = min(90,int(575*90/max(font(90).getlength(l) for l in lines)))
    for j,line in enumerate(lines):
        draw.text((1282,533+(j-(len(lines)-1)/2)*size*1.08),line,fill='#111111',font=font(size),anchor='lm')
    return bgr(layer),left,top,scale

def product(t):
    i = max(0,sum(t>=v[0] for v in views)-1)
    start,num,(x,y,w,h),_,click = views[i]
    elapsed = t-start
    number = min(round(elapsed*30),len(take(i))-1)
    frame,left,top,scale = panel(i,number)
    if i in (1,2,6,8,9,10,12,13) and elapsed<.3:
        return cv.addWeighted(panel(i-1,len(take(i-1))-1)[0],1-ease(elapsed/.3),frame,ease(elapsed/.3),0)
    if i == 5 and elapsed > 2:
        # Give each Updated badge a readable close-up before returning to the form.
        focus = (1720,165) if elapsed < 4.75 else (1720,945)
        local = elapsed-2 if elapsed < 4.75 else elapsed-4.75
        z = 1+.46*ease(local/.6)*ease((2.75-local)/.6)
        return cv.warpAffine(frame,cv.getRotationMatrix2D(focus,0,z),(W,H))
    if i in (0,5,11) and elapsed < .9:
        # Settle the photographed window independently of the locked type.
        z = 1+.055*(1-ease(elapsed/.9))
        limit = 1920 if i in (5,11) else 1260
        frame = frame.copy()
        center = (limit/2,540)
        frame[:,:limit] = cv.warpAffine(frame[:,:limit],cv.getRotationMatrix2D(center,0,z),(limit,H))
    if click:
        stop = views[i+1][0] if i+1<len(views) else 56
        travel = min(2.7,stop-start-.4)
        move = ease((t-stop+travel)/(travel-.24))
        if t < stop-travel: return frame
        frame = frame.copy()
        pos = [left+(click[0]-x)*scale+240*(1-move),top+(click[1]-y)*scale+140*(1-move)]
        shape = np.array([[0,0],[2,48],[14,37],[25,60],[36,55],[25,32],[43,32]])
        arrow = np.int32(pos+shape*(1-.2*ease((t-stop+.16)/.13)))
        cv.fillPoly(frame,[arrow],(20,20,20),cv.LINE_AA)
        cv.polylines(frame,[arrow],True,(255,255,255),3,cv.LINE_AA)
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
    if t<4:
        frame = scene(1,t)
        if t<3.7:
            overlay = Image.fromarray(frame[650:920,85:735,::-1])
            d = ImageDraw.Draw(overlay)
            d.text((30,30),'11:40 PM',font=font(92),fill='white',stroke_width=1,stroke_fill='#655343')
            d.text((34,150),'Bengaluru',font=font(38,'Manrope-600'),fill='white')
            a = ease((t-.2)/.4)*ease((3.7-t)/.4)
            patch = frame[650:920,85:735]
            cv.addWeighted(patch,1-a,bgr(overlay),a,0,dst=patch)
        return frame
    if t<8.4: return scene(2,t-4)
    if t<56: return product(t)
    if t<60.5: return scene(8,t-55.2)
    if t<66.5: return scene(11,t-58.8)
    return title()

def encode():
    proc = sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','renders/picture.tmp.mp4'],stdin=sp.PIPE)
    for n in range(2160):
        proc.stdin.write(render(n/30).tobytes())
    proc.stdin.close()
    assert proc.wait()==0

if __name__=='__main__':
    encode()
