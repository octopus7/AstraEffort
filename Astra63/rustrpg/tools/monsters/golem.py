"""Boulder guardian, assembled from interlocking chamfered convex rock masses."""
import itertools
from shapes import Model, SIDES, V, X, Y, Z, unit, rotation, rgb, np

GRANITE = '646879'
SOFT = '757b8c'
SLATE = '4d5264'
SHADOW = '383c4c'
JOINT = '2d303e'


def boulder(m, color, center, size, angles=(0,0,0), *, seed, moss=False,
            bottom=False, rough=.085, bevel=.21, corner=1.22, small=False):
    """Construct an irregular convex rock by intersecting support planes.
    Inset polygons leave a ring of triangles to round over each chiseled edge.
    """
    rnd=np.random.default_rng(seed)
    axes=np.concatenate([np.eye(3),-np.eye(3)])
    edges=V([x for x in itertools.product((-1,0,1), repeat=3) if sum(k==0 for k in x)==1])
    corners=V(list(itertools.product((-1,1),repeat=3)))
    normals=np.concatenate([axes,unit(corners)])
    dist=np.concatenate([np.ones(6),np.full(8,corner)])
    if not small:
        normals=np.concatenate([normals,unit(edges)])
        dist=np.concatenate([dist,np.full(12,1+(corner-1)*.6)])
    normals=unit(normals+rnd.normal(0,rough,normals.shape))
    dist*=rnd.uniform(1-.66*rough,1+.66*rough,len(dist))
    if bottom:
        normals[4]=[0,-1,0]
        dist[4]=1
    ids=V(list(itertools.combinations(range(len(normals)),3)))
    ids=ids[abs(np.linalg.det(normals[ids]))>.0005]
    pts=np.linalg.solve(normals[ids],dist[ids][...,None]).squeeze(-1)
    good=(pts @ normals.T - dist <= 1e-5).all(axis=1)
    pts=pts[good]
    ids=ids[good]
    full=list(pts)
    tris=[]
    inner=[]
    for k,normal in enumerate(normals):
        corners=np.where((ids==k).any(1))[0]
        if len(corners)<3:
            continue
        mid=np.mean(pts[corners],axis=0)
        u=unit(np.cross(normal,X if abs(normal[0])<.95 else Z))
        v=np.cross(normal,u)
        polar=pts[corners]-mid
        corners=corners[np.argsort(np.arctan2(polar@v,polar@u))]
        start=len(full)
        loop=pts[corners]*(1-bevel)+mid*bevel
        full.extend(loop)
        inner.extend([normal]*len(corners))
        for j,a in enumerate(corners):
            b=corners[(j+1)%len(corners)]
            c=start+j
            d=start+(j+1)%len(corners)
            tris.extend([(a,b,c),(c,b,d)])
            if j>0 and j<len(corners)-1:
                tris.append((start,c,d))
    vertex_normals=unit(np.concatenate([normals[ids].mean(1),V(inner)])/size)
    # Bound the pull on very narrow facets, keeping all the bevels outward.
    for inset in (.084,.042,.021,.01,0.):
        q=V(full)
        q[:len(pts)]*=1-inset*bevel
        if bottom:
            q[np.isclose(V(full)[:,1],-1),1]=-1
        a,b,c=q[tris].transpose(1,0,2)
        smooth=vertex_normals[tris].mean(1)
        faced=np.cross((b-a)*size,(c-a)*size)
        if np.all(np.sum(faced*smooth,axis=1)>0) and np.all(np.sum(faced*a*size,axis=1)>0):
            break
    points=(q*size)@rotation(*angles).T+center
    if bottom:
        points[:,1]=np.maximum(points[:,1],0)
    # Rock variation follows the geometry rather than painting separate texture maps.
    colors=rgb(color)[None,:]*rnd.uniform(.895,1.095,(len(q),1))
    depth=.5+.5*np.sin(q[:,0]*9+3*q[:,1]+2*np.sin(q[:,2]*9))
    colors*=1+depth[:,None]*.055
    if moss:
        pattern=q[:,1] + .27*np.sin(q[:,0]*5+q[:,2]) + .2*np.sin(q[:,2]*8-1) - .26*q[:,2]
        a=np.clip((pattern-.67)*3.1,0,.76)[:,None]
        colors=colors*(1-a)+rgb('818e50')*a
    m.emit(points,tris,colors,gradient=.22)
    # Share vertices along bevels. Preserve planar face normals within the insets.
    ns=m.parts[m.partname][1][-1][1]
    ns[:]=vertex_normals@rotation(*angles).T*[m.s,1,1]


def chest(m):
    m.part('body',(0,51,-3.6))
    boulder(m,SLATE,(0,41.4,-3.6),(12,10.1,11.48),seed=34,corner=1.19)
    boulder(m,SHADOW,(0,50,-3.6),(12.7,5.33,12.82),seed=45,corner=1.19)
    boulder(m,SLATE,(0,54.72,-4.1),(15.7,5.36,14.62),(1,3,1),seed=98,corner=1.26)
    boulder(m,SHADOW,(0,72,-4.3),(24.26,15.95,18.24),(5,0,0),seed=88,corner=1.07)
    boulder(m,GRANITE,(0,84.8,-9.25),(24.83,13.94,13.61),(-10,2,4.5),seed=37,moss=True,corner=1.083)
    boulder(m,'6c7083',(0,69.42,10.48),(23.46,13.41,14.27),(6,0,-6),seed=64,corner=1.015,rough=.096)
    for side,_ in SIDES:
        m.s=side
        boulder(m,SLATE,(21.82,77.21,5.06),(9.8,12.4,14.4),(-4,8,25),seed=563,corner=1.1)
        boulder(m,SLATE,(13.23,50.45,-2.7),(6.21,5.28,10.8),(0,14,19),seed=360,small=True)
        boulder(m,'55596b',(13.89,67.34,-13.9),(9.7,14.53,8.96),(5,7,-16),seed=812,corner=1.12)
    m.s=1


def head(m):
    m.part('head',(0,84,11.3))
    boulder(m,JOINT,(0,85.47,15.51),(9.92,9.66,10.31),(8,0,1),seed=64,corner=1.04)
    boulder(m,'202434',(0,86.08,20.66),(8.82,6.37,5.49),(2,0,0),seed=37,corner=1.16,rough=.032)
    # Massive projecting stone brow above tiny bright slits.
    boulder(m,SOFT,(0,91.71,19.27),(10.68,4.34,8.83),(6,0,1),seed=666,corner=1.13,moss=True)
    boulder(m,SLATE,(0,82.13,21.57),(4.93,2.13,5.71),(-4,0,0),seed=442,corner=1.22)
    for s,_ in SIDES:
        m.s=s
        boulder(m,'bade27',(3.84,86.75,26.16),(1.52,1.54,.93),(0,9,14),seed=338,corner=1.47,rough=.02,small=True)
        m.oval('f0ff78',(3.97,86.94,26.91),(1.23,1.04,.38),(4,12,16),n=7,v=4,exp=.45)
        boulder(m,SHADOW,(8.29,84.52,21.09),(2.15,3.4,3.7),(1,7,-11),seed=112,small=True)
    m.s=1


def arms(m,s):
    v=int(s==1)
    m.part('arm',(27.84,80,-2.91),s)
    boulder(m,SHADOW,(29.71,80.42,-2.46),(12.3,11.47,12.4),(-21,3,12),seed=117+v,corner=1.13)
    boulder(m,'747888',(33.28,82.34,-1.99),(16.96,14.75,16.59),(1,0,-30),
            seed=121+v,corner=1.072,moss=True)
    boulder(m,GRANITE,(39.07,66.24,1.2),(10.2,10.24,10.95),(0,6,13.71),seed=128+v,corner=1.06)
    m.part('fore',(42.5,57.08,3.34),s)
    boulder(m,JOINT,(43.78,56.18,3.66),(9.34,8.39,9.86),seed=913+v,corner=1.13,small=True)
    boulder(m,'676e80',(48.12,47.23,9.1),(12.83,13.23,14.61),(-12,-2,19),seed=357+v,corner=1.08)
    boulder(m,SHADOW,(49.29,36.63,12.18),(9.63,6.14,10.35),(-15,0,-6),seed=996+v,corner=1.12)
    m.part('hand',(49.14,35.4,12.87),s)
    boulder(m,GRANITE,(49.3,29.89,14.26),(11.76,8.1,10.98),(-6,0,-13),seed=218+v,corner=1.22)
    for f in range(3):
        x=44.21+f*6.29
        y=20.71-(f-1)*1.23
        z=20.31-f*2.1
        boulder(m,SLATE,(x,y,z),(3.64,5.61,4.27),(-8,-4,8),seed=225+f,corner=1.32,small=True)
        boulder(m,'555d72',(x-.82,y-4,z+3.6),(3.34,4.27,4.91),(-50,-5,6),
                seed=224+f,corner=1.23,small=True)
    boulder(m,GRANITE,(40.93,29.07,21.4),(4.93,5.86,4.05),(-31,-6,-17),seed=205,small=True)
    boulder(m,SLATE,(39.18,24.56,24.21),(3.83,4.47,4.14),(-11,-3,-8),seed=278,small=True)


def legs(m,s):
    v=int(s==1)
    m.part('thigh',(12.21,43,-3.6),s)
    boulder(m,'575c70',(12.15,43.25,-3.9),(8.05,6.82,9.12),(5,1,9),seed=23+v,corner=1.23)
    boulder(m,GRANITE,(16.03,37.1,-1.76),(9.46,10.06,10.62),(-16,4,24),seed=58+v,corner=1.17)
    m.part('shin',(20.21,29.06,1.84),s)
    boulder(m,SHADOW,(20.5,28.42,1.58),(8.71,8.89,9.73),(4,8,29),seed=71+v,corner=1.13)
    boulder(m,'5b6377',(20.8,20.05,.11),(10.99,9.24,10.37),(9,-3,7),seed=299+v,corner=1.16)
    boulder(m,GRANITE,(20.4,26.78,8.31),(8.24,6.91,6.68),(8,-5,-3),seed=77+v,corner=1.095)
    boulder(m,JOINT,(20.49,12.51,.35),(8.7,5.01,9.7),seed=94+v,small=True)
    m.part('foot',(20.3,10,.25),s)
    boulder(m,'545b6c',(20.49,5.97,3.06),(11.61,5.97,13.7),(0,10,0),seed=98+v,corner=1.24,bottom=True)
    for i in range(3):
        boulder(m,GRANITE,(15.11+7.72*i,3.42,17.07-i*2.03),(4.48,3.42,6.86),(0,11,0),
                seed=452+i,corner=1.27,small=True,bottom=True)


def create():
    m=Model('golem',4.0)
    chest(m)
    head(m)
    for side,_ in SIDES:
        arms(m,side)
        legs(m,side)
    # Match the total height after asymmetric shoulder chamfering.
    high=max(p[:,1].max() for _,pieces in m.parts.values() for p,*_ in pieces)
    m.scale=4.0/high
    return m


if __name__=='__main__':
    create().export()
