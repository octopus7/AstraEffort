"""Serviceable three-objective head optics. Dimensions are in metres.

The reference resolves the three barrels, the larger projecting centre eye,
dark convex glass and narrow metal rims. The glass prescriptions, internal
stops and method of retention are a mechanical interpretation of that view.
"""

import math

from mech_geometry import REST, Surface, Z, circle2d, drilled_plate, lathe
from mech_materials import basic, node
from refine_shoulder import socket_screw

from .head import ACROSS, BACK


FORWARD = -BACK
PREFIX = "Camera optics | "
BRIDGE_FINISH = "Optics | Phosphated carrier steel"
# Centre x, centre z correction, outer radius, lip reach, crown sag and stop radius.
# Reach is measured forward of the optical carrier's mid-plane.
CHANNELS = (
    ("port", -.181, .006, .060, .076, .338, .455),
    ("primary", 0., 0., .084, .098, .379, .421),
    ("starboard", .177, .006, .063, .075, .355, .439),
)
CROWN_FRONT_EDGE = -.221
CROWN_REAR_EDGE, CROWN_REAR_SAG = -.296, .157
RELAY_FRONT_EDGE, RELAY_FRONT_SAG = -.828, .239


def finishes():
    """Local optical finishes. Nothing here edits an existing cabin material."""
    result = {}
    result["bridge"], _ = basic(BRIDGE_FINISH, (.085, .088, .087), .74, .46)
    for key, label, color, metal, rough, variation in (
            ("barrel", "Black oxide on turned steel", (.073, .066, .056), .84, .315, .052),
            ("retainer", "Graphite nickel bezel", (.119, .107, .090), .86, .305, .048),
            ("edge", "Exposed machined bevel", (.250, .234, .204), .93, .286, .043),
            ("black", "Optical black on baffles", (.009, .010, .012), .12, .558, .035),
            ("leaf", "Dry graphite diaphragm", (.013, .016, .020), .31, .459, .029)):
        mat, bsdf = basic("Optics | " + label, color, metal, rough)
        tree = mat.node_tree
        coord = node(tree, "ShaderNodeTexCoord", "Local machining coordinates", -620, 90)
        grain = node(tree, "ShaderNodeTexNoise", "Fine finish variation", -430, 90)
        grain.inputs["Scale"].default_value = 860.
        grain.inputs["Detail"].default_value = 2.
        tree.links.new(coord.outputs["Object"], grain.inputs["Vector"])
        remap = node(tree, "ShaderNodeMapRange", "Surface roughness interval", -180, 90)
        remap.inputs["To Min"].default_value = rough - variation
        remap.inputs["To Max"].default_value = rough + variation
        tree.links.new(grain.outputs["Fac"], remap.inputs["Value"])
        tree.links.new(remap.outputs["Result"], bsdf.inputs["Roughness"])
        if key == "leaf":
            bsdf.inputs["Specular IOR Level"].default_value = .29
        result[key] = mat

    for key, label, color, ior, rough, film in (
            ("crown", "AR crown objective", (.986, .991, .996), 1.517, .015, 99.),
            ("relay", "AR rear relay glass", (.961, .976, .996), 1.613, .022, 125.)):
        mat, bsdf = basic("Optics | " + label, color, 0., rough)
        bsdf.inputs["Transmission Weight"].default_value = 1.
        bsdf.inputs["IOR"].default_value = ior
        bsdf.inputs["Thin Film Thickness"].default_value = film
        bsdf.inputs["Thin Film IOR"].default_value = 1.38
        result[key] = mat
    result["receiver"], _ = basic("Optics | Image-plane absorber", (.015, .021, .030), .14, .407)
    return result


def keyed_retainer(center, radius, clocking):
    """Two opposed key pockets cut into the face of an annular retaining nut."""
    steps = 96
    angle_grid = {round(i * math.tau / steps, 9) for i in range(steps)}
    for offset in (clocking, clocking + math.pi):
        for delta in (-3.05, -2.45, 2.45, 3.05):
            angle_grid.add(round((offset + math.radians(delta)) % math.tau, 9))
    angles = sorted(angle_grid)
    spokes = [ACROSS * math.cos(a) + Z * math.sin(a) for a in angles]
    relief = []
    for a in angles:
        # The flat 4.9 degree slot floor ends in a small bevel on either side.
        distance = abs((a - clocking + math.pi / 2) % math.pi - math.pi / 2)
        relief.append(max(0., min(1., (3.05 - math.degrees(distance)) / .60)))
    # Axial position, radius and participation in the key recess. Each interval
    # has a material role; the exposed witness bevel is a narrow turned surface.
    profile = [
        (-.282, .932, 0), (-.237, .970, 0), (-.179, .978, 0),
        (-.155, .966, 0), (-.132, .966, 0), (-.115, .987, 0),
        (-.043, .987, 0), (-.012, .960, 0), (0., .940, 0),
        (.004, .928, 0), (.004, .917, 1), (.004, .903, 1),
        (-.009, .894, 1), (-.022, .888, 1), (-.022, .875, 1),
        (-.013, .867, 1), (-.008, .861, 1), (-.008, .840, 1),
        (-.015, .818, 1), (-.034, .792, 1), (-.076, .770, .35),
        (-.135, .770, 0), (-.155, .785, 0), (-.259, .785, 0),
        (-.282, .810, 0),
    ]
    rings = [[center + FORWARD * ((z - cut * slot * .037) * radius) + spoke * (r * radius)
              for spoke, slot in zip(spokes, relief)] for z, r, cut in profile]
    shell = Surface()
    bands = {"edge": [], "barrel": [], "black": []}
    for i, ring in enumerate(rings):
        begin = len(shell.faces)
        shell.wrap([ring, rings[(i + 1) % len(rings)]], smooth=i in (1, 3, 5, 13, 19, 20, 22))
        if i in (7, 15):
            bands["edge"].extend(range(begin, len(shell.faces)))
        elif i in (12, 13, 14, 16, 17, 18, 19):
            bands["barrel"].extend(range(begin, len(shell.faces)))
        elif i >= 20:
            bands["black"].extend(range(begin, len(shell.faces)))
    return shell, bands


def spherical_height(clear_radius, sag, edge_depth, distance):
    curvature_radius = (clear_radius * clear_radius + sag * sag) / (2 * sag)
    return edge_depth + sag - distance * distance / (
        curvature_radius + math.sqrt(curvature_radius * curvature_radius - distance * distance))


def annular_profile(center, radius, profile, segments, smooth_bands):
    spokes = [ACROSS * math.cos(i * math.tau / segments) + Z * math.sin(i * math.tau / segments)
              for i in range(segments)]
    rings = [[center + FORWARD * (d * radius) + spoke * (ratio * radius) for spoke in spokes]
             for d, ratio in profile]
    mesh = Surface()
    for j, ring in enumerate(rings):
        mesh.wrap([ring, rings[(j + 1) % len(rings)]], smooth=j in smooth_bands)
    return mesh


def lens(center, radius, clear, front_edge, front_sag, rear_edge, rear_sag, segments):
    """Two optical surfaces meet a real ground edge; both poles have radial UVs."""
    mesh = Surface()
    spokes = [ACROSS * math.cos(i * math.tau / segments) + Z * math.sin(i * math.tau / segments)
              for i in range(segments)]

    def optical_surface(edge, sag, front):
        chart = mesh.chart()
        pole = center + FORWARD * ((edge + sag) * radius)
        prev, previous_uv = None, None
        for step in range(1, 13):
            distance = clear * step / 12
            depth = spherical_height(clear, sag, edge, distance) * radius
            ring = [center + FORWARD * depth + spoke * (distance * radius) for spoke in spokes]
            uv = [(distance * radius * math.cos(i * math.tau / segments),
                   distance * radius * math.sin(i * math.tau / segments)) for i in range(segments)]
            for i in range(segments):
                j = (i + 1) % segments
                if prev is None:
                    points, coords = [pole, ring[i], ring[j]], [(0, 0), uv[i], uv[j]]
                else:
                    points = [prev[i], ring[i], ring[j], prev[j]]
                    coords = [previous_uv[i], uv[i], uv[j], previous_uv[j]]
                mesh.face(points if front else points[::-1], coords if front else coords[::-1],
                          chart, smooth=True)
            prev, previous_uv = ring, uv
        return prev

    back = optical_surface(rear_edge, rear_sag, False)
    front = optical_surface(front_edge, front_sag, True)
    mesh.wrap([back, front], smooth=True)
    return mesh


def diaphragm(center, radius, clear):
    """Seven closed stamped sectors, individually separated at their visible seams."""
    mesh = Surface()
    count, samples = 7, 7
    sector = math.tau / count
    curl, gap = .33, .0025  # radians

    def xy(length, angle):
        return length * math.cos(angle), length * math.sin(angle)

    def inner(t):
        # Curved free blade edges keep the open iris nearly circular.
        x0, y0 = xy(clear, 0.)
        x1, y1 = xy(clear, sector)
        arc_x, arc_y = xy(clear, sector * t)
        return (.23 * (x0 + (x1 - x0) * t) + .77 * arc_x,
                .23 * (y0 + (y1 - y0) * t) + .77 * arc_y)

    def seam(angle, t):
        return xy(clear + (.721 - clear) * t, angle + curl * t * t)

    for i in range(count):
        a = i * sector + .17
        coords = [seam(0., j / samples) for j in range(samples + 1)]
        coords += [xy(.721, curl + sector * j / samples) for j in range(1, samples + 1)]
        coords += [seam(sector, j / samples) for j in reversed(range(samples))]
        coords += [inner(j / samples) for j in reversed(range(1, samples))]
        # Contract angles around their local midline. The resulting hairline gaps
        # separate the leaves; a dark annular seat immediately behind seals them.
        outline = []
        for x, y in coords:
            angle = math.atan2(y, x)
            angle += a + gap * (sector * .5 - angle)
            d = math.hypot(x, y) * radius
            outline.append((d * math.cos(angle), d * math.sin(angle)))
        rings = [[center + ACROSS * x + Z * y + FORWARD * z for x, y in outline]
                 for z in (-.566 * radius - .00024, -.566 * radius)]
        mesh.face(rings[0][::-1], outline[::-1], mesh.chart())
        mesh.wrap(rings)
        mesh.face(rings[-1], outline, mesh.chart())
    return mesh


def apply(ctx):
    bench = ctx.bench
    yaw = ctx.obj("Axis | sensor azimuth")
    origin = REST[yaw.name]
    carrier_center = origin + FORWARD * .289 + Z * .229
    ctx.remove("Head detail | three-bore scalloped optical carrier",
               *("Head detail | " + channel[0] + " " + part for channel in CHANNELS
                 for part in ("objective cartridge", "keyed lens bezel", "aperture stop",
                              "coated rear element", "crown glass")))
    surface = finishes()

    def part(name, shape, base, optical=None, priority=1.):
        obj = bench.part(PREFIX + name, shape, base, yaw, priority)
        obj["camera_optic_channel"] = "bridge"
        obj["camera_optic_role"] = name
        if optical:
            obj.data.materials[0] = surface[optical]
        return obj

    # The casting keeps the three lens shoulders on one register. Its two
    # captive socket screws pass through the open bores beside the centre cell.
    left = [(-.268, .041), (-.266, -.018), (-.254, -.043), (-.234, -.060),
            (-.208, -.069), (-.178, -.072), (-.146, -.065), (-.122, -.055),
            (-.109, -.053), (-.098, -.059), (-.082, -.078), (-.061, -.094),
            (-.033, -.104)]
    outline = (left + [(0, -.107)] + [(-x, z) for x, z in reversed(left)]
               + [(.250, .070), (.190, .080), (.112, .081), (.082, .092),
                  (-.082, .092), (-.112, .081), (-.190, .080), (-.250, .070)])
    screws = [(-.097, .042), (.096, .043)]
    holes = [circle2d(x, dz, .946 * r, 64) for _, x, dz, r, *_ in CHANNELS]
    holes += [circle2d(x, z, .0046, 24) for x, z in screws]
    carrier = drilled_plate(lambda x, z, d: carrier_center + ACROSS * x + Z * z + FORWARD * d,
                            outline, holes, .054, .0018)
    part("three-bore mounting bridge", carrier, "cast", "bridge")
    for i, (x, z) in enumerate(screws, 1):
        seat = carrier_center + ACROSS * x + Z * z + FORWARD * .0275
        part(f"carrier socket {i}", socket_screw(seat, FORWARD, .0065), "dark", "barrel", .85)
        part(f"carrier fastener shank {i}", lathe(seat, FORWARD, [(-.057, .0038),
             (-.054, .00425), (-.0013, .00425)], 24), "dark", "barrel", .72)

    for i, (label, x, dz, r, reach, sag, stop) in enumerate(CHANNELS):
        axis = carrier_center + ACROSS * x + Z * dz
        lip = axis + FORWARD * reach
        def fitted(name, shape, base, material=None, priority=1.):
            item = part(label + " " + name, shape, base, material, priority)
            item["camera_optic_channel"] = label
            item["camera_optic_role"] = name
            return item

        # A close sliding fit through the casting; the flange bears on its front.
        # The retaining nut seats in the last step, leaving the bore open.
        cartridge = lathe(axis, FORWARD, [(-.034, .914*r), (-.030, .942*r),
                         (.0268, .942*r), (.027, 1.010*r), (.030, 1.036*r),
                         (.033, 1.036*r), (.036, 1.001*r),
                         (reach - .348*r, 1.001*r), (reach - .305*r, .981*r),
                         (reach - .290*r, .955*r), (reach - .270*r, .943*r)],
                         80, bore=.786*r)
        fitted("flanged optical barrel", cartridge, "dark", "barrel")
        bezel, bands = keyed_retainer(lip, r, math.radians((31., -27., 44.)[i]))
        obj = fitted("two-key retaining bezel", bezel, "rim", "retainer", 1.1)
        for slot, (finish, faces) in enumerate(bands.items(), 1):
            obj.data.materials.append(surface[finish])
            for k in faces:
                obj.data.polygons[k].material_index = slot

        # Inside the nut a compliant seal bears on the outer edge of the glass.
        # It follows the actual crown so it never intersects the clear aperture.
        # A 0.12 mm interface separation keeps coincident glass / seal faces
        # out of the ray tracer. Both seats follow the specific spherical cap.
        fit = .00012 / r
        contact = spherical_height(.748, sag, CROWN_FRONT_EDGE, .712)
        seal_profile = [(-.249, .755), (-.245, .777), (-.180, .782),
                        (-.156, .782), (-.137, .768), (-.132, .759),
                        (-.133, .749), (contact + .032, .717), (contact + .018, .710)]
        seal_profile.extend((spherical_height(.748, sag, CROWN_FRONT_EDGE, u) + fit, u)
                            for u in (.712, .721, .731, .741, .748))
        seal_profile += [(-.219, .7515), (-.245, .7515)]
        seal = annular_profile(lip, r, seal_profile, 96, {0, 1, 2, 4, 7, 8})
        fitted("objective edge seal", seal, "rubber")
        fitted("convex crown objective", lens(lip, r, .748, CROWN_FRONT_EDGE, sag,
               CROWN_REAR_EDGE, CROWN_REAR_SAG, 96), "glass", "crown", 1.18)

        # Three knife edges progressively open towards the objective. The inside
        # profile is real geometry, blackened to suppress off-axis light.
        baffle_profile = [(-.553, .773), (-.286, .773), (-.286, .752),
                          (spherical_height(.748, CROWN_REAR_SAG, CROWN_REAR_EDGE, .748) - fit, .748),
                          (spherical_height(.748, CROWN_REAR_SAG, CROWN_REAR_EDGE, .735) - fit, .735),
                          (-.339, .704), (-.351, .737), (-.395, .725),
                          (-.422, .678), (-.436, .711), (-.472, .699),
                          (-.492, .659), (-.510, .685), (-.553, .676)]
        baffle = annular_profile(lip, r, baffle_profile, 96, {0, 5, 8, 11})
        fitted("three-edge flare baffle", baffle, "dark", "black", .86)
        fitted("seven-leaf aperture", diaphragm(lip, r, stop), "dark", "leaf", 1.05)
        fitted("diaphragm backing seat", lathe(lip, FORWARD, [(-.650*r, .771*r),
               (-.594*r, .771*r), (-.574*r, .728*r)], 72, bore=(stop + .006)*r),
               "dark", "black", .81)
        fitted("rear relay lens", lens(lip, r, .658, RELAY_FRONT_EDGE, RELAY_FRONT_SAG,
               -.885, .078, 72), "glass", "relay", 1.02)
        relay_mount = [(-.912, .757), (-.905, .772), (-.810, .772), (-.763, .717),
                       (-.752, .680), (-.756, .652)]
        relay_mount.extend((spherical_height(.658, RELAY_FRONT_SAG, RELAY_FRONT_EDGE, u) + fit, u)
                           for u in (.650, .654, .658))
        relay_mount += [(-.840, .6615), (-.880, .6615), (-.890, .656),
                        (-.890, .646), (-.907, .646)]
        fitted("relay edge mount", annular_profile(lip, r, relay_mount, 72, {0, 1, 2, 8, 9}),
               "dark", "black", .80)
        fitted("image-plane light trap", lathe(lip, FORWARD, [(-.982*r, .772*r),
               (-.953*r, .772*r), (-.933*r, .695*r)], 64), "scope", "receiver", .80)


def verify():
    """Audit the saved optical assembly in the current scene and return JSON-compatible evidence."""
    import bmesh
    import bpy
    from mathutils.bvhtree import BVHTree
    from check_mech import check_geometry

    scene = bpy.data.scenes["Scene"]
    layer = scene.view_layers[0]
    layer.update()
    graph = layer.depsgraph
    yaw = scene.objects["Axis | sensor azimuth"]
    parts = [obj for obj in scene.objects if obj.get("camera_optic_channel")]
    assert len(parts) == 35, ("Optical assembly mesh count", len(parts))
    tree = {}
    slots = {}
    for obj in parts:
        assert obj.type == 'MESH' and obj.parent == yaw and obj["projection_tile"] == 1025, obj.name
        mesh = obj.data
        bm = bmesh.new()
        bm.from_mesh(mesh)
        volume = bm.calc_volume(signed=True)
        bm.free()
        assert volume > 0, ("Optical component orientation or volume", obj.name, volume)
        tree[obj.name] = BVHTree.FromPolygons([obj.matrix_world @ v.co for v in mesh.vertices],
                                               [tuple(p.vertices) for p in mesh.polygons])
        key = (obj["camera_optic_channel"], obj["camera_optic_role"])
        assert key not in slots, ("Duplicate optical role", key)
        slots[key] = obj
    uv = check_geometry(parts)[1025]
    world = yaw.matrix_world
    f = (world.to_3x3() @ FORWARD).normalized()
    u = (world.to_3x3() @ ACROSS).normalized()
    v = (world.to_3x3() @ Z).normalized()

    def ray_order(start, count):
        hits = []
        for _ in range(count):
            hit, point, _, _, obj, _ = scene.ray_cast(graph, start, -f, distance=.32)
            if not hit:
                break
            hits.append((obj.name, point))
            start = point - f * .000035
        return hits

    def glass_values(obj):
        p = next(n for n in obj.active_material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        assert p.inputs["Transmission Weight"].default_value == 1., obj.name
        assert p.inputs["Emission Strength"].default_value == 0., obj.name
        return {"ior": round(p.inputs["IOR"].default_value, 3),
                "roughness": round(p.inputs["Roughness"].default_value, 3),
                "thin_film_nm": round(p.inputs["Thin Film Thickness"].default_value, 1)}

    bridge_object = slots["bridge", "three-bore mounting bridge"]
    bridge_material = bridge_object.active_material
    assert len(bridge_object.data.materials) == 1 and bridge_material.name == BRIDGE_FINISH, (
        "Optical bridge surface finish", bridge_object.name, bridge_material.name)
    # All surfaces in the optical cluster use a homogeneous base colour. Only
    # machining roughness varies on the turned hardware.
    optical_materials = {mat for obj in parts for mat in obj.data.materials}
    for mat in optical_materials:
        out = next(n for n in mat.node_tree.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output)
        link = out.inputs["Surface"].links
        assert len(link) == 1 and link[0].from_node.type == 'BSDF_PRINCIPLED', mat.name
        assert not link[0].from_node.inputs["Base Color"].is_linked, ("Patterned optics base", mat.name)
    bridge = tree[bridge_object.name]
    channels = {}
    pair_count = 0
    for label, x, dz, r, reach, *_ in CHANNELS:
        local = ACROSS*x + FORWARD*.289 + Z*(.229 + dz)
        axis, lip = world @ local, world @ (local + FORWARD*reach)

        def element(role):
            return slots[label, role]

        crown = element("convex crown objective")
        rear = element("rear relay lens")
        iris = element("seven-leaf aperture")
        centre = ray_order(lip + f*.140, 5)
        expected = [crown.name, crown.name, rear.name, rear.name, element("image-plane light trap").name]
        assert [name for name, _ in centre] == expected, ("Central optical path", label, centre)
        for radial in (u, -u, v, -v):
            off_axis = ray_order(lip + f*.140 + radial*(.52*r), 3)
            assert [name for name, _ in off_axis] == [crown.name, crown.name, iris.name], (
                "Diaphragm intercept", label, off_axis)

        for optical, others in [
                (crown, ("two-key retaining bezel", "objective edge seal", "three-edge flare baffle",
                         "seven-leaf aperture", "flanged optical barrel")),
                (rear, ("relay edge mount", "diaphragm backing seat", "image-plane light trap",
                        "seven-leaf aperture", "flanged optical barrel"))]:
            for other in others:
                assert not tree[optical.name].overlap(tree[element(other).name]), (
                    "Glass passes through its hardware", optical.name, other)
                pair_count += 1

        # Compare actual radii in the straight section of the three-bore carrier.
        register = axis + f*.018
        hole, _, _, _ = bridge.ray_cast(register, u, .2)
        barrel = tree[element("flanged optical barrel").name]
        metal, _, _, _ = barrel.ray_cast(register + u*(1.10*r), -u, .100)
        assert hole is not None and metal is not None, ("Missing cartridge register", label)
        clearance = (hole - metal).dot(u)
        assert .00010 < clearance < .00055, ("Barrel-to-carrier radial clearance", label, clearance)
        xs = [(crown.matrix_world @ vertex.co).dot(u) for vertex in crown.data.vertices]
        channels[label] = {
            "crown_diameter_mm": round(1000*(max(xs)-min(xs)), 2),
            "crown_centre_thickness_mm": round(1000*(centre[0][1]-centre[1][1]).length, 2),
            "rear_centre_thickness_mm": round(1000*(centre[2][1]-centre[3][1]).length, 2),
            "register_radial_clearance_mm": round(clearance*1000, 3),
            "centre_surfaces_front_to_back": [name.removeprefix(PREFIX + label + " ") for name in expected],
            "diaphragm_rays_checked": 4,
            "crown_pbr": glass_values(crown), "rear_glass_pbr": glass_values(rear),
        }
    return {"mesh_count": len(parts), "triangles": sum(len(o.data.loop_triangles) for o in parts),
            "azimuth_parent": yaw.name, "udim": 1025, "projection": uv, "channels": channels,
            "bridge_finish": bridge_material.name, "uniform_base_materials": sorted(m.name for m in optical_materials),
            "glass_to_hardware_pairs_checked": pair_count, "glass_to_hardware_intersections": 0}
