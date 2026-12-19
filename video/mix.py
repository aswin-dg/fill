"""Run after film.py. Mix stereo at 48 kHz, using the picture edit's VO windows."""
from film import assets, voices, out, np, sp, Path

rate = 48000
def decode(path):
    raw = sp.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-f','f32le','-ar',str(rate),'-ac','2','-'])
    return np.frombuffer(raw,dtype='<f4').reshape(-1,2)

def level(sound,db):
    return sound * (10**(db/20) / max(.0001,np.max(abs(sound))))

music = decode(assets/'bgm/bed.mp3')
mix = np.zeros((68*rate,2),np.float32)
# Reprise the last eight bars across the end of the bed.
mix[:len(music)] = music
start = 59*rate
fade = np.linspace(0,np.pi/2,3*rate)[:,None]
mix[start:start+len(fade)] *= np.cos(fade)
mix[start+len(fade):] = 0
tail = music[12*rate:21*rate].copy()
tail[:len(fade)] *= np.sin(fade)
mix[start:] += tail
t = np.arange(len(mix))/rate
gain = np.ones_like(t)
for a,b,_ in voices:
    gain = np.minimum(gain,np.interp(t,[a-.4,a-.08,b,b+.38],[1,.5,.5,1]))
gain *= np.interp(t,[0,1.1,52,55,61,63,67.4,68],[0,.84,.84,1,1,.84,.84,0])
mix = level(mix,-8)*gain[:,None]
def place(sound,at,peak):
    i = round(at*rate)
    mix[i:i+len(sound)] += level(sound,peak)

for k,at,offset,length in [(1,0,0,2.8),(2,2.8,1.2,3.2),(8,53,.8,4.5),(11,57.5,1.7,6)]:
    ambience = decode(next(Path('flow/clips').glob(f'C{k}-*')))[round(offset*rate):round((offset+length)*rate)].copy()
    ramp = np.linspace(0,1,9600)[:,None]
    ambience[:9600] *= ramp
    ambience[-9600:] *= ramp[::-1]
    place(ambience,at,-24 if k!=11 else -19)
for name,peak,times in [
 ('typing',-21,[3.4,23]),
 ('click-soft',-15,[6.7,8,9.72,10.4,12.22,12.9,14.6,15.4,17.9,20,22.3,25,27.2,31.2,33,34.2,36,37,38.8,41,43.5,49.1,51,52.2]),
 ('pop',-23,[8.35,10.75,13.2,26.12,27.45,27.65,34.32,38.94,45.26,63.5]),
 ('whoosh-short',-26,[5.75,14.42,19.1,30.1,35.1,37.9,42.3,46.5])]:
    sound = decode(assets/'sfx'/(name+'.mp3'))
    for at in times: place(sound,at,peak)

picture = out/'picture.tmp.mp4'
sp.run(['ffmpeg','-loglevel','error','-y','-i',str(picture),'-f','f32le','-ar',str(rate),'-ac','2','-i','-',
        '-af','loudnorm=I=-16:TP=-2:LRA=10','-ar','48000','-c:v','copy','-c:a','aac','-b:a','256k',
        '-movflags','+faststart',str(out/'fill-demo-no-vo.mp4')],input=mix.astype('<f4').tobytes(),check=True)
