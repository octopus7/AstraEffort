"""Small metre-based mesh builder for Coral Quay. UVs live on face corners."""

import math
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
TEXTURES = ROOT / "Textures"
PALETTE = {
    "cream": "#fff2d4", "chalk": "#f5ebdd", "white": "#fffaf1",
    "navy": "#203952", "teal": "#168d91", "aqua": "#63d6cf",
    "coral": "#e47860", "rose": "#da8592", "mustard": "#eab24d",
    "ochre": "#ca873e", "mint": "#8cc7ae", "leaf": "#69a667",
    "leaf_light": "#a2c96b", "leaf_dark": "#397662", "trunk": "#986b4c",
    "metal": "#96abb1", "dark_metal": "#405c66", "glass": "#307989",
    "glass_light": "#82cfce", "stone": "#bac2bb", "wood": "#b98055",
    "brick": "#b9614b", "slate": "#59697a", "red": "#d65145",
    "blue": "#487fba", "gold": "#eebd63", "sand": "#d9c59b", "black": "#263341",
}
# Physical length of one tile, used by planar-projected surfaces.
PERIOD = {"asphalt": 6, "paving": 3.6, "roof": 4.1, "water": 7.5,
          "copper_roof": 3.0, "terrace": 3.4, "awning": 2.0,"lawn":4.3,
          "pantile":2.3,"deck_wood":2.4}
_mats = {}
_collections = {}


def linear(c):
    c = int(c, 16) / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def color(value):
    return tuple(linear(value[i:i + 2]) for i in (1, 3, 5)) + (1.0,)


def material(key):
    if key in _mats:
        return _mats[key]
    texture = TEXTURES / (key + ".jpg")
    if not texture.is_file() and key not in PALETTE and not key.startswith("#"):
        raise KeyError(f"Unknown Coral Quay material: {key}")
    name = key if not key.startswith("#") else "Enamel " + key[1:].upper()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.36 if key in ("water","glass","glass_light","ribbon_glass") else 0.75
    shader.inputs["Specular IOR Level"].default_value = 0.27
    if texture.is_file():
        img = bpy.data.images.load(str(texture), check_existing=True)
        img.name = key + " · sRGB"
        node = mat.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = img
        node.label = "UV · " + key
        node.location = (-320, 250)
        mat.node_tree.nodes.active = node
        mat.node_tree.links.new(node.outputs["Color"], shader.inputs["Base Color"])
    else:
        rgba = color(PALETTE.get(key, key))
        shader.inputs["Base Color"].default_value = rgba
        mat.diffuse_color = rgba
    mat.use_backface_culling = True
    _mats[key] = mat
    return mat


def collection(path):
    if path in _collections:
        return _collections[path]
    parent_path, _, name = path.rpartition("/")
    parent = collection(parent_path) if parent_path else bpy.context.scene.collection
    coll = bpy.data.collections.new(name)
    parent.children.link(coll)
    _collections[path] = coll
    return coll


def rounded_rect(cx, cy, w, d, radius, segments=4):
    r = min(max(0.0,radius), w * 0.49, d * 0.49)
    if not r:
        return [(cx-w/2,cy-d/2),(cx+w/2,cy-d/2),(cx+w/2,cy+d/2),(cx-w/2,cy+d/2)]
    points = []
    for dx,dy,ang in [(w/2-r,-d/2+r,-90),(w/2-r,d/2-r,0),
                       (-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180)]:
        for i in range(segments+1):
            theta = math.radians(ang+90*i/segments)
            points.append((cx+dx+r*math.cos(theta), cy+dy+r*math.sin(theta)))
    return points


def _inset(points, amt):
    out = []
    for i, curr in enumerate(points):
        a = Vector(curr) - Vector(points[i-1])
        b = Vector(points[(i+1) % len(points)]) - Vector(curr)
        a.normalize()
        b.normalize()
        na,nb = Vector((-a.y,a.x)),Vector((-b.y,b.x))
        delta = (na+nb) * (amt / max(0.35,1+na.dot(nb)))
        out.append((curr[0]+delta.x,curr[1]+delta.y))
    return out


class Block:
    """One editable object. Every face has explicit UVs, including flat tints."""
    def __init__(self, name, collection, origin=(0,0,0), heading=0):
        self.name = name
        self.layer = collection
        self.origin = origin
        self.heading = heading
        self.verts, self.faces, self.uvs, self.face_mats, self.smooth = [],[],[],[],[]
        self.lookup, self.mat_ids = {},{}

    def face(self, points, mat, uv=None, smooth=False):
        points = [tuple(float(k) for k in p) for p in points]
        idx = []
        for p in points:
            key = tuple(round(c, 6) for c in p)
            vi = self.lookup.get(key)
            if vi is None:
                vi = len(self.verts)
                self.lookup[key] = vi
                self.verts.append(p)
            idx.append(vi)
        if len(set(idx)) < 3:
            return
        if uv is None:
            n = (Vector(points[1])-Vector(points[0])).cross(Vector(points[2])-Vector(points[0]))
            if n.length_squared < 1.e-15:
                for p in points[3:]:
                    n = (Vector(points[1])-Vector(points[0])).cross(Vector(p)-Vector(points[0]))
                    if n.length_squared > 1.e-15:
                        break
            period = PERIOD.get(mat,1.0)
            if mat in PERIOD and n.length_squared > 1.e-15 and abs(n.normalized().z)<.9999:
                normal = n.normalized()
                tangent = Vector((-normal.y,normal.x,0)).normalized()
                up = normal.cross(tangent)
                uv = [(tangent.dot(Vector(p))/period,up.dot(Vector(p))/period) for p in points]
            else:
                axis = max(range(3), key=lambda i: abs(n[i]))
                a,b = [(1,2),(0,2),(0,1)][axis]
                uv = [(p[a]/period,p[b]/period) for p in points]
        if len(uv) != len(points):
            raise ValueError(f"UV corners differ from polygon corners in {self.name}")
        mi = self.mat_ids.setdefault(mat,len(self.mat_ids))
        self.faces.append(idx)
        self.uvs.extend(uv)
        self.face_mats.append(mi)
        self.smooth.append(smooth)

    def panel(self, a,b,z0,z1,mat,repeat=(1,1)):
        u,v = repeat
        self.face([(*a,z0),(*b,z0),(*b,z1),(*a,z1)],mat,[(0,0),(u,0),(u,v),(0,v)])

    def prism(self, points,z0,z1,mat,top=None,bevel=0):
        pts = [tuple(p[:2]) for p in points]
        if sum(p[0]*q[1]-p[1]*q[0] for p,q in zip(pts,pts[1:]+pts[:1])) < 0:
            pts.reverse()
        if z1 < z0:
            z0,z1 = z1,z0
        bz = min(bevel,(z1-z0)*0.38)
        if bz > 0.0001:
            inset = _inset(pts,bz)
            levels = [(inset,z0),(pts,z0+bz),(pts,z1-bz),(inset,z1)]
        else:
            levels = [(pts,z0),(pts,z1)]
        for (low,h0),(high,h1) in zip(levels,levels[1:]):
            for i in range(len(pts)):
                j = (i+1) % len(pts)
                self.face([(*low[i],h0),(*low[j],h0),(*high[j],h1),(*high[i],h1)],mat)
        self.face([(*p,z0) for p in reversed(levels[0][0])],mat)
        self.face([(*p,z1) for p in levels[-1][0]],top or mat)

    def box(self,center,size,mat,bevel=0,rot=0):
        x,y,z = center
        w,d,h = size
        if min(w,d,h) <= 0:
            return
        corners = rounded_rect(0,0,w,d,min(bevel,w*0.3,d*0.3),2)
        cs,sn = math.cos(rot), math.sin(rot)
        points = [(x+a*cs-b*sn,y+a*sn+b*cs) for a,b in corners]
        self.prism(points,z-h/2,z+h/2,mat,bevel=min(bevel*.45,w*.12,d*.12))

    def cyl(self,center,radius,depth,mat,segments=16,top_radius=None):
        x,y,z = center
        rt = radius if top_radius is None else top_radius
        def ring(r,h):
            return [(x+r*math.cos(i*math.tau/segments),y+r*math.sin(i*math.tau/segments),h) for i in range(segments)]
        a,b = ring(radius,z-depth/2),ring(rt,z+depth/2)
        for i in range(segments):
            j = (i+1)%segments
            face = [a[i],a[j],b[j],b[i]] if min(radius,rt)>0 else ([a[i],a[j],b[i]] if rt==0 else [a[i],b[j],b[i]])
            self.face(face,mat)
        if radius>0:
            self.face(list(reversed(a)),mat)
        if rt>0:
            self.face(b,mat)

    def beam(self,a,b,radius,mat,segments=8):
        a,b = Vector(a),Vector(b)
        span = b-a
        if span.length < 1e-6:
            return
        along = span.normalized()
        ref = Vector((0,0,1)) if abs(along.z)<0.85 else Vector((0,1,0))
        tangent = along.cross(ref).normalized()*radius
        bitangent = along.cross(tangent)
        offsets = [tangent*math.cos(i*math.tau/segments)+bitangent*math.sin(i*math.tau/segments) for i in range(segments)]
        base,tip = [a+r for r in offsets],[b+r for r in offsets]
        self.face(list(reversed(base)),mat)
        self.face(tip,mat)
        for i in range(segments):
            j = (i+1)%segments
            self.face([base[i],base[j],tip[j],tip[i]],mat)

    def ellipsoid(self,center,radii,mat,segments=12,rings=6):
        x,y,z = center
        rx,ry,rz = radii
        rows = []
        for j in range(1,rings):
            phi = math.pi*j/rings-math.pi/2
            rows.append([(x+rx*math.cos(phi)*math.cos(math.tau*i/segments),
                          y+ry*math.cos(phi)*math.sin(math.tau*i/segments),z+rz*math.sin(phi)) for i in range(segments)])
        if not rows:
            return
        foliage=mat in ("leaf_canopy","leaf_shade","leaf_sun")
        wraps=max(1,round(math.tau*(rx+ry)*.5/2.8)) if foliage else 1
        for i in range(segments):
            k = (i+1)%segments
            a,b=wraps*i/segments,wraps*(i+1)/segments
            mid=(a+b)/2
            self.face([(x,y,z-rz),rows[0][k],rows[0][i]],mat,
                      [(mid,0),(b,1/rings),(a,1/rings)] if foliage else None,smooth=True)
            self.face([rows[-1][i],rows[-1][k],(x,y,z+rz)],mat,
                      [(a,1-1/rings),(b,1-1/rings),(mid,1)] if foliage else None,smooth=True)
            for j,(low,high) in enumerate(zip(rows,rows[1:]),1):
                uv=[(a,j/rings),(b,j/rings),(b,(j+1)/rings),(a,(j+1)/rings)]
                self.face([low[i],low[k],high[k],high[i]],mat,uv if foliage else None,smooth=True)

    def finish(self, pivot=None):
        if not self.faces:
            return None
        mesh = bpy.data.meshes.new(self.name)
        vertices = self.verts
        if pivot is not None:
            px, py, pz = pivot
            vertices = [(x-px, y-py, z-pz) for x,y,z in vertices]
        mesh.from_pydata(vertices,[],self.faces)
        mesh.update()
        uv = mesh.uv_layers.new(name="Surface UV")
        uv.data.foreach_set("uv",[v for pair in self.uvs for v in pair])
        for key in self.mat_ids:
            mesh.materials.append(material(key))
        mesh.polygons.foreach_set("material_index",self.face_mats)
        mesh.polygons.foreach_set("use_smooth",self.smooth)
        obj = bpy.data.objects.new(self.name,mesh)
        collection(self.layer).objects.link(obj)
        obj.location = self.origin
        obj.rotation_euler.z = self.heading
        if pivot is not None:
            obj.location += obj.rotation_euler.to_quaternion() @ Vector(pivot)
        return obj
