"""Upper-body hardware visible in the glass-canopy and matched shoulder references."""

import math
from bisect import bisect_right

import bpy
from mathutils import Matrix

from mech_assemblies import CAB, CAB_N, CAB_UP
from mech_geometry import REST, Surface, V, X, Z
from refine_shoulder import guard_normal, guard_point


def shoulder_flange(ctx, shoulder):
    # Develop the strip on a cylindrical tool. The lateral set and the slight
    # change in crown radius are retained in the blank; Bend makes the main arc.
    radius = .430
    crown = V((.93, .020, 4.820))

    def developed(point):
        radial = radius + point.z - crown.z
        along = point.y - crown.y
        return V((point.x - crown.x, radius - math.hypot(radial, along),
                  radius * math.atan2(along, radial)))

    def inside(t):
        # The pressed guard clips its front corners before rolling the edge.
        end = min(t, 1 - t)
        return .14 * (1 - math.sqrt(max(0., 1 - (1 - end / .065) ** 2))) if end < .065 else 0.

    rows = []
    for index in range(89):
        t = .025 + .717 * index / 88
        u = inside(t)
        rail = guard_point(u, t)
        n = guard_normal(u, t)
        step = .0005
        tangent = guard_point(inside(t + step), t + step) - guard_point(inside(t - step), t - step)
        across = tangent.cross(n).normalized()
        # The exposed face tapers into its two ends. The rolled hook grips the
        # underside of the existing pressing without filling its bearing opening.
        end_weight = min(1., index / 5, (88 - index) / 5)
        width = .027 + .008 * math.sin(end_weight * math.pi / 2)
        crown_height = .0044
        section = ((width - .0014, crown_height), (width, crown_height - .0011),
                   (width - .0006, .0019), (.0005, .0019), (-.0054, -.0007),
                   (-.0071, -.0045), (-.0071, -.0147), (-.0051, -.0193),
                   (.001, -.0229), (.0067, -.0229), (.0080, -.0239),
                   (.0076, -.0259), (.0061, -.0265), (-.0005, -.0265),
                   (-.0077, -.0222), (-.0102, -.0162), (-.0102, -.0038),
                   (-.0080, .0013), (-.0025, crown_height), (.002, crown_height + .0008))
        # The short downturned front lip protrudes below the rolled edge. Open
        # the hook locally on that bend while keeping the visible land aligned.
        nose_allowance = .007 * max(0., 1 - (t - .025) / .036)
        row = []
        for w, h in section:
            clearance = nose_allowance * max(0., min(1., -h / .006))
            row.append(developed(rail + across * (w - clearance) + n * h))
        rows.append(row)

    strip = Surface()
    strip.wrap(rows, closed=True)
    strip.cap(rows[0][::-1])
    strip.cap(rows[-1])
    piece = ctx.bench.part('L guard | inboard folded retaining flange', strip, 'nickel', shoulder, 1.15)
    # Bench centres meshes. Put the manufacturing origin back on the mandrel so
    # the neutral axis and measured bend stay editable in the saved modifier.
    centre = sum(strip.verts, V((0., 0., 0.))) / len(strip.verts)
    piece.data.transform(Matrix.Translation(centre))
    piece.location = crown - REST[shoulder.name]
    piece.rotation_euler.x = -math.pi / 2
    arc = max(p.z for p in strip.verts) - min(p.z for p in strip.verts)
    bend = piece.modifiers.new('Form on the 430 mm shoulder mandrel', 'SIMPLE_DEFORM')
    bend.deform_method, bend.deform_axis, bend.angle = 'BEND', 'X', arc / radius
    piece['forming_radius_m'] = radius
    piece['exposed_face_width_m'] = .035


def hose_stations(hose):
    """Read the circular stations of the existing hose from its capped quad tube."""
    mesh = hose.data
    neighbours = [set() for _ in mesh.vertices]
    for edge in mesh.edges:
        a, b = edge.vertices
        neighbours[a].add(b)
        neighbours[b].add(a)
    caps = [p for p in mesh.polygons if len(p.vertices) > 4]
    start = max(caps, key=lambda face: (hose.matrix_world @ face.center).z)
    ring = list(start.vertices)
    previous = set()
    stations = []
    while ring:
        points = [hose.matrix_world @ mesh.vertices[i].co for i in ring]
        center = sum(points, V((0., 0., 0.))) / len(points)
        stations.append((center, (points[0] - center).normalized()))
        excluded = set(ring) | previous
        onward = [neighbours[i] - excluded for i in ring]
        if not any(onward):
            break
        if any(len(v) != 1 for v in onward):
            raise ValueError('The existing return hose must have circular quad stations')
        previous, ring = set(ring), [v.pop() for v in onward]
    return stations


def return_jacket(ctx, hose):
    # The existing ferrule and strain relief stay visible. Only the exposed run
    # immediately below them gets the dark, close-pitched anti-chafe jacket.
    stations = hose_stations(hose)
    distances = [0.]
    tangents = []
    for i, (center, _) in enumerate(stations):
        if i:
            distances.append(distances[-1] + (center - stations[i - 1][0]).length)
        tangents.append((stations[min(i + 1, len(stations) - 1)][0] -
                         stations[max(i - 1, 0)][0]).normalized())

    start, end, pitch = .063, .274, .0076
    sides, intervals = 32, 228
    outer, bore = [], []
    for j in range(intervals + 1):
        along = start + (end - start) * j / intervals
        i = bisect_right(distances, along) - 1
        f = (along - distances[i]) / (distances[i + 1] - distances[i])
        pos = stations[i][0].lerp(stations[i + 1][0], f)
        d = tangents[i].lerp(tangents[i + 1], f).normalized()
        radial = stations[i][1].lerp(stations[i + 1][1], f)
        radial = (radial - d * radial.dot(d)).normalized()
        cross = d.cross(radial)
        fade = max(0., min(1., (along - start) / pitch, (end - along) / pitch))
        fade = fade ** 2 * (3 - 2 * fade)
        shell_row, bore_row = [], []
        for k in range(sides):
            a = math.tau * k / sides
            direction = radial * math.cos(a) + cross * math.sin(a)
            ridge = .5 + .5 * math.cos(math.tau * (along - start) / pitch - a)
            shell_row.append(pos + direction * (.0253 + .0032 * fade * ridge ** 2))
            bore_row.append(pos + direction * .0241)
        outer.append(shell_row)
        bore.append(bore_row)

    jacket = Surface()
    jacket.wrap(outer, True)
    jacket.annulus(outer[0][::-1], bore[0][::-1])
    jacket.annulus(outer[-1], bore[-1])
    # Only the bore needs the existing hose's rate of curvature; the outer
    # stations are denser to describe the silhouette of each spiral crest.
    jacket.wrap(list(reversed(bore[::6])), True)
    piece = ctx.bench.part('L rotary case | corrugated return jacket', jacket, 'rubber', hose.parent, 1.)
    piece['corrugation_pitch_m'] = pitch
    piece['jacketed_length_m'] = end - start

    # Match the original hose's soft transition to its fixed cab port in a pose.
    bpy.context.view_layer.update()
    port = ctx.obj('L rotary case | return bulkhead fitting')
    port_center = V((.691, -.162, 3.778))
    group = piece.vertex_groups.new(name='Cabin end')
    for vert in piece.data.vertices:
        distance = (piece.matrix_world @ vert.co - port_center).length
        blend = max(0., min(1., (.38 - distance) / .25))
        group.add([vert.index], blend * blend * (3 - 2 * blend), 'REPLACE')
    hook = piece.modifiers.new('Flex with the return and its fixed union', 'HOOK')
    hook.object, hook.vertex_group = port.parent, group.name
    hook.matrix_inverse = port.parent.matrix_world.inverted() @ piece.matrix_world


def canopy_header(ctx, torso):
    # This is the short bare-steel bridge just behind the blue upper glass rail.
    # The two underside rebates clear the original hinge butts. The centre sits
    # on the uncut plane of the fixed cab roof and moves with that roof.
    front = CAB - CAB_N * .033 + CAB_UP * .645
    slope = (4.606 - front.z) / (-.12 - front.y)
    widths = (-.327, -.319, -.296, -.160, -.146, -.128, 0.,
              .128, .146, .160, .296, .319, .327)
    rows = []
    for x in widths:
        cut = max(0., abs(x) - .306)
        nose, tail = -.352 + cut, -.254 - cut * .65
        rebate = max(0., min(1., (abs(x) - .128) / .018))

        def underside(y):
            roof = front.z + (y - front.y) * slope
            return roof + .0006 + .023 * rebate * max(0., min(1., (-.284 - y) / .066))

        def upper(y):
            return 4.557 + .22 * (y + .352) - max(0., abs(x) - .319) * .32

        profile = [(nose + .0025, upper(nose) - .0025), (nose, upper(nose) - .006),
                   (nose, underside(nose) + .002), (nose + .002, underside(nose + .002)),
                   (-.284, underside(-.284)), (tail - .003, underside(tail - .003)),
                   (tail, underside(tail) + .002), (tail, upper(tail) - .005),
                   (tail - .0045, upper(tail - .0045)), (nose + .008, upper(nose + .008))]
        rows.append([V((x, y, z)) for y, z in profile])
    bridge = Surface()
    bridge.wrap(rows)
    bridge.cap(rows[0][::-1])
    bridge.cap(rows[-1])
    ctx.bench.part('Cab roof | transverse brow header', bridge, 'nickel', torso, 1.08)


def apply(ctx):
    shoulder = ctx.obj('L axis | shoulder pitch')
    shoulder_flange(ctx, shoulder)
    return_jacket(ctx, ctx.obj('L rotary case | flexible return'))
    canopy_header(ctx, ctx.obj('Axis | canopy top hinge').parent)
