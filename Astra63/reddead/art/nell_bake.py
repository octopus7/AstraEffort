"""Head-specific transfer in Blender 5.2. One high-poly hit supplies all
channels, including high-frequency relief from the source normal texture.
Pixels are integrated in linear space; only the base colour is encoded sRGB.
"""
from math import cos, sin, sqrt
from time import perf_counter
import numpy as np
from mathutils import Vector
from nell_uv import surface
from portrait import srgb, write, unit


def stream(layer, name, channels, dtype=np.float32):
    data = np.empty(len(layer)*channels, dtype=dtype)
    layer.foreach_get(name, data)
    return data.reshape(-1,channels)


def frame(mesh):
    mesh.calc_tangents(uvmap=mesh.uv_layers.active.name)
    ids = stream(mesh.loops, 'vertex_index', 1, np.int32).ravel()
    xyz = stream(mesh.vertices, 'co', 3)[ids]
    n = stream(mesh.loops, 'normal', 3)
    t = stream(mesh.loops, 'tangent', 3)
    b = np.cross(n,t)*stream(mesh.loops, 'bitangent_sign', 1)
    uv = stream(mesh.uv_layers.active.data, 'uv', 2)
    mesh.free_tangents()
    assert len(ids)==len(mesh.polygons)*3
    return np.column_stack((xyz,n,t,b,uv)).reshape(-1,3,14)


def texture(image):
    # The three embedded JPEGs have byte buffers. Blender reads them as
    # normalized bytes, so decode only base colour before interpolation.
    w,h = image.size
    pixels = np.empty(w*h*4, np.float32)
    image.pixels.foreach_get(pixels)
    print('Read',image.name,w,h,image.colorspace_settings.name,flush=True)
    rgb=pixels.reshape(h,w,4)[:,:,:3].copy()
    if image.colorspace_settings.name=='sRGB' and not image.is_float:
        rgb=np.where(rgb<=.04045, rgb/12.92, ((rgb+.055)/1.055)**2.4)
    return rgb


def sample(tex, uv):
    h,w = tex.shape[:2]
    loc = np.clip(uv*np.array([w,h],np.float32)-.5,0,[w-1.001,h-1.001])
    i = loc.astype(np.int32)
    x,y = i.T
    dx,dy = (loc-i).astype(np.float32).T[:,:,None]
    return ((1-dx)*tex[y,x]+dx*tex[y,x+1])*(1-dy)+((1-dx)*tex[y+1,x]+dx*tex[y+1,x+1])*dy


def dot(a,b):
    return np.sum(a*b,axis=-1,keepdims=True)


def visibility(hi, bvh, count):
    # Cosine-weighted samples at the original vertices. Use a short,
    # distance-weighted reach to avoid baking in the hat and environment.
    rays=[]
    for k in range(count):
        u=(k+.5)/count
        rays.append((cos(k*2.39996323)*sqrt(u),sin(k*2.39996323)*sqrt(u),sqrt(1-u)))
    ao = np.ones(len(hi.vertices),np.float32)
    normals = np.zeros((len(hi.vertices),3),np.float32)
    indices=stream(hi.loops,'vertex_index',1,np.int32).ravel()
    normals[indices] = stream(hi.corner_normals,'vector',3)
    for v, normal in zip(hi.vertices,normals.tolist()):
        n=Vector(normal)
        tangent=n.orthogonal().normalized()
        bitangent=n.cross(tangent)
        offset=v.co+n*.00075
        loss=0.
        for u,w,h in rays:
            distance=bvh.ray_cast(offset,tangent*u+bitangent*w+n*h,.072)[3]
            if distance is not None:
                loss+=(1.-distance/.072)**1.4
        ao[v.index]=1.-loss/count
    return ao[indices].reshape(-1,3,1)


def raster(uv,res):
    # Pixel centres, with the image origin at the bottom left as in Blender.
    ids=np.full((res,res),-1,np.int32)
    bary=np.empty((res,res,2),np.float32)
    for k,(a,b,c) in enumerate(uv.astype(np.float64)*res-.5):
        x0,y0=np.ceil(np.minimum(np.minimum(a,b),c)).astype(int)
        x1,y1=np.floor(np.maximum(np.maximum(a,b),c)).astype(int)+1
        ab,ac=b-a,c-a
        det=ab[0]*ac[1]-ab[1]*ac[0]
        assert det>0 and x0>=0 and y0>=0 and x1<=res and y1<=res
        x=np.arange(x0,x1)[None,:]-a[0]
        y=np.arange(y0,y1)[:,None]-a[1]
        u=(x*ac[1]-y*ac[0])/det
        v=(y*ab[0]-x*ab[1])/det
        mask=(u>=0)&(v>=0)&(u+v<=1)
        ids[y0:y1,x0:x1][mask]=k
        bary[y0:y1,x0:x1,0][mask]=u[mask]
        bary[y0:y1,x0:x1,1][mask]=v[mask]
    return ids,bary


def cast(bvh, p, n, throat=False):
    # A frontal cage retains the original lids and brows, including the
    # fine hairs over the skin. Avoid casting through the nose and ears.
    x,y,z=p
    if throat:
        hit,_,idx,_=bvh.ray_cast((x,-.4,z),(0,1,0))
        return idx,hit.x,hit.y,hit.z,0
    if (y<.085 and .024<abs(x)<.26 and .436<z<.622) or (
            y<-.105 and abs(x)<.12 and .15<z<.27):
        hit,_,idx,_=bvh.ray_cast((x,-.4,z),(0,1,0))
        if hit is not None and abs(hit.y-y)<.042:
            return idx,hit.x,hit.y,hit.z,0
    pt=Vector(p)
    normal=Vector(n)
    hit,n_hi,idx,d=bvh.ray_cast(pt+normal*.009,-normal,.020)
    if hit is not None and n_hi.dot(normal)>.05:
        return idx,hit.x,hit.y,hit.z,0
    hit,_,idx,_=bvh.find_nearest(pt)
    return idx,hit.x,hit.y,hit.z,1


def project(points, src, bvh, textures, rim=None):
    pos = points[:,:3]
    n = unit(points[:,3:6])
    # The throat below the cut has no matching high-poly surface. Continue
    # the skin at the rim into a sample of clear skin from the forehead.
    collar=(points[:,12]<.81)&(points[:,13]<.15)&(rim is not None)
    if collar.any():
        pos=pos.copy()
        a=(points[collar,12]-.01)*(np.pi*4/.793)
        pos[collar]=np.column_stack((.162*np.sin(a),np.zeros_like(a),
                                     .67+.023*np.cos(a)+points[collar,13]*.68))
    rays=zip(pos.tolist(),n.tolist(),collar.tolist())
    hits=np.array([cast(bvh,p,d,c) for p,d,c in rays],np.float32)
    tri=src[hits[:,0].astype(np.int32)]
    a=tri[:,0]
    ab=tri[:,1]-a
    ac=tri[:,2]-a
    e,f=ab[:,:3],ac[:,:3]
    delta=hits[:,1:4]-a[:,:3]
    area=np.cross(e,f)
    inv=1./np.maximum(dot(area,area),1.e-23)
    s=np.clip(dot(np.cross(delta,f),area)*inv,0,1)
    t=np.clip(dot(np.cross(e,delta),area)*inv,0,1-s)
    h=a+ab*s+ac*t
    uv=h[:,12:14]
    color,metal,normal=(sample(tex,uv) for tex in textures)
    # Unpack high tangent relief into the common bind space, then express it
    # in the low MikkTSpace frame. The GLB exports those exact split tangents.
    normal=normal*2-1
    world=unit(h[:,6:9]*normal[:,0:1]+h[:,9:12]*normal[:,1:2]+h[:,3:6]*normal[:,2:3])
    tangent=unit(points[:,6:9]-dot(points[:,6:9],n)*n)
    bitangent=np.cross(n,tangent)
    bitangent*=np.sign(dot(bitangent,points[:,9:12]))
    bent=unit(np.column_stack([dot(world,tangent),dot(world,bitangent),np.maximum(.08,dot(world,n))]))
    packed=np.column_stack((h[:,14],metal[:,1],metal[:,2]))
    if collar.any():
        u,v=points[collar,12:14].T
        edge=rim[(u*len(rim)).astype(int)]
        blend=np.exp((v-.14)*83)[:,None]
        color[collar]=edge[:,:3]*blend+.93*color[collar]*(1-blend)
        packed[collar,0]=.75+.18*v/.14
        packed[collar]=edge[:,6:9]*blend+packed[collar]*(1-blend)
        bent[collar]=unit(normal[collar]*[.38,.38,1.])
    if rim is not None:
        # The supplied sculpt ends in a flat cut. Fade its normals to the
        # continuous skin normals of the loft on both sides of the join.
        fade=points[:,14:15]
        bent=unit(bent*fade+[0.,0.,1.]*(1-fade))
    return np.column_stack((color,bent,packed)),int(hits[:,4].sum())


def bake(low,high,folder,resolution=4096,aa=1,samples=48):
    start=perf_counter()
    src=frame(high)
    dst=frame(low)
    bvh=surface(high)
    nodes=high.materials[0].node_tree.nodes
    shader=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
    color=shader.inputs['Base Color'].links[0].from_node.image
    normal=shader.inputs['Normal'].links[0].from_node.inputs['Color'].links[0].from_node.image
    packed=shader.inputs['Roughness'].links[0].from_node.inputs[0].links[0].from_node.image
    tex=[texture(im) for im in [color,packed,normal]]
    ao=visibility(high,bvh,samples)
    src=np.concatenate([src,ao],axis=2)
    loops=dst.reshape(-1,14)
    border=loops[(loops[:,12]<.81)&(abs(loops[:,13]-.14)<.00001)]
    x,idx=np.unique(border[:,12],return_index=True)
    row=(np.arange(resolution)+.5)/resolution
    rim_points=np.column_stack([np.interp(row,x,ch) for ch in border[idx].T])
    rim,_=project(rim_points,src,bvh,tex)
    dist=np.linalg.norm(loops[:,None,:3]-border[None,idx,:3],axis=-1).min(1)
    t=np.clip((dist-.008)/.046,0,1)
    dst=np.concatenate((dst,(t*t*(3-2*t)).reshape(-1,3,1)),axis=2)
    print('Occlusion seconds',round(perf_counter()-start,2),flush=True)
    res=resolution*aa
    ids,weights=raster(dst[:,:,12:14],res)
    output=np.zeros((resolution*resolution,10),np.float32)
    fallback,total=0,0
    for row in range(0,res,40):
        r,c=np.nonzero(ids[row:row+40]>=0)
        if not len(r):
            continue
        r+=row
        lo=dst[ids[r,c]]
        w=weights[r,c]
        p=lo[:,0]+(lo[:,1]-lo[:,0])*w[:,0:1]+(lo[:,2]-lo[:,0])*w[:,1:2]
        channels,num=project(p,src,bvh,tex,rim)
        channels=channels.astype(np.float32)
        pixels=(r//aa)*resolution+c//aa
        np.add.at(output[:,:9],pixels,channels)
        np.add.at(output[:,9],pixels,1.)
        fallback+=num
        total+=len(pixels)
        if row%800==0:
            print('Transfer',row,res,'seconds',round(perf_counter()-start,2),flush=True)
    output=output.reshape(resolution,resolution,10)
    occupied=output[:,:,9]>0
    output/=np.maximum(output[:,:,9:10],1)
    # Extrude the nearest valid texels into each chart's gutter. Work in
    # linear colour and signed normal space until after antialiasing.
    for _ in range(max(2,int(resolution*.0068))):
        empty=~occupied
        for axis,shift in [(0,-1),(0,1),(1,1),(1,-1)]:
            r,c=np.nonzero(empty & np.roll(occupied,shift,axis))
            output[r,c]=output[r-shift if axis==0 else r,c-shift if axis==1 else c]
            empty[r,c]=False
        occupied=~empty
    base=srgb(output[:,:,:3])
    normal=unit(output[:,:,3:6])
    normal[~occupied]=[0,0,1]
    packed=output[:,:,6:9]
    packed[~occupied]=[1.,.66,0.]
    assert np.isfinite(output).all()
    folder.mkdir(exist_ok=True,parents=True)
    for key,buf in [('BaseColor',base),('NormalGL',normal*.5+.5),('ORM',packed)]:
        write(folder/('Nell_'+key+'.png'),np.clip(buf[::-1]*255+.5,0,255).astype(np.uint8))
    stats=dict(size=resolution,supersampling=aa**2,aoSamples=samples,
               projected=total,nearestFallback=fallback,seconds=perf_counter()-start)
    print('Bake',stats,flush=True)
    return stats
