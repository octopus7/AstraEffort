"""Make the curved-eave cottage. Run with factory-startup in Blender 4.5."""
import bpy, math, random, os, struct, json
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from math import pi, cos, sin, sqrt, atan2, hypot, exp

ROOT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(89561)
R, coin = random.uniform, random.random
def lim(x, lo=0., hi=1.): return max(lo, min(hi,x))
def lerp(a,b,t): return a+(b-a)*t
def tint(c,s):
    if isinstance(s,(int,float)): return tuple(j*s for j in c)
    return tuple(j*k for j,k in zip(c,s))
X,Y,Z = (V(v) for v in ((1,0,0),(0,1,0),(0,0,1)))
white=(1.,1.,1.)
oak=(.694,.745,.81)
toast=(.53,.45,.43)
tile=(.98,.95,.87)
granite=(.921,.978,1.086)
atlas=bpy.data.images.load(os.path.join(ROOT,"atlas.png"))
materials=[]
def paint(name,rough,metal=0,glow=None,textured=True,double=False):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    mat.use_backface_culling=not double
    tree=mat.node_tree
    bs=tree.nodes.get("Principled BSDF")
    bs.inputs['Base Color'].default_value=(1,1,1,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if textured:
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.image=atlas
        tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    if glow:
        bs.inputs['Emission Color'].default_value=(*glow,1)
        bs.inputs['Emission Strength'].default_value=1.
    materials.append(mat)
    return len(materials)-1
OAK=paint("Golden oak",.82)
LIME=paint("Old whitewash",.92)
CLAY=paint("Fired terracotta",.8)
ROCK=paint("Mottled fieldstone",.9)
IRON=paint("Hammered iron and brass",.38,.275,textured=False)
FIRE=paint("Warm leaded glass",.29,0,(.99,.258,.008),False)
LEAF=paint("Sunlit grass",.94,textured=False,double=True)

# U runs the length of a swept timber. Patch endpoints stay inside a single
# quadrant, including the inset for the mip chain, for every random variant.
def patch(mat,du,dv,coord=None):
    if mat>ROCK: return lambda x,y:(.5,.5)
    au,av=min(.965,du),min(.965,dv)
    ox,oy=coord or (R(.017,.983-au),R(.017,.983-av))
    if coin()<.48: ox+=au; au*=-1
    if mat!=LIME and coin()<.47: oy+=av; av*=-1
    return lambda x,y:((mat%2+lim(ox+au*x,.015,.985))*.5,
                       ((mat<2)+lim(oy+av*y,.015,.985))*.5)
pts,cols,faces,slots,texcoords,edgeboost=[],[],[],[],[],[]
def vert(p,color):
    pts.append(V(p));cols.append(color)
    return len(pts)-1
def face(ids,mat,uv=None,reverse=False,wear=1.):
    if uv is None: uv=[(.5,.5)]*len(ids)
    faces.append(tuple(ids[::-1] if reverse else ids))
    texcoords.extend(uv[::-1] if reverse else uv)
    slots.append(mat)
    edgeboost.append(wear)
wear_rng=random.Random(6261).uniform
def scuff(ids,mat,reverse=False,crack=False):
    """A few tapered facets along exposed arrises, kept within a parent face."""
    a,b,c,d=[pts[k] for k in ids]
    if (b-a).length<(d-a).length: a,b,c,d=b,c,d,a
    normal=(b-a).cross(d-a).normalized()*(-1 if reverse else 1)
    if normal.z<-.21 or (b-a).length<.06: return
    tone={OAK:(.85,.458,.187),CLAY:(.936,.421,.168),ROCK:(.92,.755,.531)}[mat]
    if crack: tone=(.141,.067,.041)
    length=wear_rng(.318,.882)
    start=wear_rng(.027,.975-length)
    w=min(.39,wear_rng(.0035,.01)/max(.008,(d-a).length))
    h=wear_rng(.06,.94-w) if mat!=ROCK else wear_rng(.037,.28)
    def point(x,y):
        return lerp(lerp(a,b,x),lerp(d,c,x),y)+normal*.002
    p=[point(start,h),point(start+length*.26,h-w*.27),point(start+length,h),
       point(start+length*.39,h+w)]
    color=tint(tone,wear_rng(.715,1.03))
    face([vert(v,color) for v in p],LIME,[(.762,.706),(.769,.706),(.802,.709),(.776,.712)],reverse)
def sweep(mat,c,fn,length,width,depth,bevel=.018,segs=4,bends=None,grain=1.9,
          noisy=.001,cut=False,dark=0.,profile=None,glints=True,coord=None):
    """Loft a chipped rectangular section. fn(t,a,b) controls its local frame."""
    sa=min(.45,2*bevel/width)
    sb=min(.45,2*bevel/depth)
    profile=profile or [(-1+sa,-1),(1-sa,-1),(1,-1+sb),(1,1-sb),
                      (1-sa,1),(-1+sa,1),(-1,1-sb),(-1,-1+sb)]
    if cut:
        # A shallow missing fleck at one end of the broad face.
        notch=R(-.57,.57)
        profile[5:5]=[(notch+.074,1),(notch,.81),(notch-.08,1)]
    n=len(profile)
    steps=bends or [i/segs for i in range(segs+1)]
    da=min(.19,bevel*.91/length)
    if da:
        steps=[0,da]+[s for s in steps if da*1.45<s<1-da*1.45]+[1-da,1]
    mids=V(fn(.5,.0,.0))
    inv=(V(fn(.5,1.,0))-mids).cross(V(fn(.5,0,1.))-mids).dot(V(fn(.52,0,0))-mids)<0
    per=[0]
    for (a,b),(a2,b2) in zip(profile,profile[1:]+profile[:1]):
        per.append(per[-1]+.5*hypot(width*(a2-a),depth*(b2-b)))
    uv=patch(mat,length/grain,per[-1]/grain,coord)
    cap=patch(mat,width/grain,depth/grain)
    rows=[]
    for i,t in enumerate(steps):
        end=t in (0,1)
        row=[]
        for k,(a,b) in enumerate(profile):
            m=R(.58,1.12) if end else 0
            if cut and k==6 and i<len(steps)-2: b=1.
            p=V(fn(t,a*(1.-sa*m),b*(1.-sb*m)))
            if noisy:
                p+=V((R(-noisy,noisy),R(-noisy,noisy),R(-noisy,noisy)))
            change=(1-dark*(1-t)**2)*R(.951,1.038)
            row.append(vert(p,tint(c,change)))
        if rows:
            for k in range(n):
                j=(k+1)%n
                ring=[rows[-1][k],rows[-1][j],row[j],row[k]]
                u0,u1=steps[i-1],t
                v0,v1=per[k]/per[-1],per[k+1]/per[-1]
                light=1.
                if glints and (per[k+1]-per[k]<bevel*1.85 or i in (1,len(steps)-1)):
                    light=R(1.17,1.61)
                face(ring,mat,[uv(u0,v0),uv(u0,v1),uv(u1,v1),uv(u1,v0)],inv,light)
                if mat in (OAK,CLAY) and light>1 and width>.105 and wear_rng(0,1)<.394:
                    scuff(ring,mat,inv)
                elif mat==OAK and width>.173 and light==1 and wear_rng(0,1)<.077:
                    scuff(ring,mat,inv,True)
        rows.append(row)
    for idx in (0,-1):
        face(rows[idx],mat,[cap(.5+.5*a,.5+.5*b) for a,b in profile],inv^(idx==0),.92)

def beam(a,b,w,d,c=oak,axis=Z,mat=OAK,bev=.021,n=4,warp=.0,**kw):
    a,b=V(a),V(b)
    run=b-a
    normal=run.normalized().cross(axis).normalized()
    across=normal.cross(run.normalized())
    def fn(t,s,h):
        return a+run*t+across*(s*w*.5+warp*sin(t*pi))+normal*(h*d*.5)
    sweep(mat,c,fn,run.length,w,d,bev,n,**kw)

# Whitewash. The subdivision supplies subtle hand-floated waves, local stains
# and enough samples for soft contact shading around every opening and timber.
W,D=1.82,1.76
def roof(x,y):
    x=abs(x)
    return 4.67-1.63*x+.297*x*x+(.161-.041*x)*(abs(y)/2.15)**2-.018*y
def skin(front,sgn):
    L,dep=(W,D) if front else (D,W)
    nx,nz=(35,27) if front else (29,18)
    uv=patch(LIME,.96,.96 if front else .78)
    rows=[]
    for j in range(nz+1):
        row=[]
        for i in range(nx+1):
            x=L*(i*2/nx-1)
            h=roof(x,sgn*D)-.022 if front else roof(W,x)-.022
            z=lerp(.43,h,j/nz)
            bump=.01*sin(6*x+3*z)+.005*sin(11*z-4*x)+R(-.004,.004)
            v=dep-.022+bump
            p=(x,v*sgn,z) if front else (v*sgn,x,z)
            shade=1-.19*exp(-max(z-.55,0)*3)-.115*exp(-max(h-z,0)*3)
            row.append((vert(p,tint((1.,.983,.91),shade)),uv(i/nx,(z-.42)/(4.43 if front else 2.54))))
            if i and j:
                ids,st=zip(rows[-1][i-1],rows[-1][i],row[i],row[i-1])
                face(ids,LIME,st,(sgn==1)==front)
        rows.append(row)
for axis in (True,False):
    for side in (-1,1): skin(axis,side)

# The underside of the eaves. Five longitudinal boards per roof slope.
for s in (-1,1):
    for i in range(5):
        x0,x1=i*.46,(i+1)*.46+.008
        def base(t,a,b):
            y=-2.103+4.206*t
            x=lerp(x0,x1,.5+a*.5)
            return (s*x,y,roof(x,y)-.056+b*.074+max(0.,x-1.884)**2*.365)
        sweep(OAK,tint(toast,R(.73,.99)),base,4.21,.47,.104,.011,10,grain=2.55)
for sx in (-1,1):
    for sy in (-1,1):
        px,py=1.774*sx,D*sy
        top=roof(px,py)-.035
        def upright(t,a,b):
            f=.168+.033*(1-t)**2+.008*sin(t*6.28)
            return (px+a*f+.011*sin(t*6),py+b*f,lerp(.594,top,t))
        sweep(OAK,tint(oak,R(.94,1.06)),upright,2.12,.34,.36,.033,8,
              noisy=.005,cut=True,dark=.17)
        # Squared shoulders catch the ends of the bargeboards.
        beam((px,py,top-.58),(px,py,top-.068),.402,.422,
              tint(oak,.95),X,bev=.045,n=3,noisy=.005)
        beam((sx*1.47,sy*(D+.054),top-.057),(sx*1.74,sy*(D+.054),top-.665),
             .13,.15,tint(oak,.81),X,bev=.02)
    def eave(t,a,b):
        y=lerp(-2.11,2.11,t)
        return (sx*(1.94+a*.134),y,roof(1.95,y)-.168+b*.121)
    sweep(OAK,tint(oak,.85),eave,4.22,.27,.24,.027,10,noisy=.004)
for sy in (-1,1):
    beam((-1.75,sy*(D+.024),2.816),(1.75,sy*(D+.024),2.816),.314,.248,oak,
         bev=.03,n=11,warp=.016,noisy=.005,cut=True,grain=2.23)
    beam((0,sy*(D+.02),2.893),(0,sy*(D+.02),roof(0,sy*D)-.11),.336,.265,
         oak,X,bev=.031,n=7,warp=.013,noisy=.004)


# The fascia curls back up at each corner. Follow the changing roof slope
# with the local section so the grain never crosses the timber.
for sy in (-1,1):
    fy=sy*2.093
    for sx in (-1,1):
        def fascia(t,a,b):
            x=lerp(.026,2.447,t)
            f=lim((x-1.82)/.627)
            slope=-1.56+.568*x-.033+.445*2.78/.627*f**1.78
            w=.202-.094*f**2
            dx=-slope*w/sqrt(1+slope*slope)
            dz=w/sqrt(1+slope*slope)
            return (sx*(x+dx*a),fy+sy*b*(.182-.04*f**2),
                    roof(x,fy)-.151+.045*lim(x-1.4)+.468*f**2.78+dz*a)
        sweep(OAK,tint(oak,1.055),fascia,3.36,.4,.36,.037,21,noisy=.005,
              grain=2.46,cut=True)
    beam((0,fy*1.023,roof(0,fy)-.43),(0,fy*1.023,roof(0,fy)+.115),
         .317,.383,oak,X,bev=.036,n=4,noisy=.003)
    # Thin shaped reveal tucked behind the bargeboards.
    for sx in (-1,1):
        def lining(t,a,b):
            x=.022+1.94*t
            k=1.55-.568*x
            u=(.23+.073*a)/sqrt(1+k*k)
            return (sx*(x-u*k),sy*(1.857+b*.099),roof(x,fy)-.036-u)
        sweep(OAK,tint(oak,.73),lining,2.9,.15,.21,.016,12,noisy=.003)

# Four overlapping courses of hand-thrown tiles with chipped lips and random
# crown, pitch and width. The last lip follows the rising ends of the wood.
for sx in (-1,1):
    for j,(start,end) in enumerate(((.003,.481),(.407,1.01),(.935,1.605),(1.528,2.277))):
        bounds=[-2.166]
        n=6
        for i in range(1,n):
            stagger=.154 if j%2==1 else -.025
            bounds.append(-2.166+4.332*i/n+stagger+R(-.055,.055))
        bounds.append(2.166)
        for y0,y1 in zip(bounds,bounds[1:]):
            off=R(-.023,.018)
            crown,tilt=R(.016,.036),R(-.014,.014)
            w=y1-y0
            def shingle(t,a,b):
                u=lerp(start,end+off,t)
                u+=t**3*(.024*(1-a*a)+tilt*a)
                y=(y0+y1)*.5+a*(w*.5-.003)*(1-.019*(1-t))
                m=1.56-.568*u+.036*(y/2.15)**2
                z=roof(u,y)
                dz=.029+.086*t+.053*(1+b)+crown*(1-a*a)+tilt*a
                dx=m*dz/sqrt(1+m*m)
                if j==3:
                    z+=.040*t**4*(abs(y)/2.16)**8
                return (sx*(u+dx),y,z+dz/sqrt(1+m*m))
            profile=[(-.91,-1),(0,-1),(.91,-1),(1,-.47),(1,.42),
                     (.92,1),(.48,1),(0,1),(-.48,1),(-.92,1),(-1,.45),(-1,-.45)]
            if coin()<.41:
                v=R(-.34,-.095)
                profile[8:8]=[(v+.055,1),(v,.72),(v-.06,1)]
            sweep(CLAY,tint(tile,R(.8,1.13)),shingle,.82,w,.106,.019,4,grain=1.58,
                  noisy=.0026,profile=profile,dark=.245)

# Barrel-shaped ridge tiles and heavier collars, also visible from beneath.
def ridge(y0,y1,r,lip):
    def fn(t,a,b):
        theta=lerp(-1.42,1.42,t)
        y=lerp(y0,y1,.5+.5*a)
        rr=r+(.053 if lip else .043)*b
        return (rr*sin(theta),y,roof(0,y)-.161+rr*cos(theta))
    sweep(CLAY,tint(tile,R(.86,1.05)),fn,r*2.84,y1-y0,.11,.014,14,
          grain=1.83,noisy=.0026)
def ridgepole(t,a,b):
    y=lerp(-2.279,2.279,t)
    return (a*.244,y,roof(0,y)-.206+b*.308)
sweep(OAK,tint(toast,.83),ridgepole,4.56,.47,.558,.088,12,grain=2.31)
ribs=[-2.252,-1.392,-.535,.353,1.241,2.252]
for y0,y1 in zip(ribs,ribs[1:]):
    ridge(y0-.012,y1+.012,.308,False)
for y in ribs:
    ridge(y-.093,y+.093,.35,True)

# Chiselled stones are lofted through four slightly misaligned rings.
# Use dominant-axis patches per side to keep mineral scale on thin returns.
def stone(center,size,color=granite,rough=.7,spin=0,cap=False):
    center=V(center)
    a,b,h=[q*.5 for q in size]
    sw,cs=sin(spin),cos(spin)
    corner=[R(.34,.62)*min(a,b,h)*rough for i in range(8)]
    p=[(-a+corner[0],-b),(a-corner[1],-b),(a,-b+corner[2]),(a,b-corner[3]),
       (a-corner[4],b),(-a+corner[5],b),(-a,b-corner[6]),(-a,-b+corner[7])]
    if not cap and min(a,b)>.105:
        p.insert(5,(a*R(-.37,.35),b*(1+.085*rough)))
        p.insert(1,(a*R(-.37,.35),-b*(1+.085*rough)))
    ring=[]
    local={}
    v=min(h,a,b)*rough
    fac=R(.86,1.088)
    for i in range(4):
        row=[]
        for k,(x,y) in enumerate(p):
            edge=i in (0,3)
            dist=R(.11,.29)*v if edge else 0
            x=x*(1-dist/a)+R(-.056,.056)*v
            y=y*(1-dist/b)+R(-.056,.056)*v
            z=(1 if i>=2 else -1)*(h-(R(.17,.41)*v if not edge else R(-.03,.038)*v))
            pos=center+V((cs*x-sw*y,sw*x+cs*y,z))
            idx=vert(pos,tint(color,fac*R(.936,1.052)))
            row.append(idx)
            local[idx]=(x,y,z)
        ring.append(row)
    tex=[patch(ROCK,2.28*u/1.47,2.28*w/1.47) for u,w in [(a,h),(b,h),(a,b)]]
    def facet(ids,plane,light):
        u,v=((0,2),(1,2),(0,1))[plane]
        uv=[tex[plane](.5+local[k][u]/(2.28*(a,b,h)[u]),
                       .5+local[k][v]/(2.28*(a,b,h)[v])) for k in ids]
        face(ids,ROCK,uv,False,light)
    for j in range(len(p)):
        k=(j+1)%len(p)
        plane=int(abs(p[k][0]-p[j][0])<abs(p[k][1]-p[j][1]))
        for i in range(3):
            ids=[ring[i][j],ring[i][k],ring[i+1][k],ring[i+1][j]]
            gain=[.925,1.,1.20][i]*R(.91,1.105)
            if i==1 and coin()<.32:
                facet(ids[:3],plane,gain*1.032)
                facet([ids[2],ids[3],ids[0]],plane,gain*.978)
            else: facet(ids,plane,gain)
            if i==2 and wear_rng(0,1)<.47: scuff(ids,ROCK)
    facet(ring[0][::-1],2,.78)
    facet(ring[-1],2,1.10)

# Earth-packed joints, then two staggered courses; the threshold breaks both.
mortar=(.416,.359,.336)
doorX=-.435
for sy in (-1,1):
    for sx in (-1,1):
        beam((sx*1.737,-D,.306),(sx*1.737,D,.306),.647,.347,mortar,
             Z,ROCK,bev=.012,n=5)
    beam((-W,sy*1.68,.305),(W,sy*1.68,.305),.61,.373,mortar,Z,ROCK,bev=.011)
    for row,z in enumerate((.131,.472)):
        high=.385 if not row else .35
        for sx in (-1,1):
            stone((sx*1.766,sy*1.726,z),(.555,.56,high+.022),
                  tint(granite,R(.87,1.06)),1.34,R(-.049,.049))
        openings=[(-1.515,1.515,5+row)] if sy>0 else [
            (-1.525,doorX-.7,1),(doorX+.7,1.52,2+row)]
        for lo,hi,n in openings:
            bounds=[lo]+[lerp(lo,hi,k/n)+R(-.068,.072) for k in range(1,n)]+[hi]
            for a,b in zip(bounds,bounds[1:]):
                stone(((a+b)/2,sy*(1.74+R(-.021,.026)),z+R(-.022,.018)),
                      (b-a+.022,.516+R(-.031,.035),high+R(-.017,.035)),
                      tint(granite,R(.852,1.16)),1.35,R(-.056,.056))
for sx in (-1,1):
    for row,z in enumerate((.133,.477)):
        n=5+row
        bounds=[-1.48]+[lerp(-1.48,1.48,k/n)+R(-.059,.082) for k in range(1,n)]+[1.48]
        for a,b in zip(bounds,bounds[1:]):
            stone((sx*R(1.722,1.768),(a+b)*.5,z+R(-.016,.016)),(.52,b-a+.026,R(.347,.40)),
                  tint(granite,R(.82,1.08)),1.327,R(-.052,.052))
stone((doorX,-2.188,.117),(1.49,.709,.304),(1.26,1.25,1.22),.792,-.012,True)

# Masonry stack above the far slope, with a recessed, blackened open throat.
cx,cy=1.291,1.303
beam((cx,cy,2.82),(cx,cy,4.985),.636,.63,mortar,X,ROCK,.027)
for i in range(6):
    z=3.025+i*.342
    a=.779-.012*i
    c=tint(granite,R(.91,1.063))
    if i%2==0:
        for s in (-1,1):
            stone((cx+s*a*.245,cy,z),(a*.542,a,.379),c,.955,R(-.03,.03))
    else:
        for s in (-1,1):
            stone((cx,cy+s*a*.247,z),(a,a*.545,.382),c,1.,R(-.03,.03))
for s in (-1,1):
    stone((cx,cy+s*.334,5.056),(.972,.321,.272),(.968,.947,.94),.805,R(-.029,.029),True)
    stone((cx+s*.335,cy,5.056),(.311,.387,.271),(.937,.971,1.053),.81,R(-.022,.022),True)
beam((cx-.21,cy,4.994),(cx+.21,cy,4.994),.039,.41,(.075,.062,.055),Z,ROCK,.004)


# Recessed door and arched plank heads are cut to a common radius.
spring=1.814
def portal(t,a,b):
    angle=t*pi
    rr=.441+.259*a
    return (doorX+rr*cos(angle),-1.807-b*.073,spring+rr*sin(angle))
sweep(OAK,(.18,.115,.083),portal,1.381,.52,.14,.005,16)
beam((doorX,-1.796,.187),(doorX,-1.796,spring+.453),1.28,.162,
     (.138,.088,.078),X,bev=.012)
for i in range(8):
    x0=lerp(-.622,.622,i/8)
    x1=x0+.1555
    y=-1.882+R(-.005,.004)
    def plank(t,a,b):
        x=lerp(x0+.0009,x1-.0009,a*.5+.5)
        z=lerp(.241,spring+sqrt(max(.002,.634**2-x*x)),t)
        return (doorX+x,y-.05*b,z)
    sweep(OAK,tint((.618,.464,.429),R(.80,1.039)),plank,2.12,.155,.1,
        .012,7,grain=2.08,noisy=.0016,dark=.22)
for sx in (-1,1):
    beam((doorX+sx*.719,-1.905,.114),(doorX+sx*.719,-1.91,spring+.015),.237,.265,
         tint(oak,.937),X,bev=.023,n=6,warp=sx*.008,cut=True,dark=.182,noisy=.0035)
    def arch(t,a,b):
        th=t*pi*.5
        radius=.72+.122*a
        return (doorX+sx*radius*cos(th),-1.91-b*.13,spring+radius*sin(th))
    sweep(OAK,tint(oak,1.05),arch,1.15,.244,.26,.022,12,noisy=.0029)
    beam((doorX+sx*.723,-1.924,spring-.094),(doorX+sx*.723,-1.924,spring+.117),
        .289,.309,tint(oak,1.014),X,bev=.025,n=2,noisy=.0026)
def lock(t,a,b):
    return (doorX+a*lerp(.121,.192,t),-1.937-b*.16,lerp(spring+.571,spring+.883,t))
sweep(OAK,tint(oak,1.108),lock,.312,.32,.32,.03,3,noisy=.003)

def turned(position,axis,radial,profile,mat,color,n=12):
    # Lathe profile is axial distance, radius, local tint, from bottom to top.
    perp=axis.cross(radial)
    loc=V(position)
    rings=[]
    for z,r,c in profile:
        row=[]
        for j in range(n):
            a=j*2*pi/n
            row.append(vert(loc+axis*z+r*(radial*cos(a)+perp*sin(a)),tint(color,c)))
        if rings:
            prev=rings[-1]
            for j in range(n):
                k=(j+1)%n
                face([prev[j],prev[k],row[k],row[j]],mat)
        rings.append(row)
    face(rings[0][::-1],mat)
    face(rings[-1],mat)
def rivet(pos,r,c):
    turned(pos,-Y,X,[(0,r,1),(r*.4,r,.88),(r*.78,.75*r,1.16),(.93*r,r*.44,1.24)],IRON,c,10)
iron=(.136,.112,.11)
steel=(.21,.164,.14)
brass=(.922,.403,.037)
for z in (.721,1.681):
    x=doorX-.531
    def strap(t,a,b):
        hw=.058
        if .68<t<.818: hw=lerp(.058,.091,(t-.68)/.138)
        elif t>=.818: hw=lerp(.091,.008,(t-.818)/.182)
        return (x+t*.62,-1.958-b*.026,z+hw*a)
    sweep(IRON,iron,strap,.62,.133,.052,.008,bends=[0,.68,.774,.818,1],noisy=.0004)
    for i in range(3):
        rivet((x+.118+i*.193,-1.984,z),.028,steel)
    for offset,half,r in [(0,.075,.057),(.106,.033,.067),(-.106,.033,.067)]:
        turned((x,-1.986,z+offset),Z,X,[(-half,r*.82,.65),(-half+.008,r,1),
               (half-.008,r,1),(half,r*.84,1.26)],IRON,iron)
# Brass knocker, backing plate and spindle.
hx,hz=doorX+.411,1.253
turned((hx,-1.925,hz),-Y,X,[(0,.103,.76),(.033,.114,.81),(.044,.093,1.16),(.051,.06,.93)],
       IRON,(.51,.219,.043),20)
turned((hx,-1.964,hz),-Y,X,[(0,.046,.92),(.081,.054,1.),(.112,.039,1.28)],IRON,brass,14)
rows=[]
for j in range(28):
    row=[]
    a=2*pi*j/28
    for i in range(9):
        b=2*pi*i/9
        r=.133+.03*cos(b)
        row.append(vert((hx+r*cos(a),-2.041+.03*sin(b),hz-.115+r*sin(a)),tint(brass,(.711+.39*sin(a)+.315*cos(b)+.395*sin(b)**2))))
    rows.append(row)
for j in range(28):
    for i in range(9):
        face([rows[j-1][i-1],rows[j-1][i],rows[j][i],rows[j][i-1]],IRON)

# A single projecting window with thick reveals, four glowing panes,
# individual inner stops and one crossing pair of muntins.
wx,wz=1.069,1.757
beam((wx-.427,-1.821,wz),(wx+.427,-1.821,wz),.817,.231,
     (.275,.151,.08),Z,bev=.022)
for a in (-1,1):
    for b in (-1,1):
        zz=wz+b*.161
        xx=wx+a*.167
        first=len(pts)
        def glazed(t,u,v):
            return (xx+.161*u,-1.925-.019*v,zz+.318*(t-.5))
        glass_profile=[(-1,-1),(1,-1),(1,1),(.48,1),(0,1),(-.48,1),(-1,1)]
        sweep(FIRE,white,glazed,.318,.322,.038,0,4,noisy=0,profile=glass_profile)
        for k in range(first,len(pts)):
            pos=pts[k]
            l=lim(1.-hypot(pos.x-xx,pos.z-zz+.033)*4.3)
            cols[k]=(1.,.32+.68*l,.056+.215*l)
    beam((wx+a*.414,-1.913,wz-.408),(wx+a*.414,-1.913,wz+.399),.164,.221,
         tint(oak,.906),X,bev=.019,n=4,noisy=.0017)
    beam((wx-.34,-1.94,wz+a*.328),(wx+.34,-1.94,wz+a*.328),.045,.049,
         toast,Z,bev=.006,n=3)
beam((wx,-1.947,wz-.329),(wx,-1.947,wz+.329),.066,.062,toast,X,bev=.009,n=4)
beam((wx-.343,-1.949,wz),(wx+.343,-1.949,wz),.065,.062,
     tint(toast,1.12),Z,bev=.009,n=4)
beam((wx-.508,-1.904,wz+.415),(wx+.508,-1.904,wz+.415),.186,.277,
     oak,Z,bev=.027,n=4,noisy=.0028)
beam((wx-.559,-1.945,wz-.431),(wx+.559,-1.945,wz-.431),.213,.349,
     tint(oak,1.005),Z,bev=.033,n=5,noisy=.0041,cut=True)


# Rounded, ragged turf cutout. Blend ochre to moss on the vertex grid,
# leaving a gently worn approach in the dirt ahead of the stone step.
def soil(x,y):
    return -.025+.0095*sin(5*x+7*y)+.008*sin(11*y-4*x)
def fadeground(x,y):
    trail=exp(-((x-doorX+.13*sin(5*y))**2/.49))*lim((-1.73-y)*2)
    mix=lim(.61+.18*cos(x*9+y*8)+.12*sin(x*17-y*12)+.06*sin(x*28-y*27)
            +R(-.34,.34)-trail*.92)
    color=tuple(lerp(p,q,mix) for p,q in zip((.529,.326,.157),(.181,.323,.025)))
    return tint(color,R(.634,1.117))
turf=patch(LIME,.955,.905)
def terrainpoint(x,y):
    return (vert((x,y,soil(x,y)),fadeground(x,y)),turf(.5+x/6.95,.5+y/6.95))
center=terrainpoint(0,0)
n=164
rings=[]
for j in range(16):
    row=[]
    for i in range(n):
        a=2*pi*i/n
        v,w=cos(a),sin(a)
        r=(abs(v)**3.45+abs(w)**3.45)**(-1/3.45)
        r*=1.+.028*sin(9*a)+.017*sin(17*a)+.012*cos(23*a)
        r*=lerp(.56,1,j/15)+R(-.011,.011)
        row.append(terrainpoint(v*r*2.819,w*r*2.992))
    rings.append(row)
def turf_face(ring):
    ids,uv=zip(*ring)
    face(ids,LIME,uv)
base_center=vert((0,0,-.193),(.32,.195,.11))
for i in range(n):
    turf_face((center,rings[0][i-1],rings[0][i]))
    for j in range(1,len(rings)):
        turf_face((rings[j-1][i-1],rings[j][i-1],rings[j][i],rings[j-1][i]))
under=[]
for p,uv in rings[-1]:
    v=pts[p]
    under.append((vert((v.x*.988,v.y*.988,-.065+R(-.009,.009)),(.292,.168,.081)),uv))
bottom=[]
for p,uv in under:
    v=pts[p]
    bottom.append((vert((v.x*.934,v.y*.934,-.141),(.279,.16,.072)),uv))
for i in range(n):
    turf_face([under[i-1],under[i],rings[-1][i],rings[-1][i-1]])
    turf_face([bottom[i-1],bottom[i],under[i],under[i-1]])
    turf_face([(base_center,turf(.5,.5)),bottom[i],bottom[i-1]])

def tuft(x,y,h,m):
    for j in range(m):
        ang=2*pi*j/m+R(-.45,.45)
        forward=V((cos(ang),sin(ang),0))
        side=V((-sin(ang),cos(ang),0))
        r=R(.35,1.18)
        base=V((x,y,soil(x,y)-.013))+forward*h*r*.2
        width=R(.075,.142)*h
        height=h*R(.86,1.24)*(1.2-.58*r)
        color=random.choice([(.53,.667,.056),(.285,.394,.048),(.54,.624,.069),
                             (.515,.542,.053),(.491,.605,.074)])
        bend=h*R(.4,.7)*r
        twist=R(-.125,.125)
        last=None
        for t,w,g in ((0,.85,.22),(.47,1,.82),(.827,.556,1.)):
            p=base+forward*(bend*t*t)+Z*(height*(t+t*(1-t)*.64))+side*twist*h*t*t
            a=side*width*w
            row=[vert(p-a,tint(color,g*.887)),vert(p-forward*.51*a.length,tint(color,g*1.14)),
                 vert(p+a,tint(color,g))]
            if last:
                for k in (0,1):
                    face([last[k],last[k+1],row[k+1],row[k]],LEAF)
            last=row
        tip=vert(base+forward*bend+Z*height+side*twist*h,tint(color,1.18))
        for k in (0,1): face([last[k],last[k+1],tip],LEAF)
for p in [(-2.044,-2.114,.401,11),(-1.716,-2.186,.182,8),(.55,-2.119,.22,10),
          (1.79,-2.193,.361,12),(2.173,-1.408,.286,9),(2.129,1.691,.395,11),
          (2.179,.386,.207,8),(-2.212,1.436,.334,10),(-2.17,.087,.274,10),
          (-1.31,2.184,.288,10),(-.174,2.209,.23,8),(1.468,2.137,.387,10),
          (-2.132,-.802,.213,8)]:
    tuft(*p)
for j in range(53):
    s=random.choice([-1,1])
    a,b=R(-1.985,1.985),s*R(2.064,2.364)
    x,y=(a,b) if coin()<.5 else (b,a)
    if y<-2 and abs(x-doorX)<.91: continue
    if j%3==0:
        r=R(.052,.128)
        stone((x,y,soil(x,y)-.014),(r*1.612,r*1.303,r*.843),
              tint(granite,R(.816,1.14)),1.,R(-1.,1.))
    else:
        tuft(x,y,R(.052,.135),random.randint(4,6))
for x,y,r in [(-1.615,-2.538,.127),(.719,-2.578,.111),(1.427,-2.34,.048),
              (2.333,-1.586,.091),(-.321,2.612,.105),(-2.535,-.482,.138)]:
    stone((x,y,soil(x,y)-.026),(r*1.51,r*1.17,r*.98),granite,1.,R(-1,1))

# Clusters of low groundcover break up the margin without adding scenery.
for j in range(72):
    a=2*pi*j/72+R(-.023,.023)
    x,y=cos(a),sin(a)
    r=R(.815,.958)*(abs(x)**3.45+abs(y)**3.45)**(-1/3.45)
    x,y=x*r*2.81,y*r*2.96
    if y<-2 and abs(x-doorX)<.88: continue
    dist=R(.064,.173)
    for q in range(random.randint(6,12)):
        th=R(0,pi*2)
        offset=R(.0,dist)
        u,v=x+offset*cos(th),y+offset*sin(th)
        if (abs(u/2.78)**3.45+abs(v/2.93)**3.45)>.827: continue
        p=V((u,v,soil(u,v)+.0044))
        r1,r2=R(.026,.073),R(.014,.042)
        axis=V((cos(th),sin(th),0))
        perp=axis.cross(Z)
        c=random.choice([(.325,.296,.057),(.308,.33,.04),(.353,.385,.053),
                         (.186,.225,.04),(.284,.261,.057),(.428,.348,.091)])
        uu=vert(p+axis*r1,tint(c,.856))
        vv=vert(p-axis*r1,tint(c,.724))
        aa=vert(p+perp*r2+Z*R(.006,.013),c)
        bb=vert(p-perp*r2,c)
        face([uu,bb,vv,aa],LEAF)
# Match the compact, tall silhouette and lift the gable above the doorway.
for pos in pts:
    pos.z*=1.057
mesh=bpy.data.meshes.new("Cottage • lofts and masonry")
mesh.from_pydata(pts,[],faces)
mesh.update()
assert len(mesh.polygons)==len(faces)
for mat in materials: mesh.materials.append(mat)
mesh.polygons.foreach_set('material_index',slots)
mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
mesh.set_sharp_from_angle(angle=math.radians(33))
mesh.update()
uv=mesh.uv_layers.new(name="Atlas")
uv.data.foreach_set("uv",[v for pair in texcoords for v in pair])
# Deterministic short-range ray occlusion for contact depth without requiring
# an extra image, light, renderer feature or UV set.
bvh=BVHTree.FromPolygons(pts,faces)
dirs=[]
for i in range(48):
    z=2*(i+.5)/48-1
    w=sqrt(1-z*z)
    a=i*2.3999632
    dirs.append(V((w*cos(a),w*sin(a),z)))
colors=[]
for i,p in enumerate(pts):
    normal=mesh.vertices[i].normal
    o=p+normal*.008
    dark=0.
    for d in dirs:
        c=normal.dot(d)
        if c<.038: continue
        hit=bvh.ray_cast(o,d,.517)[3]
        if hit is not None: dark+=c*(1.-hit/.517)**1.75
    f=max(.194,1.-dark*.125)
    col=tint(cols[i],(f**.825,f,f**1.21))
    dist=(p-V((wx,-2.017,wz*1.057))).length
    if dist<.814:
        glow=lim(1.-(dist-.255)*1.81)**2
        col=tuple(a+g*glow for a,g in zip(col,(.48,.162,.012)))
    colors.append(col)
vcol=mesh.color_attributes.new(name="Patina",type="BYTE_COLOR",domain="CORNER")
for i,poly in enumerate(mesh.polygons):
    light=edgeboost[i]
    for k in poly.loop_indices:
        cname=colors[mesh.loops[k].vertex_index]
        vcol.data[k].color=(*tint(cname,light),1.)
mesh.color_attributes.active_color_index=0
mesh.color_attributes.render_color_index=0
obj=bpy.data.objects.new("The crooked gable",mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
out=os.path.join(ROOT,"cottage.glb")
bpy.ops.export_scene.gltf(filepath=out,export_format="GLB",export_yup=True,
                          export_normals=True,export_texcoords=True,
                          export_vertex_color="ACTIVE",export_image_format="AUTO",
                          export_animations=False,export_cameras=False,export_lights=False,
                          export_draco_mesh_compression_enable=False)
with open(out,"rb") as f:
    magic,version,length,chunk,ctype=struct.unpack("<4s4I",f.read(20))
    doc=json.loads(f.read(chunk))
    assert magic==b'glTF' and version==2 and length==os.path.getsize(out)
    assert len(doc["images"])==1 and 'bufferView' in doc["images"][0]
    assert 'uri' not in doc['buffers'][0]
    for m in doc['materials'][:4]: assert 'baseColorTexture' in m['pbrMetallicRoughness']
    for group in doc['meshes'][0]['primitives']:
        assert set(['NORMAL','TEXCOORD_0','COLOR_0']).issubset(group['attributes'])
    print("Validated",len(pts),"source positions,",len(faces),"faces,",length,"GLB bytes")
