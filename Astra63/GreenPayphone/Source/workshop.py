"""Construction tools shared by the service door, coin chassis and ringer."""
import math
from pathlib import Path

import bpy
from mathutils import Vector


V = Vector
TAU = math.tau


def group(name, parent):
    collection = bpy.data.collections.new(name)
    parent.children.link(collection)
    return collection


def pivot(name, point, collection, parent=None):
    obj = bpy.data.objects.new(name, None)
    collection.objects.link(obj)
    obj.empty_display_size = .07
    obj.location = point
    if parent is not None:
        obj.parent = parent
        obj.matrix_parent_inverse = parent.matrix_world.inverted()
    bpy.context.view_layer.update()
    return obj


def interpolate(points, steps=8):
    points = [V(p) for p in points]
    path = []
    for i in range(len(points)-1):
        prev, start = points[max(0,i-1)], points[i]
        end, beyond = points[i+1], points[min(len(points)-1,i+2)]
        for j in range(steps):
            t = j / steps
            path.append(start + .5*t*((end-prev) + t*((2*prev-5*start+4*end-beyond) +
                                                      t*(3*start-3*end+ beyond-prev))))
    return path + [points[-1]]


def add_bevel(obj, width, segments=3):
    if width <= 0:
        return
    bevel = obj.modifiers.new("Machined edge", 'BEVEL')
    bevel.width = width
    bevel.segments = segments
    bevel.limit_method = 'ANGLE'
    bevel.angle_limit = math.radians(25)
    bevel.harden_normals = True
    weighted = obj.modifiers.new("Face normals", 'WEIGHTED_NORMAL')
    weighted.keep_sharp = True


def stock_uv(me, origin):
    """Planar stock projections locked to each component's original placement."""
    layer = me.uv_layers.new(name='Stock')
    values = []
    coordinates = [v.co+origin for v in me.vertices]
    for f in me.polygons:
        normal = f.normal
        ax = max(range(3), key=lambda k: abs(normal[k]))
        a,b = [(1,2),(0,2),(0,1)][ax]
        for i in f.vertices:
            p = coordinates[i]
            values.extend((p[a], p[b]))
    layer.data.foreach_set("uv", values)


def film_uv(obj, coords):
    layer = obj.data.uv_layers.get("Film") or obj.data.uv_layers.new(name="Film")
    layer.data.foreach_set('uv', [v for loop in obj.data.loops for v in coords[loop.vertex_index]])
    obj.data.uv_layers.active = layer


def place(obj, collection, parent, origin):
    collection.objects.link(obj)
    obj.location = origin
    if parent:
        obj.parent = parent
        obj.matrix_parent_inverse = parent.matrix_world.inverted()
    return obj


class Workshop:
    def __init__(self, collection, parent, materials):
        self.collection, self.parent, self.materials = collection, parent, materials

    def mesh(self, name, verts, faces, mat, bevel=0, smooth=False):
        coords = [V(v) for v in verts]
        center = sum(coords, V((0,0,0))) / len(coords)
        me = bpy.data.meshes.new(name)
        me.from_pydata([v-center for v in coords], [], faces)
        me.update()
        obj = place(bpy.data.objects.new(name, me), self.collection, self.parent, center)
        me.materials.append(self.materials[mat])
        if smooth:
            me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        stock_uv(me, center)
        if mat in ('pcb','drawing'):
            minimum = [min(v[i] for v in coords) for i in (0,2)]
            extent = [max(v[i] for v in coords) - lo for i,lo in zip((0,2), minimum)]
            film_uv(obj, [((v.x-minimum[0])/extent[0] if mat=='pcb' else 1-(v.x-minimum[0])/extent[0],
                           (v.z-minimum[1])/extent[1]) for v in coords])
        add_bevel(obj, bevel)
        return obj

    def box(self, name, center, size, mat, bevel=.015):
        x,y,z = [dim*.5 for dim in size]
        coords = [V(center)+V((a*x,b*y,c*z)) for c in (-1,1) for b in (-1,1) for a in (-1,1)]
        faces = [(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
        return self.mesh(name,coords,faces,mat,min(bevel,.48*min(size)))

    def loft(self, name, rings, mat, caps=True, closed=False):
        n = len(rings[0])
        faces = []
        for i in range(len(rings) if closed else len(rings)-1):
            a,b = i*n, ((i+1)%len(rings))*n
            faces.extend((a+j,a+(j+1)%n,b+(j+1)%n,b+j) for j in range(n))
        if caps:
            faces.extend([tuple(reversed(range(n))),tuple(range((len(rings)-1)*n,len(rings)*n))])
        obj = self.mesh(name,[v for ring in rings for v in ring],faces,mat,smooth=True)
        if caps:
            for f in obj.data.polygons[-2:]:
                f.use_smooth = False
        return obj

    def lathe(self, name, origin, axis, profile, mat, n=48):
        profile = list(profile)
        closed = profile[0] == profile[-1]
        if closed:
            profile.pop()
        q = V(axis).normalized().to_track_quat('Z','Y')
        start = V(origin)
        circle = [(math.cos(TAU*i/n), math.sin(TAU*i/n)) for i in range(n)]
        rings = [[start + q @ V((cx*max(.00002,r),cy*max(.00002,r),z)) for cx,cy in circle]
                 for r,z in profile]
        return self.loft(name,rings,mat,not closed,closed)

    def rod(self, name, a, b, radius, mat, n=32):
        d = V(b)-V(a)
        return self.lathe(name,a,d,[(radius,0),(radius,d.length)],mat,n)

    def path(self, name, points, radius, mat, smooth=False, n=10):
        pts = interpolate(points) if smooth else list(map(V,points))
        normal = V((0,1,0))
        rings = []
        for i,p in enumerate(pts):
            tangent = (pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
            if abs(normal.dot(tangent))>.995:
                normal = tangent.orthogonal().normalized()
            normal = (normal-tangent*normal.dot(tangent)).normalized()
            across = tangent.cross(normal)
            rings.append([p+radius*(normal*math.cos(TAU*j/n)+across*math.sin(TAU*j/n)) for j in range(n)])
        return self.loft(name,rings,mat)

    def screw(self, name, position, radius, mat='nickel'):
        loc = V(position)
        profile = [(radius*r,radius*h) for r,h in ((.9,-.08),(1,0),(1,.16),(.94,.23),(.69,.32),(.28,.36))]
        head = self.lathe(name,loc,(0,-1,0),profile,mat,28)
        angle = 1.75*loc.x+4.32*loc.z
        direction = V((math.cos(angle),0,math.sin(angle)))
        path = [loc+direction*radius*x+V((0,-radius*(.358-.12*x*x),0)) for x in (-.78,-.37,0,.37,.78)]
        self.path(name+" • slot",path,radius*.073,'ink',n=6)
        return head

    def text(self, name, string, center, height, mat, back=False):
        curve = bpy.data.curves.new(name,'FONT')
        curve.body = string
        korean = any(ord(c)>255 for c in string)
        font = Path('C:/Windows/Fonts') / ('malgunbd.ttf' if korean else 'consolab.ttf')
        if font.is_file():
            curve.font = bpy.data.fonts.load(str(font),check_existing=True)
        curve.align_x = 'CENTER'
        curve.align_y = 'CENTER'
        curve.resolution_u = 8
        curve.size = 1
        curve.extrude = .003
        curve.materials.append(self.materials[mat])
        tmp = bpy.data.objects.new(name,curve)
        self.collection.objects.link(tmp)
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
        bpy.data.objects.remove(tmp,do_unlink=True)
        bounds = [v.co.y for v in me.vertices]
        scale = height/max(.01,max(bounds)-min(bounds))
        mid = (max(bounds)+min(bounds))*.5
        for v in me.vertices:
            v.co.y -= mid
            v.co *= scale
        o = place(bpy.data.objects.new(name,me),self.collection,self.parent,center)
        o.rotation_euler = (math.pi/2,0, math.pi if back else 0)
        return o
