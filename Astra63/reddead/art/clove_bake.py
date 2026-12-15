"""Reproject the high-detail GLB onto Clove's low-poly head.

Run from the project root with Blender 5.2:
  blender -b --factory-startup -t 6 -P art/clove_bake.py -- LOW.glb HIGH.glb
The high GLB and temporary images stay outside the shipped game. This baker
uses Blender's BVH and MikkTSpace directly for both surfaces. Pass a smaller
third argument (e.g. 1024) for a quick projection test.
"""
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import sys, json, time, hashlib
import numpy as np
import bpy

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'art'))
import clove_uv
import clove_validate
from portrait import unit, srgb, write

CACHE=ROOT/'.cache'/'clove'
CACHE.mkdir(parents=True,exist_ok=True)
# Blender -> game, then game -> Blender: X points through the left cheek in
# the downloaded GLB, and forward is -Y. The rig faces +Y in Blender.
FIT=np.array([[-.656,0,0],[0,-.64,-.075],[0,-.012,.738]],np.float64)
ORIGIN=np.array([-.000032,1.336,1.393])
# Robust point-to-plane fit over the outer skull. The low GLB includes
# separate eyeballs; those are excluded from the registration.
SCALE=np.array([1.00168859,1.0020381,1.00183567])
OFFSET=np.array([-.000476951,-.03613091,.00008879])


def dot(a,b):
    return (a*b).sum(-1)


def read(attr,key,n,dtype=np.float32):
    a=np.empty(len(attr)*n,dtype)
    attr.foreach_get(key,a)
    return a.reshape((-1,n))


def mesh_data(obj):
    m=obj.data
    m.calc_tangents()
    pos=read(m.vertices,'co',3)
    tris=read(m.loops,'vertex_index',1,np.int32).reshape((-1,3))
    normal=read(m.loops,'normal',3).reshape((-1,3,3))
    tangent=read(m.loops,'tangent',3).reshape((-1,3,3))
    sign=read(m.loops,'bitangent_sign',1).reshape((-1,3,1))
    uv=read(m.uv_layers.active.data,'uv',2).reshape((-1,3,2))
    return dict(pos=pos,tri=tris,n=normal,t=tangent,sign=sign,uv=uv)


def align(low):
    m=low.data
    original=read(m.vertices,'co',3)
    low_ref=mesh_data(low)
    transformed=original@FIT.T+ORIGIN
    assert np.linalg.det(FIT)>0
    m.vertices.foreach_set('co',np.ascontiguousarray(transformed,dtype=np.float32).ravel())
    m.update()
    fitted=mesh_data(low)
    return low_ref,fitted


def texture(img):
    w,h=img.size
    assert w==h==4096
    a=np.empty(w*h*4,np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(h,w,4)[:,:,:3].copy()


def sample(img,uv):
    h,w,_=img.shape
    x,y=(uv*np.array([w,h],np.float32)-.5).T
    ix=np.floor(x).astype(int)
    iy=np.floor(y).astype(int)
    dx=(x-ix)[:,None]
    dy=(y-iy)[:,None]
    return ((1-dy)*((1-dx)*img[iy%h,ix%w]+dx*img[iy%h,(ix+1)%w])+
            dy*((1-dx)*img[(iy+1)%h,ix%w]+dx*img[(iy+1)%h,(ix+1)%w]))


def occlusion(data,bvh,rays):
    # Cosine-weighted stratified hemisphere on the high mesh. Limit the
    # radius to local creases so daylight still controls large-scale shade.
    pts,inv=np.unique(data['pos'],axis=0,return_inverse=True)
    inv=inv.ravel()[data['tri']]
    acc=np.zeros_like(pts)
    np.add.at(acc,inv,data['n'])
    n=unit(acc)
    rng=np.random.default_rng(1894)
    r=np.sqrt((np.arange(rays)+.5)/rays)
    theta=np.arange(rays)*2.399963229728653
    cone=np.stack((r*np.cos(theta),r*np.sin(theta),np.sqrt(1-r*r)),axis=1)
    visibility=np.empty(len(pts),np.float32)
    radius=.059
    for start in range(0,len(pts),4096):
        sl=slice(start,start+4096)
        normal=n[sl]
        v=unit(np.cross(normal,rng.normal(size=normal.shape)))
        basis=np.stack((v,np.cross(normal,v),normal),axis=1)
        directions=cone@basis
        origins=pts[sl]+normal*.00020
        for j,point in enumerate(origins):
            origin=Vector(point)
            obscured=0.
            for direction in directions[j]:
                depth=bvh.ray_cast(origin,direction,radius)[3]
                if depth is not None:
                    obscured+=1.-depth/radius
            visibility[start+j]=1.-obscured/rays
    # Filter Monte Carlo noise over welded high vertices, never across a
    # texture chart boundary by proximity in the image.
    prev=visibility[inv]
    den=np.bincount(inv.ravel())
    smooth=np.bincount(inv.ravel(),weights=(np.roll(prev,1,axis=1)+np.roll(prev,2,axis=1)).ravel())
    visibility=.56*visibility+.44*smooth/(2*np.maximum(1,den))
    return visibility[inv,None].astype(np.float32)


def interpolate(a,index,weights):
    return (a[index]*weights[:,:,None]).sum(1)


def frame(data,index,weights):
    n=unit(interpolate(data['n'],index,weights))
    tangent=interpolate(data['t'],index,weights)
    t=unit(tangent-n*dot(n,tangent)[:,None])
    b=np.cross(n,t)*np.sign(interpolate(data['sign'],index,weights))
    return t,b,n


def chart_pixels(uv,width):
    # UV -> triangle and barycentric coordinates at each texel centre.
    q=uv.astype(np.float64)*width-.5
    face=np.full((width,width),-1,np.int32)
    bary=np.zeros((width,width,3),np.float32)
    for i,tri in enumerate(q):
        (x0,y0)=np.ceil(tri.min(0)).astype(int)
        (x1,y1)=np.floor(tri.max(0)).astype(int)
        if x0>x1 or y0>y1: continue
        a,b,c=tri
        u,v=b-a,c-a
        d=u[0]*v[1]-u[1]*v[0]
        y,x=np.ogrid[y0:y1+1,x0:x1+1]
        k=((x-a[0])*v[1]-(y-a[1])*v[0])/d
        l=((y-a[1])*u[0]-(x-a[0])*u[1])/d
        mask=(k>=0)&(l>=0)&(k+l<=1)
        yy,xx=np.where(mask)
        yy+=y0
        xx+=x0
        face[yy,xx]=i
        bary[yy,xx]=np.stack([1-k[mask]-l[mask],k[mask],l[mask]],axis=1)
    return face,bary


def cast(bvh,points,normals):
    # Start just outside the surface and stop before reaching another fold.
    # Nearest surface is a fallback for inner lids and hidden eyeball backs
    # where the fused high mesh deliberately lacks a corresponding surface.
    high=np.empty(len(points),np.int32)
    target=np.empty_like(points)
    fallback=0
    for i,(p,n) in enumerate(zip(points,normals)):
        origin=Vector(p)
        normal=Vector(n)
        hit,axis,idx,dist=bvh.ray_cast(origin+normal*.00285,-normal,.008)
        if hit is None or axis.dot(normal)<.15:
            hit,axis,idx,dist=bvh.find_nearest(origin)
            fallback+=1
        high[i]=idx
        target[i]=hit
    return high,target,fallback


def coordinates(pos,q):
    a,b,c=pos.astype(np.float64).transpose((1,0,2))
    u,v,w=b-a,c-a,q-a
    uu,uv,vv,uw,vw=dot(u,u),dot(u,v),dot(v,v),dot(u,w),dot(v,w)
    den=np.maximum(1.e-30,uu*vv-uv*uv)
    y=(vv*uw-uv*vw)/den
    z=(uu*vw-uv*uw)/den
    result=np.clip(np.stack([1.-y-z,y,z],axis=1),0.,1.)
    return (result/result.sum(1,keepdims=True)).astype(np.float32)


def bake(low,fitted,high,bvh,images,width):
    face,bary=chart_pixels(low['uv'],width)
    rgb,orm,normal=images
    # Neutral unused texels keep wide mips predictable.
    data=np.empty((width,width,9),np.uint8)
    data[:]=[145,134,128,128,128,255,255,185,0]
    pixels=bad=far=0
    normal_to_fit=np.linalg.inv(FIT@np.diag(1./SCALE))
    low_tri=low['pos'][low['tri']]
    high_tri=high['pos'][high['tri']]
    for row in range(0,width,32):
        y,x=np.where(face[row:row+32]>=0)
        if not len(x):continue
        y+=row
        li,w=face[y,x],bary[y,x]
        q=interpolate(low_tri,li,w)*SCALE+OFFSET
        ray=unit(interpolate(low['n'],li,w)/SCALE)
        hi,target,count=cast(bvh,q,ray)
        depth=np.linalg.norm(target-q,axis=1)
        pixels+=len(x);bad+=count;far+=int((depth>.012).sum())
        wh=coordinates(high_tri[hi],target)
        tex=interpolate(high['uv'],hi,wh)
        base=srgb(sample(rgb,tex))
        material=sample(orm,tex)
        material[:,0]=interpolate(high['ao'],hi,wh)[:,0]
        # Evaluate the source tangent map on the high shell, then express
        # that direction in the final, fitted low shell's tangent basis.
        src=sample(normal,tex)*2.-1.
        t,b,n=frame(high,hi,wh)
        direction=unit((t*src[:,0,None]+b*src[:,1,None]+n*src[:,2,None])@normal_to_fit)
        t,b,n=frame(fitted,li,w)
        delta=np.stack([dot(direction,t),dot(direction,b),dot(direction,n)],axis=1)
        strength=np.clip(delta[:,2:3]*1.6,0.,1.)*np.clip((.011-depth[:,None])/.007,0.,1.)
        delta[:,:2]*=strength
        delta[:,2]=1.-strength[:,0]*(1.-delta[:,2])
        axes=unit(delta)*.5+.5
        values=np.concatenate([base,axes,material],axis=1)
        data[y,x]=np.rint(np.clip(values,0.,1.)*255).astype(np.uint8)
    # Spread the nearest valid surface over a ten-pixel gutter at 2K.
    # Never write over an actual surface sample.
    padded=data
    valid=face>=0
    for i in range(max(4,round(width*.005))):
        edge=(~valid)&(np.roll(valid,1,0)|np.roll(valid,-1,0)|np.roll(valid,1,1)|np.roll(valid,-1,1))
        y,x=np.where(edge)
        for dy,dx in [(0,1),(0,-1),(-1,0),(1,0)]:
            use=valid[(y+dy)%width,(x+dx)%width]
            padded[y[use],x[use]]=padded[(y[use]+dy)%width,(x[use]+dx)%width]
        valid[edge]=True
    print('Baked pixels',pixels,'nearest',bad,'deep',far,flush=True)
    return padded,dict(covered=pixels,nearest=bad,distanceOver012=far)


def load_glb(path):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str(path),merge_vertices=False)
    obj=next(o for o in bpy.context.selected_objects if o.type=='MESH')
    bpy.context.view_layer.objects.active=obj
    return obj


def run():
    args=sys.argv[sys.argv.index('--')+1:]
    lo,hi=map(Path,args[:2])
    size=int(args[2]) if len(args)>2 else 4096
    rays=32 if size>=2048 else 8
    start=time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    obj=load_glb(lo)
    clove_uv.prepare(obj)
    obj.name=obj.data.name='CloveHead'
    obj.data.calc_loop_triangles()
    stats=clove_validate.statistics(obj.data)
    assert not (stats['flips'] or stats['zeroArea'] or stats['uvOverlaps'])
    obj.data.calc_tangents()
    low,fitted=align(obj)
    out=CACHE/str(size)
    out.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'head.blend'),compress=True)
    high_obj=load_glb(hi)
    mat=high_obj.data.materials[0]
    print('High material',[(n.image.name,n.image.colorspace_settings.name) for n in mat.node_tree.nodes if n.type=='TEX_IMAGE'])
    maps=[texture(bpy.data.images['Image_'+str(i)]) for i in range(3)]
    # Blender's byte-backed JPEG image pixels contain sRGB code values.
    # Filter the base colour, unlike the other maps, in linear light.
    colour=maps[0]
    maps[0]=np.where(colour<=.04045,colour/12.92,((colour+.055)/1.055)**2.4)
    del colour
    high=mesh_data(high_obj)
    assert len(high['tri'])==499576
    bvh=BVHTree.FromObject(high_obj,bpy.context.evaluated_depsgraph_get())
    print('Alignment/UV ready',round(time.time()-start,3),flush=True)
    high['ao']=occlusion(high,bvh,rays)
    print('AO ready',round(time.time()-start,3),flush=True)
    image,bake_stats=bake(low,fitted,high,bvh,maps,size)
    for j,suffix in enumerate(['base','normal','orm']):
        write(out/('clove-'+suffix+'.png'),image[::-1,:,j*3:j*3+3])
    report={**stats,**bake_stats,'rays':rays,'size':size,'elapsed':time.time()-start,
            'sha256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in [lo,hi]}}
    (out/'metrics.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print(report,flush=True)


if __name__=='__main__':
    run()
