"""Project the generated flake and scoring masks onto real parts and bake to paintable UV images."""

import struct
import zlib
from collections import defaultdict

import bpy
import numpy as np

from mech_geometry import TILE_SIZE
from mech_materials import attach_masks
from projection_uv import png_gray, tile_origin


def grey_image(image):
    pixels = np.empty(len(image.pixels), dtype=np.float32)
    image.pixels.foreach_get(pixels)
    w,h = image.size
    return pixels.reshape(h,w,-1)[:,:,0].copy()


def packed_mask(image):
    # Original project masks are written by png_gray with filter 0, lower-left
    # origin in memory. Also accept a manually repainted Blender PNG.
    raw = image.packed_file.data
    stream = bytearray()
    cursor = 8
    while cursor < len(raw):
        length,kind = struct.unpack_from(">I4s",raw,cursor)
        data = raw[cursor+8:cursor+8+length]
        if kind == b'IHDR':
            w,h,depth,colour,_,_,interlace = struct.unpack(">IIBBBBB",data)
            if (depth,colour,interlace) != (8,0,0):
                break
        if kind == b'IDAT':
            stream.extend(data)
        cursor += 12 + length
    else:
        rows = np.frombuffer(zlib.decompress(stream), dtype=np.uint8).reshape(h,w+1)
        if not rows[:,0].any():
            return rows[::-1,1:].copy()
    return np.rint(255*grey_image(image)).astype(np.uint8)


def repeat(image, s, t):
    h,w = image.shape
    x = (s % 1) * w
    y = (t % 1) * h
    ix,iy = x.astype(np.int32),y.astype(np.int32)
    fx,fy = x-ix,y-iy
    ix,iy = ix%w,iy%h
    nx,ny = (ix+1)%w,(iy+1)%h
    return ((1-fy)*(image[iy,ix]*(1-fx)+image[iy,nx]*fx)
            +fy*(image[ny,ix]*(1-fx)+image[ny,nx]*fx))


def project(image, position, normal, scale, offset):
    weights = np.abs(normal)**4
    weights /= max(weights.sum(), 1e-12)
    value = np.zeros(len(position), dtype=np.float32)
    for axis,(a,b) in enumerate(((1,2),(0,2),(0,1))):
        if weights[axis] < .008:
            continue
        u,v = position[:,a]/scale, position[:,b]/scale
        # Break up a regular repeat without stretching a projected millimetre-scale scratch.
        s = u + offset[0] + .11*np.sin(3.4*v+offset[1]) + .17*np.sin(1.9*u-v)
        t = v + offset[1] + .15*np.sin(2.9*u+offset[0])
        value += weights[axis]*repeat(image,s,t)
    return value


def stamp_mesh(obj, flakes, scratches, damage, valid):
    mesh = obj.data
    mesh.calc_loop_triangles()
    pos = np.array([tuple(obj.matrix_world @ v.co) for v in mesh.vertices], dtype=np.float32)
    uv = np.empty(len(mesh.loops)*2, dtype=np.float32)
    mesh.uv_layers.active.data.foreach_get("uv", uv)
    uv = (uv.reshape(-1,2) - tile_origin(obj["projection_tile"])) * TILE_SIZE
    for tri in mesh.loop_triangles:
        a,b,c = uv[list(tri.loops)]
        low = np.maximum(np.floor(np.minimum(np.minimum(a,b),c)),0).astype(int)
        high = np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)),TILE_SIZE).astype(int)
        y,x = np.mgrid[low[1]:high[1],low[0]:high[0]]
        dx,dy = x+.5-a[0], y+.5-a[1]
        u,v = b-a, c-a
        det = u[0]*v[1]-u[1]*v[0]
        if abs(det) < 1e-9:
            continue
        w1,w2 = (dx*v[1]-dy*v[0])/det, (dy*u[0]-dx*u[1])/det
        inside = (w1>=0)&(w2>=0)&(w1+w2<=1)
        if not inside.any():
            continue
        p,q,r = pos[list(tri.vertices)]
        position = p + (q-p)*w1[inside,None]+(r-p)*w2[inside,None]
        n = np.cross(q-p,r-p)
        n /= max(1e-12,np.linalg.norm(n))
        coarse = project(flakes,position,n,.51,(.21,.44))
        fine = project(flakes,position,n,.235,(.69,.12))
        score = project(scratches,position,n,.44,(.44,.80))
        marks = np.maximum.reduce((coarse, fine*.86, np.minimum(1.,score*2.8)))
        marks = np.clip((marks-.15)*2.05,0,1)
        yi,xi=y[inside],x[inside]
        damage[yi,xi] = np.rint(marks*255).astype(np.uint8)
        valid[yi,xi] = True


def baked_masks(root, flake_image, abrasion_image, directory=None):
    dest = directory or root/"Textures"
    flakes,scratches = grey_image(flake_image),grey_image(abrasion_image)
    groups = defaultdict(list)
    for obj in bpy.context.scene.objects:
        if obj.get("projection_tile") and obj.active_material.node_tree.nodes.get("COVERAGE"):
            groups[obj.active_material].append(obj)
    for material,objs in groups.items():
        nodes = material.node_tree.nodes
        base = packed_mask(nodes["COVERAGE"].image)
        oxide = packed_mask(nodes["OXIDE"].image)
        damage = np.zeros_like(base)
        valid = np.zeros(base.shape,dtype=bool)
        for obj in objs:
            stamp_mesh(obj, flakes, scratches, damage, valid)
        # Extend fresh wear into the gutter so bilinear filtering cannot expose a hairline.
        for _ in range(3):
            padded = np.pad(damage,1,mode="edge")
            spread = np.maximum.reduce((padded[:-2,1:-1],padded[2:,1:-1],
                                        padded[1:-1,:-2],padded[1:-1,2:]))
            damage[~valid] = spread[~valid]
            valid |= spread>0
        # Fresh scrapes are brighter against older oxidized spalls. The resulting
        # two *independent* masks can both still be directly painted in Blender.
        newly_scraped = np.minimum(damage,base)
        base = np.minimum(base,255-damage)
        oxide = np.rint(oxide*(1.-.67*newly_scraped.astype(np.float32)/255.)).astype(np.uint8)
        tile = objs[0]["projection_tile"]
        suffix = f"_{tile}_Refined.png" if tile in (1001,1006) else f"_{tile}.png"
        paths = [dest/("Enamel_Coverage"+suffix), dest/("Exposed_Oxide"+suffix)]
        for path,pixels in zip(paths,(base,oxide)):
            png_gray(path,pixels)
        attach_masks(material,paths)
        print("BAKED WEAR",tile,len(objs),flush=True)
