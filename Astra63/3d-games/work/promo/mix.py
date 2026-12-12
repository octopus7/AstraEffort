"""Mix the actual game voices and score on the same 30 Hz edit grid as render.mjs."""
import json
import os
from pathlib import Path
import subprocess as sp
import numpy as np

os.chdir(Path(__file__).resolve().parent)
cache = Path('.cache')
games = json.loads(Path('cuts.json').read_text(encoding='utf-8'))[:5]
sr, fps = 48000, 30
per_frame = sr // fps
score = np.load(cache / 'score.npy')
assert score.shape == (57 * sr, 2)
fx = np.zeros_like(score)
rng = np.random.default_rng(2063)

def sound(game, stem='sfx'):
    path = Path('..') / game / '.cache' / 'promo' / (stem + '.wav')
    data = sp.check_output(['ffmpeg','-v','error','-i',path,'-ar',str(sr),'-ac','2','-f','f32le','-'])
    return np.frombuffer(data, '<f4').reshape(-1,2)

def put(at, signal, gain, pan=0., fade=(.012,.045), room=0.):
    start = round(sr * at)
    a,b = [max(1, round(sr*x)) for x in fade]
    audio = np.array(signal, dtype=np.float32, copy=True)
    if audio.ndim == 1:
        audio = np.column_stack([audio, audio])
    audio[:a] *= np.sin(np.linspace(0,np.pi/2,a))[:,None]**2
    audio[-b:] *= np.cos(np.linspace(0,np.pi/2,b))[:,None]**2
    audio *= gain * np.sqrt(np.stack([1-pan,1+pan], axis=-1))
    fx[start:start+len(audio)] += audio
    if room:
        for ms,side,amp in [(55,0,.29),(83,1,.25),(142,1,.17),(177,0,.14),(219,1,.075),(255,0,.056)]:
            o = start + ms * 48
            fx[o:o+len(audio),side] += audio[:,1-side] * (room*amp)

def timed(length):
    return np.arange(round(length*sr)) / sr

# Split the mono game recordings at their original, untrimmed shot boundaries.
# Keep the surrounding city in stereo. Let airborne chimes decay across cuts.
for i, game in enumerate(games[:4]):
    offset = 2 + 10*i
    if i == 0:
        offsets = [cut['offset'] for cut in json.loads(Path('../01/.cache/promo/sfx.json').read_text())]
    if i == 1:
        offsets = [cut['offset'] for cut in json.loads(Path('../02/.cache/promo/sfx.json').read_text())['cuts']]
    if i < 2:
        reel = sound(game['id'])
    for j,(shot,first,count) in enumerate(game['shots']):
        start = first*per_frame
        if i < 2:
            audio = reel
            start += round(offsets[shot-1]*sr)
        else:
            audio = sound(game['id'],'shot'+str(shot))
        length = count*per_frame
        tail = round(sr*.29) if i == 2 else 0
        segment = audio[start:start+length+tail].copy()
        assert len(segment) >= length
        pan = [[-.09,.04,-.04],[.12,-.06,.035],[-.07,.08,-.05],[0,0,0]][i][j]
        gain = [[.77,.93,.70],[8.2,8.4,8.6],[2.85,3.15,3.45],[2.18,1.94,1.07]][i][j]
        if i == 1: # Soften brief transients without flattening the whole score.
            segment = np.tanh(segment*gain*2.65)/2.65
            gain = 1.
        put(offset,segment,gain,pan,(.016,[.075,.042,.265,.10][i]),[.16,.50,.50,0][i])
        offset += count/fps
    assert offset == 12+10*i

# Prairie Freight supplies a library of isolated sounds instead of a timed reel.
rail = sound('05')
whistle, chuff, bell = rail[:3*sr], rail[3*sr:9*sr], rail[9*sr:]
put(41.91,chuff[:round(sr*4.92)],2.45,-.06,(.16,.36),.23)
put(46.43,chuff[round(sr*.42):],2.1,.055,(.32,.34),.36)
put(42.18,bell,3.20,-.28,room=.61)
put(46.73,bell,2.55,.27,room=.55)
# The whistle sample begins at 100 ms. Anchor it to the first rendered puff.
offset = 42.
for (shot,first,count),puff,gain,pan in zip(games[4]['shots'],[56,68,35],[1.61,.87,1.86],[.18,.27,-.16]):
    put(offset + (puff-first)/fps - .10,whistle,gain,pan,room=1.10)
    offset += count/fps
assert offset == 52.

# The accent follows the pixel sweep across the screen, with a soft low downbeat.
def noise(t, low, high):
    hz = np.fft.rfftfreq(len(t),1/sr)
    spectrum = np.fft.rfft(rng.normal(size=len(t)))
    buf = np.fft.irfft(spectrum*(1-np.exp(-(hz/low)**2))*np.exp(-(hz/high)**2),n=len(t))
    return buf/np.std(buf)

def sweep(at, strength):
    t = timed(.69)
    x = t-.33
    wave = noise(t,105,745)*np.exp(-(x/.175)**2)
    wave += noise(t,950,4500)*np.exp(-((x+.055)/.116)**2)*.38
    wave += np.sin(2*np.pi*(460*t-265*t*t))*.42*np.exp(-(x/.12)**2)
    put(at-.33,wave,.079*strength,.72*np.tanh(x*6.1),(.06,.09),.55)
    t = timed(.63)
    hit = np.sin(2*np.pi*(47*t+4.7*(1-np.exp(-24*t))))*np.exp(-t*7.4)
    put(at,hit,.241*strength,fade=(.002,.04))

for at,weight in zip([2,12,22,32,42,52],[1.,1.11,.92,.74,.92,1.14]):
    sweep(at,weight)
for at,weight in [(7.12,.55),(10.04,.50),(18,.32),(28.5,.24),(38.5,.28),(48.5,.37)]:
    t = timed(.69)
    air = noise(t,200,2300)*np.exp(-((t-.305)/.143)**2)
    put(at-.305,air,.077*weight,np.linspace(.7,-.65,len(t)),room=.32)
# One glockenspiel scale sweeps across the six card highlights.
for j, midi in enumerate([74,78,81,86,90,93]):
    t = timed(.67)
    phase = 2*np.pi*440*2**((midi-69)/12)*t
    ring = np.sin(phase)*np.exp(-t*9) + .20*np.sin(2.012*phase)*np.exp(-t*18)
    put(52.62+.143*j,ring,.050,-.65+.26*j,(.004,.07),.88)

# Gently make room for scene audio. Keep a full instrumental outro.
seconds = np.arange(len(fx))/sr
fader = np.interp(seconds,[0,1.8,2.15,11.9,12.2,21.7,22.2,31.9,32.4,41.8,42.3,51.7,52,52.39,52.8,57],
                   [1,1,.91,.91,.98,.98,.93,.93,.76,.76,.92,.92,.76,.81,1,1])
mix = score*fader[:,None] + fx
assert np.isfinite(mix).all()
def save(name,data):
    sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-',
            '-c:a','pcm_f32le',cache/name], input=(data*.5).astype('<f4').tobytes(),check=True)
save('pre.wav',mix)
save('game-fx.wav',fx)
goal = 'loudnorm=I=-14.5:TP=-1.6:LRA=9:print_format=json'
ff = ['ffmpeg','-nostats','-hide_banner','-y','-i',cache/'pre.wav','-af']
def normalize(args):
    result = sp.run(ff+args,capture_output=True,check=True).stderr.decode(errors='replace')
    return json.loads(result[result.rindex('{'):result.rindex('}')+1])
levels = normalize([goal,'-f','null','-'])
params = dict(measured_I=levels['input_i'],measured_TP=levels['input_tp'],measured_LRA=levels['input_lra'],
              measured_thresh=levels['input_thresh'],offset=levels['target_offset'],linear='true')
final = normalize([goal+''.join(':'+k+'='+v for k,v in params.items()),'-ar',str(sr),'-c:a','pcm_s24le',cache/'master.wav'])
(cache/'loudness.json').write_text(json.dumps(final,indent=2)+'\n', encoding='utf8')
print(final)
