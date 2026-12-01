"""Mechanical mesh primitives. Dimensions are metres, model front is -Y."""

import math
from collections import defaultdict

import bpy
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt


X = Vector((1, 0, 0))
Y = Vector((0, 1, 0))
Z = Vector((0, 0, 1))
V = Vector
REST = {}
PARTS = []
CHARTS = []
TARGETS = []
TILE_SIZE = 4096
UV_NAME = "Projection"


def collection(name, parent):
    col = bpy.data.collections.new(name)
    parent.children.link(col)
    return col


def pivot(name, position, parent, col, axis=None):
    obj = bpy.data.objects.new(name, None)
    col.objects.link(obj)
    position = V(position)
    obj.parent = parent
    obj.location = position - REST[parent.name] if parent else position
    REST[name] = position
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.075
    if axis:
        idx = "XYZ".index(axis)
        obj.lock_location = (True, True, True)
        obj.lock_rotation = tuple(i != idx for i in range(3))
        obj.lock_scale = (True, True, True)
        obj["hinge_axis"] = axis
    return obj


def planar_basis(points):
    start = points[0]
    normal = V((0, 0, 0))
    for i in range(1, len(points) - 1):
        normal += (points[i] - start).cross(points[i + 1] - start)
    normal.normalize()
    u = (points[1] - start).normalized()
    return start, u, normal.cross(u).normalized()


class Surface:
    def __init__(self):
        self.verts, self.faces, self.uvs, self.groups, self.smooth = [], [], [], [], []
        self.index = {}
        self.chart_count = 0

    def chart(self):
        self.chart_count += 1
        return self.chart_count - 1

    def face(self, points, uv, chart, smooth=False):
        ids = []
        for p in points:
            key = tuple(round(float(x), 6) for x in p)
            if key not in self.index:
                self.index[key] = len(self.verts)
                self.verts.append(V(p))
            ids.append(self.index[key])
        if len(set(ids)) != len(ids):
            raise ValueError("Collapsed coordinate in mesh face")
        self.faces.append(ids)
        self.uvs.append(uv)
        self.groups.append(chart)
        self.smooth.append(smooth)

    def cap(self, points):
        orig, u, v = planar_basis(points)
        self.face(points, [((p-orig).dot(u), (p-orig).dot(v)) for p in points], self.chart())

    def annulus(self, outer, inner):
        orig, u, v = planar_basis(outer)
        chart = self.chart()
        for i in range(len(outer)):
            j = (i + 1) % len(outer)
            pts = [outer[i], outer[j], inner[j], inner[i]]
            self.face(pts, [((p-orig).dot(u), (p-orig).dot(v)) for p in pts], chart)

    def wrap(self, rings, smooth=False, closed=True, max_span=1.72):
        """Unroll circumferential bands in metres, keeping end faces separate."""
        n = len(rings[0])
        cols = n if closed else n - 1
        per_step = [sum((r[(i+1) % n] - r[i]).length for r in rings)/len(rings)
                    for i in range(cols)]
        rows = [0.0]
        for a, b in zip(rings, rings[1:]):
            rows.append(rows[-1] + sum((p-q).length for p,q in zip(a,b))/n)
        for i, width in enumerate(per_step):
            if i == 0 or (offset + width > max_span):
                chart, offset = self.chart(), 0.0
            j = (i + 1) % n
            for k, (low, high) in enumerate(zip(rings, rings[1:])):
                self.face([low[i], low[j], high[j], high[i]],
                          [(offset, rows[k]), (offset+width, rows[k]),
                           (offset+width, rows[k+1]), (offset, rows[k+1])], chart, smooth)
            offset += width

    def finish(self, name, mat, rig, col, tile, priority=1.0):
        if bpy.data.objects.get(name):
            raise ValueError("Duplicate part: " + name)
        center = sum(self.verts, V((0,0,0))) / len(self.verts)
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([v-center for v in self.verts], [], self.faces)
        mesh.materials.append(mat)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        col.objects.link(obj)
        obj.parent = rig
        obj.location = center - REST[rig.name]
        uv_layer = mesh.uv_layers.new(name=UV_NAME)
        grouped = defaultdict(list)
        offset = len(CHARTS)
        attribute = mesh.attributes.new("Projection island", "INT", "FACE")
        for p, uv, chart, smooth in zip(mesh.polygons, self.uvs, self.groups, self.smooth):
            p.use_smooth = smooth
            grouped[chart].append(p.index)
            attribute.data[p.index].value = offset + chart
            for li, xy in zip(p.loop_indices, uv):
                uv_layer.data[li].uv = xy
        for k in range(self.chart_count):
            CHARTS.append((obj, grouped[k], tile, priority))
        # Persist actual UV cuts as edit-mode seams, including the wrap seam of a cylinder.
        seen={}
        for p,coords,group in zip(mesh.polygons,self.uvs,self.groups):
            for k,loop_i in enumerate(p.loop_indices):
                j=(k+1)%len(coords)
                ab=(coords[k],coords[j])
                if p.vertices[k]>p.vertices[j]:
                    ab=ab[::-1]
                key=(group,tuple(ab[0]),tuple(ab[1]))
                edge=mesh.loops[loop_i].edge_index
                if edge in seen:
                    other,normal=seen[edge]
                    mesh.edges[edge].use_seam=(key!=other)
                    if p.normal.dot(normal)<.67:
                        mesh.edges[edge].use_edge_sharp=True
                else:
                    seen[edge]=(key,p.normal.copy())
        obj["projection_tile"] = tile
        PARTS.append(obj)
        return obj


def axes(direction):
    axial = V(direction).normalized()
    guide = X if abs(axial.x) < 0.92 else Y
    u = (guide - axial * guide.dot(axial)).normalized()
    return u, axial.cross(u), axial


def lathe(center, axis, profile, segments=32, bore=0, smooth=True):
    """Profile is (axial offset, radius). A bore makes a genuinely open sleeve."""
    p = V(center)
    u,v,a = axes(axis)
    spokes = [u*math.cos(i*math.tau/segments) + v*math.sin(i*math.tau/segments)
              for i in range(segments)]
    def ring(z,r):
        return [p+a*z+d*r for d in spokes]
    rings = [ring(z,r) for z,r in profile]
    s = Surface()
    s.wrap(rings, smooth=smooth)
    if bore:
        inside0 = ring(profile[0][0], bore)
        inside1 = ring(profile[-1][0], bore)
        s.annulus(rings[0][::-1], inside0[::-1])
        s.annulus(rings[-1], inside1)
        s.wrap([inside1, inside0], smooth=smooth)
    else:
        s.cap(rings[0][::-1])
        s.cap(rings[-1])
    return s


def shaft(a,b,r,segments=32,bevel=None,bore=0):
    a,b = V(a),V(b)
    length = (b-a).length
    if bevel is None:
        bevel = min(0.009,r*.12,length*.13)
    bevel = min(bevel,(r-bore)*.4,length*.24)
    return lathe(a,b-a,[(0,r-bevel),(bevel,r),(length-bevel,r),(length,r-bevel)],
                 segments,bore,smooth=segments>8)


def chamfer_rect(half_width, half_height, cut):
    x,y = half_width,half_height
    c = min(cut,x*.85,y*.85)
    return [(-x+c,-y),(x-c,-y),(x,-y+c),(x,y-c),(x-c,y),
            (-x+c,y),(-x,y-c),(-x,-y+c)]


def inset(points, dist):
    # The section profiles are CCW in their own plane.
    pts = [V(p) for p in points]
    if not dist:
        return [tuple(p) for p in pts]
    result = []
    for i,p in enumerate(pts):
        d0=(p-pts[i-1]).normalized()
        d1=(pts[(i+1)%len(pts)]-p).normalized()
        n0,n1=V((-d0.y,d0.x)),V((-d1.y,d1.x))
        result.append(tuple(p+(n0+n1)*(dist/max(.22,1+n0.dot(n1)))))
    return result


def plate(center,u,v,outline,thickness,bevel=.01,hole=None):
    """Extruded plate with explicit bevel geometry and optional pierced web."""
    p,u,v = V(center),V(u).normalized(),V(v).normalized()
    n = u.cross(v).normalized()
    h = thickness/2
    b = min(bevel,h*.75)
    s = Surface()
    def rings(poly,inv):
        cut = inset(poly, -b if inv else b)
        sections=[(-h,cut),(-h+b,poly),(h-b,poly),(h,cut)] if b else [(-h,poly),(h,poly)]
        return [[p+x*u+y*v+depth*n for x,y in q] for depth,q in sections]
    outside = rings(outline,False)
    s.wrap(outside)
    if hole:
        inside = rings(hole,True)
        if len(inside[0]) != len(outside[0]):
            raise ValueError("Frame loops need corresponding corners")
        s.wrap(list(reversed(inside)))
        s.annulus(outside[0][::-1], inside[0][::-1])
        s.annulus(outside[-1], inside[-1])
    else:
        s.cap(outside[0][::-1])
        s.cap(outside[-1])
    return s


def box(center,size,cut=.04,bevel=.008):
    w,d,h=size
    return plate(center,X,Y,chamfer_rect(w/2,d/2,cut),h,bevel)


def circle2d(x,y,r,n=24):
    return [(x+r*math.cos(i*math.tau/n),y+r*math.sin(i*math.tau/n)) for i in range(n)]


def drilled_plate(point_at,outline,holes,thick,bevel):
    """Shared planar face islands, open bores, and explicit chamfered hole walls."""
    s=Surface()
    b=min(bevel,thick*.28)
    loops=[inset(outline,b)]+[inset(h,-b) for h in holes]
    for idx,(poly,cut) in enumerate(zip([outline]+holes,loops)):
        rings=[[point_at(x,y,z) for x,y in coords] for z,coords in
               [(-thick/2,cut),(-thick/2+b,poly),(thick/2-b,poly),(thick/2,cut)]]
        s.wrap(rings if idx==0 else rings[::-1])
    points,edges=[],[]
    for loop in loops:
        off=len(points)
        points.extend(loop)
        edges.extend((off+i,off+(i+1)%len(loop)) for i in range(len(loop)))
    verts,_,polys,ids,_,_=delaunay_2d_cdt([V(pt) for pt in points],edges,[],0,1e-7)
    coords=[points[orig[0]] if orig else tuple(v) for orig,v in zip(ids,verts)]
    def within(x,y,loop):
        crossings=0
        for a,c in zip(loop,loop[1:]+loop[:1]):
            if (a[1]>y)!=(c[1]>y):
                crossings+=x<(c[0]-a[0])*(y-a[1])/(c[1]-a[1])+a[0]
        return crossings%2==1
    top,bottom=s.chart(),s.chart()
    for poly in polys:
        xy=[coords[i] for i in poly]
        x=sum(p[0] for p in xy)/len(xy)
        y=sum(p[1] for p in xy)/len(xy)
        if not within(x,y,loops[0]) or any(within(x,y,h) for h in loops[1:]):
            continue
        if sum(a[0]*c[1]-c[0]*a[1] for a,c in zip(xy,xy[1:]+xy[:1]))<0:
            xy.reverse()
        s.face([point_at(x,y,thick/2) for x,y in xy],xy,top)
        back=xy[::-1]
        s.face([point_at(x,y,-thick/2) for x,y in back],back,bottom)
    return s


def link_web(a,b,thick,w0,w1,bore0,bore1,window=True):
    a,b=V(a),V(b)
    d=b-a
    yz=V((0,d.y,d.z))
    length=yz.length
    u=yz.normalized().cross(X)
    def point_at(x,y,z):
        return a+u*x+d*(y/length)+X*z
    outline=[(w0*math.cos(math.pi+i*math.pi/10),w0*math.sin(math.pi+i*math.pi/10))
             for i in range(11)]
    outline.extend((w1*math.cos(i*math.pi/10),length+w1*math.sin(i*math.pi/10))
                   for i in range(11))
    holes=[circle2d(0,0,bore0),circle2d(0,length,bore1)]
    if window:
        lo,hi=max(bore0+.055,length*.20),min(length-bore1-.055,length*.79)
        w=min(w0,w1)*.48
        holes.append([(-w*.56,lo),(w*.56,lo),(w,lo+w*.59),(w*.80,hi-w*.50),
                      (w*.35,hi),(-w*.35,hi),(-w*.80,hi-w*.50),(-w,lo+w*.59)])
    return drilled_plate(point_at,outline,holes,thick,min(.008,min(w0-bore0,w1-bore1)*.25))


def cheek(start,end,thickness,w0,w1,opening=True):
    """A clevis cheek in a plane perpendicular to the transverse axle."""
    a,b=V(start),V(end)
    t=(b-a).normalized()
    lateral=(X-t*X.dot(t)).normalized()
    u=t.cross(lateral).normalized()
    length=(b-a).length
    outline=[(-w0*.60,-.36*w0),(w0*.60,-.36*w0),(w0,w0*.35),
             (w1,length-w1*.35),(w1*.63,length+w1*.36),
             (-w1*.63,length+w1*.36),(-w1,length-w1*.35),(-w0,w0*.35)]
    w=min(w0,w1)*.46
    lo,hi=length*.26,length*.76
    hole=[(-w*.44,lo),(w*.44,lo),(w,lo+w*.6),(w*.76,hi-w*.5),
          (w*.34,hi),(-w*.34,hi),(-w*.76,hi-w*.5),(-w,lo+w*.6)]
    return plate(a,u,t,outline,thickness,.010,hole if opening else None)


def hose(controls,radius,segments=12,steps=5):
    cps=[V(p) for p in controls]
    path=[]
    for j in range(len(cps)-1):
        a,b,c,d=cps[max(0,j-1)],cps[j],cps[j+1],cps[min(j+2,len(cps)-1)]
        for k in range(steps):
            t=k/steps
            path.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+
                            (-a+3*b-3*c+d)*t*t*t))
    path.append(cps[-1])
    rings=[]
    prev=None
    for j,p in enumerate(path):
        t=(path[min(len(path)-1,j+1)]-path[max(0,j-1)]).normalized()
        u=axes(t)[0] if prev is None else (prev-t*prev.dot(t)).normalized()
        v=t.cross(u)
        rings.append([p+radius*(u*math.cos(i*math.tau/segments)+v*math.sin(i*math.tau/segments))
                      for i in range(segments)])
        prev=u
    s=Surface()
    s.wrap(rings,True)
    s.cap(rings[0][::-1])
    s.cap(rings[-1])
    return s
