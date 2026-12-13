"""Grown crowns, tapered forks, understory plants and individual wildflowers."""
from math import sin, cos, tau, pi, sqrt
from random import Random
from mesh import Mesh, UP, FRONT, dot, add, sub, mix, scale, unit, cross, ring, rgb, palette, tube

# Dense shaded bottoms cool toward blue green. The topmost leaf tips catch lime light.
LEAF = [rgb(c) for c in (0x226C59, 0x257F50, 0x349D42, 0x6DBA3C, 0x9EDB49, 0xC7EE5D, 0xEEFA94)]
BARK = [rgb(c) for c in (0x5E392B, 0x8C5B39, 0x9D6D47, 0x795034, 0x5C422F)]


def blade(m, base, up, side, color, ridge=.15):
    mid = add(base, scale(up, .54))
    tip = add(base, up)
    normal = unit(cross(up, side))
    if normal[1] < 0:
        normal = scale(normal, -1)
    mid = add(mid, scale(normal, ridge*sqrt(dot(side, side))))
    m.face([base, add(mid, side), tip, sub(mid, side)], color, normal,
           colors=[scale(color, .76), color, scale(color, 1.08), color])


def spray(m, rng, pos, direction, radius, level, count=3):
    """Clustered leaf marks with a common surface normal, like a paint dab."""
    n = direction
    ref = UP if abs(n[1]) < .85 else FRONT
    u = unit(cross(ref, n))
    v = unit(cross(n, u))
    phase = rng.random()*tau
    root = add(pos, scale(n, radius*.51))
    for i in range(count):
        a = phase + tau*(i+rng.uniform(-.2, .2))/count
        d = add(scale(u, sin(a)), scale(v, cos(a)))
        side = scale(unit(cross(n, d)), radius*.27)
        length = rng.uniform(.55, .87)
        mid = add(root, scale(add(scale(d, length*.65), scale(n, .38)), radius))
        end = add(root, scale(add(scale(d, length), scale(n, .45)), radius))
        color = palette(LEAF, level+rng.uniform(-.045, .086))
        m.face([root, sub(mid, side), end, add(mid, side)], None, n, [n]*4,
               [scale(color, .88), color, scale(color, 1.06), color])


def crown(m, rng, center, size, level, sides, layers, growth=None):
    """Rounded, scalloped leaf clump with gently warped bands and tip sprays."""
    rx, ry, rz = size
    rings = []
    phase = rng.uniform(0, tau)

    def sample(p):
        x, y, z = p
        jitter = rng.uniform(.92, 1.13)
        normal = unit((x, y*1.13, z))
        if growth is not None:
            normal = unit(mix(normal, growth, .32))
        color = palette(LEAF, level + y*(.12 if growth else .23) + rng.uniform(-.06, .054))
        return (add(center, scale((rx*x, ry*y, rz*z), jitter)),
                normal, color)

    for layer in range(layers+2):
        if layer == 0 or layer == layers+1:
            rings.append([sample((0, (-1 if layer == 0 else 1), 0))]*sides)
        else:
            angle = pi*(layer/(layers+1)-.5)
            radius = cos(angle)**.72
            rings.append([sample(ring((j+.45*(layer % 2))*tau/sides+phase, radius,
                                      sin(angle)+rng.uniform(-.10, .10)))
                          for j in range(sides)])

    def tri(a, b, c):
        pts, normals, colors = zip(a, b, c)
        out = add(add(normals[0], normals[1]), normals[2])
        m.face(pts, None, out, normals, colors)

    for j in range(sides):
        k = (j+1) % sides
        for step in range(len(rings)-1):
            low, high = rings[step:step+2]
            if step:
                tri(low[j], low[k], high[j])
            if step < layers:
                tri(high[j], low[k], high[k])

def leaf_mass(m, rng, center, size, level, detail=1):
    """Layer several unevenly spaced secondary lobes around each branch tip."""
    rx, ry, rz = size
    high = detail == 2
    crown(m, rng, center, size, level, 9 if high else 6, 3 if high else 2)
    count = (4, 6, 12)[detail]
    offset = rng.random()*tau
    for i in range(count):
        theta = offset+2.4*i+rng.uniform(-.22, .22)
        h = -.53+1.51*(i+.5)/count
        n = ring(theta, sqrt(1-h*h), h)
        r = rng.uniform(.70, .89)
        loc = add(center, (rx*r*n[0], ry*r*n[1], rz*r*n[2]))
        s = rng.uniform(.31, .54)
        col = level+h*.24+rng.uniform(-.06, .068)
        crown(m, rng, loc, (rx*s, ry*s, rz*s), col, 5, 2 if detail else 1, n)
        for k in range(2 if high else 1):
            outward = unit(add(n, ring(theta+(-1 if k else 1)*pi*.5, .58, rng.uniform(-.4, .6))))
            anchor = add(loc, (outward[0]*rx*s*.35, outward[1]*ry*s*.31, outward[2]*rz*s*.35))
            spray(m, rng, anchor, outward, min(rx, rz)*s*.66, col+.045+outward[1]*.071)


def tree(kind):
    m = Mesh(f"tree{kind}")
    rng = Random(251+kind)
    tall = kind == 2
    lod = kind == 3
    trunk_height = (0, 7.3, 8.58, 6.65)[kind]
    w = (.32 if tall else .38)
    n = 6 if lod else 9
    path = [(0, -.3, 0), (0, .17, 0), (-.06, .83, -.04), (.07, 2.76, .05),
            (-.11, trunk_height*.51, .15), (.17, trunk_height*.69, -.12),
            (.07, trunk_height*.84, .13), (.15, trunk_height, .12)]
    tube(m, path, [w*r for r in (1.95, 1.45, 1, .86, .75, .52, .33, .12)],
         [BARK[i] for i in (0, 1, 2, 2, 1, 3, 4, 4)], n, .54)
    for j in range(4 if lod else 6):
        a = j*tau/(4 if lod else 6) + rng.uniform(-.3, .3)
        root = rng.uniform(.88, 1.32)
        tube(m, [ring(a, .16, .84), ring(a, .48, .19), ring(a, root, -.09)],
             [.156, .186, .02], BARK[1:3]+[BARK[0]], 4 if lod else 6)

    def limb(base, tip, angle, thickness):
        d = ring(angle+pi*.5, rng.uniform(-.28, .28), rng.uniform(-.15, .11))
        elbow = add(add(mix(base, tip, .51), d), (0, -.10, 0))
        tube(m, [base, elbow, tip], [thickness, thickness*.66, .05],
             [BARK[1], BARK[3], BARK[4]], 4 if lod else 7, .5)
        if not lod:
            fork = add(add(mix(elbow, tip, .65), ring(angle+1.17, .57)), (0, .22, 0))
            tube(m, [elbow, fork], [thickness*.47, .048], [BARK[3], BARK[4]], 5)

    def tier(index, count, angle, radius, y, size, value):
        for j in range(count):
            a = angle+(j+rng.uniform(-.11, .11))*tau/count
            end = ring(a, radius*rng.uniform(.87, 1.09), y+rng.uniform(-.38, .39))
            limb(path[index], end, a, .212 if index == 3 else .155)
            leaf_mass(m, rng, end, scale(size, rng.uniform(.90, 1.09)),
                      value+rng.uniform(-.065, .075), 0 if lod else 2)

    if kind == 1:
        tier(3, 5, 1.42, 2.61, 4.63, (1.51, .84, 1.4), .40)
        tier(4, 4, 2.16, 1.53, 5.97, (1.55, 1.08, 1.46), .57)
        leaf_mass(m, rng, (.18, 7.17, 0), (1.64, 1.09, 1.52), .69, 2)
    elif kind == 2:
        tier(3, 5, 1.1, 1.62, 5.23, (1.15, 1.29, 1.25), .35)
        tier(4, 5, 1.68, 1.19, 6.83, (1.32, 1.36, 1.37), .50)
        leaf_mass(m, rng, (.13, 8.41, 0), (1.48, 1.19, 1.35), .63, 2)
    else:
        tier(3, 4, 1.4, 1.9, 4.72, (1.55, 1.22, 1.55), .39)
        tier(4, 3, 2.65, 1.28, 5.85, (1.67, 1.31, 1.49), .55)
        leaf_mass(m, rng, (.15, 6.67, .06), (1.82, 1.21, 1.51), .65, 0)
    return m


def bush():
    m = Mesh("bush")
    rng = Random(9912)
    for a, r, h, sz in [(0, 0, .72, .50), (1.5, .45, .47, .42), (3, .4, .44, .38),
                         (4.6, .43, .41, .42), (6, .37, .39, .40)]:
        pos = ring(a, r, h)
        tube(m, [ring(a, .06, -.08), pos], [.046, .021], [BARK[0], BARK[2]], 4)
        leaf_mass(m, rng, pos, (sz, sz*.89, sz*.91), .26+h*.37, 1)
        for _ in range(8):
            phi = rng.random()*tau
            theta = rng.uniform(-.47, 1.35)
            n = ring(phi, cos(theta), sin(theta))
            start = add(pos, scale(n, sz*.49))
            spray(m, rng, start, n, .185, .34+h*.32+n[1]*.21, 4)
    return m


def flowers(name, petals, flower_color):
    m = Mesh(name)
    rng = Random(petals*376)
    for i, (height, angle) in enumerate([(.25, 3.05), (.19, .85), (.215, 5.15)]):
        end = ring(angle, .101, height)
        start = ring(angle, .034, -.03)
        n = unit(add(UP, scale(FRONT, .17) if i == 0 else ring(angle, .55)))
        x = ring(angle + pi/2)
        z = cross(x, n)
        green = rgb(0x9CC946)
        tube(m, [start, end], [.007, .004], [rgb(0x58912B), green], 3)
        for j in (-1, 1):
            blade(m, mix(start, end, .33), ring(angle+j*1.24, .062, .084),
                  ring(angle+j*1.24+pi*.5, .018), green)
        radius = (.046 if name != "orange" else .051) * rng.uniform(.84, 1.15)
        inner = rgb(0xFEC33B) if name == "white" else rgb(0xD5781D)
        phase = rng.random()*tau

        def ray(t):
            return add(scale(x, cos(t)), scale(z, sin(t)))

        for j in range(petals):
            theta = j*tau/petals + phase
            axis, side = ray(theta), ray(theta+pi/2)
            w = radius*2.08/petals
            center = add(end, scale(axis, radius*.8))
            mid = add(center, scale(n, radius*(.12 if name == "white" else .31)))
            tip = add(mid, scale(axis, .24*radius))
            color = scale(flower_color, rng.uniform(.96, 1.06))
            m.face([end, add(mid, scale(side, w)), tip, sub(mid, scale(side, w))],
                   None, n, [n]*4, [mix(inner, color, .4), color, color, color])
        center = add(end, scale(n, .009))
        for j in range(5):
            p = add(end, scale(ray(j*tau/5), radius*.32))
            q = add(end, scale(ray((j+1)*tau/5), radius*.32))
            m.face([center, p, q], None, n, [n]*3, [rgb(0xFFFF72), inner, inner])
    return m
