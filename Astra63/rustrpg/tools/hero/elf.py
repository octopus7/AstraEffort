"""Silverleaf, an original woodland archer on the apprentice's articulated rig."""
from math import cos, pi, sin
import numpy as np
import build as b
from build import part, oval, loft, patch, leaf, sweep, gem, material, blend

JADE = '167c76'
PINE = '105165'
FERN = '2ab28d'
MINT = '82f0b6'
GOLD = 'f9c368'
SUN = 'ffeda4'
CREAM = 'fff5d6'
PALE = 'ffefb3'
HAIR = 'f4cf81'


def wreath():
    """Fine gold circlet, mint laurel and long pointed ears with drops."""
    material(b.FACE)
    for s in (-1, 1):
        def path(vertices):
            return [(s*x, y, z, w, d) for x, y, z, w, d in vertices]
        sweep(path([(52, 161, -9, 13, 9), (65, 157, -8, 16, 10), (88, 147, 0, 12, 8),
                    (111, 132, 10, 6, 5), (135, 112, 28, .1, .1)]), 'ffd2ae', 12, 3)
        sweep(path([(58, 162, -18, 3, 2), (73, 155, -16, 8, 3), (86, 148, -10, 6, 2),
                    (105, 135, 2, 2, 1), (126, 120, 19, .1, .1)]), 'ef987a', 10)
        material(b.CLOTH)
        oval((s*84, 158, -8), (5, 5, 6), GOLD)
        sweep([(s*84, 157, -12, 1.2), (s*84, 174, -13, 1.3)], SUN)
        gem(s*84, 180, -14, 4, 9, MINT, GOLD)
        for k, col in enumerate([PINE, JADE, MINT]):
            leaf(path([(58, 124, -44, 1, 2), (68+k*7, 88+k*9, -37, 11-k, 6),
                       (65+k*20, 39+k*22, -14, .1, .1)]), col)
            sweep([(s*59, 121, -47, 1.3), (s*(68+k*7), 88+k*9, -43, 1.4),
                   (s*(65+k*20), 39+k*22, -15, .2)], GOLD, 6)
        gem(s*63, 114, -60, 8, 12, FERN, GOLD)
        sweep([(0, 107, -86, 1.8), (s*25, 102, -84, 2.5),
               (s*47, 100, -73, 2.5), (s*64, 109, -55, 1.5)], GOLD)
        material(b.FACE)
    material(b.CLOTH)
    gem(0, 108, -88, 6, 13, JADE, GOLD)


def hair():
    material(b.HAIR)
    def lock(points, s=1, rear=False, tone=0):
        def paint(u, i, p):
            t = .75 + .19*cos(u*2*pi) + tone + .08*cos(p[1]*.072)
            return blend('bd824e', PALE, t)
        sweep([(x*s, y, z, w, d) for x, y, z, w, d in points], paint,
              12, 3, (.18*s, 0, 1 if rear else -1))
    grid = []
    for t in np.linspace(.001, 1, 15):
        row = []
        for a in np.arange(48)*b.TAU/48:
            ang = t*(1.08 + .84*(1-cos(a))+.46*abs(sin(a)))
            r = 1+.023*cos(11*a)*sin(ang)
            row.append((r*72*sin(ang)*sin(a), 124-80*cos(ang), 6-r*80*sin(ang)*cos(a)))
        grid.append(row)
    patch(grid, lambda u, i, p: blend(HAIR, PALE, .56+.25*cos(11*b.TAU*u)), True)
    for s in (-1, 1):
        lock([(2, 56, -34, 9, 6), (23, 65, -62, 22, 10), (39, 90, -65, 20, 10),
              (52, 118, -51, 12, 8), (67, 138, -37, 4, 4), (79, 139, -40, .1, .1)], s)
        lock([(4, 62, -47, 7, 6), (9, 84, -69, 15, 8), (15, 106, -72, 13, 8),
              (31, 129, -66, .1, .2)], s, tone=.08)
        lock([(35, 72, -43, 11, 12), (60, 104, -36, 15, 9), (56, 151, -36, 11, 9),
              (57, 188, -39, 9, 7), (72, 222, -43, 8, 7), (67, 258, -53, 1, 1)], s)
        lock([(38, 69, 37, 21, 12), (62, 114, 11, 16, 12), (57, 171, 19, 17, 14),
              (80, 216, 27, 17, 10), (104, 235, 16, .1, .1)], s, True)
    lock([(-12, 65, -47, 14, 12), (-6, 79, -70, 11, 6), (1, 103, -74, 9, 5),
          (0, 126, -71, .1, .2)], tone=.12)
    # A high tied cascade, with a central fall and separate, moving side locks.
    material(b.CLOTH)
    oval((0, 77, 66), (41, 31, 34), JADE, 18, 8)
    for s in (-1, 1):
        leaf([(0, 72, 64, 7, 4), (s*33, 52, 76, 19, 9), (s*61, 20, 64, .5, .5)], FERN)
    part('hair', (0, 94, 70))
    material(b.HAIR)
    for s in (-1, 1):
        for k in range(4):
            lock([(7*s, 81, 66, 13, 15), (11+k*5, 68+7*k, 103, 23, 24),
                  (23+k*9, 124+6*k, 115-k*7, 28, 20),
                  (22+k*13, 200, 119-k*9, 26, 15), (10+k*21, 302-k*9, 136-k*9, 21, 16),
                  (24+k*18, 373-k*22, 164-k*6, 15, 11),
                  (50+k*9, 415-k*26, 159-k*5, 8, 6),
                  (68+k*9, 427-k*29, 138-k*5, .1, .1)], s, True, .09-.06*k)
        lock([(9, 66, 93, 9, 5), (26, 113, 134, 13, 8), (49, 203, 129, 14, 7),
              (86, 255, 121, 11, 7), (123, 304, 102, 5, 4), (111, 354, 80, .1, .1)], s, True, .14)


def outfit():
    b.costume()
    # Forest mantle with a double gold border and a leaf clasp.
    loft([(211, 35, 37), (206, 44, 43), (215, 53, 48), (231, 62, 52),
          (243, 107, 57), (257, 134, 62), (267, 139, 63), (271, 137, 63), (278, 122, 58)],
         JADE, 40, [PINE, GOLD, FERN, JADE, JADE, JADE, GOLD, PINE])
    for s in (-1, 1):
        for i in range(3):
            leaf([(s*6, 255, -66, 2, 2), (s*(24+18*i), 247+5*i, -62+4*i, 7, 5),
                  (s*(36+28*i), 231+7*i, -45+3*i, .1, .2)], MINT if i == 1 else GOLD)
        sweep([(s*6, 333, -53, 2), (s*29, 323, -50, 3), (s*62, 297, -36, 1.2)], GOLD, 6)
    gem(0, 265, -69, 12, 18, MINT, GOLD)
    loft([(331, 65, 49), (340, 67, 50), (353, 67, 51), (376, 69, 53), (388, 69, 51)],
         PINE, 28, [GOLD, PINE, PINE, GOLD])
    gem(0, 364, -57, 10, 15, FERN, GOLD)
    part('skirt', (0, 379, 0))
    material(b.HEM)
    for layer in range(2):
        grid = []
        for t in [0, .12, .62, .90, .94, .98, 1.]:
            row = []
            for i in range(96):
                a = i*b.TAU/96
                fold = .5+.5*cos(8*a)
                r = 1+.08*t*fold
                length = (196 if layer == 0 else 138+47*fold+28*(1-cos(a)))
                row.append(((66+(54+layer*10)*t)*sin(a)*r,
                            383+length*t, -(49+(51+layer*9)*t)*cos(a)*r))
            grid.append(row)
        patch(grid, JADE, True, stripe=([PINE, PINE, PINE, MINT, CREAM, GOLD] if layer == 0
                                      else [JADE, JADE, FERN, FERN, GOLD, PINE]))
    for s in (-1, 1):
        part('tail_l' if s > 0 else 'tail_r', (s*45, 382, 19))
        material(b.TAIL)
        for i in range(2):
            path = [(s*44, 383, 32, 14, 4), (s*(65+i*21), 460, 89-i*32, 36, 6),
                    (s*(73+i*38), 581, 129-i*33, 42, 6),
                    (s*(103+i*40), 690-i*54, 155-i*44, 31, 6),
                    (s*(122+i*56), 802-i*100, 173-i*83, .1, .1)]
            leaf(path, PINE if i == 0 else FERN, (0, 0, 1))
            sweep([(x, y, z+d, 2.4) for x, y, z, _, d in path], GOLD, 6, 3)
        b.limbs(s, '234465')
        part('shin_l' if s > 0 else 'shin_r', (s*60, 659, -6))
        loft([(y, w, d, z, s*63) for y, w, d, z in [(680, 31, 37, 0), (689, 36, 42, 2),
              (696, 36, 41, 2), (730, 33, 37, 5), (795, 27, 30, 2), (815, 27, 30, 1)]],
             JADE, 18, [PINE, GOLD, JADE, PINE, GOLD])
        leaf([(s*62, 723, -39, 2, 2), (s*62, 690, -43, 14, 4), (s*62, 658, -38, .2, .1)], GOLD)


def crescent():
    # A floating leaf crescent centered on the left palm. Energy and the
    # flexible luminous chord are rendered by the game with the arm pose.
    part('crescent', (0, 944, 0))
    def curve(p, c, n=10):
        sweep([(0, 944-y, z, w, d) for y, z, w, d in p], c, n, 3, (1, 0, 0))
    curve([(-80, -3, 14, 13), (0, 0, 11, 12), (80, -3, 14, 13)], PINE)
    for s in (-1, 1):
        def blade(rows, col):
            curve([(s*y, z, w, d) for y, z, w, d in rows], col)
        blade([(42, 0, 13, 14), (78, -7, 21, 15), (143, -30, 30, 14),
               (211, -12, 23, 11), (292, 38, 14, 8), (340, 81, 10, 7),
               (387, 83, .5, .5)], GOLD)
        blade([(57, 0, 12, 16), (103, -24, 18, 18), (160, -29, 20, 15),
               (213, -11, 15, 14), (278, 29, 11, 10), (338, 80, .4, .4)], JADE)
        blade([(74, -15, 5, 12), (128, -61, 15, 12), (205, -71, .3, .2)], MINT)
        blade([(165, 3, 4, 5), (225, 53, 15, 9), (267, 90, .1, .1)], FERN)
        blade([(216, 9, 7, 6), (279, 63, 9, 6), (343, 87, 3, 4)], SUN)
        blade([(83, -42, 3, 4), (132, -85, 10, 7), (169, -88, .2, .2)], GOLD)
        oval((0, 944-54*s, 1), (18, 11, 19), GOLD)
        for f in (-1, 1):
            oval((f*17, 944-s*121, -27), (5, 23, 11), MINT, 8, 6)


def model():
    b.parts.clear()
    b.WHITE, b.BLUE, b.SKY, b.DEEP = CREAM, JADE, MINT, PINE
    b.LILAC, b.SHADE, b.RUSSET = 'c7eac6', '92c8c3', '956638'
    outfit()
    b.face(('15555c', '12685a', '65f7b6', '163e45'))
    hair()
    part('head', (0, 221, 0))
    wreath()
    crescent()


if __name__ == '__main__':
    model()
    b.write_model(b.ROOT/'assets'/'elf.mesh')
