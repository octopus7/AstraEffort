"""Rebuild the closed and open payphone in Blender 4.5 LTS (background mode)."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt


ROOT = Path(__file__).resolve().parents[1]
TAU = math.tau
V = Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = .1
scene.unit_settings.length_unit = 'CENTIMETERS'


def collection(name, parent=None):
    obj = bpy.data.collections.new(name)
    (parent or scene.collection).children.link(obj)
    return obj


asset = collection("Green Payphone  •  82-0417")
shell = collection("01  Cabinet and rain hood",asset)
front = collection("02  Hinged front and number plate",asset)
keys = collection("03  Keypad and switchhook",asset)
hand = collection("04  Receiver and armored flex",asset)
doorparts = collection("05  Back of service door",asset)
money = collection("06  Coin selector and chutes",asset)
vault = collection("07  Removable cash cassette",asset)
electric = collection("08  Ringer and telephone circuit",asset)
wiring = collection("09  Harness and terminal blocks",asset)
stage = collection("Studio and cameras")
asset.asset_mark()
asset.asset_data.description="Weathered push-button payphone. Frame 1: exterior. Frame 72: service door open."


def empty(name, group, location=(0,0,0), parent=None):
    o=bpy.data.objects.new(name,None); group.objects.link(o)
    o.empty_display_size=.14
    if parent:
        o.parent=parent
        o.matrix_parent_inverse=parent.matrix_world.inverted()
    o.location=location
    bpy.context.view_layer.update()
    return o


def camera(name,loc,target,focal):
    data=bpy.data.cameras.new(name)
    data.sensor_fit='VERTICAL'; data.sensor_height=36; data.lens=focal
    data.clip_start=.04; data.clip_end=180
    o=bpy.data.objects.new(name,data); stage.objects.link(o); o.location=loc
    o.rotation_euler=(V(target)-V(loc)).to_track_quat('-Z','Y').to_euler()
    return o


W,H=1122,1402  # design-sheet pixel coordinates, upper-left origin
eye=V((5.6,-15,3.38))
look=V((0,0,3.35))
F=(look-eye).normalized(); R=F.cross(V((0,0,1))).normalized(); U=R.cross(F)
focal_px=82*H/36
projector=camera("Registration  |  source projection",eye,look,82)


def at(u,v,y):
    ray=F+R*((float(u)-W/2)/focal_px)+U*((H/2-float(v))/focal_px)
    return eye+ray*((float(y)-eye.y)/ray.y)


def uvphoto(pt):
    q=V(pt)-eye; d=q.dot(F)
    return (.5+focal_px*q.dot(R)/(W*d), .5+focal_px*q.dot(U)/(H*d))


root=empty("Payphone  |  placement",asset)
hingex=at(190,720,.09).x
hinge=empty("Service door  |  hinge Z",front,(hingex,.09,1.10),root)


def load_image(name,path):
    im=bpy.data.images.load(str(path),check_existing=True)
    im.name=name
    im.pack()
    return im


source=load_image("01  Original artwork • plate, keys, handset and hood",ROOT/"References"/"GreenPayphone_Weathered_ManagementNumber.png")
clean=load_image("02  ImageGen • cleared cabinet projection",ROOT/"Textures"/"Housing_CleanProjection.png")
stock=load_image("03  ImageGen • enamel, nickel, phenolic, brass",ROOT/"Textures"/"Enamel_Metal_Phenolic_Atlas.png")
printed=load_image("04  ImageGen • circuit traces and service drawing",ROOT/"Textures"/"Circuit_ServicePrint_Atlas.png")
src_pixels=np.empty(source.size[0]*source.size[1]*4,dtype=np.float32)
source.pixels.foreach_get(src_pixels)
src_pixels=src_pixels.reshape(source.size[1],source.size[0],4)[::-1]


def shade(name,col,met,rough):
    m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*col,1);p.inputs["Metallic"].default_value=met
    p.inputs["Roughness"].default_value=rough
    return m,p


def node(m,kind,label):
    n=m.node_tree.nodes.new(kind);n.label=label
    return n


def link(m,a,b):
    m.node_tree.links.new(a,b)


def uvnode(m,name):
    n=node(m,'ShaderNodeUVMap',name);n.uv_map=name
    return n.outputs[0]


def vecop(m,op,a,args):
    n=node(m,'ShaderNodeVectorMath',op.title());n.operation=op
    link(m,a,n.inputs[0])
    if args is not None:n.inputs[1].default_value=args
    return n.outputs[0]


def bitmap(m,im,coords):
    t=node(m,'ShaderNodeTexImage',im.name);t.image=im;t.interpolation='Linear';t.extension='EXTEND'
    link(m,coords,t.inputs[0])
    return t.outputs['Color']


def relief(m,p,socket,dist,strength):
    n=node(m,'ShaderNodeBump','Fine surface relief from artwork')
    n.inputs['Distance'].default_value=dist;n.inputs['Strength'].default_value=strength
    link(m,socket,n.inputs['Height']);link(m,n.outputs['Normal'],p.inputs['Normal'])


def remap(m,socket,lo,hi,outlo,outhi,label):
    n=node(m,'ShaderNodeMapRange',label);n.clamp=True
    for i,v in enumerate([lo,hi,outlo,outhi],1):n.inputs[i].default_value=v
    link(m,socket,n.inputs[0])
    return n.outputs[0]


def stockmat(name,tile,col,metal,rough,tint=None):
    m,p=shade(name,col,metal,rough)
    uv=uvnode(m,'Stock UV')
    # Mirrored repeat keeps the four quarters of the generated stock sheet
    # independent without a discontinuity at a repeat boundary.
    uv=vecop(m,'MULTIPLY',uv,(.5,.5,1))
    uv=vecop(m,'FRACTION',uv,None)
    uv=vecop(m,'MULTIPLY',uv,(2,2,1))
    uv=vecop(m,'SUBTRACT',uv,(1,1,0))
    uv=vecop(m,'ABSOLUTE',uv,None)
    uv=vecop(m,'MULTIPLY',uv,(.479,.479,1))
    uv=vecop(m,'ADD',uv,(tile[0]*.5+.010,tile[1]*.5+.010,0))
    img=bitmap(m,stock,uv)
    if tint:
        mix=node(m,'ShaderNodeMixRGB','Material finish');mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=1
        link(m,img,mix.inputs[1]);mix.inputs[2].default_value=(*tint,1)
        color=mix.outputs[0]
    else:color=img
    link(m,color,p.inputs['Base Color'])
    link(m,remap(m,img,.012,.70,max(.1,rough-.105),min(.8,rough+.095),"Fine roughness from stock"),p.inputs['Roughness'])
    relief(m,p,img,.0011,.12)
    return m


green=stockmat("Paint • stock green stove enamel",(0,1),(.028,.12,.050),.17,.37)
lining=stockmat("Paint • protected internal enamel",(0,1),(.035,.12,.060),.11,.46,(.82,1.0,.91))
nickel=stockmat("Metal • brushed nickel",(1,1),(.57,.60,.60),.77,.34)
zinc=stockmat("Metal • folded zinc chassis",(1,1),(.38,.40,.39),.61,.46,(.72,.77,.75))
gun=stockmat("Metal • dark passivated steel",(1,1),(.15,.175,.17),.70,.40,(.29,.34,.33))
black=stockmat("Phenolic • polished receiver",(0,0),(.02,.016,.014),.05,.255,(.64,.79,.85))
rubber=stockmat("Insulation • rubber and gaskets",(0,0),(.018,.017,.014),0,.56,(.62,.73,.79))
brass=stockmat("Metal • old brass",(1,0),(.45,.28,.085),.76,.34)
copper=stockmat("Metal • enamelled copper winding",(1,0),(.42,.138,.042),.67,.31,(1.04,.37,.27))
phenolic=stockmat("Insulator • brown phenolic",(0,0),(.105,.052,.028),.02,.42,(2.5,1.65,1.13))
sage=stockmat("Metal • gray-green cash cassette",(1,1),(.17,.25,.22),.46,.46,(.48,.70,.56))
ink=shade("Mark • graphite",(.018,.024,.021),0,.55)[0]
ivory=shade("Mark • ivory",(.79,.73,.59),.02,.47)[0]


def photomat(name,img,col,met,rough,paint=False):
    m,p=shade(name,col,met,rough)
    tex=bitmap(m,img,uvnode(m,'Camera projection UV'))
    link(m,tex,p.inputs['Base Color'])
    if paint:
        rgb=node(m,'ShaderNodeSeparateColor','Paint and exposed steel');link(m,tex,rgb.inputs[0])
        diff=node(m,'ShaderNodeMath','Green enamel coverage');diff.operation='SUBTRACT'
        link(m,rgb.outputs['Green'],diff.inputs[0]);link(m,rgb.outputs['Red'],diff.inputs[1])
        link(m,remap(m,diff.outputs[0],-.013,.02,.57,.12,"Exposed metal at chipped paint"),p.inputs['Metallic'])
        link(m,remap(m,diff.outputs[0],-.012,.018,.56,.37,"Oxidation versus intact enamel"),p.inputs['Roughness'])
    p.inputs['Specular IOR Level'].default_value=.27
    relief(m,p,tex,.00145,.15)
    return m


photo_green=photomat("Projection • weathered green casing",clean,(.03,.15,.062),.15,.42,True)
photo_hood=photomat("Projection • chipped rain hood",source,(.03,.14,.06),.065,.53)
p=photo_hood.node_tree.nodes.get("Principled BSDF")
p.inputs['Specular IOR Level'].default_value=.09
raw=p.inputs['Base Color'].links[0].from_socket
grade=node(photo_hood,'ShaderNodeMixRGB','Enamel in ambient daylight');grade.blend_type='MULTIPLY';grade.inputs[0].default_value=1
link(photo_hood,raw,grade.inputs[1]);grade.inputs[2].default_value=(.58,.71,.64,1)
link(photo_hood,grade.outputs[0],p.inputs['Base Color'])
photo_steel=photomat("Projection • worn control hardware",source,(.57,.56,.49),.46,.34)
photo_black=photomat("Projection • receiver handling marks",source,(.016,.012,.009),.03,.29)
photo_tag=photomat("Projection • 관리번호, serial stamp and sign",source,(.70,.65,.52),.39,.39)
photo_key=photomat("Projection • individual button legends",source,(.64,.61,.54),.37,.36)
photo_dark=photomat("Projection • return cup patina",source,(.32,.31,.25),.39,.42)


def printmat(name,rect,col):
    m,p=shade(name,col,0,.61)
    uv=vecop(m,'MULTIPLY',uvnode(m,'Print UV'),(rect[2]-rect[0],rect[3]-rect[1],1))
    uv=vecop(m,'ADD',uv,(rect[0],rect[1],0))
    tex=bitmap(m,printed,uv);link(m,tex,p.inputs['Base Color'])
    relief(m,p,tex,.0006,.09)
    return m


boardmat=printmat("Print • populated circuit board",(.004,.505,.996,.996),(.14,.17,.04))
diagram=printmat("Print • wiring diagram",(.003,.003,.997,.497),(.76,.61,.39))


def bevel(o,width,segments=3):
    if width<=0:return
    b=o.modifiers.new("Rolled and broken edges",'BEVEL')
    b.width=width;b.segments=segments;b.limit_method='ANGLE';b.harden_normals=True
    n=o.modifiers.new("Panel normals",'WEIGHTED_NORMAL');n.keep_sharp=True


def mesh(name,coords,faces,mats,group,parent=None,indices=None,smooth=False,photo=False,uvprint=None,edge=0):
    coords=[V(p) for p in coords]
    mid=sum(coords,V((0,0,0)))/len(coords)
    me=bpy.data.meshes.new(name);me.from_pydata([p-mid for p in coords],[],faces);me.update()
    o=bpy.data.objects.new(name,me);group.objects.link(o)
    if parent:
        o.parent=parent;o.matrix_parent_inverse=parent.matrix_world.inverted()
    o.location=mid
    if not isinstance(mats,(list,tuple)):mats=[mats]
    for m in mats:me.materials.append(m)
    for i,p in enumerate(me.polygons):
        if indices is not None:p.material_index=indices[i]
        p.use_smooth=smooth if isinstance(smooth,bool) else smooth[i]
    stocklayer=me.uv_layers.new(name='Stock UV')
    uvstocks=[]
    for p in me.polygons:
        k=max(range(3),key=lambda j:abs(p.normal[j]))
        for vi in p.vertices:
            v=coords[vi]
            ax,ay=((v.y,v.z),(v.x,v.z),(v.x,v.y))[k]
            uvstocks.extend((ax*.71+.47,ay*.71+.26))
    stocklayer.data.foreach_set('uv',uvstocks)
    if photo:
        u=me.uv_layers.new(name='Camera projection UV')
        per_vertex=[uvphoto(p) for p in coords]
        u.data.foreach_set('uv',[n for l in me.loops for n in per_vertex[l.vertex_index]])
        me.uv_layers.active=u
    if uvprint is not None:
        u=me.uv_layers.new(name='Print UV')
        u.data.foreach_set('uv',[n for l in me.loops for n in uvprint[l.vertex_index]])
        me.uv_layers.active=u
    bevel(o,edge)
    return o


def box(name,center,size,mat,group,parent=root,edge=.018):
    c=V(center);x,y,z=[s/2 for s in size]
    coords=[c+V((a*x,b*y,k*z)) for k in (-1,1) for b in (-1,1) for a in (-1,1)]
    faces=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
    return mesh(name,coords,faces,mat,group,parent,edge=min(edge,min(size)*.40))


def lathe(name,origin,axis,profile,mat,group,parent=root,segments=40,xy=(1,1),photo_mat=None,filter_photo=None):
    axis=V(axis).normalized();q=axis.to_track_quat('Z','Y');loc=V(origin)
    ringpts=[]
    for r,z in profile:
        ringpts.extend([loc+q@V((max(r,.0001)*xy[0]*math.cos(i*TAU/segments),max(r,.0001)*xy[1]*math.sin(i*TAU/segments),z)) for i in range(segments)])
    o=loft(name,ringpts,len(profile),segments,mat,group,parent,True,photo_mat,filter_photo)
    return o


def loft(name,coords,nrings,steps,mat,group,parent=root,caps=True,photo_mat=None,filter_photo=None):
    faces=[(i*steps+j,i*steps+(j+1)%steps,(i+1)*steps+(j+1)%steps,(i+1)*steps+j)
           for i in range(nrings-1) for j in range(steps)]
    smooth=[True]*len(faces)
    if caps:
        faces += [tuple(reversed(range(steps))),tuple(range((nrings-1)*steps,nrings*steps))]
        smooth += [False,False]
    indices=[]
    if photo_mat:
        for face in faces:
            pts=[V(coords[i]) for i in face]; p=sum(pts,V((0,0,0)))/len(pts)
            norm=(pts[1]-pts[0]).cross(pts[2]-pts[0]).normalized()
            u,v=uvphoto(p);x,y=u*W,(1-v)*H
            ok=norm.dot((eye-p).normalized())>.30
            if filter_photo:ok=ok and filter_photo(x,y)
            indices.append(1 if ok else 0)
    return mesh(name,coords,faces,[mat,photo_mat] if photo_mat else mat,group,parent,indices if photo_mat else None,smooth,photo_mat is not None)


def cylinder(name,a,b,r,mat,group,parent=root,segments=32):
    start=V(a);d=V(b)-start
    return lathe(name,start,d,[(r,0),(r,d.length)],mat,group,parent,segments)


def catmull(points,n=10):
    p=[V(x) for x in points];out=[]
    for i in range(len(p)-1):
        a=p[max(0,i-1)];b=p[i];c=p[i+1];d=p[min(len(p)-1,i+2)]
        for k in range(n):
            t=k/n
            out.append(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return out+[p[-1]]


def pipe(name,points,r,mat,group,parent=root,steps=10,spline=False):
    path=catmull(points,9) if spline else list(map(V,points))
    normal=V((0,1,0));coords=[]
    for i,p in enumerate(path):
        t=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
        if abs(normal.dot(t))>.98:normal=V((1,0,0)) if abs(t.x)<.93 else V((0,0,1))
        normal=(normal-t*t.dot(normal)).normalized();bi=t.cross(normal)
        rad=r[i] if isinstance(r,list) else r
        coords += [p+rad*(normal*math.cos(j*TAU/steps)+bi*math.sin(j*TAU/steps)) for j in range(steps)]
    return loft(name,coords,len(path),steps,mat,group,parent)


def rr(corners,r=9,steps=7):
    c=list(map(V,corners));out=[]
    for i,p in enumerate(c):
        a,b=c[(i-1)%len(c)],c[(i+1)%len(c)]
        d=min(r,(a-p).length*.39,(b-p).length*.39)
        s=p+(a-p).normalized()*d;e=p+(b-p).normalized()*d
        for j in range(steps+1):
            t=j/steps
            out.append(tuple((1-t)*(1-t)*s+2*t*(1-t)*p+t*t*e))
    return out


def rect(x0,y0,x1,y1,r=5):
    return rr([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],r)


def ellipse(x,y,rx,ry,n=40):
    return [(x+rx*math.cos(i*TAU/n),y+ry*math.sin(i*TAU/n)) for i in range(n)]


def inside(pt,poly):
    x,y=pt;flag=False
    j=len(poly)-1
    for i,(a,b) in enumerate(poly):
        c,d=poly[j]
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:flag=not flag
        j=i
    return flag


def sheet(name,outer,holes,mapper,thickness,frontmat,sidemat,group,parent=root,grid=0,backmat=None,photo=True,edge=0):
    # UV-space constrained triangles keep apertures open. Extra interior samples
    # limit interpolation error in the perspective texture and support stamped relief.
    points=[];edges=[];loops=[]
    for poly in [outer]+holes:
        ids=list(range(len(points),len(points)+len(poly)));loops.append(ids);points+=list(poly)
        edges.extend(zip(ids,ids[1:]+ids[:1]))
    xmin=min(p[0] for p in outer);xmax=max(p[0] for p in outer)
    ymin=min(p[1] for p in outer);ymax=max(p[1] for p in outer)
    if grid:
        for y in np.arange(ymin+grid*.63,ymax,grid):
            for x in np.arange(xmin+grid*.49,xmax,grid):
                if inside((x,y),outer) and not any(inside((x,y),h) for h in holes):points.append((x,y))
    scale=max(xmax-xmin,ymax-ymin)
    tiny=[V(((p[0]-xmin)/scale,(p[1]-ymin)/scale)) for p in points]
    verts,_,tris,mapping,_,_=delaunay_2d_cdt(tiny,list(edges),[],1,1e-7)
    coords2=[(v.x*scale+xmin,v.y*scale+ymin) for v in verts]
    orig={j:i for i,ids in enumerate(mapping) for j in ids}
    frontpts=[V(mapper(*v)) for v in coords2];delta=V(thickness);total=len(verts)
    faces=[];slots=[]
    # Input contours are clockwise as seen by the viewer, like image pixels.
    for tri in tris:
        mx=sum(coords2[i][0] for i in tri)/len(tri);my=sum(coords2[i][1] for i in tri)/len(tri)
        if not inside((mx,my),outer) or any(inside((mx,my),h) for h in holes):continue
        faces += [tuple(reversed(tri)),tuple(i+total for i in tri)]
        slots += [0,2]
    for k,ids in enumerate(loops):
        for i,j in zip(ids,ids[1:]+ids[:1]):
            a,b=orig[i],orig[j]
            if a==b:continue
            q=(a,b,b+total,a+total);faces.append(q if k==0 else tuple(reversed(q)));slots.append(1)
    return mesh(name,frontpts+[p+delta for p in frontpts],faces,[frontmat,sidemat,backmat or sidemat],group,parent,slots,photo=photo,edge=edge)


def pp(name,outer,depth,thick,fmat,smat,group=front,parent=hinge,holes=(),grid=0,edge=0,backmat=None):
    def locate(x,y):
        return at(x,y,depth(x,y) if callable(depth) else depth)
    return sheet(name,outer,list(holes),locate,(0,thick,0),fmat,smat,group,parent,grid,backmat,True,edge)


def world_plate(name,outer,holes,y,thick,mat,group,parent=root,edge=0):
    # Coordinates on these patterns are (world X, negative world Z).
    return sheet(name,outer,holes,lambda x,nz:(x,y,-nz),(0,thick,0),mat,mat,group,parent,0,None,False,edge)


def fastener(name,loc,axis,rad,group,parent=root,mat=nickel,slot=True):
    direction=V(axis).normalized();p=V(loc)
    o=lathe(name,p,direction,[(rad*.88,0),(rad,.003),(rad,.009),(rad*.88,.016),(rad*.30,.021)],mat,group,parent,28)
    if slot:
        q=direction.to_track_quat('Z','Y')
        ang=(p.x*7+p.z*3)%.91+.11
        e=q@V((math.cos(ang)*rad*.62,math.sin(ang)*rad*.62,0))
        pipe(name+" • slot",[p+direction*.017-e,p+direction*.021,p+direction*.017+e],max(.0018,rad*.054),ink,group,parent,6)
    return o


def source_rgb(x,y):
    ix=min(source.size[0]-1,max(0,int(x*source.size[0]/W)))
    iy=min(source.size[1]-1,max(0,int(y*source.size[1]/H)))
    return src_pixels[iy,ix,:3]


def green_pixel(x,y):
    if x<138 or x>978 or y<23 or y>1171:return False
    r,g,b=source_rgb(x,y)
    return g>r*.95 and g>b*1.07


def profile2(x0,z0,x1,z1,r):
    return rr([(x0,-z1),(x1,-z1),(x1,-z0),(x0,-z0)],r,10)


# A continuous open-backed-on-the-front steel tub. The cavity is usable space.
left,right,bottom,top=-2.10,1.73,1.04,6.18
rear=1.48
tub_profiles=[(.04,.085),(.008,.112),(0,.156),(0,rear-.09),(.026,rear-.028),(.075,rear),
              (.13,rear),(.13,rear-.072),(.095,rear-.11),(.095,.16),(.115,.126),(.114,.085)]
tub_rings=[]
for inset,yy in tub_profiles:
    outline=profile2(left+inset,bottom+inset,right-inset,top-inset,.126)
    tub_rings.append([V((x,yy,-nz)) for x,nz in outline])
steps=len(tub_rings[0]);verts=[p for ring in tub_rings for p in ring];faces=[];slots=[]
for i in range(len(tub_rings)):
    ni=(i+1)%len(tub_rings)
    for j in range(steps):
        nj=(j+1)%steps
        faces.append((i*steps+nj,i*steps+j,ni*steps+j,ni*steps+nj))
        p=(tub_rings[i][j]+tub_rings[ni][nj])*.5
        u,v=uvphoto(p)
        visible_side=p.x>right-.18 and i<5 and green_pixel(u*W,(1-v)*H)
        slots.append(1 if visible_side else 2 if 6<=i<=10 else 0)
mesh("Cabinet • rolled shell, inner walls and return flange",verts,faces,[green,photo_green,lining],shell,root,slots,True,True)
box("Cabinet • rear mounting sheet",((left+right)/2,rear-.02,(bottom+top)/2),(right-left-.18,.093,top-bottom-.18),lining,shell,edge=.036)
box("Interior • galvanized equipment backplate",(-.17,1.374,3.64),(3.46,.068,4.81),zinc,shell,edge=.045)
for x in (-1.77,1.43):
    box("Backplate • formed vertical stiffener",(x,1.304,3.63),(.097,.081,4.57),gun,shell,edge=.033)
for x in (-1.75,1.39):
    for z in (1.42,3.48,5.87):
        fastener("Mounting plate • captive screw",(x,1.247,z),(0,-1,0),.047,shell)


# Formed canopy. The two silhouette curves are registered separately to the artwork.
lip_pts=[(137,211),(136,189),(142,166),(155,151),(181,142),(230,137),(360,129),
         (540,118),(720,106),(789,101),(820,102),(846,110),(864,127),(878,151),(888,183)]
back_pts=[(211,180),(205,155),(202,124),(207,101),(226,82),(251,71),(368,59),
          (557,43),(737,29),(805,26),(840,32),(879,55),(930,96),(968,134),(977,213)]
lip=catmull(lip_pts,6);rearline=catmull(back_pts,6);n=len(lip)
hoodrows=[]
for side in (0,1):
    for i in range(11):
        t=i/10
        row=[]
        for j,(a,b) in enumerate(zip(lip,rearline)):
            f=at(a.x,a.y,-.64);g=at(b.x,b.y,1.53)
            p=f.lerp(g,t)
            p.z+=math.sin(t*math.pi)*.042
            radial=(j/(n-1)-.5)*2
            if side:
                p.z-=.036*(1-.55*abs(radial)**4)
                p.x-=.032*radial**7
            row.append(p)
        hoodrows.append(row)
coords=[p for row in hoodrows for p in row];faces=[];ids=[]
for side in (0,1):
    k=side*11*n
    for i in range(10):
        for j in range(n-1):
            a=k+i*n+j;q=(a,a+1,a+n+1,a+n)
            faces.append(q if side==0 else tuple(reversed(q)))
            ids.append(1 if side else 0)
for i in (0,10):
    for j in range(n-1):
        a=i*n+j;faces.append((a,a+11*n,a+11*n+1,a+1));ids.append(0 if i==0 else 1)
for j in (0,n-1):
    for i in range(10):
        a=i*n+j;faces.append((a,a+n,a+12*n,a+11*n));ids.append(1)
hood=mesh("Rain hood • double-sided rolled sheet",coords,faces,[photo_hood,green],shell,root,ids,True,True)
hood_uv=hood.data.uv_layers['Camera projection UV']
# Keep the projection within the photographed hood silhouette at the grazing edges.
top_edge=[(136,190),(145,156),(161,133),(184,105),(207,84),(230,73),(260,68),(365,61),
          (535,48),(710,35),(785,26),(813,25),(841,32),(878,54),(915,83),(950,113),(975,149)]
for poly in hood.data.polygons:
    if poly.index>=20*(n-1):poly.use_smooth=False
    if poly.material_index!=0:continue
    for li in poly.loop_indices:
        uv=hood_uv.data[li].uv.copy();x=uv.x*W;y=(1-uv.y)*H
        safe_top=float(np.interp(x,[p[0] for p in top_edge],[p[1] for p in top_edge]))+2.5
        hood_uv.data[li].uv=(min(975,max(137,x))/W,1-max(y,safe_top)/H)


door_outer=rr([(199,122),(902,89),(885,1171),(183,1155)],38,10)
hatch_cut=rr([(383,847),(838,847),(835,1125),(383,1121)],23)
coin_cut=rect(649,324,667,409,7)
pad_cut=rr([(557,485),(798,483),(772,737),(526,738)],10)
switch_cut=rect(293,356,327,458,10)
pp("Door • pierced pressed-steel skin",door_outer,-.010,.080,photo_green,green,holes=[hatch_cut,coin_cut,pad_cut,switch_cut],grid=41,backmat=lining)
for x,z in ((hingex,2.01),(hingex,4.94)):
    for i in range(3):
        lo=z+(i-1)*.15
        cylinder("Service hinge • rolled knuckle",(x,.09,lo-.070),(x,.09,lo+.070),.052,gun,doorparts,root if i==1 else hinge)
    cylinder("Service hinge • steel pin",(x,.09,z-.24),(x,.09,z+.24),.023,nickel,doorparts)
    box("Service hinge • rear ear",(x+.042,.214,z),(.08,.245,.23),gun,doorparts,edge=.012)
    box("Service hinge • door leaf",(x+.128,.085,z),(.27,.035,.36),zinc,doorparts,hinge,.012)


def paddepth(x,y):
    return -.059-.315*max(0,min(1,(y-430)/370))


pad_outline=rr([(491,440),(885,430),(856,805),(443,804)],19)
pp("Door • sloped keypad pressing",pad_outline,paddepth,.19,photo_green,green,keys,holes=[pad_cut],grid=27,backmat=lining,edge=.008)
esc_outline=rr([(527,466),(846,456),(815,766),(496,767)],15)
rows=[[(606,516),(677,515),(749,514)],[(599,575),(669,575),(742,574)],
      [(591,636),(663,636),(736,636)],[(585,702),(656,702),(729,702)]]
labels=["1","2","3","4","5","6","7","8","9","*","0","#"]
keyloops=[]
for i,(x,y) in enumerate(sum(rows,[])):
    a=25.6+(i//3)*.30;b=18.6+(i//3)*.30
    keyloops.append(rr([(x-a+2,y-b),(x+a+3,y-b-.8),(x+a-2,y+b),(x-a-3,y+b+.7)],4,5))
def steeldepth(x,y):return paddepth(x,y)-.035
pp("Keypad • perforated nickel escutcheon",esc_outline,steeldepth,.046,photo_steel,nickel,keys,holes=keyloops,grid=12,edge=.009)
for i,((x,y),outline) in enumerate(zip(sum(rows,[]),keyloops)):
    def keydepth(xx,yy):return steeldepth(xx,yy)-.069
    pp("Button "+labels[i]+" • projected key cap",outline,keydepth,.110,photo_key,nickel,keys,grid=13,edge=.011)
for x,y in ((550,483),(820,474),(519,747),(802,748)):
    fastener("Keypad • slotted escutcheon screw",at(x,y,steeldepth(x,y)-.007),(0,-1,.12),.042,keys,hinge)


sign=rr([(529,206),(835,189),(839,277),(530,290)],11)
pp("Enamel sign • 공중전화",sign,-.070,.045,photo_tag,brass,grid=17,edge=.007)
for x,y in ((547,249),(818,236)):
    lathe("Sign • brass rivet",at(x,y,-.072),(0,-1,0),[(.024,0),(.023,.007),(.014,.011)],brass,front,hinge,24)


coinbezel=rr([(590,310),(728,306),(729,420),(591,424)],15)
pp("Coin entry • pierced nickel bezel",coinbezel,-.116,.114,photo_steel,nickel,holes=[coin_cut],grid=12,edge=.007)
for x,y in ((610,368),(709,363)):
    fastener("Coin entry • screw",at(x,y,-.122),(0,-1,0),.042,front,hinge)
for x in (647,669):
    p=at(x,366,.00)
    box("Coin entry • throat cheek",(p.x,.086,p.z),(.017,.205,.45),gun,doorparts,hinge,.005)
lev=rr([(771,333),(790,338),(767,409),(748,404)],7)
pp("Refund lever • keyed handle",lev,-.181,.087,photo_steel,nickel,edge=.012)
lathe("Refund lever • pivot boss",at(783,328,-.198),(0,1,0),[(.095,0),(.112,.007),(.118,.032),(.113,.105),(.119,.116)],nickel,front,hinge,48,photo_mat=photo_steel)


vault_outline=rr([(386,849),(838,850),(834,1123),(385,1119)],21)
return_cut=rr([(581,933),(781,934),(779,1105),(578,1105)],16)
pp("Vault hatch • chipped enamel",vault_outline,-.058,.059,photo_green,green,holes=[return_cut],grid=27,edge=.007,backmat=lining)
serial_outline=rr([(399,869),(575,869),(576,940),(399,941)],12)
def serial_depth(x,y):
    # A sampled depth field follows the shadows of the actual six stamped digits.
    if 425<x<551 and 901<y<934:
        lum=float(np.dot(source_rgb(x,y),(.2126,.7152,.0722)))
        return -.100+.010*max(0,min(1,(.204-lum)/.186))
    return -.100
pp("관리번호 82-0417 • physically indented inventory plate",serial_outline,serial_depth,.024,photo_tag,zinc,grid=1.65)
for x,y in ((410,905),(562,904)):
    lathe("Inventory plate • peened rivet",at(x,y,-.102),(0,-1,0),[(.025,0),(.027,.004),(.025,.011),(.012,.019)],gun,front,hinge,28)
pp("Coin-cassette lock • brass cylinder face",ellipse(436,977,21,23),-.112,.065,photo_steel,brass,grid=7,edge=.006)
lathe("Coin-cassette lock • dark bezel",at(436,977,-.098),(0,1,0),[(.124,0),(.129,.009),(.129,.026)],gun,front,hinge,48)


outer_return=rr([(577,928),(785,929),(782,1110),(574,1108)],19)
inner_return=rr([(586,940),(775,940),(771,1098),(587,1095)],14)
pp("Coin return • deep rolled rim",outer_return,-.154,.101,nickel,zinc,holes=[inner_return],edge=.010)
cup_front=[at(x,y,-.15) for x,y in inner_return]
cup_back=[at(x,y,.143) for x,y in rr([(592,946),(770,947),(765,1090),(594,1089)],12)]
nn=len(cup_front);faces=[(i,(i+1)%nn,(i+1)%nn+nn,i+nn) for i in range(nn)]+[tuple(reversed(range(nn,2*nn)))]
mesh("Coin return • recessed cup",cup_front+cup_back,faces,[zinc,photo_dark],front,hinge,[0]*nn+[1],photo=True)
flap=rr([(579,931),(780,932),(774,997),(575,994)],8)
pp("Coin return • swinging flap",flap,lambda x,y:-.157-(y-930)*.00125,.041,photo_steel,nickel,grid=15,edge=.008)
for x in (601,760):
    a=at(x-13,927,-.16);b=at(x+13,927,-.16)
    cylinder("Coin return • flap hinge",a,b,.033,nickel,front,hinge)


# The handset is a solid swept grip with separate cup backs and acoustic grilles.
def receiver_pixel(x,y):
    if x<208 or x>425 or y<216 or y>812:return False
    r,g,b=source_rgb(x,y)
    if g>r*1.10 and g>b*1.12:return False
    if 364<y<425 and (x<247 or x>369):return False
    return True


for tag,cx,cy,rx,rz in (("Receiver",329,318,.445,.493),("Transmitter",321,715,.447,.477)):
    origin=at(cx,cy,-.447)
    q=V((0,1,0));aspect=(1,rz/rx)
    lathe(tag+" • black cup",origin,q,[(.041,-.097),(.190,-.083),(rx*.76,-.042),(rx*.92,.002),
          (rx,.065),(rx*1.016,.113),(rx*1.009,.133),(rx,.151),(rx*.99,.191),(rx*.960,.209),
          (rx*.937,.22)],black,hand,hinge,96,aspect,photo_black,receiver_pixel)
    lathe(tag+" • threaded cap rim",origin,q,[(rx*.969,.187),(rx*1.005,.197),(rx*1.006,.217),
          (rx*.98,.233),(rx*.88,.248),(rx*.68,.247)],black,hand,hinge,80,aspect)
    localx=V((1,0,0));localz=V((0,0,1))
    for ring,count in ((.064,6),(.139,12),(.209,18)):
        for i in range(count):
            a=i*TAU/count
            base=origin+q*.249+localx*(ring*math.cos(a))+localz*(ring*math.sin(a))
            lathe(tag+" • acoustic aperture",base,q,[(.015,0),(.013,.002)],rubber,hand,hinge,12)
handle_sections=[(798,268,319,-.428,.090),(791,253,337,-.443,.117),(771,244,348,-.490,.137),
                 (740,241,351,-.547,.149),(714,240,341,-.599,.154),(674,237,320,-.657,.155),
                 (621,235,305,-.700,.148),(562,235,302,-.721,.145),(500,237,304,-.732,.148),
                 (447,240,311,-.720,.150),(397,245,323,-.692,.154),(354,253,339,-.644,.154),
                 (315,259,356,-.567,.157),(280,275,376,-.498,.161),(253,293,376,-.455,.141),
                 (242,309,362,-.442,.103),(239,327,348,-.434,.062)]
def sample_rows(rows,sub=5):
    out=[]
    for i in range(len(rows)-1):
        a=np.array(rows[max(0,i-1)]);b=np.array(rows[i]);c=np.array(rows[i+1]);d=np.array(rows[min(len(rows)-1,i+2)])
        for j in range(sub):
            t=j/sub
            out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return out+[rows[-1]]
rows_hand=sample_rows(handle_sections);coords=[]
for py,x0,x1,yy,depth in rows_hand:
    for i in range(64):
        a=i*TAU/64
        coords.append(at((x0+x1)/2+(x1-x0)/2*math.cos(a),py,yy+depth*math.sin(a)))
loft("Handset • sculpted continuous grip",coords,len(rows_hand),64,black,hand,hinge,True,photo_black,receiver_pixel)
for x1,x2 in ((214,251),(373,431)):
    pp("Switchhook • nickel fork",rr([(x1,370),(x2,368),(x2,425),(x1+1,427)],7),-.487,.247,photo_steel,nickel,keys,grid=14,edge=.017)
pp("Switchhook • base plate",rect(247,372,423,510,13),-.129,.115,gun,gun,keys,holes=[rect(293,379,327,458,8)],edge=.012)
for x1,x2 in ((222,256),(371,423)):
    a=at((x1+x2)/2,419,-.443);b=at((x1+x2)/2,427,-.123)
    pipe("Switchhook • fork return",[a,b],.065,gun,keys,hinge,14)
fastener("Switchhook • mounting screw",at(402,485,-.141),(0,-1,0),.037,keys,hinge)


def resample(path,spacing):
    lengths=[0.]
    for a,b in zip(path,path[1:]):lengths.append(lengths[-1]+(b-a).length)
    distances=np.linspace(0,lengths[-1],int(lengths[-1]/spacing)+2)
    out=[];seg=0
    for d in distances:
        while seg<len(path)-2 and d>lengths[seg+1]:seg+=1
        t=(d-lengths[seg])/max(1e-8,lengths[seg+1]-lengths[seg])
        out.append(path[seg].lerp(path[seg+1],t))
    return out,distances


anchors=[(298,802,-.445),(294,850,-.471),(285,923,-.516),(269,1024,-.548),(247,1136,-.573),
         (251,1195,-.583),(271,1272,-.585),(317,1339,-.585),(371,1367,-.54),(408,1368,-.499),
         (450,1338,-.412),(476,1281,-.34),(487,1227,-.253),(488,1178,-.192)]
cordline,dist=resample(catmull([at(*p) for p in anchors],14),.006)
radii=[.050+.010*(.5+.5*math.cos(float(d)*TAU/.034))**.60 for d in dist]
pipe("Armored handset lead • interlocked corrugations",cordline,radii,nickel,hand,hinge,20)
for idx,end in ((0,9),(-1,-10)):
    p=cordline[idx];dr=(cordline[end]-p).normalized()
    lathe("Flex • strain relief and gland",p-dr*.045,dr,[(.074,0),(.092,.012),(.094,.033),(.082,.043),(.076,.050),(.075,.159),(.065,.167)],nickel,hand,hinge,48)
plug=cordline[-1]
box("Flex • underside connection flange",(plug.x,-.049,plug.z+.111),(.31,.36,.103),green,front,hinge,.030)
lathe("Flex • keeper nut",plug,(0,0,1),[(.077,-.027),(.093,-.014),(.093,.093),(.08,.100)],gun,hand,hinge,segments=6)


def print_panel(name,center,w,h,mat,group,parent=root,backward=False):
    x,y,z=center;dx=-w/2 if backward else w/2
    pts=[(x-dx,y,z-h/2),(x+dx,y,z-h/2),(x+dx,y,z+h/2),(x-dx,y,z+h/2)]
    return mesh(name,pts,[(0,1,2,3)],mat,group,parent,uvprint=[(0,0),(1,0),(1,1),(0,1)])


def coil(name,a,b,rad,wire,turns,mat,group,parent=root):
    a,b=V(a),V(b);d=b-a;q=d.normalized().to_track_quat('Z','Y')
    ns=int(turns*15)+1
    pts=[a+d*(i/(ns-1))+q@V((rad*math.cos(TAU*turns*i/(ns-1)),rad*math.sin(TAU*turns*i/(ns-1)),0)) for i in range(ns)]
    return pipe(name,pts,wire,mat,group,parent,8)


def channel(name,path,width,y,depth,mat,group,parent=root):
    # Folded three-sided channel, open toward the viewer.
    path=[V(p) for p in path];rings=[]
    for i,p in enumerate(path):
        tang=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
        perp=V((-tang.y,tang.x));lo=p-perp*width/2;hi=p+perp*width/2
        rings.append([(lo.x,y-depth,lo.y),(lo.x,y,lo.y),(hi.x,y,hi.y),(hi.x,y-depth,hi.y)])
    facepts=[p for ring in rings for p in ring]
    faces=[(i*4+j,(i+1)*4+j,(i+1)*4+j+1,i*4+j+1) for i in range(len(rings)-1) for j in range(3)]
    o=mesh(name,facepts,faces,mat,group,parent)
    mod=o.modifiers.new("Stamped sheet thickness",'SOLIDIFY');mod.thickness=.017;mod.offset=0
    bevel(o,.008,2)
    for side,j in (("left",0),("right",3)):
        pipe(name+" • "+side+" turned lip",[ring[j] for ring in rings],.014,nickel,group,parent,10)
    return o


def lever(name,a,b,w,y,mat=brass,group=money,parent=root):
    a,b=V(a),V(b);d=(b-a).normalized();s=V((-d.y,d.x))*w/2
    poly=[a-s,a+s,b+s,b-s]
    flat=[(p.x,-p.y) for p in poly]
    if sum(p[0]*q[1]-p[1]*q[0] for p,q in zip(flat,flat[1:]+flat[:1]))<0:flat.reverse()
    return world_plate(name,rr(flat,w*.36),[],y,.034,mat,group,parent,edge=.006)


def hub(name,x,y,z,r,group,parent=root,mat=nickel):
    lathe(name+" • turned washer",(x,y,z),(0,-1,0),[(r*.88,-.008),(r,0),(r,.019),(r*.90,.026)],mat,group,parent,40)
    fastener(name+" • pivot pin",(x,y-.026,z),(0,-1,0),r*.47,group,parent,gun)


# Inner face of the service door. The board, plungers and contacts face the mechanic.
for x in (-1.86,1.43):
    box("Door • folded inner reinforcing rail",(x,.108,3.68),(.068,.072,4.71),lining,doorparts,hinge,.018)
for z in (1.28,5.93):
    box("Door • horizontal return rib",(-.18,.099,z),(3.22,.061,.066),lining,doorparts,hinge,.015)
card=(-.66,.116,5.65)
box("Door • service-card carrier",(-.66,.103,5.65),(1.76,.034,.89),gun,doorparts,hinge,.018)
print_panel("Service • printed line and coin circuit",(-.66,.124,5.65),1.70,.83,diagram,doorparts,hinge,True)
for x in (-1.50,.18):
    for z in (5.26,6.04):
        lathe("Service card • retaining stud",(x,.126,z),(0,1,0),[(.018,0),(.018,.008),(.009,.013)],brass,doorparts,hinge,18)


sw=at(312,412,.095)
box("Hook switch • mounting bracket",(sw.x,.126,sw.z),(.49,.15,.61),zinc,doorparts,hinge,.027)
lathe("Hook switch • axle bearing",(sw.x,.20,sw.z),(0,1,0),[(.10,0),(.11,.02),(.10,.077),(.065,.090)],brass,doorparts,hinge,38)
pipe("Hook switch • rocking arm",[(sw.x-.08,.245,sw.z+.13),(sw.x,.302,sw.z),(sw.x+.28,.304,sw.z-.24)],.042,gun,doorparts,hinge,14)
for j in range(4):
    xx=sw.x+.22;zz=sw.z-.29-j*.043
    box("Switch bank • phenolic separator",(xx-.05,.219,zz),(.29,.105,.027),phenolic,doorparts,hinge,.005)
    box("Switch bank • spring contact",(xx+.132,.259,zz+.016),(.41,.07,.012),brass,doorparts,hinge,.005)
    lathe("Switch bank • silver contact",(xx+.30,.258,zz+.021),(0,0,1),[(.022,0),(.023,.008)],nickel,doorparts,hinge,16)


px=at(663,614,.103).x;pz=at(663,614,.103).z
box("Key matrix • rear carrier",(px,.108,pz),(1.31,.135,1.39),phenolic,doorparts,hinge,.047)
for i,((u,v),keyname) in enumerate(zip(sum(rows,[]),labels)):
    p=at(u,v,.118)
    lathe("Key "+keyname+" • return plunger",(p.x,.155,p.z),(0,1,0),
          [(.076,0),(.076,.036),(.052,.047),(.052,.10),(.064,.110),(.064,.123)],black,doorparts,hinge,28)
    lathe("Key "+keyname+" • contact disc",(p.x,.277,p.z),(0,1,0),[(.049,0),(.054,.008),(.047,.018),(.017,.021)],brass,doorparts,hinge,24)
for i,row in enumerate(rows):
    a,b=at(row[0][0],row[0][1],.1),at(row[-1][0],row[-1][1],.1)
    box("Key matrix • row contact bus",((a.x+b.x)/2,.262,(a.z+b.z)/2),((b-a).length+.17,.022,.036),brass,doorparts,hinge,.006)
for j in range(3):
    topkey=at(*rows[0][j],.1);lastkey=at(*rows[-1][j],.1)
    pipe("Key matrix • insulated column",[(topkey.x-.086,.239,topkey.z+.102),(lastkey.x-.086,.239,lastkey.z-.14)],.016,nickel,doorparts,hinge,10)
for x in (px-.58,px+.58):
    for z in (pz-.62,pz+.62):
        fastener("Key matrix • mounting nut",(x,.184,z),(0,1,0),.031,doorparts,hinge,brass)
entry=at(658,366,.100)
for off in (-.075,.075):
    box("Coin throat • guide cheek",(entry.x+off,.20,entry.z-.025),(.024,.265,.43),zinc,doorparts,hinge,.008)
box("Coin throat • sloping sill",(entry.x,.248,entry.z-.215),(.17,.22,.037),gun,doorparts,hinge,.008)
leverpos=at(784,327,.12)
lathe("Release • hex shaft bearing",leverpos,(0,1,0),[(.112,0),(.112,.047),(.070,.054),(.070,.17)],brass,doorparts,hinge,segments=6)
pipe("Release • crank and transfer finger",[leverpos+V((0,.17,0)),leverpos+V((-.07,.185,-.03)),
     leverpos+V((-.19,.187,-.18)),leverpos+V((-.235,.214,-.22))],.034,gun,doorparts,hinge,steps=14)
ret=at(679,1010,.08)
box("Return bin • rear sheet",(ret.x,.231,ret.z),(1.00,.049,.79),zinc,doorparts,hinge,.019)
for sx in (-1,1):
    box("Return bin • folded side wall",(ret.x+sx*.479,.127,ret.z),(.034,.223,.77),zinc,doorparts,hinge,.012)
box("Return bin • heel",(ret.x,.132,ret.z-.372),(.975,.228,.036),zinc,doorparts,hinge,.012)
for x in (ret.x-.45,ret.x+.45):
    box("Return bin • inlet side wall",(x,.245,ret.z+.33),(.022,.18,.18),gun,doorparts,hinge,.007)
lc=at(435,976,.08)
lathe("Cash hatch • lock barrel",(lc.x,.063,lc.z),(0,1,0),[(.126,0),(.12,.024),(.087,.032),(.087,.19),(.075,.20)],brass,doorparts,hinge,32)
box("Cash hatch • latch tongue",(lc.x-.146,.268,lc.z),(.38,.035,.08),zinc,doorparts,hinge,.012)


# Dual-gong ringer with a laminated yoke, wound magnets and the free striker.
box("Ringer • bracket",(-.95,1.153,5.36),(1.75,.13,1.02),gun,electric,edge=.044)
for x in (-1.42,-.56):
    gong=[(.076,-.02),(.18,-.018),(.285,-.012),(.337,.00),(.348,.023),(.348,.054),(.337,.077),
          (.308,.115),(.257,.156),(.184,.187),(.096,.203),(.060,.207)]
    lathe("Ringer • spun brass gong",(x,1.039,5.55),(0,-1,0),gong,brass,electric,segments=72)
    fastener("Gong • central retaining screw",(x,.826,5.55),(0,-1,0),.045,electric,mat=gun)
for x in (-1.195,-.820):
    cylz=4.74
    lathe("Ringer electromagnet • spool",(x,1.055,cylz),(0,0,1),[(.127,0),(.134,.021),(.107,.03),(.107,.323),(.135,.337),(.133,.36)],phenolic,electric,segments=40)
    coil("Ringer electromagnet • copper turns",(x,1.055,cylz+.045),(x,1.055,cylz+.322),.111,.0082,20,copper,electric)
box("Ringer • armature bridge",(-1.01,1.045,5.105),(.64,.187,.052),zinc,electric,edge=.012)
pipe("Ringer • striker wire",[(-1.00,1.01,5.08),(-1.014,.956,5.24),(-.996,.938,5.48)],.015,nickel,electric,steps=12)
lathe("Ringer • striker head",(-.995,.940,5.457),(0,0,1),[(.02,0),(.050,.013),(.054,.039),(.025,.061)],gun,electric)


# The physical components use positions on the generated PCB artwork.
bx,bz=-.925,3.995;bw,bh=1.91,1.06;by=1.055
box("Speech network • phenolic board",(bx,by+.020,bz),(bw,.039,bh),phenolic,electric,edge=.014)
print_panel("Speech network • ImageGen printed traces",(bx,by-.001,bz),bw,bh,boardmat,electric)
def boardpoint(x,y):
    return V((bx+(x/1254-.5)*bw,by-.004,bz+(.5-y/627)*bh))
for x in (bx-bw/2+.047,bx+bw/2-.047):
    for z in (bz-bh/2+.051,bz+bh/2-.051):
        cylinder("PCB standoff • hex brass",(x,by+.017,z),(x,1.33,z),.045,brass,electric,segments=6)
        fastener("PCB • mounting screw",(x,by-.007,z),(0,-1,0),.027,electric)
resmat=stockmat("Component • buff resistor",(1,1),(.50,.36,.18),0,.50,(.99,.70,.35))
red=stockmat("Insulation • oxblood",(1,1),(.29,.045,.026),0,.48,(.69,.11,.064))
ochre=stockmat("Insulation • faded ochre",(1,1),(.64,.38,.095),0,.47,(1,.63,.20))
cream=stockmat("Insulation • old ivory",(1,1),(.68,.59,.43),0,.51,(1.42,1.36,1.11))
teal=stockmat("Component • blue-green enamel",(1,1),(.046,.19,.16),.27,.35,(.13,.39,.37))
for j,(x,y) in enumerate([(126,61),(126,119),(126,174),(126,225),(265,321),(265,372),(265,423),
                         (826,60),(826,115),(826,172),(986,353),(986,403),(986,452)]):
    p=boardpoint(x,y);a=p+V((-.070,0,0));b=p+V((.070,0,0))
    pipe("Resistor • tinned leads",[a,a+V((0,-.037,0)),b+V((0,-.037,0)),b],.005,nickel,electric,steps=7)
    start=p+V((-.045,-.039,0))
    lathe("R%02d • banded axial resistor"%(j+1),start,(1,0,0),[(.011,0),(.021,.010),(.022,.076),(.011,.090)],resmat,electric,segments=18)
    for offset,mat in ((.020,red),(.034,ink),(.048,ochre),(.073,brass)):
        lathe("Resistor • code band",start+V((offset,0,0)),(1,0,0),[(.0225,0),(.0225,.006)],mat,electric,segments=16)
for x,y,r in ((280,79,.060),(281,191,.054),(812,261,.047),(1077,299,.055),(1134,437,.051)):
    p=boardpoint(x,y)
    lathe("Capacitor • sleeved aluminum can",p,(0,-1,0),[(r*.9,0),(r,.011),(r,.122),(r*.93,.128)],teal,electric,segments=32)
    lathe("Capacitor • scored end cap",p+V((0,-.128,0)),(0,-1,0),[(r*.89,0),(r*.89,.004)],nickel,electric,segments=26)
    for sign in (-1,1):
        pipe("Capacitor • relief score",[p+V((-r*.53,-.133,-sign*r*.43)),p+V((r*.53,-.133,sign*r*.43))],.0018,gun,electric,steps=5)
ic=boardpoint(611,205)
box("DTMF encoder • dual-inline package",(ic.x,by-.060,ic.z),(.139,.095,.442),black,electric,edge=.020)
for i in range(8):
    for side in (-1,1):
        z=ic.z-.185+i*.053
        pipe("Encoder • bent tin pin",[(ic.x+side*.063,by-.069,z),(ic.x+side*.090,by-.069,z),(ic.x+side*.093,by-.008,z)],.007,nickel,electric,steps=6)
xf=boardpoint(1095,131)
box("Induction transformer • laminated core",(xf.x,by-.077,xf.z),(.278,.16,.206),gun,electric,edge=.015)
for i in range(7):
    box("Induction transformer • lamination",(xf.x,by-.165,xf.z-.077+i*.025),(.27,.012,.010),zinc,electric,edge=.003)
coil("Induction transformer • varnished copper",xf+V((-.071,-.120,0)),xf+V((.071,-.120,0)),.081,.006,16,copper,electric)
for x,numpins in ((166,6),(1090,4)):
    p=boardpoint(x,561)
    box("PCB • ivory terminal header",(p.x,by-.035,p.z),(.27,.075,.083),cream,electric,edge=.009)
    for i in range(numpins):
        xx=p.x-.109+i*.219/max(1,numpins-1)
        cylinder("Terminal pin",(xx,by-.072,p.z),(xx,by-.094,p.z),.011,brass,electric,segments=10)


# Gravity coin path: entry guide, gauge levers, escrow gate, collect and return channels.
selector=rr([(.12,-5.20),(.30,-5.43),(1.23,-5.43),(1.43,-5.19),(1.43,-3.60),
             (1.20,-3.37),(.30,-3.37),(.12,-3.59)],.075)
cutouts=[rect(.230,-5.205,.432,-4.91,.045),rect(.998,-4.98,1.292,-4.79,.039),
         rect(.222,-4.44,.475,-4.26,.044),rect(.911,-3.98,1.19,-3.82,.04)]
world_plate("Coin validator • pierced mechanism frame",selector,cutouts,.89,.075,zinc,money,edge=.012)
for x in (.21,1.34):
    for z in (3.63,5.17):
        cylinder("Coin validator • spacing pillar",(x,.962,z),(x,1.343,z),.051,gun,money)
        fastener("Coin validator • machine screw",(x,.877,z),(0,-1,0),.045,money)
# A three-sided inlet on the stationary frame meets the throat on the closed door.
for sign in (-1,1):
    p=entry
    pts=[(p.x+sign*.052,.325,p.z+.19),(p.x+sign*.119,.670,p.z+.17),
         (p.x+sign*.116,.681,p.z-.22),(p.x+sign*.052,.325,p.z-.18)]
    o=mesh("Validator • flared inlet cheek",pts,[(0,1,2,3)],nickel,money,root)
    mo=o.modifiers.new("Sheet gauge",'SOLIDIFY');mo.thickness=.018
channel("Validator • coin gauge track",[(entry.x,entry.z+.04),(entry.x,entry.z-.22),(.83,4.59),
        (1.07,4.39),(.96,4.18),(.69,4.006),(.62,3.76)],.174,.71,.135,nickel,money)
for x,z,r in ((.48,4.72,.163),(1.018,4.55,.100),(.80,4.21,.129)):
    lathe("Gauge • stepped measuring roller",(x,.584,z),(0,-1,0),[(r*.77,0),(r,.02),(r,.052),(r*.84,.066),
          (r*.63,.067),(r*.62,.083)],brass,money,segments=52)
    hub("Gauge",x,.497,z,r*.44,money,mat=gun)
lever("Gauge • counterweighted balance arm",(.38,4.66),(.83,4.84),.073,.485)
hub("Balance",.496,.458,4.71,.065,money)
coil("Gauge • tension spring",(.255,.490,4.94),(.411,.493,4.74),.024,.0055,10,nickel,money)
lever("Escrow • pivoted diverter",(.54,3.73),(.98,3.96),.075,.522)
hub("Escrow",.65,.488,3.79,.069,money)
coil("Escrow • return spring",(1.21,.525,3.88),(.95,.525,3.93),.024,.0055,11,nickel,money)
lathe("Escrow • solenoid bobbin",(.26,.68,3.52),(1,0,0),[(.109,0),(.118,.022),(.094,.033),(.094,.293),(.118,.302),(.118,.328)],phenolic,money)
coil("Escrow • wound solenoid",(.298,.68,3.52),(.547,.68,3.52),.098,.0075,20,copper,money)
cylinder("Escrow • plunger",(.565,.68,3.52),(.758,.68,3.53),.031,nickel,money)
channel("Accept • channel to cash cassette",[(.64,3.78),(.61,3.46),(.61,3.23),(.47,3.04),(.47,2.69)],.212,.668,.148,zinc,money)
reject=channel("Reject • separate return chute",[(.83,3.78),(1.18,3.57),(1.41,3.34),(1.43,3.02),
        (1.40,2.79),(1.28,2.63),(1.12,2.48),(.93,2.39),(ret.x+.06,ret.z+.422)],.20,.553,.13,zinc,money)
# The lower chute passes in front of the cassette and meets the return bin.
for obj in money.objects:
    if obj.name.startswith("Reject • separate return chute"):
        for vert in obj.data.vertices:
            z=vert.co.z+obj.location.z
            t=max(0,min(1,(3.04-z)/.45))
            vert.co.y-=.278*t*t*(3-2*t)
        obj.data.update()


# Hollow cash cassette with a pierced lift-off lid and a folding wire handle.
cashx,cashy=.17,.88
cashbottom,cashtop=1.24,2.65
cashw,cashd=2.03,.91
for x in (cashx-cashw/2,cashx+cashw/2):
    box("Cash cassette • side wall",(x,cashy,(cashbottom+cashtop)/2),(.042,cashd,cashtop-cashbottom),sage,vault,edge=.016)
for yy in (cashy-cashd/2,cashy+cashd/2):
    box("Cash cassette • pressed panel",(cashx,yy,(cashbottom+cashtop)/2),(cashw,.038,cashtop-cashbottom),sage,vault,edge=.016)
box("Cash cassette • floor",(cashx,cashy,cashbottom),(cashw,cashd,.045),gun,vault,edge=.014)
lid=rect(cashx-cashw/2-.043,-(cashy+cashd/2+.035),cashx+cashw/2+.043,-(cashy-cashd/2-.035),.052)
slot=rect(.25,-.745,.72,-.485,.048)
sheet("Cash cassette • lid with open collect slot",lid,[slot],lambda x,ny:(x,-ny,cashtop),(0,0,-.053),zinc,nickel,vault,photo=False,edge=.009)
fronty=cashy-cashd/2
for xx in (cashx-.89,cashx+.89):
    box("Cash cassette • seam batten",(xx,fronty-.028,1.95),(.051,.041,1.16),zinc,vault,edge=.017)
    for z in (1.44,2.50):
        lathe("Cash cassette • seam rivet",(xx,fronty-.053,z),(0,-1,0),[(.024,0),(.026,.005),(.021,.013),(.012,.016)],nickel,vault,segments=20)
for i in range(3):
    box("Cash cassette • pressed stiffening bead",(cashx,fronty-.019,1.43+i*.083),(1.30,.045,.043),sage,vault,edge=.018)
for xx in (cashx-.34,cashx+.34):
    box("Cash cassette • handle keeper",(xx,fronty-.059,2.21),(.135,.080,.201),gun,vault,edge=.023)
    fastener("Handle keeper • rivet",(xx,fronty-.11,2.26),(0,-1,0),.026,vault,mat=nickel,slot=False)
pipe("Cash cassette • folding wire handle",[(cashx-.34,fronty-.07,2.22),(cashx-.35,fronty-.155,2.19),
     (cashx-.31,fronty-.175,2.04),(cashx-.21,fronty-.185,2.01),(cashx+.21,fronty-.185,2.01),
     (cashx+.31,fronty-.175,2.04),(cashx+.35,fronty-.155,2.19),(cashx+.34,fronty-.07,2.22)],.033,nickel,vault,steps=12,spline=True)
for xx in (cashx-.82,cashx+.82):
    box("Cash cassette • cradle rail",(xx,.90,1.196),(.144,1.04,.093),gun,vault,edge=.015)


def outline_text(name,body,size,loc,mat,group,parent=root,korean=False,backward=False):
    data=bpy.data.curves.new(name,'FONT');data.body=body;data.size=size
    path='C:/Windows/Fonts/malgunbd.ttf' if korean else 'C:/Windows/Fonts/consolab.ttf'
    if Path(path).is_file():data.font=bpy.data.fonts.load(path,check_existing=True)
    data.align_x='CENTER';data.align_y='CENTER';data.resolution_u=7
    data.materials.append(mat)
    temp=bpy.data.objects.new(name,data);group.objects.link(temp)
    dep=bpy.context.evaluated_depsgraph_get()
    letters=bpy.data.meshes.new_from_object(temp.evaluated_get(dep))
    bpy.data.objects.remove(temp,do_unlink=True)
    obj=bpy.data.objects.new(name,letters);group.objects.link(obj);obj.parent=parent
    obj.matrix_parent_inverse=parent.matrix_world.inverted();obj.location=loc
    obj.rotation_euler=(math.pi/2,0,math.pi if backward else 0)
    return obj


box("Cassette • serial plate",(cashx,fronty-.031,1.832),(.73,.020,.145),gun,vault,edge=.009)
outline_text("Cassette • asset serial","82-0417",.123,(cashx,fronty-.043,1.832),ivory,vault)
box("Validator • identifier",(.80,.857,5.289),(.82,.022,.151),gun,money,edge=.008)
outline_text("Validator • identifier text","동전선별기",.125,(.80,.844,5.292),ivory,money,korean=True)
for xx in (.425,1.175):
    fastener("Identifier • rivet",(xx,.846,5.288),(0,-1,0),.012,money,mat=brass,slot=False)


# Rear telephone-line terminal and flexible, dressed harnesses. Door and chassis
# halves meet on the hinge axis, so the loom remains attached through the swing.
box("Line termination • brown barrier strip",(-1.14,1.124,3.028),(1.45,.18,.254),phenolic,wiring,edge=.029)
for i in range(6):
    xx=-1.68+i*.217
    box("Terminal strip • brass contact",(xx,1.021,3.031),(.150,.038,.138),brass,wiring,edge=.012)
    fastener("Terminal strip • terminal screw",(xx,.993,3.033),(0,-1,0),.043,wiring,mat=nickel)
    box("Terminal strip • barrier",(xx+.096,1.056,3.033),(.026,.140,.207),phenolic,wiring,edge=.009)
box("Line termination • lightning arrestor",(-1.42,1.11,2.53),(.68,.34,.49),black,wiring,edge=.051)
for x in (-1.62,-1.22):
    lathe("Line fuse • ceramic holder",(x,.922,2.53),(0,-1,0),[(.087,0),(.10,.017),(.10,.053),(.088,.066)],cream,wiring)
    fastener("Line fuse • brass end",(x,.856,2.53),(0,-1,0),.058,wiring,mat=brass)
wiremats=[red,cream,teal,ochre]
for j,wm in enumerate(wiremats):
    d=j*.026
    pipe("Door loom • keypad to hinge "+str(j+1),[(px+.50-j*.065,.228,pz-.63),(px+.49-j*.074,.202,pz-.74-d),
         (px+.31,.176,pz-.86-d),(-.56,.16,pz-.865-d),(-1.48,.162,3.13-d),(-1.77,.169,3.03-d),
         (hingex,.09,3.00-d)],.0105,wm,wiring,hinge,9,True)
    pipe("Chassis loom • hinge to strip "+str(j+1),[(hingex,.09,3.00-d),(hingex+.105,.35,2.94-d),
        (-1.91,.754,2.83-d),(-1.80,.959,2.79-d),(-1.73+j*.208,.997,2.80-d),
        (-1.68+j*.217,.995,2.991)],.012,wm,wiring,root,9,True)
for j,wm in enumerate((cream,red,teal)):
    d=j*.035
    pipe("Hook-switch harness",[(sw.x+.44,.265,sw.z-.35-j*.04),(sw.x+.54,.20,sw.z-.44-j*.035),
         (-.60,.154,4.36-d),(-.48,.145,3.69-d),(-.73,.151,pz-.86-d)],.010,wm,wiring,hinge,9,True)
for j,wm in enumerate((cream,teal)):
    d=j*.035
    pipe("Door • receiver conductor",[(at(488,1175,.04).x,.10,1.11),(-.56-d,.115,1.29),
          (-1.64-d,.134,1.41),(-1.75-d,.14,2.06),(-1.77-d,.14,2.64),(hingex,.09,2.91-d)],.014,wm,wiring,hinge,10,True)
for j,wm in enumerate((ochre,red)):
    d=j*.04
    pipe("Ringer pair", [(-1.22+j*.18,1.00,4.78),(-1.42-d,.99,4.68),(-1.78-d,1.045,4.59),
         (-1.91-d,1.08,4.41),(-1.91-d,1.08,3.33),(-1.70-d,1.04,3.25),(-1.68+j*.217,1.026,3.104)],.014,wm,wiring,steps=10,spline=True)
for j,wm in enumerate((teal,cream)):
    d=j*.027
    pipe("Escrow pair",[(.30+d,.69,3.45),(.23,.82,3.30-d),(-.03,.91,3.25-d),
         (-.19,1.005,3.30-d),(-.23-d,1.014,3.55)],.012,wm,wiring,steps=10,spline=True)
for xx,zz in ((-1.66,3.11),(-.62,3.47)):
    box("Door harness • retaining strap",(xx,.177,zz),(.047,.061,.152),gun,doorparts,hinge,.014)


def complete_assemblies():
    # Shape the pressed top shoulder below the separately rolled canopy.
    def ease(t):
        t=max(0,min(1,t))
        return t*t*(3-2*t)
    for o in (bpy.data.objects["Door • pierced pressed-steel skin"],bpy.data.objects["Cabinet • rolled shell, inner walls and return flange"]):
        for v in o.data.vertices:
            p=o.location+v.co
            move=.42*ease((p.x-1.31)/.49)*ease((p.z-5.62)/.62)
            v.co.z-=move*(1-ease((p.y-.09)/.63))
        o.data.update()
    carrier=empty("Cash cassette  |  withdraw",vault,(cashx,cashy,cashbottom),root)
    for o in list(vault.objects):
        if o!=carrier and o.parent==root and 'cradle rail' not in o.name:
            o.parent=carrier;o.matrix_parent_inverse=carrier.matrix_world.inverted()


complete_assemblies()

# Neutral station wall. Its mineral grain comes from a clear area of the original
# generated reference. Mirrored UV repetition avoids hard seams in the backdrop.
wall,p=shade("Studio • original image stone grain",(.46,.40,.31),0,.86)
uv=uvnode(wall,"Stock UV")
sep=node(wall,'ShaderNodeSeparateXYZ','Wall coordinates');link(wall,uv,sep.inputs[0])
xy=node(wall,'ShaderNodeCombineXYZ','Mirrored stone patch')
for i,scale in enumerate((2.28,.96)):
    m=node(wall,'ShaderNodeMath','Stone scale');m.operation='MULTIPLY';m.inputs[1].default_value=scale
    link(wall,sep.outputs[i],m.inputs[0])
    ppong=node(wall,'ShaderNodeMath','Mirror');ppong.operation='PINGPONG';ppong.inputs[1].default_value=1
    link(wall,m.outputs[0],ppong.inputs[0]);link(wall,ppong.outputs[0],xy.inputs[i])
uv=vecop(wall,'MULTIPLY',xy.outputs[0],(.093,.187,1))
uv=vecop(wall,'ADD',uv,(.896,.633,0))
stone=bitmap(wall,source,uv)
mix=node(wall,'ShaderNodeMixRGB','Limestone wash');mix.inputs[0].default_value=.58
link(wall,stone,mix.inputs[1]);mix.inputs[2].default_value=(.53,.46,.37,1)
link(wall,mix.outputs[0],p.inputs['Base Color']);relief(wall,p,stone,.013,.23)
box("Studio • station wall",(-1.0,1.67,3.55),(35,.19,28),wall,stage,None,0)
for x in (left+.21,right-.21):
    for z in (bottom+.22,top-.22):
        cylinder("Cabinet • wall mounting spacer",(x,1.47,z),(x,1.58,z),.086,gun,shell,segments=28)


def area(name,pos,aim,power,color,sx,sy):
    data=bpy.data.lights.new(name,'AREA');data.energy=power;data.color=color
    data.shape='RECTANGLE';data.size=sx;data.size_y=sy
    obj=bpy.data.objects.new(name,data);stage.objects.link(obj);obj.location=pos
    obj.rotation_euler=(V(aim)-V(pos)).to_track_quat('-Z','Y').to_euler()


area("Daylight • broad station window",(-5.0,-6.0,9.6),(-.5,.45,3.3),1050,(1,.91,.78),5.0,6.0)
area("Fill • soft cool card",(4.5,-5.4,5.9),(-.2,.0,3.2),560,(.81,.89,1),4.8,6.0)
area("Strip • panel edge",(1.2,-.90,9.0),(-.4,.32,4.2),280,(1,.93,.82),3.5,2.3)
area("Fill • service door",(-5.4,-3.3,4.8),(-3.10,-1.0,3.3),120,(.89,.91,1),3.0,4.0)
world=bpy.data.worlds.new("Station • ambient daylight");world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.72,.79,.87,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.38
scene.world=world
hero=camera("01  Exterior portrait",eye,look,77.6)
open_cam=camera("02  Open service door",(-.26,-17.1,5.82),(-1.76,-.34,3.49),64)
open_cam.data.sensor_fit='HORIZONTAL';open_cam.data.sensor_width=36
mechcam=camera("03  Chassis detail",(-1.60,-11.7,5.05),(-.18,.85,3.81),73.5)
mechcam.data.sensor_fit='VERTICAL'
scene.camera=hero
scene.frame_start=1;scene.frame_end=72;scene.render.fps=24
for frame,angle in ((1,0),(14,0),(72,-139)):
    hinge.rotation_euler.z=math.radians(angle);hinge.keyframe_insert(data_path='rotation_euler',index=2,frame=frame)
scene.frame_set(1)
scene.timeline_markers.new("Closed • exterior",frame=1).camera=hero
scene.timeline_markers.new("Open • service position",frame=72).camera=open_cam
scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.adaptive_threshold=.026
scene.cycles.use_denoising=True
scene.render.resolution_x=1280;scene.render.resolution_y=1600;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.12
scene.render.film_transparent=False


def choose_device():
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA'):
        try:
            prefs.compute_device_type=backend;prefs.refresh_devices()
            if any(d.type==backend for d in prefs.devices):
                for d in prefs.devices:d.use=d.type==backend
                scene.cycles.device='GPU'
                print('Rendering on',backend,flush=True);return
        except (RuntimeError,TypeError):
            pass
    scene.cycles.device='CPU'


choose_device()
renderdir=ROOT/"Renders";renderdir.mkdir(exist_ok=True)


def bake_projected_exterior():
    # The live camera UVs remain on every part. A separate, nonoverlapping UV
    # channel records exactly the same image color in a conventional paint atlas.
    objects=[o for o in asset.all_objects if o.type=='MESH' and o.data.uv_layers.get('Camera projection UV')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        uv=o.data.uv_layers.new(name='Exterior paint UV',do_init=True)
        o.data.uv_layers.active=uv;uv.active_render=True;o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(68),island_margin=.0022,area_weight=.3,correct_aspect=False,scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    canvas=bpy.data.images.new("05  Baked • exterior projection • 4096",width=4096,height=4096,alpha=False)
    canvas.colorspace_settings.name='sRGB'
    used={m for obj in objects for m in obj.data.materials if m}
    restore=[]
    for m in used:
        tree=m.node_tree;output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
        old=output.inputs['Surface'].links[0].from_socket
        bs=tree.nodes.get("Principled BSDF");emission=tree.nodes.new('ShaderNodeEmission')
        if bs.inputs['Base Color'].is_linked:
            tree.links.new(bs.inputs['Base Color'].links[0].from_socket,emission.inputs['Color'])
        else:emission.inputs['Color'].default_value=bs.inputs['Base Color'].default_value
        tree.links.new(emission.outputs[0],output.inputs['Surface'])
        target=tree.nodes.new('ShaderNodeTexImage');target.image=canvas;tree.nodes.active=target
        restore.append((tree,old,output,emission,target))
    samples=scene.cycles.samples
    scene.cycles.samples=1
    scene.render.bake.margin=8
    scene.render.bake.use_clear=True
    print("Baking 4096 exterior atlas for",len(objects),"parts",flush=True)
    try:
        bpy.ops.object.bake(type='EMIT',uv_layer='Exterior paint UV',margin=8,use_clear=True)
    finally:
        for tree,old,output,emission,target in restore:
            tree.links.new(old,output.inputs['Surface']);tree.nodes.remove(emission);tree.nodes.remove(target)
        scene.cycles.samples=samples
        bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=None
    canvas.filepath_raw=str(ROOT/"Textures"/"GreenPayphone_ExteriorProjection.png")
    canvas.file_format='PNG';canvas.save();canvas.pack()
    for m in (photo_green,photo_hood,photo_steel,photo_black,photo_tag,photo_key,photo_dark):
        bs=m.node_tree.nodes.get("Principled BSDF");live=bs.inputs['Base Color'].links[0].from_socket
        baked=bitmap(m,canvas,uvnode(m,'Exterior paint UV'))
        mix=node(m,'ShaderNodeMixRGB','Paint source • 0 live projection / 1 baked atlas')
        mix.inputs[0].default_value=1
        link(m,live,mix.inputs[1]);link(m,baked,mix.inputs[2]);link(m,mix.outputs[0],bs.inputs['Base Color'])
    print("Saved paint atlas:",canvas.filepath_raw,flush=True)
    return canvas


draft='--draft' in sys.argv
if draft:
    scene.cycles.samples=12;scene.render.resolution_percentage=50
    scene.render.filepath=str(renderdir/".draft-exterior.png")
    bpy.ops.render.render(write_still=True)
    scene.frame_set(72);scene.camera=open_cam
    scene.render.resolution_x=1680;scene.render.resolution_y=1320
    scene.render.filepath=str(renderdir/".draft-service.png")
    bpy.ops.render.render(write_still=True)
else:
    canvas=bake_projected_exterior()
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        output=next((n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL'),None)
        if output is None:continue
        depths={}
        def visit(n,level):
            if depths.get(n,-1)>=level:return
            depths[n]=level
            for sock in n.inputs:
                for conn in sock.links:visit(conn.from_node,level+1)
        visit(output,0)
        rows={}
        for n,level in depths.items():
            row=rows.get(level,0);n.location=(-level*255,-row*330);rows[level]=row+1
    for screen in bpy.data.screens:
        for ar in screen.areas:
            if ar.type=='VIEW_3D':
                sp=ar.spaces.active;sp.region_3d.view_perspective='CAMERA'
                sp.region_3d.view_camera_zoom=7;sp.overlay.show_overlays=False
                sp.shading.type='MATERIAL'
                sp.shading.use_scene_lights=True;sp.shading.use_scene_world=True
    for im in (source,clean,stock,printed,canvas):
        im.filepath='//'+str((Path(bpy.path.abspath(im.filepath)).relative_to(ROOT))).replace(chr(92),'/')
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    scene.name="01  Exterior"
    scene.render.filepath='//Renders/GreenPayphone_Exterior.png'
    service=scene.copy();service.name="02  Service interior";service.use_fake_user=True
    service.timeline_markers.clear();service.camera=open_cam
    service.render.resolution_x=1680;service.render.resolution_y=1320
    service.frame_set(72);service.render.filepath='//Renders/GreenPayphone_Service.png'
    detail=service.copy();detail.name="03  Mechanism detail";detail.use_fake_user=True;detail.camera=mechcam
    detail.render.resolution_x=1380;detail.render.resolution_y=1500
    detail.render.filepath='//Renders/GreenPayphone_Mechanism.png';detail.frame_set(72)
    scene.frame_set(1);scene.camera=hero
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"GreenPayphone.blend"),compress=True,relative_remap=False)
    for sc in (scene,service,detail):
        bpy.context.window.scene=sc
        if sc!=scene:sc.frame_set(71)
        sc.frame_set(1 if sc==scene else 72)
        bpy.context.view_layer.update()
        bpy.ops.render.render(write_still=True)
