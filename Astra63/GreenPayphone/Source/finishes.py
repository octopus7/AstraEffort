"""Image-based metal, enamel, printed stock and registered front-panel finishes."""
import bpy


def new_material(name, metal, rough, swatch):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*swatch,1)
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Base Color'].default_value = (*swatch,1)
    return m, bs


def node(m, kind, x, y, label=""):
    n = m.node_tree.nodes.new('ShaderNode'+kind)
    n.location = (x,y)
    n.label = label
    return n


def wire(m, a, b):
    m.node_tree.links.new(a,b)


def load(root, file):
    image = bpy.data.images.load(str(root/file),check_existing=True)
    image.pack()
    image.filepath = '//'+file
    return image


def uv(m, layer, x):
    n = node(m,'UVMap',x,330,layer)
    n.uv_map = layer
    return n.outputs[0]


def vector(m, op, inp, factor, x):
    v = node(m,'VectorMath',x,330)
    v.operation = op
    wire(m,inp,v.inputs[0])
    if factor is not None:
        v.inputs[1].default_value = factor
    return v.outputs[0]


def picture(m, image, coords):
    tex = node(m,'TexImage',-1040,330,image.name)
    tex.image = image
    tex.extension = 'EXTEND'
    wire(m,coords,tex.inputs[0])
    return tex.outputs[0]


def use_color(m, bs, color, tint):
    n = node(m,'MixRGB',-610,375,'Finish tint')
    n.blend_type = 'MULTIPLY'
    n.inputs[0].default_value = 1.
    n.inputs[2].default_value = (*tint,1)
    wire(m,color,n.inputs[1])
    wire(m,n.outputs[0],bs.inputs['Base Color'])


def relief(m,bs,tex,distance,strength):
    n = node(m,'Bump',-395,-238,'Surface grain')
    n.inputs['Distance'].default_value = distance
    n.inputs['Strength'].default_value = strength
    wire(m,tex,n.inputs['Height'])
    wire(m,n.outputs[0],bs.inputs['Normal'])


def adjust(m,source,limits,levels,x,y,label):
    n = node(m,'MapRange',x,y,label)
    for i,val in enumerate((*limits,*levels),1):
        n.inputs[i].default_value = val
    wire(m,source,n.inputs[0])
    return n.outputs[0]


def stock(name, image, tile, tint, metallic, rough, size=1.75):
    swatch = [(.021,.116,.054),(.485,.447,.39),(.019,.017,.015),(.59,.337,.117)][tile]
    swatch = tuple(min(c*t,1.) for c,t in zip(swatch,tint))
    m,bs = new_material(name,metallic,rough,swatch)
    pos = uv(m,'Stock',-2490)
    pos = vector(m,'MULTIPLY',pos,(.5/size,.5/size,1),-2290)
    pos = vector(m,'FRACTION',pos,None,-2100)
    pos = vector(m,'SUBTRACT',pos,(.5,.5,0),-1910)
    pos = vector(m,'ABSOLUTE',pos,None,-1710)
    pos = vector(m,'MULTIPLY',pos,(.963,.963,1),-1510)
    pos = vector(m,'ADD',pos,(.009+.5*(tile%2),.009+.5*(tile<2),0),-1310)
    tex = picture(m,image,pos)
    if tile==2 and name.startswith('Black'):
        wear = node(m,'Gamma',-810,385,'Fine wear on the Bakelite')
        wear.inputs[1].default_value = 1.68
        wire(m,tex,wear.inputs[0])
        color = wear.outputs[0]
        tint = (15.7,14.4,13.65)
    else:
        color = tex
    use_color(m,bs,color,tint)
    low,high = ((.02,.14),(.16,.66),(.004,.075),(.12,.60))[tile]
    rz = adjust(m,tex,(low,high),(rough+.098,rough-.095),-610,80,'Contact polish')
    wire(m,rz,bs.inputs['Roughness'])
    relief(m,bs,tex,.008 if tile==2 else .003,.42 if tile==2 else .31)
    return m


def projected(name,image,metal,rough,tint=(1,1,1),paint=False):
    m,bs = new_material(name,metal,rough,(.038,.13,.050) if paint else (.5,.46,.38))
    tex = picture(m,image,uv(m,'Film',-1290))
    use_color(m,bs,tex,tint)
    if paint:
        parts = node(m,'SeparateColor',-895,-12)
        wire(m,tex,parts.inputs[0])
        mask = node(m,'Math',-710,-43,'Primer and exposed metal')
        mask.operation = 'SUBTRACT'
        wire(m,parts.outputs[1],mask.inputs[0])
        wire(m,parts.outputs[0],mask.inputs[1])
        wire(m,adjust(m,mask.outputs[0],(-.055,.028),(.57,.072),-490,86,'Steel / green lacquer'),bs.inputs['Metallic'])
        wire(m,adjust(m,mask.outputs[0],(-.055,.035),(.63,rough),-702,-304,'Matte oxide'),bs.inputs['Roughness'])
        bs.inputs['Specular IOR Level'].default_value = .235
    relief(m,bs,tex,.0019,.19)
    return m


def palette(root):
    ref = load(root,'References/GreenPayphone_Concept.png')
    blank = load(root,'Textures/Body.png')
    sheet = load(root,'Textures/Stock.png')
    materials = {}
    finishes = {
        'enamel':(0,(1.18,.72,.60),.14,.34),
        'inner':(0,(1.28,.59,.52),.19,.48),
        'steel':(1,(.79,.775,.715),.71,.39),
        'nickel':(1,(1.19,1.14,1.025),.82,.266),
        'darksteel':(1,(.26,.282,.29),.71,.41),
        'brass':(3,(1,.91,.73),.77,.344),
        'copper':(3,(1.08,.435,.245),.70,.315),
        'black':(2,(.57,.535,.52),.03,.175,1.18),
        'rubber':(2,(.41,.413,.41),0,.61),
        'brown':(2,(5.6,2.21,1.14),.02,.365),
        'sage':(1,(.54,.69,.562),.32,.43),
        'red':(1,(.64,.063,.033),0,.43),
        'ochre':(1,(1.02,.51,.073),.02,.47),
        'blue':(1,(.062,.25,.52),.05,.36),
        'teal':(1,(.05,.37,.29),.04,.38),
    }
    for name,config in finishes.items():
        materials[name] = stock(name.title()+' • rolled stock',sheet,*config)
    for name,color in {'ink':(.006,.006,.005),'white':(.9,.87,.76),'ivory':(.71,.63,.43),'paper':(.65,.54,.37)}.items():
        materials[name] = new_material(name,.0,.56,color)[0]
    materials.update({
        'pcb':projected('Network board • traces',load(root,'Textures/PCB.png'),.10,.46),
        'drawing':projected('Door • original wiring card',load(root,'Textures/Manual.png'),0,.68,(.86,.82,.75)),
        'body':projected('Projection • bare door',blank,.16,.38,(1.17,1.068,1.145),True),
        'patina':projected('Projection • weathered pressings',ref,.17,.36,(1.16,1.12,1.04),True),
        'hood':projected('Projection • hood chips',ref,.13,.46,(.65,.72,.685),True),
        'silver':projected('Projection • satin controls',ref,.46,.37,(1.04,1.07,1.10)),
        'letters':projected('Projection • enamel placard',ref,.03,.40,(1.12,1.10,1.03)),
        'stamp':projected('Projection • asset tag',ref,.49,.395,(1.05,1.08,1.11)),
        'key':projected('Projection • key faces',ref,.33,.335,(1.08,1.1,1.15)),
    })
    wall,bs = new_material('Station • sanded stone',0,.84,(.61,.55,.45))
    surface = vector(wall,'MULTIPLY',uv(wall,'Stock',-1600),(.145,.145,1),-1350)
    tex = picture(wall,load(root,'Textures/Stone.png'),surface)
    tex.node.extension = 'REPEAT'
    use_color(wall,bs,tex,(.78,.794,.794))
    relief(wall,bs,tex,.025,.37)
    materials['stone'] = wall
    return materials
