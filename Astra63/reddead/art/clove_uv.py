"""Clean and unwrap the supplied Clove retopology in its native coordinates.

Blender axes: +Z up, -Y forward. Seam guides are in the low GLB's frame,
before alignment to the high surface and fitting to the live horse rig.
"""
from heapq import heappush, heappop
from mathutils import Vector
from mathutils.kdtree import KDTree
import bpy
import bmesh


def islands(bm, ignore_seams=False):
    remaining = set(bm.faces)
    result = []
    for f in bm.faces:
        if f not in remaining:
            continue
        remaining.remove(f)
        stack, part = [f], [f]
        while stack:
            face = stack.pop()
            for edge in face.edges:
                if not ignore_seams and edge.seam:
                    continue
                for other in edge.link_faces:
                    if other in remaining:
                        remaining.remove(other)
                        part.append(other)
                        stack.append(other)
        result.append(part)
    return sorted(result, key=len, reverse=True)


def weld(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1.e-6)
    # A redundant triangle over one lash has two edges with three incident
    # faces. Remove it and the sub-centimetre scan flakes above the coat.
    overlap = [f for f in bm.faces if sum(len(e.link_faces)>2 for e in f.edges)>1]
    bmesh.ops.delete(bm, geom=overlap, context='FACES')
    parts = islands(bm, True)
    assert [len(part) for part in parts[:3]] == [18822,528,528]
    bmesh.ops.delete(bm, geom=[f for p in parts[3:] for f in p], context='FACES')
    assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
    assert all(v.is_manifold for v in bm.verts)
    bm.verts.index_update()
    bm.faces.index_update()
    bm.normal_update()
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        e.smooth = True
        e.seam = False
    return bm,parts[:3]


class Guides:
    """Trace a continuous run of existing edges through anatomical landmarks."""
    def __init__(self,part):
        self.verts=sorted({v for f in part for v in f.verts}, key=lambda v:v.index)
        self.tree=KDTree(len(self.verts))
        for i,v in enumerate(self.verts):
            self.tree.insert(v.co, i)
        self.tree.balance()

    def nearest(self,key):
        if not isinstance(key,tuple):
            return key
        return self.verts[self.tree.find(Vector(key)*.001)[1]]

    def trace(self,*guides):
        anchors=[self.nearest(k) for k in guides]
        points=[anchors[0]]
        for a,b in zip(anchors, anchors[1:]):
            if a==b:
                continue
            axis=b.co-a.co
            line=axis.normalized()
            width=max(.012,.24*axis.length)
            opened=[(0.,a.index,a)]
            came={}
            cost={a:0.}
            while opened:
                dist,_,v=heappop(opened)
                if v==b: break
                if dist>cost[v]: continue
                for e in v.link_edges:
                    w=e.other_vert(v)
                    d=(w.co-a.co).cross(line).length/width
                    step=e.calc_length()*(1+.45*d*d)
                    p=dist+step
                    if p<cost.get(w,1.e30):
                        cost[w]=p
                        came[w]=(v,e)
                        heappush(opened,(p,w.index,w))
            v=b
            route=[]
            while v!=a:
                route.append(v)
                v,e=came[v]
                e.seam=True
            points+=route[::-1]
        return points

    def loop(self,*keys):
        return self.trace(*keys,keys[0])


def mark(parts):
    g=Guides(parts[0])
    # Hide the long seam at the poll, under the jaw and behind the chin.
    nape=(0,217,887)
    chin=(0,-218,2)
    g.trace(nape,(0,333,858),(0,350,798),(0,293,717),(0,273,574),
            (0,294,430),(0,336,357),(0,151,216),(0,-51,95),chin)
    for side in (-1,1):
        def mirror(*points):
            return [(side*x,y,z) for x,y,z in points]
        # The jaw turns sharply underneath. Follow the tendon from bit to
        # throat, then the rear of the broad cheek where it meets the neck.
        g.trace(*mirror(chin,(67,-201,27),(84,-99,147),(108,53,157),
                        (150,124,222),(192,273,303),(212,346,405),
                        (197,371,598),(151,352,780),(100,238,886),nape))
        # Each ear has a cup and a back. The rim carries their shared seam.
        tip=(157,41,1075)
        root0=(92,95,868)
        root1=(200,138,842)
        g.loop(*mirror(root0,(116,80,836),(155,105,812),root1,(158,236,856),
                       (112,215,871),(94,167,897)))
        g.trace(*mirror(root0,(96,74,925),(110,56,975),(130,50,1019),tip,
                        (195,44,1058),(221,83,951),(215,125,866),root1))
        # Fold the eye socket away from the forehead. Separate the rolled
        # upper lash from the eyelid so it does not fold across the iris.
        g.loop(*mirror((141,-44,619),(157,-42,645),(183,-35,645),
                       (197,-16,644),(204,17,638),(194,37,639),
                       (183,17,622),(167,-20,614)))
        # Inside the nostril and along the crease between the lips.
        g.loop(*mirror((41,-380,150),(55,-368,133),(95,-346,141),
                       (126,-329,174),(130,-326,209),(101,-351,233),
                       (74,-373,233),(50,-392,210),(41,-390,177)))
        g.trace(*mirror((0,-262,29),(55,-255,37),(93,-240,66),(107,-212,108),
                        (102,-190,143),(94,-146,161),(84,-99,147)))
    # Keep one uninterrupted hemisphere towards the outside and front of
    # each eye. The rear of each eyeball is buried in the socket.
    for part in parts[1:]:
        sign=1 if part[0].verts[0].co.x>0 else -1
        axis=Vector((sign*.68,-.73,.05))
        origin=Vector((sign*.155,-.002,.64))
        sign_at={f:(f.calc_center_median()-origin).dot(axis)>0 for f in part}
        for f in part:
            for e in f.edges:
                p,q=e.link_faces
                if sign_at[p]!=sign_at[q]:
                    e.seam=True


def prepare(obj):
    if obj.data.has_custom_normals:
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bm,parts=weld(obj)
    mark(parts)
    print('Seam results:',sum(e.seam for e in bm.edges),
          [len(x) for x in islands(bm)])
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    obj.data.uv_layers.new(name='Clove')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.002)
    bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=.005,
                            shape_method='CONVEX')
    bpy.ops.object.mode_set(mode='OBJECT')
    return obj
