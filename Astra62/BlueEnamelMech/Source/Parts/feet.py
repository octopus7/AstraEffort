"""Forged fork, replaceable ground shoes and open heel for the two ankle rigs."""

import math

import bpy
from mathutils.geometry import delaunay_2d_cdt

from mech_geometry import REST, Surface, V, X, Y, Z, circle2d, drilled_plate, inset, lathe
from refine_shoulder import socket_screw


def section_body(origin, lateral, stations, sole=False, centered=False):
    """Loft the shoe in longitudinal sections, including its actual contact patches."""
    if sole:
        contour = ((.080, 0), (.022, .06), (0, .19), (0, .68), (.022, .93),
                   (.065, 1), (.935, 1), (.978, .93), (1, .68), (1, .19),
                   (.978, .06), (.920, 0))
    elif centered:
        contour = ((.055, 0), (.014, .07), (0, .18), (.005, .45), (.057, .75),
                   (.105, .91), (.158, 1), (.842, 1), (.895, .91), (.943, .75),
                   (.995, .45), (1, .18), (.986, .07), (.945, 0))
    else:
        # Broad ground shoulder faces and a heavier chamfer on the outboard edge.
        contour = ((.065, 0), (.018, .06), (0, .15), (.016, .58), (.115, .89),
                   (.183, .98), (.216, 1), (.637, 1), (.686, .972), (.866, .80),
                   (.908, .73), (1, .20), (.992, .065), (.923, 0))
    rows = []
    for y, inner, outer, bottom, top in stations:
        row = [origin + V((lateral * (inner + (outer - inner) * u), y,
                           bottom + (top - bottom) * v)) for u, v in contour]
        rows.append(row if lateral > 0 else row[::-1])
    shape = Surface()
    shape.wrap(rows)
    shape.cap(rows[0][::-1])
    shape.cap(rows[-1])
    return shape


def flat_cheek(surface, at, outline, holes, facing):
    """Triangulate a machined cheek surface around its open pin bore and window."""
    points, edges = [], []
    loops = [outline, *holes]
    for loop in loops:
        start = len(points)
        points.extend(loop)
        edges.extend((start + i, start + (i + 1) % len(loop)) for i in range(len(loop)))
    verts, _, triangles, source, _, _ = delaunay_2d_cdt(
        [V(p) for p in points], edges, [], 0, 1e-7)
    coords = [points[ids[0]] if ids else tuple(v) for ids, v in zip(source, verts)]

    def inside(x, y, path):
        return sum((a[1] > y) != (b[1] > y) and
                   x < a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])
                   for a, b in zip(path, path[1:] + path[:1])) % 2

    chart = surface.chart()
    for triangle in triangles:
        xy = [coords[i] for i in triangle]
        y = sum(p[0] for p in xy) / len(xy)
        z = sum(p[1] for p in xy) / len(xy)
        if not inside(y, z, outline) or any(inside(y, z, h) for h in holes):
            continue
        winding = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(xy, xy[1:] + xy[:1]))
        if winding * facing < 0:
            xy.reverse()
        surface.face([at(y, z) for y, z in xy], xy, chart)


def ankle_fork(origin, axis_z):
    """One watertight U casting. Cheeks and bridge share the edges of the fork throat."""
    front, rear = (-.309, .207), (.142, .207)
    base = [front, (-.333, .187), (-.332, .152), (-.301, .132), (.127, .132),
            (.160, .150), (.165, .183), rear]
    arc = [(.122 * math.cos(i * math.pi / 24), axis_z + .122 * math.sin(i * math.pi / 24))
           for i in range(25)]
    upper = [(.148, .240), (.143, .298), (.129, .374), *arc, (-.128, .412),
             (-.153, .371), (-.199, .317), (-.266, .255), (-.300, .235)]
    cheek = [front, rear, *upper]
    whole = base + upper
    window = [(-.182, .233), (-.164, .223), (.041, .223), (.060, .232),
              (.075, .253), (.071, .279), (.051, .299), (.031, .306),
              (.002, .305), (-.045, .294), (-.132, .262), (-.179, .244)]
    holes = [circle2d(0, axis_z, .0765, 48), window]
    mouth = [inset(h, -.0035) for h in holes]
    outer_profile = inset(whole, .006)
    shape = Surface()

    def row(x, poly):
        return [origin + V((x, y, z)) for y, z in poly]

    inside_x, outside_x = .167, .254
    shape.wrap([row(-inside_x, base), row(inside_x, base)])
    for side in (-1, 1):
        x_outer, x_inner = side * outside_x, side * inside_x
        x_edge, x_land = side * (outside_x - .006), side * (inside_x + .004)
        shell = [row(x_inner, whole), row(x_edge, whole), row(x_outer, outer_profile)]
        shape.wrap(shell if side > 0 else shell[::-1])
        for hole, rim in zip(holes, mouth):
            tunnel = [row(x_inner, rim), row(x_land, hole), row(x_edge, hole),
                      row(x_outer, rim)]
            shape.wrap(tunnel[::-1] if side > 0 else tunnel)
        flat_cheek(shape, lambda y, z: origin + V((x_outer, y, z)), outer_profile,
                   mouth, side)
        flat_cheek(shape, lambda y, z: origin + V((x_inner, y, z)), cheek, mouth, -side)
    return shape


# The front ends roll up clear of the floor. The successive zero-height flats
# on the outsole are real contact areas, separated by relieved tread grooves.
TOE = ((-1.039, .204, .465, .057, .148), (-1.031, .189, .493, .054, .179),
       (-1.000, .179, .521, .053, .230), (-.953, .171, .542, .052, .275),
       (-.841, .165, .554, .051, .314), (-.807, .164, .556, .051, .322),
       (-.653, .164, .553, .052, .348), (-.552, .170, .546, .053, .346),
       (-.427, .178, .529, .058, .316), (-.310, .185, .497, .066, .280),
       (-.251, .189, .475, .073, .261), (-.203, .197, .452, .080, .247),
       (-.162, .216, .418, .089, .218))

TOE_SOLE = ((-1.043, .205, .467, .024, .069), (-1.030, .189, .497, .011, .080),
            (-.989, .175, .532, 0, .082), (-.878, .163, .551, 0, .082),
            (-.860, .163, .552, .018, .082), (-.840, .163, .553, .018, .082),
            (-.824, .160, .558, 0, .082), (-.630, .161, .556, 0, .082),
            (-.612, .165, .552, .019, .083), (-.588, .166, .550, .019, .083),
            (-.569, .165, .552, 0, .083), (-.379, .177, .517, 0, .087),
            (-.363, .182, .513, .016, .087), (-.343, .183, .508, .016, .089),
            (-.324, .181, .505, 0, .091), (-.230, .190, .468, 0, .097),
            (-.167, .207, .431, .029, .106), (-.148, .225, .409, .046, .111))

CENTER_TOE = ((-.963, -.133, .133, .047, .153), (-.953, -.145, .145, .041, .179),
              (-.913, -.153, .153, .040, .218), (-.845, -.157, .157, .042, .246),
              (-.778, -.157, .157, .046, .257), (-.623, -.156, .156, .055, .276),
              (-.496, -.149, .149, .074, .280), (-.424, -.131, .131, .099, .256))

KEEL = ((-.645, -.191, .191, .087, .222), (-.585, -.247, .247, .079, .246),
        (-.402, -.282, .282, .076, .249), (-.308, -.310, .310, .069, .223),
        (-.176, -.319, .319, .057, .190), (.040, -.280, .280, .067, .167),
        (.216, -.255, .255, .061, .208), (.403, -.248, .248, .067, .201),
        (.475, -.209, .209, .075, .160))

SADDLE = ((-.628, -.267, .267, .267, .311), (-.613, -.293, .293, .265, .331),
          (-.579, -.303, .303, .263, .355), (-.441, -.283, .283, .232, .356),
          (-.350, -.244, .244, .204, .325), (-.305, -.189, .189, .177, .251))

HEEL_SOLE = ((.037, -.291, .291, .022, .094), (.067, -.366, .366, .006, .100),
             (.113, -.435, .435, 0, .104), (.210, -.447, .447, 0, .104),
             (.228, -.450, .450, .020, .104), (.254, -.451, .451, .020, .104),
             (.273, -.457, .457, 0, .104), (.388, -.454, .454, 0, .103),
             (.405, -.449, .449, .017, .103), (.425, -.445, .445, .017, .103),
             (.442, -.438, .438, 0, .103), (.472, -.418, .418, 0, .103),
             (.505, -.391, .391, .020, .101), (.516, -.348, .348, .033, .097))


def heel_cheek(origin, direction):
    # Two real cored recesses remain visible on the heel flanks. Draft narrows
    # the heel toward the crown, leaving the elastomer wider at floor level.
    silhouette = [(.059, .084), (.102, .066), (.453, .066), (.498, .083),
                  (.508, .113), (.490, .216), (.451, .271), (.405, .302),
                  (.241, .312), (.184, .294), (.131, .246), (.079, .184)]
    holes = [circle2d(.230, .187, .043, 32), circle2d(.396, .199, .048, 32)]

    def point(y, z, depth):
        draft = .15 * (z - .080) + max(.0, y - .420) * .25
        return origin + V((direction * (.318 - draft) + depth, y, z))

    return drilled_plate(point, silhouette, holes, .266, .010)


def build(ctx):
    bench = ctx.bench
    contact_pads = []
    for side in ('R', 'L'):
        rig = ctx.obj(side + ' axis | ankle pitch')
        axis = REST[rig.name]
        origin = V((axis.x, axis.y, 0))
        removals = [side + ' foot | ' + suffix for suffix in
                    ('midsole', 'heel pad', 'heel casting', 'toe through pin')]
        for face in ('inner', 'outer'):
            removals.extend((side + ' toe ' + face + ' | sole',
                             side + ' toe ' + face + ' | ground shoe',
                             side + ' ankle fork | ' + face))
        ctx.remove(*removals)
        prefix = 'Foot detail | ' + side + ' '

        def part(label, geometry, material, priority=1):
            return bench.part(prefix + label, geometry, material, rig, priority)

        contact_pads.append(part('open heel outsole', section_body(origin, 1, HEEL_SOLE, sole=True),
                                 'rubber', .81))
        part('ladder spine', section_body(origin, 1, KEEL, centered=True), 'dark')
        yoke = part('single casting ankle fork and bridge', ankle_fork(origin, axis.z), 'cast', 1.15)
        yoke['ankle_pin_bore_diameter_m'] = .153
        part('recessed central toe rocker', section_body(origin, 1, CENTER_TOE, centered=True),
             'cast', 1.07)
        part('toe saddle crossplate', section_body(origin, 1, SADDLE, centered=True), 'nickel', 1.09)
        pin = origin + V((0, -.255, .174))
        bench.pin(prefix + 'transverse shoe key', pin - X * .476, pin + X * .476,
                  .040, 'dark', rig, .85)

        for face, toward in (('inboard', -1), ('outboard', 1)):
            outward = toward if side == 'L' else -toward
            lateral = X * outward
            contact_pads.append(part(face + ' grooved outsole', section_body(origin, outward,
                                     TOE_SOLE, sole=True), 'rubber', .82))
            part(face + ' splayed toe shoe', section_body(origin, outward, TOE), 'nickel', 1.12)
            part(face + ' cored heel block', heel_cheek(origin, outward), 'cast', 1.06)

            plug = origin + V((outward * .350, -.653, .3475))
            part(face + ' crown fastener', socket_screw(plug, V((0, -.065, 1)), .021), 'dark', .86)
            shoulder = pin + lateral * .464
            part(face + ' key seating boss', lathe(shoulder, lateral,
                 [(-.025, .047), (-.011, .060), (.004, .060), (.011, .051)], 40,
                 bore=.0407), 'cast', .96)
            part(face + ' shoe key retainer', socket_screw(shoulder + lateral * .013, lateral, .048),
                 'rim', .94)
            # The rear heel socket is bushed and the forward socket is left open.
            heel = origin + V((outward * .419, .396, .199))
            part(face + ' heel socket liner', lathe(heel, lateral,
                 [(-.137, .047), (-.015, .047), (.004, .047), (.014, .049)],
                 36, bore=.034), 'dark', .85)
            part(face + ' heel key', socket_screw(heel - lateral * .008, lateral, .032), 'rim', .85)

    # The seated ankle hierarchy is translational at rest. Preserve an exact Z=0
    # plane after Blender rounds the local origins and vertices to float32.
    bpy.context.view_layer.update()
    for pad in contact_pads:
        floor_z = -pad.matrix_world.translation.z
        for vertex in pad.data.vertices:
            if abs(vertex.co.z - floor_z) < .000001:
                vertex.co.z = floor_z
        pad.data.update()
