"""Character hands. Local sculpt guides are in mm and the resulting control meshes in metres."""
import numpy as np
from mathutils.bvhtree import BVHTree

def epidermis(i):
    c=['BD8168','814D38','C99271'][i]
    m,t,b=base('Hand  /  dermis '+str(i),c,0,.48)
    xyz=newnode(t,'ShaderNodeTexCoord').outputs['Object']
    d=noise(t,xyz,74,5,.71)
    spots=noise(t,xyz,213,3)
    s=scalar(t,'ADD',scalar(t,'MULTIPLY',d,.68),scalar(t,'MULTIPLY',spots,.32))
    pigment=ramp(t,s,[(.27,times(c,.61)),(.48,times(c,.97)),(.69,times(c,1.23))])
    attr=newnode(t,'ShaderNodeAttribute');attr.attribute_name='Perfusion'
    blush=newnode(t,'ShaderNodeMixRGB');blush.blend_type='MULTIPLY'
    feed(t,attr.outputs['Fac'],blush.inputs[0]);feed(t,pigment,blush.inputs[1])
    blush.inputs[2].default_value=(1.04,.685,.63,1)
    feed(t,blush.outputs[0],b.inputs[0])
    b.inputs['Subsurface Weight'].default_value=.23
    b.inputs['Subsurface Scale'].default_value=.0024
    b.inputs['Specular IOR Level'].default_value=.31
    feed(t,scalar(t,'ADD',.339,scalar(t,'MULTIPLY',spots,.32)),b.inputs['Roughness'])
    pores=noise(t,xyz,2400,3,.63)
    lines=noise(t,vec(t,'MULTIPLY',xyz,(1.25,.6,1)),570,4,.72)
    bump(t,b,scalar(t,'ADD',lines,scalar(t,'MULTIPLY',pores,.6)),.00041,.49)
    return m
dermis=[epidermis(i) for i in range(3)]
nailbed=mat('Nail  /  translucent keratin','D39280',0,.346,113,.000042,.13)
nailmoon=mat('Nail  /  lunula','DEA897',0,.394,84,.000055,.12)
nailrim=mat('Nail  /  free margin','E9CBB0',0,.39,170,.000048,.1)
for m in [nailbed,nailmoon,nailrim]:
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Subsurface Weight'].default_value=.32
    b.inputs['Subsurface Scale'].default_value=.001
    b.inputs['Coat Weight'].default_value=.16
    b.inputs['Coat Roughness'].default_value=.29

def section_path(t, pts, axis=Y, n=24,steps=5):
    """Cubic loft with transported, unequal transverse radii and closed tips."""
    knots=[np.array(a,dtype=float) for a in pts]
    samples=[]
    for i,(b,c) in enumerate(zip(knots,knots[1:])):
        a=knots[max(i-1,0)];d=knots[min(i+2,len(knots)-1)]
        for j in range(steps):
            u=j/steps
            samples.append(b+u*.5*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*b-3*c+d-a))))
    samples.append(knots[-1])
    vs=[]
    for i,q in enumerate(samples):
        tangent=unit(samples[min(i+1,len(samples)-1)][:3]-samples[max(0,i-1)][:3])
        if not i:major=axis.copy()
        minor=unit(tangent.cross(major))
        major=minor.cross(tangent)
        for k in range(n):
            a=tau*k/n
            v=V(q[:3])+major*(max(.08,q[3])*cos(a))+minor*(max(.08,q[4])*sin(a))
            if q[0]>-22 and q[2]>-10 and pts[-1][0]>10:
                if q[1]<0:v.y=min(-1.25,v.y)
                else:v.y=max(1.25,v.y)
            vs.append(v*.001)
    count=len(vs)
    fs=grid(n,len(samples),True)+[tuple(range(n-1,-1,-1)),tuple(range(count-n,count))]
    t.add(vs,fs,dermis[0],True)

def fuse_sculpt(name,t,parent,j,spacing,iterations):
    """Resurface the webbing, fingertips, knuckles, palm and wrist as one skin."""
    ob=mesh(name,t.v,t.f,dermis[j],p=parent)
    sc=bpy.context.scene
    if ob.name not in sc.objects:sc.collection.objects.link(ob)
    view=bpy.context.view_layer
    view.update()
    view.objects.active=ob
    ob.data.remesh_voxel_size=spacing*.001
    ob.data.use_remesh_preserve_volume=False
    with bpy.context.temp_override(active_object=ob,object=ob,selected_objects=[ob]):
        result=bpy.ops.object.voxel_remesh()
        assert 'FINISHED' in result
    if sc!=S and ob.name in sc.collection.objects:sc.collection.objects.unlink(ob)
    me=ob.data
    me.materials.clear();me.materials.append(dermis[j])
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    co=np.empty(len(me.vertices)*3,dtype=np.float32)
    me.vertices.foreach_get('co',co)
    pt=co.reshape((-1,3))*1000.
    edges=np.empty(2*len(me.edges),dtype=np.int32)
    me.edges.foreach_get('vertices',edges)
    a,b=edges[::2],edges[1::2]
    deg=np.maximum(1,np.bincount(edges,minlength=len(pt)))
    for k in range(iterations):
        for col in pt.T:
            av=(np.bincount(a,col[b],minlength=len(pt))+np.bincount(b,col[a],minlength=len(pt)))/deg
            col+=.69*(av-col)
    print('SCULPT',name,len(pt),'vertices',flush=True)
    return ob,pt

def set_tissue(ob,pts,mask):
    me=ob.data
    me.vertices.foreach_set('co',np.ascontiguousarray(pts*.001,dtype=np.float32).ravel())
    red=me.attributes.new('Perfusion','FLOAT','POINT')
    red.data.foreach_set('value',np.clip(mask,0,1).astype(np.float32))
    me.update()
    me.calc_loop_triangles()

def nail(parent,tree,center,along,normal,width,length,name):
    # Project each nail bed to the finished finger. The free edge lifts away from the pad.
    axis=unit(along);side=unit(axis.cross(V(normal)));out=side.cross(axis)
    vs=[];fs=[];ids=[]
    nx,ny=31,33
    for j in range(ny):
        v=j/(ny-1)
        for i in range(nx):
            u=2*i/(nx-1)-1
            along=(v-.5)+(.097*(1-v)-.105*v)*(1-sqrt(max(0,1-u*u)))
            along+=.01*u-.012*sin(4*u)*v**9
            s=u*(.9+.1*sin(.6+v*2.5))*(1-.106*abs(2*v-1)**8)
            basept=V(center)+axis*(length*along)+side*(s*width)
            pt,norm,_,_=tree.ray_cast((basept+out*17)*.001,-out,.035)
            if pt is None:raise ValueError(('nail projection',name,i,j))
            lift=(.36+.15*sin(pi*v)+.55*v**9-.55*(1-v)**12-.61*abs(u)**12+.026*sin(73*u))
            vs.append(pt+out*(.001*lift))
            if i and j:
                l=len(vs)-1
                fs.append((l-nx-1,l-nx,l,l-1))
                ids.append(2 if v>.944-.023*sin(pi*u) else 1 if v<.15-.174*u*u else 0)
    ob=mesh(name,vs,fs,[nailbed,nailmoon,nailrim],p=parent,smooth=True,ids=ids)
    ob.modifiers.new('Cut edge','SOLIDIFY').thickness=.00032
    sub(ob)
    pts=[vs[nx*2+i]-out*.00008 for i in range(0,nx,2)]
    curve('Cuticle  /  proximal fold',pts,.00023,dermis[0],parent)
    return ob

def ticket_sculpt(parent):
    t=Parts()
    # Axis from distal forearm through flexor retinaculum to metacarpals.
    section_path(t,[(-178,9,-84,15,19),(-159,8,-76,23,31),(-142,6,-68,22,30),
        (-124,5,-58,20.8,30.1),(-111,5,-50,21,32),(-93,7,-40,22,39),
        (-77,10,-32,19,42),(-67,13,-29,17,40),(-56,16,-24,15,32),
        (-48,16,-19,11,22),(-44,17,-17,5,12),(-42,17,-17,.7,1)])
    # Thenar mound and the first web space feed into a gently flexed IP joint.
    section_path(t,[(-135,4,-62,12,16),(-115,2,-51,19.5,23),(-89,-3,-39,18.6,23),
        (-68,-8,-29,15.8,19.6),(-56,-12,-24,13.4,16),(-47,-14.7,-18,13,14.3),
        (-32,-14,-10,11.4,12.1),(-24,-13,-5.7,11.8,12.9),(-19,-12.4,-3.3,11.9,12.6),
        (-14,-11.35,-1.3,10.5,11.28),(-6,-10.1,.2,10.7,11.45),(1,-9.51,1.1,10.3,11.0),
        (6,-9.46,1.7,9.0,9.8),(10,-9.9,2.4,6.2,7.1),(12,-10.2,2.4,3.3,4.1),(12.7,-10.4,2.6,.48,.7)])
    section_path(t,[(-91,7,-36,11,17),(-68,6,-17,15,16),(-53,6,-9,12,12),(-39,7,-7,4,4)])
    # Near-straight index with fingertip opposed to the thumb.
    section_path(t,[(-97,16,-28,10,12),(-74,20,-7,14,15),(-60,21,4,13,12),
        (-46,21,12,10.9,10.5),(-34,20,16,10,10.4),(-28,19,16.2,10.2,10.8),
        (-21,17,15,9.1,9.3),(-12,13,11.2,8.65,9.45),(-5,10.7,7.8,8.97,9.25),
        (1,8.2,4.6,9.3,8.6),(7,7.46,2,8,7.3),(11,7.84,.9,5,4.9),(12.7,8.15,.6,1,1)])
    # Progressive flexion of the last three digits. Individual pads turn back into the palm.
    section_path(t,[(-78,17,-23,12,13),(-53,21,-16,12.9,11.9),(-37,24,-10,11,10.7),
        (-22,24,-8,10.2,10.3),(-15,23,-10,10.4,10.6),(-6,21,-17,9.3,9.7),
        (1,16,-26,9.15,9.36),(3,12,-32,9.52,9.3),(1,7,-38,8.47,8.8),
        (-3,2.9,-42,7.93,8.44),(-7,1,-44,5.86,6.3),(-10,.3,-45,1,1)])
    section_path(t,[(-90,13,-44,11,14),(-62,16,-37,12.6,11.7),(-43,17,-32,10.2,10.7),
        (-32,17,-31,9.78,10.5),(-26,16,-34,10.7,10.4),(-20,13,-42.5,9.5,9.8),
        (-17.9,8,-49,9.39,9.3),(-18,2,-54,8.45,8.7),(-23,-4,-58,8,8.1),
        (-28,-7,-59,6.44,6.26),(-32,-8,-59,1.3,1.35)])
    section_path(t,[(-101,12,-60,12,15),(-79,11,-56,12,11.8),(-62,9,-53,9,9.1),
        (-52,8,-53,8.6,8.9),(-45,5,-56,8.79,8.8),(-41,0,-62,8.1,8.3),
        (-41,-6,-67,7.78,7.6),(-44,-10,-70,7.16,7.31),(-48,-13,-71,6,6),
        (-51,-14,-71,1.4,1.7)])
    ob,pts=fuse_sculpt('Noah   /   left hand · paper pinch',t,parent,0,.62,15)
    x,y,z=pts.T
    g=lambda a,w:np.exp(-(a/w)**2)
    # Flatten just the two contact pads on opposite sides of the paper.
    close=(x>-17)&(z>-13)&(z<15)
    thumb=close&(y<0)
    idx=close&(y>=0)
    y[thumb]=np.minimum(y[thumb]+1.54*g(y[thumb],3.8),-.117)
    y[idx]=np.maximum(y[idx]-1.54*g(y[idx],3.8),.117)
    # Skin compression over the thumb knuckles and at the base of the palm.
    a=.957*x+.29*z
    h=.957*z-.29*x
    fold=0
    for i,(p,w,deep) in enumerate([(-26,.56,.32),(-24.3,.34,.225),(-22.6,.53,.47),(-20.8,.46,.45),(-19.6,.3,.17),(-17.25,.48,.24),(-55.9,.64,.32),(-51.8,.5,.27),(-49,.77,.54)]):
        v=h+.6+.014*x
        d=a-p+.037*v*v+.68*np.sin(v*.39+i)+.2*np.cos(v*1.4+i)
        fold+=g(d,w)*g(v,7+i%4)*deep
    fold+=.44*g(x+118+.33*(z+36),.79)*g(z+44,19)
    fold+=.21*g(x+99+.36*(z+36),.57)*g(z+43,16)
    for w in (-5,-1.2,1.6):
        fold+=.39*g(x+76+w+.6*(z+29)+.019*(z+30)**2,.62)*g(z+31,17)
    # Flexion creases on the folded fingers, soft tendons at the wrist.
    for px,pz in [(3,-32),(-18,-50),(-41,-64)]:
        for w in (-1,1.2):
            y+=.38*g(z-pz-.29*(x-px)+w+.011*(x-px)**2,.57)*g(x-px,6)*g(y+4,10)
    y-=.79*g(z+56-.42*(x+115),4.56)*g(x+107,33)*g(y+16,6)
    y+=fold*np.clip((-y-7)*.117,0,1)
    # A quiet, warm fingertip blush, deeper at joints.
    mask=g(x+19,8)*g(z+4,16)*.84+g(x+3,17)*g(z-2,21)*.45+fold*.67
    mask+=g(x+50,12)*g(z+20,18)*.53+g(x+70,12)*g(z+7,18)*.32
    mask+=g(x,13)*g(z+35,13)*.81+g(x+20,12)*g(z+51,13)*.7+g(x+44,10)*g(z+65,12)*.6
    set_tissue(ob,pts,mask)
    tree=BVHTree.FromPolygons([v.co for v in ob.data.vertices],[f.vertices[:] for f in ob.data.polygons])
    nail(parent,tree,(-.85,-9,2.23),(1,0,.16),(0,-1,.08),7.44,16.76,'Noah  /  thumbnail')
    nail(parent,tree,(2,11,4),(1,-.28,-.49),(.31,1,-.04),6.21,12.9,'Noah  /  forefinger nail')
    for i,(center,d,n,w,l) in enumerate([
        ((-2,4,-41),(-.76,-.55,-.55),(1,-.49,-.57),6.42,12.3),
        ((-23,-4,-57),(-.8,-.61,-.32),(.5,-.12,-1),5.73,11.3),
        ((-46,-11,-70),(-.81,-.57,-.26),(.51,-.14,-1),4.87,9.6)]):
        nail(parent,tree,center,d,n,w,l,'Noah  /  curved nail '+str(i+3))
    return ob

paper_stock=mat('Calder   /   sun-bleached pulp','E5D5B1',0,.84,71,.00021,.126)
blueink=mat('Ink   /   blue-black','25363B',0,.84,156,.00013,.31)
redink=mat('Ink   /   iron oxide','924436',0,.79,57,.00008,.4)
def make_pass(parent):
    # Pinch is on the lower left. Only the free top edge curls away from the grip.
    g=null('Calder  /  passage slip',O,parent,(0,.279,0))
    rng=random.Random(34321)
    tear=[rng.uniform(-.48,.52)-.87*(i%12 in [0,1]) for i in range(145)]
    def face(u,v):
        x=u*57-16;z=v*112-23
        top=max(0,(v-.916)/.084)**2
        bend=1.5*top+.38*max(0,v-.826)**2
        crease=max(0,1-abs(v-.465)*24)**2
        return (.001*(x+.084*sin(65*v)*abs(2*u-1)**11),
                .001*(bend*(.38+u)+.31*crease+.11*sin(63*u+v*2)*top),
                .001*(z+top*tear[round(u*144)]))
    ob=patch('C03   /   perforated stub',145,89,face,paper_stock,g)
    solid=ob.modifiers.new('Pulp  /  230 micron','SOLIDIFY')
    solid.thickness=.00023;solid.offset=0
    def line(x,z,w,h,col,y=-.000161):
        box('Letterpress',(.001*x,y,.001*z),(.001*w,.000024,.001*h),col,p=g)
    def text_at(text,x,z,h,m=blueink,tracking=1.09,font='bahnschrift.ttf'):
        label('Letterpress',text,(x*.001,-.000197,z*.001),h*.001,m,g,(pi/2,0,0),font,tracking,.000012)
    for z,h in [(78,.61),(67,.23),(36.5,.66),(34.9,.22),(13,.27)]:line(12.5,z,48,h,blueink)
    text_at('CALDER',12.5,72.6,8,blueink,1.31)
    text_at('C 03',12,51.8,22,blueink,1.02)
    text_at('ORBITAL   TRANSIT',12.5,29.8,3.5,redink,1.19)
    for i in range(24):line(-10.56+2*i,11.8,1.01,.2,redink)
    text_at('HOLD FOR BOARDING',12.5,17.3,2.75,blueink)
    text_at('Nº  048173',21.8,-12,4.35,redink,1.18,'georgiab.ttf')
    for i in range(14):
        line(8.5+i*2.1,-3,rng.choice([.31,.44,.7,1.2]),rng.choice([9,9,9,11]),blueink)
    for row in range(3):
        line(12.5,77-row*2,48,.35,blueink,.00017)
    label('Embarkation  /  reverse','C 03',(.0125,.000192,.055),.019,blueink,g,(pi/2,0,pi),depth=.00001)
    for w,z in [(47,41),(39,35),(42,31),(31,18),(39,14)]:
        line(12.5,z,w,.77,blueink,.000177)
    return g

pinch_links=[]
def passage_hand(p,loc=O,rot=O):
    ob=null('Noah  /  paper gesture',loc,p,rot)
    if pinch_links:
        copies={}
        for src in pinch_links:
            part=src.copy();C.objects.link(part);copies[src]=part
            # Only the insert is hidden before 841. The van uses the same mesh at 109.
            part.animation_data_clear()
            part.hide_render=False;part.hide_viewport=False
            part.parent=copies.get(src.parent,ob)
    else:
        ticket_sculpt(ob)
        make_pass(ob)
        # Preserve hierarchy, share the actual sculpt and type across both shots.
        pinch_links.extend(ob.children)
        for src in pinch_links:pinch_links.extend(src.children)
    return ob
pinch_wrist=V((-.137,.006,-.065))

grab_shapes={}
def carriage_grip(p,ctr,side,j):
    # Local Z is along the handle. The knuckles are outside, fingertips wrap round the tubing.
    g=null('Travellers  /  close grip',ctr,p)
    g.scale.x=side
    if 'pose' in grab_shapes:
        for original in grab_shapes['pose']:
            obj=original.copy();C.objects.link(obj);obj.parent=g
            obj.material_slots[0].link='OBJECT'
            obj.material_slots[0].material=nails[j] if original.name.startswith('Nail') else dermis[j]
        return g
    t=Parts()
    section_path(t,[(49,117,1,16,24),(43,97,1,22,31),(39,77,0,22,32),
                 (33,56,-1,24,35),(30,34,-2,25,41),(32,20,-2,21,44),
                 (34,4,0,16,43),(34,-8,0,12,39),(32,-15,0,4,22)],X)
    for i,(s,r) in enumerate([(30.7,10.6),(9.2,10.7),(-11.9,10),(-31.2,8.84)]):
        z=s
        spec=[(33,12,z,1.32),(35,-4,z+1,1.16),(30,-17,z+1,1.08),(20,-26,z+1,1.02),
              (9,-32,z,1.04),(-3,-32,z-.7,1),(-15,-28,z-1.9,.93),
              (-24,-21,z-2.45,1),(-29,-11,z-3.1,.87),(-31,-4,z-3.8,.79),(-31,1,z-3.46,.42),(-30,2,z-3.46,.11)]
        rings=[(x+i*.88,y+.0039*s*s,k+r*.09*sin(x*.116+i),r*h,r*h) for x,y,k,h in spec]
        section_path(t,rings,Z,n=18,steps=4)
    section_path(t,[(34,76,4,16,19),(21,54,14,22,21),(11,38,26,17,17),
                 (-6,31,34,14,15),(-22,24,39,12,13),(-32,10,41,12.2,12.2),
                 (-38,-9,38,11,11.5),(-36,-24,33,11.85,11.13),(-29,-32,27,10.9,11.3),
                 (-23,-38,22,9.46,9.8),(-18,-41,19,6.2,7.3),(-15,-42,18,1,2)],Z)
    ob,pt=fuse_sculpt('Carriage   /   closed grip',t,g,j,1.29,7)
    x,y,z=pt.T
    mask=.38+.33*np.cos(x*.23)*np.exp(-((y+25)/16)**2)
    set_tissue(ob,pt,mask)
    cap=ell('Nail  /  bent thumb',(-.031,-.041,.025),(.0068,.00195,.0086),nails[j],g,(.1,-.78,-.61),24)
    # As the bar descends, the fingers wait open then close around the grip.
    ob.shape_key_add(name='Holding')
    key=ob.shape_key_add(name='Relax')
    w=pt.copy()
    turnweight=np.clip((28-x)/51,0,1)*np.clip((6-y)/27,0,1)*np.clip((43-z)/15,0,1)
    w[:,0]+=18*turnweight
    w[:,1]-=27*turnweight
    key.data.foreach_set('co',np.ascontiguousarray(w*.001,dtype=np.float32).ravel())
    keys(key,'value',(289,1),(368,1),(378,.48),(384,0))
    move(cap,(289,(-.013,-.068,.025)),(368,(-.013,-.068,.025)),(378,(-.022,-.054,.025)),(384,(-.031,-.041,.025)))
    grab_shapes['pose']=[ob,cap]
    return g

def relaxed_hand(p,wrist,j,side):
    g=null('Travellers   /   hand at rest',wrist,p)
    g.scale.x=side
    if 'walk' in grab_shapes:
        ob=grab_shapes['walk'].copy();C.objects.link(ob);ob.parent=g
        ob.material_slots[0].link='OBJECT';ob.material_slots[0].material=dermis[j]
        return g
    t=Parts()
    section_path(t,[(0,5,22,18,23),(0,0,1,21,31),(0,-3,-22,21,36),
          (1,-5,-47,19,42),(0,-4,-76,16,44),(0,-4,-91,12,37),(0,-2,-99,6,24)],X,n=16,steps=3)
    for i,l in enumerate((73,80,70,56)):
        y=-35+i*20.2;z=-83+max(0,i-1)*5;r=10.2-.51*i
        section_path(t,[(2,y,-68,r,r),(2,y,z,r*1.16,r*1.11),(-2,y,z-l*.41,r,r*.88),
              (-10-i*2,y+1,z-l*.72,r*.88,r*.86),(-22-i*2,y+2,z-l*.94,r*.78,r*.8),
              (-27-i*2,y+2,z-l,.5,.5)],Y,12,3)
    section_path(t,[(-5,-17,-22,11,14),(-13,-34,-35,16,17),(-18,-46,-47,14,13),
          (-22,-54,-67,11,12),(-24,-60,-81,9.1,11),(-28,-60,-92,7,8),(-28,-60,-95,.5,.6)],X,n=13,steps=3)
    ob,pt=fuse_sculpt('Traveller   /   relaxed fingers',t,g,j,2.25,4)
    set_tissue(ob,pt,np.full(len(pt),.22))
    grab_shapes['walk']=ob
    return g

