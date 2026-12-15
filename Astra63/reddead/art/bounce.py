"""Small-scale occlusion in the bind pose for the courier and mare.
Cosine-weighted ray fan. Store unlit visibility apart from the sRGB dyes;
moving contact and shadows are evaluated by the renderer, not baked here.
"""
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from math import cos, sin, sqrt

def cavity(mesh, ignored, reach, samples=28):
    points = [v.co.copy() for v in mesh.vertices]
    faces = [list(f.vertices) for f in mesh.polygons if f.vertices[0] not in ignored]
    bvh = BVHTree.FromPolygons(points,faces)
    dirs=[]
    for s in range(samples):
        u=(s+.5)/samples
        dirs.append((cos(s*2.39996323)*sqrt(u), sin(s*2.39996323)*sqrt(u),sqrt(1-u)))
    visibility=[]
    for i,v in enumerate(mesh.vertices):
        n=v.normal
        t=n.orthogonal().normalized()
        b=n.cross(t)
        p=points[i]+n*.0018
        occ=0.
        for a,c,h in dirs:
            hit=bvh.ray_cast(p,t*a+b*c+n*h,reach)[3]
            if hit is not None:
                occ+=(1.-hit/reach)**1.55
        visibility.append(1.-occ/samples)
    return visibility
