"""Original 120 BPM score for the 57-second edit. Render with Python and NumPy."""
import math
from pathlib import Path
import subprocess as sp
import numpy as np

out = Path(__file__).parent / '.cache'
out.mkdir(exist_ok=True)
rate, seconds = 48000, 57
N = rate * seconds
rng = np.random.default_rng(6306)
pi, sin, tau = np.pi, np.sin, 2*np.pi
beat = .5
drums, harmony, solo, space = [np.zeros((N,2), np.float32) for _ in range(4)]

def times(length):
    return np.arange(round(length * rate), dtype=np.float64)/rate

def hz(m):
    return 440 * 2**((m-69)/12)

def noise(t, lo, hi):
    # Interpolated bands avoid the harsh edge of unfiltered white noise.
    def band(f):
        n = max(3, round(len(t)*f/rate))
        return np.interp(t, np.arange(n+1)/f, rng.standard_normal(n+1))
    s = band(hi)
    if lo: s -= np.interp(t, t[::max(1,round(rate/lo))], s[::max(1,round(rate/lo))])*.63
    return s

def env(t,att,rel):
    return np.minimum(1,t/max(att,1/rate))*np.minimum(1,(t[-1]-t)/max(rel,1/rate))

def put(track, at, audio, gain, pan=0, send=0):
    pos = int(round(at*rate))
    if pos>=N:return
    audio = audio[max(0,-pos):min(N-pos,len(audio))].astype(np.float32, copy=False)
    pos=max(0,pos)
    if not len(audio):return
    sl = slice(pos,pos+len(audio))
    if audio.ndim == 1:audio=audio[:,None]
    sig = audio * np.array([gain*math.sqrt(1-pan),gain*math.sqrt(1+pan)],np.float32)
    track[sl] += sig
    if send:space[sl] += sig*send

def note(bus, at, m, dur, amp, voice='key', pan=0, send=.26, slide=0):
    if m is None:return
    f = hz(m)
    release={'pad':.39,'bell':.72,'key':.25,'lead':.12,'bass':.04,'chip':.055,'pluck':.18,'reed':.13}.get(voice,.06)
    t = times(dur+release)
    phase=tau*f*t
    if slide:phase+=tau*(hz(m+slide)-f)*.023*(1-np.exp(-t/.023))
    i=phase
    vol = np.clip(1-(t-dur)/release,0,1)**1.8
    if voice=='pad':
        i=phase+.05*sin(tau*3*t)
        y=.48*sin(i)+.21*sin(i*1.005+.3)+.19*sin(i*.996+2.5)+.12*sin(i*2.003)+.1*sin(i*3.006)
        vol*=np.minimum(t/.22,1)*(.85+.15*sin(tau*.62*t+pan))
    elif voice=='bass':
        y=sin(i)+.36*sin(2*i)+.13*sin(3*i)+.06*sin(5*i)
        y=np.tanh(1.2*y+.24*np.exp(-19*t)*sin(i*4.01))
        vol*=np.minimum(t/.004,1)*(.7+.3*np.exp(-8*t))
    elif voice=='bell':
        i+=.07*sin(t*27)
        y=.85*sin(i)+.32*sin(i*2.003)*np.exp(-3*t)+.22*sin(i*4.18)*np.exp(-13*t)+.095*sin(i*6.74)*np.exp(-20*t)
        vol*=np.minimum(t/.004,1)*np.exp(-2.3*t)
    elif voice=='key':
        y=sin(i+.53*np.exp(-t*5)*sin(i*2+.25))+.18*sin(i*2.007+.05*sin(t*6))+.06*sin(i*4.02)*np.exp(-6*t)
        vol*=np.minimum(t/.009,1)*np.exp(-1.28*t)
    elif voice=='chip':
        y=sin(i)+.33*sin(3*i)+.14*sin(5*i)+.07*sin(7*i)
        vol*=np.minimum(t/.002,1)*np.exp(-4.8*t)
    elif voice=='reed':
        i+=.28*np.minimum(t/.21,1)*sin(tau*5.1*t)
        y=.81*sin(i)+.2*sin(2*i+.55)+.24*sin(3*i+.8)+.12*sin(i*1.009)+.055*sin(i*5.003)
        vol*=np.minimum(t/.04,1)*(.8+.2*sin(tau*t*2.65))
    elif voice=='pluck':
        # Offset the harmonics slightly, like a struck metal string.
        y=0
        for k,a in enumerate((1,.65,.28,.31,.09,.17,.1,.07),1):
            y+=a*sin(i*k*(1+.000045*k*k)+k*.16)*np.exp(-k*4*t)
        y+=.06*noise(t,1300,9500)*np.exp(-105*t)
        vol*=np.minimum(1,t/.0025)
    else:
        i+=.16*np.minimum(1,t/.21)*sin(t*31)
        y=sin(i)+.32*sin(2.004*i+.12)+.28*sin(i*.994+.55)+.23*sin(i*3+.2)+.13*sin(5.005*i)*np.exp(-5*t)
        y=np.tanh(y*1.26)
        vol*=np.minimum(t/.009,1)*(.68+.32*np.exp(-5*t))
    put(bus,at,y*vol,amp,pan,send)

kick_t=times(.48)
kick=np.tanh(1.8*sin(tau*(46*kick_t+4.5*(1-np.exp(-44*kick_t))+.62*(1-np.exp(-360*kick_t)))))*np.exp(-9.8*kick_t)
kick=kick*env(kick_t,.001,.08)+noise(kick_t,3000,9600)*np.exp(-430*kick_t)*.12
t0=times(.36)
snare=env(t0,.001,.07)*(.55*sin(tau*(182*t0+1.08*(1-np.exp(-45*t0))))*np.exp(-23*t0)
    +.32*sin(tau*337*t0)*np.exp(-40*t0)+noise(t0,1900,14400)*np.exp(-17*t0)*.52)
clap=0
for offset in [0,.008,.017,.026]:
    clap+=np.roll(noise(t0,2000,10700)*np.exp(-109*t0),round(rate*offset))*.43
snare+=clap*.55
hat_t=times(.22)
hat=noise(hat_t,8500,23000)
hat=(hat-np.roll(hat,1))*.66
def cym(at,gain):
    t=times(1.7)
    for p in [-.56,.51]:
        y=noise(t,6200,21700)
        put(drums,at,(y-np.roll(y,1))*env(t,.0015,.25)*np.exp(-3*t),gain,p,.18)

chords={
 'Bm':(35,[54,59,62,66,73]),'B9':(35,[57,62,66,73,76]),'A':(33,[52,57,61,64,71]),
 'G':(31,[50,55,59,62,69]), 'G7':(31,[54,59,62,69,74]), 'Em':(40,[55,59,64,67,71]),
 'F#':(30,[54,58,61,64,70]),'D':(38,[54,57,62,66,69]),'D/F':(30,[50,57,62,66,69]),
 'D9':(38,[54,61,64,69,74]), 'As':(33,[52,57,62,64,71]),'E9':(40,[55,62,66,71,74]),
 'F#m':(30,[52,57,61,66,69]), 'Ds':(38,[54,57,62,64,71])
}
seq=['Bm','Bm','G','D','A','F#','Bm','G','Em','Bm','F#','D','A','Bm','G','As','B9','E9','D9','G7','F#m','G','A','D','Bm','As','D','G','Ds']
duck=np.ones(N,np.float32)
for bar,s in enumerate(seq):
    at=bar*2
    chapter=max(0,(bar-1)//5+1)
    root,pitches=chords[s]
    n=(bar-1)%5
    pad=(.087,.068,.064,.072,.042,.070,.078)[chapter]
    for j,m in enumerate(pitches):
        note(harmony,at+j*.007,m,1.89 if bar!=28 else .76,pad,'pad',[-.63,.48,-.3,.22,.69][j],.31)
    if not bar or bar>=28:continue
    if n==0:cym(at,.065 if chapter!=4 else .024)
    strength=(0,1.0,1.05,.76,.56,.9,.88)[chapter]
    kicks=[[0,4,8,12],[0,6,10,12],[0,6,8],[0,7,10],[0,6,8,14],[0,8]][chapter-1]
    if chapter==2 and n%2:kicks=[0,3,6,11,14]
    if n==4:kicks=[0,4,8,10]
    for k in kicks:
        hit=at+k*.125
        put(drums,hit,kick,.42*strength)
        r0=round(hit*rate)
        length=min(rate//4,N-r0)
        duck[r0:r0+length]=1-.44*strength*np.exp(-np.arange(length)/(.068*rate))
    for j in ([8] if chapter==2 else [4,12]):
        put(drums,at+.125*j+(.023 if chapter==4 else .003),snare,(.265 if chapter!=2 else .36)*strength,-.045,.21)
    if n==4 and chapter!=4:
        for j in range(3):put(drums,at+1.62+j*.09,snare,(.10+.025*j)*strength,.26,.31)
    if chapter!=6:
        for j in range(16):
            if j%2 and (chapter not in [1,2] or (j+n)%3):continue
            loud=1.0 if j%4==2 else rng.uniform(.35,.59)
            offset=.019 if chapter==4 and j%4 else 0
            decay=24 if j%4==2 and j>7 else 61
            put(drums,at+j*.125+offset,hat*np.exp(-hat_t*decay),.124*loud*strength,rng.uniform(-.46,.46))
    rhythm=[(0,.32,0),(.375,.25,12),(.75,.19,0),(1,.32,0),(1.375,.195,12),(1.625,.29,0)]
    if chapter==2:rhythm=[(0,.31,0),(.37,.18,0),(.76,.18,12),(1,.31,0),(1.51,.36,0)]
    if chapter==3:rhythm=[(0,.7,0),(.75,.165,12),(1,.44,7),(1.5,.41,0)]
    if chapter==4:rhythm=[(0,.68,0),(.88,.24,7),(1.27,.55,0)]
    if chapter==5:rhythm=[(0,.6,0),(.76,.11,12),(1,.64,7),(1.76,.15,12)]
    if chapter==6:rhythm=[(0,1.9,0)]
    for x,d,octave in rhythm:
        if n==4 and x>=1.52:continue
        note(harmony,at+x,root+octave,d,.235 if octave==0 else .123,'bass',0,0)
    if chapter in (1,2,3,5):
        order=[0,1,2,4,3,2,1,3,0,3,2,1,3,2,4,2]
        for j,k in enumerate(order):
            if n==4 and j>=13:break
            if chapter==2 and j%4==2:continue
            pitch=pitches[k]+(12 if chapter==3 else 0)
            v=['chip','lead','bell','key','pluck'][chapter-1]
            note(harmony,at+j*.125,pitch,.13 if v!='bell' else .29,[.061,.047,.036,0,.091][chapter-1],v,(-.49 if j%2 else .42),.31)
    if chapter in [4,5,6]:
        for start in ([0,.896,1.3] if chapter==4 else [.245,.75,1.25,1.755]):
            for j,p in enumerate(pitches[1:]):
                note(harmony,at+start+j*.009,p,.59 if chapter==4 else .2,.084 if chapter==4 else .04,'key' if chapter==4 else 'pluck',-.37+j*.24,.34)
# A recurring four-note hook changes register and timbre as each new world enters.
phrases=[
 [(0,71,.38),(.38,74,.18),(.62,78,.3),(1.0,81,.49),(1.62,76,.3)],
 [(0,78,.57),(.74,74,.18),(1,71,.29),(1.375,74,.15),(1.625,76,.31)],
 [(0,79,.55),(.625,78,.22),(.98,74,.42),(1.5,71,.42)],
 [(0,69,.26),(.4,74,.27),(.75,78,.23),(1,81,.54),(1.75,78,.23)],
 [(0,76,.69),(.76,73,.17),(1,69,.4),(1.5,73,.35)],
 [(0,70,.35),(.5,73,.23),(.75,76,.16),(1,78,.6)],
 [(0,59,.18),(.24,59,.12),(.8,66,.14),(1,71,.46),(1.64,69,.25)],
 [(.13,67,.26),(.5,66,.15),(.75,62,.29),(1.41,59,.44)],
 [(0,64,.19),(.25,64,.14),(.84,67,.12),(1,71,.37),(1.5,74,.39)],
 [(0,73,.25),(.33,74,.17),(.75,71,.5),(1.48,66,.38)],
 [(0,70,.28),(.5,73,.22),(.75,76,.13),(1,78,.42),(1.5,82,.32)],
 [(0,81,.51),(.63,78,.25),(1,74,.62),(1.75,76,.18)],
 [(0,76,.48),(.56,73,.28),(1,69,.6),(1.75,73,.14)],
 [(0,74,.31),(.37,78,.36),(.83,81,.18),(1.25,83,.6)],
 [(0,83,.33),(.46,81,.29),(.76,79,.39),(1.27,78,.2),(1.52,74,.41)],
 [(0,76,.5),(.68,81,.27),(1,85,.54)],
 [(.25,78,.49),(.91,76,.25),(1.26,74,.39)],
 [(.14,71,.68),(1.03,69,.26),(1.42,66,.27)],
 [(.03,69,.68),(.88,73,.27),(1.24,74,.58)],
 [(.25,78,.44),(.9,74,.32),(1.26,71,.52)],
 [(.03,73,.26),(.37,76,.34),(.75,73,.25),(1.13,69,.57)],
 [(0,67,.66),(.73,71,.22),(1,74,.46),(1.53,76,.34)],
 [(0,73,.28),(.35,71,.25),(.76,69,.64),(1.51,76,.36)],
 [(0,78,.51),(.72,74,.24),(1,69,.37),(1.52,74,.35)],
 [(0,71,.32),(.43,74,.32),(.82,78,.16),(1,81,.54),(1.78,78,.18)],
 [(0,76,.39),(.52,73,.32),(.88,69,.27),(1.24,73,.44)],
 [(0,74,.38),(.38,78,.18),(.62,81,.3),(1,86,.58),(1.64,81,.28)],
 [(0,83,.6),(.75,79,.34),(1,76,.28),(1.5,73,.26)],
 [(0,74,.66)]
]
for bar,mel in enumerate(phrases):
    chapter=max(0,(bar-1)//5+1)
    for start,m,duration in mel:
        at=2*bar+start
        voice=['chip','lead','lead','bell','key','reed','chip'][chapter]
        volume=[.16,.142,.121,.205,.154,.138,.158][chapter]
        note(solo,at,m,duration,volume,voice,-.04,.45, -.42 if chapter in [1,2,5] else 0)
        if chapter in (0,3,5,6):note(solo,at+.011,m-12,duration,.093,'pluck' if chapter==5 else 'key',.22,.38)
        if chapter in (0,1,3,4,6):note(solo,at+.375,m,duration*.7,volume*.20,voice,.65,.18)
        if chapter==6:note(solo,at+.002,m,duration+.24,.126,'bell',-.25,.35)
for at in [0,52,56]:
    put(drums,at,kick,.34)
    for j,m in enumerate([38,50,57,62,66,69,74,81] if at else [35,47,54,59,62,66]):
        note(solo,at+j*.014,m,.75 if at==56 else 1.2,.09,'key',-.35+j*.088,.29)
# Stereo early reflections and a diffuse diminishing tail.
wet=np.zeros_like(space)
for i in range(28):
    lag=round(rate*(.041+rng.uniform(0,.026)+.019*i+.00061*i*i))
    wet[lag:]+=space[:-lag,::(-1 if i%2 else 1)]*np.array([.18,.11][::(-1 if i%3 else 1)])*(1-i/29)**1.62
mix=drums+harmony*duck[:,None]+solo+wet
mix[-round(.47*rate):]*=np.linspace(1,0,round(.47*rate))[:,None]**1.3
np.save(out/'score.npy',mix.astype(np.float32))
print('Music',mix.shape,'RMS dBFS',20*np.log10(np.mean(mix*mix)**.5))
sp.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-c:a','pcm_s24le',str(out/'music.wav')],input=(mix*.58).astype('<f4').tobytes(),check=True)
