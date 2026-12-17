import bpy,bmesh,random,os
from math import *
from mathutils import Vector
random.seed(43)
r=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
img=bpy.data.images.load(os.path.abspath('atlas.png'))
mats=[]
for name in ['Honey oak','Lime','Fired clay','Slate','Grass','Lantern','Iron','Brass']:
 m=bpy.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Roughness'].default_value=.77
 if len(mats)<4:
  t=n.new('ShaderNodeTexImage');t.image=img;m.node_tree.links.new(t.outputs[0],p.inputs[0])
 if name=='Lantern':p.inputs['Emission Color'].default_value=(1,.32,.012,1);p.inputs['Emission Strength'].default_value=1.7
 if name in ['Iron','Brass']:p.inputs['Metallic'].default_value=.48;p.inputs['Roughness'].default_value=.34
 mats.append(m)
V=[];F=[];D=[]
def loft(rows,m=0,b=.024,c=1,axis=2,j=0):
 bm=bmesh.new();rings=[[bm.verts.new(v) for v in row] for row in rows]
 for A,B in zip(rings,rings[1:]):
  for i in range(len(A)):bm.faces.new([A[i-1],A[i],B[i],B[i-1]])
 for a in [rings[0],rings[-1]]:bm.faces.new(a)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.normal_update()
 if b:bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle()>.55],offset=b,segments=1,affect='EDGES',clamp_overlap=True)
 if j:
  for v in bm.verts:v.co+=Vector([r(-j,j) for _ in range(3)])
 bm.normal_update();bm.verts.index_update();start=len(V)
 pts=[tuple(v.co) for v in bm.verts];V.extend(pts)
 lo=list(map(min,zip(*pts)));sz=[a-d for a,d in zip(map(max,zip(*pts)),lo)]
 scale=.466/max(max(sz),[2.35,4,1.9,1.55,2,2,2,2][m])
 base=[.016+r(0,.466-s*scale) for s in sz]
 if type(c)!=tuple:c=(c,c,c)
 for f in bm.faces:
  k=max(range(3),key=lambda i:abs(f.normal[i]));a,h=[i for i in range(3) if i!=k]
  if h==axis and m==0:a,h=h,a
  F.append([start+v.index for v in f.verts])
  uv=lambda v,i:base[i]+(v.co[i]-lo[i])*scale
  if m==0 and len(rows)>5 and k==1:
   def uv(v,i):
    x,y,z=v.co
    if axis==0 and len(rows)==25 and max(sz)<2:
     return .022+.445*atan2(max(0,z-1.92),x+.66)/pi if i==0 else .73+.18*(hypot(x+.66,z-1.92)-.76)
    return 0.02+.16*abs(x) if i==0 else .76+.12*(z-roof(abs(x)))
  tint=1.16 if max(map(abs,f.normal))<.89 else 1
  D.append((m,[(uv(v,a)+.5*(m%2),uv(v,h)% .5+(.5 if m<2 else 0)) for v in f.verts],tuple(min(1,q*tint) for q in c)+(1,)))
 bm.free()
corners=[(-1,-1),(1,-1),(1,1),(-1,1)]
def box(x,y,z,w,d,h,m=0,b=.025,c=1,j=0):
 loft([[(x+i*w/2,y+k*d/2,z+t*h/2) for i,k in corners] for t in [-1,1]],m,b,c,[w,d,h].index(max(w,d,h)),j)
def slab(path,y,d,*args):
 loft([[(x,y+s*d/2,z) for x,z in path] for s in [-1,1]],*args)
def beam(path,y,d,w,c=.87,m=0,b=.03):
 rows=[]
 for i,(x,z) in enumerate(path):
  a,h=path[max(0,i-1)];u,v=path[min(len(path)-1,i+1)]
  t=atan2(v-h,u-a)
  rows.append([(x-j*w*sin(t)/2,y+k*d/2,z+j*w*cos(t)/2) for j,k in corners])
 loft(rows,m,b,c,0 if abs(path[-1][0]-path[0][0])>abs(path[-1][1]-path[0][1]) else 2)
def roof(x):return 4.94-1.44*x+.211*x*x
slab([(-2,.12),(2,.12),(2,2.91)]+[(i/5,roof(abs(i/5))-.09) for i in range(9,-10,-1)]+[(-2,2.91)],0,4.1,1,.035)
for s in [-1,1]:
 y=s*2.08
 box(0,y,2.88,4.1,.23,.32,0,.034,.72)
 box(0,y,3.8,.36,.23,1.9)
 box(2*s,0,2.68,.32,4.87,.29,0,.04,.65)
 for t in [-1,1]:
  box(1.94*t,y,1.65,.36,.36,2.47,0,.045,.82)
  box(1.94*t,y,2.39,.44,.42,.52,0,.06,.7)
  beam([(1.96*t,2.15),(1.77*t,2.57),(1.48*t,2.86)],y,.19,.16)
  path=[(t*i/10,roof(i/10)) for i in range(24)]+[(2.44*t,2.81),(2.54*t,2.88),(2.62*t,3)]
  beam(path,s*2.47,.32,.38)
  box(0,s*2.5,4.78,.3,.34,.55,0,.035,.89)
 for row in range(4):
  a=row*.58
  N=7+row%2
  for i in range(N):
   d=4.75/N;Y=-2.375+d*(i+.5)
   end=a+.694+r(-.022,.022)
   def tile(x):return roof(x)+.075+.164*(x-a)+.007*Y*Y
   loft([[(s*x,Y+k*(d-.019)/2,tile(x)+j*.074) for j,k in corners] for x in [a,a+.36,end]],2,.028,r(.67,1),0)
 beam([(s*i/10,roof(i/10)-.055) for i in range(25)],0,4.86,.19,.46)
for i in range(6):
 y=-2.64+i*.874
 for radius,d in [(.29,.88),(.337,.135)]:
  beam([(radius*cos(a*pi/14),4.915+radius*sin(a*pi/14)) for a in range(15)],y+d/2,d,.105,1,2,.018)
def stone(x,y,z,w,d,h):
 box(x,y,z,w,d,h,3,min(w,d,h)*.21,r(.68,1),.031)
for s in [-1,1]:
 for l in range(2):
  for i in range(7):
   x=(i-3)*.61
   if s>0 or x< -1.38 or x>.41:stone(x,s*2.045,.18+.354*l,.62,.47,.36)
   stone(s*1.995,(i-3)*.55,.18+.354*l,.47,.56,.36)
for i in range(5):
 for j in [-1,1]:
  x,y=(j*.207,0) if i%2 else (0,j*.207)
  stone(1.13+x,1.21+y,3.74+i*.368,.42 if x else .83,.42 if y else .83,.38)
for s in [-1,1]:
 stone(1.13+s*.435,1.21,5.45,.225,1.08,.32)
 stone(1.13,1.21+s*.435,5.45,.66,.225,.32)
box(1.13,1.21,5.42,.65,.65,.038,6,.01,(.025,.016,.014))
X=-.66
def arc(x):return 1.92+sqrt(max(0,.66**2-(x-X)**2))
for i in range(8):
 a=X-.66+i*.165
 slab([(a,.22),(a+.164,.22)]+[(u,arc(u)) for u in [a+.164,a+.082,a]],-2.19,.31,0,.014,(r(.55,.75),.44,.37))
for s in [-1,1]:
 box(X+s*.762,-2.21,1,.245,.43,1.98,0,.028,.83)
 box(X+s*.762,-2.23,1.92,.29,.48,.22,0,.026,.91)
beam([(X+.76*cos(i*pi/24),1.92+.76*sin(i*pi/24)) for i in range(25)],-2.21,.43,.24)
slab([(X-.13,2.82),(X+.13,2.82),(X+.1,2.55),(X-.1,2.55)],-2.26,.47,0,.023)
stone(X,-2.58,.135,1.58,.87,.28)
iron=(.106,.077,.067);gold=(1,.46,.055)
def disc(x,y,z,R,m,c):
 slab([(x+R*cos(i*pi/10),z+R*sin(i*pi/10)) for i in range(20)],y,.065,m,.009,c)
for z in [.78,1.85]:
 box(-1.21,-2.416,z,.13,.14,.29,6,.026,iron)
 slab([(-1.2,z-.064),(-.72,z-.064),(-.67,z-.1),(-.56,z),(-.67,z+.1),(-.72,z+.064),(-1.2,z+.064)],-2.38,.069,6,.012,iron)
 for x in [-1.04,-.84,-.68]:disc(x,-2.406,z,.031,6,(.27,.19,.14))
disc(-.24,-2.38,1.4,.13,7,gold);disc(-.24,-2.45,1.4,.062,7,gold)
loft([[(-.24+(.142+.03*cos(t*pi/4))*cos(a*pi/16),-2.474+.03*sin(t*pi/4),1.27+(.142+.03*cos(t*pi/4))*sin(a*pi/16)) for t in range(8)] for a in range(33)],7,0,gold)
box(.97,-2.112,1.8,.88,.16,.83,5,.03,(1,.52,.03))
for i in [-1,0,1]:
 box(.97+.425*i,-2.22,1.8,.065+.09*abs(i),.235,.92,0,.015,.8)
 box(.97,-2.23,1.8+.44*i,1.13 if i==-1 else 1.02,.35 if i==-1 else .25,.07+.124*abs(i),0,.019,.85)
def patch(x,y,w,d,z,c,m=3):
 pts=[(x+w*cos(i*pi/16)*r(.93,1.07),y+d*sin(i*pi/16)*r(.93,1.07)) for i in range(32)]
 loft([[(a,b,h) for a,b in pts] for h in [-.044,z]],m,0,c)
patch(0,-.1,3.34,3.85,0,(.59,.41,.19),1)
for i in range(95):
 a=r(0,2*pi);x=2.57*copysign(abs(cos(a))**.64,cos(a));y=2.55*copysign(abs(sin(a))**.64,sin(a))
 if y<0 and -1.58<x<.23:continue
 patch(x,y,r(.13,.37),r(.12,.34),r(.003,.02),(.41,r(.58,.88),.115))
 if i%4==0:stone(x,y,.026,.19,.16,.11)
 if i%3:continue
 for j in range(9):
  t=r(0,6.28);h=r(.13,.45)
  loft([[(x+u*cos(t)-k*w*sin(t),y+u*sin(t)+k*w*cos(t),z+q*.009) for k,q in corners] for u,w,z in [(0,.039,0),(.083,.046,h*.7),(.22,.003,h)]],4,0,(r(.19,.39),r(.33,.55),.028))
mesh=bpy.data.meshes.new('Cottage');mesh.from_pydata(V,[],F)
for m in mats:mesh.materials.append(m)
uv=mesh.uv_layers.new();col=mesh.color_attributes.new(name='Patina',type='BYTE_COLOR',domain='CORNER')
uv=mesh.uv_layers.active
for f,(m,u,c) in zip(mesh.polygons,D):
 f.material_index=m
 for l,q in zip(f.loop_indices,u):uv.data[l].uv=q;col.data[l].color=c
obj=bpy.data.objects.new('Cottage',mesh);bpy.context.collection.objects.link(obj)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('cottage.glb'),export_vertex_color='ACTIVE')

