"""Run after film.py. Mix stereo at 48 kHz, using the picture edit's VO windows."""
from film import assets, voices, out, np, sp, Path

rate = 48000
def decode(path):
    raw = sp.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-f','f32le','-ar',str(rate),'-ac','2','-'])
    return np.frombuffer(raw,dtype='<f4').reshape(-1,2)

def level(sound,db):
    return sound * (10**(db/20) / max(.0001,np.max(abs(sound))))

music = decode(assets/'bgm/bed.mp3')
mix = np.zeros((72*rate,2),np.float32)
# Reprise the last eight bars across the end of the bed.
mix[:len(music)] = music
start = 59*rate
fade = np.linspace(0,np.pi/2,3*rate)[:,None]
mix[start:start+len(fade)] *= np.cos(fade)
mix[start+len(fade):] = 0
tail = music[12*rate:25*rate].copy()
tail[:len(fade)] *= np.sin(fade)
mix[start:] += tail
t = np.arange(len(mix))/rate
gain = np.ones_like(t)
for a,b,_ in voices:
    gain = np.minimum(gain,np.interp(t,[a-.4,a-.08,b,b+.38],[1,.5,.5,1]))
gain *= np.interp(t,[0,1.1,55,58,65,66,70.5,72],[0,.84,.84,1,1,.84,.84,0])
mix = level(mix,-8)*gain[:,None]
def place(sound,at,peak):
    i = round(at*rate)
    mix[i:i+len(sound)] += level(sound,peak)

for k,at,offset,length in [(1,0,0,4),(2,4,0,4.4),(8,56,.8,4.5),(11,60.5,1.7,6)]:
    ambience = decode(next(Path('flow/clips').glob(f'C{k}-*')))[round(offset*rate):round((offset+length)*rate)].copy()
    ramp = np.linspace(0,1,9600)[:,None]
    ambience[:9600] *= ramp
    ambience[-9600:] *= ramp[::-1]
    place(ambience,at,-24 if k!=11 else -19)
for name,peak,times in [
 ('typing',-21,[4.7,6.36,22.54]),
 ('click-soft',-15,[17.13,21.54,25.95,28.34,38.43,48.54,55.87]),
 ('pop',-23,[10.48,26.03,28.64,28.89,38.59,42.27,50.12,66.5]),
 ('whoosh-short',-26,[8.08,16.92,28.17,35.75,39.72,45.76,53.78])]:
    sound = decode(assets/'sfx'/(name+'.mp3'))
    for at in times: place(sound,at,peak)

picture = out/'picture.tmp.mp4'
sp.run(['ffmpeg','-loglevel','error','-y','-i',str(picture),'-f','f32le','-ar',str(rate),'-ac','2','-i','-',
        '-af','loudnorm=I=-16:TP=-2:LRA=10','-ar','48000','-c:v','copy','-c:a','aac','-b:a','256k',
        '-movflags','+faststart',str(out/'fill-demo-no-vo.mp4')],input=mix.astype('<f4').tobytes(),check=True)
