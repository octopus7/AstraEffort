import bpy as b, os, sys
from math import *
from mathutils import Vector as V, Matrix as M
from mathutils.kdtree import KDTree
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.fps=30
sc.frame_end=32
sc.tool_settings.use_keyframe_insert_auto=False
verts=[]; faces=[]; groups=[]
def loft(x,rows,names):
    base=len(verts)
    for i,(z,w,d,y,*offset) in enumerate(rows):
        for j in range(32):
            a=j*pi/16
            verts.append((x+(offset or [0])[0]+w*cos(a),y+d*sin(a),z))
            groups.append(next(k for h,k in names if z<=h))
            if i:
                p=base+i*32+j;q=base+i*32+(j+1)%32
                faces.append((p-32,q-32,q,p))
    faces.extend([tuple(reversed(range(base,base+32))),tuple(range(len(verts)-32,len(verts)))])
loft(0,[
(.845,.06,.065,0),(.88,.135,.10,.006),(.945,.17,.124,.014),(1.01,.16,.11,.01),(1.11,.134,.094,0),(1.19,.145,.104,-.004),(1.31,.18,.12,-.012),(1.38,.19,.122,-.017),(1.44,.213,.099,-.009),(1.477,.19,.078,0),(1.505,.109,.068,0),(1.53,.063,.061,-.01),(1.61,.059,.064,-.03)],[(1.045,'Pelvis'),(1.49,'Chest'),(2,'Neck')])
loft(0,[(1.555,.031,.04,-.088),(1.574,.061,.079,-.064),(1.63,.082,.098,-.049),(1.697,.092,.11,-.04),(1.746,.083,.098,-.037),(1.78,.059,.069,-.037),(1.797,.028,.036,-.037),(1.8,.01,.01,-.037)],[(2,'Head')])
for s,k in [(1,'.L'),(-1,'.R')]:
    loft(.092*s,[(.042,.03,.038,0),(.09,.038,.048,0),(.15,.033,.043,.001),(.23,.042,.052,.008),(.335,.06,.076,.016),(.39,.057,.066,.011),(.478,.049,.054,-.003),(.525,.055,.062,-.008),(.57,.056,.065,-.005),(.68,.073,.089,-.014),(.79,.084,.108,-.009),(.9,.089,.116,.004),(.971,.078,.084,0)],[(.095,'Foot'+k),(.52,'Shin'+k),(2,'Thigh'+k)])
    loft(.092*s,[(.001,.042,.111,-.061),(.009,.051,.135,-.066),(.035,.053,.135,-.066),(.053,.05,.119,-.055),(.072,.046,.087,-.029),(.106,.037,.049,0)],[(2,'Foot'+k)])
    loft(.226*s,[(.649,.012,.021,-.018,.036*s),(.668,.022,.042,-.016,.036*s),(.733,.029,.05,-.013,.035*s),(.782,.027,.034,-.004,.034*s),(.817,.026,.033,0,.033*s),(.91,.038,.049,0,.029*s),(1.025,.049,.059,.005,.023*s),(1.106,.039,.047,.008,.018*s),(1.2,.052,.063,.003,.013*s),(1.318,.06,.069,0,.006*s),(1.398,.073,.079,0),(1.45,.068,.072,0,-.012*s),(1.478,.043,.053,0,-.028*s),(1.487,.02,.027,0,-.041*s)],[(.81,'Hand'+k),(1.11,'Forearm'+k),(2,'Arm'+k)])
def active(o):
    b.ops.object.select_all(action='DESELECT')
    o.select_set(True);b.context.view_layer.objects.active=o
def obj(name,data):
    o=b.data.objects.new(name,data);sc.collection.objects.link(o);active(o);return o
mesh=b.data.meshes.new('Silhouette')
mesh.from_pydata(verts,[],faces);mesh.update()
body=obj('Silhouette',mesh)
mesh.remesh_voxel_size=.009
b.ops.object.voxel_remesh()
def apply(kind,**props):
    mod=body.modifiers.new(kind,kind)
    for key,val in props.items():setattr(mod,key,val)
    b.ops.object.modifier_apply(modifier=mod.name)
apply('SMOOTH',factor=.62,iterations=6)
apply('DECIMATE',ratio=.4)
b.ops.object.shade_smooth()
mat=b.data.materials.new('Graphite');mat.diffuse_color=(.19,.21,.235,1);mat.roughness=.85
mesh.materials.append(mat)
# Assign face materials in rest space so markings follow the skin in FBX too.
line=b.data.materials.new('Surface contours')
line.diffuse_color=(.81,.88,.95,1)
mesh.materials.append(line)
import bmesh
bm=bmesh.new()
bm.from_mesh(mesh)
levels=[.045+.10*i for i in range(18)]
for h in levels:
    for dz in [-.003,.003]:
        bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=.00001,plane_co=(0,0,h+dz),plane_no=(0,0,1))
bm.to_mesh(mesh)
bm.free()
mesh.update()
for poly in mesh.polygons:
    x,y,z=poly.center
    if min(abs(z-level) for level in levels)<.003:
        poly.material_index=1
tree=KDTree(len(verts))
for i,v in enumerate(verts):tree.insert(v,i)
tree.balance()
for name in set(groups):body.vertex_groups.new(name=name)
for v in mesh.vertices:
    body.vertex_groups[groups[tree.find(v.co)[1]]].add([v.index],1,'REPLACE')
b.ops.object.mode_set(mode='WEIGHT_PAINT')
b.ops.object.vertex_group_smooth(group_select_mode='ALL',factor=.9,repeat=18)
b.ops.object.vertex_group_normalize_all(lock_active=False)
b.ops.object.mode_set(mode='OBJECT')
rig=obj('Walker',b.data.armatures.new('Walker'))
b.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,parent=None):
    e=rig.data.edit_bones.new(n);e.head=h;e.tail=t
    if parent:e.parent=rig.data.edit_bones[parent]
bone('Root',(0,0,0),(0,0,.15))
bone('Pelvis',(0,0,.97),(0,0,1.06),'Root')
bone('Chest',(0,0,1.06),(0,0,1.49),'Pelvis')
bone('Neck',(0,0,1.49),(0,-.03,1.59),'Chest')
bone('Head',(0,-.03,1.59),(0,-.04,1.77),'Neck')
for s,k in [(1,'.L'),(-1,'.R')]:
    x=s*.092
    bone('Thigh'+k,(x,0,.97),(x,0,.52),'Pelvis')
    bone('Shin'+k,(x,0,.52),(x,0,.07),'Thigh'+k)
    bone('Foot'+k,(x,0,.07),(x,-.17,.03),'Shin'+k)
    bone('Arm'+k,(s*.215,0,1.416),(s*.244,0,1.11),'Chest')
    bone('Forearm'+k,(s*.244,0,1.11),(s*.26,0,.81),'Arm'+k)
    bone('Hand'+k,(s*.26,0,.81),(s*.262,-.015,.65),'Forearm'+k)
b.ops.object.mode_set(mode='OBJECT')
body.parent=rig
mod=body.modifiers.new('Skin','ARMATURE');mod.object=rig
X=lambda a:M.Rotation(a,4,'X')
Z=lambda a:M.Rotation(a,4,'Z')
T=M.Translation
def pose(n,r):
    p=rig.pose.bones[n]
    rest=p.bone.matrix_local
    prev=trans.get(p.parent.name,M.Identity(4))
    pivot=prev@rest.translation
    trans[n]=T(pivot)@r@T(-rest.translation)
    p.matrix_basis=rest.inverted()@prev.inverted()@trans[n]@rest
    p.keyframe_insert('rotation_quaternion',frame=f)
    if n=='Pelvis':p.keyframe_insert('location',frame=f)
def ease(t):
    t=min(1,max(0,t));return t*t*(3-2*t)
def foot(u):
    if u<.625:
        a=-.21*(1-ease(u/.11))+.74*ease((u-.415)/.21)
        tip=.186 if a>0 else -.044
        return .275-1.10*u+tip*(1-cos(a))-.069*sin(a),.069*cos(a)+tip*sin(a)+.001,a
    t=(u-.625)/.375
    x0,z0,a0=foot(.625-1e-8)
    x1,z1,a1=foot(0)
    return x0+(x1-x0)*ease(t)-.4125*t*(1-t)*(1-2*t),z0+(z1-z0)*ease(t)-.018*sin(pi*t)**2+.060*sin(pi*min(t/.69,1))**2+.006*sin(pi*t)**2,a0+.14*sin(pi*min(1,t*2))**2+(a1-a0)*ease((t-.17)/.76)
for f in range(1,34):
    t=(f-1)/32;w=2*pi*t
    trans={}
    yaw=-.105*cos(w)
    h=.936-.018*cos(2*w-.55)
    hip=V((.026*sin(w-.25),0,h))
    pose('Pelvis',T(hip-V((0,0,.97)))@Z(yaw))
    pose('Chest',Z(.106*cos(w-.23))@X(.055+.009*sin(2*w)))
    pose('Neck',X(.05));pose('Head',Z(.025*cos(w))@X(.012))
    for s,k in [(1,'.L'),(-1,'.R')]:
        forward,z,a=foot((t+(0 if s==1 else .5))%1)
        v=V((s*.085,-forward,z))-(trans['Pelvis']@V((s*.092,0,.97)))
        assert v.length<.9,(f,v.length)
        bend=acos(v.length/.9)
        swing=atan2(v.y,-v.z)
        side=M.Rotation(-asin(v.x/v.length),4,'Y')
        pose('Thigh'+k,X(swing)@side@X(-bend))
        pose('Shin'+k,X(swing)@side@X(bend))
        pose('Foot'+k,X(a))
        arm=.13+s*.30*cos(w-.19)
        pose('Arm'+k,X(arm))
        elbow=arm-.29+.095*s*cos(w-.65)
        pose('Forearm'+k,X(elbow));pose('Hand'+k,X(elbow+.045))
rig.animation_data.action.name='Walk_InPlace'
sc.frame_set(1)
body.select_set(True)
sc.frame_end=33
b.ops.export_scene.fbx(filepath=os.path.abspath('Walk.fbx'),use_selection=True,add_leaf_bones=False,bake_anim_simplify_factor=0,bake_anim_use_all_actions=False,bake_anim_use_nla_strips=False)
sc.frame_end=32
sc.world=b.data.worlds.new('Studio');sc.world.color=(.88,.90,.94)
b.ops.mesh.primitive_plane_add(size=100)
floor=b.context.object;floor.name='Ground'
cam=obj('Side',b.data.cameras.new('Side'));sc.camera=cam
cam.data.type='ORTHO';cam.data.ortho_scale=2.1
cam.location=(5,-.85,1.22)
cam.rotation_euler=(V((0,-.02,.9))-cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=3;sc.cycles.max_bounces=1;sc.cycles.use_denoising=True
sc.render.resolution_x=sc.render.resolution_y=600
sc.render.resolution_percentage=100
sc.view_settings.view_transform='Standard'
active(body);body.select_set(False)
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active;space.overlay.show_overlays=False;space.region_3d.view_perspective='CAMERA'
        space.shading.color_type='MATERIAL';space.shading.light='FLAT'
sc.render.filepath='//frames/'
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('KneeFix.blend'))
b.ops.render.render(animation=True)
