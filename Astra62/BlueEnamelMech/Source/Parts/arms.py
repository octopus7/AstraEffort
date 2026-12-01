"""Reference-matched forearm castings, grippers and the bare right shoulder."""

import math

from mech_geometry import (
    REST, Surface, V, X, Y, Z, chamfer_rect, circle2d, drilled_plate,
    hose, lathe, link_web, plate,
)
from refine_shoulder import socket_screw


def label(side, part):
    return f"Arm detail | {side} {part}"


def ccw(poly):
    area = sum(x * v - u * y for (x, y), (u, v) in zip(poly, poly[1:] + poly[:1]))
    return poly if area > 0 else poly[::-1]


def forearm_frame(elbow, wrist):
    """One continuous taper casting, bored through each of its four broad faces."""
    delta = wrist - elbow
    length = math.hypot(delta.y, delta.z)
    front = V((0, delta.z, -delta.y)).normalized()
    start, stop = .122, .615
    skin = Surface()

    def section(v, depth):
        half_x = .193 - .055 * v - .029 * depth
        near = .235 - .041 * v - .026 * depth
        far = -.124 + .026 * v + .026 * depth
        half_f = (near - far) * .5
        middle = (near + far) * .5
        corner = .044 - .010 * v - .012 * depth
        return [(x, f + middle) for x, f in chamfer_rect(half_x, half_f, corner)]

    def point(face, u, v, depth):
        loop = section(v, depth)
        a, b = V(loop[face]), V(loop[(face + 1) % 8])
        x, f = a.lerp(b, (u + 1) * .5)
        # The upper mouth climbs into the outboard elbow ear. The lower mouth
        # turns back towards the wrist and exposes the turned gland below it.
        handed = 1 if delta.x > 0 else -1
        skew = handed * x * (-.24 * (1 - v) + .055 * v)
        t = start + v * (stop - start) + skew
        return elbow + delta * (t / length) + X * x + front * f

    subdivisions = [-1., -.64, .64, 1.]
    border = [(-.64, 0), (.64, 0), (1, 0), (1, 1), (.64, 1), (-.64, 1), (-1, 1), (-1, 0)]

    def opening(face, inset):
        if face == 4:  # Wide milled face toward the camera, the rod lies behind it.
            a, b, top, bottom, slope = .80, .65, .135, .865, .012
        elif face == 0:
            a, b, top, bottom, slope = .67, .55, .200, .810, -.015
        else:
            a, b, top, bottom, slope = .63, .47, .335, .825, .055 if face == 2 else -.055
        a -= inset * .05
        b -= inset * .05
        top += inset * .011
        bottom -= inset * .011
        return [(-a + .080, top - slope), (a - .080, top + slope),
                (a, top + .052 + slope), (b, bottom - .047),
                (b - .082, bottom), (-b + .082, bottom),
                (-b, bottom - .047), (-a, top + .052 - slope)]

    for face in range(8):
        width = (point(face, 1, .5, 0) - point(face, -1, .5, 0)).length
        for depth in (0, 1):
            chart = skin.chart()

            def patch(uvs):
                if depth:
                    uvs = uvs[::-1]
                xyz = [point(face, u, v, depth) for u, v in uvs]
                skin.face(xyz, [(u * width * .5, v * (stop - start)) for u, v in uvs], chart)

            if face % 2:
                for u0, u1 in zip(subdivisions, subdivisions[1:]):
                    patch([(u0, 0), (u1, 0), (u1, 1), (u0, 1)])
            else:
                hole = opening(face, 0)
                for i in range(8):
                    j = (i + 1) % 8
                    patch([border[i], border[j], hole[j], hole[i]])

        if face % 2 == 0:
            lip = [[point(face, u, v, depth) for u, v in opening(face, inset)]
                   for depth, inset in [(0, 0), (.19, 1), (.82, 1), (1, 0)]]
            skin.wrap(lip)

    # Both rims have an external knock-off and a second bevel inside the mouth.
    for v, reverse in [(0, True), (1, False)]:
        extra = delta * ((-.006 if v == 0 else .006) / length)
        rings = [[point(f, u, v, dep) + extra * shift for f in range(8) for u in subdivisions[:-1]]
                 for dep, shift in [(0, 0), (.185, 1), (.85, 1), (1, 0)]]
        if reverse:
            rings = [ring[::-1] for ring in rings]
        skin.wrap(rings[:2])
        skin.annulus(rings[1], rings[2])
        skin.wrap(rings[2:])
    return skin


def forearm(ctx, side, sign, elbow, wrist, lower, palm):
    b = ctx.bench
    old = ["inboard web", "outboard web", "inner spacer", "hose", "inlet cross drilling",
           "inlet union", "return cross drilling", "return union"]
    ctx.remove(*(f"{side} forearm | {part}" for part in old))
    b.part(label(side, "windowed forearm monobloc"), forearm_frame(elbow, wrist), "nickel", lower, 1.16)
    delta = wrist - elbow
    length = math.hypot(delta.y, delta.z)
    front = V((0, delta.z, -delta.y)).normalized()

    def axis(t):
        return elbow + delta * (t / length)

    # The paired ears engage the original elbow pin and widen into the forearm box.
    crown = [(.143 * math.cos(math.pi + i * math.pi / 22),
              .143 * math.sin(math.pi + i * math.pi / 22)) for i in range(23)]
    crown += [(.149, .049), (.159, .122), (.146, .175), (.093, .191),
              (-.097, .182), (-.126, .151), (-.144, .084)]
    for handed, suffix in [(-1, "inner"), (1, "outer")]:
        across = sign * handed

        def ear(f, t, depth):
            spread = .102 + .070 * max(0., min(1., t / .168))
            return axis(t) + front * f + X * (across * spread + depth)

        b.part(label(side, suffix + " elbow clevis"),
               drilled_plate(ear, crown, [circle2d(0, 0, .082, 44)], .059, .005), "cast", lower)
        # The distal neck is narrower than the casting and exposes the live rod.
        toe = [(-.063, -.004), (.038, -.016), (.093, .019), (.072, .067),
               (.072, .118), (.053, .151), (.026, .166), (-.021, .167),
               (-.054, .147), (-.070, .110), (-.074, .034)]
        origin = wrist - delta * (.105 / length)

        def wrist_ear(f, t, depth):
            return origin + delta * (t / length) + front * f + X * (across * .057 + depth)

        b.part(label(side, suffix + " wrist neck"), drilled_plate(wrist_ear, ccw(toe),
               [circle2d(0, .105, .047, 32)], .037, .0035), "dark", lower, .91)

    # A protected oil jumper is attached to the two rear bosses of this casting.
    q0 = axis(.241) - front * .113 - X * sign * .054
    q1 = axis(.518) - front * .104 - X * sign * .052
    b.part(label(side, "rear oil jumper"), hose([q0, q0 - front * .037,
           axis(.302) - front * .164 - X * sign * .050,
           axis(.448) - front * .151 - X * sign * .051, q1 - front * .029, q1], .0125, 14, 4),
           "rubber", lower, .80)
    for i, end in enumerate((q0, q1), 1):
        b.part(label(side, f"rear oil union {i}"), lathe(end, -front,
               [(-.008, .019), (.003, .022), (.019, .022), (.025, .018)], 6, bore=.010, smooth=False),
               "rim", lower, .84)

    # Keep both hydraulic assemblies and their existing track constraints untouched.
    tip = ctx.obj(f"{side} wrist ram / rod eye")
    rod = ctx.obj(f"{side} wrist ram / rod axis")
    base = ctx.obj(f"{side} wrist ram / base eye")
    barrel = ctx.obj(f"{side} wrist ram / sleeve axis")
    stroke = (REST[base.name] - REST[tip.name]).length
    b.part(label(side, "wrist guide collar"), lathe(REST[base.name], Z,
           [(stroke * .596, .065), (stroke * .610, .085), (stroke * .639, .087),
            (stroke * .662, .080), (stroke * .695, .079), (stroke * .706, .066)],
           52, bore=.0395), "nickel", barrel, 1.04)
    b.part(label(side, "wrist guide lip"), lathe(REST[base.name], Z,
           [(stroke * .699, .057), (stroke * .713, .059), (stroke * .718, .051)],
           44, bore=.0365), "dark", barrel, .96)
    b.part(label(side, "wrist swage"), lathe(REST[tip.name], Z,
           [(.052, .047), (.059, .049), (.084, .049), (.093, .041)], 40, bore=.036),
           "rim", rod, .95)


def bearing_caps(ctx, side, sign, pos, joint, title, half_span, radius):
    b = ctx.bench
    remove = ["inner race", "outer race", "inner axle retainer", "outer axle retainer"]
    if title == "wrist":
        remove += ["continuous through axle", "bored knuckle"]
        b.pin(label(side, "wrist crosspin"), pos - X * (half_span + .024), pos + X * (half_span + .024),
              radius * .48, "rim", joint.parent, .97, 40)
        b.part(label(side, "wrist trunnion"), lathe(pos, X,
               [(-.042, .054), (-.036, .067), (.036, .067), (.042, .054)], 44, bore=radius * .51),
               "cast", joint, .95)
    else:
        remove += [f"keeper {i}" for i in range(1, 5)]
    ctx.remove(*(f"{side} {title} | {part}" for part in remove))
    for direction, visible in [(-sign, "inboard"), (sign, "outboard")]:
        out = X * direction
        p = pos + out * half_span
        b.part(label(side, f"{title} {visible} stepped race"), lathe(p, out,
               [(-.059, radius * .78), (-.050, radius * .88), (-.025, radius * .88),
                (-.021, radius * .98), (-.015, radius), (-.005, radius), (.002, radius * .95)],
               48, bore=radius * .54), "nickel", joint, 1.03)
        b.part(label(side, f"{title} {visible} oil seal"), lathe(p, out,
               [(-.001, radius * .85), (.008, radius * .85)], 48, bore=radius * .53),
               "dark", joint, .88)
        b.part(label(side, f"{title} {visible} axle lid"), lathe(p, out,
               [(.004, radius * .72), (.010, radius * .77), (.022, radius * .75),
                (.032, radius * .64), (.033, radius * .55)], 48, bore=radius * .29),
               "cast", joint.parent)
        b.part(label(side, f"{title} {visible} recessed plug"), socket_screw(p + out * .031, out, radius * .308),
               "dark" if title == "elbow" else "rim", joint.parent, .96)


def distal_finger(jp, direction):
    # Octagonal sections give the ground flanks and the tip their own changing planes.
    end = V((-.130, 0, -.198)).normalized()
    travel = V((end.x * direction, 0, end.z))
    across = Y.cross(travel)
    specs = [(.151, -.154, .037, .054, .010), (.154, -.169, .052, .066, .013),
             (.144, -.195, .061, .073, .017), (.117, -.233, .059, .076, .018),
             (.036, -.325, .050, .067, .013), (.014, -.351, .044, .065, .011),
             (-.011, -.376, .036, .061, .009), (-.015, -.380, .032, .056, .008)]
    rings = []
    for x, z, width, depth, cut in specs:
        sweep = max(0., min(1., (-z - .154) / .226))
        c = jp + X * (direction * x * .79) + Z * z - Y * (.033 * sweep)
        rings.append([c + across * a + Y * f for a, f in chamfer_rect(width, depth, cut)])
    s = Surface()
    s.wrap(rings)
    s.cap(rings[0][::-1])
    s.cap(rings[-1])
    return s


def jaw(ctx, side, key, direction, jp, joint, palm):
    b = ctx.bench
    base_name = f"jaw {key} "

    def add(name, surface, material, priority=1.):
        return b.part(label(side, base_name + name), surface, material, joint, priority)

    root = [(-.063, .022), (-.057, .053), (-.026, .073), (.021, .074),
            (.063, .056), (.095, .020), (.166, -.088), (.191, -.134),
            (.188, -.163), (.150, -.196), (.114, -.188), (.079, -.152),
            (.060, -.115), (.019, -.089), (-.029, -.068), (-.059, -.036)]
    # Retain the full ligament around the hinge bore as the heel angles inward.
    mirrored = ccw([(direction * x * (1 - .21 * max(0., min(1., (-z - .035) / .105))), z)
                    for x, z in root])

    def surface(x, z, thick):
        return jp + X * x + Z * z - Y * thick

    add("forged heel", drilled_plate(surface, mirrored, [circle2d(0, 0, .037, 40)], .140, .009), "cast", 1.11)
    add("ground hook", distal_finger(jp, direction), "nickel", 1.14)

    # Replaceable serrated insert follows the inner ground flank of the hook.
    p0 = V((.151 * .79, -.176))
    travel = V((-.161 * .79, -.194)).normalized()
    normal = V((travel.y, -travel.x))
    ridge = [(.047, .044), (.056, .060)]
    for index in range(4):
        t = .058 + index * .031
        ridge.extend([(t, .061 - index * .0025), (t + .018, .065 - index * .0025),
                      (t + .026, .053 - index * .0025)])
    ridge += [(.176, .052), (.196, .045), (.198, .035), (.052, .035)]
    insert = [p0 + travel * t + normal * h for t, h in ridge]
    insert = ccw([(direction * p.x, p.y) for p in insert])
    add("serrated insert", plate(jp - Y * .018, X, Z, insert, .111, .0012), "dark", .99)

    # The demountable tool end and heel move together about the original jaw pivot.
    knuckle = jp + X * (direction * .151 * .79) - Z * .162
    for face_sign, face_name in [(-1, "front"), (1, "back")]:
        normal = Y * face_sign
        p = knuckle + normal * .070
        add(face_name + " knuckle seat", lathe(p, normal,
            [(-.009, .035), (-.003, .040), (.003, .040), (.007, .035)], 36, bore=.020), "nickel", .90)
        add(face_name + " knuckle pin", socket_screw(p + normal * .004, normal, .024), "dark", .91)
    b.pin(label(side, base_name + "through spindle"), jp - Y * .139, jp + Y * .137, .034, "rim", palm)


def gripper(ctx, side, wrist, palm):
    b = ctx.bench
    old = ["gearbox", "gearbox cheek 1", "gearbox cheek 2"]
    old += [f"{part} {key}" for key in ("A", "B") for part in ("finger", "hinge", "pin face")]
    ctx.remove(*(f"{side} claw | {part}" for part in old))
    core = ccw([(-.126, -.044), (-.082, -.016), (.082, -.016), (.126, -.044),
                (.163, -.097), (.143, -.134), (.065, -.143), (.039, -.176),
                (-.039, -.176), (-.065, -.143), (-.143, -.134), (-.163, -.097)])
    b.part(label(side, "gripper carrier"), plate(wrist, X, Z, core, .207, .009), "dark", palm, 1.08)
    for direct, face in [(-1, "port"), (1, "starboard")]:
        normal = X * direct
        p = wrist + normal * .151 + Y * .008 - Z * .163
        b.part(label(side, f"{face} palm worm cover"), lathe(p, normal,
               [(-.017, .064), (-.006, .080), (.012, .086), (.033, .084),
                (.045, .075), (.049, .066)], 40, bore=.036), "cast", palm, 1.02)
        b.part(label(side, f"{face} worm shaft button"), socket_screw(p + normal * .046, normal, .040),
               "nickel", palm, .97)
    cheek = ccw([(-.182, -.178), (-.163, -.149), (-.104, -.134), (-.047, -.146),
                 (.047, -.146), (.104, -.134), (.163, -.149), (.182, -.178),
                 (.178, -.215), (.146, -.244), (.097, -.254), (.047, -.245),
                 (-.047, -.245), (-.097, -.254), (-.146, -.244), (-.178, -.215)])
    for direct, face in [(-1, "front"), (1, "rear")]:
        normal = Y * direct
        p = wrist + normal * .105
        holes = [circle2d(x, -.205, .036, 36) for x in (-.117, .117)]
        cheek_mesh = drilled_plate(lambda x, z, h: p + X * x + Z * z - Y * h,
                                   cheek, holes, .041, .004)
        b.part(label(side, f"{face} gripper gear cover"), cheek_mesh, "nickel" if direct < 0 else "cast", palm, 1.10)
        for x, key in [(-.117, "A"), (.117, "B")]:
            seat = p + X * x - Z * .205 + normal * .020
            b.part(label(side, f"{face} jaw {key} thrust seat"), lathe(seat, normal,
                   [(-.004, .048), (.001, .053), (.008, .053), (.012, .046)], 44, bore=.032), "dark", palm)
            b.part(label(side, f"{face} jaw {key} retainer"), socket_screw(seat + normal * .011, normal, .035), "nickel", palm)
        b.part(label(side, f"{face} gear oil plug"), socket_screw(p - Z * .190 + normal * .020, normal, .023), "cast", palm, .87)
    for direction, key in [(-1, "A"), (1, "B")]:
        pivot = ctx.obj(f"{side} axis | jaw {key}")
        jaw(ctx, side, key, direction, REST[pivot.name], pivot, palm)


def cast_sector(center, profile, low, high):
    # The open bottom exposes the trunnion of the bare shoulder.
    profile = ccw(profile)
    rings = []
    for i in range(51):
        theta = math.radians(low + (high - low) * i / 50)
        radial = Y * math.sin(theta) + Z * math.cos(theta)
        rings.append([center - X * x + radial * r for x, r in profile])
    s = Surface()
    s.wrap(rings, True)
    s.cap(rings[0][::-1])
    s.cap(rings[-1])
    return s


def bare_shoulder(ctx, shoulder, elbow, upper):
    b = ctx.bench
    out = -X
    old = ["inboard web", "outboard web"]
    ctx.remove(*(f"R humerus | {part}" for part in old))
    b.part(label("R", "shoulder reduction housing"), lathe(shoulder, out,
           [(-.218, .177), (-.189, .198), (-.175, .217), (-.141, .217), (-.130, .210),
            (-.106, .213), (-.092, .242), (-.069, .257), (.041, .252), (.104, .234), (.128, .214)],
           64, bore=.119), "cast", upper, 1.16)
    b.part(label("R", "shoulder cast access crown"), cast_sector(shoulder,
           [(-.123, .236), (.038, .236), (.059, .245), (.061, .272), (.049, .287),
            (.010, .295), (-.067, .292), (-.105, .283), (-.123, .269)], -112, 116), "nickel", upper, 1.12)
    b.part(label("R", "shoulder cover split seal"), cast_sector(shoulder,
           [(.053, .240), (.069, .240), (.069, .269), (.056, .274)], -110, 113), "dark", upper, .92)
    b.part(label("R", "shoulder cast end crown"), cast_sector(shoulder,
           [(.065, .232), (.135, .212), (.165, .214), (.171, .234), (.151, .251),
            (.111, .274), (.078, .283), (.067, .278)], -105, 106), "cast", upper, 1.12)
    b.part(label("R", "shoulder input labyrinth"), lathe(shoulder, out,
           [(-.195, .202), (-.185, .214), (-.165, .214), (-.158, .204)], 64, bore=.183), "dark", upper)
    bearing_caps(ctx, "R", -1, shoulder, upper, "shoulder", .228, .187)

    for i, (deg, position) in enumerate([(-83, -.054), (-29, .005), (64, -.029)], 1):
        rad = math.radians(deg)
        n = Y * math.sin(rad) + Z * math.cos(rad)
        p = shoulder + out * position + n * .291
        b.part(label("R", f"shoulder cover screw {i}"), socket_screw(p, n, .021), "dark", upper, .94)

    # The arched oil jumper stays attached to the two ports on the moving crown.
    p = shoulder + out * .092 + Y * .041 + Z * .271
    q = shoulder - out * .172 + Y * .094 + Z * .194
    route = [p, p + Z * .054, p - out * .044 + Z * .098,
             q + out * .087 + Z * .150, q + Z * .090, q]
    b.part(label("R", "shoulder crown oil return"), hose(route, .018, 16, 5), "rubber", upper, .91)
    for i, pos in enumerate((p, q), 1):
        b.part(label("R", f"crown crimp nut {i}"), lathe(pos, Z,
               [(-.008, .024), (.005, .031), (.028, .031), (.037, .023)], 6, bore=.016, smooth=False), "rim", upper, .94)

    top = shoulder + out * .165
    end = elbow + out * .192
    delta = end - top
    length = math.hypot(delta.y, delta.z)
    front = V((0, delta.z, -delta.y)).normalized()

    def point(x, t, depth):
        return top + front * x + delta * (t / length) + X * depth

    rocker = [(-.151, -.029), (-.128, -.093), (-.070, -.132), (.012, -.144),
              (.090, -.119), (.138, -.067), (.149, .007), (.136, .101),
              (.111, .179), (.079, .238), (.068, .296), (.069, .375),
              (.046, .428), (-.003, .463), (-.064, .452), (-.100, .406),
              (-.113, .324), (-.139, .235), (-.163, .140), (-.168, .049)]
    b.part(label("R", "forked upper arm casting"), drilled_plate(point, ccw(rocker),
           [circle2d(0, 0, .092, 44), circle2d(-.021, .366, .045, 32)], .087, .006), "cast", upper, 1.1)
    tongue = point(-.021, .366, .042)
    b.part(label("R", "upper arm extension tongue"), link_web(tongue, end, .079,
           .078, .120, .044, .080, False), "nickel", upper, 1.07)
    b.part(label("R", "upper tongue keeper"), socket_screw(point(-.021, .366, -.046), out, .048), "dark", upper)
    b.part(label("R", "inner shoulder load web"), link_web(shoulder - out * .157,
           elbow - out * .189, .066, .169, .129, .114, .081), "cast", upper, 1.02)


def build(ctx):
    for side, sign in [("L", 1), ("R", -1)]:
        upper = ctx.obj(f"{side} axis | shoulder pitch")
        lower = ctx.obj(f"{side} axis | elbow pitch")
        palm = ctx.obj(f"{side} axis | wrist pitch")
        elbow, wrist = REST[lower.name], REST[palm.name]
        if side == "R":
            bare_shoulder(ctx, REST[upper.name], elbow, upper)
        forearm(ctx, side, sign, elbow, wrist, lower, palm)
        bearing_caps(ctx, side, sign, elbow, lower, "elbow", .235, .150)
        bearing_caps(ctx, side, sign, wrist, palm, "wrist", .078, .062)
        gripper(ctx, side, wrist, palm)
