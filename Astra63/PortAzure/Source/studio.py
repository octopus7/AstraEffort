"""Port Azure • metre-based construction kit for Blender 4.5 LTS."""
from math import cos, sin, pi, tau, sqrt
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parents[1]
MAPS = ROOT / "Materials" / "Maps"
WEB = ROOT / "StaticWeb" / "port-azure" / "assets"
PERIOD = 24
FPS = 24
TILE = {"asphalt": 7, "paving": 5, "stone": 4, "leaves": 3.5, "wood": 4, "lawn": 4,
        "water": 12, "tile": 5, "roof": 6, "glazing": 9, "awning": 2.4, "pool": 4}
GROUPS = {}
PAINTS = {}
TRACKS = {}


def collection(group):
    if group not in GROUPS:
        path, _, label = group.rpartition("/")
        parent = collection(path) if path else bpy.context.scene.collection
        branch = bpy.data.collections.new(label)
        parent.children.link(branch)
        GROUPS[group] = branch
    return GROUPS[group]


def color(code):
    def linear(i):
        v = int(code[i:i+2], 16) / 255
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(linear(i) for i in (1, 3, 5))


def paint(key):
    if key in PAINTS:
        return PAINTS[key]
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = .33 if key in ("water", "pool", "glazing") else .78
    shader.inputs["Specular IOR Level"].default_value = .22
    if key.startswith("#"):
        mat.diffuse_color = (*color(key), 1)
        shader.inputs["Base Color"].default_value = mat.diffuse_color
    else:
        path = MAPS / (key + ".jpg")
        if path.is_file():
            tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
            tex.image = bpy.data.images.load(str(path), check_existing=True)
            tex.location = (-310, 245)
            tex.label = "Port Azure · " + key
            mat.node_tree.nodes.active = tex
            mat.node_tree.links.new(tex.outputs["Color"], shader.inputs["Base Color"])
        else:
            # Neutral look-dev materials for testing incomplete individual modules.
            mat["missing_map"] = str(path)
            shader.inputs["Base Color"].default_value = (.45, .55, .65, 1)
    PAINTS[key] = mat
    return mat


def _place(name, data, group, location, rotation, parent):
    obj = bpy.data.objects.new(name, data)
    collection(group).objects.link(obj)
    obj.parent = parent
    obj.location = location
    obj.rotation_euler = rotation
    return obj


def empty(name, group, location=(0, 0, 0), rotation=(0, 0, 0), parent=None):
    obj = _place(name, None, group, location, rotation, parent)
    obj.empty_display_size = .12
    return obj


def ring_xy(width, depth, radius, steps=4):
    x, y = width * .5, depth * .5
    if radius <= 0:
        return [(-x, -y), (x, -y), (x, y), (-x, y)]
    r = min(radius, x - .00001, y - .00001)
    points = []
    for j, (cx, cy) in enumerate(((x-r, y-r), (r-x, y-r), (r-x, r-y), (x-r, r-y))):
        for i in range(steps+1):
            a = (j + i / steps) * pi / 2
            points.append((cx + r*cos(a), cy + r*sin(a)))
    return points


class Mesh:
    """Assemble polygon islands using outward winding and per-loop UVs."""

    def __init__(self, name, group):
        self.name = name
        self.group = group
        self.points = []
        self.polys = []
        self.uvs = []
        self.slots = {}
        self.indices = []
        self.lookup = {}

    def face(self, points, mat, uv=None):
        vertices = []
        for position in points:
            p = tuple(position)
            if p not in self.lookup:
                self.lookup[p] = len(self.points)
                self.points.append(p)
            vertices.append(self.lookup[p])
        if len(set(vertices)) < 3:
            return
        if uv is None:
            if mat.startswith("#"):
                uv = [(0., 0.)] * len(vertices)
            else:
                pts = [self.points[v] for v in vertices]
                normal = (Vector(pts[1])-Vector(pts[0])).cross(Vector(pts[2])-Vector(pts[0]))
                axis = max(range(3), key=lambda i: abs(normal[i]))
                a, b = ((1, 2), (0, 2), (0, 1))[axis]
                repeat = TILE.get(mat, 4)
                uv = [(p[a] / repeat, p[b] / repeat) for p in pts]
        self.polys.append(vertices)
        self.uvs.extend(uv)
        self.indices.append(self.slots.setdefault(mat, len(self.slots)))

    def quad(self, a, b, c, d, mat, uv=None):
        self.face((a, b, c, d), mat, uv)

    def _loft(self, rims, mat):
        self.face(rims[0][::-1], mat)
        for low, high in zip(rims, rims[1:]):
            for i in range(len(low)):
                self.quad(low[i-1], low[i], high[i], high[i-1], mat)
        self.face(rims[-1], mat)

    def box(self, center, size, mat, yaw=0, bevel=0):
        x, y, z = center
        w, d, h = size
        c, s = cos(yaw), sin(yaw)
        b = min(bevel, min(w, d, h) * .48)
        profile = [(0, -h/2), (0, h/2)]
        if b > 0:
            profile = [(b, -h/2), (0, -h/2+b), (0, h/2-b), (b, h/2)]
        rims = []
        for inset, dz in profile:
            rim = ring_xy(w-2*inset, d-2*inset, max(b-inset, .0001) if b else 0, 1)
            rims.append([(x+u*c-v*s, y+u*s+v*c, z+dz) for u, v in rim])
        self._loft(rims, mat)

    def roundbox(self, center, size, radius, mat, steps=4, yaw=0):
        x, y, z = center
        w, d, h = size
        c, s = cos(yaw), sin(yaw)
        rim = [(x+u*c-v*s, y+u*s+v*c) for u,v in ring_xy(w, d, radius, steps)]
        self._loft([[(a,b,z+dz) for a,b in rim] for dz in (-h/2, h/2)], mat)

    def cylinder(self, center, radius, height, mat, segments=12, top=None):
        x, y, z = center
        self.beam((x, y, z-height/2), (x, y, z+height/2), radius, mat, segments, top)

    def beam(self, a, b, radius, mat, segments=8, top=None):
        a, b = Vector(a), Vector(b)
        axis = b - a
        if axis.length < 1.e-7:
            return
        axis.normalize()
        anchor = Vector((0, 1, 0)) if abs(axis.y) < .94 else Vector((0, 0, 1))
        u = anchor.cross(axis).normalized()
        v = axis.cross(u)
        top = radius if top is None else top
        offsets = [u*cos(i*tau/segments) + v*sin(i*tau/segments) for i in range(segments)]
        rims = [[tuple(origin + offset*max(.0001, r)) for offset in offsets]
                for origin, r in ((a, radius), (b, top))]
        self._loft(rims, mat)

    def ellipsoid(self, center, radii, mat, segments=10, rings=6):
        x, y, z = center
        rx, ry, rz = radii
        circumference = pi*(rx+ry)/TILE.get(mat, 3.5)
        meridian = (rz+(rx+ry)/2)*pi/2/TILE.get(mat, 3.5)
        def row(j):
            angle = (j / rings - .5) * pi
            if j in (0, rings):
                return [(x, y, z + rz*sin(angle))] * segments
            return [(x + rx*cos(angle)*cos(i*tau/segments),
                     y + ry*cos(angle)*sin(i*tau/segments), z + rz*sin(angle))
                    for i in range(segments)]
        prev = row(0)
        for j in range(1, rings+1):
            cur = row(j)
            for i in range(segments):
                k = (i+1) % segments
                a, b = i*circumference/segments, (i+1)*circumference/segments
                c, d = (j-1)*meridian/rings, j*meridian/rings
                if j == 1:
                    self.face((prev[i],cur[k],cur[i]), mat, [((a+b)/2,c),(b,d),(a,d)])
                elif j == rings:
                    self.face((prev[i],prev[k],cur[i]), mat, [(a,c),(b,c),((a+b)/2,d)])
                else:
                    self.quad(prev[i],prev[k],cur[k],cur[i],mat,[(a,c),(b,c),(b,d),(a,d)])
            prev = cur

    def finish(self, location=(0, 0, 0), rotation=(0, 0, 0), parent=None):
        data = bpy.data.meshes.new(self.name)
        data.from_pydata(self.points, [], self.polys)
        for key in self.slots:
            data.materials.append(paint(key))
        data.polygons.foreach_set("material_index", np.asarray(self.indices, dtype=np.int32))
        uv = data.uv_layers.new(name="Surface")
        uv.data.foreach_set("uv", np.asarray(self.uvs, dtype=np.float32).ravel())
        data.update()
        return _place(self.name, data, self.group, location, rotation, parent)


def timeline(hz):
    return np.linspace(0, PERIOD, round(hz*PERIOD)+1).tolist()


def animate(obj, times, locations=None, rotations=None, scales=None):
    """Store absolute local poses on the Blender timeline, sharing the web clock."""
    seconds = np.asarray(times, dtype=np.float64)
    if not np.all(np.diff(seconds) > 0):
        raise ValueError(f"Time keys out of order for {obj.name}")
    frames = 1 + FPS*seconds
    linear = bpy.types.Keyframe.bl_rna.properties["interpolation"].enum_items["LINEAR"].value
    for path, samples in (("location", locations), ("rotation_quaternion", rotations), ("scale", scales)):
        if samples is None:
            continue
        if path == "rotation_quaternion":
            obj.rotation_mode = "QUATERNION"
            keys = []
            for rotation in samples:
                q = Euler(rotation, "XYZ").to_quaternion()
                if keys and q.dot(keys[-1]) < 0:
                    q.negate()
                keys.append(q)
            samples = keys
        poses = np.array(samples, dtype=np.float32)
        if len(seconds) != len(poses) or not np.isfinite(poses).all():
            raise ValueError(f"Invalid keys on {obj.name}, {path}")
        setattr(obj, path, poses[0])
        if np.max(np.ptp(poses, axis=0)) < 1.e-7:
            continue
        TRACKS[obj, path] = seconds, poses
        anim = obj.animation_data_create()
        if not anim.action:
            anim.action = bpy.data.actions.new(obj.name + " · loop")
        for axis, values in enumerate(poses.T):
            curve = anim.action.fcurve_ensure_for_datablock(obj, path, index=axis)
            keep = [0, -1] if np.ptp(values) < 1.e-7 else slice(None)
            coords = np.stack((frames[keep], values[keep]), axis=1).astype(np.float32)
            keys = curve.keyframe_points
            keys.add(len(coords))
            keys.foreach_set("co", coords.ravel())
            keys.foreach_set("interpolation", np.full(len(keys), linear, dtype=np.int32))
            curve.update()
