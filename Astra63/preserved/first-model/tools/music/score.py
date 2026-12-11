"""Where the Rill Bends — 18 bars, 6/8, quarter = 72, in G.

All oscillators, attacks and room responses are generated here. The music has
two scores for the last phrase so the film can resolve and the game can loop.
"""

from math import cos, pi, sin, tau

import numpy as np


RATE = 48000
SECONDS = 45
N = SECONDS * RATE
EIGHTH = 60 / (72 * 2)
assert abs(18 * 6 * EIGHTH - SECONDS) < 1e-8

# The pianist's left hand. Each row is one bar, one cell per eighth note.
# A dash means leave the previous pitches ringing. A comma rolls an interval.
KEYS = [
    #  0.0  Canopy
    "G2,D3  B3  D4   G3   -   D4",
    "F#2    A3  D4   F#3  A3  -",
    #  5.0  Stepped falls
    "E3,B3  -   D4   G3   B3  -",
    "C3     G3  B3   E4   D4  -",
    # 10.0  Bridge
    "B2,D3  G3  B3   D4   -   G3",
    "A2     E3  C4   G3   E4  -",
    "E3     B3  D4   G3   B3  -",
    # 17.5  Oak roots
    "D3,A3  C4  D4   F#3  A3  -",
    "C3,G3  -   B3   E4   G4  -",
    "D3     A3  D4   F#4  E4  -",
    # 25.0  Houses
    "B2,D3  G3  B3   D4   G3  -",
    "C3     G3  B3   E4   -   G3",
    # 30.0  Well
    "E3,G3  B3  D4   F#4  G4  -",
    "D3     G3  B3   D4   G3  -",
    "C3,G3  A3  D4   E4   G3  -",
    # 37.5  Lift and cadence
    "C3     G3  A3   Eb4  -   G3",
    "D3,G3  A3  D4   F#3  C4  -",
    "G2,D3  G3  B3   D4   -   -",
]

# Right hand. (eighth, pitch, length in eighths, touch). Offsets are relative to
# the start of the measure. Shorter pickups, breaths and tenutos shape the line.
TUNE = [
    [(0, "B4", 2.68, .88), (3, "A4", .97, .61), (4, "D5", 1.95, .85)],
    [(0, "A4", 3.74, .79), (4, "F#4", .89, .64), (5, "G4", .88, .61)],
    [(0, "B4", 2.80, .84), (3, "A4", .93, .74), (4, "G4", 1.93, .77)],
    [(0, "E4", 3.82, .76), (5, "D4", .83, .54)],
    [(0, "G4", 2.73, .82), (3, "B4", .91, .74), (4, "D5", 1.86, .90)],
    [(0, "C5", 2.89, .85), (3, "B4", .94, .69), (4, "A4", 1.76, .74)],
    [(0, "G4", 1.93, .81), (2, "F#4", .87, .65), (3, "G4", 2.65, .77)],
    [(0, "F#4", 4.16, .76)],
    [(0, "E4", 1.87, .71), (2, "G4", .93, .67), (3, "B4", 1.94, .77),
     (5, "D5", .89, .79)],
    [(0, "A4", 3.70, .68), (5, "A4", .72, .51)],
    [(0, "B4", 2.60, .87), (3, "A4", .90, .67), (4, "D5", .98, .85),
     (5, "E5", .93, .81)],
    [(0, "D5", 2.60, .88), (3, "B4", 1.91, .76), (5, "A4", .92, .66)],
    [(0, "G4", 1.88, .81), (2, "B4", .98, .74), (3, "D5", 1.84, .89),
     (5, "E5", .93, .83)],
    [(0, "D5", 3.67, .91), (4, "B4", 1.93, .72)],
    [(0, "C5", 2.80, .85), (3, "B4", .96, .70), (4, "A4", 1.97, .73)],
    [(0, "G4", 3.87, .75), (4, "Eb4", 1.95, .62)],
    [(0, "A4", 1.93, .77), (2, "G4", .92, .68), (3, "F#4", 2.77, .70)],
    [(0, "G4", 5.70, .82)],
]

# A muted reed part tucked beneath the keys. Notes span barlines where marked.
# (bar number, offset, pitch, length, expression)
REED = [
    (5, 0, "D4", 5.0, .13), (6, 0, "E4", 5.1, .16),
    (7, 0, "B3", 5, .19), (8, 0, "A3", 5, .14),
    (9, 0, "G3", 5, .16), (10, 0, "F#3", 4.3, .11),
    (11, 0, "D4", 5.2, .13), (12, 0, "E4", 5.5, .14),
    (13, 0, "B3", 5.4, .15), (14, 0, "G3", 5.6, .18),
    (15, 0, "E4", 5.5, .20), (16, 0, "Eb4", 3.7, .16),
    (17, 0, "D4", 2.6, .19), (17, 3, "C4", 2.6, .16),
]

# A few quiet upper-register answers leave room for the bird calls.
GLINT = [
    (2, 2, "D5", 2.8, .18), (4, 2, "B4", 1.4, .23), (4, 4, "G4", 1.5, .21),
    (7, 3, "D5", 2.0, .20), (8, 2, "A4", 2.2, .18),
    (10, 2, "F#5", 1.55, .17), (10, 4, "E5", 1.4, .14),
    (12, 3, "G5", 1.7, .15), (14, 2, "G5", 2.2, .16),
    (16, 2, "D5", 2.15, .16),
]


def pitch(key):
    note = "C D EF G A B".index(key[0]) + {"": 0, "b": -1, "#": 1}[key[1:-1]]
    return 440 * 2 ** ((note + 12 * (int(key[-1]) + 1) - 69) / 12)


def smooth(x):
    x = np.clip(x, 0., 1.)
    return x*x*(3 - 2*x)


def put(out, pos, mono, pan, wrap):
    """Equal-power pan. Spill release tails across the game loop boundary."""
    start = round(pos * RATE)
    if start < 0:
        mono, start = mono[-start:], 0
    angle = (pan + 1) * pi/4
    x = mono[:, None] * np.array([cos(angle), sin(angle)], dtype=np.float32)
    size = min(len(x), len(out) - start)
    out[start:start + size] += x[:size]
    if wrap and size < len(x):
        out[:len(x) - size] += x[size:]


def voice(freq, length, strength, family, rng):
    """Damped modes of a soft tine, with a slower speaking fundamental.

    A tiny attack pitch bend, non-integral overtones and unequal decay rates
    let the short bell sound fall away into a rounder, sustained note.
    """
    # attack, release, main decay, ratios of mode amplitudes, pitch stiffness
    attack, release, decay, partials, stiffness = {
        "bass": (.031, .40, 2.86, (.46, .15, .080, .021), .000029),
        "keys": (.011, .45, 1.29, (.34, .22, .061, .031), .000080),
        "lead": (.018, .39, 2.72, (.36, .12, .046, .019), .000108),
        "high": (.009, .72, 1.13, (.23, .12, .033, .013), .000236),
        "reed": (.37, .73, 9.00, (.12, .08, .033, .022), .000004),
    }[family]
    t = np.arange(round((length + release) * RATE), dtype=np.float32) / RATE
    f = freq * (1 + rng.uniform(-.00078, .00078))
    phase = tau*f*(t - .00011 * np.exp(-t/.037))
    if family == "reed":
        phase += .115 * np.sin(tau * rng.uniform(4.25, 4.83)*t) * smooth(t/.61)
    elif family == "lead":
        phase += .082 * np.sin(tau * (4.3 + .7*strength)*t) * smooth((t-.21)/.60)
    signal = np.sin(phase) * np.exp(-t/decay)
    for i, a in enumerate(partials, 2):
        lifetime = decay / (i**1.54)
        angle = phase * (i + stiffness * i*(i*i-1)) + rng.uniform(-.48, .48)
        signal += a * (.66 + .5*strength) * np.sin(angle) * np.exp(-t/lifetime)
    if family == "reed":
        signal += .28*np.sin(phase*.997 + 1.2) + .26*np.sin(phase*1.0038 - 1.6)
    else:
        tine = {"bass": .018, "keys": .082, "lead": .065, "high": .093}[family]
        signal += tine * np.sin(phase * 5.962) * np.exp(-t/.055)
        signal += .030*np.sin(phase * 2.007 + 1.8) * np.exp(-t/.38)
        signal += .047*np.sin(phase * 1.0027 + .4) * np.exp(-t/1.10)
        # Very low transient from felt striking the body, beneath the note.
        signal += .050 * np.sin(tau * rng.uniform(112, 138)*t) * np.exp(-t/.019)
    envelope = smooth(t/attack) * (1 - smooth((t-length)/release))
    return signal * envelope * strength


def space(stereo, wet, wrap, seed, rt=2.2):
    """Decorrelated early reflections and a diffuse, damped stereo return."""
    rng = np.random.default_rng(seed)
    frames = len(stereo)
    count = round(rt * RATE)
    size = frames if wrap else frames + 3*RATE
    t = np.arange(count) / RATE
    mono = stereo.mean(axis=1)
    src = np.fft.rfft(mono, n=size)
    for ch in range(2):
        ir = rng.normal(size=count) * smooth((t-.017)/.038) * np.exp(-t*7/rt)
        ir = np.convolve(ir, np.hanning(12), mode="same")
        ir /= np.sqrt(np.sum(ir**2))
        for delay, a in [(19, .40), (32, .32), (48, -.29), (71, .24), (91, -.20)]:
            ir[int((delay + rng.uniform(-4, 4))*RATE/1000)] += a
        stereo[:, ch] += wet * np.fft.irfft(src * np.fft.rfft(ir, n=size), n=size)[:frames]
    return stereo


def music(loop):
    rng = np.random.default_rng(1733)
    stereo = np.zeros((N, 2), dtype=np.float32)

    def play(bar, beat, key, eighths, touch, family, pan, delay=0):
        when = (6*(bar - 1) + beat)*EIGHTH + .045 + delay + rng.normal(0, .009)
        note = voice(pitch(key), eighths*EIGHTH, touch*rng.uniform(.97, 1.03), family, rng)
        put(stereo, when, note, pan, loop)

    for bar, (pattern, tune) in enumerate(zip(KEYS, TUNE), 1):
        if loop and bar == 18:
            pattern = "D3,A3  -  C4   F#3  A3  -"
            tune = [(0, "E4", 2.62, .64), (3, "F#4", .96, .54), (4, "A4", 1.58, .67)]
        for beat, cell in enumerate(pattern.split()):
            if cell == "-":
                continue
            for rank, key in enumerate(cell.split(",")):
                if not beat and not rank:
                    play(bar, 0, key, 5.34, .66, "bass", -.035)
                else:
                    strength = (.36, .41, .435, .39, .37, .32)[beat]
                    pan = -.27 + .00115 * (pitch(key) - 205)
                    play(bar, beat, key, min(5.5 - beat, 2.79), strength, "keys", pan, rank*.046)
        for beat, note, hold, touch in tune:
            play(bar, beat, note, hold, touch, "lead", .09, .026 + .01*sin(bar))
    for event in REED:
        play(*event, "reed", .35)
    for event in GLINT:
        play(*event, "high", .48, .071)
    if not loop:
        play(18, 0, "B3", 5.7, .13, "reed", .32)
        play(18, 1, "D5", 3.4, .18, "high", .43, .07)

    return space(stereo, .094, loop, 5871)
