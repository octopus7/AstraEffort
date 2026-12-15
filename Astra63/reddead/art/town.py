"""Blender background build, in metres. Browser faces retain the exact Blender topology.
Run from reddead: blender --background --factory-startup --python art/town.py
Then: magick source-art/townGrain.png -colorspace Gray -quality 83 public/models/townGrain.webp
"""
from pathlib import Path
import bpy, math, json, gzip, struct, random, numpy as np
from mathutils import Vector as V, Matrix, Euler
from math import pi,sin,cos
R = Path(__file__).resolve().parents[1]
OUT = R/'public'/'models'
OUT.mkdir(parents=True,exist_ok=True)
(R/'source-art').mkdir(exist_ok=True)
rng=random.Random(1894)
u=rng.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0

def surfaces():
    # Warped elongated octave noise, knots, cut fibres and rubbed granules.
    n=1024
    g=np.random.default_rng(18)
    y,x=np.mgrid[0:n,0:n]/n
    def field(s,t):
        cells=g.standard_normal((s,t))
        return cells[(y*s).astype(int),(x*t).astype(int)]
    def noise(s,t):
        a=g.standard_normal((s,t))
        ix=(x*t).astype(int);iy=(y*s).astype(int)
        f=x*t-ix;v=y*s-iy
        h=(ix+1)%t;k=(iy+1)%s
        return (a[iy,ix]*(1-f)+a[iy,h]*f)*(1-v)+(a[k,ix]*(1-f)+a[k,h]*f)*v
    warp=y+.005*noise(7,5)+.0008*noise(70,18)
    knots=0.
    for i in range(11):
        dx=x-u(.09,.91);dy=y-u(.1,.9)
        rad=np.sqrt((dx*8)**2+(dy*22)**2)
        warp+=dy*np.exp(-rad*3)
        knots=knots+np.exp(-rad*6)*(.6+.5*np.cos(rad*60))
    col=.80+.035*noise(25,11)+.045*noise(7,5)+.05*np.sin(warp*550+noise(8,4)*2)+.04*noise(450,11)+.045*noise(800,80)+.04*field(n,n)-.48*knots
    col-=np.maximum(noise(400,18)-1.25,0)*.27
    im=bpy.data.images.new("Waxed pine grain", width=n,height=n)
    im.pixels.foreach_set(np.stack([col,col,col,np.ones_like(col)],axis=-1).astype('f').flatten())
    im.filepath_raw=str(R/'source-art'/'townGrain.png')
    im.file_format='PNG'
    im.save()
    im.pack()
    return im
texture=surfaces()
mats={}
for typ in ('timber','print','glow','glass'):
    mat=bpy.data.materials.new(typ)
    mat.use_nodes=True
    mats[typ]=mat
    tree=mat.node_tree
    vert=tree.nodes.new('ShaderNodeVertexColor');vert.layer_name='Pigment'
    shader=tree.nodes.get('Principled BSDF')
    src=vert.outputs[0]
    if typ=='timber':
        im=tree.nodes.new('ShaderNodeTexImage'); im.image=texture
        mix=tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
        tree.links.new(src,mix.inputs[1]);tree.links.new(im.outputs[0],mix.inputs[2]);src=mix.outputs[0]
    if typ=='print' and (OUT/'townSigns.webp').exists():
        im=tree.nodes.new('ShaderNodeTexImage')
        im.image=bpy.data.images.load(str(OUT/'townSigns.webp'))
        im.image.pack()
        src=im.outputs[0]
    tree.links.new(src,shader.inputs['Base Color'])
    if typ=='glow':
        tree.links.new(src,shader.inputs['Emission Color']); shader.inputs['Emission Strength'].default_value=1.5
    if typ=='glass':
        shader.inputs['Roughness'].default_value=.16
        shader.inputs['Metallic'].default_value=.36

cells={};poses={};blocks=[]
def cell(name,x=0,y=2,z=0,angle=0):
    global current
    current=name
    poses[name]=[x,y,z,angle]

def wall(x0,z0,x1,z1,h):
    x,y,z,rot=poses[current]
    a,b=[(x+xx*cos(rot)+zz*sin(rot),z+zz*cos(rot)-xx*sin(rot)) for xx,zz in [(x0,z0),(x1,z1)]]
    blocks.append([round(n,3) for n in (min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1]),h)])

def tint(col,f):
    return tuple(min(255,max(0,round(((col>>sh)&255)*f))) for sh in (16,8,0))

def face(pts,color,kind='timber',uv=None,brightness=1):
    if color<0: kind='glow';color=-color
    points,colors,uvs=cells.setdefault((current,kind),([],[],[]))
    if uv is None:
        s,t=rng.random(),rng.random()
        dx=(pts[1]-pts[0]).length
        dy=(pts[-1]-pts[0]).length
        if dx>=dy:uv=[(s,t),(s+dx*.35,t),(s+dx*.35,t+dy*.85),(s,t+dy*.85)]
        else:uv=[(s,t),(s,t+dx*.85),(s+dy*.35,t+dx*.85),(s+dy*.35,t)]
    if len(pts)==3:pts=[*pts,pts[-1]]
    points.extend(pts);colors.extend([tint(color,brightness)]*4);uvs.extend(uv)

def panel(x,y,z,w,h,num,rot=0):
    c=V((x,y,z));a=V((cos(rot),0,-sin(rot)))*(.5*w);b=V((0,h*.5,0))
    i,j=num%4,num//4;l,r=i*.25+.0007,(i+1)*.25-.0007;t,d=1-j*.125-.0007,1-(j+1)*.125+.0007
    face([c-a-b,c+a-b,c+a+b,c-a+b],0xffffff,'print',[(l,d),(r,d),(r,t),(l,t)])

def cuboid(c,a,b,d,col):
    v=u(.965,1.035)
    for n,s,t,f in [(d,a,b,1),(-d,-a,b,.86),(a,-d,b,.86),(-a,d,b,.9),(b,a,-d,1.02),(-b,a,d,.7)]:
        p=c+n
        face([p-s-t,p+s-t,p+s+t,p-s+t],col,brightness=v*f)

def box(x,y,z,w,h,d,color,rx=0,ry=0,rz=0):
    rot=Euler((rx,ry,rz),'XYZ').to_matrix()
    cuboid(V((x,y,z)),rot.col[0]*w*.5,rot.col[1]*h*.5,rot.col[2]*d*.5,color)

def basis(a,b):
    v=(V(b)-V(a)).normalized()
    x=v.cross(V((0,1,0)) if abs(v.y)<.9 else V((0,0,1))).normalized()
    return x,v.cross(x),v

def beam(a,b,width,depth,color):
    x,y,_=basis(a,b)
    cuboid((V(a)+V(b))*.5,x*(width*.5),y*(depth*.5),(V(b)-V(a))*.5,color)

def rod(a,b,radius,color,segments=8):
    p,q=V(a),V(b);x,y,v=basis(a,b)
    ring=[(x*cos(i*2*pi/segments)+y*sin(i*2*pi/segments))*radius for i in range(segments)]
    for i,j in zip(ring,ring[1:]+ring[:1]):
        face([p+i,p+j,q+j,q+i],color,brightness=u(.86,1))
        face([q,q+i,q+j],color);face([p,p+j,p+i],color)

def ring(x,y,z,r,t,color,axis='x',seg=18):
    n=V((axis=='x',axis=='y',axis=='z'));a,b,_=basis((0,0,0),n)
    p=V((x,y,z))
    def corner(i,j):
        return p+(a*cos(i*2*pi/seg)+b*sin(i*2*pi/seg))*(r+t*cos(j*pi/2))+n*t*sin(j*pi/2)
    for i in range(seg):
        for j in range(4):face([corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)],color)
exec((R/'art'/'town_props.py').read_text(encoding='utf8'))

PINE=0xb08558
DARK=0x503527
OAK=0x8a5c37
METAL=0x44352c
SAND=0xe4c895
RED=0x9a4126
TURQ=0x4d796d
ASH=0x948172
COPPER=0xc07945
BARK=0x695042
INK=0x252321

def lamp(x,h,z):
    box(x,h+.2,z-.12,.045,.04,.34,METAL)
    for i in (-.14,.14):box(x,h+i,z,.2,.045,.2,INK)
    rod((x,h-.15,z),(x,h+.15,z),.081,-0xffb048,6)
    for s in (-1,1):box(x+s*.071,h,z+.066,.014,.29,.015,METAL)
    box(x,h+.157,z,.12,.062,.12,COPPER)

def pane(x,y,z,w,h,lit):
    # A whole window shares a single perspective behind the mullions. Give
    # the external face its own material and local coordinates in metres.
    pts=[V((x+w*u,y+h*v,z)) for u,v in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
    face(pts,0xa36f43 if lit else 0x364250,'glass',[(0,0),(w,0),(w,h),(0,h)])

def sash(x,y,z,w,h,trim,shutters=False):
    # Dark inset, windowpanes, bright reflected upper sky, divided lights, sills.
    box(x,y,z,w+.22,h+.23,.085,DARK)
    for s in (-1,1):
        box(x+s*(w/2+.046),y,z+.058,.102,h+.13,.075,trim)
        box(x,y+s*(h/2+.055),z+.066,w+.26,.11,.118,trim)
    box(x,y-h/2-.12,z+.095,w+.37,.074,.235,trim)
    lit=False
    for a,col in ((-1,0x463a2d),(1,0x687780)):
        lamp=rng.random()<=.16
        lit=lit or lamp
        box(x,y+a*h*.25,z+.052,w,h*.5,.035,0xbe8952 if lamp else col)
    pane(x,y,z+.072,w,h,lit)
    for s in (-.25,.25):box(x+w*s,y,z+.08,.034,h,.04,trim)
    box(x,y,z+.08,w,.049,.05,trim)
    if shutters:
        for s in (-1,1):
            xx=x+s*(w*.73+.15)
            box(xx,y,z+.021,w*.44,h,.06,TURQ)
            for i in range(7):box(xx,y+h*(i-3)/8,z+.063,w*.4,h*.09,.036,0x405c56,rx=-.24)

def door(x,w,t):
    box(x,1.27,.077,w+.32,2.48,.1,INK)
    for s in [-1,1]:box(x+s*(w*.5+.078),1.32,.15,.15,2.57,.17,t)
    box(x,2.56,.15,w+.48,.15,.22,t)
    for i in range(7):box(x+w*(i-3)/7,1.28,.15,w/7-.008,2.31,.063,OAK)
    for s in [-1,1]:box(x+s*w*.44,1.285,.2,.118,2.27,.061,DARK)
    for h in (.23,1,2.32):box(x,h,.2,w-.1,.13,.061,DARK)
    box(x,1.7,.195,w*.78,1.03,.024,0x43494c)
    pane(x,1.7,.21,w*.78,1.03,False)
    box(x,1.7,.217,w*.78,.044,.038,PINE);box(x,1.7,.217,.04,1,.038,PINE)
    rod((x+w*.34,1.09,.23),(x+w*.34,1.09,.32),.053,COPPER)
    box(x,.132,.33,w+.26,.09,.58,DARK)

def boards(w,h,d,c,vertical=False):
    box(0,h/2-.07,-d*.5-.042,w-.05,h+.14,d-.06,c)
    # overlaps produce narrow clapboard shadows along the façade
    palette=[c, c, c, c, c, OAK] if c in [PINE,OAK,BARK] else [c]
    if vertical:
        n=round(w/.235)
        for i in range(n):
            box((i+.5-n/2)*w/n,h/2,-.02,w/n-.013,h,.095,rng.choice(palette))
    else:
        n=round(h/.184)
        for i in range(n):
            box(0,h*(i+.5)/n,-.019,w,h/n-.004,.076,rng.choice(palette),rx=-.136)
    for side in [-1,1]:
        for i in range(0,round(d/.33)):
            box(side*w/2,h*.5,-d*(i+.5)/round(d/.33),.06,h,d/round(d/.33)-.01,c)
        for zz in (0,-d,-d*.54):
            box(side*w/2,h/2,zz,.18,h+.14,.15,DARK)
        for y in (.22,h*.53,h-.15):box(side*w/2,y,-d/2,.13,.12,d,DARK)

def roof(w,h,d,pitch,color,inset=.67):
    for s in [-1,1]:
        low=(s*(w/2+.4),h-.4*pitch,.18-inset);high=(0,h+w*pitch*.5,.18-inset)
        beam(low,high,.15,.16,PINE)
        # formed roof panels, standing seams and weathered ridge
        box(s*(w*.25+.2),h+(w*.25-.2)*pitch,-d/2-inset,(w/2+.4)*math.sqrt(1+pitch*pitch),.119,d+.73,color,rz=-s*math.atan(pitch))
        for i in range(round(d/.8)+1):
            z=.26-inset-i*(d+.59)/round(d/.8)
            beam((low[0],low[1]+.076,z),(0,high[1]+.076,z),.046,.041,BARK)
        box(low[0],low[1]-.053,-d/2-inset,.14,.18,d+.84,DARK)
    box(0,h+w*pitch/2+.06,-d/2-inset,.21,.122,d+.87,BARK)
    rod((w*.27,h-1,-d*.65),(w*.27,h+pitch*w*.26+1.38,-d*.65),.156,INK)
    rod((w*.27,h+pitch*w*.26+1.25,-d*.65),(w*.27,h+pitch*w*.26+1.39,-d*.65),.21,METAL)

def porch(w,trim,upper,market):
    # Split boardwalk, supporting posts and brackets
    box(0,.015,1.18,w+.45,.105,2.36,DARK)
    n=round(w/.215)
    for i in range(n):
        box((i+.5-n/2)*(w+.42)/n,.07,1.18,(w+.42)/n-.01,.055,u(2.30,2.4),rng.choice([PINE,OAK,ASH]))
    if not market:
        box(0,3.14,1.19,w+.4,.139,2.7,ASH if upper else BARK,rx=.015 if upper else .13)
        box(0,2.98,2.46,w+.42,.204,.16,trim)
        for j in range(round(w)+1):box(-w*.49+j*.98*w/round(w),3.02,1.24,.084,.125,2.53,OAK,rx=.03 if upper else .12)
    for f in [-.48,-.17,.17,.48]:
        x=w*f
        box(x,1.52,2.24,.145,3.06,.149,trim)
        for y in (.16,.78,2.78):box(x,y,2.24,.211,.137,.21,DARK)
        beam((x,2.39,2.22),(x,2.93,1.66),.106,.113,OAK)
        if f>0:beam((x,2.36,2.24),(x-.58,2.92,2.24),.11,.114,trim)
        else:beam((x,2.36,2.24),(x+.58,2.92,2.24),.11,.114,trim)
    if upper:
        for i in range(round(w/.195)+1):
            x=i*w/round(w/.195)-w/2
            box(x,3.7,2.34,.057,.95,.057,trim)
        for y in (3.29,4.21):box(0,y,2.34,w+.22,.127,.13,trim)
        for s in [-1,1]:box(s*w/2,3.69,2.34,.168,1.2,.17,trim)

def shop(i,x,z,w,h,d,c,t,upper=False):
    cell('shop'+str(i),x,2,z,pi/2 if x<0 else -pi/2)
    wall(-w/2,-d,w/2,.12,h+.75)
    boards(w,h,d,c,i in [2,9])
    roof(w,h,d,.16 if upper else .22,rng.choice([BARK,0x734634,0x6f6d62]))
    if i==2:
        box(0,1.49,.067,4.4,2.96,.075,0x201d19)
        for s in [-1,1]:
            box(s*3.08,1.53,.14,2.05,2.84,.15,RED)
            for a in [-1,1]:beam((s*3.08-a*.91,.165,.24),(s*3.08+a*.91,2.83,.24),.11,.08,SAND)
            for a in [.19,2.84]:box(s*3.08,a,.234,2.12,.14,.097,PINE)
        box(0,3.003,.186,8.9,.139,.173,INK)
    else:
        door(0,1.21 if not upper else 1.64,t)
        for s in (-1,1):
            sash(w*.304*s,1.596,.068,min(2.46,w*.216),1.48,t,i in (0,1,5,8))
            if upper:
                sash(w*.305*s,4.86,.057,1.26,1.67,t,i==4)
        if upper:sash(0,4.86,.068,1.31,1.68,t,i==6)
    porch(w,t,upper,i==3)
    # Raised parapet, bracketed cornice and store name
    rise=h+.41
    box(0,rise,-.105,w+.066,1.61,.25,c)
    for s in (-1,1):
        box(s*(w/2-.16),rise,.089,.279,1.76,.24,t)
        box(s*(w/2-.16),rise+.871,.104,.413,.18,.34,DARK)
    for off,col in [(-.76,DARK),(.81,t),(.97,DARK)]:box(0,rise+off,.072,w+.51,.131,.44,col)
    if i in (0,1,4,6,8,10):
        box(0,rise+1.199,-.084,w*.55,.457,.28,c)
        box(0,rise+1.47,-.071,w*.59,.153,.43,t)
        for a in range(-4,5):box(a*.053*w,rise+1.16,.105,.163,.26,.206,t)
    sw=min(w*.81,8.6);sh=sw/6.5
    box(0,rise,.115,sw+.14,sh+.139,.183,DARK)
    panel(0,rise,.21,sw,sh,i)
    lamp(-1.143,2.094,.441)
    lamp(1.143,2.094,.441)
    if i==0:
        panel(-1.344,1.2,.217,.54,.78,13)
        panel(1.388,1.31,.213,.55,.77,13)
    elif i in (3,4,5,6,9):
        panel(-1.23,1.278,.125,.56,.824,rng.choice([16,17]))
        box(1.72,2.68,1.45,.097,.12,2.241,INK)
        box(1.72,2.188,1.71,.079,.76,1.24,DARK)
        for s in (-1,1):panel(1.72+s*.043,2.188,1.71,1.186,.708,18+i%3,s*pi*.5)
    if i==1:
        for ending in ['law','print']:
            cell(ending,x,2,z,-pi*.5)
            if ending=='law':
                for s in (-1,1):beam((-1.042,1.339-.77*s,.29),(1.042,1.339+.77*s,.29),.191,.111,PINE)
                panel(0,1.396,.419,.809,1.039,15)
            else:
                for s in [-1,1]:
                    panel(s*1.341,1.4,.231,.764,1.067,14)
                    panel(s*4.904,1.33,.236,.656,.964,14)
        cell('shop1',x,2,z,-pi*.5)
    if i==3:
        cell('shade',x,5.32,z,pi*.5 if x<0 else -pi*.5)
        for j in range(25):
            color=RED if j%2 else SAND
            box(w*(j-12)/25,-.19,1.285,w/25,.049,2.615,color,rx=.141)
            box(w*(j-12)/25,-.481,2.579,w/25,.26,.055,color)
        cell('shop3',x,2,z,pi*.5 if x<0 else -pi*.5)
    if i in [0,1,3,4,6,7,9]:barrel(w*.397,.098,1.125)
    if i in [1,3,6,8,10]:
        crate(-w*.416,.1,.803);crate(-w*.34,.1,1.051);crate(-w*.39,.817,.836)
    for s in (-1,1):
        if i in (0,3,5,7,8):
            rod((s*w*.393,0,3.168),(s*w*.393,1.019,3.168),.069,DARK)
            beam((s*w*.393,1,3.168),(s*w*.214,1,3.168),.112,.11,OAK)
            rod((s*w*.234,0,3.168),(s*w*.234,1,3.168),.061,DARK)
    if i==2:trough(-3.71,0,3.07)

def farmFence(a,b,y=0):
    p,q=V(a),V(b);n=math.ceil((q-p).length/2.36)
    v=(q-p)/n
    for i in range(n+1):
        pos=p+i*v
        box(pos.x,.59,pos.z,.149,u(1.21,1.37),.154,DARK,rz=u(-.049,.049))
        if i<n:
            for h in (.42,.99):
                j=pos+V((0,h,0))
                beam(j,j+v,.105,.105,rng.choice([PINE,BARK,OAK]))

def mill():
    cell('mill',-6,2,-180)
    wall(-7,-12.9,7,-.13,8.5)
    wall(-12,-7,-8,-.15,5.9)
    # Timber stud walls, rotted vertical battens and broken loft
    box(0,3,-6.5,13.9,6,12.4,BARK)
    for s in (-1,1):
        for i in range(0,39):
            x=s*(i+.5)*.18
            h=8.8-abs(x)*.411
            if i>11:
                box(x,h/2,-.086,.165,h,.127,rng.choice([PINE,0x82644b,ASH,OAK,BARK]))
            else:
                h-=3.834
                box(x,h/2+3.834,-.082,.165,h,.157,rng.choice([ASH,OAK,BARK]))
            if i%2==0:box(x,3.39,-13,.365,6.72,.177,BARK)
        for i in range(42):
            box(s*7,3.07,-(i+.5)*13/42,.144,6.29,.294,rng.choice([BARK,OAK,PINE]))
        for j in range(5):
            z=-j*3.17
            box(s*7,3.23,z,.319,6.56,.31,DARK)
            for yy in [.66,3.52,5.73]:box(s*7,yy,-6.24,.21,.213,13.34,DARK)
        beam((s*7,3.48,.082),(s*2.601,.379,.082),.251,.176,DARK)
        for xx in [s*6.842,s*2.138]:box(xx,3.36,.03,.304,6.82,.38,DARK)
        sash(4.476*s,4.621,.159,2.11,1.583,PINE)
    roof(14,6,13,.41,0x6c5343,0)
    for yy in (3.651,5.64):box(0,yy,.131,14.29,.243,.237,DARK)
    box(0,1.831,-.216,4.155,3.801,.11,0x12100e)
    for i in range(6):
        x=-2.105+(i+.5)*.366
        box(x,1.74,.16,.355,3.42,.178,OAK)
    for yy in [.24,3.24]:box(-1.101,yy,.267,2.21,.186,.098,BARK)
    beam((-2.161,.177,.245),(-.019,3.311,.245),.209,.082,DARK)
    box(0,6.455,.219,8.23,1.281,.167,DARK)
    panel(0,6.466,.315,8,1.19,11)
    lamp(2.399,2.397,.65)
    for s in [-1,1]:
        box(s*3.58,1.886,2.333,.218,3.787,.261,DARK)
        beam((s*3.58,2.672,2.333),(s*2.741,3.67,2.333),.168,.19,OAK)
    box(0,3.706,2.333,8.376,.207,.211,BARK)
    for i in range(35):
        if i not in [1,5,31]:
            box((i-17)*.245,3.968,1.356,.224,.094,u(2.398,3.452),rng.choice([BARK,PINE,OAK]),rx=.18)
    for i in range(8):
        beam((-3.719+i*1.063,4.164,0),(-3.719+i*1.063,3.644,3.031),.104,.117,DARK)
    # Iron-banded water wheel axle in a timber crib
    for x in [-12.042,-8.11]:
        box(x,1.654,-3.489,.282,3.417,.321,OAK)
        for s in [-1,1]:beam((x,2.873,-3.489),(x,0,-3.489+s*2.29),.215,.18,BARK)
        box(x,3.263,-3.489,.513,.428,.616,METAL)
    rod((-12.9,3.263,-3.489),(-6.05,3.263,-3.489),.213,METAL,12)
    # Wooden millrace and narrow spillway
    for side in [-1,1]:
        box(-10.079+side*2.582,.172,-4,.217,.411,19,DARK)
        box(-10.079+side*1.291,6.682,-12.287,.167,.574,13.535,BARK)
        for j in range(5):
            z=-7.663-j*2.433
            box(-10.079+side*1.291,3.237,z,.233,6.458,.271,OAK)
            beam((-10.079+side*1.291,4.432,z),(-10.079-side*1.291,6.476,z),.191,.161,DARK)
    box(-10.079,6.498,-12.287,2.748,.24,13.535,OAK)
    box(-10.079,6.694,-12.287,2.469,.035,13.535,0x45605a)
    box(-10.079,.127,-4,5.13,.11,18.971,0x42635b)
    for i in range(25):
        x=-10.079+u(-2.2,2.2);z=u(-11.2,4.1)
        box(x,.185,z,u(.043,.149),.019,u(.576,1.775),rng.choice([0x7c907c,0x9aa88c]),ry=u(-.099,.093))
    # Log decks, seasoning stacks and fences
    for lx,lz in [(7.462,5.45),(-14.549,4.004),(9.682,11.667)]:
        wall(lx-1.294,lz-1.99,lx+1.294,lz+1.99,1.6)
        for row in range(3):
            for i in range(5-row):
                x=lx+.488*(i-2+row*.5);h=.232+row*.425
                a,b=lz-u(1.99,2.56),lz+u(1.56,2.379)
                rod((x,h,a),(x,h,b),.246,rng.choice([0x573721,0x623d2f,0x75503b]))
                rod((x,h,b),(x,h,b+.027),.207,PINE,8)
    for x in [10.999,16.857]:
        for i in range(18):
            box(x,i*.108+.054,-1.645,3.457,.094,2.312,rng.choice([OAK,PINE]))
    farmFence((4,0,16.214),(21,0,16.214))
    farmFence((-14,0,11.759),(-19,0,11.759))
    barrel(-5.471,0,1.322)
    crate(4.577,0,1.133);crate(5.462,0,1.392)
    cell('wheel',-16.079,5.263,-183.489)
    for j in range(28):
        a=j*pi/14
        y,z=2.924*cos(a),2.924*sin(a)
        box(0,y,z,3.202,.534,.087,rng.choice([BARK,DARK,OAK]),rx=a)
        for x in [-1.388,1.388]:
            box(x,y*.936,z*.936,.21,.267,.651,OAK,rx=a)
            box(x,y*1.022,z*1.022,.267,.119,.69,0x44362a,rx=a)
            box(x,y*.845,z*.845,.161,.181,.61,OAK,rx=a)
            if j%2==0:beam((x,0,0),(x,y*.973,z*.973),.193,.226,DARK)
    for x in [-1.388,1.388]:rod((x-.43,0,0),(x+.43,0,0),.51,INK,16)

def settlement():
    shop(0,-9,120,11.1,4.02,9,0xb4976e,0x584733)
    shop(1,9,146,11.673,4.309,9,TURQ,SAND)
    shop(2,9,106,13.354,5.202,12,0x925033,OAK)
    shop(3,-9,106,11.714,4.121,9,0x9f693b,0xcaa776)
    shop(4,-9,133.3,12.337,6.484,12,0xa75636,SAND,True)
    shop(5,9,120,9.97,4.11,9,0x988462,0x39433b)
    shop(6,9,133,11.208,6.15,12,0xbd8e52,0x5e3223,True)
    shop(7,-9,146,10.811,3.935,9,0xa18b71,0x524637)
    shop(8,-9,159.431,11.229,6.407,11,0x696a5c,0xd8c8a7,True)
    shop(9,9,159.32,11.491,4.55,9,0x886649,BARK)
    shop(10,-9,172.288,10.676,4.16,8,0x62645a,BARK)
    shop(12,9,172.274,11.241,6.662,11,0x93402f,SAND,True)
    cell('west')
    windmill(-26,0,102)
    wall(-27.4,100,-24.6,103.52,12)
    waterTower(-27,0,150)
    wall(-29.361,147.51,-24.6,152.421,10)
    for i in range(4):
        x=-41+.9*i
        box(x,1.52,106,.798,3.18,8,PINE)
    for z in (98,115,162,178):farmFence((-47,0,z),(-28,0,z))
    for z in (98,151):farmFence((-47,0,z),(-47,0,z+16))
    farmFence((-34,0,96),(-11,0,96))
    wagon(-12.5,0,93)
    wall(-13.56,91,-11.41,95,2)
    for side in [-1,1]:
        cell('wire'+str(side))
        for j in range(6):
            x=side*5.883;z=96+j*15.97
            rod((x,-.16,z),(x,7.643,z),.118,BARK,7)
            wall(x-.137,z-.137,x+.137,z+.137,7)
            box(x,7.154,z,2.319,.176,.208,BARK)
            for s in [-1,1]:
                beam((x,6.493,z),(x+s*.991,7.161,z),.078,.078,DARK)
                a=x+s*.824
                rod((a,7.133,z),(a,7.414,z),.061,0x7a8a80,5)
                if j<5:
                    for i in range(9):
                        def cable(k):return (a,7.362-1.11*sin(k*pi/9),z+15.97*k/9)
                        beam(cable(i),cable(i+1),.023,.022,INK)
    cell('east')
    for z in (94,115,143,167):farmFence((26,0,z),(48,0,z))
    farmFence((48,0,94),(48,0,115))
    farmFence((9,0,94),(26,0,94))
    farmFence((28,0,122),(28,0,139))
    waterTower(24,0,98)
    wall(21.521,95.524,26.389,100.411,10)
    for z in (101,111,148,164):
        x=35 if z%2 else 41
        for h in range(3):
            box(x,.62+h*1.29,z,6.543,1.26,3.288,0xb59251)
    wagon(12.21,0,96)
    wall(11.181,94.135,13.229,97.936,2)
    cell('alley')
    for x,z in [(-4.638,114.175),(4.782,138.274),(-4.721,162.733)]:
        wagon(x,0,z)
        wall(x-1.051,z-1.892,x+1.056,z+1.892,1.8)
        for j in range(3):crate(x,.966,z+.797*(j-1))
    # Highway welcome gate
    for s in [-1,1]:
        box(s*5,2.919,93,.304,6.14,.293,DARK)
        box(s*5,.53,93,.438,1.071,.441,OAK)
        beam((s*5,3.286,93),(s*3.653,4.696,93),.171,.196,OAK)
        wall(s*5-.196,92.789,s*5+.196,93.197,6.121)
    box(0,4.742,93,10.851,.274,.269,BARK)
    box(0,5.413,93,8.951,1.363,.227,OAK)
    box(0,6.166,93,9.387,.154,.39,DARK)
    panel(0,5.417,92.881,8.784,1.243,22,pi)
    panel(0,5.417,93.119,8.784,1.243,22)
    rod((-7.49,0,115.779),(-7.49,8.49,115.779),.063,METAL)
    cell('flag',-7.49,10.163,115.779,pi*.18)
    panel(1.197,-.72,0,2.417,1.443,21)
    panel(1.197,-.72,-.012,2.417,1.443,21,pi)

def export():
    chunks=[];table=[]
    for (name,kind),(pts,col,uv) in cells.items():
        n=len(pts)
        # positions signed millimetres, UV at 1/2048, sRGB bytes
        xyz=np.asarray(pts,'f')
        origin=(xyz.max(0)+xyz.min(0))*.5
        delta=xyz-origin
        scale=max(.0005,float(abs(delta).max())/32760)
        chunks.append(np.rint(delta/scale).astype('<i2').tobytes())
        chunks.append(np.rint(np.array(uv)*2048).clip(-32766,32766).astype('<i2').tobytes())
        chunks.append(np.array(col,'uint8').tobytes())
        table.append([name,kind,n,poses[name],origin.tolist(),scale])
        # Keep each rigid animated part separately editable in Blender
        data=bpy.data.meshes.new(name+'_'+kind)
        data.from_pydata(np.stack((xyz[:,0],-xyz[:,2],xyz[:,1]),axis=1).tolist(),[],np.arange(n).reshape(-1,4).tolist())
        ob=bpy.data.objects.new(name+'_'+kind,data)
        bpy.context.scene.collection.objects.link(ob)
        if name in ('law','print'):
            ob.hide_render=True
            ob.hide_set(True)
        x,y,z,angle=poses[name]
        ob.location=(x,-z,y);ob.rotation_euler.z=angle
        ob.data.materials.append(mats[kind])
        layer=data.uv_layers.new(name="Cut boards")
        layer.data.foreach_set('uv',np.array(uv,'f').flatten())
        layer=data.color_attributes.new(name="Pigment",type='BYTE_COLOR',domain='POINT')
        rgb=np.array(col,'f')/255.
        layer.data.foreach_set('color_srgb',np.column_stack((rgb,np.ones(n,dtype='f'))).flatten())
        data.update()
    head=json.dumps(dict(meshes=table,blocks=blocks),separators=(',',':')).encode('ascii')
    head+=b' '*((-len(head))%4)
    body=struct.pack('<I',len(head))+head+b''.join(chunks)
    (OUT/'town.bin').write_bytes(gzip.compress(body,compresslevel=6,mtime=0))
    print("Town:",sum(row[2] for row in table)//2,"triangles,",len(body),"bytes uncompressed")
    bpy.ops.wm.save_as_mainfile(filepath=str(R/'source-art'/'town.blend'),compress=True)
settlement()
mill()
export()

