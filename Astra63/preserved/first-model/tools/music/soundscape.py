"""Field sounds synthesized from noise, air bubbles and contour-driven whistles."""

from math import tau

import numpy as np

from score import N, RATE, SECONDS, put, smooth, space


def level(field, amplitude=1):
    return field * (amplitude / np.sqrt(np.mean(field**2, dtype=np.float64)))


def shaped(rng, profile):
    """Stereo noise through a custom dB response. The Fourier basis is periodic."""
    hz, db = zip(*profile)
    curve = np.power(10., .05*np.interp(np.fft.rfftfreq(N, 1/RATE), hz, db)).astype("f")
    field = np.empty((N, 2), dtype="f")
    for ch in range(2):
        z = rng.standard_normal(N, dtype="f")
        field[:, ch] = np.fft.irfft(np.fft.rfft(z)*curve)
    return level(field)


def movement(rng, frequency, depth, channels=2):
    """Smooth random variation with matching value and slope at the seam."""
    count = round(frequency*SECONDS)
    points = rng.uniform(-depth, depth, (count, channels)).astype("f")
    points = np.concatenate((points, points[:1]))
    t = np.arange(N, dtype="f")*(count/N)
    i = t.astype(np.int32)
    f = smooth((t - i).astype("f"))[:, None]
    return 1 + points[i]*(1-f) + f*points[i+1]


def bubbles(rng):
    """Short pressure pulses. The smallest bubbles are higher and die sooner."""
    field = np.zeros((N, 2), dtype="f")
    # The randomized attack and rise keep individual splashes from ringing.
    for start in rng.uniform(0, SECONDS, SECONDS*548):
        freq = np.clip(rng.lognormal(7.25, .48), 410, 4260)
        life = rng.uniform(4.8, 10.5)/freq
        t = np.arange(round(RATE * 5*life))/RATE
        u = t/life
        rise = rng.uniform(.035, .20)
        phase = tau*freq*t*(1 + rise*(1 - np.exp(-.44*u)))
        body = np.sin(phase) + .13*np.sin(1.96*phase)
        body *= smooth(u/.24) * np.exp(-u) * smooth(5-u)
        body *= min(3.8, rng.lognormal(-.2, .72))
        put(field, start, body, rng.uniform(-1, 1), True)
    field *= movement(rng, 5.1, .61) * movement(rng, 2, .39)
    return level(field)


def foliage(rng):
    """Two scales of breezy swells, plus short dry rustles of individual leaves."""
    leaves = shaped(rng, [(0, -90), (230, -33), (630, -8), (1100, -5), (1700, 0),
                          (3400, -9), (4900, -7), (8000, -16), (13000, -41), (19000, -80)])
    grain = np.zeros_like(leaves)
    for stamp in rng.uniform(0, SECONDS, SECONDS*170):
        n = int(RATE*rng.uniform(.007, .065))
        t = np.linspace(0, 1, n, dtype="f")
        env = smooth(t/.17) * smooth((1-t)/.86)**2
        put(grain, stamp, env*min(3.9, rng.lognormal(.1, .82)), rng.uniform(-1, 1), True)
    leaves *= (.55 + .45*level(grain)) * movement(rng, 7.1, .54)
    leaves *= movement(rng, 1.7, .61) * movement(rng, .46, .59, 1)
    return level(leaves)


def birds():
    """A few spatially separated phrases, with a distant reply across the creek."""
    rng = np.random.default_rng(3159)
    choir = np.zeros((N, 2), dtype="f")

    def call(start, length, pan, volume, contour, flutter=0):
        n = round(length*RATE)
        t = np.arange(n) / RATE
        u = t/length
        marks = np.linspace(0, 1, len(contour))
        hz = np.interp(u, marks, contour)
        hz *= 1 + flutter*np.sin(tau*t*(23+7*u)) + .002*np.sin(tau*81*t)
        phase = tau * np.cumsum(hz)/RATE
        whistle = np.sin(phase) + .086*np.sin(2*phase) + .024*np.sin(3*phase)
        voice = whistle * smooth(u/.18) * smooth((1-u)/.42)
        voice *= .94 + .06*np.sin(tau*43*t) + .018*rng.normal(size=n)
        put(choir, start, volume*voice, pan, True)

    def robin(stamp, pan, amp, ratio):
        for delay, length, strength, freqs, trill in [
            (0, .153, .73, [2460, 2690, 2420, 2340, 3180], 0),
            (.192, .097, .55, [3060, 2870, 2250, 2090], .018),
            (.418, .224, 1., [2010, 2240, 2410, 2460, 2500, 2790, 2610], .006),
            (.727, .134, .75, [3170, 3200, 3060, 2580, 2190], .051),
        ]:
            call(stamp + delay/ratio, length/ratio, pan, strength*amp,
                 np.array(freqs)*ratio, trill)

    robin(1.61, -.57, .028, 1.04)
    call(3.33, .19, .61, .013, [2680, 3160, 3270, 2670, 2550], .023)
    call(14.20, .21, .39, .019, [2080, 2430, 2510, 2290, 2250], .009)
    call(14.47, .13, .39, .014, [2420, 2620, 2730, 2180], .038)
    robin(19.72, .52, .035, .89)
    call(21.22, .135, .43, .022, [2330, 2680, 3010, 2970])
    call(21.42, .095, .43, .016, [3160, 2620, 2340], .038)
    call(27.97, .175, -.72, .021, [2170, 2490, 2580, 2310, 2940], .007)
    call(28.19, .093, -.72, .015, [2910, 2770, 2430], .015)
    call(28.33, .112, -.72, .014, [3250, 2870, 2570, 2380], .019)
    call(39.29, .204, .38, .017, [2460, 2700, 2760, 2600, 2400], .013)
    call(39.57, .145, .38, .014, [3030, 2820, 2640, 2200], .035)
    return space(choir, .15, True, 8794, 1.27)


def ambience():
    """Mix the same world twice. Only the film follows the camera moves."""
    rng = np.random.default_rng(17149)
    film = np.zeros((N, 2), dtype="f")
    game = np.zeros_like(film)

    def add(sound, game_gain, curve, pan=0.):
        # Gain units are thousandths of full scale, per-channel RMS.
        game[:] += sound * (.001 * game_gain)
        for (t0, a), (t1, b) in zip(curve, curve[1:]):
            lo, hi = round(t0 * RATE), round(t1 * RATE)
            x = smooth(np.arange(hi-lo, dtype="f")/(hi-lo))
            volume = (.001*(a + x*(b-a)))[:, None]
            film[lo:hi] += sound[lo:hi] * volume * np.array([1-pan, 1+pan], dtype="f")

    air = shaped(rng, [(0, -90), (38, -29), (85, -6), (146, 0), (238, -4), (436, -10),
                       (830, -17), (1550, -28), (2700, -40), (5400, -73)])
    air *= movement(rng, .52, .47, 1) * movement(rng, 2.3, .23)
    add(air, 3.7, [(0, 4), (2.2, 7), (5, 3.7), (14, 3), (18, 4.6), (21.6, 7.6),
                   (25, 3.8), (32, 2.8), (38, 4.4), (41, 6.3), (45, 3)])
    add(foliage(rng), 1.9, [(0, 3), (.9, 6), (2.8, 4.3), (5.4, .7), (11, .8),
                            (16.8, 2), (18.6, 3.3), (21.3, 7), (23, 5.4), (25, 2),
                            (29, 1.8), (35, .9), (39, 2.3), (42.3, 3.6), (45, 1.8)], -.12)
    wash = shaped(rng, [(0, -90), (56, -33), (138, -6), (230, 0), (360, -4), (730, -9),
                        (1220, -10), (2200, -15), (3600, -18), (6900, -27),
                        (10000, -36), (16000, -70)])
    wash *= movement(rng, 1.39, .17, 1) * movement(rng, 6.7, .18)
    add(wash, 4.0, [(0, 2.4), (3.7, 4), (5.4, 15.6), (8.9, 16.8), (10.4, 14),
                    (11.7, 6), (16, 5), (18.5, 6.3), (22, 3.8), (25.5, 1.6),
                    (30.8, 1.2), (37.4, 1.6), (40.4, 3), (45, 2.3)], .10)
    sparkle = shaped(rng, [(0, -65), (360, -33), (1000, -14), (1600, -4), (2600, 0),
                           (3400, -5), (4400, -8), (8800, -15), (15000, -41), (20000, -74)])
    sparkle *= movement(rng, 4.6, .38) * movement(rng, 15, .29)
    add(sparkle, 1.1, [(0, .5), (4.1, .8), (5.4, 6.3), (8.5, 6.7), (11.6, 2.3),
                       (15.8, 1.9), (19, 2.6), (24.3, .49), (35, .32), (42, .74), (45, .5)])
    add(bubbles(rng), 2.6, [(0, .31), (4, 1.4), (5.4, 6.8), (9, 8.1), (11.8, 5.6),
                            (15, 4.2), (18.6, 6.6), (22.3, 2.1), (24.7, .46), (31, .37),
                            (34.4, 1.8), (37.2, 1.2), (39, .67), (45, .22)], -.22)
    flock = birds()
    film += flock * .84
    game += flock * .40
    return film, game
