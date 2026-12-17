"""Bramble End | build from this folder with Blender 4.5 in background mode.
All coordinates are metres. The modeller faces the house looking north (+Y).
"""
import bpy, math, os, random, time, struct, json
from math import pi, sin, cos, sqrt, exp, atan2
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from collections import defaultdict
start=time.perf_counter()
FOLDER=os.path.dirname(os.path.realpath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
atlas=bpy.data.images.load(os.path.join(FOLDER,'atlas.png'))
R=random.Random(897145)
U=R.uniform
def sat(t): return max(0,min(1,t))
def mix(a,b,t): return a+(b-a)*t
def blend(a,b,t): return tuple(mix(x,y,t) for x,y in zip(a,b))
def mul(a,f): return tuple(x*f for x in a)
def tint(a,b): return tuple(x*y for x,y in zip(a,b))
def unit(x): return V(x).normalized()
def ticks(n): return [i/n for i in range(n+1)]
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
WHITE=(1.,1.,1.)
# Material indices. Earth and foliage use lime plaster as tintable broken colour.
WOOD,LIME,TILE,ROCK,IRON,BRASS,FIRE=range(7)
mats=[]
for k,(name,rough,metal) in enumerate([
 ('Heartwood',.71,0),('Chalk wash',.93,0),('Fired clay',.74,0),
 ('Old masonry',.87,0),('Hammered iron',.55,.37),
 ('Burnished brass',.32,.44),('Honey glass',.39,0)]):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if k<4:
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.image=atlas
        tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
    else:
        bs.inputs['Base Color'].default_value=(1,1,1,1)
    if k==FIRE:
        bs.inputs['Emission Color'].default_value=(1,.197,.009,1)
        bs.inputs['Emission Strength'].default_value=.67
    m.use_backface_culling=k!=LIME
    mats.append(m)

# Atlas charts. Keep a buffer inside each quadrant for mip levels.
def chart(kind,su=.76,sv=.34,reverse=None,flip=None,origin=None):
    if kind>=4: return lambda u,v:(.25,.25)
    su,sv=min(.96,su),min(.96,sv)
    ox,oy=origin if origin else (U(.018,.982-su),U(.018,.982-sv))
    if reverse if reverse!=None else R.random()<.5: ox+=su;su*=-1
    if flip if flip!=None else R.random()<.5: oy+=sv;sv*=-1
    return lambda u,v:((kind%2+ox+sat(u)*su)*.5,(1-kind//2+oy+sat(v)*sv)*.5)
P=[]; COL=[]; F=[]; UV=[]; MAT=[]; SHADE=[]; exposure=[]
def pt(p,c=WHITE,ao=1.):
    P.append(V(p)); COL.append(c);exposure.append(ao)
    return len(P)-1
def face(ix,m,uv=None,rev=False,smooth=0):
    if uv is None: uv=[(.25,.25)]*len(ix)
    if len(ix)==4:
        a,b,c,d=[P[k] for k in ix]
        n1=(b-a).cross(c-a);n2=(c-a).cross(d-a)
        n3=(b-a).cross(d-a);n4=(c-b).cross(d-b)
        if n1.dot(n2)<=0 or n3.dot(n4)<=0:
            pair=((0,1,2),(0,2,3)) if n1.dot(n2)>n3.dot(n4) else ((0,1,3),(1,2,3))
            for inds in pair:
                face([ix[k] for k in inds],m,[uv[k] for k in inds],rev,smooth)
            return
    F.append(tuple(ix[::-1] if rev else ix))
    UV.extend(uv[::-1] if rev else uv)
    MAT.append(m); SHADE.append(smooth)
def patch(grid,m,uv,rev=False,smooth=0,wrap=False):
    n=len(grid)-1;w=len(grid[0])-int(not wrap)
    for i in range(n):
        for j in range(w):
            k=(j+1)%len(grid[0])
            face([grid[i][j],grid[i][k],grid[i+1][k],grid[i+1][j]],m,
                 [uv(i,j),uv(i,j+1),uv(i+1,j+1),uv(i+1,j)],rev,smooth)
def bevelrect(a,b,r):
    r=min(a*.78,b*.78,r)
    return [(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),
            (a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]

oak=(.685,.851,1)
lightoak=(.78,.91,1)
sap=(.49,.48,.52)
old=(.37,.42,.51)
clay=(.936,.79,.902)
def beam(path,axis,width,depth,c=oak,m=WOOD,bevel=.027,segments=4,adze=1,
         scars=0,fluct=None,capshade=.80):
    """Sweep an octagonal board, grain following arc length. axis is local depth."""
    axis=unit(axis)
    length=sum((V(path(t+1/20))-V(path(t))).length for t in ticks(20)[:-1])
    cap=min(.13,bevel*.62/length)
    ts=[0,cap]+ticks(segments)[1:-1]+[1-cap,1]
    if segments==1: ts=[0,cap,1-cap,1]
    ts=sorted(set(ts))
    def basis(t):
        d=unit(V(path(min(1,t+.001)))-V(path(max(0,t-.001))))
        a=unit(axis.cross(d))
        b=d.cross(a)
        return a,b
    ca,cb=width*.5,depth*.5
    ar=chart(m,min(.94,length/2.85+.19),min(.8,(width+depth)*.64))
    end=chart(m,.17,.18)
    twist=U(-.024,.024)*adze
    rows=[]
    for i,t in enumerate(ts):
        a,b=basis(t)
        origin=V(path(t))
        s=fluct(t) if fluct else 1
        cut=cap*length if t in (0,1) else 0
        row=[]
        for j,(p,q) in enumerate(bevelrect(ca*s-cut,cb*s-cut,bevel*U(.9,1.12))):
            edge=(1.32 if j in (1,2,3,4) else .98)
            if cut:edge*=1.21
            shift=a*(p+q*twist*t)+b*(q-p*twist*t)
            pos=origin+shift
            jitter=min(bevel*.17,.005)*adze
            pos+=a*U(-jitter,jitter)+b*U(-jitter,jitter)
            col=mul(c,mix(1,edge,adze)*U(.94,1.05))
            row.append(pt(pos,col))
        rows.append(row)
    # Continuous charts around both broad faces and narrow sides
    w=width/(width+depth)
    across=[.025,w-.02,w+.02,.975,1,.975-w,.95-w,.015,.025]
    patch(rows,m,lambda i,j:ar(ts[i],across[j]),smooth=.23,wrap=True)
    for i in (0,-1):
        face(rows[i],m,[end(.5+p/width,.5+q/depth)
              for p,q in bevelrect(ca,cb,bevel)],i==0)
        for z in rows[i]: COL[z]=mul(COL[z],capshade)
    if not scars:return
    # Remnants of the bright sapwood on rubbed high corners, anchored to
    # the actual chamfer. Separate random stream keeps the structure stable.
    chisel=random.Random(len(rows)*491+len(P))
    for no in range(max(1,scars//2)):
        i=chisel.randrange(1,len(rows)-2)
        j=chisel.choice([0,1,2,5,7])
        j1=(j+1)%8
        side=chisel.choice([True,False])
        d=chisel.uniform(.116,.28) if j%2 else chisel.uniform(.04,.088)
        def wedge(q,v):
            a=P[rows[i][j]].lerp(P[rows[i+1][j]],q)
            b=P[rows[i][j1]].lerp(P[rows[i+1][j1]],q)
            edge=(b-a).cross(P[rows[i+1][j]]-P[rows[i][j]]).normalized()
            return a.lerp(b,v if side else 1-v)+edge*.0022
        points=[(.05,.013),(.313,d),(.638,.76*d),(.91,.013)]
        ids=[pt(wedge(q,v),(.552,.326,.164),.34) for q,v in points]
        face(ids,LIME,[(.72+q*.12,.78+v*.15) for q,v in points],not side)
    # Short tapering V tool marks, alternating exposed and darkened lips
    def along(t,k):
        i=next(i for i,q in enumerate(ts[1:]) if q>=t)
        return P[rows[i][k]].lerp(P[rows[i+1][k]],(t-ts[i])/(ts[i+1]-ts[i]))
    for count in range(scars):
        j=R.choice([0,0,0,4,2,6])
        l=min(.23,U(.05,.23)/length)
        t=U(cap+.01,.99-cap-l)
        side=R.choice([1,-1])
        s=U(.06,.37) if side==1 else U(.63,.94)
        w=U(.008,.017)/(width if j%4==0 else depth)
        uv=chart(m,.11,.014)
        lines=[]
        for u,bias,amp in [(0,0,0),(.37,.019,1),(.56,-.025,.55),(1,.12,0)]:
            q=t+u*l; a,b=basis(q)
            normal=[-b,a,b,-a][j//2]
            aa,bb=along(q,j),along(q,j+1)
            center=s+bias*side
            lines.append([pt(aa.lerp(bb,center+off*w*amp)+normal*(.003+.001*(off==0)),
                             mul(c,shade),0) for off,shade in [(-1,.727),(0,.524),(1.15,1.57)]])
        for i in range(3):
            for j2 in range(2):
                ids=[lines[i][j2],lines[i][j2+1],lines[i+1][j2+1],lines[i+1][j2]]
                cs=[uv(i/3,j2*.5),uv(i/3,(j2+1)*.5),uv((i+1)/3,(j2+1)*.5),uv((i+1)/3,j2*.5)]
                if i==0: del ids[0];del cs[0]
                if i==2: del ids[-1];del cs[-1]
                face(ids,m,cs)
def board(p,q,w,d,*args,axis=Y,**kwargs):
    beam(lambda t:V(p).lerp(V(q),t),axis,w,d,*args,**kwargs)

# ----- Double curved roof, lapped and pinched at the kiln -----
A,D=2.02,1.93
E=2.355
def dip(y):return (1-(y/2.49)**2)
def peak(y):return .18*(-y/2.49)+.014
def roof(x,y):
    x=abs(x)
    return 5.56-1.625*x+.233*x*x-(.229-.056*x)*dip(y)+.065*max(0,(x-2.23)/.32)**2+peak(y)*max(0,1-x/2.02)**1.46
def slate(s,y0,y1,x0,x1):
    drift=U(-.03,.03)
    twist=U(-.025,.025)
    notch=U(-.011,.012)
    wav=U(0,pi*2)
    curve=U(.004,.018)
    tint=mul(clay,U(.755,1.08))
    ch=chart(TILE,U(.46,.82),U(.38,.62))
    grid=[]
    # section rolled over the long corners, subtly bowed face
    shape=[(0,-.052),(.032,-.078),(.5,-.076),(.968,-.078),(1,-.052),
           (1,.024),(.969,.046),(.75,.053),(.5,.055),(.25,.052),(.03,.046),(0,.024)]
    step=[0,.18,.44,.70,.90,.970,1.]
    # x axis downhill, -s*Y upward normal of transverse, CCW viewed from foot
    for t in step:
        r=[]
        for j,(v,h) in enumerate(shape):
            u=v if s>0 else 1-v
            cv=(u-.5)*2
            x=mix(x0,x1,t)+t**3*(drift+twist*cv+notch*max(0,1-abs(cv)*2)
                                 -.024*cv**4+.005*sin(wav+cv*5))
            edge=sat((t-.9)/.10)
            y=mix(y0,y1,u)-cv*(edge**2*.026+.003*cos(wav+7*t))
            n=unit((s*(1.625-.466*x),0,1))
            lift=.017+.149*t+curve*(1-cv*cv)+.006*sin(4*t+9*u+wav)
            h*=.756 if t==1 else 1
            pos=V((s*x,y,roof(x,y)))+n*lift+n.lerp(Z,.903*edge)*h
            col=mul(tint,(.80+.2*t)*U(.95,1.05)*(1.437 if j in (6,10) or t==1 else 1))
            if h<0:col=mul(col,.49)
            r.append(pt(pos,col))
        grid.append(r)
    def uv(i,j):
        v,h=shape[j%len(shape)]
        return ch(.025+.91*step[i]+.34*h,.04+.90*v+.35*h)
    patch(grid,TILE,uv,smooth=.236,wrap=True)
    # Short scuffs along the high lip of each tile. Broken coverage keeps the
    # streak from becoming a drawn outline around every individual shingle.
    scuff=random.Random(len(P)*33)
    for j in range(6,10):
        if scuff.random()>.64: continue
        a,b,c1,d=(P[grid[i][l]] for i,l in [(-2,j),(-2,j+1),(-1,j+1),(-1,j)])
        normal=(b-a).cross(d-a).normalized()
        w=scuff.uniform(.18,.63);offset=scuff.uniform(.064,.37)
        pos=[a.lerp(b,offset),a.lerp(b,offset+w*.54).lerp(d.lerp(c1,offset+w*.62),.35),
             a.lerp(b,offset+w).lerp(d.lerp(c1,offset+w),.71),
             a.lerp(b,offset+w*.28).lerp(d.lerp(c1,offset+w*.28),.738)]
        ids=[pt(p+normal*.0016,(.73,.188,.061),.48) for p in pos]
        face(ids,LIME,[(.676,.776),(.713,.776),(.718,.782),(.68,.79)])
    for i in [0,-1]:
        face(grid[i],TILE,[ch(.955+(h*.62) if i else .04-h*.62,.04+.9*v) for v,h in shape],i==0)
for s in (-1,1):
    # solid roof decking and deep shadow between shingle courses
    rows=[]
    for i,t in enumerate(ticks(16)):
        x=.005+2.51*t
        line=[]
        for v in ticks(10):
            y=(v-.5)*(-s*4.66)
            line.append(pt((s*x,y,roof(x,y)+.018),(.36,.28,.3)))
        rows.append(line)
    ch=chart(TILE,.91,.94)
    patch(rows,TILE,lambda i,j:ch(i/16,j/10),rev=False,smooth=.98)
    lining=[[pt(P[v]-Z*.105,old) for v in row] for row in rows]
    patch(lining,WOOD,lambda i,j:((j/10*.45+.02),.52+i/16*.45),rev=True,smooth=.8)
    edges=[.07,.665,1.275,1.89,2.53]
    for row in range(4):
        count=7 if row%2==0 else 8
        edgesY=[-2.315]+[4.63*(t-.5)+U(-.056,.056) for t in ticks(count)[1:-1]]+[2.315]
        for i in range(count):
            slate(s,edgesY[i],edgesY[i+1],edges[row]-.133 if row else .025,edges[row+1])
    # Eave beam parallel to ridge, tilted slightly out
    beam(lambda t:(s*2.415,mix(-2.36,2.36,t),roof(2.49,mix(-2.36,2.36,t))-.13),
         X,.281,.34,oak,bevel=.055,segments=11,scars=8)
    for sign in (-1,1):
        # Curve the narrow end up like a carved fiddle head
        def profile(t):
            t=1-(1-t)**1.43
            x=.076+2.695*t
            if x<2.28:return V((s*x,sign*E,roof(x,sign*E)-.044))
            f=(x-2.28)/.491
            return V((s*(x-.052*f**4),sign*E,roof(2.28,E)-.078-.268*f+.14*f*f+.31*f**4))
        beam(profile,Y,.399,.33,lightoak,bevel=.058,segments=32,scars=18,
             fluct=lambda t:1.018-.56*sat((t-.795)/.205)**2)
for sign in (-1,1):
    board((0,sign*2.245,4.975+peak(sign*E)),(0,sign*2.245,5.522+peak(sign*E)),.283,.644,oak,bevel=.044,scars=4)

def cap(y0,y1,r0,r1,band=False):
    # arch ring normal to Y. Parametrize CCW in X,Z, outer then inner.
    steps=16
    ks=[0,.21,.8,1] if band else [0,.048,.37,.61,.959,1]
    tube=[]
    col=mul(clay,U(.96,1.08))
    ch=chart(TILE,.56,.71)
    for k in ks:
        row=[]
        y=mix(y0,y1,k)
        edge=k in (0,1)
        r=mix(r0,r1,k)-(.013 if edge else 0)
        for j in range(2*(steps+1)):
            q=j if j<=steps else steps*2+1-j
            angle=.108+(pi-.216)*q/steps
            outer=j<=steps
            rad=r if outer else (r-.087 if band else .272)
            z=5.28-.229*dip(y)+rad*sin(angle)*1.14+peak(y)
            row.append(pt((rad*cos(angle),y,z),mul(col,(1.26 if edge else 1) if outer else .44)))
        tube.append(row)
    def uv(i,j):
        a=j%(2*(steps+1));u=a if a<=steps else steps*2+1-a
        return ch(.07+.87*ks[i]+(.05 if a>steps else 0),u/steps)
    patch(tube,TILE,uv,rev=True,smooth=.78,wrap=True)
    for i in [0,-1]:
        for q in range(steps):
            ix=[q,q+1,2*steps-q,2*steps+1-q]
            face([tube[i][j] for j in ix],TILE,
                 [ch(q/steps,.2),ch((q+1)/steps,.2),ch((q+1)/steps,.32),ch(q/steps,.32)],i!=0)
for i in range(5):
    y=-2.44+.976*i
    cap(y-.016,y+.99,.409,.393)
for i in range(6):
    y=-2.44+.976*i
    d=.106 if i in (0,5) else .075
    cap(y-d,y+d,.467 if d>.08 else .45,.461 if d>.08 else .447,True)


# ----- Plaster infill and joinery -----
door=-.704
win=.996
def shell(side,sign):
    # Rectangular chalk wash with a second chart for the triangular infill.
    a=A if not side else D
    n=(X if side else Y)*sign
    right=Z.cross(n)
    origin=n*(A if side else D)
    def top(x):return roof(A,x) if side else roof(x,D*sign)
    def wallz(x,v):return mix(.28,top(x) if side else 3.148,v)
    rows=[]
    ch=chart(LIME,.956,.745)
    for v in ticks(21):
        row=[]
        for u in ticks(34):
            x=(2*u-1)*a;z=wallz(x,v)
            hue=(1.,.992,.973)
            shade=(1-.37*exp(-(a-abs(x))*5))*(1-.36*exp(-max(0,z-.73)*5))
            shade*=1-.32*exp(-max(0,top(x)-z-.28)*4)
            p=origin+right*x+Z*z
            if sign==-1 and not side:
                shade*=1-.18*exp(-max(0,abs(x-door)-.94)*10)*sat((2.9-z)*2)
                shade*=1-.24*exp(-(abs(x-win)**2*3+((z-1.19)*4)**2))
                d1=sqrt((x-door)**2+max(0,z-2.05)**2)-.935
                d2=max(abs(x-win)-.503,abs(z-1.91)-.558)
                shade*=1-.47*exp(-max(0,min(d1,d2))/.057)
                hue=tint(hue,blend((1,.812,.634),WHITE,sat(d2*4)))
            shade*=1-.41*exp(-max(0,a-abs(x)-.159)*15)
            shade*=1-.295*exp(-max(0,z-.775)*19.)
            row.append(pt(p,mul(hue,shade)))
        rows.append(row)
    patch(rows,LIME,lambda i,j:ch(j/34,i/21),smooth=.95)
    if not side:
        ch=chart(LIME,.91,.593)
        def gable(i,j):
            u=j/20
            return ch(u,(top(a*(2*u-1))-3.148)/2.42*i/5)
        g=[]
        for v in ticks(5):
            row=[]
            for u in ticks(20):
                x=(2*u-1)*a
                z=mix(3.148,top(x),v)
                shade=(1-.27*exp(-abs(x)*4))*(1-.33*v**4)
                row.append(pt(origin+right*x+Z*z,mul(WHITE,shade)))
            g.append(row)
        patch(g,LIME,gable,smooth=.8)
    # Small irregular peeled patches with raised lime lips and warm undercoat.
    sites=([(-1.6,.92,.165),(.16,1.23,.078),(1.68,2.46,.10),(-.8,3.54,.09)]
           if not side and sign<0 else [(-1.42,.91,.21),(-.54,1.04,.128),(.86,2.55,.122),(1.515,1.02,.15),(.33,.89,.098)])
    for x,z,r in sites:
        for u in range(4):
            f=r if u==0 else r*U(.10,.36)
            center=origin+right*(x+(U(-1.35,1.35)*r if u else 0))+Z*(z+(U(-1.14,1.14)*r if u else 0))+n*(.004+u*.0018)
            ch=chart(LIME,f*.56,f*.48)
            boundary=[];lip=[]
            pivot=pt(center,(.675,.506,.374))
            coords=[];extent=U(.52,.92)
            for i in range(16):
                t=i*pi/8; rr=U(.63,1.17)
                dx=rr*cos(t);dy=rr*sin(t)*extent+dx*.37
                dr=(right*dx+Z*dy)*f
                boundary.append(pt(center+dr,(.78,.60,.45)))
                lip.append(pt(center+dr*1.083+n*.0009,mul(WHITE,.81 if sin(t)>.025 else 1.42)))
                coords.append(ch(.5+dx*.43,.5+dy*.36))
            for j in range(16):
                k=(j+1)%16
                face([pivot,boundary[j],boundary[k]],LIME,[ch(.5,.5),coords[j],coords[k]])
                face([boundary[j],lip[j],lip[k],boundary[k]],LIME,
                     [coords[j],(coords[j][0]+.001,coords[j][1]),(coords[k][0]+.001,coords[k][1]),coords[k]])
for sign in (-1,1):
    for side in (False,True):shell(side,sign)
    y=D*sign
    # High tie and central king post
    beam(lambda t:((t-.5)*3.94,y,3.135+.033*sin(pi*t)),Y,.36,.326,oak,
         bevel=.044,segments=11,scars=12)
    board((0,y,3.24),(0,y,5.48+peak(y)),.382,.31,oak,bevel=.042,scars=7,segments=8,
          fluct=lambda t:1-.044*sin(pi*t))
    for side in (-1,1):
        x=side*A
        # posts with flared heels and tenons
        beam(lambda t:(x-.03*side*sin(t*pi),y+.017*sin(t*5),.676+2.408*t),Y,.395,.407,
             oak,bevel=.047,segments=10,scars=10,fluct=lambda t:1.013-.115*sin(t*pi))
        board((x,y,2.328),(x,y,3.088),.442,.565,oak,bevel=.065,segments=4,
              scars=6,fluct=lambda t:.88+.24*sqrt(t))
        beam(lambda t:(x-side*(.053+.373*t),y,2.336+.669*t+.115*sin(pi*t)),
             Y,.153,.214,oak,bevel=.024,segments=7,scars=2)
        beam(lambda t:(x,y-sign*(.055+.451*t),2.301+.599*t+.084*sin(pi*t)),
             X,.174,.234,oak,bevel=.025,segments=7,scars=2)
    beam(lambda t:(sign*A,2*D*(t-.5),2.993-.073*sin(pi*t)),X,.349,.333,oak,
         bevel=.051,segments=9,scars=7)
    for y in [-D,-D*.5,0,D*.5,D]:
        board((sign*1.91,y,2.909),(sign*2.476,y,2.705),.189,.205,sap,bevel=.032,segments=3)

# ----- The mason's work -----
stone_tones=[(1.,.961,.95),(.841,.837,.885),(.759,.766,.88),(.912,.80,.78),(1,.93,.8)]
def block(loc,sz,angle=0,c=None,bevel=.18,rugged=.9,pebble=False):
    c=c or R.choice(stone_tones)
    a,b,h=(l*.5 for l in sz)
    r=min(a,b,h)*bevel
    axisA=V((cos(angle),sin(angle),0));axisB=V((-sin(angle),cos(angle),0))
    origin=V(loc)
    shape=bevelrect(a,b,r*1.23)
    if not pebble:
        for j in (6,4,2,0):
            x1,y1=shape[j]; x2,y2=shape[j+1]
            t=U(.28,.74)
            shape.insert(j+1,(mix(x1,x2,t),mix(y1,y2,t)))
    deviations=[(U(-.397,.397)*r*rugged,U(-.397,.397)*r*rugged,U(-.322,.322)*r*rugged) for p in shape]
    ch=chart(ROCK,U(.64,.958),U(.254,.487))
    base=chart(ROCK,U(.36,.92),U(.36,.78))
    sections=[(-1,.72,.54),(-.57,0,.80),(.45,.07,.96),(1,1.,1.11)] if pebble else [
         (-1,.96,.61),(-1+r/h*.95,.102,.84),(.068,-.079,.97),(1-r/h*1.06,.16,1.24),(1,.938,1.57)]
    rows=[];perim=[0.]
    for j,p in enumerate(shape):
        perim.append(perim[-1]+(V(shape[(j+1)%len(shape)])-V(p)).length)
    for v,cut,bright in sections:
        row=[]
        for j,(x,y) in enumerate(shape):
            dx,dy,dz=deviations[j]
            rr=r*cut*U(.74,1.16)
            mag=rugged*r*.217
            pos=origin+axisA*(x*(1-rr/a)+dx+U(-mag,mag))+axisB*(y*(1-rr/b)+dy+U(-mag,mag))
            pos.z+=v*h+dz+U(-mag,mag)
            row.append(pt(pos,mul(c,bright*U(.92,1.05))))
        rows.append(row)
    def uv(i,j):
        u=perim[j]/perim[-1]
        return ch(1-abs(1-2*u),.5*(sections[i][0]+1))
    patch(rows,ROCK,uv,smooth=.189,wrap=True)
    if not pebble:
        # Mica and pale flake scars along exposed stone arrises
        rng=random.Random(len(P)+7813)
        for j in range(len(shape)):
            if rng.random()>.43:continue
            k=(j+1)%len(shape)
            aa,bb,c1,d=(P[rows[i][l]] for i,l in [(3,j),(3,k),(4,k),(4,j)])
            n=(bb-aa).cross(d-aa).normalized()
            size=rng.uniform(.07,.38)
            pts=[aa.lerp(bb,.02),aa.lerp(bb,size),aa.lerp(c1,size*.516),aa.lerp(d,size*.987)]
            ids=[pt(p+n*.0026,(.585,.471,.395),.571) for p in pts]
            face(ids,LIME,[(.63,.836),(.657,.844),(.651,.836),(.637,.814)])
    for i in [0,-1]:
        center=pt(origin+Z*h*(-1 if i==0 else 1.036),mul(c,.72 if i==0 else 1.1))
        for j,(x,y) in enumerate(shape):
            k=(j+1)%len(shape)
            xx,yy=shape[k]
            face([center,rows[i][j],rows[i][k]],ROCK,[base(.5,.5),base(.5+x*.5/a,.5+y*.5/b),
                base(.5+xx*.5/a,.5+yy*.5/b)],rev=i==0,smooth=.26)
def courses(p,q,n,thick,high=.79):
    left,right=V(p),V(q)
    theta=atan2(right.y-left.y,right.x-left.x)
    dist=(right-left).length
    board((*p,.36),(*q,.36),.696,thick*.596,(.305,.309,.272),ROCK,axis=unit((left.y-right.y,right.x-left.x,0)),bevel=.045,segments=2)
    for layer in range(2):
        count=n+(layer==0)
        order=[0]+[u+U(-.162,.151)/count for u in ticks(count)[1:-1]]+[1]
        for u,v in zip(order,order[1:]):
            p=left.lerp(right,(u+v)*.5)
            z0,z1=(-.069,.412) if layer==0 else (.342,high+U(-.025,.025))
            block((*p,(z0+z1)*.5),((v-u)*dist+.041,thick+U(-.05,.046),z1-z0),
                  theta+U(-.088,.088),bevel=U(.338,.476))
courses((-2.31,-D),(-1.61,-D),1,.56)
courses((.192,-D),(2.32,-D),3,.546)
courses((-2.31,D),(2.31,D),7,.55)
for s in (-1,1):
    courses((s*A,-D+.218),(s*A,D-.208),6,.519)
block((door,-D-.47,.137),(1.698,.897,.361),-.024,(1.,.988,.953),.436,.771)
# Running bond around a dark flue. Stones overlap the roof under the stack.
cx,cy=1.318,1.372
for j in range(5):
    h=.466
    z=3.642+j*.448
    for sign in [-1,1]:
        if j%2:
            loc=(cx+sign*.218,cy,z);sz=(.46,.836,h)
        else:
            loc=(cx,cy+sign*.205,z);sz=(.892,.433,h)
        block(loc,sz,U(-.05,.05),bevel=.34)
for s in (-1,1):
    block((cx,cy+s*.364,5.759),(1.091,.326,.327),U(-.023,.022),
          (.99,.955,.908),.38,.636)
    block((cx+s*.37,cy,5.759),(.351,.454,.334),U(-.016,.016),
          (.93,.891,.89),.36,.8)
board((cx-.30,cy,5.619),(cx+.30,cy,5.619),.134,.611,(.048,.038,.029),ROCK,bevel=.013,segments=1)


# ----- Arched front door and ironwork -----
def extrude(points,y,depth,c,m,rev=False):
    """Convex polygon in the X,Z plane, CCW from the south."""
    rows=[]
    ch=chart(m,.49,.51)
    xs,zs=zip(*points)
    uvs=[ch((x-min(xs))/(max(xs)-min(xs)),(z-min(zs))/(max(zs)-min(zs))) for x,z in points]
    for v in (0,1):
        rows.append([pt((x,y+v*depth,z),c) for x,z in points])
    for i in range(2):face(rows[i],m,uvs,rev^bool(i))
    patch(rows,m,lambda i,j:(uvs[j%len(uvs)][0],uvs[j%len(uvs)][1]+i*.003),not rev,wrap=True)
def lathe(loc,axis,profile,c,m,n=12):
    origin=V(loc); d=unit(axis); a=d.orthogonal().normalized();b=d.cross(a)
    ring=[]
    for h,r in profile:
        ring.append([pt(origin+d*h+(a*cos(v*2*pi)+b*sin(v*2*pi))*r,
                        mul(c,(.8+.2*sin(2*pi*v)))) for v in ticks(n)[:-1]])
    patch(ring,m,lambda i,j:(j/n,i/len(ring)),smooth=.79,wrap=True)
    face(ring[0],m,rev=True);face(ring[-1],m)
def torus(loc,r,rod,c,m):
    origin=V(loc)
    rows=[]
    for t in ticks(24)[:-1]:
        rad=V((cos(t*pi*2),0,sin(t*pi*2)))
        rows.append([pt(origin+rad*(r+rod*cos(2*pi*u))+Y*rod*sin(2*pi*u),c) for u in ticks(10)[:-1]])
    patch(rows+[rows[0]],m,lambda i,j:(j/10,i/24),smooth=.94,wrap=True)
spring=2.05
inner=.677
arch=[(door-inner-.033,.224),(door+inner+.033,.224)]
for u in ticks(30):
    arch.append((door+.710*cos(u*pi),spring+.710*sin(u*pi)))
# Dark rebate makes the gap between the boards read at thumbnail size
extrude(arch,-D-.059,.076,(.091,.065,.057),WOOD)
for j in range(8):
    center=door+(j-3.5)*.168
    zmax=spring+sqrt(.694**2-(abs(center-door)-.075)**2)
    col=mul((.516,.452,.465),U(.79,1.12))
    board((center,-D-.078,.317),(center+U(-.005,.005),-D-.078,zmax),.167,.147,
          col,bevel=.013,segments=8,scars=5,adze=.78)
for s in (-1,1):
    x=door+s*.805
    beam(lambda v:(x+s*.013*sin(v*pi*1.5),-D-.139,.151+1.923*v),
         Y,.282,.315,oak,bevel=.037,segments=9,scars=9,
         fluct=lambda t:1.004+.087*(1-t)**4)
    beam(lambda t:(door+s*.803*cos(t*pi*.5),-D-.14,spring+.78*sin(t*pi*.5)),
         Y,.279,.316,oak,bevel=.035,segments=15,scars=7)
    board((x-.156,-D-.172,spring),(x+.156,-D-.172,spring+.011),.235,.342,
          lightoak,bevel=.03,segments=2,scars=3)
beam(lambda t:(door,-D-.158,2.676+.349*t),Y,.285,.402,lightoak,bevel=.043,segments=4,
     scars=4,fluct=lambda t:.895+.413*t)
iron=(.124,.1,.105)
pin=(.298,.223,.173)
gold=(.986,.468,.078)
for z in (.84,1.944):
    x=door-.576;y=-D-.191
    # Tapered strap and pointed finial
    extrude([(x,z-.087),(x+.557,z-.059),(x+.625,z),(x+.557,z+.059),(x,z+.087)],y-.027,.068,iron,IRON)
    extrude([(x+.517,z),(x+.611,z-.103),(x+.729,z),(x+.611,z+.103)],y-.036,.071,iron,IRON)
    lathe((x,y,z),Z,[(-.166,.063),(-.15,.081),(-.103,.081),(-.098,.071),(.098,.071),(.103,.081),(.15,.081),(.167,.066)],iron,IRON)
    for dx in (.136,.356,.596):
        lathe((x+dx,y-.029,z),-Y,[(0,.033),(.014,.036),(.03,.021)],pin,IRON,10)
x=door+.4;z=1.46
lathe((x,-D-.135,z),-Y,[(-.021,.101),(.043,.128),(.064,.121),(.076,.094)],(.515,.196,.028),BRASS,18)
lathe((x,-D-.203,z),-Y,[(0,.063),(.05,.043),(.09,.064),(.13,.063),(.143,.04)],gold,BRASS,14)
torus((x,-D-.297,z-.145),.148,.035,gold,BRASS)
# ----- The one warm window -----
wz=1.901
board((win-.478,-D-.064,wz),(win+.478,-D-.064,wz),1.014,.14,sap,bevel=.028)
for i in (-1,1):
    for j in (-1,1):
        x=win+.157*i;z=wz+.171*j
        board((x-.144,-D-.14,z),(x+.144,-D-.14,z),.327,.046,(1,.493,.044),FIRE,
              bevel=.011,adze=.12,segments=1)
    board((win+i*.417,-D-.156,wz-.429),(win+i*.417,-D-.156,wz+.448),
          .184,.292,oak,bevel=.023,scars=4)
board((win-.379,-D-.179,wz),(win+.379,-D-.179,wz),.081,.103,
      (.879,.78,.618),bevel=.014,segments=3)
board((win,-D-.182,wz-.391),(win,-D-.182,wz+.402),.081,.096,
      (.886,.794,.65),bevel=.015,segments=3)
board((win-.545,-D-.142,wz+.461),(win+.548,-D-.142,wz+.459),.215,.36,
      oak,bevel=.032,scars=4,segments=4)
board((win-.589,-D-.214,wz-.474),(win+.588,-D-.214,wz-.471),.239,.481,
      lightoak,bevel=.041,scars=6,segments=5)


# Gold-painted edge of the reveal and a graduated amber centre to each light.
for i in (-1,1):
    for j in (-1,1):
        x=win+i*.157
        z=wz+j*.17
        rings=[]
        for scale,shade in [(1,(.313,.086,.003)),(.836,(.973,.309,.018)),(.384,(1.,.865,.125))]:
            rings.append([pt((x+u*.149*scale,-D-.168,z+v*.163*scale),shade,0)
                           for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]])
        patch(rings,FIRE,lambda a,b:(a*.5,b*.25),wrap=True)
        face(rings[-1],FIRE)
    board((win+i*.314,-D-.175,wz-.352),(win+i*.314,-D-.175,wz+.352),
          .034,.032,(.73,.213,.026),LIME,bevel=.005,segments=3)
    board((win-.314,-D-.172,wz+.335*i),(win+.314,-D-.172,wz+.335*i),
          .029,.033,(.748,.23,.04),LIME,bevel=.005,segments=2)

# ----- An eroded island of soil, short moss and curling tufts -----
def ground(x,y):
    return .009+.012*sin(5*x+2*y)+.009*cos(8*y-x)+.008*sin(13*x+4*y)
def soil(x,y):
    lane=sat(2.8*(.936-abs(x-door-.22*(y+D))))*sat(-y-D+.37)
    stain=.5+.19*sin(x*4.3+y*3.1)+.116*cos(y*9-x*5)+.14*sin(x*13+y*14)+U(-.13,.13)
    moss=sat((stain+sat(1.02-max(abs(x)-A,abs(y)-D))*.75-.497)*2.85)*(1-lane*.94)
    contact=1-.61*sat(1.-(max(abs(x)-A,abs(y)-D)-.118)*2.94)
    tone=blend((.511,.357,.227),(.174,.271,.039),moss)
    return mul(tone,U(.74,1.15)*contact)
terrain_start=len(F)
n=112
g=[]
ch=chart(LIME,.96,.95)
angles=[]
for j in range(n):
    t=pi*2*j/n
    r=1/(abs(cos(t))**4.05+abs(sin(t))**4.05)**(1/4.05)
    r*=1+.021*sin(7*t)+.013*sin(18*t+1.2)+U(-.02,.02)
    x=r*2.97*cos(t)
    y=r*(2.97+1.243*sat(-sin(t))**4*exp(-((x+.62)/2.34)**2))*sin(t)
    angles.append((x,y))
for scale in [.36,.58,.655,.693,.721,.753,.78,.802,.84,.867,.89,.921,.947,.97,.989,1.]:
    row=[]
    for j,(x,y) in enumerate(angles):
        q=scale+U(-.007,.007)
        x*=q; y*=q
        z=ground(x,y)-max(0,scale-.955)**2*22+U(-.009,.009)-.075*sat(-y-3.01)
        row.append(pt((x,y,z),soil(x,y)))
    g.append(row)
def grounduv(i,j):
    x,y,z=P[g[i][j%n]]
    return ch(.5+.435*sin(1.83*x),.5+.425*sin(1.76*y))
patch(g,LIME,grounduv,rev=True,smooth=.68,wrap=True)
center=pt((0,0,0),(.078,.063,.034))
for j in range(n):
    face([center,g[0][j],g[0][(j+1)%n]],LIME,[ch(.5,.5),grounduv(0,j),grounduv(0,j+1)])
# Thread a small bevel around the visible lip; no plinth.
ring=[pt((P[i].x*.987,P[i].y*.987,P[i].z-.018),(.19,.099,.051)) for i in g[-1]]
base=pt((0,0,-.169),(.137,.074,.042))
for j in range(n):
    k=(j+1)%n
    face([g[-1][k],g[-1][j],ring[j],ring[k]],LIME,[grounduv(-1,k),grounduv(-1,j),grounduv(-2,j),grounduv(-2,k)])
    face([ring[k],ring[j],base],LIME,[grounduv(-1,k),grounduv(-1,j),ch(.5,.5)])
terrain=BVHTree.FromPolygons(P,F[terrain_start:])
def soil_height(x,y):
    pos,_,_,_=terrain.ray_cast(V((x,y,1)),-Z,1.32)
    return pos.z if pos is not None else None
def tuft(x,y,h,count):
    for j in range(count):
        angle=R.random()*pi*2
        aim=X*cos(angle)+Y*sin(angle)
        side=unit(Z.cross(aim))
        height=h*U(.547,1.196)
        length=height*U(.47,1.27)
        width=height*U(.13,.214)
        origin=V((x,y,0))+aim*U(0,height*.31)
        site=soil_height(origin.x,origin.y)
        if site is None: continue
        origin.z=site-.017
        tint=mul(R.choice([(.414,.592,.063),(.358,.469,.049),(.54,.606,.072),(.289,.464,.047)]),U(.81,1.22))
        bend=U(.01,.59)
        ch=chart(LIME,.188,.186)
        rows=[]
        for u in ([0,.365,.73] if h>.16 else [0,.55]):
            p=origin+aim*(u*u*length)+Z*(u*height*(1.21-bend*u*u))
            w=width*(1.03-u*u)
            rows.append([pt(p+side*k*w+aim*(w*.45*abs(k)),mul(tint,(.46+u*1.38)*(.97 if k else 1.33)),.65)
                         for k in [-1,0,1]])
        tip=pt(origin+aim*length+Z*height*(1.21-bend),mul(tint,1.49))
        for rev in (False,):
            patch(rows,LIME,lambda i,j:ch(j*.5,i/len(rows)),rev,smooth=.45)
            for i in range(2):
                face([rows[-1][i],rows[-1][i+1],tip],LIME,
                     [ch(i*.5,.65),ch((i+1)*.5,.65),ch(.5,1)],rev)
for x,y,h in [(-2.408,-2.18,.371),(-2.,-2.276,.168),(.359,-2.381,.201),(1.878,-2.45,.17),
              (2.354,-2.333,.371),(2.46,-1.226,.179),(2.46,1.778,.389),(-2.391,.749,.296),
              (-2.396,1.801,.256),(1.634,2.351,.293),(-1.418,2.302,.216),(.107,2.335,.192)]:
    tuft(x,y,h,11 if h>.292 else 7)
for _ in range(68):
    x=U(-2.398,2.398)
    if R.random()<.5:p=(R.choice([-1,1])*U(2.278,2.615),x*.897)
    else:p=(x,U(2.263,2.655)*R.choice([-1,1]))
    if p[1]<-D and abs(p[0]-door)<.934:continue
    tuft(*p,U(.054,.143),R.randint(3,5))
for _ in range(37):
    x=U(-2.124,2.124)
    if R.random()<.5:x,y=(R.choice([-1,1])*U(2.266,2.64),x*.917)
    else:y=U(2.38,2.713)*R.choice([-1,1])
    if y<-D and abs(x-door)<1.01:y=U(-3.364,-2.965)
    l=U(.084,.247)
    site=soil_height(x,y)
    if site is None:continue
    block((x,y,site-.013),(l,l*U(.61,1.1),.57*l),U(0,3.14),bevel=.51,rugged=1.1,pebble=True)


# Isolated grass and pebbles along the trodden rim
for x,y,h in [(-1.93,-2.732,.159),(.598,-2.926,.128),(2.197,-2.411,.22),(-2.16,1.987,.201),
              (-1.42,-3.692,.119),(.088,-3.813,.094),(-2.197,-2.53,.123),(2.646,.224,.089),
              (1.72,2.565,.104),(.943,2.77,.091),(-2.32,-.678,.19)]:
    tuft(x,y,h,7)
for x,y in [(-1.56,-3.085),(.537,-3.262),(-2.43,-2.134),(1.937,-2.481),(-1.026,2.621),(.792,2.536)]:
    site=soil_height(x,y)
    if site is None:continue
    block((x,y,site-.008),(.194,.147,.112),U(-.118,.554),bevel=.51,pebble=True)

# ----- Single static mesh, controlled corner normals, baked contact -----
def finish():
    mesh=bpy.data.meshes.new('Bramble End')
    mesh.from_pydata(P,[],F)
    mesh.update()
    assert not mesh.validate(verbose=True), 'Invalid topology'
    obj=bpy.data.objects.new('Bramble End',mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    for m in mats:mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',MAT)
    layer=mesh.uv_layers.new(name='Paint')
    # A short face closing the end of a sweep can be edge-on in its
    # neighbour's chart. Give those faces their own planar UV projection.
    mesh.calc_loop_triangles()
    repair=set()
    for tri in mesh.loop_triangles:
        a,b,c=[V(UV[l]) for l in tri.loops]
        if abs((b-a).cross(c-a))<1.e-9:
            repair.add(tri.polygon_index)
    for i in repair:
        p=mesh.polygons[i]
        k=MAT[i]
        uvcenter=V((.25+.5*(k%2),.75-.5*(k//2))) if k<4 else V((.5,.5))
        x=p.normal.orthogonal().normalized()
        y=p.normal.cross(x)
        extent=max((P[v]-p.center).length for v in p.vertices)
        scale=min(.192/max(1.e-5,extent),.30)
        for l,v in zip(p.loop_indices,p.vertices):
            delta=P[v]-p.center
            UV[l]=uvcenter+V((x.dot(delta),y.dot(delta)))*scale
    layer.data.foreach_set('uv',[v for uv in UV for v in uv])
    normals=[p.normal.copy() for p in mesh.polygons]
    areas=[p.area for p in mesh.polygons]
    links=defaultdict(list)
    for i,faceverts in enumerate(F):
        for v in faceverts:links[v].append(i)
    bvh=BVHTree.FromPolygons(P,F)
    field=mesh.color_attributes.new(name='Patina',type='BYTE_COLOR',domain='POINT')
    mesh.color_attributes.active_color=field
    mesh.color_attributes.render_color_index=0
    # Fixed Fibonacci hemisphere samples, with a short falloff for readable creases.
    dome=[]
    for i in range(18):
        z=(i+.5)/18;a=i*2.39996
        dome.append((sqrt(1-z*z)*cos(a),sqrt(1-z*z)*sin(a),z))
    def contact(j):
        p=P[j]
        if not exposure[j] or not links[j]: return 1.
        n=sum((normals[i]*sqrt(areas[i]) for i in links[j]),V((0,0,0))).normalized()
        if n.length<.5:return 1.
        a=n.orthogonal().normalized();b=n.cross(a)
        o=p+n*.012
        occ=0
        for u,v,w in dome:
            hit,no,index,d=bvh.ray_cast(o,a*u+b*v+n*w,.464)
            if hit is not None and index not in links[j]:
                occ+=(1-d/.464)**1.4
        return 1-.803*exposure[j]*occ/len(dome)
    colors=[]
    for j,c in enumerate(COL):
        ao=contact(j)
        colors.extend([sat(c[0]*ao),sat(c[1]*ao**1.17),sat(c[2]*ao**1.23),1.])
    field.data.foreach_set('color',colors)
    smooth=[]
    for i,f in enumerate(F):
        n=normals[i]
        for v in f:
            ans=V((0,0,0))
            if SHADE[i]:
                for j in links[v]:
                    dp=n.dot(normals[j])
                    if dp>.39:ans+=normals[j]*max(areas[j],.0001)**.24
            smooth.append(n.lerp(ans.normalized(),SHADE[i]).normalized() if ans.length>.00001 else n)
    mesh.polygons.foreach_set('use_smooth',[True]*len(F))
    mesh.normals_split_custom_set(smooth)
    mesh.update()
    print('Vertices/faces/time',len(P),len(F),time.perf_counter()-start)
    dest=os.path.join(FOLDER,'cottage.glb')
    settings={'filepath':dest,'export_format':'GLB','export_yup':True,'export_texcoords':True,
              'export_normals':True,'export_materials':'EXPORT','export_animations':False,'export_vertex_color':'ACTIVE'}
    bpy.ops.export_scene.gltf(**settings)
    with open(dest,'rb') as stream:
        stream.seek(12)
        length,chunk=struct.unpack('<II',stream.read(8))
        doc=json.loads(stream.read(length))
    primitives=doc['meshes'][0]['primitives']
    print('Primitives, embedded textures, bytes',len(primitives),len(doc['images']),os.path.getsize(dest))
    print('First format',primitives[0]['attributes'])
    assert all(set(['TEXCOORD_0','COLOR_0','NORMAL','POSITION'])<=set(p['attributes']) for p in primitives)
    assert len(doc['images'])==1 and 'bufferView' in doc['images'][0]
    assert len(doc['materials'])==len(mats)
    assert sum('baseColorTexture' in m['pbrMetallicRoughness'] for m in doc['materials'])==4
    print('Finished in',time.perf_counter()-start)
finish()

