"""Combine the mare's construction volumes into a skinnable outer coat.

The shaped volumes in horse.py use game axes. Blender stores (x,-z,y).
A fine signed-volume union precedes smoothing and curvature-based reduction.
The four limb chains, poll and nostril weights are rebuilt on the new shell.
"""
from math import exp, sin, cos
import bpy
from mathutils import Vector


def smooth(a,b,x):
    f=min(1.,max(0.,(x-a)/(b-a)))
    return f*f*(3-2*f)


def bell(a,b):
    return exp(-a*a-b*b)


def anatomy(x,y,z):
    """Fine relief on the unified surface. Maintain bilateral symmetry."""
    side=-1 if x<0 else 1
    u=abs(x)
    if z<-.98 and y>1.37:
        # Broad masseter, facial crest, orbital hollow and upper orbital ridge.
        d=.013*bell((y-1.795)/.092,(z+1.194)/.087)
        d+=.006*bell((y-1.814-.66*(z+1.31))/.018,(z+1.309)/.077)
        d-=.008*bell((y-1.879)/.022,(z+1.302)/.042)
        d+=.0095*bell((y-1.917-.19*(z+1.3))/.019,(z+1.309)/.051)
        d-=.0042*bell((y-1.729)/.066,(z+1.29)/.038)
        x+=side*smooth(.013,.082,u)*d
        if y<1.59:
            # The centre of the nostril sinks into the muzzle. Its rolled rim
            # bulges on the upper side, opening towards the bridle's noseband.
            a=(.571*(u-.072)+.821*(z+1.507))
            b=y-1.504+.244*a
            length=.038+.007*smooth(-.021,.02,b)
            r=((a/length)**2+(b/(.018+.006*smooth(-.017,.026,-a)))**2)**.5
            amount=(-.027*(1.-smooth(.35,1.02,r))+.0087*exp(-((r-1.12)/.32)**2))
            amount*=smooth(.055,.083,.821*u-.571*(z+1.48))
            x+=side*.821*amount
            z-=.571*amount
            # Soft break between the two lips.
            w=y-1.453-.16*(z+1.495)
            lip=exp(-(w/.005)**2)*.005
            x-=side*lip*smooth(.023,.076,abs(x))
            z+=lip*smooth(1.513,1.559,-z)
    # Subtle muscle planes. They follow the limb weights rather than the camera.
    if .62<y<1.66 and u>.066:
        bulge=.009*bell((z+.61-.205*(y-1.2))/.09,(y-1.23)/.194)
        bulge-=.006*bell((z+.47-.32*(y-1.2))/.041,(y-1.164)/.183)
        bulge+=.013*bell((z-.565-.36*(y-1.24))/.111,(y-1.272)/.22)
        bulge-=.009*bell((z-.697-.16*(y-1.24))/.051,(y-1.177)/.184)
        bulge-=.007*bell((z-.307+.21*(y-1.2))/.062,(y-1.28)/.138)
        x+=side*bulge*smooth(.17,.284,u)
    if -.995<z<-.52 and y>1.35:
        # Jugular furrow curves from the lower cheek into the breast.
        a=(y-1.522+1.27*(z+.826))/.056
        x-=side*.0058*bell(a,(z+.794)/.146)*smooth(.055,.161,u)
    return x,y,z


def weights(x,y,z):
    u=abs(x)
    side='L' if x<0 else 'R'
    if z<-1.31 and y<1.623:
        nostril=bell((y-1.504)/.061,(z+1.507)/.072)*smooth(.024,.065,u)
        return {'head':1.-nostril,'nose'+side:nostril}
    # Keep the skull rigid up to the poll. Blend the throat over the upper neck.
    head=smooth(.954,1.16,-z+.12*(y-1.845))
    neck=smooth(.003,1.07,(y-1.292)*2.52+(-.64-z)*1.151)
    trunk={'body':(1-neck)*(1-head),'neck':neck*(1-head),'head':head}
    if y>=1.533 or abs(z)<.138 or (z<-.898 and y>1.08):
        return trunk
    fore=z<0
    limb=('F' if fore else 'H')+side
    joints=(.879,.514,.18) if fore else (.889,.558,.18)
    # The brisket and inner groin stay connected even at full extension.
    influence=1.-smooth(.839,1.525,y)
    influence*=smooth(.132,.388,abs(z))
    influence*=1.-smooth(.82,1.016,y)*(1.-smooth(.012,.153,u))
    if fore:influence*=1.-smooth(.775,.895,-z)
    weight={group:f*(1-influence) for group,f in trunk.items()}
    for j,(height,radius) in enumerate(zip(joints,(.172,.115,.073))):
        if y>height-radius:
            t=smooth(height-radius,height+radius,y)
            weight[limb+str(j)]=t*influence
            weight[limb+str(j+1)]=(1-t)*influence
            break
    else:
        weight[limb+'3']=influence
    return {k:v for k,v in weight.items() if v>1.e-6}


def fuse_coat(verts,faces,colors,skin,surfaces,selected,coat):
    # The bridle, ears, each strand of the mane, hooves and independent eyelids
    # are retained as separate shells. No texture coordinates are resampled.
    keep=[i for i in range(len(verts)) if i not in selected]
    source=sorted(selected)
    lut={i:j for j,i in enumerate(source)}
    out={i:j for j,i in enumerate(keep)}
    mesh=bpy.data.meshes.new('Volumes')
    mesh.from_pydata([verts[i] for i in source],[],[[lut[i] for i in f] for f in faces if f[0] in selected])
    mesh.validate()
    mesh.update()
    obj=bpy.data.objects.new('Coat',mesh)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    mesh.remesh_voxel_size=.007
    mesh.use_remesh_preserve_volume=True
    bpy.ops.object.voxel_remesh()
    print('coat reconstruction',len(obj.data.vertices))
    smooth_mod=obj.modifiers.new('Continuous hide','SMOOTH')
    smooth_mod.factor=.69
    smooth_mod.iterations=26
    bpy.ops.object.modifier_apply(modifier=smooth_mod.name)
    points=[anatomy(v.co.x,v.co.z,-v.co.y) for v in obj.data.vertices]
    for v,(x,y,z) in zip(obj.data.vertices,points):
        v.co=(x,-z,y)
    obj.data.update()
    # The decimator keeps more vertices along tight curvatures.
    dec=obj.modifiers.new('Silhouette','DECIMATE')
    dec.ratio=min(1.,20600/max(1,len(obj.data.vertices)))
    dec.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=dec.name)
    print('coat after simplification',len(obj.data.vertices))
    faces[:]=[[out[i] for i in f] for f in faces if f[0] not in selected]
    for stream in (verts,colors,skin,surfaces):
        stream[:]=[stream[i] for i in keep]
    for v in obj.data.vertices:
        x,z,y=v.co
        p=Vector((x,y,-z))
        verts.append(tuple(v.co))
        colors.append(coat(p))
        skin.append(weights(*p))
        surfaces.append(1)
    base=len(keep)
    faces.extend([[base+i for i in f.vertices] for f in obj.data.polygons])
    data=obj.data
    bpy.data.objects.remove(obj,do_unlink=True)
    if not data.users:
        bpy.data.meshes.remove(data)
