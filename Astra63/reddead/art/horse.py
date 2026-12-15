"""Mercy Creek • Rigged dapple grey. Blender 5.2 --background --factory-startup -t 3 -P art/horse.py"""
import bpy, sys, random
from pathlib import Path
from math import sin, cos, tau, pi, copysign
from mathutils import Vector as V, Euler, noise
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'art'))
random.seed(1894)
rng=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[]; colors=[]; skin=[]; faces=[]; groups={}; surfaces=[]
volumes=set()
lock=False
def lin(c):
    if type(c)!=str:return c
    h=c.lstrip('#')
    return [(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]
def blenderpos(p):
    x,y,z=p
    return x,-z,y
def put(p,color,bone):
    p=V(p)
    if color is coat:volumes.add(len(verts))
    verts.append(blenderpos(p))
    colors.append(lin(color(p) if callable(color) else color))
    w=bone(p) if callable(bone) else bone
    skin.append({w:1} if type(w)==str else w)
    # A compact material ID independent of the actual coat/stripe colour.
    # Separate the hair from the brass and tack even in the dark bay variant.
    if color is coat or color in ('#e7dfd1','#6d6964'): kind=1
    elif color=='#26150f':kind=9
    elif lock: kind=2 if p.z<0 else 3
    elif color in ('#bd8e4f','#b58848','#dfba78','#877057'):kind=4
    elif type(w)==str and w.startswith('lid'):kind=5
    elif color in ('#584c40','#302925'):kind=6
    elif color in ('#c7ae83','#283639','#6c3027','#89332a','#b39a73') or getattr(color,'wool',False):kind=7
    elif color in ('#53433d','#75675d','#1e1817'):kind=8
    else:kind=0
    surfaces.append(kind)
def joint(name,pos,parent='body'):groups[name]=(pos,parent)
joint('body',(0,1.2,0),None)
joint('tag',(-.39,1.28,.56))
joint('neck',(0,1.36,-.56))
joint('head',(0,1.907,-1.116),'neck')
joint('tail',(0,1.497,.89))
joint('tuft',(0,1.289,1.082),'tail')
joint('swing',(0,.951,1.109),'tuft')
joint('ends',(0,.596,1.145),'swing')
def hull(rows,color,bone,flip=False):
    base=len(verts)
    n=len(rows[0])
    for j,row in enumerate(rows):
        for p in row:
            put(p,color,bone)
            # The low bits identify rings on an individual guide lock.
            # The runtime expands these into finer, bone-weighted strands.
            if lock and n<=4:surfaces[-1]+=(j+1)/64
    for j in range(len(rows)-1):
        a=base+j*n
        for i in range(n):
            k=(i+1)%n
            f=[a+i,a+k,a+k+n,a+i+n]
            faces.append(f[::-1] if flip else f)
    for i in (0,len(rows)-1):
        edge=[base+i*n+k for k in range(n)]
        faces.append(edge[::-1] if (i==0)!=flip else edge)
def circle(n,p=1):
    pts=[]
    for i in range(n):
        a=i*tau/n
        pts.append((copysign(abs(cos(a))**p,cos(a)),copysign(abs(sin(a))**p,sin(a))))
    return pts
def ell(center,radii,color,bone='body',n=10,rings=6,rot=(0,0,0)):
    m=Euler(rot).to_matrix()
    circ=circle(n); rows=[]
    for i in range(rings):
        a=pi*((i+.075)/(rings-.85)-.5)
        rows.append([V(center)+m@V((radii[0]*cos(a)*u,radii[1]*cos(a)*v,radii[2]*sin(a))) for u,v in circ])
    hull(rows,color,bone)
def loft(rows,color,bone='body',n=16,axis='z',power=1.0):
    i='xyz'.index(axis)
    rev=(rows[-1][i]<rows[0][i])!=(i==1)
    circ=circle(n,power)
    rings=[]
    for x,y,z,a,b in rows:
        rings.append([((x,y+a*u,z+b*v),(x+a*u,y,z+b*v),(x+a*u,y+b*v,z))[i] for u,v in circ])
    hull(rings,color,bone,rev)
def box(center,size,color,bone='body',bevel=.01):
    a,b,c=[r*.5 for r in size];h=min(a*.6,b*.6,c*.6,bevel)
    x,y,z=center
    loft([(x,y,z+d,cx,cy) for d,cx,cy in ((-c,a-h,b-h),(-c+h,a,b),(c-h,a,b),(c,a-h,b-h))],color,bone,n=8,power=.086)
def tube(points,radius,color,bone='body',n=6):
    pts=list(map(V,points))
    rings=[]; circ=circle(n); tangent=None
    for i,p in enumerate(pts):
        r=radius[i] if isinstance(radius,(tuple,list)) else radius
        d=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
        if not tangent:tangent=d.orthogonal().normalized()
        b=d.cross(tangent).normalized()
        tangent=b.cross(d)
        rings.append([p+r*(u*tangent+v*b) for u,v in circ])
    hull(rings,color,bone)
def clamp(x):return max(0,min(1,x))
def blend(a,b,f):
    f=clamp(f)
    return {a:1-f,b:f}
def interp(rows,s=3):
    xx=[rows[0]]+rows+[rows[-1]]
    out=[]
    for i in range(1,len(xx)-2):
        for j in range(s):
            t=j/s
            out.append(tuple(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a))) for a,b,c,d in zip(*xx[i-1:i+3])))
    return out+[rows[-1]]

def strap(path,side,color,width,wrap=False):
    # A rolled edge and two fine waxed linen seams follow the same curved
    # leather blank. Transport its cross section around the cheek and nose.
    points=[V(p) for p in interp(path,5)]
    rings=[]
    edge=[[],[]]
    seams=[[],[]]
    shape=circle(12,.425)
    for i,p in enumerate(points):
        axis=(points[min(len(points)-1,i+1)]-points[max(0,i-1)]).normalized()
        if wrap:
            n=axis.cross(V((0,1,0))).normalized()*side
        else:
            radial=V((side,0,-.044))
            n=(radial-axis*axis.dot(radial)).normalized()
        w=axis.cross(n)
        height=.0064 if wrap else .0055
        rings.append([p+n*(u*height)+w*(v*width) for u,v in shape])
        for j,s in enumerate((-1,1)):
            edge[j].append(p+w*(width*s)+n*.0021)
            seams[j].append(p+w*(width*s*.728)+n*height)
    hull(rings,color,'head')
    for bevel,stitch in zip(edge,seams):
        tube(bevel,.0017,'#673724','head',5)
        for a,b in zip(stitch,stitch[1:]):
            count=max(1,round((b-a).length/.0093))
            for j in range(count):
                tube([a.lerp(b,(j+.094)/count),a.lerp(b,(j+.82)/count)],.00079,'#c7ae83','head',4)

def coat(p):
    x,y,z=p
    q=V((x,y*.95,z*.96))
    light=.388+.218*noise.noise(q*4)+.061*noise.noise(q*17)+rng(-.011,.011)
    # Soot and iron grey along the dorsal stripe, liver and shoulders
    light*=1-.32*clamp(1-abs(x)*3)*clamp((y-1.33)*4)
    light*=1-.32*clamp(1-abs(x)*4)*clamp((z-.77)*5)
    light*=1-.21*clamp((-z-.62)*2)
    light*=.44+.56*clamp((y-.81)*1.6)
    light*=1-.72*clamp((-z-1.3)*5)
    # Softer winter coat on the rear legs
    light*=.38+.62*clamp((y-.35)*2.4)
    if y<.34+noise.noise(q*9)*.05 and (x>0)==(z<0):light=.64
    return (light*.968,light*.936,light*.89)
hair='#272321'; hide='#41221a'; brass='#bd8e4f'; saddle='#623b26'
# Barrel, croup, shoulder and poll
loft(interp([(0,1.24,-.91,.035,.058),(0,1.24,-.864,.153,.203),(0,1.25,-.79,.23,.279),
 (0,1.245,-.695,.28,.325),(0,1.25,-.55,.304,.368),(0,1.22,-.43,.328,.38),(0,1.191,-.215,.347,.365),
 (0,1.182,.07,.355,.35),(0,1.21,.34,.318,.335),(0,1.255,.54,.34,.355),
 (0,1.255,.695,.342,.357),(0,1.262,.803,.303,.321),(0,1.263,.924,.219,.244),
 (0,1.25,.974,.135,.162),(0,1.25,1.004,.028,.028)],4),coat,n=36)
loft(interp([(0,1.11,-.699,.119,.19),(0,1.259,-.665,.235,.275),
 (0,1.39,-.66,.239,.311),(0,1.54,-.72,.205,.309),(0,1.708,-.84,.155,.253),
 (0,1.822,-.941,.133,.201),(0,1.945,-1.043,.12,.151),(0,2.012,-1.11,.097,.124),
 (0,2.035,-1.139,.064,.083)],3),coat,lambda p:blend('body','neck',(p.y-1.14)*2.1+(-.64-p.z)*.86),axis='y',n=26)
# Profile from upper skull to lips
loft(interp([(0,2.035,-1.163,.035,.05),(0,2.008,-1.18,.088,.11),
 (0,1.948,-1.205,.125,.154),(0,1.877,-1.23,.134,.168),(0,1.812,-1.251,.13,.168),
 (0,1.766,-1.263,.121,.159),(0,1.705,-1.31,.102,.14),(0,1.663,-1.35,.093,.119),
 (0,1.584,-1.405,.084,.095),(0,1.546,-1.427,.088,.106),(0,1.507,-1.446,.101,.117),
 (0,1.473,-1.456,.096,.117),(0,1.455,-1.463,.087,.107),(0,1.438,-1.466,.085,.106),
 (0,1.417,-1.468,.077,.091),(0,1.402,-1.461,.058,.068),(0,1.395,-1.46,.022,.02)],
 3),coat,'head',axis='y',n=36)
# The white blaze is pigment in the hair, evaluated on the skull in bind space.
for s,side in [(-1,'L'),(1,'R')]:
    joint('ear'+side,(s*.067,1.988,-1.13),'head')
    joint('grip'+side,(s*.10,1.975,-.4))
    joint('lid'+side,(s*.134,1.873,-1.3),'head')
    joint('nose'+side,(s*.08,1.505,-1.503),'head')
    ear='ear'+side
    def pinna(u,t):
        x=.061+.062*t
        y=1.97+.199*t
        z=-1.129-.042*t*t
        w=.037*(1.-t**3.14)+.007*sin(pi*t)+.001
        h=.042*(1.-t**2.76)+.002
        bowl=.034*max(0,-sin(u))**4*sin(pi*t)**1.56
        return (s*(x+w*cos(u)),y,z+h*sin(u)+bowl)
    hull([[pinna(tau*i/24,j/14) for i in range(24)] for j in range(15)],
          '#6d6964',ear,flip=s>0)
    inner=[]
    for j in range(12):
        t=.232+.681*j/11
        width=.184+.92*sin(pi*j/11)**.62
        row=[]
        for k in range(16):
            a=k*pi/8
            x,y,z=pinna(1.5*pi+cos(a)*width,t)
            row.append((x,y,z-.0017-.00084*sin(a)))
        inner.append(row)
    hull(inner,'#53433d',ear,flip=s>0)
    for sign in [-1,1]:
        tube([pinna(1.5*pi+sign*1.14,.205+.77*j/12) for j in range(13)],
             [.0031*(1.-.67*j/12) for j in range(13)],'#6d6964',ear,6)
        for j in range(32):
            t=.232+.671*(j+.48*sin(j*3.2))/32
            x,y,z=pinna(1.5*pi+sign*(.91+.15*sin(j*2)),t)
            dx=-sign*s*(.011+.005*sin(j*2.15))*(1-t*t)
            tube([(x,y,z-.002),(x+.56*dx,y+.005,z-.005),(x+dx,y+.012,z-.006)],
                 [.00086,.00057,.00011],'#947b68',ear,3)
    # Jaw arch, orbital socket, wet eyelid, highlights
    def eye(u,r=1.):
        q=cos(u)
        z=-1.302+.035*q*r
        y=1.875+.007*q*r+sin(u)*(.020 if sin(u)>0 else .015)*(.81+.19*(1-abs(q)**2))*r
        x=.121+.014*q*r+.0126*(1-r*r)-.002*q*q*r
        return (s*x,y,z)
    # Convex cornea bounded by the tear line, with an angled almond profile.
    hull([[eye(i*tau/36,j/11) for i in range(36)] for j in range(1,13)],
         '#26150f','lid'+side,flip=s<0)
    tube([eye(i*tau/36) for i in range(37)],.00265,'#34211c','lid'+side,8)
    for k,sign in enumerate([-1,1]):
        path=[eye(sign*pi*i/16,1.133) for i in range(17)]
        tube(path,[(.0031+.002*sin(i*pi/16))*(.75+.32*k) for i in range(17)],
             '#5b4940','lid'+side,8)
    for i in range(23):
        q=i/22
        x,y,z=eye(.24+q*2.43)
        length=.013+.003*sin(2.45*i)
        tube([(x,y,z),(x+s*.008,y+.003,z+.001),(x+s*length,y+.006,z+.006-.005*q)],
            [.00081,.00053,.00012],hair,'lid'+side,3)
    for i in range(19):
        # Short curved sensory hairs around each side of the muzzle.
        q=i/18
        x=.027+.051*q
        y=1.445+.009*cos(3.73*i)
        z=-1.546+.072*q
        tube([(s*x,y,z),(s*(x+.012),y-.007,z-.014),(s*(x+.017+.006*sin(i)),y-.017,z-.021-.01*cos(i))],
             [.00078,.00056,.0001],'#947b68','head',3)
    # Bridle
    path=[(s*.063,2.021,-1.065),(s*.128,1.938,-1.135),(s*.149,1.808,-1.21),(s*.121,1.726,-1.306),
          (s*.096,1.623,-1.391),(s*.11,1.53,-1.445),(s*.097,1.479,-1.449)]
    strap(path,s,hide,.0147)
    strap([(s*.134,1.941,-1.139),(s*.129,1.943,-1.218),(s*.109,1.942,-1.298),
           (s*.053,1.934,-1.359),(0,1.929,-1.37)],s,saddle,.016,True)
    strap([(s*.104,1.566,-1.415),(s*.072,1.572,-1.475),(s*.044,1.582,-1.493),
           (0,1.586,-1.504)],s,hide,.0178,True)
    for j,(x,y,z) in enumerate(path[1:4]):
        radius=.022 if not j else .013
        ell((x+s*.007,y,z),(.0054,radius,radius),brass,'head',16,5)
        tube([(x+s*.012,y+radius*.77*u,z+radius*.77*v) for u,v in circle(20)+[(1,0)]],
             .0013,'#dfba78','head',5)
        ell((x+s*.0118,y,z),(.0034,radius*.5,radius*.5),'#4c291b','head',10,5)
        ell((x+s*.0149,y,z),(.0019,.0038,.0038),brass,'head',9,4)
    tube([(s*.097,1.454+.031*u,-1.448+.031*v) for u,v in circle(24)+[(1,0)]],.0047,brass,'head',8)
    # The rein lengths can follow the bit and hands independently when drinking.
    tube(interp([(s*.098,1.454,-1.448),(s*.169,1.511,-1.339),(s*.242,1.6,-1.121),(s*.271,1.702,-.931),
          (s*.260,1.803,-.757),(s*.177,1.922,-.49),(s*.10,1.975,-.40)]),.009,hide,
          lambda p:blend('grip'+side,'head',(-p.z-.42)*.987))

# Synovial pivots. Smooth skinned joint weights, asymmetric proportions.
for s,side in [(-1,'L'),(1,'R')]:
    for fore in (True,False):
        limb=('F' if fore else 'H')+side
        x=s*(.159 if fore else .173)
        pivots=[(1.325,-.653),(.879,-.49),(.514,-.601),(.18,-.583)] if fore else [(1.35,.658),(.889,.418),(.558,.718),(.18,.672)]
        chain=['body']
        for i,(y,z) in enumerate(pivots):
            chain.append(limb+str(i))
            joint(chain[-1],(x,y,z),chain[-2])
        def weight(p):
            y=p.y
            if y>=pivots[0][0]-.20:return blend('body',chain[1],(1.53-y)/.44)
            for j in range(1,4):
                h0=pivots[j][0]
                w=(.20,.135,.078)[j-1]
                if y>h0-w:return blend(chain[j],chain[j+1],.5+(h0-y)/(2*w))
            return chain[4]
        profiles=[
          (1.574,-.435,.035,.082),(1.48,-.497,.106,.147),(1.38,-.568,.14,.189),
          (1.257,-.614,.153,.216),(1.145,-.612,.15,.20),(1.018,-.562,.134,.158),
          (.918,-.537,.115,.151),(.838,-.547,.096,.111),(.74,-.565,.078,.092),(.647,-.594,.058,.068),
          (.576,-.599,.049,.056),(.52,-.60,.054,.062),(.478,-.596,.048,.059),(.397,-.589,.034,.047),
          (.287,-.583,.034,.042),(.225,-.58,.037,.045),(.178,-.581,.047,.053),(.135,-.612,.043,.049),(.077,-.655,.054,.061)
        ] if fore else [
          (1.525,.618,.041,.079),(1.469,.64,.087,.134),(1.402,.65,.129,.219),
          (1.285,.653,.17,.291),(1.153,.637,.173,.295),(1.033,.608,.163,.285),
          (.935,.574,.137,.237),(.862,.557,.117,.18),(.772,.602,.097,.143),
          (.674,.663,.071,.114),(.595,.715,.054,.09),(.531,.72,.055,.075),(.469,.705,.043,.057),
          (.323,.681,.038,.048),(.254,.672,.037,.044),(.189,.672,.047,.056),(.142,.643,.04,.05),(.077,.606,.055,.063)
        ]
        loft(interp([(x,y,z,r,rz) for y,z,r,rz in profiles],3),coat,weight,n=16,axis='y')
        hoofz=-.644 if fore else .616
        loft([(x,.12,hoofz+.012,.044,.046),(x,.095,hoofz,.054,.061),(x,.072,hoofz-.008,.056,.066),
          (x,.017,hoofz-.026,.067,.081),(x,.009,hoofz-.026,.067,.081)],'#584c40',chain[-1],14,'y',.84)
        loft([(x,.018,hoofz-.026,.068,.082),(x,.002,hoofz-.026,.065,.081)],'#302925',chain[-1],14,'y',.83)
# The locks follow the raised crest, flow over each shoulder and taper to wisps.
lock=True
def manebind(p):
    return blend('body','neck',(p.y-1.14)*2.1+(-.64-p.z)*.86)
for j in range(6):
    a=(j+.5)/7.5
    joint('crest'+str(j),(0,2.024-.411*a**1.77,-1.09+.62*a),'neck')
loft(interp([(0,2,-1.122,.028,.03),(0,1.99,-.998,.056,.066),
   (0,1.928,-.821,.061,.083),(0,1.817,-.698,.071,.079),
   (0,1.677,-.562,.061,.066),(0,1.569,-.449,.023,.025)],4),
   '#292220',manebind,n=10)
for i in range(310):
    a=rng(.006,.99)
    s=(-1,1)[i%2]
    z=-1.09+.62*a
    y=2.024-.411*a**1.77
    x=.067+.084*a
    l=(.227+.048*sin(36*a)+rng(-.069,.091))*(1.136 if s<0 else .89)
    spread=rng(-.042,.046)
    bend=.021*sin(a*49)+spread
    path=[(0,y-.054,z),(s*.036,y+.027,z+.017),(s*x,y+.013,z+.048),
          (s*(x+.047+.27*bend),y-l*.37,z+.088+bend),
          (s*(x+.067+.49*bend),y-l*.73,z+.134+spread+.021*cos(37*a)),
          (s*(x+.084+.66*spread),y-l,z+.177+.82*bend+.018*sin(24*a))]
    w=rng(.004,.0107) if i<170 else rng(.001,.0034)
    c=rng(.011,.046)
    def maneweight(p):
        if a>.8:return manebind(p)
        return blend('neck','crest'+str(int(a*7.5)),(y-p.y)*10+.1)
    tube(interp(path,2),[w*.7,w*.9,w,w,w,w*.92,w*.78,w*.61,w*.38,w*.21,.00012],(c*1.19,c*.942,c*.782),maneweight,4 if i<170 else 3)
for i in range(27):
    s=rng(-1,1)
    path=[(s*.043,2.01,-1.147),(s*.052,2.04,-1.222),(s*.055,2,-1.326),(s*.078,1.946,-1.369),(s*.09,rng(1.80,1.929),-1.406)]
    c=rng(.016,.066)
    tube(interp(path,2),[.01,.011,.013,.013,.012,.01,.008,.005,.0005],(c*1.14,c*.914,c*.776),'head',4)
# Tail. Fine individual wisps surround a continuous dark undercoat.
def tailbind(p):
    if p.y>1.16:return blend('tail','tuft',(1.46-p.y)/.30)
    if p.y>.775:return blend('tuft','swing',(1.16-p.y)/.385)
    return blend('swing','ends',(.775-p.y)/.326)
loft(interp([(0,1.498,.914,.042,.046),(0,1.441,.984,.061,.071),
   (0,1.327,1.042,.07,.063),(.014,1.10,1.086,.084,.064),(.03,.872,1.118,.071,.059),
   (.012,.69,1.12,.063,.051),(-.016,.46,1.10,.042,.03),(-.017,.322,1.137,.002,.002)],3),
   '#292421',tailbind,12,axis='y')
for i in range(195):
    phi=i*2.39996
    r=rng(.75,1.22) if i<119 else rng(1.05,1.33)
    x=r*cos(phi)
    z=r*sin(phi)
    l=rng(.204,.526)
    if i%5==0:l=rng(.38,.95)
    weight=rng(.0036,.009) if i<119 else rng(.001,.0025)
    phase=rng(0,tau)
    offset=rng(-.044,.044)
    pts=[(x*.028,1.516+.023*z,.84),
        (x*.046,1.472+.038*z,.951+.009*z),(x*.061,1.428+.043*z,1.014+.026*z)]
    radii=[weight*.6,weight*.95,weight]
    for j in range(15):
        f=j/14
        y=1.347-(1.347-l)*f
        wave=.5+.5*cos(7*y+phase)
        px=x*(.079+.018*sin(5*f)+.009*wave)+.031*sin((1.35-y)*5) + .02*sin(9*y+phase) + f*f*offset
        pz=1.026+.09*clamp((1.37-y)*3.1)+.02*sin(y*9+phase)+z*(.064-.022*f)+.05*f**3
        pts.append((px,y,pz))
        radii.append(weight*(1.26-.2*wave)*(1-.98*f**3))
    c=rng(.014,.06)
    # Interpolate the bend at the dock so the long silhouette stays soft.
    first=interp(pts[:5],3)[:-1]
    tube(first+pts[4:],[weight*min(1.,.56+.081*k) for k in range(len(first))]+radii[4:],
         (c*1.14,c*.937,c*.782),tailbind,4 if i<119 else 3)
lock=False
import horse_tack
horse_tack.build(ell,tube,loft,box)
from equine import fuse_coat
fuse_coat(verts,faces,colors,skin,surfaces,volumes,coat)
# Build mesh, skin, rig and save the editable object
me=bpy.data.meshes.new('Clove')
me.from_pydata(verts,[],faces)
me.validate()
me.update()
for poly in me.polygons:poly.use_smooth=True
from bounce import cavity
# Bake occlusion from the saddle, tack and mane onto the moving shell.
ambient=cavity(me,{i for i,k in enumerate(surfaces) if k==1},.139,22)
uv=me.uv_layers.new(name='Groom')
for l in me.loops:
    i=l.vertex_index
    uv.data[l.index].uv=(surfaces[i]/16,1-ambient[i])
attr=me.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
for a,cc in zip(attr.data,colors):a.color=(*cc,1.)
mat=bpy.data.materials.new('Clove')
mat.use_nodes=True
bsdf=mat.node_tree.nodes.get('Principled BSDF')
vc=mat.node_tree.nodes.new('ShaderNodeVertexColor')
vc.layer_name='Color'
mat.node_tree.links.new(vc.outputs[0],bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value=.82
me.materials.append(mat)
arm=bpy.data.armatures.new('Equus')
rig=bpy.data.objects.new('Equus',arm)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for name,(p,parent) in groups.items():
    b=arm.edit_bones.new(name)
    b.head=blenderpos(p)
    b.tail=V(b.head)+V((0,0,.096))
    if parent:b.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
ob=bpy.data.objects.new('Clove',me)
bpy.context.scene.collection.objects.link(ob)
ob.parent=rig
modifier=ob.modifiers.new('Deform','ARMATURE')
modifier.object=rig
for name in groups:ob.vertex_groups.new(name=name)
for idx,w in enumerate(skin):
    for name,c in w.items():
        if c>0:ob.vertex_groups[name].add([idx],c,'REPLACE')
print('Vertices',len(verts),'faces',len(faces))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'source-art/horse.blend'),compress=True)
from packed import export_actor
export_actor(ROOT,'horse')
