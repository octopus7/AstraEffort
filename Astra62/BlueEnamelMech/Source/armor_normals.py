"""Bake shallow pressings and coating height into the existing metric projection UVs."""

import struct
import zlib

import bpy
import numpy as np

from coating_wear import packed_mask
from mech_geometry import REST, TILE_SIZE
from Parts.canopy import FrameSection
from Parts.shins import GUARD_ROWS, Shank, guard_depth
from projection_uv import tile_origin
from refine_shoulder import guard_point


def png_rgb(path, pixels):
    def chunk(kind, data):
        return (struct.pack(">I", len(data)) + kind + data
                + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff))

    height, width, _ = pixels.shape
    header = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    # Arrays use Blender's lower-left origin. PNG scanlines start at the top.
    body = b"".join(b"\x00" + row.tobytes() for row in pixels[::-1])
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header)
                     + chunk(b"IDAT", zlib.compress(body, 7)) + chunk(b"IEND", b""))


class Press:
    """A sunk or raised land centered on a measured tooling line, in metres."""

    def __init__(self, line, half_width, transition, depth):
        p = np.asarray([tuple(x) for x in line], dtype=np.float32)
        a, b = p[:-1], p[1:]
        keep = np.linalg.norm(b - a, axis=1) > .00001
        self.starts = a[keep]
        self.vectors = (b - a)[keep]
        self.length2 = np.sum(self.vectors ** 2, axis=1)
        self.span = half_width + transition
        self.low = np.minimum(a[keep], b[keep]) - self.span
        self.high = np.maximum(a[keep], b[keep]) + self.span
        self.half_width, self.transition, self.depth = half_width, transition, depth

    def evaluate(self, tri_pos, positions):
        active = np.flatnonzero(np.all(self.low <= tri_pos.max(axis=0), axis=1)
                                & np.all(self.high >= tri_pos.min(axis=0), axis=1))
        if not len(active):
            return 0.
        dist2 = np.full(len(positions), self.span ** 2, dtype=np.float32)
        for i in active:
            select = np.all((positions >= self.low[i]) & (positions <= self.high[i]), axis=1)
            if not select.any():
                continue
            q = positions[select] - self.starts[i]
            t = np.clip(np.einsum('ij,j->i', q, self.vectors[i]) / self.length2[i], 0, 1)
            delta = q - t[:, None] * self.vectors[i]
            dist2[select] = np.minimum(dist2[select], np.einsum('ij,ij->i', delta, delta))
        blend = np.clip((self.span - np.sqrt(dist2)) / self.transition, 0, 1)
        return self.depth * blend * blend * (3 - 2 * blend)


def pressings(tile):
    if tile == 1006:
        lip = [guard_point(.972, t) for t in np.linspace(.050, .930, 84)]
        front = [guard_point(u, .018) for u in np.linspace(.18, .87, 32)]
        return [Press(lip, .0030, .0032, -.00074), Press(front, .0025, .0031, -.00055)]
    if tile == 1017:
        frame = Shank(REST["R axis | ankle pitch"], REST["R axis | knee pitch"])
        rows = np.asarray(GUARD_ROWS)
        lines = []
        for fraction in (.145, .919):
            left, right = [np.interp(fraction, rows[:, 0], rows[:, i]) for i in (1, 2)]
            pts = []
            for t in np.linspace(.045, .955, 36):
                x = left + (right - left) * t
                depth = guard_depth(x, fraction) - .006 * abs(2*t - 1) ** 7
                pts.append(frame.at(x, fraction * frame.length, depth))
            lines.append(Press(pts, .0021, .0028, -.00072))
        return lines
    if tile == 1018:
        # The stepped inner seat runs along the narrow enamel sash outside the gasket.
        ring = FrameSection().row(.54, .047)
        return [Press(ring + ring[:1], .0021, .0022, -.00046)]
    if tile == 1022:
        obj = bpy.data.objects["Armor toe | R outboard cobalt wear strip"]
        line = np.asarray(obj["press_reference_curve"]).reshape(-1, 3)
        return [Press(line, .0015, .0023, .00080)]
    return []


def triangle_samples(mesh, uv, pos, paint_slots):
    for tri in mesh.loop_triangles:
        if tri.material_index not in paint_slots:
            continue
        loops = list(tri.loops)
        a, b, c = uv[loops]
        du, dv = b - a, c - a
        det = du[0] * dv[1] - du[1] * dv[0]
        if abs(det) < 1.e-9:
            continue
        lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)), 0).astype(int)
        hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)), TILE_SIZE).astype(int)
        y, x = np.ogrid[lo[1]:hi[1], lo[0]:hi[0]]
        dx, dy = x.astype(np.float32) + .5-a[0], y.astype(np.float32) + .5-a[1]
        w1, w2 = (dx*dv[1]-dy*dv[0])/det, (dy*du[0]-dx*du[1])/det
        iy, ix = np.nonzero((w1 >= 0) & (w2 >= 0) & (w1+w2 <= 1))
        if len(ix):
            yield (iy+lo[1], ix+lo[0], w1[iy, ix], w2[iy, ix],
                   pos[list(tri.vertices)], loops, du, dv, det)


def sample_geometry(obj, material):
    mesh = obj.data
    mesh.calc_loop_triangles()
    mesh.calc_tangents(uvmap="Projection")
    uv = np.empty(2 * len(mesh.loops), np.float32)
    mesh.uv_layers["Projection"].data.foreach_get("uv", uv)
    origin = np.asarray(tile_origin(obj["projection_tile"]), np.float32)
    uv = (uv.reshape(-1, 2) - origin) * TILE_SIZE
    pos = np.asarray([tuple(obj.matrix_world @ v.co) for v in mesh.vertices], np.float32)
    slots = {i for i, slot in enumerate(obj.material_slots) if slot.material == material}
    return mesh, uv, pos, slots


def slope(height, inside, axis):
    ahead, behind = np.roll(inside, -1, axis), np.roll(inside, 1, axis)
    forward = np.where(ahead, np.roll(height, -1, axis) - height, 0)
    back = np.where(behind, height - np.roll(height, 1, axis), 0)
    # One-sided derivatives at chart boundaries avoid taking a gradient into a gutter.
    return (forward + back) / np.maximum(1, ahead.astype(np.uint8) + behind)


def bake(tile, objects, material, path):
    coverage = packed_mask(material.node_tree.nodes["COVERAGE"].image)
    height = coverage.astype(np.float32) * (.00031 / 255)
    inside = np.zeros(coverage.shape, bool)
    features = pressings(tile)
    data = [sample_geometry(obj, material) for obj in objects]
    pressed = 0
    for sheet in data:
        for ys, xs, w1, w2, pts, *_ in triangle_samples(*sheet):
            inside[ys, xs] = True
            if features:
                positions = pts[0] + (pts[1]-pts[0])*w1[:, None] + (pts[2]-pts[0])*w2[:, None]
                values = sum(p.evaluate(pts, positions) for p in features)
                height[ys, xs] = coverage[ys, xs] * (.00031 / 255) + values
                pressed += int(np.count_nonzero(np.abs(values) > .00005))

    gu, gv = slope(height, inside, 1), slope(height, inside, 0)
    del height, coverage
    rgb = np.zeros((*inside.shape, 3), dtype=np.uint8)
    rgb[:] = (128, 128, 255)
    for sheet in data:
        mesh = sheet[0]
        for ys, xs, _, _, pts, loops, du, dv, det in triangle_samples(*sheet):
            # Obtain the physical gradient with the triangle's actual UV Jacobian.
            # Project it onto Blender's split Mikk tangent frame, including mirrored charts.
            p, q = pts[1] - pts[0], pts[2] - pts[0]
            normal = np.cross(p, q)
            area2 = float(np.dot(normal, normal))
            if area2 < 1.e-23:
                continue
            dual_p, dual_q = np.cross(q, normal)/area2, np.cross(normal, p)/area2
            dx = du[0]*dual_p + dv[0]*dual_q
            dy = du[1]*dual_p + dv[1]*dual_q
            tangent = sum((mesh.loops[i].tangent for i in loops), mesh.loops[loops[0]].tangent * 0)
            tangent.normalize()
            bitangent = sum((mesh.loops[i].bitangent for i in loops), mesh.loops[loops[0]].tangent * 0)
            bitangent.normalize()
            u, v = gu[ys,xs], gv[ys,xs]
            sx = -(u*np.dot(dx,tangent) + v*np.dot(dy,tangent))
            sy = -(u*np.dot(dx,bitangent) + v*np.dot(dy,bitangent))
            # Limit the reconstructed bevel to the coating's rounded chip wall.
            # Very narrow perimeter triangles can resolve less than a tenth of a texel.
            bevel_limit = np.maximum(1., np.hypot(sx, sy) / 1.43)
            sx, sy = sx / bevel_limit, sy / bevel_limit
            length = np.sqrt(1 + sx*sx + sy*sy)
            rgb[ys,xs] = np.rint(127.5 + 127.5*np.stack((sx/length, sy/length, 1/length), axis=1))
        mesh.free_tangents()
    del gu, gv
    tilt = np.degrees(np.arccos(np.clip((rgb[:,:,2][inside].astype(np.float32)-127.5)/127.5, 0, 1)))
    stats = dict(tile=tile, objects=[o.name for o in objects], surface_texels=int(inside.sum()),
                 step_texels_over_5deg=int((tilt>5).sum()), press_texels=pressed,
                 maximum_tilt_deg=round(float(tilt.max()), 2), coating_height_mm=.31,
                 tooling_depths_mm=[round(p.depth*1000, 2) for p in features])
    if not stats["step_texels_over_5deg"] or (features and not pressed):
        raise ValueError(f"Empty relief on {tile}: {stats}")
    # Eight-pixel UV padding matches the project packer. Use nearest covered neighbours.
    for _ in range(8):
        grown = inside.copy()
        for axis, offset in ((0,1),(0,-1),(1,1),(1,-1)):
            added = np.roll(inside, offset, axis) & ~grown
            y, x = np.nonzero(added)
            rgb[y,x] = rgb[y-offset,x] if axis == 0 else rgb[y,x-offset]
            grown[added] = True
        inside = grown
    png_rgb(path, rgb)
    return stats


def image_file(path, root, non_color=True):
    image = bpy.data.images.load(str(path), check_existing=False)
    image.colorspace_settings.name = "Non-Color" if non_color else "sRGB"
    image.filepath = "//" + path.relative_to(root).as_posix()
    # Pack from the absolute source even in a scratch or unsaved scene.
    raw = path.read_bytes()
    image.pack(data=raw, data_len=len(raw))
    for packed in image.packed_files:
        packed.filepath = image.filepath
    return image


def connect_inner_normal(tree, shader, output):
    target = shader.inputs["Normal"]
    while target.is_linked and target.links[0].from_node.type == 'BUMP':
        target = target.links[0].from_node.inputs["Normal"]
    tree.links.new(output, target)


def substrate_group(source):
    group = source.copy()
    group.name = "Finish | pressed armor steel and porous oxide"
    group.interface.new_socket(name="Pressed normal", in_out='INPUT', socket_type='NodeSocketVector')
    inputs = next(n for n in group.nodes if n.type == 'GROUP_INPUT')
    for shader in [n for n in group.nodes if n.type == 'BSDF_PRINCIPLED']:
        connect_inner_normal(group, shader, inputs.outputs["Pressed normal"])
    return group


def install(material, image, group):
    tree = material.node_tree
    coverage = tree.nodes["COVERAGE"]
    texture = tree.nodes.new("ShaderNodeTexImage")
    texture.name, texture.label = "ARMOR_STEP_MAP", "03  Pressed lands and paint thickness · OpenGL"
    texture.image, texture.extension, texture.location = image, 'EXTEND', (-820, -730)
    tree.links.new(coverage.inputs["Vector"].links[0].from_socket, texture.inputs["Vector"])
    normal = tree.nodes.new("ShaderNodeNormalMap")
    normal.name, normal.label = "ARMOR_STEP_NORMAL", "Stamped steel and enamel · tangent +Y"
    normal.uv_map, normal.space, normal.location = "Projection", 'TANGENT', (-435, -740)
    tree.links.new(texture.outputs["Color"], normal.inputs["Color"])
    shader = tree.nodes["Fired cobalt enamel • dielectric"]
    old = tree.nodes.get("Raised enamel edge")
    if old:
        micro = old.inputs["Normal"].links[0].from_socket
        tree.nodes.remove(old)
        tree.links.new(micro, shader.inputs["Normal"])
    connect_inner_normal(tree, shader, normal.outputs["Normal"])
    tree.links.new(normal.outputs["Normal"], shader.inputs["Coat Normal"])
    substrate = tree.nodes["Exposed substrate • polished steel / oxide"]
    substrate.node_tree = group
    tree.links.new(normal.outputs["Normal"], substrate.inputs["Pressed normal"])
    tree.nodes.active = coverage
