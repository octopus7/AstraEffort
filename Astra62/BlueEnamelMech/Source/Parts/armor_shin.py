"""Form the cobalt shin pressing and fit its exposed inboard return in rest space."""

import math

from mathutils import Matrix
from mathutils.geometry import delaunay_2d_cdt

from mech_geometry import REST, Surface, V, X, circle2d, inset, lathe
from Parts.shins import GUARD_ROWS, Shank, guard_depth


WALL = .013
# Sheet coordinates are distance aft of the enamel edge in metres, then station
# as a fraction of ankle-to-knee length. Both end ears turn past the face plate.
PROFILE = (
    (0, .139), (.007, .124), (.028, .112), (.048, .094), (.065, .077),
    (.082, .069), (.100, .070), (.112, .079), (.120, .090), (.117, .099),
    (.103, .109), (.089, .120), (.080, .132), (.075, .146), (.074, .157),
    (.077, .171), (.084, .183), (.098, .197), (.117, .209), (.131, .222),
    (.135, .304), (.135, .490), (.140, .605), (.153, .665),
    (.159, .694), (.158, .718), (.149, .738), (.134, .749), (.109, .753),
    (.096, .762), (.081, .781), (.061, .795), (.037, .816), (.021, .823),
    (.010, .820), (.002, .806), (0, .786), (0, .766), (0, .716),
    (0, .610), (0, .390), (0, .203), (0, .163))
PINS = (("lower", .044, .127), ("upper", .063, .711))


def smoothstep(value):
    t = min(1., max(0., value))
    return t * t * (3 - 2 * t)


def inboard_edge(fraction):
    for low, high in zip(GUARD_ROWS, GUARD_ROWS[1:]):
        if fraction <= high[0]:
            t = max(0., (fraction - low[0]) / (high[0] - low[0]))
            return low[2] + t * (high[2] - low[2])
    return GUARD_ROWS[-1][2]


def form_guard(ctx, frame, shin):
    guard = ctx.obj("Shin detail | R crowned enamel splashboard")
    axis = frame.span.normalized()
    across = (X - axis * X.dot(axis)).normalized()
    datum = ctx.bench.joint("R shin armor | transverse press datum",
                            frame.at(0, frame.length * .50, .374), shin, None)
    datum.rotation_mode = 'QUATERNION'
    datum.rotation_quaternion = Matrix((across, frame.aft, axis)).transposed().to_quaternion()
    datum.empty_display_size = .045

    # Keep the original packed, UV-painted mesh as Basis. Draw the free sheet
    # forward before rolling it back toward the carrier; this provides crown
    # clearance over the casting while both screw rows and the return stay put.
    guard.shape_key_add(name="Basis")
    stock = guard.shape_key_add(name="Crown draw allowance")
    stock.value = 1.
    free = guard.vertex_groups.new(name="Free field between fixed bolt lands")
    up = X.cross(frame.aft)
    for vertex in guard.data.vertices:
        delta = guard.matrix_world @ vertex.co - frame.ankle
        fraction = delta.dot(up) / frame.length
        x = delta.x - frame.span.x * fraction
        weight = (smoothstep((fraction - .223) / .17) *
                  smoothstep((.813 - fraction) / .142) *
                  smoothstep((inboard_edge(fraction) - x - .012) / .085))
        free.add([vertex.index], weight, 'REPLACE')
        stock.data[vertex.index].co = vertex.co - frame.aft * (.027 * weight)

    bend = guard.modifiers.new("Crosswise forming roll", 'SIMPLE_DEFORM')
    bend.deform_method = 'BEND'
    bend.deform_axis = 'Z'
    bend.origin = datum
    bend.vertex_group = free.name
    bend.angle = math.radians(26)


def side_point(frame, aft, station, side):
    fraction = station / frame.length
    edge = inboard_edge(fraction)
    # The first 47 mm turn off the front sheet onto a substantially flat,
    # slightly flared side face. The leading edge nests under the enamel.
    flank = .185 + .031 * smoothstep((fraction - .13) / .57)
    roll = math.sin(min(1., max(0., aft / .047)) * math.pi / 2)
    x = (edge - .009) * (1 - roll) + flank * roll - WALL / 2 + side
    depth = guard_depth(edge, fraction) - .013 - aft
    return frame.at(x, station, depth)


def inside(point, loop):
    x, y = point
    return sum((a[1] > y) != (b[1] > y) and
               x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])
               for a, b in zip(loop, loop[1:] + loop[:1])) % 2 == 1


def side_wall(frame):
    span = frame.length
    outline = [(aft, f * span) for aft, f in PROFILE]
    holes = [circle2d(aft, f * span, .0178, 32) for _, aft, f in PINS]
    # The small dark oblong on the exposed side is an actual through slot.
    slot = []
    for offset, start in ((.016, 0), (-.016, math.pi)):
        for i in range(13):
            angle = start + math.pi * i / 12
            slot.append((.088 + .0065 * math.cos(angle),
                         .382 * span + offset + .0065 * math.sin(angle)))
    loops = [outline, *holes, slot]
    bevel = .0021
    shape = Surface()
    coords, boundaries = [], []
    flat_loops = []
    for index, loop in enumerate(loops):
        cut = inset(loop, -bevel if index else bevel)
        rings = [[side_point(frame, a, s, h) for a, s in path]
                 for path, h in ((cut, -WALL/2), (loop, -WALL/2 + bevel),
                                 (loop, WALL/2 - bevel), (cut, WALL/2))]
        shape.wrap(rings[::-1] if index else rings, smooth=True)
        offset = len(coords)
        boundaries.extend((offset+i, offset+(i+1) % len(cut)) for i in range(len(cut)))
        coords.extend(cut)
        flat_loops.append(cut)

    def on_sheet(p):
        return inside(p, flat_loops[0]) and not any(inside(p, h) for h in flat_loops[1:])

    # Constrain the bore edges and sample the actual fold across its width.
    # A single pair of long triangles here produces a kink beside the upper pin.
    for row in range(38):
        station = (.078 + row * .020) * span
        for aft in (.006, .013, .021, .030, .039, .047, .061, .081, .107, .133, .149):
            if on_sheet((aft, station)):
                coords.append((aft, station))
    verts, _, faces, ids, _, _ = delaunay_2d_cdt([V(p) for p in coords], boundaries,
                                                  [], 0, 1e-7)
    pts = [coords[indices[0]] if indices else tuple(v) for v, indices in zip(verts, ids)]
    outer, inner = shape.chart(), shape.chart()
    for face in faces:
        xy = [pts[i] for i in face]
        center = tuple(sum(p[k] for p in xy) / len(xy) for k in (0, 1))
        if not on_sheet(center):
            continue
        for points, depth, chart in ((xy, WALL/2, outer), (xy[::-1], -WALL/2, inner)):
            shape.face([side_point(frame, a, s, depth) for a, s in points], points, chart, True)
    return shape


def apply(ctx):
    shin = ctx.obj("R axis | knee pitch")
    frame = Shank(REST["R axis | ankle pitch"], REST[shin.name])
    form_guard(ctx, frame, shin)
    bench = ctx.bench
    prefix = "R shin armor | "
    bench.part(prefix + "inboard guard return", side_wall(frame), "nickel", shin, 1.12)
    for label, aft, fraction in PINS:
        station = fraction * frame.length
        p = side_point(frame, aft, station, WALL/2)
        da = side_point(frame, aft + .0005, station, WALL/2) - p
        ds = side_point(frame, aft, station + .0005, WALL/2) - p
        n = da.cross(ds).normalized()
        name = prefix + label
        bench.part(name + " return boss", lathe(p, n, [
            (-.069, .020), (-.066, .024), (-.024, .024), (-.020, .030),
            (-.014, .030), (-.013, .027)], 40, bore=.0147), "cast", shin, .86)
        bench.part(name + " shouldered washer", lathe(p, n, [
            (-.0128, .0166), (-.0001, .0166), (0, .034), (.0025, .037),
            (.0065, .037), (.0085, .034)], 48, bore=.0144), "dark", shin, .97)
        # A captive pin passes through the eye and into the carrier-side boss.
        # The final three rings form the depression in its broad, round end.
        bench.part(name + " captive cross pin", lathe(p, n, [
            (-.056, .0137), (.0086, .0137), (.0088, .026), (.0118, .030),
            (.019, .030), (.0225, .026), (.0225, .011), (.020, .0089),
            (.016, .0089)], 48), "nickel", shin, 1.04)
