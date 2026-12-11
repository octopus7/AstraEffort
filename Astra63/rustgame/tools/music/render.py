"""Render and validate the two 45-second PCM masters. Run with Python + NumPy."""

import argparse
from pathlib import Path
import wave

import numpy as np

from score import N, RATE, SECONDS, music, smooth
from soundscape import ambience, level


OUTPUT = Path(__file__).resolve().parents[2] / "assets" / "audio"


def db(value):
    return 20 * np.log10(max(value, 1e-12))


def verify(path):
    with wave.open(str(path), "rb") as w:
        assert (w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()) == (
            2, 2, RATE, N)
        x = np.frombuffer(w.readframes(N), dtype="<i2").reshape(N, 2)/32768.
    peak = abs(x).max()
    power = np.mean(x**2)**.5
    assert peak < .88 and abs(x.mean(axis=0)).max() < .0001
    assert np.min(np.mean(x.reshape(SECONDS, -1)**2, axis=1)) > .000001
    print(f"{path.name}: {N} stereo frames, {db(peak):.2f} dBFS peak, "
          f"{db(power):.2f} dBFS RMS, correlation {np.corrcoef(x.T)[0,1]:.3f}.")
    if path.name == "village.wav":
        edge = abs(x[0] - x[-1])
        nearby = np.concatenate([x[-RATE//5:], x[:RATE//5]])
        diff = abs(np.diff(nearby, axis=0))
        normal = np.quantile(diff, .999, axis=0)
        print("Adjacent-sample step at seam / local 99.9th percentile (PCM units):",
              np.round(edge*32768, 1), "/", np.round(normal*32768, 1))
        assert np.all(edge < normal)
    else:
        assert np.all(x[0] == 0) and np.all(x[-1] == 0)


def master(path, scene, loop):
    keys = level(music(loop), .103)
    if loop:
        mix = .55*(keys + scene)
        fade = 1.
    else:
        # Ease off as the falls come forward, lift slightly for the last phrase.
        t = np.arange(N, dtype="f") / RATE
        ride = np.interp(t, [0, 3, 5.5, 10, 12, 22, 28, 38, 42, 45],
                         [1, 1, .9, .93, 1, .95, 1, 1.06, 1.02, 1])
        mix = keys * ride[:, None] + scene
        fade = (smooth(t/.165) * smooth((SECONDS - t)/2.))[:, None]
    assert np.isfinite(mix).all() and abs(mix).max() < .88
    rng = np.random.default_rng(2107)
    dither = rng.random(mix.shape, dtype="f") - rng.random(mix.shape, dtype="f")
    samples = np.rint((mix*32768 + dither)*fade).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
        w.writeframes(samples.tobytes())
    verify(path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=OUTPUT)
    parser.add_argument("--check", action="store_true", help="check existing masters only")
    args = parser.parse_args()
    film, game = args.out / "film.wav", args.out / "village.wav"
    if args.check:
        verify(film)
        verify(game)
    else:
        args.out.mkdir(parents=True, exist_ok=True)
        moves, bed = ambience()
        master(film, moves, loop=False)
        master(game, bed, loop=True)
