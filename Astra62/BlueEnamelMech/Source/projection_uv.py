"""Pack unique metric UV charts and rasterize the two editable coating masks."""

import math
import struct
import zlib
from collections import defaultdict

import numpy as np

from mech_geometry import CHARTS, TILE_SIZE


TILES = {
    1001: ("Enamel shells and window frame", 1900),
    1002: ("Cabin, controls and optics", 1450),
    1003: ("Chassis and power unit", 930),
    1004: ("Arm drives and grippers", 1050),
    1005: ("Leg drives and feet", 1000),
}
PAD = 8  # each side of the island bounding box, measured at 4K


def tile_origin(tile):
    return (tile-1001)%10, (tile-1001)//10


def area2(points):
    return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(points,points[1:]+points[:1])))*.5


def pack_rectangles(charts, density):
    free=[(0,0,TILE_SIZE,TILE_SIZE)]
    placed={}
    for ch in charts:
        w,h=[math.ceil(x*density)+2*PAD for x in ch["size"]]
        best=None
        for i,(x,y,fw,fh) in enumerate(free):
            for rotate,(rw,rh) in enumerate(((w,h),(h,w))):
                if rw<=fw and rh<=fh:
                    score=(min(fw-rw,fh-rh),fw*fh-rw*rh,max(fw-rw,fh-rh),i)
                    if best is None or score<best[0]:
                        best=(score,i,rw,rh,rotate)
        if best is None:
            return None
        _,i,rw,rh,rotate=best
        x,y,fw,fh=free.pop(i)
        placed[ch["id"]]=(x+PAD,y+PAD,rotate)
        # Split along the longer remaining side; the generated free rectangles are disjoint.
        if fw-rw>fh-rh:
            extra=[(x+rw,y,fw-rw,fh),(x,y+rh,rw,fh-rh)]
        else:
            extra=[(x+rw,y,fw-rw,rh),(x,y+rh,fw,fh-rh)]
        free.extend(q for q in extra if min(q[2:])>=2*PAD+1)
    return placed


def pack():
    tiers=defaultdict(list)
    for chart_id,(obj,polys,tile,priority) in enumerate(CHARTS):
        mesh=obj.data
        uv=mesh.uv_layers.active.data
        coords=[]
        surface,flat=0.,0.
        for pi in polys:
            poly=mesh.polygons[pi]
            xy=[tuple(uv[i].uv) for i in poly.loop_indices]
            coords.extend(xy)
            surface+=poly.area
            flat+=area2(xy)
        if min(surface,flat)<1e-12:
            raise ValueError("Degenerate chart: "+obj.name)
        coords=np.array(coords)
        low,high=coords.min(0),coords.max(0)
        metric=math.sqrt(surface/flat)*priority
        tiers[tile].append(dict(id=chart_id,obj=obj,faces=polys,lo=low,hi=high,
                                size=(high-low)*metric,metric=metric,priority=priority))
    overview={}
    for tile,items in sorted(tiers.items()):
        tile_u,tile_v=tile_origin(tile)
        items.sort(key=lambda c:(-max(c["size"]),-np.prod(c["size"]),c["id"]))
        density=TILES[tile][1]
        positions=pack_rectangles(items,density)
        if positions is None:
            lo,hi=40,density
            while hi-lo>2:
                mid=(lo+hi)//2
                if pack_rectangles(items,mid):
                    lo=mid
                else:
                    hi=mid
            density=lo
            positions=pack_rectangles(items,density)
        if positions is None:
            raise ValueError(f"Could not pack UDIM {tile}")
        for ch in items:
            uv=ch["obj"].data.uv_layers.active.data
            px,py,rotate=positions[ch["id"]]
            x0,y0=ch["lo"]
            y1=ch["hi"][1]
            factor=ch["metric"]*density
            for pi in ch["faces"]:
                for i in ch["obj"].data.polygons[pi].loop_indices:
                    x,y=uv[i].uv
                    local=(y1-y,x-x0) if rotate else (x-x0,y-y0)
                    uv[i].uv=(tile_u+(px+local[0]*factor)/TILE_SIZE,
                              tile_v+(py+local[1]*factor)/TILE_SIZE)
        overview[tile]={"name":TILES[tile][0],"base_px_per_m":density,
                        "min_px_per_m":round(density*min(c["priority"] for c in items)),
                        "max_px_per_m":round(density*max(c["priority"] for c in items)),
                        "islands":len(items)}
    return overview


def png_gray(path, pixels):
    def chunk(kind, body):
        return struct.pack('>I',len(body))+kind+body+struct.pack('>I',zlib.crc32(kind+body)&0xffffffff)
    height,width=pixels.shape
    header=struct.pack('>IIBBBBB',width,height,8,0,0,0,0)
    raw=b''.join(b'\x00'+row.tobytes() for row in pixels[::-1])
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',header)+
                     chunk(b'IDAT',zlib.compress(raw,7))+chunk(b'IEND',b''))


def noise(xs,ys,spacing,rng):
    x=(xs-xs.min())/spacing
    y=(ys-ys.min())/spacing
    ix,iy=x.astype(np.int32),y.astype(np.int32)
    fx,fy=x-ix,y-iy
    fx=(fx*fx*(3-2*fx)).astype(np.float32)
    fy=(fy*fy*(3-2*fy)).astype(np.float32)
    grid=rng.random((int(iy.max())+2,int(ix.max())+2),dtype=np.float32)
    a=grid[iy,ix]*(1-fx)+grid[iy,ix+1]*fx
    b=grid[iy+1,ix]*(1-fx)+grid[iy+1,ix+1]*fx
    return a*(1-fy)+b*fy


def boundary(obj,faces,tile=1001):
    edges={}
    tile_u,tile_v=tile_origin(tile)
    uv=obj.data.uv_layers.active.data
    for pi in faces:
        corners=[(round((uv[i].uv.x-tile_u)*TILE_SIZE,3),
                  round((uv[i].uv.y-tile_v)*TILE_SIZE,3))
                 for i in obj.data.polygons[pi].loop_indices]
        for a,b in zip(corners,corners[1:]+corners[:1]):
            key=(min(a,b),max(a,b))
            if key in edges:
                del edges[key]
            else:
                edges[key]=key
    return list(edges.values())


def line_distance(field,x0,y0,a,b,reach):
    h,w=field.shape
    lx,rx=max(0,int(min(a[0],b[0])-x0-reach)),min(w,int(max(a[0],b[0])-x0+reach)+1)
    ly,ry=max(0,int(min(a[1],b[1])-y0-reach)),min(h,int(max(a[1],b[1])-y0+reach)+1)
    if lx>=rx or ly>=ry:
        return
    yy,xx=np.ogrid[ly:ry,lx:rx]
    dx=(xx+x0+.5-a[0]).astype(np.float32)
    dy=(yy+y0+.5-a[1]).astype(np.float32)
    vx,vy=b[0]-a[0],b[1]-a[1]
    t=np.clip((dx*vx+dy*vy)/max(1e-10,vx*vx+vy*vy),0,1)
    d=np.sqrt((dx-t*vx)**2+(dy-t*vy)**2)
    sub=field[ly:ry,lx:rx]
    np.minimum(sub,d,out=sub)


def make_masks(directory, target_tile=1001, painted_material=None):
    directory.mkdir(exist_ok=True)
    coat=np.full((TILE_SIZE,TILE_SIZE),255,np.uint8)
    rust=np.zeros_like(coat)
    for cid,(obj,faces,tile,_) in enumerate(CHARTS):
        if tile!=target_tile or (painted_material is not None and obj.active_material!=painted_material):
            continue
        edges=boundary(obj,faces,tile)
        pts=np.array([p for e in edges for p in e])
        x0,y0=np.maximum(0,np.floor(pts.min(0)-PAD+1).astype(int))
        x1,y1=np.minimum(TILE_SIZE,np.ceil(pts.max(0)+PAD-1).astype(int))
        xs=np.arange(x0,x1,dtype=np.float32)[None,:]
        ys=np.arange(y0,y1,dtype=np.float32)[:,None]
        rng=np.random.default_rng(94724+cid)
        coarse=noise(xs,ys,83.,rng)
        medium=noise(xs,ys,18.,rng)
        grain=noise(xs,ys,3.2,rng)
        speck=rng.random(coarse.shape,dtype=np.float32)
        dist=np.full(coarse.shape,100.,dtype=np.float32)
        for a,b in edges:
            line_distance(dist,x0,y0,a,b,70)
        width=np.clip((coarse-.45)*73+(medium-.5)*33+(grain-.5)*15, -6,58)
        exposed=np.clip((width-dist)*.78+.5,0,1)
        # Occasional impact pits and short linear scuffs among broad areas of intact enamel.
        pits=np.clip((.44*coarse+.32*medium+.24*grain-.825)*25,0,1)
        exposed=np.maximum(exposed,pits)
        marks=np.full(coarse.shape,8.,np.float32)
        for k in range(int((x1-x0)*(y1-y0)/85000)):
            ax,ay=rng.uniform(x0,x1),rng.uniform(y0,y1)
            length=rng.uniform(17.,113.)
            line_distance(marks,x0,y0,(ax,ay),(ax+length,ay+length*rng.uniform(.20,.75)),5)
        exposed=np.maximum(exposed,np.clip((1.9-marks)*(.3+grain*1.2),0,1))
        coat[y0:y1,x0:x1]=np.rint((1-exposed)*255).astype(np.uint8)
        oxide=np.clip((.44*coarse+.31*medium+.19*grain+.06*speck-.49)*5.8,0,1)
        # Bright burnished nicks interrupt oxidized patches.
        oxide*=np.clip(.22+dist/9,0,1)
        rust[y0:y1,x0:x1]=np.rint(oxide*255).astype(np.uint8)
    paths=[directory/f"Enamel_Coverage_{target_tile}.png",directory/f"Exposed_Oxide_{target_tile}.png"]
    for path,pixels in zip(paths,(coat,rust)):
        png_gray(path,pixels)
    return paths
