"""Rolled cobalt wear strip on the inner arris of the right outboard ground shoe."""

import math

import bpy
from mathutils.bvhtree import BVHTree

from mech_geometry import REST, Surface, V, X


NAME = 'Armor toe | R outboard cobalt wear strip'
SHOE = 'Foot detail | R outboard splayed toe shoe'

# Across the folded section, from the narrow polished top return to the blue
# inward cheek. Coordinates are fractions of the supporting casting's section.
SECTION = ((.246, 1.), (.235, 1.), (.216, 1.), (.201, .991),
           (.183, .980), (.174, .968), (.147, .932), (.115, .890),
           (.071, .752), (.016, .580), (.012, .474), (.0097, .410))


def shoe_bed(shoe, ankle_x):
    points = [shoe.matrix_world @ v.co for v in shoe.data.vertices]
    tree = BVHTree.FromPolygons(points, [list(p.vertices) for p in shoe.data.polygons])
    groups = {}
    for point in points:
        groups.setdefault(round(point.y, 6), []).append(point)
    sections = []
    for y, row in sorted(groups.items()):
        across = [ankle_x - p.x for p in row]
        sections.append((y, min(across), max(across), min(p.z for p in row), max(p.z for p in row)))

    def section_at(y):
        for a, b in zip(sections, sections[1:]):
            if y <= b[0] + 1e-7:
                t = (y - a[0]) / (b[0] - a[0])
                return tuple(x + (z - x) * t for x, z in zip(a[1:], b[1:]))
        raise ValueError('Wear-strip terminal lies outside the saved casting')

    def contact(p):
        actual, _, _, distance = tree.find_nearest(p)
        if distance > .002:
            raise ValueError(f'Toe support surface differs by {distance:.4f} m')
        return actual

    front = sections[0][0]
    back = front + .357
    on_front = []
    inner, outer, floor, roof = section_at(front)
    for i, (u, v) in enumerate(SECTION):
        t = i / (len(SECTION) - 1)
        upper = V((ankle_x - inner - (outer - inner) * u, front, floor + (roof - floor) * v))
        lower = V((ankle_x - inner - (outer - inner) * (.262 - .198 * t), front,
                   .080 + .0035 * abs(2 * t - 1) ** 4))
        on_front.append((lower, upper))
    grid = [[contact(a.lerp(b, t)) for a, b in on_front] for t in (0, .15, .37, .61, .83, 1)]
    landmarks = [front, *[s[0] for s in sections if front < s[0] < back], back]
    for a, b in zip(landmarks, landmarks[1:]):
        count = max(2, math.ceil((b - a) / .012))
        for i in range(1, count + 1):
            nominal = a + (b - a) * i / count
            row = []
            for k, (u, v) in enumerate(SECTION):
                t = k / (len(SECTION) - 1)
                # Clip the return corners just ahead of the existing saddle.
                runout = max(0., (nominal - back + .022) / .022)
                y = nominal - .008 * runout * abs(2 * t - 1) ** 5
                inner, outer, floor, roof = section_at(y)
                p = V((ankle_x - inner - (outer - inner) * u, y, floor + (roof - floor) * v))
                row.append(contact(p))
            grid.append(row)
    return grid, front


def perimeter(grid):
    return grid[0] + [row[-1] for row in grid[1:]] + grid[-1][-2::-1] + [row[0] for row in grid[-2:0:-1]]


def apply(ctx):
    shoe = ctx.obj(SHOE)
    ankle = ctx.obj('R axis | ankle pitch')
    grid, front = shoe_bed(shoe, REST[ankle.name].x)
    # The neutral sheet starts nearly vertical at the tip. The live X bend
    # supplies the fore/aft roll. Only the casting draft remains in the blank.
    radius = .312
    datum = V((REST[ankle.name].x - .230, front + .003, .076))
    def undevelop(p):
        local = p - datum
        arm = radius - local.y
        return datum + V((local.x, radius - math.hypot(arm, local.z),
                          radius * math.atan2(local.z, arm)))

    top, back = [], []
    for i, row in enumerate(grid):
        upper, lower = [], []
        for j, p in enumerate(row):
            across = row[min(len(row) - 1, j + 1)] - row[max(0, j - 1)]
            along = grid[min(len(grid) - 1, i + 1)][j] - grid[max(0, i - 1)][j]
            normal = across.cross(along).normalized()
            upper.append(undevelop(p + normal * .0056))
            lower.append(undevelop(p - normal * .00016))
        top.append(upper)
        back.append(lower)

    s = Surface()
    s.wrap(top, closed=False)
    polished_count = 2 * (len(grid) - 1)
    s.wrap(back[::-1], closed=False)
    outer, inner = perimeter(top), perimeter(back)
    edge = []
    for i, (a, b) in enumerate(zip(outer, inner)):
        tangent = (outer[(i + 1) % len(outer)] - outer[i - 1]).normalized()
        relief = tangent.cross((a - b).normalized()).normalized() * .00075
        edge.append(b.lerp(a, .65) + relief)
    s.wrap([inner, edge, outer], True)
    obj = ctx.bench.part(NAME, s, 'paint', ankle, 1.15)
    # Retain the common projected UV charts while placing the object origin on
    # the forming datum. The cylinder's axis is local X through this origin.
    center = sum(s.verts, V((0., 0., 0.))) / len(s.verts)
    for v in obj.data.vertices:
        v.co += center - datum
    obj.location = datum - REST[ankle.name]
    obj.data.materials.append(ctx.bench.mats['nickel'])
    for poly in obj.data.polygons[:polished_count]:
        poly.material_index = 1
    obj.data.update()
    length = max(v.co.z for v in obj.data.vertices) - min(v.co.z for v in obj.data.vertices)
    bend = obj.modifiers.new('Toe roll | adjustable forming angle', 'SIMPLE_DEFORM')
    bend.deform_method = 'BEND'
    bend.deform_axis = 'X'
    bend.angle = length / radius
    obj['stock_thickness_m'] = .0056
    obj['bend_radius_m'] = radius
    obj['bend_angle_degrees'] = math.degrees(bend.angle)
    obj['seat'] = SHOE
    # Sample the unbent blank so the tangent-space press will travel with the bend.
    obj['press_reference_curve'] = [axis for row in top[1:-1] for axis in row[4]]
    obj['wear_detail'] = 'Bare crown return, rolled edge and a 0.8 mm normal-mapped land on the inward cheek'
    bpy.context.view_layer.update()
    return obj
