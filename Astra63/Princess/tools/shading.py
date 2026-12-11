"""Bake broad contact shadows onto the hair so the unlit asset needs no lights."""
import numpy as np
from PIL import Image, ImageDraw

from mesh import PARTS, smooth, unit


def bake():
    points, normals, triangles, surfaces = [], [], [], []
    offset = 0
    for group in PARTS.values():
        for material, group_surfaces in group.items():
            if material not in ['Silver silk','Porcelain','Satin']:
                continue
            for p, n, col, _, faces in group_surfaces:
                points.append(p.reshape(-1,3))
                normals.append(n.reshape(-1,3))
                triangles.append(faces+offset)
                if material=='Silver silk':
                    surfaces.append((col,offset))
                offset += p.size//3
    xyz = np.concatenate(points)
    xyz[:,1] -= 120
    normal = np.concatenate(normals)
    faces = np.concatenate(triangles)
    lit, total = np.zeros(len(xyz)),np.zeros(len(xyz))
    # Fibonacci sphere of depth maps. Dense mesh permits per-triangle mean depth.
    for i in range(16):
        y = 2*(i+.5)/16 - 1
        r = np.sqrt(1-y*y)
        d = np.array([np.cos(i*2.4)*r,y,np.sin(i*2.4)*r])
        u = unit(np.cross(d,[0,1,0]))
        xy = xyz@np.stack([u,np.cross(u,d)],-1)*.6+480
        z = xyz@d
        weight = np.maximum(0,normal@d)*(.83-.45*y)
        depth = Image.new('F',(960,960),-1000.)
        draw = ImageDraw.Draw(depth)
        avg = z[faces].mean(axis=1)
        order = avg.argsort()
        for polygon,value in zip(xy[faces[order]].reshape(-1,6).tolist(),avg[order].tolist()):
            draw.polygon(polygon,fill=value)
        ix,iy = xy.astype(int).T
        dz = np.asarray(depth)[iy,ix]-z
        lit += weight * smooth(6,23,dz) * (.4+.6*smooth(230,65,dz))
        total += weight
    occlusion = lit / np.maximum(.01,total)
    for col,start in surfaces:
        ao = occlusion[start:start+col.size//3].reshape(col.shape[:2])
        ao = .5*ao+.25*(np.roll(ao,1,axis=1)+np.roll(ao,-1,axis=1))
        ao[:,0] = ao[:,-1] = (ao[:,0]+ao[:,-1])/2
        col -= smooth(.02,.91,ao)[...,None]*np.array([62,62,49])
