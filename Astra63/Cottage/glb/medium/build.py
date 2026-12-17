import bpy,bmesh,random,os,struct,json
from math import *
from mathutils import Vector
random.seed(412)
R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
atlas=bpy.data.images.load(os.path.abspath('atlas.png'))
mats=[]
for i,n in enumerate(['Honey oak','Lime plaster','Fired clay','Fieldstone','Iron','Brass','Firelight','Meadow']):
 m=bpy.data.materials.new(n);m.use_nodes=True
 nt=m.node_tree;p=nt.nodes.get('Principled BSDF')
 p.inputs['Roughness'].default_value=.83 if i not in (4,5) else .34
 if i in (4,5):p.inputs['Metallic'].default_value=.48
 if i==6:
  p.inputs['Emission Color'].default_value=(1,.247,.004,1);p.inputs['Emission Strength'].default_value=1.17
 if i<4:
  t=nt.nodes.new('ShaderNodeTexImage');t.image=atlas
  nt.links.new(t.outputs[0],p.inputs['Base Color'])
 mats.append(m)
verts=[]; faces=[]; uvs=[];colors=[];ids=[]
def mult(c,k):return tuple(min(1,max(0,v*k)) for v in c)
def add(v,f,i,c,uv=None):
 start=len(verts);verts.extend(v)
 for j,face in enumerate(f):
  faces.append([start+k for k in face]);ids.append(i)
  colors.extend([(*c[k],1) for k in face])
  uvs.extend(uv[j] if uv else [(0,0)]*len(face))
oak=(.72,.68,.63);white=(1,1,1);stone=(.94,.97,1);shadow=(.19,.16,.16)
def box(pos,d,i=0,b=.025,c=None,axis=None,warp=None,noise=0,seg=1,shade=None,scale=None):
 c=c or [oak,white,white,stone][i]
 bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
 for v in bm.verts:
  for k in range(3):v.co[k]*=d[k]
 if b:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,min(d)*.46),segments=seg,affect='EDGES',profile=.5)
 bm.normal_update();bm.verts.index_update()
 vs=[];cs=[];fs=[];us=[]
 axis=d.index(max(d)) if axis is None else axis
 spans=scale or ([4.4,2.2] if i==0 else [4.8,4.8] if i==1 else [1.9,1.9])
 fac=[.46/max(spans[j],max(d) if j==0 else sorted(d)[1]) for j in range(2)]
 off=[R(-1,1) for j in range(2)]
 for v in bm.verts:
  q=v.co.copy();s=tuple(q[j]/d[j]+.5 for j in range(3))
  if noise:q+=Vector([R(-noise,noise) for _ in range(3)])
  vs.append(Vector(pos)+Vector(warp(*q) if warp else q))
  k=(shade(*s) if shade else 1)*(.78+.22*s[2] if i!=0 else 1)
  if max(abs(a) for a in v.normal)<.95:k*=R(1.08,1.29)
  cs.append(mult(c,k))
 for f in bm.faces:
  fs.append([v.index for v in f.verts])
  a=max(range(3),key=lambda k:abs(f.normal[k]))
  order=[k for k in range(3) if k!=a]
  if axis in order:order.sort(key=lambda k:k!=axis)
  us.append([tuple((.25+.5*(i%2),.75-.5*((i//2)%2))[j]+off[j]*(.237-d[k]*fac[j]/2)+v.co[k]*fac[j] for j,k in enumerate(order)) for v in f.verts])
 add(vs,fs,i,cs,us);bm.free()
def swept(pos,r,w,depth,start,end,i,c,n=20):
 # continuous chamfered arc
 vs=[];fs=[];cs=[];us=[];b=min(w,depth)*.18
 ring=[(-w/2+b,-depth/2),(w/2-b,-depth/2),(w/2,-depth/2+b),(w/2,depth/2-b),(w/2-b,depth/2),(-w/2+b,depth/2),(-w/2,depth/2-b),(-w/2,-depth/2+b)]
 u=R(.018,.08);v=R(.09,.35)+(.5 if i==0 else 0)
 for j in range(n+1):
  t=start+(end-start)*j/n
  for k,(z,y) in enumerate(ring):
   vs.append(Vector(pos)+Vector(((r+z)*cos(t),y,(r+z)*sin(t))))
   cs.append(mult(c,[1.05,1.17,1.08,1,1,1,.69,.66][k]))
   if j:
    l=8*(j-1)+k;h=8*(j-1)+(k+1)%8
    fs.append([l,h,h+8,l+8])
    us.append([(u+.38*(j-1+m)/n,v+.12*(k+o)/8) for m,o in [(0,0),(0,1),(1,1),(1,0)]])
 for j in [0,n]:
  fs.append([8*j+k for k in (range(8) if j else reversed(range(8)))])
  us.append([(u+.15+z*.18,v+.055+y*.15) for z,y in (ring if j else reversed(ring))])
 add(vs,fs,i,cs,us)
# envelope
box((0,0,1.64),(3.94,3.84,2.32),1,.065,axis=0,shade=lambda x,y,z:.7+.3*sin(pi*z))
box((0,0,.35),(3.98,3.88,.66),3,.06,shadow)
def roof(x,y):return 4.8-1.47*abs(x)+.222*x*x+.115*(y/2.3)**2
for s in [-1,1]:
 for part in range(3):
  center=s*(part+.5)*.6
  box((center,0,0),(.6,3.83,1),1,0,axis=0,warp=lambda x,y,z:(x,y,2.61+(z+.5)*(max(2.625,roof(x+center,0)-.194)-2.61)))
 for t in [-1,1]:
  box((s*1.86,t*1.83,1.77),(.365,.37,2.25),0,.046,noise=.016,seg=2)
  box((s*1.86,t*1.87,2.54),(.42,.43,.59),0,.055,axis=2,noise=.01)
  box((s*1.61,t*1.93,2.64),(.135,.13,.66),warp=lambda x,y,z:(x-s*z*.57,y,z))
 box((0,s*1.925,2.83),(3.89,.19,.31),0,.038,axis=0,noise=.008)
 box((0,s*1.93,3.68),(.39,.185,1.54),0,.035,noise=.008)
 box((s*2.04,0,2.61),(.29,4.42,.26),0,.045,noise=.012)
 for side in [False,True]:
  for row in range(2):
   count=7-row if side else 6+row
   w=(3.74 if side else 4.2)/count
   for j in range(count):
    u=w*(j+.5-count/2);z=.17+row*.35+R(-.023,.023)
    if not side and s==-1 and -1.33<u<.21:continue
    box((s*1.942,u,z) if side else (u,s*1.927,z),(.41,w+.012,.396) if side else (w+.016,.41,.396),3,R(.066,.102),mult(stone,R(.74,1.13)),noise=.033,seg=2)
# curved eaves with flared tips
for s in [-1,1]:
 for t in [-1,1]:
  vs=[];fs=[];cs=[];us=[]
  path=[]
  for j in range(25):
   x=j*.1;path.append(Vector((x,roof(x,2.3)-.19+.11*(x/2.4)**9)))
  path.extend([Vector((2.49,path[-1].y+.07)),Vector((2.55,path[-1].y+.17)),Vector((2.58,path[-1].y+.28))])
  for j,q in enumerate(path):
   h=(path[min(j+1,len(path)-1)]-path[max(0,j-1)]).normalized()
   for k,(z,y) in enumerate([(-.14,-.17),(.14,-.17),(.185,-.125),(.185,.125),(.14,.17),(-.14,.17),(-.185,.125),(-.185,-.125)]):
    z*=min(1,.26+(len(path)-j-1)*.23)
    vs.append((s*(q.x-h.y*z),t*2.215+y,q.y+h.x*z))
    cs.append(mult(oak,[.86,1.16,1.23,1.13,1.16,.86,.62,.61][k]))
    if j:
     l=8*(j-1)+k;h2=8*(j-1)+(k+1)%8
     fs.append([l,h2,h2+8,l+8])
     us.append([(.016+.464*(j-1+m)/27,.56+.31*(k+o)/8) for m,o in [(0,0),(0,1),(1,1),(1,0)]])
  for j in [0,27]:
   fs.append([8*j+k for k in range(8)]);us.append([(.13+.05*cos(k*pi/4),.7+.05*sin(k*pi/4)) for k in range(8)])
  add(vs,fs,0,cs,us)
 for j in range(8):
  x0=s*(j+.5)*.296
  box((x0,0,0),(.303,4.45,.18),0,.012,axis=1,warp=lambda x,y,z:(x,y,roof(x0+x,0)-.158+z))
 for row in range(4):
  count=7+row%2;w=4.48/count
  for j in range(count):
   u=(j+.5-count/2)*w
   mid=.3+row*.591+R(-.021,.021)
   def tile(x,y,z):
    xx=s*mid+x
    return (x,y,roof(xx,u+y)+.029+z+.147*s*x+.029*(1-(y/(w*.5))**2))
   box((s*mid,u,0),(.721,w+.006,.139),2,.039,mult(white,R(.78,1)),0,tile,.008,shade=lambda x,y,z:.45+.55*(x if s==1 else 1-x))
for j in range(6):
 y=-2.28+.76*(j+.5)
 swept((0,y,4.622+.115*(y/2.3)**2),.298,.115,.79,.14,pi-.14,2,white)
for j in range(7):
 y=-2.29+.763*j
 swept((0,y,4.622+.115*(y/2.3)**2),.343,.121,.142,.08,pi-.08,2,(1,.96,.91))
for t in [-1,1]:box((0,t*2.24,4.548),(.295,.35,.58),0,.04)
# masonry chimney
for j in range(6):
 for k in [-1,1]:
  box((1.12+(.218*k if j%2 else 0),1.16+(.218*k if not j%2 else 0),3.15+j*.369),(.452,.86,.401) if j%2 else (.86,.452,.401),3,.078,mult(stone,R(.76,1.05)),noise=.029,seg=2)
box((1.12,1.16,5.236),(1.055,1.06,.248),3,.075,noise=.026,seg=2)
box((1.12,1.16,5.361),(.61,.61,.049),3,.021,(.065,.061,.055))
# entry
dx=-.645
for j in range(8):
 x=(j-3.5)*.152
 box((dx+x,-1.985,0),(.151,.125,2.2),0,.013,mult((.63,.48,.41),R(.8,1.14)),2,lambda a,b,z:(a,b,.345+(z/2.2+.5)*(1.46+sqrt(max(0,.624**2-(x+a)**2)))))
box((dx,-1.954,1.11),(1.4,.05,1.72),0,.01,shadow)
swept((dx,-2.026,1.8),.716,.247,.238,0,pi,0,oak,28)
for s in [-1,1]:
 box((dx+s*.716,-2.02,.965),(.248,.24,1.72),0,.029,noise=.006)
 box((dx+s*.716,-2.043,1.813),(.286,.293,.209),0,.026)
box((dx,-2.05,2.51),(.309,.288,.32),0,.028,warp=lambda x,y,z:(x*(1+z*.86),y,z))
box((dx,-2.32,.178),(1.49,.798,.362),3,.079,noise=.028,seg=2)
iron=(.085,.066,.059);brass=(.96,.48,.086)
def lathe(pos,r,d,i,c,n=16,tube=None):
 vs=[];fs=[]
 for j in range(n):
  a=2*pi*j/n
  for k in range(8):
   b=k*pi/4
   rr=r+tube*cos(b) if tube else r*max(.001,sin(pi*k/7))
   vs.append((pos[0]+rr*cos(a),pos[1]+(tube*sin(b) if tube else d*cos(pi*k/7)),pos[2]+rr*sin(a)))
   if k<7 or tube:
    fs.append([8*u% (8*n)+v for u,v in [(j,k),(j+1,k),(j+1,(k+1)%8),(j,(k+1)%8)]])
 add(vs,fs,i,[c]*len(vs))
for z in [.823,1.73]:
 box((dx-.312,-2.082,z),(.602,.068,.122),4,.017,iron)
 box((dx-.569,-2.095,z),(.111,.124,.27),4,.03,iron)
 box((dx-.016,-2.083,z),(.138,.066,.138),4,.014,iron,warp=lambda x,y,z:((x+z)*.707,y,(z-x)*.707))
 for a in [-.45,-.251,-.043]:lathe((dx+a,-2.117,z),.029,.021,4,(.21,.17,.14),10)
lathe((dx+.389,-2.077,1.35),.118,.043,5,(.46,.212,.05))
lathe((dx+.389,-2.135,1.345),.059,.066,5,brass)
lathe((dx+.389,-2.155,1.226),.128,.03,5,brass,24,.027)
# hearth light
wx=.922
box((wx,-1.97,1.74),(.827,.11,.775),6,.017,(1,.49,.035))
for s in [-1,1]:
 box((wx+s*.389,-2.044,1.74),(.147,.226,.791),0,.022)
 box((wx,-2.056,1.74+s*.423),(.995,.297 if s<0 else .236,.191),0,.032,noise=.006)
box((wx,-2.048,1.74),(.076,.106,.697),0,.011)
box((wx,-2.045,1.74),(.698,.102,.075),0,.011)
# turf
vs=[(0,0,.005)];cs=[(.3,.214,.083)];fs=[]
N=96
for j in range(1,15):
 for k in range(N):
  t=2*pi*k/N;r=j/14*(1+.025*sin(7*t)+R(-.021,.021))
  x=2.89*r*copysign(abs(cos(t))**.72,cos(t));y=3.025*r*copysign(abs(sin(t))**.72,sin(t))
  vs.append((x,y,R(-.018,.024)-.04*(j==14)))
  cs.append(mult((.49,.274,.112) if (abs(x-dx)<.76 and y<-2) or R(0,1)<.26 else (.295,.304,.05),R(.56,1.14)))
  a=1+(j-1)*N+k;h=1+(j-1)*N+(k+1)%N
  fs.append([0,a,h] if j==1 else [a-N,a,h,h-N])
add(vs,fs,1,cs,[[(.755+vs[k][0]*.078,.75+vs[k][1]*.074) for k in f] for f in fs])
for j in range(81):
 t=R(0,2*pi);x=R(2.25,2.54)*copysign(abs(cos(t))**.45,cos(t));y=R(2.24,2.55)*copysign(abs(sin(t))**.45,sin(t))
 if abs(x-dx)<.8 and y<0:continue
 size=R(.135,.46)
 if j in [1,2,3]:x,y,size=[(-2.15,-2.16,.52),(2.09,-2.2,.54),(2.25,1.99,.56)][j-1]
 if j%4==0:box((x,y,.015),(.162,.144,.102),3,.04,noise=.012);continue
 for k in range(8):
  a=k*pi/4+R(-.24,.24);h=size*R(.55,1.17)
  vs=[];cs=[];fs=[]
  for m in range(4):
   u=m/3;l=h*(.07+.57*u*u);w=h*.124*(1-u**3)
   for s in [-1,1]:
    vs.append((x+l*cos(a)+s*w*sin(a),y+l*sin(a)-s*w*cos(a),h*(u-.3*u**3)-.012))
    cs.append(mult((.44,.5,.045),(.21+.78*u)*R(.72,1.21)))
   if m:fs.append([2*m-2,2*m-1,2*m+1,2*m])
  add(vs,fs,7,cs)
mesh=bpy.data.meshes.new('Hearth');mesh.from_pydata(verts,[],faces)
for m in mats:
 m.use_backface_culling=False;mesh.materials.append(m)
uv=mesh.uv_layers.new();col=mesh.color_attributes.new(name='Patina',type='BYTE_COLOR',domain='CORNER')
uv=mesh.uv_layers.active
for f,i in zip(mesh.polygons,ids):f.material_index=i
for j,(a,c) in enumerate(zip(uvs,colors)):
 uv.data[j].uv=a;col.data[j].color=c
bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
obj=bpy.data.objects.new('Briar Cottage',mesh);bpy.context.collection.objects.link(obj)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('cottage.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_yup=True)
data=open('cottage.glb','rb').read()
g=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
assert len(g['images'])==1 and 'bufferView' in g['images'][0] and all('COLOR_0' in p['attributes'] for p in g['meshes'][0]['primitives'])
print(len(data))

