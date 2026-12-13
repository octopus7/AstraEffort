"""Build the apprentice from lofts and sweeps. Requires Python 3 and NumPy.

Run with Blender's bundled Python or a regular interpreter. Dimensions use the
front design plate's coordinates (x relative to center, y from top, z to rear)
until export. All mesh normals are generated from the actual surfaces.
"""
from pathlib import Path
from math import pi, sin, cos, sqrt, exp
import struct
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SCALE = 1.5 / 895
parts = {}
# RMG1 uses vertex RGB as paint. For the knight the spare byte identifies
# the surface to shade or animate in actors.wgsl, including the eyelids.
LASH, LOWER, IRIS, EYE, FACE, HAIR, TAIL, HEM, BOW, CLOTH = 0, 8, 24, 32, 64, 96, 128, 160, 192, 255
surface = CLOTH
TAU = 2*pi
WHITE = 'faf6ff'
LIGHT = 'fffaff'
LILAC = 'e1e1f8'
SHADE = 'bfcbed'
BLUE = '357ce7'
SKY = '74bdfa'
DEEP = '275fca'
GOLD = 'f4c473'
SHINE = 'ffe4a4'
OCHRE = 'c7843f'
HONEY = 'f7ad87'
RUSSET = 'b85f49'
CHESTNUT = 'ca795f'
SKIN = 'ffdbc6'
HAZEL = '713733'


def rgb(c):
    return np.array(list(bytes.fromhex(c)) if isinstance(c, str) else c, float)


def blend(a, b, f):
    return rgb(a)*(1-f) + rgb(b)*f


def unit(v):
    return v / np.maximum(1e-10, np.linalg.norm(v, axis=-1, keepdims=True))


def material(tag):
    global surface
    surface = tag


def part(name, pivot):
    global current
    material(CLOTH)
    current = parts.setdefault(name, (pivot, []))[1]


def patch(grid, color, loop=False, flip=False, stripe=None):
    """Color may also be a function of normalized cross-section index, row, and point."""
    pts = np.asarray(grid, float)
    h, w, _ = pts.shape
    colors = np.array([[rgb(color(k/w if loop else k/(w-1), i, pt))
                        for k, pt in enumerate(row)] for i, row in enumerate(pts)]) \
        if callable(color) else np.broadcast_to(rgb(color), pts.shape).copy()
    faces = []
    for j in range(h-1):
        for k in range(w if loop else w-1):
            a = j*w+k
            b = j*w+(k+1) % w
            faces.extend([(a, a+w, b+w), (a, b+w, b)])
    F = np.asarray(faces, np.int32)
    if flip:
        F = F[:, ::-1]
    V = pts.reshape(-1, 3)
    A, B, C = V[F].transpose(1, 0, 2)
    N = np.cross(B-A, C-A)
    ok = np.linalg.norm(N, axis=1) > 1e-7
    F = F[ok]
    N = unit(N[ok])
    normals = np.zeros_like(V)
    for i in range(3):
        np.add.at(normals, F[:, i], N)
    normals = unit(normals)
    normals[np.linalg.norm(normals, axis=1) < .5] = (0, 0, -1)
    if stripe is None:
        current.append((V, normals, colors.reshape(-1, 3), F, surface))
    else:
        # Share normals at boundaries while keeping hard color changes.
        js = np.min(F//w, axis=1)
        for i, c in enumerate(stripe):
            if c:
                ids, inv = np.unique(F[js == i].reshape(-1), return_inverse=True)
                current.append((V[ids], normals[ids],
                                np.broadcast_to(rgb(c), (len(ids), 3)), inv.reshape(-1, 3), surface))


def loft(rows, c, n=20, stripe=None):
    # rows: height, radius across, radius deep, center depth, center across
    grid = []
    for y, rx, rz, *shift in rows:
        z, x = (shift+[0, 0])[:2]
        grid.append([(x+rx*sin(i*TAU/n), y, z-rz*cos(i*TAU/n)) for i in range(n)])
    patch(grid, c, True, stripe=stripe)


def cap(ring, center, color, flip):
    # Close silhouettes exposed by an articulated joint turning away.
    if np.max(np.linalg.norm(ring-center, axis=1)) < 1.0:
        return
    patch([ring, np.broadcast_to(center, ring.shape)], color, loop=True, flip=flip)


def oval(center, radii, c, n=10, m=7):
    x, y, z = center
    rx, ry, rz = radii
    loft([(y-ry*cos(pi*i/m), rx*sin(pi*i/m), rz*sin(pi*i/m), z, x)
          for i in range(m+1)], c, n)


def smooth(path, steps):
    src = np.array(path, float)
    if steps <= 1 or len(src) < 3:
        return src
    a, b, d, e = np.array([np.vstack([src[0], src, src[-1]])[i:i+len(src)-1] for i in range(4)])
    t = np.arange(steps)[:, None]/steps
    t = t[None, ...]
    a, b, d, e = (p[:, None, :] for p in (a, b, d, e))
    q = b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a)))
    return np.vstack([q.reshape(-1, src.shape[1]), src[-1]])


def sweep(path, c, n=8, steps=2, out=(0, 0, -1), stripe=None):
    """Sweep an ellipse. Each station gives x, y, z, half width and optional depth."""
    arr = smooth([list(p)+([p[3]] if len(p) == 4 else []) for p in path], steps)
    P = arr[:, :3]
    axis = unit(np.gradient(P, axis=0))
    width = unit(np.cross(np.asarray(out, float), axis))
    front = unit(np.cross(axis, width))
    a = (np.arange(n)*TAU/n)[None, :, None]
    grid = P[:, None, :]+np.sin(a)*width[:, None, :]*np.maximum(arr[:, None, 3:4], .02) \
        + np.cos(a)*front[:, None, :]*np.maximum(arr[:, None, 4:5], .02)
    patch(grid, c, True, stripe=stripe)
    cap(grid[0], P[0], stripe[0] if stripe else c, True)
    cap(grid[-1], P[-1], stripe[-1] if stripe else c, False)


def gem(x, y, z, w, h, c, edge=None):
    if edge:
        gem(x, y, z+1, w+2, h+3, edge)
    points = [(0, -1), (.68, -.33), (.95, .25), (.74, .58), (0, 1),
              (-.74, .58), (-.95, .25), (-.68, -.33)]
    patch([[(x+r*a*w, y+r*b*h, z+dz) for a, b in points]
           for r, dz in [(1, 1), (.78, -1), (.01, -3.2)]],
          lambda u, i, p: rgb(c)*(.86+.13*i+.11*cos(TAU*u)), True, flip=True)


def leaf(path, c, out=(0, 0, -1)):
    sweep(path, lambda u, i, p: rgb(c)*(1+.10*cos(TAU*(u-.08))), 6, 2, out)


def costume():
    part('body', (0, 379, 0))
    oval((0, 449, 2), (76, 61, 58), LILAC, 20, 10)
    loft([(220, 32, 29), (230, 45, 38), (239, 73, 44), (251, 90, 48),
          (265, 87, 50), (285, 78, 55, -3), (306, 73, 54, -3), (333, 65, 48),
          (360, 60, 44), (381, 62, 46), (412, 71, 51), (440, 76, 54)], WHITE, 28)
    # Neck and tall stand collar
    material(FACE)
    loft([(176, 33, 31), (206, 29, 30), (226, 32, 32), (244, 43, 36)], SKIN)
    material(CLOTH)
    loft([(219, 32, 35), (213, 40, 40), (217, 40, 40), (226, 39, 39), (236, 42, 41),
          (241, 45, 43)], WHITE, 24, [LILAC, GOLD, WHITE, WHITE, LILAC])
    for s in (-1, 1):
        sweep([(4*s, 254, -50, 1.8), (8*s, 232, -42, 2.4), (14*s, 218, -39, 2.2),
               (28*s, 215, -28, 1.3)], GOLD, 6)
        sweep([(42*s, 378, -35, 2.4), (43*s, 340, -35, 2.6), (47*s, 303, -47, 2.8),
               (48*s, 280, -47, 2.8), (42*s, 262, -45, 2.8), (8*s, 246, -51, 2.2)],
              GOLD, 6)
        sweep([(9*s, 246, -51, 1.5), (38*s, 264, -46, 2.1), (74*s, 273, -29, 1.4)], GOLD, 6)
        sweep([(43*s, 242, 32, 2), (52*s, 276, 39, 2), (40*s, 337, 38, 2), (39*s, 375, 36, 2)],
              GOLD, 6)
    gem(0, 262, -57, 11, 17, BLUE, GOLD)
    loft([(365, 61, 45), (366, 68, 50), (371, 69, 51), (381, 68, 51), (390, 70, 52),
          (392, 66, 49)], BLUE, 32, [SKY, BLUE, BLUE, BLUE, DEEP])
    for s in (-1, 1):
        leaf([(s*1, 383, -56, 1, .5), (s*12, 377, -56, 7, 3), (s*27, 372, -50, .1, .2)], GOLD)
        leaf([(s*2, 384, -56, 1, .5), (s*12, 385, -55, 4, 2), (s*20, 382, -55, .1, .2)], SHINE)
    gem(0, 383, -57, 3, 8, GOLD)


def skirt():
    part('skirt', (0, 379, 0))
    material(HEM)
    # Fine folded fabric with broad flat faces and dark inset valleys.
    rings = [(390, 55, 19), (386, 61, 35), (385, 63, 48), (396, 71, 53), (435, 89, 68), (505, 122, 94),
             (539, 138, 106), (547, 141, 109), (557, 146, 113),
             (578, 154, 120), (586, 157, 122), (586, 152, 118), (545, 135, 103), (490, 110, 84)]
    grid = []
    for y, w, d in rings:
        row = []
        for k in range(80):
            a = k*TAU/80
            t = (y-385)/201
            r = 1+t*[-.065, .016, .035, .028, .015][k % 5]
            row.append((w*(1-.09*t)*r*sin(a), y+7*t*cos(2*a), -d*r*cos(a)))
        grid.append(row)
    patch(grid, WHITE, True, stripe=[DEEP, BLUE, WHITE, WHITE, WHITE, WHITE, SKY,
                                     WHITE, BLUE, WHITE, SHADE, DEEP, DEEP])
    for s in (-1, 1):
        part('tail_l' if s > 0 else 'tail_r', (s*49, 383, 11))
        material(TAIL)
        # Curved double-sided cloth panels widening over the hips and trailing behind.
        # Stations specify the inner edge, outer edge and the depth of the cloth arc.
        rows = smooth([(13, 391, 50, 54, 391, -33, 31),
                       (18, 426, 72, 76, 431, -50, 32),
                       (25, 489, 103, 99, 504, -78, 39),
                       (34, 555, 135, 119, 561, -87, 47),
                       (49, 624, 158, 143, 612, -67, 49),
                       (80, 667, 179, 148, 664, -33, 51),
                       (124, 703, 184, 164, 688, 5, 36),
                       (160, 728, 166, 164, 719, 52, 18),
                       (166, 755, 137, 166, 758, 134, 1)], 2)
        outside = []
        for j, (x0, y0, z0, x1, y1, z1, arc) in enumerate(rows):
            row = []
            wave = min(1, (len(rows)-1-j)/4)
            for u in [0, .03, .13, .25, .4, .54, .66, .78, .92, .973, 1]:
                x = (1-u)*x0+u*x1+arc*sin(pi*u)
                y = (1-u)*y0+u*y1+6*sin(TAU*u)*j/len(rows)*wave
                z = (1-u)*z0+u*z1+7*sin(2*TAU*u)*wave
                # Maintain a small clearance over the skirt's elliptical outline.
                h = min(1, max(0, (y-385)/200))
                radius = sqrt((x/(67+81*h))**2 + (z/(50+74*h))**2)
                cover = max(1, (1.05+.04*h)/radius)
                row.append((s*x*cover, y, z*cover))
            outside.append(row)
        P = np.array(outside)
        N = unit(np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)))*(-s)
        # Winding depends on the mirrored panel.
        patch(P.transpose(1, 0, 2), WHITE, flip=s < 0,
              stripe=[GOLD]+[WHITE]*8+[GOLD])
        thickness = np.linspace(1.8, .65, len(P))[:, None, None]
        patch(P-N*thickness, BLUE, flip=s < 0)
        for k in [0, -1]:
            sweep([(*p, 2.1) for p in P[:, k]], GOLD, 5, 1)
        # Two-leaf hem embroidery applied directly to the outer fabric surface.
        for u0 in [.27, .76]:
            for side in [-1, 1]:
                def embroidery(d, w):
                    j = 10.8-d
                    k = u0*10+side*d*.64
                    a, b = int(j), int(k)

                    def surface(M):
                        L = (1-k+b)*M[a:a+2, b]+(k-b)*M[a:a+2, b+1]
                        return (1-j+a)*L[0]+(j-a)*L[1]
                    return (*surface(P+N*1.7), w, 1.4)
                leaf([embroidery(.02, .25), embroidery(.56, 4.8),
                      embroidery(1.38, .2)], GOLD, (s, 0, 0))


def limbs(s, leg='afcaf7'):
    side = 'l' if s > 0 else 'r'
    part('thigh_'+side, (s*55, 453, 0))
    loft([(432, 24, 31, 0, s*53), (460, 40, 46, 0, s*55), (498, 43, 46, 0, s*56),
          (542, 40, 42, -1, s*57), (603, 31, 35, -5, s*59), (649, 27, 30, -7, s*60),
          (667, 24, 26, -6, s*60), (678, 10, 12, -6, s*60)], leg, 16)
    part('shin_'+side, (s*60, 659, -6))
    loft([(632, 11, 13, -8, s*60), (645, 24, 27, -7, s*60), (660, 27, 30, -6, s*60),
          (683, 28, 30, -3, s*61), (717, 31, 35, 4, s*62), (738, 29, 33, 6, s*63),
          (776, 23, 26, 4, s*64), (815, 21, 23, 0, s*65), (840, 21, 22, 0, s*65)], leg, 16)
    x = 65*s
    loft([(y, r, t, 0, x) for y, r, t in [
        (807, 29, 32), (816, 33, 35), (827, 31, 34),
        (845, 27, 29), (868, 24, 26), (877, 26, 27), (897, 29, 30)]], WHITE, 16)
    loft([(y, r, t, 0, x) for y, r, t in [
        (808, 22, 24), (805, 31, 33), (807, 34, 36), (811, 34, 36), (827, 33, 35),
        (829, 30, 32)]], BLUE, 16, [DEEP, SKY, BLUE, BLUE, GOLD])
    for m in (-1, 1):
        leaf([(x, 854, -29, 1, 1), (x+m*9, 840, -30, 3, 2), (x+m*22, 828, -26, .2, .2)], GOLD)
    sweep([(x, 850, -29, 1.6), (x, 870, -28, 1.5), (x, 886, -29, 1.8)], GOLD, 6)
    part('foot_'+side, (x, 881, 0))
    loft([(y, r, t, z, x) for y, r, t, z in [
        (856, 17, 21, 1), (876, 26, 29, 0), (886, 28, 37, -6),
        (895, 30, 55, -24), (901, 32, 65, -34), (909, 34, 69, -37),
        (921, 35, 70, -37), (929, 34, 69, -37), (933, 32, 68, -36)]], WHITE, 20)
    loft([(y, r, t, z, x) for y, r, t, z in [
        (922, 33, 68, -37), (924, 36, 71, -37), (929, 36, 71, -37), (938, 35, 70, -36),
        (941, 34, 66, -34), (943, .1, .1, -32)]], BLUE, 20, [SKY, BLUE, BLUE, DEEP, DEEP])
    loft([(935, 31, 30, 4, x), (944, 31, 30, 4, x), (944, .1, .1, 4, x)], DEEP, 12)
    for m in (-1, 1):
        sweep([(x, 878, -31, 1.9), (x+m*14, 890, -38, 1.8), (x+m*27, 901, -57, 1)], GOLD, 6)

    part('arm_'+side, (s*90, 265, 0))
    sweep([(s*83, 239, 0, 17), (s*90, 261, 0, 32), (s*96, 288, 0, 31), (s*108, 349, 0, 26),
           (s*114, 376, 1, 28), (s*116, 384, -1, 26), (s*119, 397, 1, 29), (s*122, 422, 0, 25),
           (s*122, 438, 0, 15)], WHITE, 14, 1)
    # Shoulder plate flares over the upper arm.
    rings = []
    for y, dx, rx, rz, dip in [(235, 90, 6, 14, 0), (239, 90, 23, 32, 0), (249, 91, 33, 40, 1),
                               (269, 94, 38, 44, 4), (282, 97, 45, 48, 8), (287, 97, 45, 48, 8),
                               (288, 97, 34, 40, 8)]:
        rings.append([(s*dx+rx*sin(a), y+s*dip*sin(a), -rz*cos(a))
                      for a in np.arange(18)*TAU/18])
    patch(rings, WHITE, True, stripe=[LIGHT, WHITE, WHITE, WHITE, GOLD, LILAC])
    oval((s*90, 265, 0), (31, 31, 35), WHITE, 14, 8)
    oval((s*73, 269, -38), (5, 5, 3), GOLD, 8, 5)
    part('fore_'+side, (s*122, 422, 0))
    oval((s*122, 422, 0), (25, 24, 25), WHITE, 12, 7)
    sweep([(s*118, 404, 1, 16), (s*122, 421, 0, 25), (s*126, 446, -6, 27),
           (s*130, 462, -10, 24), (s*141, 508, -13, 19), (s*147, 548, -17, 17)], WHITE, 14, 1)
    sweep([(s*125, 439, -4, 27), (s*126, 444, -5, 31), (s*127, 450, -6, 31),
           (s*131, 466, -8, 29), (s*143, 511, -14, 21), (s*145, 531, -16, 20),
           (s*146, 534, -16, 23), (s*146, 539, -16, 23), (s*146, 542, -16, 20)],
          WHITE, 16, 1, stripe=[GOLD, GOLD, WHITE, WHITE, WHITE, WHITE, GOLD, LILAC])
    leaf([(s*123, 412, -21, .1, .1), (s*127, 442, -35, 8, 4), (s*131, 466, -36, 2, 2)], GOLD)
    part('hand_'+side, (s*147, 547, -17))
    oval((s*147, 547, -17), (17, 18, 17), BLUE, 10, 6)
    oval((s*153, 587, -28), (21, 23, 18), BLUE, 12, 7)
    sweep([(s*145, 529, -15, 13), (s*147, 549, -17, 17), (s*152, 573, -23, 22, 17),
           (s*154, 595, -28, 21, 18), (s*156, 608, -27, 10)], BLUE, 12, 1)
    # Four bent digits and a thumb in a soft fist.
    for j in range(4):
        y = 571+j*10
        sweep([(s*158, y, -18, 5), (s*(164-j), y, -34, 7), (s*(151-j), y, -45, 7),
               (s*139, y, -37, 6), (s*140, y, -28, 3)], BLUE, 7, 2, (0, 1, 0))
    sweep([(s*137, 558, -21, 7), (s*132, 572, -33, 8), (s*137, 581, -43, 8),
           (s*145, 582, -45, 3)], SKY, 8)
    leaf([(s*145, 538, -32, .5, .5), (s*150, 552, -34, 14, 3), (s*159, 568, -36, 1, 1)],
         WHITE)
    # Shift arm geometry together with its pivots to leave clearance at the hips.
    for key in ['arm_'+side, 'fore_'+side, 'hand_'+side]:
        pivot, objs = parts[key]

        def reach(y):
            return s*np.interp(y, [265, 422, 547], [0, 8, 26])
        parts[key] = ((pivot[0]+reach(pivot[1]), *pivot[1:]), objs)
        for points, *_ in objs:
            points[:, 0] += reach(points[:, 1])


def shield():
    part('shield', (154, 488, -12))
    # Curved face in a tilted local frame, with raised leaf inlay.
    normal = unit(np.array([.885, .11, -.45]))
    u = unit(np.cross([0, 1, 0], normal))
    v = unit(np.cross(normal, u))
    center = np.array([225, 490, -46])
    sweep([(157, 488, -12, 18), (186, 488, -19, 15), (203, 490, -32, 21)], DEEP, 10, 2, (0, 1, 0))

    def p(x, y, d=0):
        return center+u*x+v*y+normal*(d-25*(x/79)**2-8*(y/106)**2)
    rim = [(0, -104), (15, -94), (37, -83), (63, -77), (77, -52), (77, -28),
           (73, 4), (66, 31), (52, 58), (31, 83), (0, 109)]
    rim = rim+[(-x, y) for x, y in rim[-2:0:-1]]
    # Winding at front is determined by radial direction and contour orientation.
    grid = [[p(x*r, y*r, d) for x, y in rim]
            for r, d in [(0, -21), (.62, -21), (.97, -21), (1, -19), (1, -2),
                         (.98, 1), (.92, 1), (.89, -1), (.87, .5), (.85, 0),
                         (.65, 0), (.43, 0), (.2, 0), (0, 0)]]
    patch(grid, BLUE, True, flip=True, stripe=[
        DEEP, DEEP, OCHRE, GOLD, SHINE, WHITE, GOLD, SHINE, GOLD, BLUE, BLUE, BLUE, BLUE])
    for s in (-1, 1):
        stations = [(s*1, 21, 3), (s*10, 4, 10), (s*25, -9, 13), (s*39, -20, 8), (s*49, -26, .2)]
        path = [(*p(x, y, 4), w, 2) for x, y, w in stations]
        leaf(path, WHITE, normal)
    sweep([(*p(0, y, 4), w) for y, w in [(16, 3), (28, 2.7), (44, 2), (55, .4)]], WHITE, 6, 1, normal)
    for s in (-1, 1):
        leaf([(*p(s*x, y, 4), w, 1.8) for x, y, w in [(1, -47, .3), (7, -57, 4), (16, -60, .4)]],
             GOLD, normal)


def face(iris=('263c79', '284997', '6cdfff', '223768')):
    part('head', (0, 221, 0))
    material(FACE)
    # Width and depth of the face, including the offset chin and forehead.
    profile = np.array([
        (56, 9, 14, 0), (64, 35, 35, 0), (78, 48, 53, 0),
        (94, 56, 60, 0), (106, 59, 63, -2), (124, 60, 63, -2),
        (138, 59, 61, -3), (151, 57, 60, -3), (161, 56, 57, -5),
        (170, 52, 53, -9), (178, 48, 47, -13), (186, 40, 36, -23),
        (192, 29, 26, -31), (200, 15, 14, -39), (204, 2, 3, -47)])

    def front(x, y, offset=0):
        w, d, z = (np.interp(y, profile[:, 0], s) for s in profile.T[1:])
        return z-d*sqrt(max(0, 1-(x/w)**2))-offset

    def skin_color(u, i, pos):
        x, y, z = pos
        f = exp(-((abs(x)-36)/17)**2-((y-165)/10)**2) if z < 0 else 0
        return blend(SKIN, 'ff917b', .54*f)
    loft(profile, skin_color, 40)
    for s in (-1, 1):
        oval((s*55, 160, -7), (12, 16, 10), SKIN, 12, 8)
        oval((s*60, 160, -15), (6, 10, 4), 'f39f89', 9, 6)

        def cpath(points, c, off=3, n=6):
            sweep([(s*x, y, front(x, y, off), r) for x, y, r in points], c, n)

        def disc(cx, cy, w, h, off, col):
            levels = [0, .42, .86, 1.]
            grid = []
            for t in levels:
                row = []
                for a in np.arange(18)*TAU/18:
                    x = cx+w*t*sin(a)
                    y = cy-h*t*cos(a)
                    row.append((s*x, y, front(x, y, off+.6*(1-t*t))))
                grid.append(row)
            patch(grid, col, True, flip=s > 0)
        # Almond-shaped sclera framed by a tapered lash and a fine lower contour.
        poles = smooth([(10, 149, 150), (15, 141, 155), (24, 137, 159),
                        (33, 137, 159), (40, 141, 155), (44, 146, 149)], 3)
        grid = []
        for t in np.linspace(0, 1, 4):
            row = []
            for x, y0, y1 in poles:
                y = y0+t*(y1-y0)
                row.append((s*x, y, front(x, y, 1.5)))
            grid.append(row)
        material(EYE)
        patch(grid, 'fffafa', flip=s < 0)
        material(LASH)
        cpath([(10, 150, .3), (15, 141, 1.4), (24, 137, 1.9), (35, 137, 2.4),
               (42, 141, 2.4), (46, 139, .1)], '713f39', 2.8)
        cpath([(40, 141, 1.6), (44, 145, 1.1), (44, 149, .3)], '703934', 3)
        cpath([(37, 139, 1.4), (41, 137, 1.1), (44, 134, .1)], '663332', 3.1)
        material(LOWER)
        cpath([(13, 153, .2), (20, 158, .55), (27, 159, .7), (35, 158, .6), (41, 154, .3)],
              'bd7363', 2.1, 5)
        material(FACE)
        cpath([(13, 132, .25), (22, 126, .95), (31, 125, 1.25), (42, 129, .25)], RUSSET, 2.3)
        cpath([(15, 139, .15), (25, 134, .55), (35, 134, .2)], 'ed9c8b', 2.1, 4)
        material(IRIS)
        disc(25, 148.5, 9.1, 11.2, 2.8, iris[0])
        disc(25, 148.5, 8.1, 10.6, 3.6, lambda u, i, p:
             blend(iris[1], iris[2], min(1, max(0, (p[1]-144)/14))))
        disc(25, 146.6, 4.3, 7.1, 4.5, iris[3])
        disc(25-s*3.2, 143.2, 2.1, 2.5, 5.5, 'ffffff')
        disc(25+s*4.3, 151.6, 1.35, 1.45, 5.3, 'c4fbff')
        disc(25-s*2.5, 154.7, 1.5, 1, 5.4, '8beaff')
        material(FACE)
        for j in range(3):
            x = 33+j*4
            cpath([(x+1, 164, .22), (x-1, 166, .4), (x-2, 167, .1)], 'f99b8e', 1.8, 4)
    # Tiny modeled nose and upturned smile.
    loft([(153, 1, 1, -61), (160, 2.2, 3, -62), (165, 3, 3.6, -63), (168, 2, 2, -62)],
         lambda u, i, p: SKIN if i < 3 else 'edab93', 9)
    oval((0, 164, -66.2), (.95, 1, .55), 'fff5df', 7, 5)
    sweep([(x, y, front(x, y, 1.2), r, .7) for x, y, r in [
        (-12, 179, .4), (-9, 181, .95), (-4, 182, .75), (0, 182.2, .7),
        (5, 182, .75), (10, 180.7, .92), (12, 179, .2)]], '9c413b', 6)
    oval((0, 184.5, -60), (2.4, .65, .65), 'fff5ea', 8, 5)


def lock(path, hint=(0, 0, -1), tone=0, steps=3, n=10):
    """Ribbon-like locks with a painted longitudinal sheen and dark edge."""
    def col(u, i, p):
        edge = (.5-.5*cos(TAU*u))**.74
        value = (.015+tone+.15*cos(.019*p[1]+tone)-.48*edge +
                 .28*exp(-((p[1]-84)/7)**2)+.20*exp(-((p[1]-256)/17)**2)
                 + .19*exp(-((u-.09)/.049)**2))
        return blend(CHESTNUT, HONEY, value*1.7) if value >= 0 else \
            blend(CHESTNUT, '8a4435', min(1, -value*2.2))
    sweep(path, col, n, steps, hint)


def ribbon(s):
    # Looped bows and two independently curved tails, visible in front and behind.
    anchor = np.array([s*70, 106, 18])

    def strip(path):
        arr = smooth(path, 2)
        rows = []
        for i, (x, y, z, w) in enumerate(arr):
            t = i/(len(arr)-1)
            row = []
            for u in np.linspace(-1, 1, 7):
                split = 6*(1-abs(u))*t**8
                row.append(anchor+[s*(x+u*w), y-split, z+3*cos(2*pi*u+t)])
            rows.append(row)
        P = np.asarray(rows)
        def color(u, i, p): return blend(DEEP, SKY, .26+.26*cos(TAU*u)+.20*sin(i*.9))
        patch(P, color, flip=s < 0)
        patch(P+[0, 0, 1.7], color, flip=s > 0)
        for k in [0, -1]:
            sweep([(*p, .9) for p in P[:, k]], BLUE, 5, 1)
    strip([(0, 1, 0, 4), (13, 26, 6, 9), (18, 49, 11, 9), (27, 73, 9, 9)])
    strip([(0, 1, -4, 4), (5, 24, -6, 7), (3, 42, -8, 7), (4, 65, -10, 7)])
    for sign in [-1, 1]:
        # Two folded, broad loops viewed from the side of the head.
        loftgrid = []
        for t in np.linspace(0, 1, 9):
            q = pi*t
            row = []
            for u in np.linspace(-1, 1, 7):
                row.append(anchor+[s*(6+25*sin(q)+u*(3+7*sin(q))),
                                   4+33*sin(q)-u*9*sin(q),
                                   sign*(9+12*sin(q))*sin(q)+9*sin(2*q)+2*u])
            loftgrid.append(row)
        patch(loftgrid, lambda u, i, p: blend(BLUE, SKY, .34*cos(TAU*u)+.14*sin(i)),
              flip=(s*sign) > 0)
    oval(anchor, (10, 11, 12), DEEP, 12, 7)


def coiffure():
    material(HAIR)
    # A shaped hairline cuts back from the forehead and falls to the nape.
    grid = []
    for t in np.linspace(.025, 1, 12):
        row = []
        for a in np.arange(36)*TAU/36:
            ang = t*(1.08+1.23*(1-cos(a))*.5+.36*abs(sin(a)))
            r = 1+.019*cos(13*a)*sin(ang)
            row.append((r*71*sin(ang)*sin(a), 129-79*cos(ang),
                        6-r*80*sin(ang)*cos(a)))
        grid.append(row)
    patch(grid, lambda u, i, p: blend(RUSSET, CHESTNUT, .78+.16*cos(TAU*u*13)), True)
    for s in [-1, 1]:
        # Face framing layers and pointed curtain bangs.
        def side(path, hint=(0, 0, -1), tone=0, n=12):
            lock([(s*x, y, z, r, d) for x, y, z, r, d in path],
                 (s*hint[0], hint[1], hint[2]), tone, n=n)
        side([(1, 74, -55, 9, 7), (13, 70, -60, 15, 7), (26, 82, -63, 18, 8),
              (36, 105, -63, 17, 9), (47, 127, -61, 14, 8), (60, 140, -56, 10, 5),
              (71, 148, -53, 5, 3), (81, 147, -52, .25, .2)], tone=.02)
        side([(6, 76, -65, 1, 1), (19, 75, -70, 1.7, 1), (30, 90, -71, 2, 1),
              (40, 119, -71, 1.35, 1), (51, 137, -64, .25, .1)], tone=.20, n=7)
        side([(3, 70, -53, 5, 3), (12, 78, -64, 8, 4), (17, 96, -69, 10, 4),
              (19, 113, -69, 7, 3), (17, 121, -69, 3, 2), (12, 130, -70, .2, .2)], tone=.12)
        side([(2, 57, -22, 8, 6), (19, 57, -35, 15, 7), (39, 69, -40, 18, 7),
              (55, 94, -46, 16, 8), (64, 119, -39, 14, 6), (78, 136, -34, 6, 3),
              (83, 135, -28, .25, .1)], (.5, 0, -1), -.06)
        side([(41, 106, -45, 10, 8), (52, 138, -39, 10, 7), (52, 151, -40, 8, 6),
              (47, 163, -43, 5, 3), (40, 168, -48, .2, .1)], (.3, 0, -1))
        side([(58, 121, -24, 10, 7), (63, 155, -19, 10, 6), (59, 184, -26, 9, 6),
              (55, 205, -34, 7, 5), (46, 220, -43, .3, .2)], (.6, 0, -1), -.10)
        side([(55, 130, 4, 15, 10), (65, 164, 8, 16, 11), (76, 192, 6, 13, 8),
              (94, 216, 3, 8, 7), (105, 237, 10, 5, 4), (100, 256, 20, .2, .1)],
             (1, 0, -1), -.02)
        side([(49, 93, -47, 4, 4), (60, 116, -41, 8, 6), (65, 135, -25, 8, 5),
              (61, 155, -5, 2, 2)], (.85, 0, -1), -.08)
        # Hair combed back from the temples to a V above the central locks.
        for k in range(4):
            side([(2, 53+k*2, -13+k*9, 6, 4),
                  (13+k*9, 51+2*k, 8+k*2, 13, 6),
                  (23+k*11, 66+6*k, 50-7*k, 15, 7),
                  (29+k*10, 90+9*k, 74-10*k, 15, 8),
                  (18+k*11, 110+10*k, 85-7*k, 14, 7),
                  (5+k*13, 138+10*k, 87-4*k, 5, 4)],
                 (.4, 0, 1), -.08+.028*k, 10)
        side([(64, 87, 27, 12, 11), (67, 101, 46, 14, 9), (49, 115, 71, 14, 7),
              (27, 129, 84, 11, 7), (5, 138, 89, 8, 5), (0, 141, 91, 2, 1)],
             (.43, .08, 1), .01)
        side([(66, 112, 22, 11, 7), (57, 133, 56, 13, 7), (33, 147, 81, 12, 7),
              (10, 151, 91, 8, 6), (-7, 160, 91, .2, .2)], (.35, .2, 1), -.07)
        # Paired twisted half-buns.
        oval((s*72, 98, 20), (17, 19, 22), RUSSET)
        for k in range(3):
            side([(60, 100, 0+10*k, 5, 5), (66, 88, 4+10*k, 8, 8),
                  (78, 85+6*k, 10+10*k, 9, 8), (87, 97+5*k, 7+12*k, 8, 7),
                  (82, 105+3*k, 12+14*k, 6, 6), (69, 105, 11+12*k, 2, 2)],
                 (.55, -.2, -1), .08*k, 9)
        material(BOW)
        ribbon(s)
        material(HAIR)

    part('hair', (0, 171, 56))
    material(HAIR)
    # Back locks can swing as a group relative to the head. Their tapered,
    # overlapping silhouettes keep the hair full without a solid rear slab.
    for s in [-1, 1]:
        def back(path, tone=0, n=11):
            lock([(s*x, y, z, r, d) for x, y, z, r, d in path], (.32*s, 0, 1), tone, n=n)
        back([(24, 125, 49, 30, 19), (25, 166, 56, 39, 23), (29, 212, 62, 37, 24),
              (34, 258, 78, 36, 21), (28, 297, 94, 27, 14), (10, 327, 94, 8, 6),
              (-10, 333, 90, .2, .1)], -.21)
        back([(55, 106, 26, 11, 12), (60, 158, 27, 20, 21), (60, 197, 43, 21, 23),
              (74, 242, 60, 22, 20), (79, 282, 74, 15, 12), (71, 314, 82, 8, 6),
              (55, 329, 82, .15, .15)], -.06)
        back([(52, 120, 40, 11, 8), (64, 171, 55, 12, 10), (78, 209, 59, 14, 10),
              (94, 239, 52, 10, 7), (101, 266, 53, 7, 5), (95, 289, 64, 4, 3),
              (82, 299, 80, .2, .2)], .06)
        back([(40, 125, 67, 12, 8), (47, 162, 79, 18, 12), (49, 194, 89, 18, 12),
              (40, 229, 102, 17, 10), (21, 262, 109, 14, 9), (15, 283, 105, 8, 6),
              (21, 303, 105, .2, .2)], .02)
        back([(44, 185, 78, 11, 9), (59, 223, 84, 17, 11), (62, 259, 100, 15, 12),
              (53, 291, 109, 14, 12), (44, 312, 112, 6, 4), (46, 330, 101, .3, .3)], -.05)
        back([(56, 157, 60, 5, 4), (64, 200, 72, 7, 4), (76, 229, 80, 6, 3),
              (79, 248, 87, 4, 3), (74, 269, 94, .1, .1)], .20, 7)
        back([(64, 173, 57, 1, 1), (79, 213, 73, 3, 2), (102, 243, 60, 3.7, 2.9),
              (113, 264, 48, 2.5, 2), (110, 281, 50, 1.3, 1), (99, 292, 57, .1, .1)], .12, 8)
        back([(46, 128, 65, 1, 1), (59, 170, 73, 4, 3), (61, 199, 90, 4, 3),
              (51, 226, 107, 3, 2), (36, 249, 112, .1, .1)], .10, 7)
        back([(51, 213, 81, 1, 1), (65, 240, 86, 3, 3), (74, 273, 107, 4.5, 3),
              (62, 299, 116, 3.3, 2), (55, 318, 109, 1.8, 1),
              (60, 331, 105, .1, .1)], -.09, 7)
    lock([(-6, 129, 77, 15, 8), (-19, 166, 90, 22, 12), (-9, 201, 101, 23, 14),
          (14, 236, 117, 20, 10), (27, 256, 119, 12, 7), (27, 278, 120, 4, 4),
          (18, 288, 120, .2, .2)], (0, 0, 1), .07)
    lock([(14, 129, 76, 16, 10), (20, 164, 86, 22, 14), (12, 199, 93, 26, 13),
          (-13, 226, 105, 21, 10), (-22, 250, 113, 19, 11), (-16, 277, 118, 21, 13),
          (6, 305, 123, 14, 10), (16, 331, 118, 6, 5), (12, 344, 114, .2, .1)], (0, 0, 1), -.04)
    lock([(25, 209, 86, 9, 5), (37, 249, 108, 13, 8), (29, 284, 128, 19, 11),
          (12, 307, 138, 18, 10), (1, 329, 133, 12, 8), (-3, 347, 122, 7, 4),
          (-13, 358, 114, .2, .1)], (0, 0, 1), .07)
    lock([(-40, 244, 106, 6, 4), (-31, 275, 107, 13, 9), (-31, 305, 111, 12, 10),
          (-37, 326, 106, 6, 4), (-32, 343, 105, .1, .1)], (0, 0, 1), .04)
    lock([(21, 199, 104, 1, 1), (5, 208, 113, 4, 3), (-20, 231, 116, 5, 4),
          (-26, 250, 125, 3.6, 3), (-5, 287, 131, .1, .1)], (0, 0, 1), .08, 3, 8)
    lock([(14, 263, 118, 1, 1), (18, 282, 137, 5, 4), (7, 299, 146, 4, 3),
          (-9, 319, 140, 3, 2), (-13, 341, 130, 2, 1), (-21, 350, 120, .1, .1)], (0, 0, 1), .18, 3, 8)


def model():
    parts.clear()
    costume()
    skirt()
    for s in (-1, 1):
        limbs(s)
    shield()
    face()
    coiffure()


def game(p, normal=False):
    v = np.array(p, dtype=float)
    if not normal:
        v = (v-[0, 944, 0])*SCALE
    return v*[-1, -1, 1]


def compile_model():
    for name, (pivot, pieces) in parts.items():
        verts, indices = [], []
        offset = 0
        for p, n, col, ix, tag in pieces:
            V = np.empty(len(p), dtype=[('pos', '<3f4'), ('norm', '<3f4'), ('rgba', '4u1')])
            V['pos'] = game(p)
            V['norm'] = game(n, True)
            V['rgba'][:, :3] = np.rint(col).clip(0, 255)
            V['rgba'][:, 3] = tag
            verts.append(V)
            indices.append((ix+offset).astype('<u4'))
            offset += len(p)
        V = np.concatenate(verts)
        F = np.concatenate(indices)
        assert F.max() < len(V) and np.isfinite(V['pos']).all()
        assert np.allclose(np.linalg.norm(V['norm'], axis=1), 1, atol=1e-5)
        assert V.itemsize == 28
        yield name, game(pivot), V, F


def write_model(output):
    output.parent.mkdir(exist_ok=True)
    vcount = tcount = 0
    data = bytearray(struct.pack('<4sI', b'RMG1', len(parts)))
    for name, pivot, V, F in compile_model():
        vcount += len(V)
        tcount += len(F)
        print(f'{name:8} {len(V):5} vertices {len(F):5} faces @', pivot.round(3))
        data += struct.pack('<24s3fII', name.encode('ascii'), *pivot, len(V), F.size)
        data += V.tobytes()+F.tobytes()
    output.write_bytes(data)
    print(output, len(parts), 'parts', vcount, 'vertices', tcount, 'triangles', len(data), 'bytes')


def build():
    model()
    write_model(ROOT/'assets'/'hero.mesh')


if __name__ == '__main__':
    build()
