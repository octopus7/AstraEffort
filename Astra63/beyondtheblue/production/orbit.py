"""Orbital geography. Relative scales are tuned separately for each lens."""
def space():
    w=S.world;t=w.node_tree;bg=t.nodes.get('Background')
    uv=newnode(t,'ShaderNodeTexCoord').outputs['Normal']
    p=noise(t,uv,4.2,7)
    c=ramp(t,p,[(.25,'030510'),(.6,'0B1524'),(.84,'283344')])
    for freq,intensity,size in [(103,1.4,.046),(46,3,.030),(15,6,.018)]:
        n=newnode(t,'ShaderNodeTexVoronoi');n.inputs['Scale'].default_value=freq;feed(t,uv,n.inputs[0])
        col=ramp(t,n.outputs[0],[(0,(intensity*.71,intensity*.89,intensity)),(size,(.0,.0,.0))])
        c=vec(t,'ADD',c,col)
    feed(t,c,bg.inputs[0]);bg.inputs[1].default_value=.8
    arrange(t)
def earth(center,r,p=None,angle=-.42):
    g=null('Terra  |  sidereal axis',center,p)
    matE,t,b=base('Blue marble  /  day side','216BB8',.04,.63)
    b.inputs['Specular IOR Level'].default_value=.15
    if S.name.startswith(('04B','06B','08 ')):
        xyz=newnode(t,'ShaderNodeTexCoord').outputs['Object']
        uv=vec(t,'ADD',vec(t,'MULTIPLY',xyz,(.0056,.0056,.0056)),((.448,.94,0) if S.name.startswith("04B") else (.48,.72,0)))
        img=tex(t,'pacific',uv)
    else:img=tex(t,'terra')
    feed(t,tint(t,img,(.67,.86,1.05)),b.inputs[0])
    layer=newnode(t,'ShaderNodeLayerWeight').outputs['Facing']
    light=ramp(t,layer,[(0,'030F2B'),(.68,'08204D'),(.84,'144FB0'),(.95,'489AFF'),(1,'92E4FF')])
    feed(t,light,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.7
    n=170;m=86
    def sphere(u,v):
        a=tau*(u-.5);b=pi*(v-.5)
        return V((sin(a)*cos(b),-cos(a)*cos(b),sin(b)))*r
    body=patch('Earth  |  terrain and weather',n+1,m+1,sphere,matE,g)
    if S.name.startswith(("04B","06B","08 ")):turn(body,(S.frame_start,(0,0,-.02)),(S.frame_end,(0,0,.02)))
    else:turn(body,(S.frame_start,(rad(-39),.18,angle)),(S.frame_end,(rad(-39),.18,angle+.027)))
    # An optically thin additive cyan shell lights only the tangent band.
    at,t,out=rawshader('Ozone  /  grazing light')
    tr=newnode(t,'ShaderNodeBsdfTransparent')
    em=newnode(t,'ShaderNodeEmission');em.inputs[0].default_value=rgba('248FFF')
    layer=newnode(t,'ShaderNodeLayerWeight').outputs['Facing']
    feed(t,scalar(t,'MULTIPLY',scalar(t,'POWER',layer,20),2.65),em.inputs[1])
    add=newnode(t,'ShaderNodeAddShader')
    feed(t,tr.outputs[0],add.inputs[0]);feed(t,em.outputs[0],add.inputs[1]);feed(t,add.outputs[0],out)
    at.cycles.emission_sampling='NONE'
    ob=ell('Earth  |  airglow',O,(r*1.0018,)*3,at,g,k=192);ob.visible_shadow=False
    return g
def station(loc,sc=1):
    root=null('Calder  |  ring station',loc)
    root.scale=(sc,)*3
    rim=null('Habitat  |  rotation',O,root)
    turn(rim,(S.frame_start,(-.197,.059,0)),(S.frame_end,(-.197,.059,.12)))
    t=Parts()
    for r,th,z,m in [(9,.57,0,hull),(9.7,.08,-.17,rail),(9.57,.09,.22,brass),(8.47,.04,-.35,amber),(9.46,.037,-.21,diode),(6.87,.105,.46,steel),(8.98,.13,-.65,gold)]:
        t.ring((0,0,z),r,th,m,Z,120)
    for j in range(80):
        a=tau*j/80;e=V((cos(a),sin(a),0));q=(0,0,a)
        t.box(e*9,(1.23,.65,.83),hull if j%5 else gold,q)
        for z,m in [(.31,amber),(-.32,brass)]:t.box(9.62*e+z*Z,(.08,.59,.086),m,q)
        if j%10==0:
            for k in SIDE:t.beam(e*1+k*Z*1.34,e*8.8,.19,rail)
            t.box(5.63*e,(6.87,.37,.32),ivory,q)
            for i in range(7):t.box(e*(2.5+i*.79)+.17*Z,(.095,.51,.13),brass,q)
        if j%2==0:t.tube(6.88*e+.46*Z,e*9,.05,ivory,6)
        if j%4==0:t.tube(e*9+.2*Z,e*9+Z*U(.64,1.32),.036,rail,5)
    t.finish('Habitat  |  80 residential segments',rim)
    t=Parts()
    for i,(z,r,h,m) in enumerate([(-3.3,.44,7,iron),(-2.55,.87,4,steel),(-1.89,1.32,2.9,ivory),(-1.57,1.42,.25,gold),(-.59,2.3,1.32,hull),(.82,1.41,.53,rail),(1.38,.7,1.27,ivory),(2.47,.38,2.77,steel)]):
        t.tube((0,0,z),(0,0,z+h),r,m,32)
        t.ring((0,0,z+.05),r,.037,amber,Z,40,6)
    t.tube((0,0,-4),(0,0,7),.074,rail)
    t.finish('Station  |  docking collar',root)
    return root
def cable_pod(position,r=1,parent=None):
    g=null('Climber  |  ribbon carriage',position,parent)
    g.scale=(r,)*3
    if r>.25:guide_car(g)
    else:
        t=Parts()
        t.tube(Z*-1.15,Z*1.12,.978,panels[1],16)
        for sign in SIDE:t.tube(sign*Z*1.12,sign*Z*1.59,.978,moly,16,.417)
        t.finish('Climber  /  long shot',g)
    return g
def orbital_view():
    flyby()
    scene('04B  |  Still blue',577,672,'080C19',.2,.55)
    space()
    earth((-18,115,-282),280,angle=1.48)
    station((25,2,11.8),1.04)
    tube('Tape  |  carbon', (25,2,-35),(25,2,37),.037,rail,k=8)
    wire=emit('Tape  |  edge glint','9FCBEB',1.53)
    tube('Tape  |  sunlit filament',(24.974,1.976,-35),(24.974,1.976,37),.015,wire,k=6)
    pod=cable_pod((25,2,1),.193)
    move(pod,(577,(25,2,-4.35)),(672,(25,2,7.73)));lin(pod)
    glint=emit('Lift  |  specular beacon','FFBC67',40)
    ell('Lift  |  beacon',(0,-.9,0),(1.12,)*3,glint,pod,k=14)
    light('Sun  |  unfiltered',(-4,-2,5),O,6.3,'FFF1DF',.011,'SUN')
    light('Earth bounce',(1,-2,-2),O,.74,'699CDF',.58,'SUN')
    camera(12,(0,-110,0),(0,2,0),43,(-1.1,-108,.55),(-.64,2,.3))
orbital_view()
