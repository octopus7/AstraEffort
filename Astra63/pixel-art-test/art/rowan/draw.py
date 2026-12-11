"""Draw Rowan's native 64 px walk cels. Run with Python 3.10+ and Pillow.

Every mark is placed on the final integer pixel grid. Motion is sampled at
integer ticks on a 24-tick loop shared by the four exported strips.
"""
from math import cos, pi, sin
from pathlib import Path

from PIL import Image, ImageDraw


OUT = Path(__file__).resolve().parents[2] / "assets"
SIZE = 64

# Ink, copper hair, skin, jade, gold, leather, cloth and ivory.
PALETTE = {
    "#": "20162e", ":": "452039",
    "a": "732036", "b": "ae2733", "c": "df4028", "d": "ff692d",
    "e": "ff9f41", "f": "ffd36b",
    "A": "a74442", "B": "eb7651", "C": "ffad70", "D": "ffdb99",
    "E": "fff3ca", "w": "fffeeb", "r": "ff8364",
    "0": "142f40", "1": "105052", "2": "08716b", "3": "069b79",
    "4": "31ce8d", "5": "83f4af",
    "k": "72352d", "g": "b55c25", "h": "ef952b", "i": "ffcf53",
    "j": "fff594",
    "l": "382037", "m": "61303b", "n": "934235", "o": "c36036",
    "p": "e88d4c", "q": "fdbb6a",
    "t": "30304c", "u": "48405d", "v": "73607a",
    "W": "956469", "X": "c89375", "Y": "efc889", "Z": "fff0b1",
}
COLORS = {key: tuple(bytes.fromhex(value)) + (255,) for key, value in PALETTE.items()}


class Cel:
    """Small pixel stamps, filled shapes and one-pixel lines on a shared grid."""

    def __init__(self):
        self.image = Image.new("RGBA", (SIZE, SIZE))
        self.draw = ImageDraw.Draw(self.image)

    def dot(self, c, x, y):
        self.draw.point((x, y), COLORS[c])

    def stamp(self, x, y, pixels, *, flutter=None, recolor=None):
        for j, row in enumerate(pixels.strip("\n").splitlines()):
            for i, c in enumerate(row):
                if c not in ". ":
                    yy = y + j + (flutter(i) if flutter else 0)
                    self.dot(recolor.get(c, c) if recolor else c, x + i, yy)

    def line(self, c, *points):
        self.draw.line(points, COLORS[c])


# The face stays rigid throughout the stride to keep her gaze level.
HEAD = """
.......#######.......
....###deedddc##.....
...#cdeeffeeddcc#....
..#cdefeddddedddd#...
.#bccdddcdddcceedc#..
.#cdddcdddddcbccddc#.
#bbcddecddccdbaccdc#.
#abcddccdcccdaBBabd##
#abbcbbcedcbaCaaBC###
.#aabbcdeccaCDDCDC#..
.#aabccdccaB#####D#..
..#abccdcbaBDw#w1D#..
..#aabcddaBCDw#13D#..
...#aacdcaBCCCw45DD#.
...#abcdaBCrrCDDEDC#.
....#acaBCDCCDDDDC#..
.....#aABCBDDDDaaB#..
.....#aACBBCCDDDD#...
......#ABCBBAACCC#...
......#ABBBA#####....
......######.........
"""

EAR = """
##...........
.#BC##.......
..#BDDC##....
...#BDEEDC###
....#BBAACDCB
.....#ABBACDC
......##ABBCB
........#ABCA
.........##k#
..........#i#
..........#4#
...........#.
"""


def head(s, x, y):
    s.stamp(25+x, 4+y, HEAD)
    s.stamp(20+x, 10+y, EAR)
    # Side lock crossing the ear.
    s.stamp(32+x, 13+y, """
.cddc
#cdc:
#dda
#dc:
#dc:
#cb:
#ca:
#ba:
#ab:
.a#.
.#..
""")


# The last locks fan out on the upswing, then come together again as they
# fall. Their three contours share the same anchor at the ribbon.
TAIL = (
    """
.............#######....
..........###deeddcc##..
........##deffeedddddc#.
......##cdeeeddccccdddc#
.....#ccdddccbbaaaaccdc#
....#cdddcbacccddcbaabc#
...#ccdcbbccddddcbaaa#.
..#ccdcbbcddddccba###..
.#cccbaccdedcca###.....
.#bcbacceddcba#........
#bbabcddccbaa#.........
#aabcccbba###..........
#abbbaa###.............
#aaa###................
####...................
""",
    """
.............#######....
..........###deeddcc##..
........##deffeedddddc#.
.......#cdeeeddccccdddc#
......#cdddccbbaaaaccdc#
.....#cddcbacccddcbaabc#
....#cddcbbccddddcbaaa#.
....#ddcbbcddddccba###..
...#cdcbbcdedcca###.....
..#cccabceddcba#........
..#bcabcddcbaa#.........
.#baabcbbba###..........
.#baabba###.............
#aabbaa#................
#aaa###.................
####....................
""",
    """
.............#######....
..........###deeddcc##..
........##deffeedddddc#.
.......#cdeeeddccccdddc#
......#cdddccbbaaaaccdc#
.....#cddcbacccddcbaabc#
.....#ddcbbccddddcbaaa#.
....#cdcbbcddddccba###..
....#ccbbcdedcca###.....
...#ccabceddcba#........
...#bcacddcbaa#.........
..#babccbbba##..........
..#aabcbaa##............
..#abba###..............
.#abba#.................
.#aa##..................
.#a#....................
.##.....................
""",
)


def hair(s, x, y, phase):
    sway = round(sin(phase-1.95))
    s.stamp(4+x, 4+y, TAIL[1+sway])
    s.stamp(20+x, 3+y, """
..###....
.#543#...
..#543#..
...#42#..
###.ii#..
#43hjih#.
.#5321#..
..##1#...
....#....
""")


# Each row describes one phase of the same stride. The rear heel comes off
# the ground while the front of the boot stays planted. The knee then folds
# to give the toe room to clear the ground before the next heel strike.
# knee x,y    ankle x,y   boot
STEPS = (
    (39, 46, 42, 56, "heel"),
    (39, 46, 41, 56, "flat"),
    (39, 47, 39, 56, "flat"),
    (38, 47, 38, 56, "flat"),
    (36, 46, 36, 56, "flat"),
    (35, 46, 35, 56, "flat"),
    (34, 46, 33, 56, "flat"),
    (33, 45, 32, 56, "flat"),
    (32, 45, 30, 56, "flat"),
    (31, 45, 29, 56, "flat"),
    (31, 45, 27, 56, "flat"),
    (30, 46, 26, 56, "roll"),
    (30, 46, 24, 54, "push"),
    (30, 47, 23, 53, "toe"),
    (30, 47, 23, 52, "toe"),
    (31, 47, 23, 51, "toe"),
    (32, 46, 23, 51, "toe"),
    (33, 45, 24, 50, "toe"),
    (35, 44, 25, 49, "toe"),
    (37, 44, 29, 49, "push"),
    (39, 44, 34, 50, "roll"),
    (40, 44, 38, 51, "roll"),
    (40, 44, 40, 53, "flat"),
    (40, 45, 42, 54, "heel"),
)

BOOTS = {
    "heel": """
.####.....
.#mno#....
.#nopo####
.#mnooopn#
.#lmnnomm#
..#lll###.
..####....
""",
    "flat": """
.####.....
.#mn#.....
.#npo##...
.#mnoop##.
.#lmnnnop#
.#llllllm#
.#########
""",
    "roll": """
.####.....
.#mno#....
#lmnp#....
#lmnoo##..
.#llmnon#.
..##lllm#.
....#####.
""",
    "push": """
..###....
.#mno#...
#lmnp#...
#lmno#...
.#llno#..
..#lmno#.
...#lmn#.
....#ll#.
.....##..
""",
    "toe": """
..###....
.#mnp#...
#lmno#...
#lmno#...
.#llno#..
..#lmo#..
...#lno#.
...#lno#.
....#lm#.
....####.
""",
}

SHADOW = dict(zip("lmnopqghijYZX", "#llmmnmnghXXW"))


def stroke(s, a, b, *bands):
    """Paint a tapered stack of sleeves or leather along a limb."""
    x0, y0 = a
    dx, dy = b[0]-x0, b[1]-y0
    steps = max(1, abs(dx), abs(dy))
    for c, radius, xshift, yshift in bands:
        for k in range(steps+1):
            x = x0 + round(dx*k/steps) + xshift
            y = y0 + round(dy*k/steps) + yshift
            if radius == 0:
                s.dot(c, x, y)
            else:
                for j in range(-radius, radius+1):
                    half = radius - int(abs(j) == radius)
                    s.line(c, (x-half, y+j), (x+half, y+j))


def leg(s, idx, bob, *, front):
    x, y, ax, ay, boot = STEPS[idx]
    # Wool hose darken under the tunic. Far limbs use a separate violet ramp.
    stroke(s, (33, 37+bob), (x, y), ("#", 3, 0, 0),
           ("u" if front else "t", 2, 0, 0),
           ("v" if front else "u", 0, 2, 0))
    cuff = (x + round((ax-x)*0.23), y+round((ay-y)*0.23))
    dye = None if front else SHADOW
    stroke(s, cuff, (ax, ay), ("#", 2, 0, 0),
           ("m" if front else "l", 1, 0, 0),
           ("n" if front else "m", 0, 1, 0))
    s.stamp(ax-3, ay-3, BOOTS[boot], recolor=dye)
    s.stamp(cuff[0]-3, cuff[1]-2, """
.#####.
#noppq#
#mmnno#
.#mhi#.
..mn...
""" if ax-x >= -4 else """
..###..
.#noq#.
#mnpp#.
#mmn#..
.mhi#..
""", recolor=dye)


# A short split tunic, a cross-body strap, a hip pouch and a gilded belt.
BODY = """
.....########...
....#11123443#..
...#1122323333#.
..#122322223344#
..#1133221gn344#
..#013221gn333#.
..#01221gn3322#.
..#0111gn32221#.
..#011gn222221#.
..#00gn111111#..
..#lmnpppnhih#..
..#lmnnnmnigj#..
..#kggggggihi#..
.#110111222223#.
.#210112232334#.
#3210123223333#.
#gjh0233212ihh#.
#1gihhihhig###..
.############...
"""

HOOD = """
....#####........
...#12343####....
..#2234554333###.
.#12234433344443#
#01132222344332#.
#12322211333ih#..
#1121111132hji#..
#01101001223h#...
.#00#..##122#....
..##.....###.....
"""


def torso(s, x, y):
    s.stamp(25+x, 23+y, BODY)
    s.stamp(24+x, 32+y, """
..####..
.#oppp#.
#nnnno#.
#momim#.
#lmmgm#.
.#mnn#..
..###...
""")
    s.stamp(24+x, 21+y, HOOD)


CAPE = """
..................######
...............###233321#
.............##344333211#
............#2343322211##
...........#23432211101#.
..........#234322111101#.
........##2343322221101#.
.......#223433222110001#.
......#1234332211000121#.
.....#12343322100112211#.
...##123432211012333210#.
..#12344322101223322100#.
.#12233322101233222100#..
#011112221012333321011#..
###0111110123433210121#..
...##01101234332101221#..
.....###1234322101221#...
......#12333221012211#...
.....#1322221101221##....
....#ghiijhgggggghh#.....
....#0111ghhiijhhh#......
.....##001111111##.......
.......#########.........
"""

QUIVER = """
......###...........
.####.#ZY#..........
.#ZYX##YZ#..........
.#YZZY##XY#.........
..##XYX##o#.........
....###n#X#.........
......#on####.......
......#ln#hjg#......
......#gijhgn#......
.....#gjhgnnoo#.....
.....#ggmnnoop#.....
......#mmnoooon#....
.......#mnnnonmn#...
.......#lmmnmnno#...
........#lgihinon#..
.........#ghgnnoo#..
..........#lmmnnon#.
...........#llmnnm#.
............######..
"""


def cloak(s, x, y, phase):
    def flutter(i):
        fall = max(0, (20-i)/20)
        return round(fall * 1.7 * sin(phase - fall*1.1 + 0.5))
    s.stamp(8+x, 22+y, CAPE, flutter=flutter)
    s.stamp(11+x, 19+y, QUIVER)


# The long curved golden bow is carried in the far hand. The tilt moves
# through the whole swing, and the silhouette passes behind the body.
def bow(s, x, y):
    # The upper tip hovers just forward of the face as the hand comes back.
    angle = 57-x
    s.line("Y", (x-7+angle, y-19), (x-7-angle, y+19))
    for j in range(-20, 21):
        v = j/20
        center = x + round(-7*v*v - angle*v)
        cut = abs(j)
        band = {
            20: "###",
            19: "#hi#",
            18: "#hj#",
            17: "#ij#",
            16: "#ih#",
            7: "#gi#",
            6: "#iji#",
            5: "#i4h#",
            4: "#ghh#",
        }.get(cut, "#hi#" if cut > 3 else "#nm#")
        s.stamp(center-len(band)//2, y+j, band)


def arm(s, shoulder, elbow, wrist, *, front):
    # Rolled ivory sleeve over a leather bracer.
    x, y = shoulder
    ex, ey = elbow
    wx, wy = wrist
    dye = None if front else SHADOW
    # Roll the sleeve over the upper arm and leave a sliver of bare elbow.
    sx = x+round((ex-x)*0.48)
    sy = y+round((ey-y)*0.46)
    stroke(s, (sx, sy), elbow, ("#", 2, 0, 0),
           ("C" if front else "B", 1, 0, 0),
           ("D" if front else "C", 0, 1, 0))
    s.stamp(sx-3, sy-3, """
..###..
.#YZZ#.
#XYYZZ#
#XYYYY#
#WXXYY#
.#ghih#
..####.
""", recolor=dye)
    stroke(s, elbow, wrist, ("#", 2, 0, 0),
           ("n" if front else "m", 1, 0, 0),
           ("p" if front else "n", 0, 0, -1))
    cx = round(ex + (wx-ex)*0.45)
    cy = round(ey + (wy-ey)*0.45)
    if abs(wy-ey) > abs(wx-ex):
        s.line("h", (cx-1, cy), (cx+1, cy))
        s.dot("j", cx+1, cy)
        s.line("p" if front else "n", (ex+1, ey), (cx+1, cy-1))
    else:
        s.line("g", (cx, cy-1), (cx, cy+1))
        s.dot("i", cx, cy-1)
        if front:
            s.dot("i", ex, ey)
    if not front:
        s.line("o", (ex+1, ey-1), (cx-1, cy-1))
    s.stamp(wx-2, wy-2, """
.###.
#npo#
#monD#
#nnCB#
.#BC#
..##.
""" if front else """
.####
#nBDD#
#moBC#
#mnoB#
.####
""", recolor=dye)


BOB = (0, 1, 1, 1, 0, 0, -1, -1, -1, -1, -1, 0)


def frame(t):
    """Render a 24th of the loop. Tick 0 is the near heel strike."""
    s = Cel()
    t %= 24
    theta = 2*pi*t/24
    # Keep symmetric arm angles on the same side of pixel rounding thresholds.
    swing = round(cos(theta), 10)
    bob = BOB[t % 12]
    turn = round(-swing)
    shoulder = (31+turn, 26+bob)
    elbow = (31-round(7*swing), 33+bob-round(2*swing*swing))
    hand = (31-round(12*swing), 39+bob-round(6*swing*swing-2*swing))
    far_elbow = (42+round(3*swing), 34+bob-round(2*swing))
    far_hand = (52+round(3*swing), 33+bob-round(3*swing))
    bow(s, *far_hand)
    arm(s, (36-turn, 26+bob), far_elbow, far_hand, front=False)
    cloak(s, 0, bob, 2*theta)
    leg(s, (t+12) % 24, bob, front=False)
    leg(s, t, bob, front=True)
    torso(s, 0, bob)
    hair(s, 0, bob, 2*theta)
    head(s, 0, bob)
    arm(s, shoulder, elbow, hand, front=True)
    return s.image


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cycle = [frame(t) for t in range(24)]
    for t, cel in enumerate(cycle):
        left, top, right, bottom = cel.getbbox()
        if left <= 0 or top <= 0 or right >= SIZE or bottom != 60:
            raise ValueError(f"Check margins and foot contact at tick {t}")
    for count in (4, 6, 8, 12):
        strip = Image.new("RGBA", (count*SIZE, SIZE))
        for i, cel in enumerate(cycle[::24//count]):
            strip.paste(cel, (i*SIZE, 0))
        strip.save(OUT / f"rowan-{count:02}.png")


if __name__ == "__main__":
    main()
