"""Clipped glass hatch with a rabbetted sash, two draw latches and pinned top hinges."""

import math

from mech_assemblies import CAB, CAB_N, CAB_UP, wind_outline
from mech_geometry import (REST, Surface, V, X, chamfer_rect, circle2d, drilled_plate,
                           hose, inset, lathe, plate)
from refine_shoulder import socket_screw


OUTLINE = wind_outline(.684, .645)


def pane_point(x, vertical, proud):
    return CAB + X * x + CAB_UP * vertical + CAB_N * proud


def fillet(outline):
    # Preserve the original long, straight clipped facets that meet the cab tub.
    corners = [.070, .070, .080, .087, .060, .066, .066, .060, .087, .080]
    p = [V(xy) for xy in outline]
    result = []
    for i, (c, radius) in enumerate(zip(p, corners)):
        before, after = p[i - 1] - c, p[(i + 1) % len(p)] - c
        radius = min(radius, .36 * min(before.length, after.length))
        a = c + before.normalized() * radius
        b = c + after.normalized() * radius
        for j in range(7):
            t = j / 6
            result.append(a * (1 - t) ** 2 + c * (2 * t * (1 - t)) + b * t * t)
    return result


class FrameSection:
    def __init__(self):
        opening = inset(OUTLINE, .064)
        # The lower rail takes both locks, while the upper flat takes the hinges.
        for i, rise in ((0, .028), (1, .028), (2, .006), (9, .006), (5, -.009), (6, -.009)):
            opening[i] = (opening[i][0], opening[i][1] + rise)
        self.outside = fillet(OUTLINE)
        self.sight = fillet(opening)
        # Sample the straight upper land only where the casting is milled behind
        # the hinge. The planar optical faces retain the simple clipped outline.
        def divide_top(path):
            a, b = path[41:43]
            return path[:42] + [a.lerp(b, i / 44) for i in range(1, 44)] + path[42:]
        self.upper_pockets = (divide_top(self.outside), divide_top(self.sight))

    def row(self, fraction, depth, hinge_clearance=None):
        outer, inner = self.upper_pockets if hinge_clearance else (self.outside, self.sight)
        ring = []
        for a, b in zip(outer, inner):
            x, v = a.lerp(b, fraction)
            n = depth
            if hinge_clearance and v > .540:
                transverse = max(0., min(1., (.158 - abs(abs(x) - .246)) / .028))
                vertical = min(1., (v - .540) / .040)
                weight = transverse * vertical
                if hinge_clearance == 'sash' and depth < .039:
                    n += .70 * (.039 - depth) * weight
                if hinge_clearance == 'seal':
                    # The fixed seal turns behind and below the rotating knuckle.
                    v -= .044 * weight
                    n -= .026 * weight
            ring.append(pane_point(x, v, n))
        return ring

    def hoop(self, profile, hinge_clearance=None):
        # Unroll the narrow rails by distance around the aperture. A wide flat
        # land has its own island so coating wear follows the two real arrises.
        shape = Surface()
        rows = [self.row(f, d, hinge_clearance) for f, d in profile + profile[:1]]
        start = 0
        for i, ((_, da), (_, db)) in enumerate(zip(profile, profile[1:] + profile[:1])):
            if abs(da - db) >= .00001:
                continue
            if start < i:
                shape.wrap(rows[start:i + 1], True)
            shape.wrap(rows[i:i + 2])
            start = i + 1
        if start < len(profile):
            shape.wrap(rows[start:], True)
        return shape


def glass(section, part, hatch, glass_material):
    # The skins and bonded interlayer are optically represented as one closed
    # parallel slab. Only the cut perimeter exposes the laminate and green arris.
    cross = ((.916, .0280), (.845, .0303), (.845, .03424), (.845, .03576),
             (.853, .0364), (1.162, .0415), (1.170, .0420))
    rows = [section.row(t, d) for t, d in cross]
    shape = Surface()
    for a, b in zip(rows, rows[1:]):
        shape.wrap([a, b], True)
    walls = len(shape.faces)
    shape.cap(rows[0][::-1])
    shape.cap(rows[-1])
    window = part('14 mm laminated safety pane', shape, 'glass', hatch, .86)
    edge = glass_material.copy()
    edge.name = 'Glass | polished canopy laminate edge'
    edge.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.270, .745, .585, 1.)
    edge.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .095
    window.data.materials.append(edge)
    for polygon in window.data.polygons:
        if polygon.index < walls:
            polygon.material_index = 1
    window['optical_thickness_m'] = .014
    window['bonded_interlayer_m'] = .00152
    window['glazing'] = 'Twin tempered plies with an index-matched interlayer and polished cut edge'
    return window


def cheek_section(x, start, end, r0, r1, width, holes):
    """Two lobes in the V/N plane; their transverse bores coincide with the real pins."""
    a, b = V(start), V(end)
    along = (b - a).normalized()
    across = V((along.y, -along.x))
    points = []
    for origin, r, initial in ((a, r0, math.pi), (b, r1, 0.)):
        for i in range(19):
            t = initial + math.pi * i / 18
            q = origin + across * (r * math.cos(t)) + along * (r * math.sin(t))
            points.append(tuple(q))
    holes = [circle2d(v, n, r, 32) for v, n, r in holes]
    return drilled_plate(lambda v, n, depth: pane_point(x + depth, v, n),
                         points, holes, width, .0022)


def hinges(part, hatch, torso):
    line = REST[hatch.name]
    pivot = (.630, -.024)
    for sign, side in ((-1, 'R'), (1, 'L')):
        x = sign * .246
        p = line + X * x
        tag = side + ' upper '
        for k, delta in enumerate((-.081, .081), 1):
            knuckle = cheek_section(x + delta, pivot, (.673, -.116), .036, .020, .047,
                                    [(*pivot, .0161)])
            part(tag + 'fixed hinge butt ' + str(k), knuckle, 'cast', torso, .96)
        moving = cheek_section(x, pivot, (.588, .038), .034, .018, .106, [(*pivot, .0161)])
        part(tag + 'bored sash leaf', moving, 'dark', hatch, 1.02)
        part(tag + 'continuous hinge pin', lathe(p, X,
             [(-.118, .020), (-.113, .022), (-.107, .022), (-.104, .0151),
              (.103, .0151), (.105, .0132), (.108, .0132), (.110, .0151),
              (.117, .0151)], 40), 'rim', torso, .96)
        part(tag + 'pin retaining collar', lathe(p, X,[(.103, .017), (.105, .020),
             (.110, .020), (.112, .017)], 36, bore=.0133), 'dark', torso, .82)
        for side_of_pin in (-1, 1):
            offset = .0555 * side_of_pin
            part(tag + ('outer' if side_of_pin * sign > 0 else 'inner') + ' thrust washer',
                 lathe(p + X * offset, X, [(-.002, .026), (-.001, .027),
                 (.001, .027), (.002, .026)], 32, bore=.0161), 'bronze', torso, .78)
        pad = pane_point(x, .589, .047)
        part(tag + 'leaf clamp', plate(pad, X, CAB_UP, chamfer_rect(.063, .025, .010),
                                      .018, .003), 'nickel', hatch, .99)
        for k, dx in enumerate((-.039, .039), 1):
            part(tag + 'leaf screw ' + str(k), socket_screw(pad + X * dx + CAB_N * .009,
                 CAB_N, .0105), 'dark', hatch, .84)


def latch(ctx, part, hatch, torso, sign):
    x = .345 * sign
    tag = ('L' if sign > 0 else 'R') + ' lock '
    toggle_pivot = (-.574, .093)
    bail_pivot = (-.605, .110)
    roller_center = (-.683, .052)

    # The lower keeper stays with the cabin; the paddle and wire bail leave with
    # the sash. Clearance under the roller allows the latch to draw off forward.
    for i, dx in enumerate((-.058, .058), 1):
        outer = [(-.599, -.069), (-.602, -.084), (-.614, -.093), (-.629, -.090),
                 (-.690, -.071), (-.704, -.060), (-.708, -.041)]
        for j in range(25):
            angle = math.pi - math.pi * j / 24
            outer.append((roller_center[0] + .026 * math.cos(angle),
                          roller_center[1] + .026 * math.sin(angle)))
        outer.extend([(-.659, .034), (-.668, .022), (-.675, .014), (-.678, -.035),
                      (-.672, -.040), (-.618, -.051), (-.606, -.054)])
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(outer, outer[1:] + outer[:1]))
        body = drilled_plate(lambda v, n, d: pane_point(x + dx + d, v, n),
                             outer if area > 0 else outer[::-1],
                             [circle2d(*roller_center, .0125, 32)], .023, .0022)
        part(tag + 'fixed keeper ear ' + str(i), body, 'cast', torso, 1.)
        jaw = cheek_section(x + dx, (-.555, .041), toggle_pivot, .026, .024,
                            .018, [(*toggle_pivot, .0112)])
        part(tag + 'sash clevis ' + str(i), jaw, 'cast', hatch, .97)
    base = pane_point(x, -.632, -.062)
    part(tag + 'keeper mounting foot', plate(base, X, CAB_UP, chamfer_rect(.079, .037, .012),
         .046, .007), 'cast', torso, .95)
    roller = pane_point(x, *roller_center)
    part(tag + 'stationary keeper roller', lathe(roller, X,
         [(-.079, .012), (-.075, .016), (-.069, .016), (-.067, .0118),
          (-.047, .0118), (-.045, .022), (-.037, .024), (.037, .024),
          (.045, .022), (.047, .0118), (.070, .0118), (.071, .015),
          (.077, .015)], 40), 'rim', torso, 1.01)
    holder = pane_point(x, -.555, .057)
    part(tag + 'upper cast socket', plate(holder, X, CAB_UP, chamfer_rect(.071, .037, .011),
         .031, .005), 'nickel', hatch, 1.02)

    q = pane_point(x, *toggle_pivot)
    pivot = ctx.bench.joint('Canopy detail | ' + tag + 'release pivot', q, hatch, 'X')
    track = pivot.driver_add('rotation_euler', 0).driver
    track.type = 'SCRIPTED'
    variable = track.variables.new()
    variable.name, variable.type = 'hatch_x', 'TRANSFORMS'
    target = variable.targets[0]
    target.id, target.transform_type, target.transform_space = hatch, 'ROT_X', 'LOCAL_SPACE'
    track.expression = 'max(-0.86,min(0.0,4.2*hatch_x))'
    arm_end = (-.639, .128)
    for i, dx in enumerate((-.039, .039), 1):
        lever = cheek_section(x + dx, toggle_pivot, arm_end, .023, .016, .016,
                              [(*toggle_pivot, .0112), (*bail_pivot, .0067)])
        part(tag + 'toggle arm ' + str(i), lever, 'dark', pivot, 1.)
    part(tag + 'lever pivot shaft', lathe(q, X,[(-.073, .011), (-.071, .014),
         (-.067, .014), (-.065, .0107), (.066, .0107), (.068, .014), (.073, .014)], 36),
         'rim', hatch, .95)

    # The flared thumb paddle has a rolled lower lip and a waist around the bail.
    rows = []
    for v, h, n, thickness in ((-.652, .052, .134, .011), (-.649, .061, .136, .016),
                               (-.635, .068, .132, .018), (-.610, .066, .123, .015),
                               (-.593, .052, .122, .013), (-.585, .045, .121, .012)):
        rows.append([pane_point(x + w, v, n - a) for w, a in
                     ((-h + .004, 0), (h - .004, 0), (h, .004), (h, thickness - .003),
                      (h - .003, thickness), (-h + .003, thickness),
                      (-h, thickness - .003), (-h, .004))])
    paddle = Surface()
    paddle.wrap(rows)
    paddle.cap(rows[0][::-1])
    paddle.cap(rows[-1])
    part(tag + 'forged thumb paddle', paddle, 'nickel', pivot, 1.06)
    bail = [pane_point(x + dx, v, n) for dx, v, n in (
        (-.026, *bail_pivot), (-.051, *bail_pivot), (-.066, -.616, .109),
        (-.083, -.656, .099), (-.085, -.692, .079), (-.083, -.714, .061),
        (-.073, -.723, .054), (-.053, -.724, .052), (-.037, -.716, .052),
        (-.026, -.714, .052), (.026, -.714, .052), (.037, -.716, .052),
        (.053, -.724, .052), (.073, -.723, .054), (.083, -.714, .061),
        (.085, -.692, .079), (.083, -.656, .099), (.066, -.616, .109),
        (.051, *bail_pivot), (.026, *bail_pivot))]
    part(tag + 'formed draw bail', hose(bail, .0063, 14, 4), 'rim', pivot, 1.)


def build(ctx):
    hatch = ctx.obj('Axis | canopy top hinge')
    torso = hatch.parent
    ctx.remove('Canopy | chipped enamel retainer', 'Canopy | glazing gasket',
               'Canopy | 14 mm clear tempered pane',
               *(f'Canopy | hinge knuckle {i}' for i in range(1, 5)),
               *(f'{side} canopy | {name}' for side in ('L', 'R') for name in ('latch foot', 'latch roller')))

    def part(label, geometry, material, rig=hatch, priority=1.):
        return ctx.bench.part('Canopy detail | ' + label, geometry, material, rig, priority)

    section = FrameSection()
    part('fixed weatherseal carrier', section.hoop([
         (.095, -.039), (.095, -.025), (.123, -.022), (.390, -.022),
         (.425, -.026), (.425, -.039)], 'seal'), 'dark', torso, .88)
    part('fixed compression bulb', section.hoop([
         (.161, -.025), (.145, -.021), (.165, -.017), (.215, -.013),
         (.318, -.013), (.377, -.017), (.392, -.022), (.360, -.025)], 'seal'), 'rubber', torso, .89)
    part('cast hollow sash and sill', section.hoop([
         (.082, -.015), (.026, -.011), (-.015, -.003), (-.024, .012),
         (0., .027), (.073, .036), (.189, .039), (.669, .039), (.776, .029),
         (.879, .017), (.879, .002), (.790, -.009), (.723, -.015)], 'sash'),
         'cast', hatch, 1.06)
    part('cobalt outer retainer', section.hoop([
         (.043, .020), (.002, .027), (.004, .036), (.039, .043), (.093, .046),
         (.662, .046), (.740, .043), (.785, .035), (.765, .028), (.679, .030),
         (.144, .030)]), 'paint', hatch, 1.18)
    part('folded glazing pressure band', section.hoop([
         (.680, .028), (.670, .035), (.723, .043), (.781, .045), (.810, .043),
         (.841, .034), (.831, .026)]), 'dark', hatch, .97)
    part('two-lip glazing bed', section.hoop([
         (.759, .018), (.731, .030), (.741, .041), (.770, .047),
         (.836, .051), (.918, .051), (.963, .048), (.998, .043), (1.003, .0398),
         (.845, .0398), (.835, .0350), (.845, .0296), (1.014, .0296),
         (1.020, .0266), (.982, .0214), (.897, .018)]), 'rubber', hatch, 1.02)
    glass(section, part, hatch, ctx.bench.mats['glass'])

    for sign, side in ((-1, 'R'), (1, 'L')):
        # The two upper bolts are set into the clipped solid land, clear of the pane.
        p = pane_point(sign * .513, .553, .043)
        part(side + ' corner load washer', lathe(p, CAB_N,
             [(-.003, .037), (.000, .043), (.005, .043), (.010, .037)], 40,
             bore=.018), 'dark', hatch, .97)
        part(side + ' corner retaining screw', socket_screw(p + CAB_N * .010, CAB_N, .029),
             'nickel', hatch, 1.04)
        latch(ctx, part, hatch, torso, sign)
    hinges(part, hatch, torso)
