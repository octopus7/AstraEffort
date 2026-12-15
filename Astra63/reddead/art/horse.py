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
verts=[]; colors=[]; skin=[]; faces=[]; groups={}; shaders=[]
def lin(c):
    if type(c)!=str:return c
    h=c.lstrip('#')
    return [(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]
def blenderpos(p):
    x,y,z=p
    return x,-z,y
def put(p,color,bone):
    p=V(p)
    verts.append(blenderpos(p))
    colors.append(lin(color(p) if callable(color) else color))
    w=bone(p) if callable(bone) else bone
    skin.append({w:1} if type(w)==str else w)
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
    for row in rows:
        for p in row:put(p,color,bone)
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
def coat(p):
    x,y,z=p
    q=V((x,y*.95,z*.96))
    light=.446+.204*noise.noise(q*4)+.087*noise.noise(q*17)+rng(-.022,.022)
    # Soot and iron grey along the dorsal stripe, liver and shoulders
    light*=1-.32*clamp(1-abs(x)*3)*clamp((y-1.33)*4)
    light*=1-.32*clamp(1-abs(x)*4)*clamp((z-.77)*5)
    light*=1-.21*clamp((-z-.62)*2)
    light*=.44+.56*clamp((y-.81)*1.6)
    light*=1-.6*clamp((-z-1.3)*5)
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
 (0,1.948,-1.205,.125,.154),(0,1.877,-1.23,.134,.168),(0,1.812,-1.257,.123,.164),
 (0,1.746,-1.285,.117,.148),(0,1.672,-1.345,.096,.113),(0,1.584,-1.405,.084,.095),
 (0,1.518,-1.441,.088,.112),(0,1.458,-1.468,.083,.104),(0,1.427,-1.472,.051,.077)],
 3),coat,'head',axis='y',n=24)
loft([(0,1.493,-1.423,.093,.091),(0,1.457,-1.463,.088,.104),(0,1.43,-1.477,.078,.099),
 (0,1.408,-1.496,.063,.072),(0,1.398,-1.49,.041,.045)],'#53433d','head',axis='y')
# Irregular white blaze
tube([(0,1.958,-1.343),(.003,1.882,-1.394),(-.01,1.77,-1.424),(0,1.659,-1.474),(.003,1.524,-1.552)],
 [.008,.025,.014,.01,.021],'#e7dfd1','head')
for s,side in [(-1,'L'),(1,'R')]:
    joint('ear'+side,(s*.067,1.988,-1.13),'head')
    joint('grip'+side,(s*.10,1.975,-.4))
    joint('lid'+side,(s*.134,1.873,-1.3),'head')
    joint('nose'+side,(s*.08,1.505,-1.503),'head')
    loft([(s*.061,1.965,-1.126,.036,.041),(s*.074,2.032,-1.129,.04,.047),(s*.098,2.093,-1.14,.035,.033),
      (s*.119,2.154,-1.158,.014,.018),(s*.121,2.167,-1.17,.002,.004)],'#6d6964','ear'+side,axis='y',n=10)
    loft([(s*.073,2.022,-1.167,.009,.014),(s*.089,2.064,-1.172,.026,.009),
       (s*.114,2.143,-1.175,.004,.004)],'#4b3731','ear'+side,axis='y',n=8)
    # Jaw arch, orbital socket, wet eyelid, highlights
    ell((s*.085,1.791,-1.212),(.052,.116,.103),coat,'head',14,9)
    ell((s*.117,1.877,-1.301),(.026,.036,.047),'#6a6053','head',14,8)
    ell((s*.134,1.875,-1.308),(.018,.021,.028),'#211a16','lid'+side)
    ell((s*.146,1.877,-1.312),(.009,.014,.019),'#120c0b','lid'+side)
    ell((s*.154,1.884,-1.318),(.002,.004,.005),'#ecd8bb','lid'+side,6,4)
    tube([(s*.133,1.868,-1.35),(s*.145,1.89,-1.318),(s*.14,1.898,-1.3),(s*.124,1.89,-1.26)],
         [.002,.005,.006,.002],hair,'lid'+side)
    ell((s*.067,1.51,-1.504),(.034,.041,.056),'#75675d','nose'+side,10,7,(.28,0,0))
    ell((s*.086,1.51,-1.521),(.017,.017,.033),'#1e1817','nose'+side,12,6,(.65,-s*.44,0))
    tube([(s*.035,1.434,-1.57),(s*.074,1.439,-1.539),(s*.088,1.452,-1.476),(s*.086,1.48,-1.422)],.004,'#1a1414','head')
    # Bridle
    path=[(s*.063,2.021,-1.065),(s*.121,1.938,-1.135),(s*.145,1.808,-1.21),(s*.118,1.726,-1.306),
          (s*.091,1.623,-1.391),(s*.1,1.53,-1.445),(s*.092,1.458,-1.449)]
    tube(path,.014,hide,'head',8)
    tube([(x+s*.011,y,z) for x,y,z in path],.004,saddle,'head')
    for x,y,z in path[1:4]:
        ell((x+s*.011,y,z),(.007,.018,.017),brass,'head',9,5)
    tube([(s*.12,1.944,-1.167),(s*.108,1.942,-1.298),(s*.053,1.934,-1.359),(0,1.929,-1.37)],.014,saddle,'head')
    tube([(s*.096,1.552,-1.408),(s*.081,1.566,-1.49),(s*.045,1.586,-1.511),(0,1.596,-1.511)],.018,hide,'head')
    tube([(s*.097,1.454+.031*u,-1.448+.031*v) for u,v in circle(14)+[(1,0)]],.005,brass,'head')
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
          (1.587,.629,.058,.083),(1.529,.676,.126,.174),(1.417,.686,.167,.247),
          (1.285,.683,.173,.31),(1.153,.653,.173,.302),(1.033,.608,.163,.285),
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
def manebind(p):
    return blend('body','neck',(p.y-1.14)*2.1+(-.64-p.z)*.86)
for j in range(6):
    a=(j+.5)/7.5
    joint('crest'+str(j),(0,2.024-.411*a**1.77,-1.09+.62*a),'neck')
loft(interp([(0,2,-1.122,.028,.03),(0,1.99,-.998,.056,.066),
   (0,1.928,-.821,.061,.083),(0,1.817,-.698,.071,.079),
   (0,1.677,-.562,.061,.066),(0,1.569,-.449,.023,.025)],4),
   '#292220',manebind,n=10)
for i in range(195):
    a=rng(.006,.99)
    s=(-1,1)[i%2]
    z=-1.09+.62*a
    y=2.024-.411*a**1.77
    x=.079+.065*a
    l=rng(.135,.307)
    spread=rng(-.017,.022)
    path=[(0,y-.054,z),(s*.039,y+.024,z+.03),(s*x,y+.018,z+.06),
          (s*(x+.046),y-l*.37,z+.09+spread),(s*(x+.069),y-l*.81,z+.106+spread),(s*(x+.073+spread),y-l,z+.122+spread)]
    w=rng(.003,.014)
    c=rng(.012,.06)
    def maneweight(p):
        if a>.8:return manebind(p)
        return blend('neck','crest'+str(int(a*7.5)),(y-p.y)*10+.1)
    tube(interp(path,2),[w*.7,w*.9,w,w,w,w*.95,w*.8,w*.68,w*.55,w*.4,.0005],(c*1.19,c*.942,c*.782),maneweight,4)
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
for i in range(137):
    phi=i*2.39996
    r=rng(.75,1.22)
    x=r*cos(phi)
    z=r*sin(phi)
    l=rng(.204,.526)
    if i%5==0:l=rng(.38,.95)
    weight=rng(.004,.015)
    phase=rng(0,tau)
    offset=rng(-.044,.044)
    pts=[(x*.032,1.484+.028*z,.872),
        (x*.047,1.482+.044*z,.97+.008*z),(x*.061,1.431+.041*z,1.014+.026*z)]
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
    tube(pts,radii,(c*1.14,c*.937,c*.782),tailbind,4)
import horse_tack
horse_tack.build(ell,tube,loft,box)
# Build mesh, skin, rig and save the editable object
me=bpy.data.meshes.new('Clove')
me.from_pydata(verts,[],faces)
me.validate()
me.update()
for poly in me.polygons:poly.use_smooth=True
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
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/horse.glb'),export_format='GLB',export_animations=False,
 export_yup=True,export_skins=True,export_vertex_color='ACTIVE',export_materials='EXPORT')

