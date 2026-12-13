"""Read back the exported RMG1 and render model-sheet checks with NumPy only."""
from pathlib import Path
import argparse, struct, zlib
from shapes import BASE, np, V, rotation, unit

def inspect(name):
    data=(BASE / 'assets' / (name + '.mesh')).read_bytes()
    tag,num=struct.unpack_from('<4sI', data)
    assert (tag,num)==(b'RMG1',14)
    offset=8
    arr=[]
    dtype=np.dtype([('p','<f4',3),('n','<f4',3),('c','u1',4)])
    for _ in range(num):
        label,x,y,z,n,k=struct.unpack_from('<24s3fII',data,offset)
        offset+=44
        verts=np.frombuffer(data,dtype,count=n,offset=offset)
        offset+=n*28
        ids=np.frombuffer(data,'<u4',count=k,offset=offset).reshape(-1,3)
        offset+=k*4
        assert ids.max()<n
        assert np.isfinite(verts['p']).all()
        assert np.max(abs(np.linalg.norm(verts['n'],axis=1)-1))<.001
        assert np.min(verts['c'][:,3])==255
        a,b,c=verts['p'][ids].transpose(1,0,2)
        normals=verts['n'][ids].mean(1)
        assert np.all(np.sum(np.cross(b-a,c-a)*normals,axis=1)>0),label
        arr.append((label.decode().strip('\0'),V([x,y,z]),verts,ids))
    assert offset==len(data)
    return arr

def render(parts,yaw,pitch,w,h):
    matrix=rotation(pitch,yaw,0)
    # Face the camera, positive Z nearer.
    def project(x):
        return (x*[-1,1,-1])@matrix.T
    model=np.concatenate([project(v['p']) for _,_,v,_ in parts])
    ymin,ymax=np.min(model[:,1]),np.max(model[:,1])
    xmin,xmax=np.min(model[:,0]),np.max(model[:,0])
    scale=min(.91*h/(ymax-ymin),.96*w/(xmax-xmin))
    offset=[w*.5-(xmin+xmax)*scale*.5,h*.5+(ymin+ymax)*scale*.5,0]
    frame=np.zeros((h,w,3),dtype=float)+[231,231,238]
    depth=np.full((h,w),-np.inf)
    light=unit(V([-.4,.72,.56]))
    yi,xi=np.indices((h,w))
    frame-=np.exp(-((xi-w*.5)/(.33*w))**2-((yi-(h*.5+(ymax-ymin)*.5*scale))/(.018*h))**2)[:,:,None]*27
    for _,_,verts,ids in parts:
        projected=project(verts['p'])*[scale,-scale,1]+offset
        normals=project(verts['n'])
        colors=verts['c'][:,:3].astype(float)
        p=projected[ids]
        xy0,xy1,xy2=p[:,:,:2].transpose(1,0,2)
        (ax,ay),(bx,by)=(xy1-xy0).T,(xy2-xy0).T
        area=(ax*by-bx*ay)
        bounds=np.ceil(np.concatenate([p[:,:,:2].min(1),p[:,:,:2].max(1)],axis=1)).astype(int)
        for i in np.flatnonzero((np.abs(area)>1e-4)&(bounds[:,0]<bounds[:,2])&(bounds[:,1]<bounds[:,3])):
            l,t,r,b=bounds[i]
            dx=xi[t:b,l:r]-xy0[i,0]
            dy=yi[t:b,l:r]-xy0[i,1]
            u=(dx*by[i]-dy*bx[i])/area[i]
            v=(dy*ax[i]-dx*ay[i])/area[i]
            a=1-u-v
            z=p[i,:,2]
            zbuf=depth[t:b,l:r]
            sample=a*z[0]+u*z[1]+v*z[2]
            select=(a>=0)&(u>=0)&(v>=0)&(sample>zbuf)
            if not np.any(select):
                continue
            weights=np.stack([a[select],u[select],v[select]],axis=1)
            ns=unit(weights@normals[ids[i]])
            cs=weights@colors[ids[i]]
            shading=(.71+.07*ns[:,1]+.29*np.maximum(0,ns@light)+.09*np.minimum(1,np.maximum(0,4*(ns@light+.25))))
            frame[t:b,l:r][select]=cs*shading[:,None]
            zbuf[select]=sample[select]
    return np.rint(frame.clip(0,255)).astype(np.uint8)

def save_png(filename,pix):
    h,w,_=pix.shape
    def chunk(tag,data):
        return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))
    body=b''.join(b'\0'+row.tobytes() for row in pix)
    info=struct.pack('>2I5B',w,h,8,2,0,0,0)
    filename.parent.mkdir(parents=True,exist_ok=True)
    filename.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',info)+chunk(b'IDAT',zlib.compress(body,5))+chunk(b'IEND',b''))

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('name',choices=['goblin','ogre','golem'])
    args.add_argument('--size',type=int,default=500)
    args.add_argument('--angles',nargs='+',type=float,default=[0,-46,-90,180])
    args.add_argument('--pitch',type=float,default=0)
    opt=args.parse_args()
    parts=inspect(opt.name)
    p=np.concatenate([v['p'] for _,_,v,_ in parts])
    print('Bounds:',p.min(0),p.max(0))
    filename=BASE/'target'/'monsters'/(opt.name+'.png')
    views=[render(parts,angle,opt.pitch,opt.size,opt.size) for angle in opt.angles]
    save_png(filename,np.concatenate(views,axis=1))
    print(filename)
