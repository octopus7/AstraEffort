"""Forked tibial carriers, concentric journals, service lines and the starboard guard."""

import math

from mech_geometry import (REST, Surface, V, X, Z, axes, circle2d, drilled_plate,
                           inset, lathe)
from refine_shoulder import socket_screw


class Shank:
    def __init__(self, ankle, knee):
        self.ankle = ankle
        self.span = knee - ankle
        projected = V((0, self.span.y, self.span.z))
        self.length = projected.length
        self.aft = projected.normalized().cross(X)

    def at(self, lateral, station, forward):
        """The knee and ankle bores remain transverse even though the leg splays."""
        return self.ankle + self.span * (station / self.length) + X * lateral - self.aft * forward


def load_cheek(frame, face):
    # The fore edge sweeps out to the lower casting. Above its crossbar the two
    # cheeks continue separately around the cylinder, ending at the actual axle.
    span = frame.length
    lower = [(.126 * math.cos(math.pi + i * math.pi / 20),
              .126 * math.sin(math.pi + i * math.pi / 20)) for i in range(21)]
    upper = [(.166 * math.cos(i * math.pi / 24), span + .166 * math.sin(i * math.pi / 24))
             for i in range(25)]
    outline = [*lower, (.121, .11 * span), (.098, .22 * span), (.093, .41 * span),
               (.111, .61 * span), (.144, .73 * span), (.163, .85 * span), *upper,
               (-.173, .934 * span), (-.194, .875 * span), (-.224, .818 * span),
               (-.277, .758 * span), (-.310, .735 * span), (-.322, .708 * span),
               (-.314, .629 * span), (-.286, .363 * span), (-.263, .183 * span),
               (-.249, .125 * span), (-.214, .094 * span), (-.160, .055 * span)]
    window = [(-.176, .237 * span), (-.149, .193 * span), (-.076, .159 * span),
              (.020, .172 * span), (.049, .212 * span), (.045, .473 * span),
              (.064, .620 * span), (.043, .674 * span), (-.021, .702 * span),
              (-.132, .674 * span), (-.188, .616 * span), (-.197, .551 * span)]
    holes = [circle2d(0, 0, .0755, 44), circle2d(0, span, .0945, 52),
             window, circle2d(-.088, .799 * span, .034, 24)]

    def point(aft, station, depth):
        offset = .104 + .010 * station / span - .159 * aft
        return frame.at(face * offset + depth, station, -aft)

    return drilled_plate(point, outline, holes, .072, .006)


def carrier_geometry(frame, guarded):
    # Counterbored window with a deep removable back, between the two rising ears.
    span = frame.length
    outer = [(-.119, .103), (.117, .103), (.147, .124), (.157, .171), (.167, .343),
             (.191, .576), (.211, .663), (.211, .692), (.191, .727), (.157, .744),
             (-.154, .744), (-.188, .731), (-.209, .699), (-.209, .664),
             (-.187, .565), (-.164, .335), (-.153, .160), (-.147, .126)]
    outer = [(x, v * span) for x, v in outer]
    inner = [(x * .688, (.427 + (v / span - .427) * .777) * span) for x, v in outer]

    height = .345 if guarded else .362

    def row(outline, depth):
        return [frame.at(x, s, height + .020 * (s / span - .42) - .21 * x * x + depth)
                for x, s in outline]

    mouth, back = inset(inner, -.004), inset(inner, .007)
    outer_back = row(inset(outer, .006), -.042)
    outer_front = row(inset(outer, .007), 0)
    inner_front = row(mouth, -.0015)
    inner_back = row(back, -.042)
    rim = Surface()
    rim.wrap([outer_back, row(outer, -.034), row(outer, -.009), outer_front])
    rim.annulus(outer_front, inner_front)
    rim.wrap([inner_front, row(inner, -.007), row(back, -.020), inner_back])
    rim.annulus(outer_back[::-1], inner_back[::-1])

    if guarded:
        return rim, None
    cover = Surface()
    panel = inset(inner, -.001)
    panel_back = row(panel, -.034)
    panel_face = row(inset(panel, .004), -.023)
    cover.wrap([panel_back, row(panel, -.029), panel_face])
    cover.cap(panel_back[::-1])
    cover.cap(panel_face)
    return rim, cover


# The long notch on the upper inboard edge leaves the knee boss and eye exposed.
GUARD_ROWS = ((.109, -.097, .087), (.114, -.125, .104), (.132, -.155, .139),
              (.163, -.164, .153), (.203, -.167, .154), (.390, -.179, .173),
              (.610, -.194, .196), (.716, -.201, .208), (.766, -.202, .221),
              (.786, -.202, .221), (.800, -.202, .210), (.820, -.203, .179),
              (.865, -.201, .131), (.907, -.195, .094), (.929, -.185, .069),
              (.935, -.168, .058))


def guard_depth(x, fraction):
    return .382 - .88 * x * x - .019 * ((fraction - .54) / .46) ** 2


def guard_shell(frame):
    grid, lining = [], []
    for fraction, left, right in GUARD_ROWS:
        outside, inside = [], []
        for i in range(17):
            t = i / 16
            x = left + (right - left) * t
            curl = abs(2 * t - 1) ** 7
            s = fraction * frame.length
            depth = guard_depth(x, fraction) - .006 * curl
            outside.append(frame.at(x, s, depth))
            inside.append(frame.at(x * (1 - .016 * curl), s, depth - .016 - .004 * curl))
        grid.append(outside)
        lining.append(inside)

    def boundary(rows):
        return rows[0] + [r[-1] for r in rows[1:]] + rows[-1][-2::-1] + [r[0] for r in rows[-2:0:-1]]

    front, rear = boundary(grid), boundary(lining)
    shape = Surface()
    shape.wrap(grid, smooth=True, closed=False)
    shape.wrap(lining[::-1], smooth=True, closed=False)
    edge = [a.lerp(b, .19) for a, b in zip(front, rear)]
    shape.wrap([rear, edge, front])
    return shape


def relief_collar(point, length):
    """The raised lands on the cylinder gland provide six engagement slots."""
    u, v, axial = axes(Z)
    count = 96
    phases = [i * math.tau / count for i in range(count)]

    def ring(z, radius, slots):
        row = []
        for angle in phases:
            valley = min(1., max(0., (math.cos(angle * 6) - .07) / .49))
            radius_here = radius - .008 * slots * valley
            row.append(point + axial * z + (u * math.cos(angle) + v * math.sin(angle)) * radius_here)
        return row

    profile = ((.094, .109, 0), (.098, .117, 0), (.111, .117, 0), (.116, .117, 1),
               (.151, .117, 1), (.156, .117, 0), (.175, .117, 0), (.178, .109, 0))
    outer = [ring(z * length, radius, slots) for z, radius, slots in profile]
    inner_a, inner_b = [ring(z * length, .1035, 0) for z in (profile[0][0], profile[-1][0])]
    shape = Surface()
    shape.wrap(outer, True)
    shape.annulus(outer[0][::-1], inner_a[::-1])
    shape.annulus(outer[-1], inner_b)
    shape.wrap([inner_b, inner_a], True)
    return shape


def reinforced_line(points, radius):
    """Swept hose with the raised crossings of a closely woven reinforcement."""
    path = []
    for i, (b, c) in enumerate(zip(points, points[1:])):
        a, d = points[max(0, i - 1)], points[min(i + 2, len(points) - 1)]
        steps = max(4, math.ceil((b - c).length / .005))
        for j in range(steps):
            t = j / steps
            path.append(.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t +
                              (-a + 3 * b - 3 * c + d) * t ** 3))
    path.append(points[-1])
    rings, distance, axis_u = [], 0., None
    for i, p in enumerate(path):
        tangent = (path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]).normalized()
        axis_u = axes(tangent)[0] if axis_u is None else (axis_u - tangent * axis_u.dot(tangent)).normalized()
        axis_v = tangent.cross(axis_u)
        if i:
            distance += (p - path[i - 1]).length
        row = []
        for j in range(20):
            a = math.tau * j / 20
            phase = math.tau * distance / .018
            crossing = max(math.cos(phase + a * 4), math.cos(phase - a * 4))
            r = radius + .00115 * crossing
            row.append(p + r * (axis_u * math.cos(a) + axis_v * math.sin(a)))
        rings.append(row)
    shape = Surface()
    shape.wrap(rings, True)
    shape.cap(rings[0][::-1])
    shape.cap(rings[-1])
    return shape


def fit_bearing(ctx, title, side, sign, p, joint, part):
    knee = title == 'knee'
    old = side + ' ' + title + ' | '
    names = [old + face + ' ' + detail for face in ('inner', 'outer')
             for detail in ('race', 'axle retainer')]
    if knee:
        names.extend(old + 'keeper ' + str(n) for n in range(1, 5))
    ctx.remove(*names)
    half, radius = (.2575, .176) if knee else (.2675, .137)
    bore = .093 if knee else .073
    for label, direction in (('inboard', -sign), ('outboard', sign)):
        axis = X * direction
        near = p + axis * half
        tag = title + ' ' + label + ' '
        part(tag + 'stepped bearing', lathe(near, axis,
             [(-.011, radius * .83), (-.004, radius * .95), (.002, radius),
              (.018, radius), (.023, radius * .961), (.025, radius * .892),
              (.032, radius * .892), (.034, radius * .926), (.048, radius * .926),
              (.055, radius * .875)], 64, bore=bore), 'cast', joint, 1.05)
        part(tag + 'black seal land', lathe(near, axis,
             [(.025, radius * .903), (.027, radius * .928), (.031, radius * .928),
              (.033, radius * .905)], 64, bore=radius * .878), 'dark', joint, .82)
        rim = radius * .824
        holes = [circle2d(0, 0, bore * .94, 44)]
        for angle in (.57, .57 + math.pi):
            rr = .5 * (rim + bore)
            holes.append(circle2d(rr * math.cos(angle), rr * math.sin(angle),
                                  .008 if knee else .006, 16))
        y, z, n = axes(axis)
        face = near + axis * .057
        plate = drilled_plate(lambda u, v, h: face + u * y + v * z + h * n,
                              circle2d(0, 0, rim, 64), holes, .012, .0018)
        part(tag + 'pin spanner ring', plate, 'rim', joint, 1.)
        part(tag + 'axle shoulder', lathe(near, axis,
             [(.021, bore * .88), (.026, bore * .958), (.05, bore * .958),
              (.055, bore * .889)], 48), 'dark', joint.parent, .90)
        part(tag + 'retaining plug', socket_screw(near + axis * .055, axis, bore * .78),
             'nickel', joint.parent, .98)


def add_hydraulics(ctx, side, sign, frame, shin, part):
    def point(x, f, h):
        return frame.at(sign * x, frame.length * f, h)

    # Fixed steel transfer tube inboard; the tracked ankle cylinder stays in its
    # own original rig between the ears and behind the front inspection cover.
    low, high = point(-.261, .152, .232), point(-.277, .819, .251)
    direction = (high - low).normalized()
    length = (high - low).length
    part('seamless transfer tube', lathe(low, direction,
         [(0, .024), (.043, .030), (length - .047, .030), (length, .024)], 32),
         'chrome', shin)
    for label, start, d, f, h in (('lower', low, direction, .152, .186),
                                   ('upper', high, -direction, .819, .145)):
        bridge = point(-.137, f, h)
        part(label + ' tube port', lathe(bridge, start - bridge,
             [(-.009, .044), (.003, .050), (.023, .050), ((start - bridge).length, .032)],
             20), 'cast', shin, .88)
        part(label + ' transfer union', lathe(start, d,
             [(-.028, .027), (-.011, .041), (.007, .042), (.012, .048),
              (.054, .048), (.062, .037), (.079, .036)], 12, bore=.026, smooth=False),
             'dark', shin)
        part(label + ' ferrule land', lathe(start, d,[(.064, .038), (.067, .041),
             (.075, .041), (.078, .037)], 32, bore=.031), 'nickel', shin, .86)

    route = [point(.143, .760, .004), point(.198, .748, -.011), point(.267, .693, -.038),
             point(.316, .577, -.054), point(.320, .435, -.061),
             point(.294, .319, -.069), point(.237, .238, -.065), point(.153, .215, -.056)]
    part('woven return line', reinforced_line(route, .0225), 'rubber', shin, .83)
    for label, p, neighbor in (('supply', route[0], route[1]), ('return', route[-1], route[-2])):
        d = (neighbor - p).normalized()
        part(label + ' hose seating', lathe(p, d,
             [(-.042, .034), (-.030, .045), (-.012, .045), (-.004, .035),
              (.003, .036), (.009, .032)], 6, bore=.020, smooth=False), 'rim', shin, .89)
        part(label + ' swaged crimp', lathe(p, d,
             [(.004, .028), (.009, .031), (.022, .031), (.024, .029), (.031, .029),
              (.034, .031), (.049, .031), (.054, .026)], 32, bore=.0205), 'dark', shin, .87)

    ram = side + ' ankle ram / '
    sleeve = ctx.obj(ram + 'sleeve axis')
    a, b = REST[ram + 'base eye'], REST[ram + 'rod eye']
    part('castellated cylinder collar', relief_collar(a, (b - a).length), 'nickel', sleeve, 1.05)


def build(ctx):
    for side, sign in (('L', 1), ('R', -1)):
        shin = ctx.obj(side + ' axis | knee pitch')
        ankle = ctx.obj(side + ' axis | ankle pitch')
        knee, lower = REST[shin.name], REST[ankle.name]
        frame = Shank(lower, knee)
        old = side + ' shank | '
        ctx.remove(*(old + detail for detail in ('inboard load web', 'outboard load web',
                   'web spacer', 'hose', 'inlet cross drilling', 'inlet union',
                   'return cross drilling', 'return union')))

        def part(label, geometry, material, rig=shin, priority=1.):
            return ctx.bench.part('Shin detail | ' + side + ' ' + label, geometry, material, rig, priority)

        fit_bearing(ctx, 'knee', side, sign, knee, shin, part)
        fit_bearing(ctx, 'ankle', side, sign, lower, ankle, part)
        for label, offset in (('inboard', -sign), ('outboard', sign)):
            part(label + ' swept load cheek', load_cheek(frame, offset), 'cast', shin, 1.10)
            for where, p, half, r, bore in (('knee', knee, .114, .094, .0914),
                                           ('ankle', lower, .104, .0752, .0724)):
                d = X * offset
                part(label + ' ' + where + ' bush', lathe(p + d * half, d,
                     [(-.036, r), (.034, r), (.037, r + .005), (.041, r + .005),
                      (.043, r + .001)], 44, bore=bore), 'bronze', shin, .81)
        rim, cover = carrier_geometry(frame, side == 'R')
        part('tapered fork cross casting', rim, 'nickel', shin, 1.12)
        if cover is not None:
            part('sunken front access plate', cover, 'cast', shin, 1.05)
            for i, (x, f) in enumerate(((-.080, .238), (.080, .238), (-.108, .622), (.108, .622)), 1):
                d = .362 + .020 * (f - .42) - .21 * x * x - .023
                p = frame.at(x, f * frame.length, d)
                part('access screw ' + str(i), socket_screw(p, -frame.aft, .011), 'dark', shin, .82)
        add_hydraulics(ctx, side, sign, frame, shin, part)

        if side == 'R':
            ctx.remove('R shank | tapered enamel guard',
                       *(f'R shank guard | fixing {i}' for i in range(1, 5)),
                       'R shank guard | bridge 1', 'R shank guard | bridge 2')
            part('crowned enamel splashboard', guard_shell(frame), 'paint', shin, 1.24)
            for i, (x, f) in enumerate(((-.135, .866), (.055, .867), (-.118, .179), (.086, .175)), 1):
                depth = guard_depth(x, f)
                center = frame.at(x, f * frame.length, depth)
                du = frame.at(x + .001, f * frame.length, guard_depth(x + .001, f)) - center
                dv = frame.at(x, (f + .001) * frame.length, guard_depth(x, f + .001)) - center
                n = du.cross(dv).normalized()
                part('guard stand-off ' + str(i), lathe(center, n,
                     [(-.160, .027), (-.111, .028), (-.082, .032), (-.052, .032),
                      (-.044, .035), (-.013, .035)], 24, bore=.013), 'dark', shin, .82)
                part('guard washer ' + str(i), lathe(center, n,
                     [(-.005, .030), (-.001, .036), (.005, .036), (.008, .031)], 36,
                     bore=.016), 'dark', shin, .93)
                part('guard retaining head ' + str(i), lathe(center, n,
                     [(.003, .022), (.008, .0275), (.015, .0275), (.020, .022)], 6,
                     smooth=False), 'nickel', shin, 1.)
