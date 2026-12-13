"""Beyond the Blue | Blender 5.2 | production geometry and lighting helpers."""
import bpy, sys, os, math, random, json, csv, time, re
from pathlib import Path
from math import sin, cos, pi, sqrt, exp, asin, acos, atan2, radians as rad, floor, ceil, tau
from mathutils import Vector as V, Matrix, Euler
R = random.Random(34012)
U = R.uniform
SIDE = (-1,1)
X,Y,Z = V((1,0,0)),V((0,1,0)),V((0,0,1))
O = (0,0,0)
def unit(v):return V(v).normalized()
def blend(a,b,t):return V(a).lerp(V(b),t)
def rgb(h):
    if isinstance(h,str):
        c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
        return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in c)
    return tuple(h[:3])
def rgba(h):return (*rgb(h),1)
def times(c,f):return tuple(a*f for a in rgb(c))
def newnode(t,kind,x=0,y=0):
    n=t.nodes.new(kind)
    n.location=(x,y)
    return n
def feed(t,src,dst):
    if isinstance(src,bpy.types.NodeSocket):t.links.new(src,dst)
    else:dst.default_value=src
def scalar(t,op,x,b=0,clamp=False):
    n=newnode(t,'ShaderNodeMath')
    n.operation=op;n.use_clamp=clamp
    feed(t,x,n.inputs[0]);feed(t,b,n.inputs[1])
    return n.outputs[0]
def vec(t,op,x,b):
    n=newnode(t,'ShaderNodeVectorMath')
    n.operation=op
    feed(t,x,n.inputs[0]);feed(t,b,n.inputs[1])
    return n.outputs[0]
def tint(t,s,c):
    n=newnode(t,'ShaderNodeMixRGB');n.blend_type='MULTIPLY'
    n.inputs[0].default_value=1
    feed(t,s,n.inputs[1]);feed(t,rgba(c),n.inputs[2])
    return n.outputs[0]
def ramp(t,s,pairs,method='EASE'):
    n=newnode(t,'ShaderNodeValToRGB')
    q=n.color_ramp;q.interpolation=method
    for i,(pos,color) in enumerate(pairs):
        e=q.elements[i] if i<2 else q.elements.new(pos)
        e.position=pos;e.color=rgba(color)
    feed(t,s,n.inputs[0])
    return n.outputs[0]
def noise(t,coord,scale,det=5,rough=.66):
    n=newnode(t,'ShaderNodeTexNoise')
    feed(t,coord,n.inputs[0]);n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough
    return n.outputs[0]
def tex(t,name,coord=None,box=False,limit=False):
    n=newnode(t,'ShaderNodeTexImage',-600,60)
    n.image=bpy.data.images.load(str(TEX/(name+'.png')),check_existing=True)
    if box:n.projection='BOX';n.projection_blend=.13
    if limit:n.extension='EXTEND'
    if coord is not None:feed(t,coord,n.inputs[0])
    return n.outputs[0]
def base(name,col='FFFFFF',met=0,rough=.5):
    m=bpy.data.materials.new(name);m.use_nodes=True
    m.diffuse_color=rgba(col)
    t=m.node_tree;t.nodes.clear()
    b=newnode(t,'ShaderNodeBsdfPrincipled',30,100);out=newnode(t,'ShaderNodeOutputMaterial',350,100)
    feed(t,b.outputs[0],out.inputs[0])
    b.inputs['Base Color'].default_value=rgba(col);b.inputs['Metallic'].default_value=met;b.inputs['Roughness'].default_value=rough
    return m,t,b
def bump(t,b,s,d=.0015,strength=.32):
    n=newnode(t,'ShaderNodeBump')
    n.inputs['Distance'].default_value=d;n.inputs['Strength'].default_value=strength
    feed(t,s,n.inputs['Height']);feed(t,n.outputs[0],b.inputs['Normal'])
def mat(name,c,me=0,r=.53,grain=0,d=.003,ct=.43):
    m,t,b=base(name,c,me,r)
    if grain:
        uv=newnode(t,'ShaderNodeTexCoord').outputs['Object']
        s=noise(t,uv,grain)
        feed(t,ramp(t,s,[(.22,times(c,1-ct)),(.73,times(c,1+ct))]),b.inputs[0])
        feed(t,scalar(t,'ADD',r-.18,scalar(t,'MULTIPLY',s,.36)),b.inputs['Roughness'])
        bump(t,b,noise(t,uv,grain*11,3),d)
    return m
def rawshader(name):
    m=bpy.data.materials.new(name);m.use_nodes=True
    t=m.node_tree;t.nodes.clear()
    return m,t,newnode(t,'ShaderNodeOutputMaterial',460,0).inputs[0]
def emit(name,c,strength=1):
    m,t,out=rawshader(name)
    n=newnode(t,'ShaderNodeEmission')
    n.inputs[0].default_value=rgba(c);n.inputs[1].default_value=strength
    feed(t,n.outputs[0],out);m.diffuse_color=rgba(c)
    return m
def shine(m):return next(n for n in m.node_tree.nodes if n.type=='EMISSION').inputs[1]
def glass(name,c,fac=.16,rough=.055):
    m,t,b=base(name,c,.65,rough)
    n=newnode(t,'ShaderNodeBsdfTransparent');n.inputs[0].default_value=rgba('F9FDFF')
    mix=newnode(t,'ShaderNodeMixShader')
    fr=newnode(t,'ShaderNodeFresnel');fr.inputs[0].default_value=1.48
    feed(t,scalar(t,'ADD',fr.outputs[0],fac,True),mix.inputs[0])
    feed(t,n.outputs[0],mix.inputs[1]);feed(t,b.outputs[0],mix.inputs[2])
    feed(t,mix.outputs[0],next(k for k in t.nodes if k.type=='OUTPUT_MATERIAL').inputs[0])
    m.diffuse_color=(*rgb(c),.2)
    return m
def paint(name,image,rough=.59,metal=0,emission=0,bump_d=0,tone=(1,1,1),clip=True):
    m,t,b=base(name,'A08F79',metal,rough)
    s=tex(t,image,limit=clip)
    s=tint(t,s,tone)
    feed(t,s,b.inputs[0])
    if emission:
        feed(t,s,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emission
    if bump_d:bump(t,b,s,bump_d)
    return m
def arrange(t):
    levels={}
    def visit(node,d):
        if d<=levels.get(node,-1):return
        levels[node]=d
        for sock in node.inputs:
            for l in sock.links:visit(l.from_node,d+1)
    for n in t.nodes:
        if not n.outputs:visit(n,0)
    cnt={}
    for n,d in levels.items():
        n.location=(400-320*d,-cnt.get(d,0));cnt[d]=cnt.get(d,0)+(860 if n.type=='BSDF_PRINCIPLED' else 465)
def group(name):
    global C
    C=bpy.data.collections.new(name);S.collection.children.link(C)
    return C
def link(n,data,loc=O,p=None,rot=O):
    ob=bpy.data.objects.new(n,data);C.objects.link(ob)
    ob.parent=p;ob.location=loc;ob.rotation_euler=rot
    return ob
def null(name,loc=O,p=None,rot=O,size=.1):
    a=link(name,None,loc,p,rot);a.empty_display_size=size
    return a
def keys(o,prop,*pairs):
    for f,v in pairs:
        setattr(o,prop,v)
        o.keyframe_insert(data_path=prop,frame=f)
    return o
def move(o,*pairs):return keys(o,'location',*pairs)
def turn(o,*pairs):return keys(o,'rotation_euler',*pairs)
def scale(o,*pairs):return keys(o,'scale',*((k,3*(s,) if isinstance(s,(float,int)) else s) for k,s in pairs))
def lin(ob,cut=None):
    if ob.animation_data and ob.animation_data.action:
        for l in ob.animation_data.action.layers:
            for strip in l.strips:
                for bag in strip.channelbags:
                    for c in bag.fcurves:
                        for k in c.keyframe_points:
                            if cut is None:k.interpolation='LINEAR'
                            elif k.co.x==cut:k.interpolation='CONSTANT'
def bevel(ob,width,segs=2):
    b=ob.modifiers.new('Highlight chamfer','BEVEL')
    b.width=width;b.segments=segs;b.limit_method='ANGLE';b.angle_limit=.54;b.harden_normals=True
    return ob
def sub(o,n=1):
    b=o.modifiers.new('Surface continuity','SUBSURF');b.levels=n;b.render_levels=n
    return o
def mesh(name,vs,fs,mt,loc=O,p=None,rot=O,uv=None,smooth=False,ids=None,bv=0):
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs)
    if mt:
        for m in (mt if type(mt)==list else [mt]):me.materials.append(m)
    if ids is not None:me.polygons.foreach_set('material_index',ids)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(fs) if smooth==True else smooth)
    if uv is not None:
        l=me.uv_layers.new(name='Surface')
        vals=[v for f in fs for j in f for v in uv[j]]
        l.data.foreach_set('uv',vals)
    me.update()
    obj=link(name,me,loc,p,rot)
    if bv:bevel(obj,bv)
    return obj
def grid(n,m,wrap=False):
    return [(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m-1) for i in range(n if wrap else n-1)]
def patch(name,n,m,func,material,parent=None,uv=None,smooth=True):
    vs=[];uvs=[]
    for j in range(m):
        for i in range(n):
            u,v=i/(n-1),j/(m-1)
            vs.append(func(u,v));uvs.append(uv(u,v) if uv else (u,v))
    return mesh(name,vs,grid(n,m),material,p=parent,uv=uvs,smooth=smooth)
corners=[(x*.5,y*.5,z*.5) for z in SIDE for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))]
boxfaces=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
class Parts:
    def __init__(self):
        self.v=[];self.f=[];self.sm=[];self.ids=[];self.ms=[]
    def add(self,v,f,m,smooth=False):
        if m not in self.ms:self.ms.append(m)
        k=len(self.v);self.v.extend(v);self.f.extend(tuple(j+k for j in a) for a in f)
        self.sm.extend([smooth]*len(f) if type(smooth)!=list else smooth);self.ids.extend([self.ms.index(m)]*len(f))
    def box(self,c,size,m,r=None):
        a,b,d=size
        if r is None:
            x,y,z=c;v=[(x+i*a,y+j*b,z+k*d) for i,j,k in corners]
        else:
            M=r if isinstance(r,Matrix) else Euler(r).to_matrix()
            v=[V(c)+M@V((i*a,j*b,k*d)) for i,j,k in corners]
        self.add(v,boxfaces,m)
    def beam(self,a,b,w,m,h=None):
        d=V(b)-V(a)
        if d.length>1e-7:self.box(blend(a,b,.5),(w,h or w,d.length),m,unit(d).to_track_quat('Z','Y').to_matrix())
    def tube(self,a,b,r,m,n=12,r2=None,caps=True):
        a,b=V(a),V(b);w=unit(b-a)
        u=unit(w.cross(Y if abs(w.y)<.96 else X));v=w.cross(u)
        ring=[u*cos(i*tau/n)+v*sin(i*tau/n) for i in range(n)]
        vs=[a+t*r for t in ring]+[b+t*(r if r2 is None else r2) for t in ring]
        fs=grid(n,2,True);ss=[True]*n
        if caps:
            fs+=[tuple(reversed(range(n))),tuple(range(n,n*2))];ss+=[False,False]
        self.add(vs,fs,m,ss)
    def pipe(self,pts,r,m,n=8):
        for a,b in zip(pts,pts[1:]):self.tube(a,b,r,m,n,caps=False)
    def ell(self,c,size,m,n=18,r=None):
        M=(Euler(r).to_matrix() if r else None);a,b,d=size
        v=[];k=max(5,n//2)
        for j in range(k+1):
            lat=(j/k-.5)*(pi-.0002)
            for i in range(n):
                q=V((a*cos(lat)*cos(i*tau/n),b*cos(lat)*sin(i*tau/n),d*sin(lat)))
                v.append(V(c)+(M@q if M else q))
        self.add(v,grid(n,k+1,True),m,True)
    def ring(self,c,radius,bar,m,axis=Z,n=64,d=8,start=0,end=tau):
        w=unit(axis);u=unit((Y if abs(w.y)<.96 else Z).cross(w));v=w.cross(u);vs=[]
        for i in range(n+1):
            a=start+(end-start)*i/n;e=u*cos(a)+v*sin(a)
            for j in range(d):
                b=tau*j/d
                vs.append(V(c)+(radius+bar*cos(b))*e+w*(bar*sin(b)))
        self.add(vs,[f[::-1] for f in grid(d,n+1,True)],m,True)
    def finish(self,name,p=None,bv=0,loc=O,rot=O):
        return mesh(name,self.v,self.f,self.ms,loc,p,rot,smooth=self.sm,ids=self.ids,bv=bv)
def box(n,c,s,m,bv=0,p=None,r=O):
    t=Parts();t.box(O,s,m);return t.finish(n,p,bv,c,r)
def ell(n,c,s,m,p=None,r=O,k=30):
    t=Parts();t.ell(O,s,m,k);return t.finish(n,p,0,c,r)
def tube(n,a,b,r,m,p=None,k=24,r2=None,bv=0):
    t=Parts();t.tube(a,b,r,m,k,r2);return t.finish(n,p,bv)
def curve(n,pts,r,m,p=None,smooth=True,cyclic=False):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.fill_mode='FULL';cu.resolution_u=4
    cu.bevel_depth=r;cu.bevel_resolution=2;cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER' if smooth else 'POLY')
    pp=sp.bezier_points if smooth else sp.points;pp.add(len(pts)-1)
    for pt,xy in zip(pp,pts):
        if smooth:
            pt.co=xy[:3];pt.handle_left_type='AUTO';pt.handle_right_type='AUTO'
        else:pt.co=(*xy[:3],1)
        if len(xy)>3:pt.radius=xy[3]
    sp.use_cyclic_u=cyclic;cu.materials.append(m)
    return link(n,cu,O,p)
def label(n,text,c,size,m,p=None,r=(pi/2,0,0),font='bahnschrift.ttf',track=1.1,depth=.002):
    cu=bpy.data.curves.new(n,'FONT');cu.body=text;cu.size=size;cu.space_character=track
    fp=Path('C:/Windows/Fonts')/font
    if fp.exists():cu.font=bpy.data.fonts.load(str(fp),check_existing=True)
    cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=depth;cu.materials.append(m)
    return link(n,cu,c,p,r)


def atlas(name,index,step,c=(1,1,1),met=.12,r=.57,dep=.003):
    m,t,b=base(name,'997A5B',met,r)
    uv=newnode(t,'ShaderNodeTexCoord').outputs['Object']
    # Triplanar 0..1 repeat with UV inset to keep the atlas cells isolated.
    xyz=vec(t,'MULTIPLY',uv,(1/step,)*3)
    xyz=vec(t,'ABSOLUTE',xyz,O) if False else xyz
    fract=newnode(t,'ShaderNodeVectorMath');fract.operation='FRACTION';feed(t,xyz,fract.inputs[0])
    s=vec(t,'MULTIPLY',fract.outputs[0],(.490,)*3)
    # Image lookup after axis projection prevents side faces from sampling a neighboring tile.
    nn=newnode(t,'ShaderNodeNewGeometry')
    norm=newnode(t,'ShaderNodeVectorTransform');norm.vector_type='NORMAL';norm.convert_from='WORLD';norm.convert_to='OBJECT'
    feed(t,nn.outputs['Normal'],norm.inputs[0])
    ab=newnode(t,'ShaderNodeVectorMath');ab.operation='ABSOLUTE';feed(t,norm.outputs[0],ab.inputs[0])
    sep=newnode(t,'ShaderNodeSeparateXYZ');feed(t,ab.outputs[0],sep.inputs[0]);a,y,z=sep.outputs[:3]
    v=newnode(t,'ShaderNodeSeparateXYZ');feed(t,s,v.inputs[0]);i,j,k=v.outputs[:3]
    def choose(test,x,y):
        return scalar(t,'ADD',scalar(t,'MULTIPLY',test,x),scalar(t,'MULTIPLY',scalar(t,'SUBTRACT',1,test),y))
    u=choose(scalar(t,'GREATER_THAN',a,scalar(t,'MAXIMUM',y,z)),j,i)
    vv=choose(scalar(t,'GREATER_THAN',z,scalar(t,'MAXIMUM',y,a)),j,k)
    cmb=newnode(t,'ShaderNodeCombineXYZ')
    feed(t,scalar(t,'ADD',u,.005+.5*(index%2)),cmb.inputs[0])
    feed(t,scalar(t,'ADD',vv,.005+.5*(1-index//2)),cmb.inputs[1])
    pic=tex(t,'surfaces',cmb.outputs[0],limit=True)
    feed(t,tint(t,pic,c),b.inputs[0])
    if dep:bump(t,b,pic,dep,.4)
    return m
def backdrop(name,idx,cen,w,h,energy=1,p=None,arc=0,flat=False):
    m,t,out=rawshader(name);em=newnode(t,'ShaderNodeEmission')
    feed(t,tex(t,'horizons',limit=True),em.inputs[0]);em.inputs[1].default_value=energy
    feed(t,em.outputs[0],out);m.cycles.emission_sampling='NONE'
    def fn(u,v):
        x=w*(u-.5);b=h*(v-.5)
        return V(cen)+(V((x,b,0)) if flat else V((x,-arc*(2*u-1)**2,b)))
    ob=patch(name,50,2,fn,m,p,lambda u,v:(u*.99+.005, (2-idx+v*.97+.015)/3))
    ob.visible_shadow=False
    return ob
def light(name,loc,to,energy,c,size=2,typ='AREA',p=None,sy=None):
    d=bpy.data.lights.new(name,typ);d.energy=energy;d.color=rgb(c)
    if typ=='AREA':
        d.shape='DISK' if not sy else 'RECTANGLE';d.size=size
        if sy:d.size_y=sy
    elif typ=='SUN':d.angle=size
    else:d.shadow_soft_size=size
    ob=link(name,d,loc,p)
    if typ!='POINT':ob.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler()
    return ob
def settings(s):
    s.render.engine='CYCLES';s.cycles.device='GPU'
    s.render.resolution_x=1280;s.render.resolution_y=544;s.render.resolution_percentage=100
    s.render.fps=24;s.render.fps_base=1
    s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_depth='16';s.render.image_settings.exr_codec='ZIP'
    s.render.filepath='//output/frames/'+s.name.split(' ')[0]+'_'
    s.render.use_motion_blur=True;s.render.motion_blur_shutter=.43
    s.cycles.samples=256;s.cycles.preview_samples=32;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.012
    s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.denoising_use_gpu=False
    s.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'
    s.cycles.max_bounces=7;s.cycles.diffuse_bounces=2;s.cycles.glossy_bounces=3;s.cycles.transmission_bounces=5
    s.cycles.transparent_max_bounces=12;s.cycles.volume_bounces=1;s.cycles.sample_clamp_indirect=6
    s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def comp(s,bloom):
    nt=bpy.data.node_groups.new(s.name+' | Optical halation','CompositorNodeTree')
    s.compositing_node_group=nt
    nt.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    src=newnode(nt,'CompositorNodeRLayers',-320,0);src.scene=s
    glare=newnode(nt,'CompositorNodeGlare')
    glare.inputs['Type'].default_value='Fog Glow'
    glare.inputs['Quality'].default_value='High'
    glare.inputs['Size'].default_value=.48
    glare.inputs['Threshold'].default_value=1.25
    glare.inputs['Strength'].default_value=bloom
    out=newnode(nt,'NodeGroupOutput',340,0)
    feed(nt,src.outputs[0],glare.inputs[0]);feed(nt,glare.outputs[0],out.inputs[0])
def scene(title,start,end,ambient='A9B7CE',power=.5,bloom=.24,exposure=0):
    global S
    S=bpy.data.scenes.new(title)
    print('BUILD',title,flush=True)
    settings(S);S.frame_start=start;S.frame_end=end
    S.cycles.samples={'01C':128,'02':128,'04A':128,'04B':128,'05':512,'06A':512,'07':512,'08':128}.get(title.split()[0],256)
    S.view_settings.exposure=exposure
    w=bpy.data.worlds.new(title+' | Environment');S.world=w;w.use_nodes=True
    bg=w.node_tree.nodes.get('Background');bg.inputs[0].default_value=rgba(ambient);bg.inputs[1].default_value=power
    if bloom:comp(S,bloom)
    sets.append(S);group('00  |  '+title)
    return S
def camera(k,loc,target,lens=35,endloc=None,endtarget=None,ap=0,focus=None,roll=0,p=None):
    sh=edit[k];a,b=sh['frames'];title=f"SH{k:02d}   {sh['name']}"
    ca=bpy.data.cameras.new(title);ca.lens=lens;ca.sensor_width=36;ca.clip_start=.025;ca.clip_end=3500;ca.display_size=.25
    ob=link(title,ca,loc,p)
    ca.dof.use_dof=ap>0;ca.dof.aperture_fstop=ap or 5.6;ca.dof.aperture_blades=9
    ca.dof.aperture_ratio=1.55
    for frame,l,t in [(a,loc,target),(b,endloc or loc,endtarget or target)]:
        direction=V(t)-V(l)
        rot=direction.to_track_quat('-Z','Y').to_euler()
        rot.rotate_axis('Z',roll)
        if frame==b:rot.make_compatible(ob.rotation_euler)
        ob.rotation_euler=rot;ob.location=l
        for attr in ('location','rotation_euler'):ob.keyframe_insert(data_path=attr,frame=frame)
        if ap:
            ca.dof.focus_distance=focus or direction.length
            ca.dof.keyframe_insert(data_path='focus_distance',frame=frame)
    m=S.timeline_markers.new(title,frame=a);m.camera=ob
    if a==S.frame_start:S.camera=ob
    sh.update(cam=ob,scene=S)
    return ob
def standard():
    global steel,alloy,iron,black,gold,brass,ivory,glassblue,amber,diode,ice,redled,rubber,hull,yellow,shade,whitepaint,rail
    steel=mat('Steel | dark satin','526171',.78,.3,4,.0007)
    rail=mat('Stainless | worn edges','B6BAC1',.81,.29,7,.00065)
    alloy=mat('Nickel | rails','B4A899',.86,.24,3,.0007)
    iron=mat('Manganese | graphite','272C34',.64,.37,5,.0013,.63)
    black=mat('Felt | black','0B0E15',.18,.49)
    shade=mat('Rubber seals','181A21',.32,.45,11,.001)
    rubber=mat('Padded charcoal leather','332A25',.03,.59,7,.0012)
    gold=mat('Burnished copper','C67D42',.77,.3,4.1,.0006)
    brass=mat('Amber trim','DEA558',.65,.28,7,.0014)
    ivory=mat('Ceramic | chalk','C1B7A1',.41,.45,4.5,.001,.3)
    glassblue=glass('Structural laminated glass','607F9D',.115)
    amber=emit('Strip | warm 2700K','FFAC51',5)
    diode=emit('Guidance dots','FFECB3',9)
    ice=emit('Strip | daylight','BFEDFF',3.6)
    redled=emit('Anti-collision','FF3513',6)
    hull=atlas('Cladding | heat shield',3,4,(.7,.79,.88),.46,.42,.011)
    yellow=atlas('Enamel | chipped yellow',2,.79,(1,.86,.51),.3,.48,.0016)
    whitepaint=mat('White graphics','FFEBCD',.05,.54)
