"""Prepare the supplied low-poly head in Blender's import axes (front = -Y).

The target mesh has internal teeth, eye shells, welded eyelash splinters
and open brow cards. Keep the skin, recover its visible samples through the
lid and lip openings and transfer the fine detail from the textured sculpt.
"""
from heapq import heappush, heappop
from math import atan2, sin, cos
import bmesh
import bpy
import numpy as np
from mathutils import Vector, Matrix, geometry
from mathutils.bvhtree import BVHTree


def surface(mesh):
    return BVHTree.FromPolygons([v.co for v in mesh.vertices],
                                [p.vertices[:] for p in mesh.polygons], all_triangles=True)


def register(low, high):
    """Robust point-plane similarity fit. The eyes and inside of the mouth
    don't correspond between the two source meshes and mustn't bias it."""
    from mathutils import Euler
    target = surface(high)
    src = np.unique(np.array([v.co[:] for v in low.vertices]), axis=0)
    x, y, z = src.T
    src = src[~((abs(x) < .26) & (y < .10) & (z > .138) & (z < .61))][::2]
    fit = np.eye(4)
    fit[:3, 3] = [.0058, -.170, .002]
    for _ in range(10):
        p = src @ fit[:3, :3].T + fit[:3, 3]
        hits = [target.find_nearest(v) for v in p.tolist()]
        v = np.array([r[0][:] for r in hits])
        n = np.array([r[1][:] for r in hits])
        err = ((v-p)*n).sum(1)
        w = 1 / (1 + (err/.004)**2)
        system = np.column_stack([np.cross(p, n), n, (p*n).sum(1)])
        step = np.linalg.lstsq(system*w[:, None], err*w, rcond=None)[0]
        delta = np.eye(4)
        delta[:3, :3] = np.array(Euler(step[:3]).to_matrix())*(1 + step[6])
        delta[:3, 3] = step[3:6]
        fit = delta @ fit
    xform = np.linalg.inv(fit)
    high.transform(Matrix(xform.tolist()))
    high.update()
    print('Registration median / source units', np.median(abs(err)), flush=True)
    return xform


def components(items, neighbors):
    remaining = set(items)
    groups = []
    for start in items:
        if start not in remaining:
            continue
        remaining.remove(start)
        stack, part = [start], []
        while stack:
            v = stack.pop()
            part.append(v)
            for n in neighbors(v):
                if n in remaining:
                    remaining.remove(n)
                    stack.append(n)
        groups.append(part)
    return sorted(groups, key=len, reverse=True)


def keep_shell(bm):
    groups = components(bm.faces, lambda f: (p for e in f.edges if e.is_manifold for p in e.link_faces))
    bmesh.ops.delete(bm, geom=[f for group in groups[1:] for f in group], context='FACES')


def rims(bm):
    edges = [e for e in bm.edges if e.is_boundary]
    for ring in components(edges, lambda e: (n for v in e.verts for n in v.link_edges)):
        last = ring[0]
        v = ring[0].verts[0]
        loop = []
        for _ in ring:
            loop.append(v)
            last, = [e for e in v.link_edges if e.is_boundary and e != last]
            v = last.other_vert(v)
        assert v == loop[0]
        yield loop


def front(bvh, x, z):
    return bvh.ray_cast((x, -.5, z), (0, 1, 0))[0].y


def patch(bm, ring, ref, low, sample):
    # In the brow band a large number of nearly coincident vertices are
    # eyelash sides or interior layers. Reuse the visible low surface samples
    # and triangulate them inside the original, unmodified boundary.
    eye = ring[0].co.z > .4
    sign = 1 if ring[0].co.x > 0 else -1
    border = [(v.co.x, v.co.z) for v in ring]
    coords = border[:]
    points = [v.co[:] for v in ring]
    space = .002 if eye else .001
    cells = {}
    def nearby(x, z, d):
        i, j = round(x/space), round(z/space)
        r = int(d/space)+1
        for u in range(i-r, i+r+1):
            for v in range(j-r, j+r+1):
                if any((x-a)**2+(z-b)**2 < d*d for a,b in cells.get((u,v), ())):
                    return True
        cells.setdefault((i,j), []).append((x,z))
        return False
    for x,z in border:
        nearby(x,z,0)
    def add(x,z,y,d):
        if nearby(x,z,d):
            return
        coords.append((x,z))
        points.append((x,y,z))
    if eye:
        # The fine eyelid boundary gets more samples than the forehead.
        for x,y,z in sample:
            if sign*x < .024 or y>.08 or not .43<z<.63 or abs(x)>.258:
                continue
            if abs(y-front(low,x,z)) > .0008:
                continue
            add(x,z,y,.0046 if .455<z<.536 else .0085)
        for j in range(30):
            z = .445 + j*.006
            for i in range(40):
                x = sign*(.028+(i+.5*(j%2))*.006)
                d = .005 if .456<z<.539 and abs(x)<.224 else .010
                add(x,z,front(low,x,z),d)
    else:
        for i in range(-26,27):
            for j in range(-5,6):
                x = i*.00425 + .0021*(j%2)
                z = .21 - .007*(x/.1)**2 + j*.0038
                add(x,z,front(ref,x,z),.0024)
    xy, _, faces, source, _, _ = geometry.delaunay_2d_cdt(
        [Vector(p) for p in coords], [], [list(range(len(border)))], 1, 1e-7)
    assert all(source[i] for f in faces for i in f), 'Crossing repair boundary'
    verts = {}
    for i in sorted({i for f in faces for i in f}):
        idx = source[i][0]
        if idx < len(ring):
            verts[i] = ring[idx]
        else:
            x,y,z = points[idx]
            y = .25*y + .75*front(ref,x,z)
            verts[i] = bm.verts.new((x,y,z))
    inside = [v for v in verts.values() if v not in ring]
    for f in faces:
        bm.faces.new([verts[i] for i in f])
    if eye:
        # Eyelash hairs are projected into the maps, not hard spikes in skin.
        for _ in range(3):
            ys = []
            for v in inside:
                nb = [e.other_vert(v).co.y for e in v.link_edges]
                ys.append(.48*v.co.y + .52*sum(nb)/len(nb))
            for v,y in zip(inside,ys):
                v.co.y = y
    print('Restored',len(faces),'faces on',len(ring),'boundary vertices')


def prepare(low, high):
    ref, base = surface(high), surface(low)
    bm = bmesh.new()
    bm.from_mesh(low)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00001)
    sample = [v.co[:] for v in bm.verts]
    keep_shell(bm)
    def internal(v):
        x,y,z = v.co
        x = abs(x)
        if .035<x<.263 and .436<z<.612 and y<.085:
            return (z>.518 and x<.256) or (x<.227 and .45<z<=.518)
        if y<.125 and x<.13 and .113<z<.303:
            if y>front(base,v.co.x,z)+.004 and y>-.175:
                return True
            if x<.11 and abs(z-.209)<.008:
                return True
        return False
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if internal(v)],context='VERTS')
    keep_shell(bm)
    for _ in range(6):
        spurs = [v for v in bm.verts if not v.is_manifold or (v.is_boundary and len(v.link_faces)<=1)]
        if not spurs:
            break
        bmesh.ops.delete(bm,geom=spurs,context='VERTS')
        keep_shell(bm)
    for path in list(rims(bm)):
        if max(v.co.y for v in path) > .3:
            continue  # the open neck
        print('Rim',len(path),path[0].co)
        patch(bm,path,ref,base,sample)
    # Collapse doubled edge loops on the forehead and neck. Preserve the
    # ridges on the lip, but soften the short spikes along the contact line.
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00165)
    for _ in range(3):
        updated = {}
        for v in bm.verts:
            x,y,z = v.co
            if y<-.11 and abs(x)<.118 and .153<z<.247:
                updated[v] = .68*y+.32*sum(e.other_vert(v).co.y for e in v.link_edges)/len(v.link_edges)
        for v,y in updated.items():
            v.co.y = y
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.normal_update()
    assert all(v.is_manifold for v in bm.verts)
    assert len(bm.verts)+len(bm.faces)-len(bm.edges)==1
    for f in bm.faces:
        f.smooth = True
    bm.verts.index_update()
    bm.faces.index_update()
    bm.edges.index_update()
    print('Low shell',len(bm.verts),len(bm.faces),bm.calc_volume(signed=True))
    return bm


def seams(bm):
    # Route cuts in the low's actual edge graph. The visible face stays on
    # a single island. The scalp split sits under the hat and chestnut hair.
    def nearest(p, pool=None):
        goal = Vector(p)*.001
        return min(pool if pool is not None else bm.verts, key=lambda v:(v.co-goal).length_squared)

    def join(a, b):
        if a == b:
            return
        todo = [(0., a.index, a)]
        dist, prev = {a:0.}, {}
        while todo:
            d, _, v = heappop(todo)
            if v == b:
                break
            if d > dist[v]:
                continue
            for e in v.link_edges:
                w = e.other_vert(v)
                if w!=b and (w.is_boundary or any(n.seam for n in w.link_edges)):
                    continue
                offset = (w.co-geometry.intersect_point_line(w.co,a.co,b.co)[0]).length
                val = d+e.calc_length()*(1.+offset*24.)
                if val<dist.get(w,1e6):
                    prev[w],dist[w] = e,val
                    heappush(todo,(val,w.index,w))
        if b not in prev:
            raise RuntimeError('No seam route %s to %s'%(a.co,b.co))
        while b != a:
            e = prev[b]
            e.seam = True
            b = e.other_vert(b)

    def run(path):
        for a,b in zip(path,path[1:]):
            join(a,b)

    neck, = rims(bm)
    for s in [-1,1]:
        def at(x,y,z):
            return nearest((s*x,y,z))
        run([nearest((s*202,220,122),neck),at(237,191,177),at(271,175,288),
             at(289,170,425),at(302,158,590),at(283,133,738),at(232,94,829),
             at(147,55,882),at(0,34,890)])
        # Separate the pinna along its root and open its back along the rim.
        foot = at(253,260,322)
        top = at(298,290,554)
        run([foot,at(261,235,355),at(280,219,412),at(289,222,486),at(292,239,535),
             top,at(289,320,504),at(270,323,440),at(258,318,383),at(243,288,337),foot])
        run([foot,at(303,271,314),at(322,287,344),at(345,334,451),
             at(350,340,519),at(332,315,552),top])
    print('Seams',sum(e.seam for e in bm.edges))
    islands=components(bm.faces,lambda f: (q for e in f.edges if not e.seam for q in e.link_faces))
    print('Islands', [len(g) for g in islands])


def unwrap(obj):
    mesh=obj.data
    mesh.uv_layers.new(name='Portrait')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='MINIMUM_STRETCH', iterations=20, no_flip=True,
                      fill_holes=False, correct_aspect=False, margin=.006)
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    layer = bm.loops.layers.uv.active
    groups = components(bm.faces, lambda f: (p for e in f.edges if not e.seam for p in e.link_faces))
    assert len(groups) == 6
    # Face upright at the left. The back of the skull is covered by hair
    # and the hat, so give the exposed face and pinnae more texel density.
    boxes = [(.010,.158,.793,.832),(.819,.819,.171,.171),
             (.819,.525,.171,.277),(.819,.231,.171,.277),
             (.819,.010,.077,.204),(.913,.010,.077,.204)]
    for group,(left,bottom,width,height) in zip(groups,boxes):
        corners=[l for f in group for l in f.loops]
        uv=np.array([l[layer].uv[:] for l in corners])
        z=np.array([l.vert.co.z for l in corners])
        up=np.linalg.lstsq(uv-uv.mean(0), z-z.mean(),rcond=None)[0]
        up /= np.linalg.norm(up)
        p=uv @ np.array([[up[1],up[0]],[-up[0],up[1]]])
        p -= p.min(0)
        size=np.ptp(p,axis=0)
        scale=min(width/size[0],height/size[1])
        p=p*scale + ([width,height]-size*scale)*.5 + [left,bottom]
        if group is groups[0]:
            # Stretch the chart into the available vertical space.
            p[:,1]=bottom+(p[:,1]-p[:,1].min())*height/np.ptp(p[:,1])
        for loop,coord in zip(corners,p.tolist()):
            loop[layer].uv=coord
    collar(bm,layer)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def collar(bm,layer):
    # The download stops where the jaw meets the nape. Loft the open ring
    # to the existing kerchief. End it below the shirt, with a seam at back.
    rim, = rims(bm)
    start = max(range(len(rim)),key=lambda i:rim[i].co.y)
    rim = rim[start:]+rim[:start]
    if rim[1].co.x<0:
        rim = [rim[0]]+rim[:0:-1]
    base=[v.co.copy() for v in rim]
    seg=np.array([(p-base[(i+1)%len(base)]).length for i,p in enumerate(base)])
    u=.803-.793*np.cumsum(np.r_[0,seg])/seg.sum()
    for i in range(len(rim)):
        bm.edges.get((rim[i],rim[(i+1)%len(rim)])).seam = True
    for row in range(1,7):
        t=row/6
        new=[]
        for p in base:
            angle=atan2(p.x,p.y-.233)
            end=Vector((.246*sin(angle), .243+.235*cos(angle), -.245))
            v=p.lerp(end,t)
            v.x-=.014*sin(angle)*sin(t*3.14159)
            v.y+=.016*(1-cos(angle))*sin(t*3.14159)
            new.append(bm.verts.new(v))
        for i in range(len(rim)):
            j=(i+1)%len(rim)
            a,b=rim[i],rim[j]
            c,d=new[j],new[i]
            for corners in [(a,b,c),(c,d,a)]:
                f=bm.faces.new(corners)
                f.smooth=True
                for l in f.loops:
                    l[layer].uv=(u[i if l.vert in (a,d) else i+1],
                                 .14-.13*(row-int(l.vert in (a,b)))/6)
        bm.edges.get((rim[0],new[0])).seam=True
        rim=new
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.normal_update()
