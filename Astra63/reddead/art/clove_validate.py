"""Measure signed triangles, island footprint and positive-area UV overlaps."""
import numpy as np
from collections import defaultdict
from itertools import combinations


def statistics(mesh, size=2048):
    uv=np.empty(len(mesh.loops)*2,np.float32)
    mesh.uv_layers.active.data.foreach_get('uv',uv)
    uv=uv.reshape((-1,3,2)).astype(np.float64)
    p=np.array([[mesh.vertices[j].co[:] for j in f.vertices] for f in mesh.polygons])
    e=uv[:,1]-uv[:,0]
    h=uv[:,2]-uv[:,0]
    area=(e[:,0]*h[:,1]-e[:,1]*h[:,0])*.5
    area_3d=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)*.5
    density=size*np.sqrt(abs(area)/area_3d)
    cells=defaultdict(list)
    for i,(lo,hi) in enumerate(zip((uv.min(1)*112).astype(int),(uv.max(1)*112).astype(int))):
        for x in range(lo[0],hi[0]+1):
            for y in range(lo[1],hi[1]+1):
                cells[x,y].append(i)
    pairs=np.array(list({pair for region in cells.values() for pair in combinations(region,2)}))
    left,right=uv[pairs[:,0]],uv[pairs[:,1]]
    # SAT for positively oriented triangles. Coincident boundaries have zero area.
    def separated(a,b):
        outside=np.zeros(len(a),np.bool_)
        for c in range(3):
            u=(a[:,(c+1)%3]-a[:,c])[:,None,:]
            v=b-a[:,c,None,:]
            outside|=(u[:,:,0]*v[:,:,1]-u[:,:,1]*v[:,:,0]).max(1)<=1.e-14
        return outside
    overlap=pairs[~(separated(left,right)|separated(right,left))]
    result={'faceCount':len(uv),'seams':sum(e.use_seam for e in mesh.edges),
            'uvBounds':[float(uv.min()),float(uv.max())],
            'uvArea':float(area.sum()),'flips':int((area<0).sum()),
            'zeroArea':int((abs(area)<1.e-14).sum()),'uvOverlaps':len(overlap),
            'texelsPerUnitP05P50P95':np.percentile(density,[5,50,95]).tolist()}
    print('UV',result)
    if len(overlap):
        print('overlap',np.round(p[overlap[:10,0]].mean(axis=1)*1.e3).astype(int))
    return result
