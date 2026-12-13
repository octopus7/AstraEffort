"""Pale coursed stone, staggered voussoirs, and timber gates."""
from math import sin, cos, sqrt, pi, tau
from random import Random

from mesh import (Mesh, UP, FRONT, rgb, palette, scale, add, sub, mix, ring, unit,
                  box, cross, tube)

STONE = [rgb(c) for c in (0xDBC8B4, 0xE6D5C0, 0xEBDBCB, 0xF2E5D1, 0xF5E8D3)]
MORTAR = rgb(0xAC9D92)
IRON = rgb(0x544D48)
WOOD = [rgb(c) for c in (0x6B4A37, 0x845D41, 0x9D7751)]
LICHEN = rgb(0xB3B15F)


def ashlar(m, rng, origin, axis, w, h, bevel, radius=None, moss=False):
    """One chipped stone veneer over a darker continuous mortar layer."""
    hue = palette(STONE, rng.uniform(.01, .97))
    gap = .011
    chamfer = [rng.uniform(.019, .064) for _ in range(4)]
    depth = rng.uniform(.006, .034)

    def loop(inset, d):
        b, t = inset, h-inset
        l, r = inset-w*.5, w*.5-inset
        a1, a2, a3, a4 = chamfer
        outline = [(l+a1, b), (r-a2, b), (r, b+a2), (r, t-a3),
                   (r-a3, t), (l+a4, t), (l, t-a4), (l, b+a1)]
        positions, colors, normals = [], [], []
        for x, y in outline:
            if radius:
                normal = ring(axis+x/radius)
                pt = add(origin, ring(axis+x/radius, radius+d, y))
            else:
                normal = (0, 0, axis)
                pt = add(origin, (x, y, axis*d))
            shade = rng.uniform(.964, 1.015) + .053*(y/h-.5)
            col = scale(hue, shade)
            if moss and y < h*.45:
                col = mix(col, LICHEN, rng.uniform(.32, .81))
            positions.append(pt)
            colors.append(col)
            normals.append(normal)
        return positions, colors, normals

    inside, c, normals = loop(gap+bevel, depth+bevel)
    outside, _, _ = loop(gap, -.04)
    front = ring(axis) if radius else (0, 0, axis)
    m.face(inside, None, front, normals, c)
    for j in range(8):
        k = (j+1) % 8
        top = (j == 4)
        brightness = .93 if top else .84
        pts = [inside[j], outside[j], outside[k], inside[k]]
        ns = [normals[j]]*2+[normals[k]]*2
        soften = unit((sum(q[0] for q in ns), (2.4 if top else -1.5 if not j else 0),
                       sum(q[2] for q in ns)))
        edge = [c[j], scale(c[j], brightness), scale(c[k], brightness), c[k]]
        m.face(pts, None, front, [soften]*4, edge)


def lathe(m, x, profile, segments=40):
    """Solid circular courses, molded coping and flared footing."""
    for (y0, r0, c), (y1, r1, _) in zip(profile, profile[1:]):
        for j in range(segments):
            a = j*tau/segments
            b = (j+1)*tau/segments
            cs = []
            ps = []
            ns = []
            for angle, y, r in [(a, y0, r0), (b, y0, r0), (b, y1, r1), (a, y1, r1)]:
                ps.append(add((x, 0, 0), ring(angle, r, y)))
                ns.append(unit(ring(angle, y1-y0, r0-r1)))
                cs.append(c)
            if r1 == 0:
                ps.pop()
            m.face(ps, c, ns[0], ns)


def sector(m, x, a, arc, y, h, inner, outer, color):
    """Short annular wedge used for the parapet."""
    arc -= .004
    def point(ang, r, height):
        return add((x, height, 0), ring(ang, r))
    angles = [a+arc*(i/2-.5) for i in range(3)]
    for j in (0, 1):
        start, end = angles[j:j+2]
        for r, sign in [(outer, 1), (inner, -1)]:
            ns = [ring(start, sign), ring(end, sign)]*2
            ps = [point(t, r, v) for v in (y, y+h) for t in (start, end)]
            cs = [scale(color, .86)]*2 + [color]*2
            m.face([ps[i] for i in (0, 1, 3, 2)], None, ns[0],
                   [ns[i] for i in (0, 1, 3, 2)], cs)
        m.face([point(start, outer, y+h), point(end, outer, y+h),
                point(end, inner, y+h), point(start, inner, y+h)], color, UP)
    for angle, sign in [(angles[0], -1), (angles[-1], 1)]:
        m.face([point(angle, inner, y), point(angle, outer, y),
                point(angle, outer, y+h), point(angle, inner, y+h)],
               scale(color, .91), ring(angle+sign*pi*.5))


def radial_box(m, x, y, theta, radius, w, h, d, col):
    """Raised tower detail aligned to the cylinder."""
    points = [add((x, y, 0), add(ring(theta, radius+i*d*.5), ring(theta+pi/2, j*w*.5, k*h*.5)))
              for i in (-1, 1) for k in (-1, 1) for j in (-1, 1)]
    for face in ((4, 5, 7, 6), (1, 3, 7, 5), (0, 4, 6, 2), (2, 6, 7, 3), (0, 1, 5, 4)):
        m.face([points[i] for i in face], col)


def turret(m, rng, x=0, height=15.2):
    r = 2.21 if height > 14 else 2.06
    top = height-1.25
    main = top-.67
    n = 15 if height > 14 else 13
    rows = 18 if height > 14 else 13
    dy = (main-1.08)/rows
    pitch = tau/n
    lathe(m, x, [(-.45, r+.43, scale(LICHEN, .87)), (.12, r+.43, LICHEN),
                 (.24, r+.4, STONE[1]), (.38, r+.4, STONE[2]), (1.02, r+.12, STONE[4]),
                 (1.08, r+.09, MORTAR), (1.08, r-.03, MORTAR), (main, r-.03, STONE[0]),
                 (main, r+.12, STONE[3]), (main+.13, r+.17, MORTAR),
                 (main+.39, r+.17, STONE[3]), (main+.39, r+.44, STONE[2]),
                 (top-.055, r+.44, STONE[4]), (top, r+.4, STONE[1]), (top, 0, STONE[1])])
    for row in range(rows):
        y = 1.08+dy*row
        for j in range(n):
            ashlar(m, rng, (x, y, 0), pitch*(j+.5*(row%2)), r*pitch, dy,
                   .023, radius=r, moss=row == 0)
    # Colored stones at the footing distinguish separate courses.
    for j in range(n):
        sector(m, x, j*pitch, pitch, .12, .27, r+.32, r+.418, mix(
            palette(STONE, rng.random()), LICHEN, rng.uniform(.29, .72)))
    for j in range(16):
        radial_box(m, x, main+.14, j*tau/16, r+.17, .32, .52, .31, STONE[1+j%2])
        sector(m, x, j*pi/8, pi/8, top, .58, r-.16, r+.34, palette(STONE, rng.random()))
        if j%2 == 0:
            sector(m, x, j*pi/8, pi/8*.87, top+.58, .67, r-.155, r+.33,
                   palette(STONE, rng.uniform(.2, .97)))
    # Narrow, recessed-looking dark glass and projecting stone sills.
    for level in range(3 if height > 14 else 2):
        y = 1.08+(3+level*5)*dy
        for j in range(4):
            a = j*pi*.5+(.1 if level%2 else -.48)
            radial_box(m, x, y, a, r+.058, .235, 1.23, .034, rgb(0x84796C))
            radial_box(m, x, y-.018, a, r+.08, .157, 1.17, .02, rgb(0x373537))
            radial_box(m, x, y-.64, a, r+.078, .34, .115, .15, STONE[3])


def rampart(m, rng, width, height, depth, door=False):
    d = depth*.5
    n = round(width/1.12)
    rows = max(4, round((height-1.10)/.706))
    pitch = width/n
    dy = (height-1.17)/rows
    wallcolor = palette(STONE, .43)
    box(m, (0, (height-1.52)*.5, 0), (width, height-.82, depth-.06), MORTAR)
    box(m, (0, .13, 0), (width, .62, depth+.08), mix(wallcolor, LICHEN, .31))
    box(m, (0, height-.97, 0), (width, .25, depth+.18), STONE[1])
    box(m, (0, height-.775, 0), (width, .17, depth+.29), STONE[3])
    for sign in (-1, 1):
        for i in range(rows):
            y = i*dy
            for j in range(n+i%2):
                x0, x1 = (j-(i%2)*.5)*pitch, (j+1-(i%2)*.5)*pitch
                x0, x1 = max(0, x0), min(width, x1)
                x = (x0+x1-width)*.5
                if door and abs(x)+.5*pitch<2 and y+dy<3.64:
                    continue
                ashlar(m, rng, (x, y, d*sign), sign, x1-x0, dy, .026, moss=i == 0)
    count = round(width/1.56)
    for i in range(count):
        x = (i+.5)*width/count-width*.5
        box(m, (x, height-.35, d-.295), (.76, .70, .64), palette(STONE, rng.random()))
        if not door:
            box(m, (x, height-.35, .295-d), (.76, .70, .64), palette(STONE, rng.random()))
        for sign in (-1, 1):
            box(m, (x, height-1.3, d*sign), (.38, .39, .237), STONE[i%3])


def arch_gate(m, rng, d, front):
    """Timber double door beneath an arch built from tapering stones."""
    axis = (0, 0, front)
    base = 2.61
    r = 1.98
    y = base
    # Inset dark reveal, then individually toned planks cut to arch height.
    shell = [(-r, -.21), (r, -.21)] + [(cos(a*pi/24)*r, y+sin(a*pi/24)*r) for a in range(25)]
    m.face([(x, h, front*(d+.09)) for x, h in shell], rgb(0x372B26), axis)
    for j in range(12):
        x0 = r*(j/6-1)+.012
        x1 = r*((j+1)/6-1)-.012
        z = (d+.118+rng.uniform(0, .006))*front
        pts = [(x0, -.2, z), (x1, -.2, z)]
        for x in (x1, x0):
            pts.append((x, base+sqrt(r*r-x*x)-.06, z))
        wood = palette(WOOD, rng.uniform(.15, .87))
        m.face(pts, None, axis, colors=[scale(wood, k) for k in (.67, .83, 1, 1.05)])
    for side in (-1, 1):
        for j in range(5):
            box(m, (side*(r+.257), (j+.48)*base*.2, front*(d+.155)),
                (.575 if j == 0 else .54, base*.2-.014, .33),
                palette(STONE, rng.uniform(.27, 1)))
        box(m, (side*(r+.257), base-.061, front*(d+.18)), (.68, .21, .41), STONE[3])
        for y in (.69, 2.87):
            box(m, (side*(r*.52), y, (d+.174)*front), (r*.84, .176, .097), IRON)
            for k in range(4):
                box(m, (side*(.297+k*.469), y, (d+.23)*front),
                    (.062, .064, .041), rgb(0xC9BBA3))
        x = side*.255
        box(m, (x, 1.737, front*(d+.205)), (.15, .218, .123), IRON)
        path = [(x+.145*sin(tau*k/12), 1.58+.145*cos(tau*k/12), front*(d+.271))
                for k in range(13)]
        tube(m, path, [.036]*13, [rgb(0xA7987C)]*13, 5)
    for j in range(11):
        a, b = j*pi/11+.005, (j+1)*pi/11-.005
        z = d+.313+(.06 if j == 5 else 0)
        outer, inner = (r+.61, r-.105) if j == 5 else (r+.52, r-.016)
        profile = [(cos(t)*rad, base+sin(t)*rad) for t, rad in
                   [(a, outer), (b, outer), (b, inner), (a, inner)]]
        pts = [(x, y, z*front) for x, y in profile]
        c = palette(STONE, rng.uniform(.34, 1))
        m.face(pts, None, axis, colors=[c, c, scale(c, .8), scale(c, .88)])
        for k in range(4):
            p, q = pts[k], pts[(k+1)%4]
            mid = mix(p, q, .5)
            m.face([p, q, (q[0], q[1], front*d), (p[0], p[1], front*d)],
                   scale(c, .82), (mid[0], mid[1]-base, 0) if k==0 else
                   (-mid[0], base-mid[1], 0))


def stairs(m, side, width, y, start, length):
    n = 21
    for i in range(n):
        h = y*(i+1)/n
        z = start-length+length*(i+.5)/n
        box(m, (side*3.25, (h-.22)*.5, z), (width, h+.22, length/n),
            STONE[i%3], False)
        box(m, (side*3.25, h, z-.024), (width, .07, length/n+.025), STONE[3])
        for edge in (-1, 1):
            box(m, (side*3.25+edge*width*.5, (h+.16)*.5, z), (.24, h+.52, length/n),
                STONE[(i+1)%3], False)


def architecture(name):
    m = Mesh(name)
    rng = Random(41443)
    if name == "tower":
        turret(m, rng)
    elif name == "gate":
        rampart(m, rng, 10.82, 6.92, 3.21, True)
        for side in (-1, 1):
            turret(m, rng, side*5.5, 12)
            arch_gate(m, rng, 3.21/2, side)
            stairs(m, side, 1.31, 6.2, -1.69, 3.87)
    else:
        rampart(m, rng, 8., 6.6, 1.31)
    return m
