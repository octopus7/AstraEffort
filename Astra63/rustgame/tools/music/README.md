# Where the Rill Bends

Original composition, performance programming, sound design and mix by Codex
for this village. The score is in G major, in 6/8 at 72 quarter notes per
minute. Each of its 18 measures lasts 2.5 seconds. The opening B–A–D figure
returns with an extra upward step as the houses come into view.

The earlier 6.2 score *Creekside Evening* informed the pace and the soft keyboard
color. All notes, room responses, bird phrases, foliage and water sounds are
synthesized here. Rendering uses no samples, soundfonts, recordings or music
from another project.

## Playback

Both WAVs contain 2,160,000 stereo frames of 48 kHz signed 16-bit PCM.

- `assets/audio/film.wav` starts with the first picture. The music resolves
  to G at 42.5 seconds and the complete mix fades to silence from 43 to 45.
- `assets/audio/village.wav` plays quietly on repeat. The last measure stays
  on the dominant and leads back into the opening. Release tails and room
  reflections wrap around the loop. Wind and water keep a steady perceived
  distance, with the birds farther away. Loop the full file without a gap.

## Film cues

| Seconds | Picture | Sound |
| --- | --- | --- |
| 0–5 | Village reveal | A rolled low fifth, three-note theme, moving leaves and a bird calling from the left. |
| 5–11 | Stepped falls | The keyboard steps back while the wide rushing sound and bright spray come forward. |
| 11–18 | Water and bridge | The wash recedes, individual bubbles emerge and a soft reed joins underneath. |
| 18–24 | Roots to canopy | A rising line follows the tilt. Close water gives way to rustling leaves and a bird on the right. |
| 24–31 | Three houses | The opening figure returns above a warmer bass inversion, with a small answer high above the keys. |
| 31–38 | Well orbit | The melody rises again, a quiet trickle comes into focus and the harmony turns briefly to C minor. |
| 38–45 | Final lift | A last distant call, a suspended dominant and a low G with a soft upper chime. |

## Rebuilding and checking

Run these commands from the Rust project root using Python and NumPy.
The delivered masters were built with Python 3.13.13 and NumPy 2.3.4.

```sh
python -B tools/music/render.py
python -B tools/music/render.py --check
```

The first command writes both WAVs under `assets/audio`. For an audition
elsewhere, append `--out target/audio-work`. The second command checks the
existing files for exact duration and format, headroom, DC offset, silent
sections, the film fade endpoints and the loop boundary. The script uses fixed
random seeds. Two local renders produced identical bytes for each master.

The note lists and resonator parameters live in `score.py`. The separately
adjustable ambience layers and their camera gain curves live in
`soundscape.py`. Mastering in `render.py` applies gain rides, a film fade
and triangular dither before quantization.

| Master | Integrated loudness | True peak | Loudness range |
| --- | ---: | ---: | ---: |
| Film | −17.6 LUFS | −5.7 dBTP | 2.4 LU |
| Village | −22.7 LUFS | −11.7 dBTP | 2.2 LU |

FFmpeg's EBU R128 meter measured the table above. The loop boundary
changes by 19 PCM units on the left and 36 on the right. Nearby sample steps
at the 99.9th percentile measure 425 and 470 units respectively. An audition
across two consecutive plays confirmed a continuous musical transition.
