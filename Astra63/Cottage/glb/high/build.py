"""Briar's Rest. Run under Blender 4.5 with --background --factory-startup -t 2."""
import bpy, os, random
from math import pi, sin, cos, sqrt, exp
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
os.chdir(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(42376)
R=random.uniform
patina=random.Random(729)
rand=patina.uniform
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
def mix(a,b,f): return a+(b-a)*f
def cut(x): return min(1,max(x,0))
def seq(n): return [i/n for i in range(n+1)]
def scale(c,s):
    return tuple(a*s for a in c)
def blend(a,b,s): return tuple(mix(i,j,s) for i,j in zip(a,b))
white=(1,1,1)
oak=(.929,.953,1.03)
clay=(.96,.86,.85)
rock=(.92,.96,1.12)
O,P,T,S,I,B,G=range(7)
atlas=bpy.data.images.load(os.path.abspath('atlas.png'))
materials=[]
for label,rough,metal in [('Honey oak',.76,0),('Limewash',.92,0),('Fire clay',.77,0),('Fieldstone',.91,0),('Blackened iron',.49,.37),('Burnished brass',.32,.46),('Hearthlight',.42,0)]:
    mat=bpy.data.materials.new(label)
    mat.use_nodes=True
    tree=mat.node_tree
    shader=tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=atlas
    tree.links.new(tex.outputs[0],shader.inputs['Base Color'])
    if len(materials)==G:
        shader.inputs['Emission Color'].default_value=(1,.372,.029,1)
        shader.inputs['Emission Strength'].default_value=.86
    materials.append(mat)

verts=[]; faces=[]; cols=[]; uvs=[]; mats=[]; smoothing=[]
def vertex(pos,col=white):
    i=len(verts)
    verts.append(V(pos)); cols.append(col)
    return i
def face(idx,uv,mat,sm=.24,reverse=False):
    if reverse: idx,uv=idx[::-1],uv[::-1]
    faces.append(idx)
    x0,y0=[(0,1),(1,1),(0,0),(1,0),(1,1),(1,1),(1,1)][mat]
    uvs.append([((x0+.011+.978*cut(u))*.5,(y0+.011+.978*cut(v))*.5) for u,v in uv])
    mats.append(mat); smoothing.append(sm)

# Narrow tapered brush marks on the exposed edges. Use the lightest
# pigment in the atlas here so a sun-worn edge can be lighter than oak.
def fleck(a,b,c,d,tint,width,normal):
    u=rand(.04,.58)
    t=rand(.19,.82)
    shift=normal*.0027
    pts=[mix(a,b,u),mix(a,b,u+.35),mix(mix(a,b,u+.35*t),mix(d,c,u+.35*t),width)]
    idx=[vertex(p+shift,tint) for p in pts]
    face(idx,[(.582,.439),(.621,.447),(.604,.455)],P,.0,(b-a).cross(d-a).dot(normal)<0)
# Sweep a hand-hewn section. Unroll grain along the centerline, continuous
# through the bend. Each corner has a separately battered chamfer.
def beam(path,mat=O,col=oak,bevel=.025,cap=None,jitter=.003,span=3.2,sm=.29,cutends=True):
    if cap==None: cap=bevel*.78
    path=[(V(p),a,b) for p,a,b in path]
    flip=path[0][1].cross(path[0][2]).dot(path[1][0]-path[0][0])<0
    if cutends and cap:
        for i,d in [(0,1),(-1,-1)]:
            p,a,b=path[i]
            q,u,v=path[i+d]
            f=min(cap/(q-p).length,.64)
            path[i]=(p,a.normalized()*max(.004,a.length-cap),b.normalized()*max(.004,b.length-cap))
            path.insert(1 if i==0 else -1,(mix(p,q,f),mix(a,u,f),mix(b,v,f)))
    lengths=[0]
    for n in range(1,len(path)): lengths.append(lengths[-1]+(path[n][0]-path[n-1][0]).length)
    ux=min(.982,lengths[-1]/span)
    u0=R(.002,.998-ux)
    if random.random()<.5: u0+=ux; ux*=-1
    A=max(p[1].length for p in path); D=max(p[2].length for p in path)
    vspan=min(.975,3.36*(A+D)/span); v0=R(.003,.997-vspan)
    loops=[]
    for i,(p,a,b) in enumerate(path):
        edge=i in (0,len(path)-1) and cutends
        r=[]; coords=[]
        for j,(h,k) in enumerate([(1,-1),(1,1),(-1,1),(-1,-1)]):
            bevel1=min(bevel*R(.64,1.42),a.length*.65)
            bevel2=min(bevel*R(.66,1.33),b.length*.65)
            corners=[(h*(a.length-bevel1),k*b.length),(h*a.length,k*(b.length-bevel2))]
            for x,y in (corners[::-1] if j%2 else corners):
                v=p+a.normalized()*(x+R(-jitter,jitter))+b.normalized()*(y+R(-jitter,jitter))
                tint=R(.955,1.04)*(1.15 if edge else 1)
                r.append(vertex(v,scale(col,tint))); coords.append((.5+.5*x/A,.5+.5*y/D))

        # Map each flat side at its real width, without stretching bevels.
        dists=[0]
        for j in range(8): dists.append(dists[-1]+(verts[r[(j+1)%8]]-verts[r[j]]).length)
        st=[v0+vspan*d/dists[-1] for d in dists]
        s=u0+ux*lengths[i]/lengths[-1]
        if i==0 or i==len(path)-1:
            face(r,[(.23+x*.23,.26+y*.23) for x,y in coords],mat,sm,flip^(i==0))
        if loops:
            old,last,prev=loops[-1]
            for j in range(8):
                k=(j+1)%8
                face([old[j],old[k],r[k],r[j]],[(prev,last[j]),(prev,last[j+1]),(s,st[j+1]),(s,st[j])],mat,sm,flip)
                if mat==O and bevel>.019 and j%2 and (verts[old[j]]-verts[r[j]]).length>.055:
                    a,b,c,d=[verts[m] for m in (old[j],r[j],r[k],old[k])]
                    normal=((a+b+c+d)*.25-(p+path[i-1][0])*.5).normalized()
                    if rand(0,1)<.29:
                        fleck(a,b,c,d,(.84,.47,.181),rand(.038,.109),normal)
                    if rand(0,1)<.18:
                        fleck(c,d,a,b,(.7,.37,.112),rand(.022,.09),normal)
        loops.append((r,st,s))
def bar(p,q,a,b,n=1,**kw):
    beam([(mix(V(p),V(q),t),a,b) for t in seq(n)],**kw)
def solid(x,y,z,w,d,h,axis=2,**kw):
    ax=[X*w/2,Y*d/2,Z*h/2]; c=V((x,y,z))
    bar(c-ax[axis],c+ax[axis],ax[(axis+1)%3],ax[(axis+2)%3],**kw)
def arc(x,y,z,r,t0,t1,w,d,n,**kw):
    path=[]
    for t in seq(n):
        a=mix(t0,t1,t)
        ray=X*cos(a)+Z*sin(a)
        path.append((V((x,y,z))+r*ray,w*ray/2,Y*d/2))
    beam(path,**kw)

# Irregular octagonal cobbles, including extra facets where corners have flaked.
def block(x,y,z,w,d,h,col=rock,rough=.08,turn=0):
    w*=.5; d*=.5; h*=.5
    tint=scale(col,R(.84,1.1))
    dx,dy=R(-.06,.06)*rough,R(-.06,.06)*rough
    ring=[]
    for j,(a,b) in enumerate([(1,-1),(1,1),(-1,1),(-1,-1)]):
        u=min(.6*w,R(.64,1.52)*rough)
        v=min(.6*d,R(.64,1.52)*rough)
        pts=[(a*(w-u),b*d),(a*w,b*(d-v))]
        ring.extend(pts[::-1] if j%2 else pts)
    u0,v0=R(.36,.64),R(.11,.62)
    flip=random.choice([-1,1])
    for i,(t,inset) in enumerate([(-1,.81),(-.64,0),(.56,0),(1,.84)]):
        r=[]; side=[]; top=[]
        for j,(a,b) in enumerate(ring):
            u=a*(1-inset*min(.38,rough/w)*R(.48,1.36))+R(-.29,.29)*rough
            v=b*(1-inset*min(.38,rough/d)*R(.48,1.36))+R(-.22,.22)*rough
            H=h*t+R(-1,1)*min(.17*h,rough*.46)*(1 if inset else 1.33)
            light=R(.90,1.15)*(1.26 if i==3 else .75 if i==0 else 1)
            r.append(vertex((x+u*cos(turn)-v*sin(turn)+dx*t,y+u*sin(turn)+v*cos(turn)+dy*t,z+H),scale(tint,light)))
            side.append((u0+flip*(u-v)*min(.34/(w+d),1.16),v0+1.03*H+.1))
            top.append((u0+u*min(.33/w,1.17),.5+v*min(.45/d,1.17)))
        if i==0 or i==3: face(r,top,S,.17,i==0)
        if i:
            for j in range(8):
                k=(j+1)%8
                ids=[old[j],old[k],r[k],r[j]]
                tex=[prev[j],prev[k],side[k],side[j]]
                if i==3 and rough>.055 and rand(0,1)<.54:
                    a,b,c,d=[verts[v] for v in ids]
                    fleck(c,d,a,b,(.737,.71,.62),rand(.09,.31),(b-a).cross(c-a).normalized())
                for a,b,c in [(0,1,2),(0,2,3)]: face([ids[a],ids[b],ids[c]],[tex[a],tex[b],tex[c]],S,.26)
        old,prev=r,side

# Surface grids give enough vertices for the contact tones around joinery.
def grid(n,m,fn,mat,reverse=False,sm=.95):
    rows=[]
    for j,t in enumerate(seq(m)):
        row=[]
        for i,s in enumerate(seq(n)):
            p,c,uv=fn(s,t)
            row.append((vertex(p,c),uv))
            if i*j:
                data=[rows[-1][i-1],rows[-1][i],row[i],row[i-1]]
                ids,tx=zip(*data);face(list(ids),list(tx),mat,sm,reverse)
        rows.append(row)
def pitch(x):
    return 4.61-1.53*x+.285*x*x
def rise(y): return .165*(abs(y)/2.03)**2.6
W=1.805; D=1.77
for f in (-1,1):
    def wall(s,t):
        x=(2*s-1)*W
        z=mix(.055,pitch(abs(x))+.093,t)
        u=.01+.98*s
        color=scale(white,R(.966,1.02)*mix(.72,1,cut((z-.42)*2.6)))
        return (x,f*(D+R(-.005,.005)),z),color,(u if f==-1 else 1-u,z/4.91)
    grid(36,34,wall,P,f>0)
    def side(s,t):
        y=mix(-D,D,s)
        z=mix(.08,2.726+rise(y),t)
        return (f*(W+R(-.007,.007)),y,z),scale(white,R(.95,1.02)),(s if f==1 else 1-s,.12+.83*t)
    grid(32,22,side,P,f<0)

# Foundation with staggered courses. Split at the actual door jambs.
door=-.55; fy=-D
for level in range(2):
    z=.142+.309*level
    for f in (-1,1):
        for g in (-1,1):
            block(f*1.72,g*1.684,z,.56,.58,.365,turn=R(-.07,.07))
        def course(start,end,n,front):
            edges=[start]+[mix(start,end,k/n)+R(-.075,.075) for k in range(1,n)]+[end]
            for a,b in zip(edges,edges[1:]):
                center=(a+b)/2; length=b-a+.062
                pos=(center,f*1.75,z+R(-.017,.017),length,.37) if front else (f*1.79,center,z+R(-.017,.017),.38,length)
                block(*pos,R(.328,.387),turn=R(-.048,.048))
        course(-1.42,1.42,5+level,False)
        if f==1: course(-1.47,1.47,5+level,True)
        else:
            course(-1.5,door-.644,1,True)
            course(door+.64,1.49,3-level,True)
# dark lime mortar behind crevices
solid(0,0,.288,3.76,3.685,.561,0,mat=S,col=(.49,.42,.31),bevel=.055)
block(door,-2.032,.117,1.42,.746,.292,(1.592,1.531,1.395),rough=.114)


# Saddle roof, backed by planking and supported by a mortised oak frame.
def slope(x): return -1.53+.57*x
def normal(f,x): return (X*(-f*slope(x))+Z).normalized()
for f in (-1,1):
    # Eave purlin, and fascia on front / rear
    beam([((f*1.894,y,2.645+rise(y)),X*.18,Z*.15) for y in [mix(-2.1,2.1,t) for t in seq(13)]],bevel=.04)
    bar((-1.76,f*D,2.794),(1.76,f*D,2.794),Y*.129,Z*.157,n=14,bevel=.033)
    solid(0,f*D,3.586,.349,.245,1.39,n=7,bevel=.041)
    for g in (-1,1):
        beam([((f*(1.77+.037*cos(2*pi*t)),g*(1.736+.025*cos(2*pi*t)),.567+2.126*t),
                X*(.168+.046*(2*t-1)**4),Y*(.171+.044*(2*t-1)**4)) for t in seq(12)],bevel=.038,jitter=.006)
        solid(1.77*f,g*1.773,2.452,.403,.461,.665,n=3,bevel=.059)
        bar((f*1.371,g*1.782,2.728),(f*1.715,g*1.782,2.131),
            V((f*.076,0,.054)),Y*.089,n=4,bevel=.018)
        bar((f*1.82,g*1.246,2.637),(f*1.82,g*1.688,2.067),
            V((0,g*.075,.061)),X*.078,n=3,bevel=.019)
        # Continue the bargeboards into sculpted, upturned ends.
        path=[]
        for x in [i*.12 for i in range(17)]+[2,2.085,2.155,2.218,2.267,2.304,2.328]:
            h=cut((x-1.94)/.388)
            pz=pitch(x)+rise(2.053)-.127-.036*cut(1-x/1.63)+.382*h**3
            bend=slope(x)+1.89*h*h
            up=V((-f*bend,0,1)).normalized()
            path.append(((x*f,g*2.045,pz),up*(.183+.034*h-.077*h**4),Y*(.164-.042*h**3)))
        beam(path,bevel=.04,jitter=.0065)
    solid(0,f*2.052,4.599,.327,.36,.701,n=4,bevel=.047)
    # Roof lining with closed eaves.
    beam([((f*x,0,pitch(x)-.012),Y*1.968,Z*.059) for x in [2.25*t for t in seq(16)]],
         col=(.31,.23,.18),bevel=.016,jitter=.001)
    # Curved timber sill right beneath the lifted clay lips.
    beam([((f*2.126,y,pitch(2.126)+rise(y)-.001),X*.198,Z*.122)
          for y in [mix(-2.025,2.025,t) for t in seq(16)]],
          col=(.62,.5,.44),bevel=.036,jitter=.004)
    # Add backing below the tiles to follow the curved ridge along Y.
    def sheathing(s,t):
        x=s*2.259
        y=mix(-2.021,2.021,t)
        return (f*x,y,pitch(x)+rise(y)+.051),(.39,.295,.27),(t,s)
    grid(15,10,sheathing,O,f<0)
    # Four overlapping courses. A clay tile is cambered across its face.
    for row in range(4):
        x0=[1.546,.936,.394,.015][row]
        x1=[2.276,1.735,1.104,.518][row]
        N=8
        breaks=[-2.068]+[mix(-2.068,2.068,i/N)+R(-.052,.052)+(.046 if row%2 else -.029) for i in range(1,N)]+[2.068]
        for j,(ya,yb) in enumerate(zip(breaks,breaks[1:])):
            dz=R(-.014,.015)
            xend=x1+R(-.027,.027)
            width=yb-ya
            tilecol=random.choice([(.895,.85,.885),(.965,.97,.92),(.833,.748,.81),(.95,.844,.74)])
            u,v=R(.012,.57),R(.012,.48)

            for k,t in enumerate([0,.27,.56,.83,.953,1]):
                lip=max(0,(t-.953)/.047)
                ring=[]
                # Local (span, thickness), with a rolled bevel at the lip
                for a,b in [(-.447,-1),(.447,-1),(.493,-.53),(.493,.50),(.444,1),(.25,1),(0,1),(-.25,1),(-.444,1),(-.493,.50),(-.493,-.53)]:
                    x=mix(x0,xend,t)-a*a*.075*t**4+R(-.003,.003)
                    y=mix(ya,yb,a+.5)-lip*a*.043
                    z=pitch(x)+rise(y)+.092+.112*t+dz+.036*max(0,(x-2.00)/.28)**3
                    mid=V((f*x,y,z))+normal(f,x)*(.054*b*(1-.41*lip)+a*a*.061)
                    c=scale(tilecol,(1.32 if lip else 1)*R(.964,1.03))
                    ring.append((vertex(mid,c),(u+.37*(a+.5),v+.42*t+.034*b)))
                if k:
                    for m in range(len(ring)):
                        h=(m+1)%len(ring)
                        ids,tx=zip(*[prev[m],prev[h],ring[h],ring[m]])
                        face(list(ids),list(tx),T,.335,f<0)
                if k in (0,5):
                    ids,tx=zip(*ring)
                    face(list(ids),[(U,v+.36+.024*verts[a].z) for a,(U,VV) in zip(ids,tx)],T,.34,(f<0)^(k==0))
                    if k==5:
                        for m in (4,5,6,7):
                            a,b,c,d=[verts[e[0]] for e in (ring[m],ring[m+1],prev[m+1],prev[m])]
                            fleck(a,b,c,d,(.984,.326,.096),rand(.14,.47),normal(f,xend))
                prev=ring
# Saddle beneath the ridge so the end collars never float.
beam([((0,y,4.539+rise(y)),X*.158,Z*.218) for y in [mix(-2.136,2.136,t) for t in seq(18)]],
     bevel=.067,col=(.63,.49,.39),jitter=.002)
# Curved ridge caps and projecting collars, built as bent half-cylinders.
def crown(a,b,radius,base,tint):
    path=[]
    for t in seq(12):
        ang=.095+(pi-.19)*t
        ray=X*cos(ang)+Z*sin(ang)
        y=(a+b)/2
        path.append((V((0,y,base+(rise(a)+rise(b))/2))+ray*radius,
                    ray*.052,V((0,(b-a)*.506,(rise(b)-rise(a))/2))))
    beam(path,mat=T,col=tint,bevel=.017,span=1.87,jitter=.002)
for i in range(5):
    a=-2.156+i*.858
    crown(a,a+.868,.237,4.587,scale(clay,R(.96,1.16)))
for i in range(6):
    a=-2.142+i*.852
    crown(a-.074,a+.077,.274,4.606,clay)
# Chimney masonry with an open sooty flue
chimney_start=len(verts)
cx,cy=1.211,1.315
solid(cx,cy,3.987,.636,.641,1.662,mat=S,col=(.43,.38,.37))
for level in range(5):
    z=3.288+level*.357
    for a in [-1,1]:
        for b in [-1,1]:
            block(cx+a*.193,cy+b*.19,z,.447,.444,.406,scale(rock,1.12),rough=.09,turn=R(-.076,.076))
solid(cx,cy,4.874,.626,.574,.129,mat=S,col=(.07,.061,.053))
for f in [-1,1]:
    block(cx,cy+f*.339,4.995,1.049,.296,.268,rough=.063)
    block(cx+f*.373,cy,4.995,.303,.437,.266,rough=.056)


chimney_end=len(verts)

# Arched entrance, each plank cut into the round head.
spring=1.757
for i in range(8):
    w=1.212/8; x=(i-3.5)*w
    top=spring+sqrt(.61**2-x*x)
    q=R(-.006,.006)
    color=scale((.759,.541,.479),R(.86,1.06))
    def plank(t):
        height=mix(.199,top,t)
        dx=-x/sqrt(.61**2-x*x)
        return (door+x,fy-.083+q,height),V((w*.495,0,t**7*dx*w*.495)),Y*.076
    beam([plank(t) for t in seq(10)],bevel=.012,cap=.009,jitter=.0019,col=color,span=2.85)
solid(door,fy-.044,1.015,1.224,.078,1.635,bevel=.012,col=(.167,.106,.087))
for f in [-1,1]:
    solid(door+f*.711,fy-.115,.89,.24,.285,1.748,n=10,bevel=.031,jitter=.004)
    solid(door+f*.71,fy-.131,spring,.295,.34,.207,0,n=2,bevel=.027)
arc(door,fy-.117,spring,.709,0,pi,.235,.284,28,bevel=.033,jitter=.003)
beam([((door,fy-.138,spring+.566+t*.309),X*(.126+.056*t),Y*.182) for t in seq(3)],bevel=.028)

# Squat hardware with riveted arrow straps and a hinged knocker
def lathe(x,y,z,profile,mat,col,steps=12):
    for j,(depth,r) in enumerate(profile):
        ring=[]
        for i in range(steps):
            a=2*pi*i/steps; c=cos(a); s=sin(a)
            ring.append((vertex((x+c*r,y-depth,z+s*r),col),(.34+c*r,.54+s*r)))
        if j==0 or j==len(profile)-1:
            ids,tx=zip(*ring)
            face(list(ids),list(tx),mat,.55,j==0)
        if j:
            for i in range(steps):
                k=(i+1)%steps
                ids,tx=zip(*[prev[i],prev[k],ring[k],ring[i]])
                face(list(ids),list(tx),mat,.81)
        prev=ring
iron=(.117,.114,.142)
for z in (.696,1.643):
    x=door-.499
    y=fy-.193
    bar((x,y,z),(x+.528,y,z),Y*.03,Z*.059,mat=I,col=iron,bevel=.008,jitter=.0007)
    beam([((x+dx,y,z),Z*r,Y*.032) for dx,r in [(.466,.049),(.528,.092),(.622,.01)]],mat=I,col=iron,bevel=.006,jitter=.0005)
    solid(x,y-.014,z,.102,.102,.276,mat=I,col=iron,bevel=.025)
    for f in [-1,1]:
        solid(x,y-.014,z+f*.104,.122,.127,.058,mat=I,col=scale(iron,1.23),bevel=.016,jitter=.001)
    for dx in (.13,.312,.509):
        lathe(x+dx,y-.027,z,[(0,.027),(.015,.026),(.026,.016)],I,(.214,.216,.242),9)
x,y,z=door+.376,fy-.174,1.237
gold=(1,.524,.097)
lathe(x,y,z,[(-.033,.112),(.018,.116),(.044,.095),(.048,.068)],B,scale(gold,.72),16)
lathe(x,y,z,[(.034,.052),(.114,.054),(.128,.039)],B,gold,12)
for j,t in enumerate(seq(24)):
    a=t*2*pi; ray=X*cos(a)+Z*sin(a)
    center=V((x,y-.079,z-.133))+ray*.134
    ring=[]
    for k in range(8):
        q=k*pi/4
        ring.append((vertex(center+(ray*cos(q)-Y*sin(q))*.029,gold),(.375+t*.221,.433+k*.02)))
    if j:
        for k in range(8):
            l=(k+1)%8
            ids,tx=zip(*[prev[k],ring[k],ring[l],prev[l]])
            face(list(ids),list(tx),B,1)
    prev=ring

# Single recessed, golden four-pane light with a chunky projecting sill
wx,wz=.973,1.716
# Darken the margins of each pane to suggest hot glass inside its rebate.
for ax in (-1,1):
    for az in (-1,1):
        def pane(u,v):
            heat=(sin(pi*u)*sin(pi*v))**.56
            return (wx+ax*.174+(u-.5)*.346,fy-.138,wz+az*.172+(v-.5)*.342),scale((1,.975,.19),.09+.90*heat),(.55+.17*u,.43+.15*v)
        grid(6,6,pane,G)
solid(wx,fy-.061,wz,.761,.087,.736,mat=O,col=(.38,.223,.061),bevel=.016)
for f in (-1,1):
    solid(wx+f*.389,fy-.125,wz,.151,.23,.751,n=4,bevel=.022)
solid(wx,fy-.14,wz+.422,.979,.258,.171,0,n=5,bevel=.027)
solid(wx,fy-.165,wz-.435,1.047,.36,.211,0,n=6,bevel=.036)
solid(wx,fy-.164,wz,.073,.104,.746,n=3,col=(.73,.595,.49),bevel=.012)
solid(wx,fy-.165,wz,.715,.104,.073,0,n=3,col=(.73,.595,.49),bevel=.012)


# Slightly raised earth with patches of moss, worn away into a path.
def groundheight(x,y): return .027+.008*sin(8*x+y)*cos(7*y+x)+.004*cos(19*x+15*y)
def moss(x,y):
    foot=1-cut((max(abs(x),abs(y)) - 1.95)*1.74)
    path=cut((abs(x+.62+.21*sin(y*3))-.46)*2.04) if y<-1.51 else 1
    return cut((.517+.55*foot+.176*sin(x*8-y*4)*cos(y*8.5)+.15*cos(x*5+y*3))*path)
earth=(.615,.399,.245)
green=(.272,.389,.06)
N=114
edges=[]
for k in range(N):
    a=2*pi*k/N
    rad=(abs(cos(a))**3.8+abs(sin(a))**3.8)**(-1/3.8)
    bump=1+.026*sin(7*a+2)+.017*cos(15*a)+R(-.026,.026)
    edges.append((2.626*rad*cos(a)*bump,2.89*rad*sin(a)*bump-.31))
for j,t in enumerate([.38,.58,.66,.7,.739,.77,.8,.83,.86,.89,.92,.95,.98,1,1.001,.978]):
    ring=[]
    for k,(u,v) in enumerate(edges):
        a=2*pi*k/N
        x=u*t; y=v*t
        z=(groundheight(x,y)+R(-.006,.006))*cut((1-t)*12)
        if j>=14: z=-.022-.016*(j-14)
        c=scale(blend(earth,green,cut(moss(x,y)+R(-.38,.25))),R(.59,1.26)*(1 if j<14 else .43))
        ring.append((vertex((x,y,z),c),(.5+x/6.3,.5+y/6.5)))
    if j in (0,15):
        ids,tx=zip(*ring); face(list(ids),list(tx),P,.68,j==15)
    if j:
        for k in range(N):
            l=(k+1)%N
            ids,tx=zip(*[prev[k],ring[k],ring[l],prev[l]])
            face(list(ids),list(tx),P,.81)
    prev=ring

def tuft(x,y,size,count):
    for i in range(count):
        angle=2*pi*i/count+R(-.27,.27)
        reach=V((cos(angle),sin(angle),0))
        across=V((-sin(angle),cos(angle),0))
        root=V((x,y,groundheight(x,y)-.016))+reach*R(.02,.083)
        h=size*R(.47,1.04)
        width=h*R(.143,.274)
        bend=size*R(.22,.8)
        hue=random.choice([(.47,.648,.063),(.633,.739,.085),(.319,.532,.044),(.413,.602,.128)])
        for j,t in enumerate([0,.42,.745,1]):
            p=root+reach*(bend*t**1.6)+Z*h*(t+.146*sin(t*pi))
            c=scale(hue,mix(.43,1.42,t))
            ring=[]
            for a in [-1,0,1]:
                b=width*(1-.977*t**2)
                ring.append((vertex(p+across*(a*b)+reach*(abs(a)*b*.39),scale(c,.833 if a==1 else 1)),(.422+t*.21,.481+.024*a)))
            if j:
                for q in range(2):
                    ids,tx=zip(*[prev[q],prev[q+1],ring[q+1],ring[q]])
                    face(list(ids),list(tx),P,.13)
            prev=ring
for x,y,h in [(-2.1,-1.965,.347),(1.78,-2.109,.343),(.356,-2.143,.196),(2.086,1.783,.378),(-1.641,2.163,.252),(.898,2.143,.319),(-2.179,.621,.338),(2.129,-.88,.238),(-1.618,-2.065,.172)]:
    tuft(x,y,h,11)
for k in range(47):
    x,y=random.choice(edges)
    t=R(.771,.888)
    if moss(x*t,y*t)>.46: tuft(x*t,y*t,R(.064,.141),6)
# Small scumbles of lichen and earth break up the bare path.
for k in range(870):
    a=patina.randrange(N)
    u,v=edges[a]
    t=rand(.689,.944)
    x,y=u*t,v*t
    if max(abs(x),abs(y))<1.934: continue
    z=groundheight(x,y)+rand(.001,.007)
    c=scale(blend(earth,green,cut(moss(x,y)+rand(-.41,.46))),rand(.4,1.31))
    axis=V((rand(.009,.051),rand(-.032,.032),0))
    axis2=V((-axis.y,axis.x,0))*rand(.19,.83)
    center=V((x,y,z))
    idx=[vertex(center+a*axis+b*axis2,c) for a,b in ((-1,0),(.31,-1),(1,0),(.168,.84))]
    face(idx,[(.51,.51),(.52,.50),(.53,.51),(.52,.52)],P,.01)
for k in range(41):
    x,y=random.choice(edges); t=R(.76,.94)
    r=R(.046,.131)
    block(x*t,y*t,.018,r*1.28,r,r*.74,scale(rock,1.17),r*.24,R(-2,2))

# The front gable is deliberately prouder than the back. Bend the entire 
# roof assembly together, keeping the chimney courses horizontal.
for i,p in enumerate(verts):
    if not chimney_start<=i<chimney_end:
        p.z+=cut((p.z-2.78)/1.9)*(.287-.735*cut((p.y+2.11)/4.22))
# Offline ray visibility, blended into hand-painted tones. This keeps
# the depth of the recesses on viewers without ambient occlusion.
mesh=bpy.data.meshes.new('Briar cottage')
mesh.from_pydata(verts,[],faces)
for m in materials: mesh.materials.append(m)
mesh.polygons.foreach_set('material_index',mats)
mesh.update()
assert not mesh.validate(verbose=True), 'Invalid surface'
uv=mesh.uv_layers.new(name='Brushwork')
uv.data.foreach_set('uv',[c for poly in uvs for pair in poly for c in pair])
mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
mesh.update()
print('Baking',len(verts),'vertices',len(faces),'faces',flush=True)
tree=BVHTree.FromPolygons(verts,faces)
directions=[]
for k in range(24):
    z=(k+.5)/24
    a=k*2.399963
    directions.append(V((cos(a)*sqrt(1-z*z),sin(a)*sqrt(1-z*z),z)))
attr=mesh.color_attributes.new('Glaze',type='BYTE_COLOR',domain='POINT')
mesh.color_attributes.active_color=attr
data=[]
for i,p in enumerate(verts):
    n=mesh.vertices[i].normal.copy()
    ray=n.orthogonal().normalized()
    axis=n.cross(ray)
    occlusion=0
    for d in directions:
        hit=tree.ray_cast(p+n*.006,ray*d.x+axis*d.y+n*d.z,.462)[3]
        if hit!=None: occlusion+=(1-hit/.462)
    occ=occlusion/len(directions)
    ambient=1-.86*occ
    r,g,b=cols[i]
    data.extend((cut(r*ambient),cut(g*ambient**1.23),cut(b*ambient**1.34),1))
attr.data.foreach_set('color',data)
# A small amount of smoothing leaves the hand-cut facets visible.
normals=[]
vnorm=[v.normal.copy() for v in mesh.vertices]
for poly,sm in zip(mesh.polygons,smoothing):
    n=poly.normal.copy()
    for i in poly.vertices:
        normals.append(mix(n,vnorm[i],sm).normalized() if n.length>.01 else vnorm[i])
mesh.normals_split_custom_set(normals)
mesh.update()
obj=bpy.data.objects.new('Briar cottage',mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('cottage.glb'),export_format='GLB',
    export_vertex_color='ACTIVE',export_normals=True,export_texcoords=True,export_image_format='AUTO',
    export_yup=True,export_animations=False,export_cameras=False,export_lights=False)


# Blender may emit one glTF texture record per material despite all the
# samplers and images being identical. Share one record in the runtime asset.
import json, struct
with open('cottage.glb','rb') as f: raw=f.read()
size=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+size])
tail=raw[20+size:]
assert len(doc['images'])==1 and 'uri' not in doc['buffers'][0]
assert all(tex==doc['textures'][0] for tex in doc['textures'])
doc['textures']=doc['textures'][:1]
for material in doc['materials']:
    material['pbrMetallicRoughness']['baseColorTexture']['index']=0
header=json.dumps(doc,separators=(',',':')).encode('utf8')
header+=b' '*(-len(header)%4)
with open('cottage.glb','wb') as f:
    f.write(struct.pack('<4sIII4s',b'glTF',2,20+len(header)+len(tail),len(header),b'JSON'))
    f.write(header)
    f.write(tail)

