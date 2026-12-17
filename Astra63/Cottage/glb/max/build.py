"""The bent oak cottage. Build with Blender 4.5, factory startup, two threads."""
import bpy, math, json, random, struct
from pathlib import Path
from math import pi, sin, cos, sqrt, atan2, exp
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
R = random.Random(27401)
r = R.uniform
X, Y, Z = V((1,0,0)), V((0,1,0)), V((0,0,1))
TAU = pi*2

def mix(a,b,t): return a+(b-a)*t
def clamp(a): return min(1,max(0,a))
def tint(a, k):
    if isinstance(a, (int,float)): a = (a,a,a)
    if isinstance(k, (int,float)): k = (k,k,k)
    return tuple(i*j for i,j in zip(a,k))
def between(a,b,t): return tuple(mix(i,j,t) for i,j in zip(a,b))
def arcpath(ps):
    d = [0]
    for a,b in zip(ps,ps[1:]): d.append(d[-1]+(b-a).length)
    return d

# Face corners have their own UVs so cuts do not split the physical surface.
P, C, F, UV, MAT, W = [], [], [], [], [], []
OAK, LIME, RED, ROCK, IRON, BRASS, GLOW, LEAF, EARTH = range(9)
def point(p, c=1):
    P.append(V(p)); C.append(tint(c,1))
    return len(P)-1

def face(ids,uv,m,w=1):
    F.append(tuple(ids)); UV.extend(uv); MAT.append(m); W.append(w)

def swatch(mat, u=0, v=0, sx=1, sy=1):
    # Local coordinates in the selected painted square, 10 texel safety inset.
    a,b={OAK:(0,1), LIME:(1,1), RED:(0,0), ROCK:(1,0),
         LEAF:(1,1), EARTH:(1,0)}.get(mat,(0,1))
    def uv(i,j):
        return (a*.5+.008+.484*clamp(u+sx*i),b*.5+.008+.484*clamp(v+sy*j))
    return uv

def chart(m,du,dv,rate=0.4):
    u,v = min(.979,du*rate),min(.97,dv*rate)
    return swatch(m,r(0,1-u),r(0,1-v),u/max(.0001,du),v/max(.0001,dv))

def axis_uv(ids,mat,rate=.6):
    # Small end grain and hardware caps.
    a,b,c = (P[i] for i in ids[:3])
    e = (b-a).normalized()
    f = (b-a).cross(c-a).normalized().cross(e)
    st=[((P[i]-a).dot(e),(P[i]-a).dot(f)) for i in ids]
    u,v=zip(*st)
    uv=chart(mat,max(u)-min(u),max(v)-min(v),rate)
    return [uv(i-min(u),j-min(v)) for i,j in st]

def cap(ids,m,w=.9):
    face(ids,axis_uv(ids,m),m,w)

def patch(grid,coords,m,reverse=False,wt=1):
    for i in range(len(grid)-1):
        for j in range(len(grid[0])-1):
            ij=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
            if reverse: ij.reverse()
            face([grid[a][b] for a,b in ij],[coords[a][b] for a,b in ij],m,wt)

def beam(ps,w,h,guide=Y,mat=OAK,c=1.,edge=None,taper=None,scale=.375,
         rough=.006,rings=0,closed=False,capends=True,age=True,flip=False):
    """Sweep hewn cross sections along the actual grain. w follows guide."""
    ps=list(map(V,ps))
    d=arcpath(ps)
    total=d[-1]
    if edge is None: edge=min(.032,.16*min(w,h))
    e=min(edge,total*.155,w*.32,h*.32)
    if e>0 and not closed:
        c1=min(e*.77,d[1]*.48)
        c2=min(e*.77,d[-1]-d[-2])*.84
        ps=[ps[0],ps[0].lerp(ps[1],c1/d[1])]+ps[1:-1]+[
            ps[-1].lerp(ps[-2],c2/(d[-1]-d[-2])),ps[-1]]
        d=arcpath(ps)
    n=len(ps)
    loops=[]
    variation=r(0,TAU)
    # The entire perimeter fits in a grain strip, with one seam hidden below.
    for i,(p,u) in enumerate(zip(ps,d)):
        t=u/total
        if closed and i==n-1:
            loops.append(loops[0])
            break
        j=i-1 if i else (-2 if closed else 0)
        k=min(i+1,n-1)
        b=(p-ps[j]).normalized()+(ps[k]-p).normalized()
        b.normalize()
        g=V(guide)
        a=(g-b*g.dot(b)).normalized()
        z=b.cross(a).normalized()
        tw,th=taper(t) if taper else (1,1)
        cut=e*.74 if i in (0,n-1) and not closed else 0
        rw=w*.5*tw-cut
        rh=h*.5*th-cut
        ee=min(e-cut*.57, rw*.69, rh*.69)
        if rings:
            pts=[(rw*cos(TAU*l/rings),rh*sin(TAU*l/rings)) for l in range(rings)]
        else:
            pts=[(-rw+ee,-rh),(rw-ee,-rh),(rw,-rh+ee),(rw,rh-ee),
                 (rw-ee,rh),(-rw+ee,rh),(-rw,rh-ee),(-rw,-rh+ee)]
        ids=[]
        for l,(aa,zz) in enumerate(pts):
            off=rough*.6
            if off and i not in (0,n-1):
                aa+=off*(sin(t*6+variation+l*.3)+r(-.78,.78))
                zz+=off*(cos(t*7+variation+l*.5)+r(-.88,.88))
            col=c(t,l) if callable(c) else c
            if age:
                col=tint(col,.98+.038*sin(t*7+variation+l*1.1)+r(-.034,.041))
                if cut: col=tint(col,(1.04,1.105,1.17))
            ids.append(point(p+a*aa+z*zz,col))
        loops.append(ids)
    a=loops[len(loops)//2]
    vs=arcpath([P[j] for j in a+[a[0]]])
    grain=chart(mat,total,vs[-1],scale)
    def uv(u,v): return grain(total-u if flip else u,v)
    for i in range(n-1):
        A,B=loops[i],loops[i+1]
        bevel=(i==0 or i==n-2) and not closed and e>0
        for j in range(len(A)):
            k=(j+1)%len(A)
            ids=[A[j],A[k],B[k],B[j]]
            face(ids,[uv(d[i],vs[j]),uv(d[i],vs[j+1]),uv(d[i+1],vs[j+1]),
                uv(d[i+1],vs[j])],mat, .18 if bevel or (not rings and j%2) else 1)
    if capends and not closed:
        cap(loops[0][::-1],mat)
        cap(loops[-1],mat)
    return loops

def stick(start,end,w,h,c=.99,guide=Y,segments=4,bow=(0,0,0),**kw):
    a,b=V(start),V(end)
    ps=[a.lerp(b,i/segments)+V(bow)*sin(pi*i/segments) for i in range(segments+1)]
    return beam(ps,w,h,guide=guide,c=c,**kw)

def metal(a,b,d,mat=IRON,c=1,segs=12,guide=Y,edge=None):
    return beam([a,b],d,d,guide,mat,c,edge,rough=0,rings=segs,age=False)

def extrusion(points,y0,y1,mat,c,ed=.01):
    """Front-facing relief cutouts. Outline in the x,z plane, CCW."""
    rings=[]
    center=sum((V(p) for p in points),V((0,0)))/len(points)
    for i,y in enumerate((y0,y0+ed,y1-ed,y1)):
        line=[]
        for p in points:
            q=V(p)
            if i in (0,3):
                q+=(center-q).normalized()*ed
            line.append(point((q.x,y,q.y),tint(c,1.05 if i==0 else 1)))
        rings.append(line)
    cap(rings[0],mat); cap(rings[-1][::-1],mat)
    for a,b in zip(rings,rings[1:]):
        for j in range(len(a)):
            k=(j+1)%len(a)
            cap([a[j],b[j],b[k],a[k]],mat,.3 if a in (rings[0],rings[2]) else .9)


# Quarry blocks. Plane cuts are made independently, including three-axis cuts
# at the corners. Each of the resulting stones has a distinct silhouette.
AX=(X,Y,Z)

# Split fibres, chipped arrises, and streaks of lighter chalk along exposed
# edges. Use the chalk swatch as dry, differently pigmented brushwork.
brush = random.Random(317)
def fleck(rows,normal,col):
    grid=[];st=[]
    uv=swatch(LIME,.346,.29,.217,.245)
    n=V(normal).normalized()
    for i,(p,q) in enumerate(rows):
        grid.append([point(p+n*.00275,col), point(q+n*.00275,tint(col,.984))])
        st.append([uv(i/len(rows),0),uv(i/len(rows),.125)])
    rev=(P[grid[1][0]]-P[grid[0][0]]).cross(P[grid[0][1]]-P[grid[0][0]]).dot(n)<0
    patch(grid,st,LIME,rev)

def wear(loops,j,k,n,mode='long'):
    def sample(idx,t):
        low=min(len(loops)-2,int(idx))
        a,b=loops[low:low+2]
        return P[a[j]].lerp(P[a[k]],t).lerp(P[b[j]].lerp(P[b[k]],t),idx-low)
    def scratch(a,b,d0,d1,width,col,curve=0):
        path=[]
        for t in (0,.22,.41,.72,1):
            z=mix(a,b,t)
            l=mix(d0,d1,t)+curve*sin(t*pi)
            q=width*(.033+sin(t*pi)*brush.uniform(.63,1.22))
            path.append((sample(z,l-q),sample(z,l+q)))
        fleck(path,n,col)
    shine=(1.02,.881,.632)
    gold=(.892,.677,.453)
    crack=(.443,.297,.184)
    lo=1.025
    hi=len(loops)-2.055
    size=hi-lo
    for q in range(max(2,int(size*.37))):
        a=lo+size*brush.uniform(.02,.766)
        b=min(hi,a+brush.uniform(.12,.28)*size)
        base=brush.uniform(.016,.045)
        scratch(a,b,base,base+.009,brush.uniform(.016,.032),shine,.011)
    for q in range(int(size*.255)+1):
        a=lo+size*brush.uniform(.036,.731)
        b=min(hi,a+size*brush.uniform(.081,.237))
        base=brush.uniform(.138,.914)
        scratch(a,b,base,base+.031,.021,brush.choice([gold,gold,shine,crack]),.021)
    if mode=='post':
        scratch(lo,lo+.255*size,.422,.518,.031,crack,.016)
        scratch(lo+.051*size,lo+.249*size,.464,.534,.013,shine,.016)
        scratch(lo+.173*size,lo+.207*size,.506,.615,.025,gold,.003)
    elif mode=='long':
        a=lo+size*brush.uniform(.309,.631)
        scratch(a,a+size*.119,.977,.797,.054,crack,-.047)
        scratch(a,a+size*.122,.983,.802,.026,gold,-.028)

def chip(a,b,c,n,tone,w=.014):
    p=a.lerp(b,brush.uniform(.044,.3))
    q=a.lerp(b,brush.uniform(.589,.965))
    axis=V(n).normalized().cross(q-p)
    if axis.length<.005: return
    axis.normalize()
    if axis.dot(c-p)<0: axis=-axis
    rows=[]
    for t,s in ((0,.036),(.37,.73),(.501,1.24),(.663,.531),(1,.02)):
        u=p.lerp(q,t)
        rows.append((u,u+axis*w*s))
    fleck(rows,n,tone)

def block(pos,size,bevel=.065,c=1,mat=ROCK,dist=.024,rot=0,rate=.77):
    h=V(size)*.5
    b=min(bevel,min(h)*.76)
    panels=[]
    for i,n in enumerate(AX):
        a,t=AX[(i+1)%3],AX[(i+2)%3]
        for s in (-1,1):
            panels.append([(n*s+a*u+t*v*s)*h for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))])
    def clip(n,k):
        nonlocal panels
        inside=[]; boundary={}
        for poly in panels:
            new=[]
            for a,d in zip(poly,poly[1:]+poly[:1]):
                pa,pd=a.dot(n)-k,d.dot(n)-k
                if pa<=0: new.append(a)
                if (pa<0 and pd>0) or (pa>0 and pd<0):
                    v=a.lerp(d,pa/(pa-pd))
                    new.append(v)
                    boundary[tuple(round(x,5) for x in v)]=v
            if len(new)>=3: inside.append(new)
        if len(boundary)>=3:
            center=sum(boundary.values(),V((0,0,0)))/len(boundary)
            e=n.orthogonal().normalized()
            f=n.normalized().cross(e)
            inside.append(sorted(boundary.values(),key=lambda v:atan2((v-center).dot(f),(v-center).dot(e))))
        panels=inside
    def polish(n,amount):
        clip(n,sum(abs(x)*d for x,d in zip(n,h))-amount)
    for i in range(3):
        for s in (-1,1):
            for t in (-1,1):
                polish(AX[i]*s+AX[(i+1)%3]*t*r(.592,1.46)+AX[(i+2)%3]*r(-.18,.18),
                       b*r(.68,1.27))
    for s in (-1,1):
        for t in (-1,1):
            for u in (-1,1):
                polish(V((s*r(.68,1.35),t*r(.68,1.35),u*r(.75,1.25))),b*r(1.33,2.24))
    lookup={}
    tiltX,tiltY,lean=r(-dist,dist),r(-dist,dist),r(-dist,dist)
    base=V(pos)
    def key(v): return tuple(round(x,5) for x in v)
    for panel in panels:
        for p in panel:
            if key(p) in lookup: continue
            x,y,z=p
            v=V((x+lean*z/h.z,y+tiltX*x/h.x,z+tiltX*x/h.x+tiltY*y/h.y))
            v=V((v.x*cos(rot)-v.y*sin(rot),v.x*sin(rot)+v.y*cos(rot),v.z))
            a=clamp(.58+.64*z/h.z+r(-.17,.16))
            tone=between((.76,.70,.65),(1.06,1.06,1.04),a)
            if z>h.z-.002 and r(0,1)<.5: tone=tint(tone,(1.13,1.09,1.02))
            lookup[key(p)]=point(base+v,tint(c,tone))
    uv=chart(mat,h.length*2,h.length*2,rate)
    for panel in panels:
        ids=[]
        for q in panel:
            j=lookup[key(q)]
            if all((P[j]-P[k]).length_squared>1e-10 for k in ids): ids.append(j)
        if len(ids)<3: continue
        a,b1,c1=[P[i] for i in ids[:3]]
        n=(b1-a).cross(c1-a).normalized()
        if abs(n.z)>.61: e,f=X,Y
        elif abs(n.y)>abs(n.x): e,f=X,Z
        else: e,f=Y,Z
        verts=[P[i]-base for i in ids]
        face(ids,[uv(q.dot(e)+h.length,q.dot(f)+h.length) for q in verts],
             mat,-.62)
        if mat==ROCK and h.x>.145 and n.z>.45 and brush.random()<.43:
            aa,bb=max(zip(ids,ids[1:]+ids[:1]),key=lambda pair:(P[pair[0]]-P[pair[1]]).length)
            if (P[aa]-P[bb]).length>.091:
                chip(P[aa],P[bb],sum((P[j] for j in ids),V((0,0,0)))/len(ids),n,(.861,.775,.662),.012)

def quarry():
    return R.choice([(1.,1.,1.),(1,.94,.94),(.95,.95,1.),(.955,.92,.87),(1.,.985,.96)])

WX, WY = 1.78, 1.61
DOOR = -.559

def foundations():
    # Dressed stone plinth dark in the joints. The corners bond the two walls.
    stick((-1.76,0,.318),(1.76,0,.318),3.2,.655,c=(.48,.455,.405),segments=1,
          mat=ROCK,edge=.035,rough=0,age=False)
    for row in range(2):
        z=.135+row*.362
        h=.414 if not row else .385
        for side in (-1,1):
            for end in (-1,1):
                block((side*1.762,end*1.60,z),(.602+.055*row,.562+.045*row,h+.025),
                      .132,quarry(),rot=r(-.041,.041))
            # Fieldstones laid with staggered joints.
            ys=[-1.342,-.782,-.132,.555,1.337] if row else [-1.334,-.967,-.378,.25,.891,1.36]
            for y1,y2 in zip(ys,ys[1:]):
                block((side*r(1.75,1.795),(y1+y2)*.5,z+r(-.016,.016)),
                      (r(.433,.512),y2-y1+.031,h+r(-.015,.024)),r(.089,.128),
                      quarry(),rot=r(-.055,.055))
        for end in (-1,1):
            xs=[-1.475,-.90,-.182,.36,1.034,1.51] if row else [-1.492,-1.116,-.523,.16,.81,1.49]
            if end<0: xs=[.205,.722 if row else .882,1.493]
            for x1,x2 in zip(xs,xs[1:]):
                block(((x1+x2)*.5,end*r(1.585,1.628),z+r(-.01,.01)),
                    (x2-x1+.036,r(.432,.491),h+r(-.01,.017)),r(.089,.126),
                    quarry(),rot=r(-.05,.05))
    block((DOOR,-1.956,.123),(1.392,.771,.301),.084,(1.15,1.09,1.03),
          dist=.009,rot=.011,rate=.556)

def stack():
    # Open, deep flue and four hand-cut coping stones.
    x,y=1.342,1.319
    stick((x,y,2.69),(x,y,4.601),.554,.53,mat=ROCK,c=.53,rough=.003,edge=.03)
    levels=[2.68,3.081,3.594,3.981,4.373,4.711]
    for i,(l,h) in enumerate(zip(levels,levels[1:])):
        z=(l+h)*.5
        dx=(4.5-z)*.047
        if i%2==0:
            widths=[-.35,.041 if i==4 else -.056,.35]
            for a,b in zip(widths,widths[1:]):
                block((x+dx+(a+b)/2,y,z),(b-a+.014,.677,h-l+.023),.085,quarry(),
                      dist=.012,rot=r(-.047,.047))
        else:
            for j in (-1,1):
                block((x+dx,y+.167*j,z),(.7,.367,h-l+.031),.087,quarry(),
                      dist=.012,rot=r(-.033,.033))
    for s in (-1,1):
        block((x,y+.31*s,4.829),(.845,.259,.284),.067,quarry(),dist=.009)
        block((x+.307*s,y,4.832),(.282,.397,.283),.062,quarry(),dist=.007)
    block((x,y,4.657),(.533,.501,.123),.034,.15,dist=.003)



# Carpenter's setting-out curves. The front is taller. The roof gently saddles
# before lifting up again at the far verge. The eaves have a separate bow.
def ridge(y):
    s=(y+2.03)/4.06
    return -.108+.267*s-.032*sin(s*pi), 4.817-.803*s-.128*sin(s*pi)

def eave(y,side):
    t=(y+2.03)/4.06
    return 2.758+.077*side-.167*t-.069*sin(pi*t)

def roof(t,y,side,offset=0):
    x,h=ridge(y)
    e=eave(y,side)
    span=2.227-side*x
    b=1-t
    # Quarter-circle-like fall easing into the last row of tile.
    u=.633*t*b*b+2.28*t*t*b+t**3
    v=b**3+1.807*t*b*b
    dx=span*(.633*b*b+(4.56-1.266)*t*b+.72*t*t)
    dz=(h-e)*(-1.193*b*b-3.614*t*b)
    norm=sqrt(dx*dx+dz*dz)
    return V((x+side*(u*span-offset*dz/norm),y,e+(h-e)*v+offset*dx/norm))

def side_height(y,side):
    return eave(y,side)+.121

def walls():
    # Plaster relief is understated. The texture runs continuously across
    # each elevation, with the edges and patches of loss composed separately.
    for side in (-1,1):
        grid=[]; coords=[]
        for i in range(33):
            s=i/32
            y=mix(-WY,WY,s)
            line=[]; st=[]
            for j in range(19):
                t=j/18
                x=WX+.014*sin(s*5.5+t*3.1)*sin(pi*s)+r(-.003,.003)
                z=mix(.41,side_height(y,side),t)
                line.append(point((side*x,y,z),between((.73,.638,.51),(1,1,.993),clamp((z-.45)*2.2))))
                uv=swatch(LIME)
                st.append(uv(.99-.958*s if side>0 else .014+.967*s,
                             .907-.855*t if side>0 else .125+.842*t))
            grid.append(line);coords.append(st)
        patch(grid,coords,LIME,side<0)
    for end in (-1,1):
        y=WY*end
        grid=[]; coords=[]
        for i in range(39):
            s=i/38
            x=mix(-WX,WX,s)
            side=1 if x>ridge(y)[0] else -1
            a,b=0,1
            for unused in range(15):
                mid=(a+b)*.5
                if (roof(mid,y,side).x-x)*side>0: b=mid
                else: a=mid
            zh=roof(mid,y,side).z+.07
            line=[]; st=[]
            for j in range(31):
                t=j/30
                z=mix(.333,zh,t)
                off=(.011*sin(s*6+t*2.9)+r(-.003,.003))*sin(pi*s)
                v=between((.77,.66,.55),(1,1,1),clamp((z-.5)*2.4))
                line.append(point((x,y+off,z),v))
                uv=swatch(LIME)
                st.append(uv(.02+.96*s, .02+.961*t*(zh-.333)/(ridge(y)[1]-.24))
                          if end<0 else uv(.994-.98*s,.97-.943*t*(zh-.333)/(ridge(y)[1]-.24)))
            grid.append(line);coords.append(st)
        patch(grid,coords,LIME,end>0)

def timbers():
    for side in (-1,1):
        x=side*1.787
        for end in (-1,1):
            y=1.597*end
            top=side_height(y,side)
            # Chamfered oak post, wider near its projecting, shouldered head.
            post=stick((x,y,.67),(x-.013*side,y,top),.33,.336,(.944,.93,.922),segments=10,
                bow=(-side*.021,r(-.017,.017),0),edge=.043,rough=.012,
                taper=lambda t:(1.06-.147*sin(pi*t),1.08-.149*sin(pi*t)))
            wear(post,6,7,-Y,'post') if end<0 else wear(post,2,3,Y,'post')
            wear(post,4,5,-X,'post') if side<0 else wear(post,0,1,X,'post')
            stick((x+side*.007,y+end*.06,top-.649),(x+side*.025,y+end*.117,top-.05),
                .428,.385,(.895,.898,.88),segments=5,edge=.062,rough=.011,
                taper=lambda t:(.824+.29*sin(t*pi*.63),.909+.164*t))
            stick((x-side*.033,y,top-.585),(x-side*.405,y,top+.038),
                .171,.142,.828,segments=5,bow=(.038*side,0,0),edge=.021)
        # Under-eave purlins, one continuous strip of grain front to back.
        beam([(side*1.845,y,side_height(y,side)-.124)
              for y in [mix(-1.927,1.927,i/15) for i in range(16)]],
             .264,.23,X,c=.831,edge=.035,rough=.012)
        beam([(side*2.112,y,eave(y,side)+.016)
              for y in [mix(-1.957,1.957,i/17) for i in range(18)]],
             .255,.184,X,c=.894,edge=.03,rough=.009)
    for end in (-1,1):
        y=1.627*end
        x,h=ridge(y)
        z0=2.92 if end<0 else 2.545
        header=stick((-1.801,y,z0-.039),(1.8,y,z0+.119),.251,.347,c=.977,
              bow=(0,end*.033,.034),segments=14,rough=.012,edge=.043,
              taper=lambda s:(1,.912+.098*sin(pi*s)))
        wear(header,6 if end<0 else 3,7 if end<0 else 2,Y*end)
        stick((x+.027,y,z0),(x,y,h-.027),.219,.379,c=(.963,.948,.907),bow=(-.014,0,0),
              segments=8,edge=.037,rough=.009,taper=lambda s:(1,1-.08*sin(s*pi)))
        if end>0:
            for side in (-1,1):
                stick((x+.23*side,y,z0+.102),(x+side*.844,y,z0+.572),.145,.118,
                    c=.864,bow=(side*.01,.008,.045),segments=5,edge=.023)
        for side in (-1,1):
            y=1.98*end
            ps=[roof(.99*t/20,y,side) for t in range(21)]
            tip=roof(1,y,side)
            ps.extend([tip+V((side*.238*sin(a),0,.238*(1-cos(a))))
                       for a in [1.643*i/8 for i in range(1,9)]])
            def dims(t):
                q=clamp((t-.899)/.101)
                return 1.015-.44*q*q, 1.045-.079*sin(t*5)-.843*q**1.74
            verge=beam(ps,.316,.385,Y,c=(.95,.989,1.),edge=.041,rough=.009,taper=dims,scale=.546,flip=side<0)
            j,k=(6,7) if end<0 else (3,2)
            if side<0: j,k=k,j
            wear(verge[:-6],j,k,Y*end)
        y=1.98*end
        x,h=ridge(y)
        closure=[(x+.263*cos(a),y+end*.067,h+.021+.243*sin(a))
                  for a in [pi*i/16 for i in range(17)]]
        beam(closure,.119,.093,Y,c=.795,edge=.014,rough=.002,scale=.57)
        stick((x,y+end*.005,h-.383),(x,y+end*.004,h+.224),.327,.272,
              (.98,.956,.909),segments=5,edge=.039,rough=.008,
              taper=lambda s:(1,1.027-.123*sin(pi*s)))


def shingle(side,row,low,high,y0,y1):
    # Each tile sits over the head of the tile below it. The shoulder, round
    # arrises and slightly forked leading edge each catch a different light.
    high+=r(-.009,.009)
    skew=r(-.017,.017)
    bend=r(-.013,.012)
    crown=r(.008,.028)
    depth=r(.089,.108)
    color=R.choice([(.966,.886,.906),(1.06,1.04,1.02),(.96,.985,.98),
                    (.99,.941,1.01),(.958,.934,.926),(1.025,1.078,1.05)])
    if row==0: color=tint(color,1.014)
    width=y1-y0
    length=(roof(high,y0,side)-roof(low,y0,side)).length
    uv=chart(RED,width,length+.15,.70)
    notch=r(.012,.048) if r(0,1)<.8 else .003
    offset=r(.395,.611)
    groove=r(.001,.006)
    cut=r(.018,.038)
    section=[
      (0,.26),(.031,0),(.969,0),(1,.23),(1,.78),(.97,1),
      (offset+.036,1),(offset,.929),(offset-.035,1),(.032,1),(0,.78)]
    ts=[0,.026,.332,.655,.953,.982,1]
    rings=[]; st=[]
    for i,t in enumerate(ts):
        ends=i in (0,len(ts)-1)
        ids=[]; uvs=[]
        for v,f in section:
            lip=max(0,1-(1-t)*8)
            q=v-.5
            f-=groove if v==offset else 0
            j=(v-.5)*2
            inset=((cut if ends else 0)+.018*lip*lip)*j
            y=y0+.5*width+(width*(.975+.025*t)*q)-inset+bend*sin(pi*t)
            a=mix(low,high,t)+(skew*q-notch/length*(high-low)*int(v==offset))*lip
            a-=.0036*abs(j)**5*lip
            bottom=.068+(.129 if row<3 else .074)*t+.009*sin(pi*t)
            z=bottom+depth*f+crown*(1-j*j)+(.014*(1-2*f) if ends else 0)
            if v==offset: z-=.011*lip
            p=roof(a,y,side,z)
            tone=mix(.76,1.,f)*(.849+.151*clamp(t*2.9))
            if i==5 or v in (.032,.97):
                col=tint(color,(1.12,1.21,1.29))
            elif i==6: col=tint(color,(.98,.96,1.04))
            elif v==offset: col=tint(color,.9)
            else: col=color
            ids.append(point(p,tint(col,tone)))
            uvs.append(uv(v*width,t*length+.105*(1-f)))
        rings.append(ids); st.append(uvs)
    for i in range(len(rings)-1):
        for j in range(len(section)):
            k=(j+1)%len(section)
            ij=[(i,j),(i,k),(i+1,k),(i+1,j)]
            if side<0: ij.reverse()
            ids=[rings[a][b] for a,b in ij]
            # sides wrap into the painted clay instead of an edge-on UV line
            if j in (3,10):
                tex=[uv((.018+.087*section[b][1]) if j==10 else width-.087*section[b][1],
                        ts[a]*length) for a,b in ij]
            else: tex=[st[a][b] for a,b in ij]
            face(ids,tex,RED,.21 if j in (0,2,4,9) or i in (0,5) else 1)
    for a,b in ((5,6),(8,9)):
        left=P[rings[5][a]]; right=P[rings[5][b]]
        inside=P[rings[4][a]]
        normal=(inside-left).cross(right-left).normalized()*side
        chip(left,right,inside,normal,(1.,.721,.478),brush.uniform(.012,.023))
    for idx,sign in ((0,-1),(-1,1)):
        # Keep the triangles local to the little notch in the lip. The rim
        # curves with the roof and is therefore not a planar ngon.
        uvs=[uv(v*width,length+.04+depth*f) for v,f in section]
        for ids in [(0,1,9,10),(2,3,4,5),(1,2,7),(1,7,8),(1,8,9),(2,5,6),(2,6,7)]:
            ix=ids[::sign*side]
            face([rings[idx][i] for i in ix],[uvs[i] for i in ix],RED,.59)

def round_cap(ya,yb,ro,ri,tone,raised):
    # Curved barrel covers with a short rolled rim on each overlap.
    n=14
    profile=[]
    for s,k in ((1,ro),(-1,ri)):
        arc=[mix(-.078,pi+.078,i/n) for i in range(n+1)]
        if s<0: arc.reverse()
        for a in arc: profile.append((k*cos(a),k*sin(a)))
    bevel=.019
    ys=(([ya,ya+bevel,(ya+yb)*.5,yb-bevel,yb]) if raised else
        ([ya,ya+bevel]+[mix(ya,yb,i/6) for i in range(1,6)]+[yb-bevel,yb]))
    rings=[]; st=[]
    uv=chart(RED,yb-ya,ro*(pi+.2)+.02,.72)
    for i,y in enumerate(ys):
        x,h=ridge(y)
        loops=[]; us=[]
        edge=i in (0,len(ys)-1)
        for j,(dx,dz) in enumerate(profile):
            radius=ro if j<=n else ri
            bend=sin(pi*(y-ya)/(yb-ya))
            t=(radius+(-1 if j<=n else 1)*(bevel*.71 if edge else 0)
                 +.004*bend+.0025*cos(j*3+y*7))/radius
            p=V((x+dx*t,y,h+dz*t+.031))
            wear=(1.115,1.17,1.18) if not edge and i in (1,len(ys)-2) else 1.
            if j>n: wear=.72
            if j==0 or j==n: wear=.961
            loops.append(point(p,tint(tone,wear)))
            us.append(uv(y-ya,(min(j,2*n+1-j)/n)*ro*(pi+.15)))
        rings.append(loops);st.append(us)
    for i in range(len(ys)-1):
        for j in range(len(profile)):
            k=(j+1)%len(profile)
            ij=[(i,j),(i+1,j),(i+1,k),(i,k)]
            ids=[rings[a][b] for a,b in ij]
            uvf=[st[a][b] for a,b in ij] if j not in (n,2*n+1) else axis_uv(ids,RED)
            face(ids,uvf,RED,.22 if i==0 or i==len(ys)-2 else 1)
    for sign,ids in ((1,rings[0]),(-1,rings[-1])):
        uvb=chart(RED,2*ro,ro+.08,.74)
        for j in range(n):
            ix=[j,j+1,2*n-j,2*n+1-j][::sign]
            face([ids[l] for l in ix],[uvb(profile[l][0]+ro,profile[l][1]+.065)
                 for l in ix],RED,1.)

def cover():
    for side in (-1,1):
        # Lapped boards underneath the tile, visible below both eaves.
        for k in range(10):
            t0=k/10
            t1=(k+1)/10
            ps=[roof((t0+t1)/2,mix(-2.,2.,i/16),side,.016) for i in range(17)]
            g=roof(t1,0,side)-roof(t0,0,side)
            length=max((roof(t1,-2.,side)-roof(t0,-2.,side)).length,g.length)
            beam(ps,length+.033,.106,g.normalized(),c=.658,edge=.011,rough=.002,scale=.34)
        bands=[0,.268,.504,.746,.986]
        for row in range(4):
            low=bands[row]-.022 if row else -.014
            high=bands[row+1]
            cols=6 if row%2==0 else 7
            ys=[-2.081]+[mix(-2.07,2.07,j/cols)+r(-.054,.054)
                        for j in range(1,cols)]+[2.078]
            for a,b in zip(ys,ys[1:]):
                shingle(side,row,low,high,a+.003,b-.003)
    ys=[-2.072,-1.306,-.483,.333,1.134,2.059]
    for a,b in zip(ys,ys[1:]):
        round_cap(a,b,.336,.222,(.942,.898,.867),False)
    for i,y in enumerate(ys):
        w=.128 if i in (0,len(ys)-1) else .092
        round_cap(y-w,y+w,.386,.264,(1.013,1.015,1.),True)


def door():
    x=DOOR
    spring=1.917
    y=-1.677
    rad=.626
    # The dark reveal continues behind the narrow gaps of the eight boards.
    shape=[(x-rad,.205),(x+rad,.205)]+[(x+rad*cos(pi*i/24),spring+rad*sin(pi*i/24))
                                       for i in range(25)]
    extrusion(shape,-1.651,-1.585,OAK,(.404,.346,.31),.007)
    q=[-rad,-.48,-.327,-.159,-.006,.15,.314,.464,rad]
    for i,(a,b) in enumerate(zip(q,q[1:])):
        col=tint((.904,.819,.829),r(.893,1.067))
        cx=x+.5*(a+b)
        width=b-a-.004
        top=spring+rad
        dy=y+r(-.007,.007)
        loops=stick((cx,dy,r(.236,.264)),(cx,dy,top),.117,width,c=col,edge=.014,
                    segments=12,bow=(r(-.005,.005),-.003,0),rough=.0024,scale=.583)
        for ids in loops:
            for j in ids:
                p=P[j]
                if p.z>spring:
                    p.z=mix(spring,spring+sqrt(max(.0031,rad**2-(p.x-x)**2)),
                            (p.z-spring)/rad)
    y=-1.74
    for s in (-1,1):
        j=x+s*.719
        frame=stick((j+.017*s,y,.026),(j,y,spring),.249,.237,c=(.946,.924,.925),segments=10,
              bow=(-s*.012,r(-.013,.013),0),edge=.024,rough=.007,scale=.498,
              taper=lambda t:(1.05-.1*sin(pi*t),1.039-.092*sin(pi*t)))
        wear(frame,6,7,-Y,'post')
        stick((j-.14,y-.017,spring-.011),(j+.14,y-.017,spring-.011),.282,.201,
              c=(1.022,1.019,1.037),segments=3,edge=.03,rough=.005,scale=.501)
    for half in range(2):
        ps=[(x+.721*cos(a),y,spring+.721*sin(a))
            for a in [pi*(half+t/16)/2 for t in range(17)]]
        arch=beam(ps,.246,.225,Y,c=(.951,.971,.96),rough=.004,edge=.028,scale=.475)
        wear(arch,7,6,-Y)
    stick((x,y-.024,spring+.572),(x,y-.024,spring+.861),.316,.303,c=(1,1,1),
          edge=.035,rough=.004,segments=4,taper=lambda t:(.903+.126*t,.79+.376*t),scale=.568)
    # Two forged strap hinges, with a diamond spear end and peened bosses.
    dark=(.331,.294,.321)
    for z in (.759,1.775):
        a=x-.562
        b=a+.543
        outline=[(a,z-.063),(b-.044,z-.063),(b,z-.093),(b+.098,z),
                 (b,z+.093),(b-.044,z+.063),(a,z+.063)]
        extrusion(outline,-1.806,-1.714,IRON,dark,.011)
        metal((a,-1.821,z-.137),(a,-1.821,z+.137),.109,IRON,(.32,.278,.259))
        for t in (-1,1):
            metal((a,-1.821,z+t*.077),(a,-1.821,z+t*.143),.134,IRON,(.411,.364,.338))
        for j in (.135,.325,.531):
            metal((a+j,-1.805,z),(a+j,-1.841,z),.062,IRON,(.526,.485,.442),
                  guide=X,segs=10,edge=.01)
    a=x+.398
    z=1.309
    metal((a,-1.721,z),(a,-1.787,z),.237,BRASS,(.737,.466,.185),16,X,.018)
    metal((a,-1.766,z),(a,-1.81,z),.184,BRASS,(.862,.568,.226),16,X,.013)
    metal((a,-1.778,z),(a,-1.893,z),.095,BRASS,(1,.702,.258),12,X,.015)
    metal((a,-1.882,z-.051),(a,-1.882,z+.072),.115,BRASS,(1,.744,.347),12,Y,.024)
    hoop=[(a+.131*cos(t),-1.898+.016*sin(t),z-.127+.133*sin(t))
          for t in [TAU*i/32 for i in range(33)]]
    def patina(t,j):
        sun=clamp(.54+.49*sin(t*TAU)+.239*cos(j*TAU/10))
        glint=clamp((cos((t-.313)*TAU)-.89)*10)*clamp(cos(j*TAU/10+pi))
        return between(between((.84,.491,.145),(1.,.776,.322),sun),(1.,1.,.795),glint)
    beam(hoop,.052,.052,Y,BRASS,patina,edge=0,rings=10,
         age=False,rough=0,closed=True)

def window():
    x=.991
    z=1.873
    y=-1.692
    # Deep amber ovolo, four panes inset into a rebated opening.
    stick((x-.399,-1.627,z),(x+.399,-1.627,z),.121,.803,
          (.672,.431,.266),segments=2,edge=.023,rough=.003)
    for s in (-1,1):
        stick((x+.392*s,y,1.473),(x+.39*s,y,2.286),.188,.164,
              (.931,.887,.877),edge=.02,rough=.004,scale=.557)
        stick((x+.304*s,-1.71,z-.311),(x+.304*s,-1.71,z+.318),.071,.031,
              (.831,.664,.498),edge=.005,rough=.0017,scale=.613)
    stick((x-.476,y-.022,2.314),(x+.48,y-.022,2.314),.239,.189,
          c=.965,segments=6,bow=(0,0,.007),edge=.028,rough=.004)
    stick((x-.537,y-.107,1.418),(x+.543,y-.107,1.418),.406,.221,
          c=.991,segments=6,bow=(0,0,-.008),edge=.038,rough=.006,
          taper=lambda t:(.951+.073*sin(pi*t),1-.051*sin(pi*t)))
    for s in (-1,1):
        stick((x-.328,-1.695,z+s*.311),(x+.331,-1.695,z+s*.311),.118,.062,
            (.928,.762,.614),edge=.01,rough=.003,scale=.55)
    stick((x-.316,-1.706,z),(x+.316,-1.706,z),.125,.064,
          (.916,.764,.616),segments=6,edge=.011,rough=.0025,scale=.58)
    stick((x,-1.703,z-.306),(x,-1.703,z+.307),.124,.069,
          (.886,.741,.616),segments=6,edge=.011,rough=.0018,scale=.58)
    for s in (-1,1):
        for a in (-1,1):
            grid=[];st=[]
            uv=chart(LIME,.256,.258,.836)
            for i in range(6):
                line=[]; row=[]
                for j in range(6):
                    u,v=i/5-.5,j/5-.5
                    col=between((1,.852,.398),(.878,.514,.196),clamp((u*u+v*v)*2.35))
                    line.append(point((x+s*.162+u*.283,-1.706+.012*(u*u+v*v),z+a*.16+v*.28),col))
                    row.append(uv(.256*i/5,.258*j/5))
                grid.append(line);st.append(row)
            patch(grid,st,GLOW)


def terrain(x,y):
    return -.012+.018*sin(x*4.5+y*2)*sin(y*5-x)+.007*cos(y*19+x*3)*sin(11*x-y)

def perimeter(t):
    a=cos(t); b=sin(t)
    power=3.105 if b>0 else 2.426
    ring=(abs(a/2.763)**power+abs(b/(3.053 if b>0 else 3.647))**power)**(-1/power)
    return ring*(1+.013*sin(7*t+.04)+.014*cos(11*t-.7)+.012*sin(18*t+.83)
                 +.011*cos(29*t+.11)+.009*cos(49*t-.43))

def turf():
    n=168
    grid=[];st=[]
    uv=swatch(LIME)
    for k in range(22):
        ids=[];cs=[]
        for j in range(n):
            t=(j+r(-.244,.244))*TAU/n
            u=1 if k==21 else .462+.0255*(k+r(-.33,.33))
            d=perimeter(t)*u
            x,y=cos(t)*d,sin(t)*d-.074
            z=terrain(x,y)-.038*clamp((u-.885)*8.7)+r(-.008,.008)
            stones=max(abs(x)-2,abs(y)-1.851)
            patchiness=sin(12*x+sin(8*y))*.21+sin(9*y+x*3)*.179+r(-.278,.302)
            moss=clamp(1.06-stones*1.07+patchiness)
            path=clamp((.797-abs(x-DOOR+.08*sin(8*y)))*2.79)*clamp((-y-1.414)*4.)
            moss=moss*(1-.983*path)
            base=between((.77,.642,.478),(.511,.578,.211),moss)
            base=tint(base,r(.791,1.163)*mix(.72,1,clamp(stones*3.3)))
            ids.append(point((x,y,z),base))
            cs.append(uv(.5+.17*x,.5+.132*y))
        grid.append(ids+[ids[0]]);st.append(cs+[cs[0]])
    patch(grid,st,EARTH)
    # A thin tapered back, with no plinth or showcase pedestal.
    a=point((0,0,-.112),(.46,.36,.24))
    b=point((0,0,.001),(.38,.29,.184))
    for j in range(n):
        for ids in ([a,grid[-1][j+1],grid[-1][j]],[b,grid[0][j],grid[0][j+1]]):
            face(ids,axis_uv(ids,EARTH),EARTH,.42)

def tuft(x,y,h,n):
    h*=1.18
    for i in range(n):
        a=TAU*(i/n)+r(-.43,.43)
        side=V((cos(a),sin(a),0)); cross=V((-sin(a),cos(a),0))
        k=(i+r(.1,1.1))/n
        length=h*r(.78,1.16)*(1.14-.613*k)
        w=h*r(.119,.198)
        lean=h*(.067+k*.817)
        root=V((x,y,terrain(x,y)-.013))+side*h*.264*k
        turn=r(-.26,.26)
        dark=R.choice([(.42,.444,.103),(.475,.483,.099),(.487,.463,.12)])
        light=R.choice([(.818,.868,.256),(.773,.854,.207),(.748,.806,.176),(.834,.824,.197)])
        uv=chart(LIME,w*2,h,.79)
        grid=[];st=[]
        for q in (0,.41,.76):
            rad=w*(1.05-q**1.77)
            center=root+side*lean*q**1.37+Z*length*sin(1.372*q)+cross*turn*h*q*q
            direction=(cross+side*turn*q).normalized()
            c=between(dark,light,q)
            ids=[];cs=[]
            for sign in (-1,0,1):
                p=center+direction*(rad*sign)
                if not sign: p+=(Z-side)*rad*.377
                ids.append(point(p,tint(c,1.142 if not sign else .953)))
                cs.append(uv(w*(sign+1),q*h))
            grid.append(ids);st.append(cs)
        patch(grid,st,LEAF)
        tip=point(root+side*lean+Z*length+cross*turn*h,light)
        for l in range(2):
            face([grid[-1][l],grid[-1][l+1],tip],[st[-1][l],st[-1][l+1],uv(w,h)],LEAF)

def garden():
    turf()
    for x,y,h in [
        (-2.08,-1.959,.344),(-1.714,-2.018,.174),(-2.188,-1.46,.165),
        (.438,-1.967,.222),(.664,-2.061,.132),(1.76,-2.034,.311),
        (1.46,-2.181,.117),(1.818,-2.328,.083),(2.137,-1.437,.211),
        (2.169,-1.243,.123),(2.087,.332,.101),(2.179,1.595,.336),
        (2.17,1.275,.164),(1.938,1.923,.217),(.629,1.911,.237),(-.428,1.952,.126),
        (-.892,2.028,.21),(-1.806,1.991,.292),(-2.116,1.665,.159),
        (-2.139,.83,.097),(-2.082,.011,.264),(-2.147,-.327,.165)]:
        tuft(x,y,h,R.randint(7,12))
    for x,y,h in [(1.875,-2.172,.241),(1.63,-2.136,.204),(2.18,-1.49,.193),
                  (-2.171,-1.987,.218),(.413,-2.101,.13),(1.027,-2.629,.112),
                  (2.186,1.872,.266),(-2.099,1.722,.223),(-.903,2.219,.119)]:
        tuft(x,y,h,8)
    for i in range(92):
        t=r(0,TAU)
        d=perimeter(t)*r(.794,.979)
        x,y=cos(t)*d,sin(t)*d-.07
        if y<-1.432 and abs(DOOR-x)<.81: continue
        if i%4==0:
            a=r(.032,.094)
            block((x,y,terrain(x,y)),(2*a,1.4*a,a),a*.33,quarry(),dist=a*.101,rot=t,rate=1.81)
        else:
            tuft(x,y,r(.033,.086),R.randint(3,6))


def materials():
    atlas=bpy.data.images.load(str(HERE/'atlas.png'),check_existing=True)
    paints=[]
    for i,(name,rough,metalness,emission) in enumerate([
        ('Pith | sawn oak',.746,0,None),('Chalk | limewash',.895,0,None),
        ('Kiln | fired clay',.682,0,None),('Quarry | local stone',.844,0,None),
        ('Iron | peened straps',.408,.237,None),('Honey | burnished brass',.353,.291,(.081,.021,.002,1)),
        ('Hearth | amber glass',.356,0,(.976,.397,.039,1)),
        ('Sedge | new leaves',.876,0,(.074,.081,.004,1)),('Ochre | trodden earth',.937,0,None)]):
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        m.use_backface_culling=i!=LEAF
        node=m.node_tree.nodes.get('Principled BSDF')
        node.inputs['Metallic'].default_value=metalness
        node.inputs['Roughness'].default_value=rough
        if i not in (IRON,BRASS):
            img=m.node_tree.nodes.new('ShaderNodeTexImage')
            img.image=atlas
            m.node_tree.links.new(img.outputs['Color'],node.inputs['Base Color'])
        else:
            node.inputs['Base Color'].default_value=(1,1,1,1)
        if emission:
            node.inputs['Emission Color'].default_value=emission
            node.inputs['Emission Strength'].default_value=1.
        paints.append(m)
    return paints

def normals_and_occlusion(mesh):
    # A very short-range hemispherical visibility term, in vertex color only.
    # No light direction is baked. The room still responds to the viewer's sun.
    ns=[V((0.,0.,0.)) for p in P]
    for p,m,w in zip(mesh.polygons,MAT,W):
        normal=p.normal*abs(w)
        for i in p.vertices: ns[i]+=normal
    for i in range(len(P)): ns[i].normalize()
    norms=[]
    for p,w,m in zip(mesh.polygons,W,MAT):
        for j in p.vertices:
            fn=p.normal
            smooth=ns[j]
            if w<0: out=fn.lerp(smooth,.239).normalized()
            elif m==LEAF: out=fn.lerp(smooth,.65).normalized()
            elif fn.dot(smooth)<.33: out=fn.lerp(smooth,.367).normalized()
            elif w<.5: out=fn.lerp(smooth,.662).normalized()
            else: out=smooth
            norms.append(tuple(out))
    mesh.normals_split_custom_set(norms)
    bvh=BVHTree.FromPolygons(P,F)
    n=24
    rays=[]
    for i in range(n):
        phi=i*2.39996323
        s=(i+.5)/n
        rays.append(V((sqrt(s)*cos(phi),sqrt(s)*sin(phi),sqrt(1-s))))
    colors=[]
    for i,(p,norm,c) in enumerate(zip(P,ns,C)):
        location=p+norm*.008
        frame=norm.to_track_quat('Z','Y')
        dark=0
        for v in rays:
            hit=bvh.ray_cast(location,frame@v,.422)
            if hit[0] is not None:
                dark+=max(0,1-sqrt(hit[3]/.422))
        occlusion=dark/n
        # Preserve warm bounce in otherwise deep occlusion
        tone=tint(c,tuple(1-clamp(occlusion*f)*.625 for f in (1.105,1.259,1.328)))
        colors.extend([clamp(q) for q in tone]+[1])
    attr=mesh.color_attributes.new('Patina',type='BYTE_COLOR',domain='POINT')
    attr.data.foreach_set('color_srgb',colors)
    mesh.color_attributes.active_color=attr

def build():
    foundations(); walls(); timbers(); cover(); stack()
    door(); window(); garden()
    for p in P: p.z*=1.051
    mesh=bpy.data.meshes.new('Cottage | oak, chalk and clay')
    mesh.from_pydata(P,[],F)
    mesh.update()
    print('Raw mesh:',len(P),'points,',len(F),'faces',flush=True)
    assert len(mesh.loops)==len(UV)
    for m in materials(): mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',MAT)
    mesh.polygons.foreach_set('use_smooth',[True]*len(F))
    layer=mesh.uv_layers.new(name='Brushwork')
    layer.data.foreach_set('uv',[v for p in UV for v in p])
    normals_and_occlusion(mesh)
    obj=bpy.data.objects.new('The bent oak cottage',mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    file=HERE/'cottage.glb'
    bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',
        export_image_format='AUTO',export_yup=True,export_texcoords=True,
        export_normals=True,export_materials='EXPORT',export_vertex_color='ACTIVE',
        export_all_vertex_colors=False,export_animations=False,
        export_cameras=False,export_lights=False,export_draco_mesh_compression_enable=False)
    finalize(file)

def finalize(file):
    """Use one texture descriptor as well as one image payload across paints."""
    data=file.read_bytes()
    assert data[:4]==b'glTF' and struct.unpack_from('<I',data,8)[0]==len(data)
    n=struct.unpack_from('<I',data,12)[0]
    gltf=json.loads(data[20:20+n])
    assert len(gltf['images'])==1 and 'bufferView' in gltf['images'][0]
    assert all('uri' not in item for item in gltf['buffers']+gltf['images'])
    assert not any(k in gltf for k in ('animations','cameras','skins','extensionsRequired'))
    primitives=gltf['meshes'][0]['primitives']
    assert all({'TEXCOORD_0','POSITION','NORMAL','COLOR_0'}<=set(p['attributes']) for p in primitives)
    # Blender can emit a texture record per material using the same image and
    # sampler. Unify identical references without touching the BIN chunk.
    textures=gltf['textures']
    assert textures and all(t==textures[0] for t in textures)
    gltf['textures']=textures[:1]
    for mat in gltf['materials']:
        pbr=mat['pbrMetallicRoughness']
        if 'baseColorTexture' in pbr: pbr['baseColorTexture']['index']=0
    payload=data[20+n:]
    view=gltf['bufferViews'][gltf['images'][0]['bufferView']]
    start=8+view.get('byteOffset',0)
    assert payload[start:start+view['byteLength']]==(HERE/'atlas.png').read_bytes()
    header=json.dumps(gltf,separators=(',',':')).encode('utf-8')
    header+=b' '*(-len(header)%4)
    length=20+len(header)+len(payload)
    file.write_bytes(struct.pack('<4sIII4s',b'glTF',2,length,len(header),b'JSON')+header+payload)
    print('Verified',len(primitives),'primitives.',length,'bytes,',
          sum(gltf['accessors'][p['indices']]['count'] for p in primitives)//3,'triangles',flush=True)

if __name__=='__main__':
    build()

