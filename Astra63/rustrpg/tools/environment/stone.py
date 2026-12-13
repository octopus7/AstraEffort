"""Layered limestone outcrops, grassy lips and loose meadow stone."""
from math import cos, sin, tau
from random import Random

from mesh import Mesh, UP, add, sub, mix, scale, ring, unit, cross, dot, smooth, rgb, palette

CHALK = [rgb(c) for c in (0xAB9F9B, 0xCBBFC1, 0xDCD0C9, 0xEBDCD1, 0xF5E7D4)]
MOSS = [rgb(c) for c in (0x707C3B, 0x8EA938, 0xB4CF45, 0xC8DD5C)]


def outcrop(m, rng, base, radii, height, lean, detail, cap=True, boulder=False):
    """Use corresponding rings of unequal radii to create long vertical facets."""
    n = detail
    rx, rz = radii
    offset = rng.uniform(0, tau)
    directions = [(offset+(j+rng.uniform(-.16, .16))*tau/n, rng.uniform(.87, 1.10))
                  for j in range(n)]
    tilt = rng.uniform(0, tau)
    profile = [(-.14, .9), (.23, 1), (.64, .82), (.88, .51)] if boulder else [
        (-.12, 1.08), (.14, .98), (.41, .89), (.83, .83), (.975, .74)]
    bands = []
    hue = rng.uniform(-.09, .105)
    for i, (y, width) in enumerate(profile):
        band = []
        for j, (a, r) in enumerate(directions):
            s = width*r*rng.uniform(.90, 1.08)
            h = y + y*.073*cos(a-tilt) + rng.uniform(-.046, .045)
            point = add(base, add((rx*s*sin(a), h*height, rz*s*cos(a)), scale(lean, h)))
            nrm = unit(ring(a, 1, (i/len(profile))**3))
            value = hue + rng.uniform(-.095, .09) + (.32 if boulder else .41) + y*.34
            if i == 0:
                value -= .24
            elif i == len(profile)-1 and cap:
                value -= .07
            band.append((point, nrm, palette(CHALK, value)))
        bands.append(band)

    def tri(a, b, c, strength=.13):
        pts, ns, colors = zip(a, b, c)
        normal = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
        if dot(normal, add(ns[0], add(ns[1], ns[2]))) < 0:
            normal = scale(normal, -1)
        mult = rng.uniform(.947, 1.05)
        normals = [smooth(normal, d, strength) for d in ns]
        m.face(pts, None, normal, normals, [scale(c, mult) for c in colors])

    for lo, hi in zip(bands, bands[1:]):
        for j in range(n):
            k = (j+1) % n
            if rng.randint(0, 1):
                tri(lo[j], lo[k], hi[j])
                tri(hi[j], lo[k], hi[k])
            else:
                tri(lo[j], lo[k], hi[k])
                tri(lo[j], hi[k], hi[j])

    last = bands[-1]
    peak = add(base, add(lean, (0, height, 0)))
    if cap:
        # Uneven painted grass fringe draping down from the top edge.
        rim = []
        for j in range(n):
            point, nrm, _ = last[j]
            point = mix(point, peak, .09)
            point = add(point, (0, height*rng.uniform(.016, .036), 0))
            rim.append((point, unit(add(nrm, UP)), palette(MOSS, rng.uniform(.49, .85))))
        for j in range(n):
            k = (j+1) % n
            a = last[j][0], last[j][1], palette(MOSS, rng.uniform(.05, .58))
            b = last[k][0], last[k][1], palette(MOSS, rng.uniform(.08, .54))
            tri(a, b, rim[j], .22)
            tri(rim[j], b, rim[k], .22)
            lo = bands[-2]
            for _ in range(rng.randint(1, 3)):
                t = rng.uniform(.02, .69)
                w = rng.uniform(.09, .28)
                col = palette(MOSS, rng.uniform(.19, .62))
                p = mix(a[0], b[0], t)
                q = mix(a[0], b[0], t+w)
                d = mix(lo[j][0], lo[k][0], t+w*.37)
                u = add(mix(mix(p, q, .39), d, rng.uniform(.055, .19)), scale(a[1], .005*rx))
                m.face([p, q, u], None, a[1], colors=[col, col, scale(col, .80)])
        last = rim
    peakcolor = palette(MOSS, .78) if cap else palette(CHALK, .77)
    for j in range(n):
        k = (j+1) % n
        tri(last[j], last[k], (peak, UP, peakcolor), .16)


def cliff(i):
    m = Mesh(f"cliff{i}")
    rng = Random(651+i)
    # x, z, radii, height, upper-slope lean, section count
    if i == 1:
        pillars = [(0, -.6, 8.5, 5.1, 21.75, 1.16, -.38, 14),
                   (-5.4, .13, 3.8, 4.93, 20.57, 1.07, -.18, 10),
                   (4.9, .68, 4.03, 4.58, 18.8, .21, .7, 11),
                   (-2.44, 3.24, 3.2, 2.36, 14.83, -.43, -.67, 8),
                   (2.7, 3.78, 2.85, 2.1, 8.68, -.55, -.4, 8),
                   (-6.4, 3.99, 2.62, 1.83, 5.94, .64, -.1, 8)]
    else:
        pillars = [(-.31, -.33, 8.1, 5.31, 12.8, .05, -.05, 14),
                   (-4.56, -.47, 4.41, 4.74, 16.05, .4, .24, 11),
                   (4.07, .78, 4.27, 3.91, 8.9, .17, -.04, 10),
                   (6.28, 2.65, 2.99, 3.09, 5.4, -.7, -.19, 8),
                   (-1.59, 3.98, 3.66, 2.35, 7.29, -.82, -.6, 9),
                   (-6.38, 3.56, 3.04, 2.33, 9.79, .41, -.28, 8)]
    for x, z, rx, rz, h, lx, lz, n in pillars:
        outcrop(m, rng, (x, 0, z), (rx, rz), h, (lx, 0, lz), n)
    # Scree at the bottom of the escarpment
    for _ in range(12):
        x = rng.uniform(-8.7, 8.7)
        z = rng.uniform(4.28, 5.46)
        r = rng.uniform(.39, 1.71)
        outcrop(m, rng, (x, 0, z), (r, .78*r), r*rng.uniform(.54, 1.54),
                (.07, 0, -.2), 6, rng.random()>.6, True)
    return m


def rock(i):
    m = Mesh(f"rock{i}")
    rng = Random(112+i)
    if i == 1:
        outcrop(m, rng, (0, 0, 0), (.63, .59), .97, (.11, 0, -.03), 9, True, True)
    else:
        outcrop(m, rng, (-.17, 0, .03), (.72, .57), .78, (-.18, 0, .07), 8, False, True)
        outcrop(m, rng, (.40, 0, .07), (.43, .47), .56, (-.15, 0, -.06), 7, True, True)
        outcrop(m, rng, (.19, 0, .47), (.23, .19), .23, (.03, 0, 0), 6, False, True)
    return m
