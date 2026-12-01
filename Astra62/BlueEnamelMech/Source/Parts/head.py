"""The three-objective observation head on the cab roof. Dimensions are metres."""

import math

import bpy

from mech_geometry import (REST, Surface, V, X, Y, Z, chamfer_rect, circle2d,
                           drilled_plate, hose, lathe, plate)
from refine_shoulder import socket_screw


# The reference shows more of the turret's starboard return than of the cab.
# Index the head on its spindle while leaving the shared azimuth pivot at rest.
INDEX = math.radians(-17)
ACROSS = math.cos(INDEX) * X + math.sin(INDEX) * Y
BACK = -math.sin(INDEX) * X + math.cos(INDEX) * Y
PREFIX = "Head detail | "


def hood(point):
    """Folded visor, rolled front edge and continuous side returns."""
    # Fore/aft station, half breadth, crown, edge fall and corner sweep.
    stations = [(-.420, .274, .315, .060, .043), (-.414, .282, .321, .063, .043),
                (-.360, .302, .336, .069, .031), (-.260, .314, .359, .069, .012),
                (-.206, .315, .367, .068, .004), (-.102, .315, .380, .067, 0),
                (.045, .309, .390, .066, 0), (.157, .300, .387, .064, -.003),
                (.229, .285, .377, .063, -.018), (.256, .270, .366, .062, -.036)]
    # Across the pressing, shallow stiffening folds flank the center land.
    ribs = [(0, 0, .003), (.325, .018, .003), (.361, .032, -.003),
            (.402, .056, -.003), (.465, .071, 0), (.785, .205, 0),
            (.886, .327, 0), (.952, .550, 0), (.990, .875, 0), (1, 1, 0)]
    cross_section = [(-u, fall, step) for u, fall, step in reversed(ribs[1:])] + ribs
    outer, inner = [], []
    for y, width, crown, edge, sweep in stations:
        skin, lining = [], []
        for u, fall, step in cross_section:
            yy = y + sweep * abs(u) ** 3
            zz = crown - edge * fall + step
            skin.append(point(u * width, yy, zz))
            # The inner and outer surfaces meet with a real cut-thickness edge.
            lining.append(point(u * (width - .010 * abs(u) ** 6), yy,
                                zz - (.012 - .006 * abs(u) ** 5)))
        outer.append(skin)
        inner.append(lining)

    def perimeter(grid):
        return (grid[0] + [row[-1] for row in grid[1:]] + grid[-1][-2::-1]
                + [row[0] for row in grid[-2:0:-1]])

    surface = Surface()
    surface.wrap(outer, closed=False)
    surface.wrap(inner[::-1], closed=False)
    surface.wrap([perimeter(inner), perimeter(outer)])
    return surface


def service_blister(point):
    """Tapered inspection cover with three blind cast recesses and integral corners."""
    surface = Surface()
    rings = []
    for z, w, d, cut in [(.376, .170, .146, .031), (.389, .169, .145, .031),
                         (.397, .162, .141, .029), (.430, .148, .128, .029),
                         (.440, .138, .121, .025), (.443, .132, .114, .023)]:
        rings.append([point(x, y + .028, z + .045 * y) for x, y in chamfer_rect(w, d, cut)])
    surface.cap(rings[0][::-1])
    surface.wrap(rings[:3])
    inset_faces = []
    for index in range(8):
        nxt = (index + 1) % 8
        a, b, c, d = rings[2][index], rings[2][nxt], rings[3][nxt], rings[3][index]
        face = [a, b, c, d]
        if index not in (0, 2, 6):
            surface.cap(face)
            continue
        outward = (b - a).cross(d - a).normalized()
        def uv(u, v):
            return a.lerp(b, u).lerp(d.lerp(c, u), v)
        rim = [uv(.09, .10), uv(.91, .10), uv(.91, .84), uv(.09, .84)]
        floor = [p - .011 * outward for p in rim]
        surface.annulus(face, rim)
        surface.wrap([rim, floor])
        inset_faces.append(len(surface.faces))
        surface.cap(floor)
    surface.wrap(rings[3:])
    surface.cap(rings[-1])
    return surface, inset_faces


def lens_retainer(point, radius):
    """A turned retaining ring with two opposing spanner slots in its face."""
    surface = Surface()
    rings = []
    segments = 96
    for depth, diameter, relieved in [(-.27, .970, False), (-.18, 1.016, False),
                                      (-.047, 1.035, False), (.016, .997, True),
                                      (.021, .826, True), (-.029, .767, True),
                                      (-.205, .759, False), (-.27, .796, False)]:
        ring = []
        for i in range(segments):
            angle = math.tau * i / segments
            # Four stations across each keyway give the cut a flat floor and two flanks.
            idx = (i + 3) % (segments // 2)
            cut = .079 * radius if relieved and idx in (11, 12) else 0.
            radial = ACROSS * math.cos(angle) + Z * math.sin(angle)
            ring.append(point - BACK * (depth * radius - cut) + radial * (radius * diameter))
        rings.append(ring)
    for i, ring in enumerate(rings):
        surface.wrap([ring, rings[(i + 1) % len(rings)]], smooth=i in (0, 1, 5, 6))
    return surface


def build(ctx):
    b = ctx.bench
    yaw = ctx.obj("Axis | sensor azimuth")
    torso = yaw.parent
    origin = REST[yaw.name]
    ctx.remove("Sensor | turret turntable", "Sensor | optical bar", "Sensor | protective brow",
               *(f"Optic {n} | {suffix}" for n in range(1, 4)
                 for suffix in ("lens barrel", "convex objective")))

    def pt(x, y, z):
        return origin + ACROSS * x + BACK * y + Z * z

    def piece(name, shape, material, parent=yaw, detail=1.):
        return b.part(PREFIX + name, shape, material, parent, detail)

    def deck(x, y, z):
        return origin + X * x + Y * y + Z * z

    # The static flange and the service ports bear on the existing sloped roof.
    flange_holes = [circle2d(0, 0, .134, 48)]
    fasteners = [(x, y) for x in (-.222, .222) for y in (-.102, .102)]
    flange_holes.extend(circle2d(x, y, .013, 20) for x, y in fasteners)
    flange = drilled_plate(lambda x, y, d: deck(x, y, -.010 + d),
                           chamfer_rect(.272, .202, .062), flange_holes, .070, .005)
    piece("roof mounting flange", flange, "cast", torso)
    for i, (x, y) in enumerate(fasteners, 1):
        piece(f"azimuth flange screw {i}", socket_screw(deck(x, y, .029), Z, .018),
              "dark", torso, .82)
    piece("stationary bearing housing", lathe(origin, Z, [(-.031, .160), (.019, .190),
          (.023, .199), (.041, .199), (.047, .190)], 64, bore=.133), "cast", torso)
    piece("azimuth wiper", lathe(origin, Z, [(.042, .184), (.046, .190),
          (.054, .188), (.057, .177)], 64, bore=.140), "rubber", torso)
    piece("rotating spindle and thrust shoulder", lathe(origin, Z, [(-.037, .127),
          (.046, .127), (.051, .174), (.058, .177), (.063, .195), (.073, .195),
          (.079, .183)], 64), "rim")
    piece("yoke saddle", plate(pt(0, .020, .085), ACROSS, BACK,
          chamfer_rect(.236, .162, .049), .045, .007), "cast")

    axle_y, axle_z = .052, .205
    body_side = [(-.302, .158), (-.269, .141), (-.163, .144), (-.105, .165),
                 (-.057, .164), (-.016, .148), (.112, .150), (.142, .163),
                 (.200, .177), (.225, .202), (.225, .306), (.185, .335),
                 (-.164, .331), (-.270, .305), (-.302, .273)]
    body = drilled_plate(lambda y, z, dx: pt(dx, y, z), body_side,
                         [circle2d(axle_y, axle_z, .037, 40)], .367, .006)
    piece("trunnion-bored instrument casting", body, "dark")
    for sign, side in [(-1, "port"), (1, "starboard")]:
        x = .207 * sign
        cheek_outline = [(-.107, .085), (.102, .085), (.141, .110), (.138, .192),
                         (.117, .234), (.082, .257), (.018, .257), (-.033, .225),
                         (-.053, .180), (-.065, .130), (-.107, .112)]
        cheek = drilled_plate(lambda y, z, dx: pt(x + dx, y, z), cheek_outline,
                              [circle2d(axle_y, axle_z, .039, 40)], .044, .0035)
        piece(side + " saddle ear", cheek, "cast")
        pin = pt(sign * .230, axle_y, axle_z)
        axis = sign * ACROSS
        piece(side + " bearing keeper", lathe(pin, axis, [(-.007, .048), (.001, .054),
              (.009, .054), (.014, .046)], 48, bore=.028), "nickel")
        piece(side + " keeper screw", socket_screw(pin + axis * .015, axis, .025), "dark")
    b.pin(PREFIX + "transverse elevation axle", pt(-.239, axle_y, axle_z),
          pt(.239, axle_y, axle_z), .0345, "rim", yaw, .87, 48)

    center_z = .229
    objectives = [("port", -.181, .006, .060, .071), ("primary", 0., 0., .084, .084),
                  ("starboard", .177, .006, .063, .070)]
    # Scallops keep the lower half of each lens visible below the overhang.
    lower_left = [(-.266, .048), (-.262, -.020), (-.246, -.049), (-.216, -.066),
                  (-.183, -.070), (-.151, -.065), (-.125, -.054), (-.104, -.044),
                  (-.090, -.047), (-.075, -.070), (-.051, -.088), (-.026, -.095)]
    face_outline = (lower_left + [(0, -.098)] + [(-x, z) for x, z in reversed(lower_left)]
                    + [(.242, .076), (.088, .093), (-.088, .093), (-.242, .076)])
    holes = [circle2d(x, dz, r * .943, 48) for _, x, dz, r, _ in objectives]
    carrier = drilled_plate(lambda x, z, d: pt(x, -.289 - d, center_z + z),
                            face_outline, holes, .054, .0026)
    piece("three-bore scalloped optical carrier", carrier, "cast")
    for label, x, dz, r, reach in objectives:
        eye = pt(x, -.289, center_z + dz)
        forward = -BACK
        piece(label + " objective cartridge", lathe(eye, forward, [(-.032, .914*r),
              (.025, .914*r), (.028, 1.018*r), (.034, 1.039*r), (.039, .987*r),
              (reach-.007, .987*r)], 64, bore=.737*r), "dark")
        piece(label + " keyed lens bezel", lens_retainer(eye + forward*reach, r), "dark")
        piece(label + " aperture stop", lathe(eye, forward, [(reach-.047, .739*r),
              (reach-.037, .744*r), (reach-.034, .720*r)], 64, bore=.430*r), "rubber")
        piece(label + " coated rear element", lathe(eye, forward, [(reach-.060, .575*r),
              (reach-.049, .580*r), (reach-.041, .49*r), (reach-.037, .28*r),
              (reach-.036, .08*r)], 64), "scope")
        piece(label + " crown glass", lathe(eye, forward, [(reach-.031, .724*r),
              (reach-.021, .750*r), (reach-.014, .685*r), (reach-.008, .533*r),
              (reach-.004, .330*r), (reach-.002, .165*r), (reach-.0016, .053*r)], 72),
              "glass", detail=1.14)

    piece("faceted overhanging visor", hood(pt), "nickel", detail=1.15)
    blister, dark_faces = service_blister(pt)
    cover = piece("recessed service blister", blister, "cast", detail=1.07)
    cover.data.materials.append(b.mats["rubber"])
    for face in dark_faces:
        cover.data.polygons[face].material_index = 1

    # The drilled returns fit under the curved edge of the armored visor.
    rail_profile = [(-.264, .277), (-.244, .264), (.179, .289), (.206, .306),
                    (.198, .325), (.165, .334), (-.18, .310), (-.250, .298)]
    rail_stations = [(-.207, .285), (-.018, .300), (.161, .311)]
    for sign, side in [(-1, "port"), (1, "starboard")]:
        def rail(y, z, thick):
            # Slight plan taper follows the narrows at the rear of the pressing.
            return pt(sign * (.306 - .048*(y + .16)) + thick, y, z)
        drilled = drilled_plate(rail, rail_profile,
                                [circle2d(y, z, .008, 20) for y, z in rail_stations],
                                .019, .0019)
        piece(side + " removable visor return", drilled, "cast")
        axis = sign * ACROSS
        for i, (y, z) in enumerate(rail_stations, 1):
            piece(f"{side} visor screw {i}", socket_screw(rail(y, z, sign*.009), axis, .0102),
                  "dark", detail=.78)

    # Two shoulder cables in the reference leave the back horizontally, then turn down
    # into fixed roof glands. Their weighted ends continue to meet those glands in yaw.
    # The small cable box straddles the roof's break toward the shoulder. Its lower
    # rim follows both facets of that roof while its gland seats share a level top.
    box_x, box_y = .343, .432
    def cab_roof(world):
        t = (world.y+.12)/.60
        w, h = .77 + t*(.625-.77), .696 + t*(.595-.696)
        corner = max(0., (abs(world.x)-.62*w)/(.27*w))
        return 3.91 + .010*t + h*(1.-.21*corner)
    rims = []
    for level, w, d, cut in [(None, .117, .066, .017), (.024, .116, .064, .017),
                             (.036, .109, .060, .016), (.038, .103, .054, .013)]:
        ring = []
        for x, y in chamfer_rect(w, d, cut):
            p = pt(box_x+x, box_y+y, level or 0.)
            if level is None:
                p.z = cab_roof(p) - .008
            ring.append(p)
        rims.append(ring)
    distribution_box = Surface()
    distribution_box.wrap(rims)
    # The roof-facing footprint spans two planes; triangulate that hidden cap.
    foot_center = sum(rims[0], V((0, 0, 0))) / len(rims[0])
    for i, p in enumerate(rims[0]):
        distribution_box.cap([foot_center, rims[0][(i+1) % len(rims[0])], p])
    distribution_box.cap(rims[-1])
    piece("twin-gland roof box", distribution_box, "cast", torso)

    cables = []
    for side, x, end_x, end_y in [("inboard", .054, .279, .427),
                                 ("outboard", .147, .406, .436)]:
        socket = pt(x, .220, .249)
        piece(side + " rear plug seat", lathe(socket, BACK, [(-.008, .030), (.003, .034),
              (.013, .034), (.018, .028)], 40, bore=.017), "dark")
        piece(side + " rear compression gland", lathe(socket, BACK, [(.012, .026),
              (.017, .032), (.043, .032), (.048, .026), (.057, .023)], 6, bore=.015,
              smooth=False), "bronze")
        roof = pt(end_x, end_y, .038)
        piece(side + " deck feed-through", lathe(roof, Z, [(-.013, .035), (.003, .047),
              (.010, .047), (.017, .036), (.029, .034), (.036, .030)], 48, bore=.018),
              "cast", torso)
        piece(side + " deck gland nut", lathe(roof, Z, [(.028, .030), (.034, .037),
              (.056, .037), (.062, .028), (.070, .024)], 6, bore=.015, smooth=False),
              "nickel", torso)
        plug_z = .038 + .065
        path = [pt(x, .270, .249), pt(x+.003, .292, .249), pt(x+.041, .327, .249),
                pt((x+end_x)*.5, .361, .245), pt(end_x-.058, end_y-.031, .232),
                pt(end_x-.019, end_y-.010, .206), pt(end_x-.003, end_y-.002, .172),
                pt(end_x, end_y, .139), pt(end_x, end_y, plug_z)]
        tube = piece(side + " flexible signal cable", hose(path, .018, 16, 5), "rubber")
        cables.append((tube, path[0], path[-1]))
    bpy.context.view_layer.update()
    for tube, start, end in cables:
        group = tube.vertex_groups.new(name="Fixed deck gland")
        chord = end - start
        for vertex in tube.data.vertices:
            world = tube.matrix_world @ vertex.co
            progress = (world-start).dot(chord)/chord.length_squared
            t = max(0., min(1., (progress-.18)/.65))
            group.add([vertex.index], t*t*(3-2*t), 'REPLACE')
        hook = tube.modifiers.new("Follow the fixed deck gland", "HOOK")
        hook.object = torso
        hook.vertex_group = group.name
        hook.matrix_inverse = torso.matrix_world.inverted() @ tube.matrix_world
