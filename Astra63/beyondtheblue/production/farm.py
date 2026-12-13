"""Dust bowl, pickup road and anchor terminal."""
silt=atlas('Bentonite | eroded pan',0,2.82,(.71,.65,.62),0,.91,.039)
wood=atlas('General store | crazed paint',1,2.27,(.76,.68,.61),.025,.78,.009)
darkwood=atlas('Dressed cedar | stained',1,2.56,(.168,.123,.098),0,.69,.009)
chalk=mat('Porcelain | faded cream','E7C99B',.15,.46,2,.0013)
cinnabar=mat('Barn red | old lettering','802F19',.04,.72,3,.003,.73)
rust=mat('Iron | corroded','754C34',.42,.61,3.3,.005,.91)
dust=mat('Dust','AD7946',.0,.96,2,.033,.44)
straw=[mat('Straw',c) for c in ['B79A57','C89C60','794521','695132','8A633A']]
window=mat('Glazing | brown tint','242125',.58,.23,1,.00061)
def windmill(x,y):
    g=null('Aermotor | dry well',(x,y,.02),rot=(.019,-.044,-.21))
    t=Parts()
    for i in SIDE:
        for j in SIDE:
            a=V((i*1.14,j*1.14,0));b=V((.18*i,.18*j,8.84))
            t.beam(a,b,.099,rust)
            for k in range(6):
                d=blend(a,b,k/6);e=blend(a,b,(k+1)/6)
                f=V((-e.x,e.y,e.z)) if i==j else V((e.x,-e.y,e.z))
                t.beam(d,f,.035,iron);t.beam(e,f,.046,rust)
    t.tube((0,0,.21),(0,0,9.62),.049,iron)
    t.box((0,0,8.31),(1.42,1.36,.104),darkwood)
    t.box((0,0,9.31),(.29,.58,.51),rust)
    t.beam((0,0,9.33),(2.79,1.89,9.59),.07,rust)
    t.beam((0,0,9.33),(2.79,1.89,9.08),.07,rust)
    t.box((2.71,1.85,9.38),(1.24,.072,.83),rust,(.02,.04,.61))
    t.finish('Tower | riveted angle stock',g)
    rotor=null('Rotor | seized',(0,-.52,9.32),g,(0,.095,-.11))
    t=Parts()
    for rr in [.65,1.69,2.184]:t.ring(O,rr,.023,rust,Y,88,6)
    for j in range(18):
        a=j*tau/18
        unit1=V((cos(a),0,sin(a)));unit2=V((-sin(a),0,cos(a)))
        t.beam(O,unit1*2.15,.031,iron)
        if j in [3,13]:continue
        pts=[unit1*l+unit2*w+Y*y1 for l,w,y1 in [(.68,-.04,-.07),(2.1,-.049,-.103),(2.16,.409,.149),(.69,.109,.08)]]
        t.add(pts,[(0,1,2,3)],R.choice([rust,darkwood,alloy]))
    t.tube((0,-.21,0),(0,.63,0),.186,rust,22)
    t.finish('Sails | two missing',rotor)
def storehouse():
    h=null('Morrow Supply',(8.42,5.5,0),rot=(0,-.017,-.376))
    t=Parts()
    t.box((0,4.81,2.42),(9.61,9.63,4.93),darkwood)
    t.box((0,.071,3.01),(9.73,.21,5.98),wood)
    for z in [5.96,5.72,4.39,3.29,.59]:
        t.box((0,-.119,z),(9.92,.224,.15),darkwood)
    t.box((0,.022,6.12),(8.06,.24,.26),wood)
    t.box((0,.011,6.31),(6.04,.22,.22),wood)
    t.box((0,-.062,5.05),(8.39,.091,1.06),darkwood)
    for z in [4.56,5.54]:t.box((0,-.119,z),(8.47,.05,.047),wood)
    for x in [-4.74,-3.28,-1.91,-.84,.84,2.72,4.72]:
        t.box((x,-.102,2.39),(.133,.22,4.032),darkwood)
    for i in range(32):
        t.box((-4.682+i*.303,-1.36,.47+U(-.012,.012)),(.294,2.81,.096),R.choice([darkwood,wood]))
    for i in range(27):
        x=-4.95+i*.381
        t.box((x,-1.42,3.72+U(-.048,.046)),(.40,U(2.86,3.4),.082),R.choice([darkwood,wood,rust]),(.216,U(-.056,.052),0))
    for y in [-2.60,-1.46,-.14]:
        t.box((0,y,.21),(9.66,.201,.381),darkwood)
        t.box((0,y,3.87+y*.216),(9.92,.188,.22),darkwood)
    for x in [-4.68,-2.27,1.45,4.67]:
        t.box((x,-2.61,1.804),(.169,.173,3.08),wood,(.014,U(-.054,.047),0))
        for s in SIDE:t.beam((x,-2.63,2.54),(x+s*.68,-2.63,3.26),.092,darkwood)
        t.box((x,-2.61,.74),(.248,.24,.49),darkwood)
    for j in range(3):t.box((0,-2.87-j*.29,.37-.149*j),(2.22,.36,.132),wood)
    for x in [-2.23,2.432]:
        t.box((x,-.11,2.03),(2.24,.132,1.514),window)
        for z in [1.28,2.13,2.81]:t.box((x,-.206,z),(2.46,.098,.072),darkwood)
        for k in range(5):t.box((x-1.11+k*.556,-.203,2.029),(.063,.093,1.56),wood)
        for z in [1.41,1.68,2.26]:t.box((x+U(-.14,.14),-.291,z),(U(2.1,2.63),.071,.162),R.choice([wood,darkwood]),(0,U(-.21,.27),0))
    t.box((0,-.16,1.715),(1.56,.122,2.36),darkwood)
    t.box((0,-.23,2.165),(1.30,.073,1.091),window)
    for x in [-.68,0,.68]:t.box((x,-.271,1.75),(.074,.066,2.41),wood)
    for x in [-3.6,2.3,3.56]:
        t.box((x,-1.26,.824),(.731,.75,.62),wood)
        for z in [.58,1.062]:t.box((x,-1.66,z),(.769,.073,.11),darkwood)
    t.finish('Woodwork  |  siding, windows and sagging porch',h,.016)
    label('Faded sign','M O R R O W   S U P P L Y',(0,-.132,5.057),.69,chalk,h,font='georgiab.ttf')
    for j in range(12):
        x=4.38+U(-.11,.12)
        box('Damaged plank',(x,-.188,.79+j*.193),(.408,.064,.173),wood,.009,h,(0,U(-.06,.056),0))
    p=null('The last ticket',(-3.906,-.107,1.841),h,(0,.09,0))
    poster=paint('Letterpress  |  OFF-WORLD','recruitment',.76,bump_d=.0006)
    ob=patch('Recruitment broadside',44,24,lambda u,v:(.786*(u-.5),-.012-.003*sin(u*37)-.021*pow((1-v)*abs(2*u-1),5),.491*(v-.5)+.002*sin(23*u)),poster,p)
    for i in range(13):
        if i==8:continue
        stub=box('Tear off',((i-6)*.06,-.018,-.243),(.058,.0014,.118),paperM,.0004,p)
        # hinge is at the top seam
        stub.location.z=-.303
        turn(stub,(55,(U(-.18,-.08),0,0)),(88,(U(-.48,-.04),0,0)),(108,(-.07,0,0)))
    for sign in SIDE:
        tube('Tack',(sign*.357,-.036,.224),(sign*.357,-.001,.224),.0083,rust,p,16)
    camera(2,(-.136,-1.49,.036),(0,0,-.029),55,(.018,-1.327,.04),(0,0,-.025),ap=4.0,p=p)
def poles(count,origin,vec):
    t=Parts()
    for i in range(count):
        c=V(origin)+V(vec)*i
        t.tube(c,c+7.5*Z,.142,darkwood,9,.087)
        t.box(c+7.06*Z,(2.26,.12,.14),darkwood)
        for k in SIDE:
            t.beam(c+6.48*Z,c+X*.61*k+7.04*Z,.052,rust)
            t.tube(c+X*.89*k+7.12*Z,c+X*.89*k+7.32*Z,.06,ivory,6)
            if i==count-1:continue
            curve('Power line',[c+X*.89*k+7.32*Z,c+X*.89*k+V(vec)*.5+Z*(6.42+.21*k),c+X*.89*k+V(vec)+Z*7.32],.016,iron)
    t.finish('Telegraph line')
def field(driving=False):
    box('Hardpan',(0,60,-.102),(330,280,.20),silt)
    a=Parts()
    for j in range(7300 if not driving else 2300):
        x=U(-22,22);y=U(-14,40)
        if abs(x)<(3.58 if driving else 2.4) and R.random()<.86:continue
        z=U(.026,.33)
        for k in range(4):
            v=V((x+U(-.093,.093),y+U(-.09,.09),.001));w=V((U(-.09,.09),U(-.09,.09),U(.44,1.32)*z))
            a.add([v-X*.008,v+X*.008,v+w],[(0,1,2)],R.choice(straw))
        if j%4==0:a.ell((x,y,.019),(.08,.067,.033),R.choice([rust,dust,darkwood]),6)
    if not driving:
        for j in range(190):
            x=U(-9.9,8.4);y=U(-15,2);h=U(.13,.69)
            if 0<x<2.21 or (abs(x)<.98 and y<-10):continue
            c=V((x,y,.007));d=c+V((U(-.24,.24),U(-.14,.14),h))
            a.tube(c,d,.016,straw[2],6,.013)
            for sign in SIDE:
                v=blend(c,d,U(.38,.94));w=v+V((sign*.166,.048,.104))
                e=w+V((sign*.113,-.056,-U(.104,.36)))
                a.add([v,w+Y*.058,w-Y*.039+.014*X,e],[(0,1,2),(2,1,3)],R.choice(straw))
                a.tube(v,w,.011,R.choice(straw),4,.006)
                a.tube(w,e,.008,R.choice(straw),4,.002)
    a.finish('Corn stubble | late summer')
def daylight(road=False):
    backdrop('Horizon | high desert',0,(0,302 if road else 156,89 if road else 50),515 if road else 278,258 if road else 139,2.92,arc=9)
    light('Desert sun',(-8,9,4.8),O,7.25,'FFD09A',.075,'SUN')
    light('Desert bounce',(-6,-9,7),O,1.67,'FFDBB7',.74,'SUN')
    m,t,out=rawshader('Atmosphere | suspended dust')
    scatter=newnode(t,'ShaderNodeVolumeScatter');scatter.inputs[0].default_value=rgba('FFE2B5')
    scatter.inputs[1].default_value=.0031 if road else .0036
    scatter.inputs[2].default_value=.36
    feed(t,scatter.outputs[0],out.node.inputs['Volume'])
    box('Atmosphere',(0,45,13),(156,155,29),m).display_type='WIRE'
def farm():
    scene('01A  |  Morrow Supply',1,108,'FBD9AB',.73,.21,.1)
    daylight();group('Fields  |  last harvest')
    field();windmill(-8.97,13.72);poles(8,(1.92,13,0),(-.135,13,0))
    group('Porch  |  recruitment')
    storehouse()
    light('Porch bounce',(3.22,1.43,2.35),(4.1,5,1.7),116,'FFDBB7',2.6)
    camera(1,(-.37,-18.68,.51),(.19,7,3.68),26.7,(-.13,-16.63,.72),(.12,7,3.76))
farm()

def bus(loc=(0,0,0),angle=0):
    g=null('Morrow County | Transit 23',loc,rot=(0,0,angle))
    box('Body',(0,0,1.119),(2.008,4.92,1.391),wood,.166,g)
    box('Sun-bleached paint',(0,0,1.309),(2.04,4.94,1.651),chalk,.161,g)
    box('High roof',(0,-.181,2.164),(2.018,4.453,.36),chalk,.16,g)
    box('Bonnet',(0,2.349,1.053),(2.01,1.04,.894),chalk,.156,g)
    box('Rear bumper',(0,-2.517,.466),(2.104,.197,.147),steel,.047,g)
    box('Front bumper',(0,2.863,.584),(2.049,.139,.149),steel,.043,g)
    box('Rear step',(0,-2.646,.38),(1.565,.309,.087),iron,.011,g)
    box('Plate',(0,-2.502,.678),(.421,.043,.167),ivory,.002,g)
    label('Plate | Oklahoma','4K 711',(0,-2.526,.677),.119,black,g)
    for s in SIDE:
        x=.433*s
        box('Rear door',(x,-2.474,1.278),(.851,.019,1.413),chalk,.009,g)
        box('Weather seal',(x,-2.498,1.587),(.738,.046,.648),shade,.021,g)
        box('Glass',(x,-2.52,1.587),(.683,.031,.582),window,.015,g)
        for y in [1.67,-1.702]:
            hub=V((1.014*s,y,.436))
            tube('Wheel arch',hub-X*s*.134,hub+X*.016*s,.51,iron,g,36,bv=.036)
            tyre=null('Wheel',hub,g)
            tube('Tire',(-.14,0,0),(.134,0,0),.433,black,tyre,40,bv=.049)
            tube('Hub',(.151*s,0,0),(.11*s,0,0),.266,alloy,tyre,32,bv=.017)
            t=Parts()
            for i in range(9):
                a=tau*i/9;y1=.189*sin(a);z1=.189*cos(a)
                t.tube((s*.149,y1,z1),(s*.16,y1,z1),.033,iron,8)
            t.finish('Vent slots',tyre)
            if S.name.startswith('01C'):turn(tyre,(169,O),(240,(-30/.433,0,0)));lin(tyre)
        for y in [-1.715,-.583,.55,1.647]:
            box('Glazing | seal',(s*1.029,y,1.661),(.045,1.056,.645),rubber,.019,g)
            box('Glazing | side',(s*1.059,y,1.662),(.024,.979,.589),window,.01,g)
            box('Joint',(s*1.024,y-.542,1.274),(.016,.014,1.532),rust,p=g)
        box('Indicator',(s*.928,-2.449,.888),(.135,.102,.484),cinnabar,.037,g)
        box('Marker lamp',(s*.929,-2.512,.899),(.103,.019,.076),brass,.009,g)
        box('Lamp',(s*.917,-2.508,.782),(.107,.024,.078),redled,.009,g)
        box('Mirror',(s*1.15,1.784,1.661),(.14,.07,.248),iron,.034,g)
        tube('Mirror arm',(s*1.01,1.784,1.56),(s*1.14,1.784,1.56),.022,iron,g)
        box('Ochre stripe',(s*1.03,-.01,1.122),(.036,4.62,.174),yellow,.009,g)
        box('Chrome trim',(s*1.047,-.03,1.021),(.026,4.645,.033),alloy,.006,g)
        box('Handle',(s*1.065,1.327,1.205),(.076,.193,.048),alloy,.013,g)
        box('Rain gutter',(s*1.01,-.091,2.049),(.05,4.391,.034),steel,.007,g)
    box('Windshield',(0,2.411,1.698),(1.807,.079,.503),window,.031,g,(.111,0,0))
    box('Rear chevron',(0,-2.506,1.104),(1.721,.031,.178),yellow,.005,g)
    box('Divider',(0,-2.528,1.281),(.017,.024,1.422),iron,.004,g)
    box('Latch',(-.104,-2.549,.943),(.156,.031,.042),iron,.007,g)
    label('Rear fleet number','23',(.612,-2.534,.823),.216,cinnabar,g,font='georgiab.ttf')
    for i in range(5):box('Roof clearances',((i-2)*.364,-2.419,2.19),(.083,.029,.041),brass,.006,g)
    return g
def anchor():
    t=Parts()
    t.tube((0,0,.09),(0,0,6.3),23,hull,48,15)
    t.tube((0,0,3.2),(0,0,13.82),10,alloy,48,5.2)
    t.tube((0,0,4),(0,0,45),6.7,hull,40,1.44)
    t.tube((0,0,27),(0,0,181),1.5,rail,32,.37)
    t.tube((0,0,154),(0,0,680),.42,steel,16)
    for z in [1.5,4.7,8.21,9.68,12.22,17.01,25.11,32.11,38.44,44.2]:
        radius=23-z*1.26 if z<6 else max(1.67,7.86-.145*z)
        t.ring((0,0,z),radius,.242,steel,Z,64)
        t.ring((0,0,z+.18),radius,.075,diode,Z,64)
    for j in range(12):
        if j==9:continue
        a=j*tau/12;e=V((cos(a),sin(a),0));tang=V((-sin(a),cos(a),0))
        base=31*e;h=11.2*Z+17*e;u=22*Z+8*e;top=42*Z+1.45*e
        for pt,pt2,w in [(base,h,3.39),(h,u,2.08),(u,top,1.24)]:
            t.beam(pt,pt2,w,ivory,w*.64)
            t.beam(pt+e*w*.44,pt2+e*w*.44,.227,gold)
            for i in range(1,5):
                c=blend(pt,pt2,i/5)
                t.tube(c-tang*w*.61,c+tang*w*.61,w*.164,steel,10)
        t.tube(base+e*22,top,.113,steel,7)
        t.tube(base+e*3,top+Z*32,.087,alloy,7)
        t.tube(u,1.4*e+Z*76,.079,steel,7)
        t.box(base+Z*.47,(5.9,4.74,.94),hull,(0,0,a))
        t.box(base+Z*1.45,(4.79,3.43,2.6),steel,(0,0,a))
        for k in SIDE:
            t.box(base+Z*1.58+tang*k*1.7,(3.94,.22,2.8),iron,(0,0,a))
            for r,lo,hi,matl in [(.95,1.82,2.0,alloy),(.8,2.0,2.18,signal),(.65,2.18,2.27,iron),(.36,2.27,2.34,rail)]:
                t.tube(base+Z*1.61+tang*k*lo,base+Z*1.61+tang*k*hi,r,matl,24)
            for i in range(8):
                pt=base+Z*1.61+tang*k*2.27+(cos(i*pi/4)*e+sin(i*pi/4)*Z)*.531
                t.tube(pt,pt+tang*k*.064,.058,brass,6)
            for i in range(6):
                t.box(base+Z*.48+e*(1.96-.71*i)+tang*2.385*k,(.47,.047,.26),primer,(0,0,a))
        for h0 in [.87,1.09,2.31]:
            t.box(base+Z*h0+e*2.41,(.041,3.29,.125),primer if h0>2 else iron,(0,0,a))
        t.box(e*21.82+Z*2.4,(1.5,8.94,3.16),black,(0,0,a))
        t.box(e*22.51+Z*3.86,(.18,8.11,.171),diode,(0,0,a))
    t.finish('Anchor  |  12 load-bearing legs and terminal rings',bv=.044)
def road():
    scene('01B  |  A last look',109,168,'FFF4D4',.51,.18)
    daylight()
    group('Leaving home')
    box('Dust', (0,5,-.076),(100,100,.14),silt)
    windmill(-7,12)
    c=bus((.21,.34,0),pi*.5)
    box('Open door recess',(0,-.778,1.302),(1.303,.04,1.976),iron,.019)
    box('Cabin roof',(0,-.783,2.171),(1.42,.156,.107),chalk,.031)
    box('Sliding door',(.99,-.81,1.238),(.996,.129,1.77),chalk,.057)
    box('Van glass',(.97,-.892,1.629),(.874,.05,.68),window,.023)
    g,h=cast('Noah',0,(.317,-.975,.018),.21,'ticket',True)
    turn(h,(109,(.02,.03,.12)),(134,(-.03,-.039,-.66)),(168,(-.11,-.035,-.63)))
    light('Edge',(-.421,-.672,2.4),(.317,-1,1.64),95,'FFCC7E',.64)
    camera(3,(-.167,-2.829,1.562),(.203,-1.061,1.493),43,(.145,-2.707,1.59),(.232,-1.06,1.492),ap=6.3,focus=1.607)
    scene('01C  |  The county highway',169,240,'FFE2BE',.68,.22)
    daylight(True)
    field(True)
    group('Plains  |  telegraph and dust')
    poles(11,(-5.28,-4,0),(.089,14,0))
    box('Road',(0,82,.004),(7.97,226,.023),dust)
    for s in SIDE:
        for x in [.67,2.42]:box('Wheel rut',(x*s,84,.018),(.412,228,.009),mat('Ruts','91613D',0,.94,1.7,.029),.002)
        p=Parts()
        for i in range(52):
            y=-5+i*3.56;h=U(1.02,1.38)
            p.box((s*6.3,y,h/2),(.126,.128,h),darkwood,(U(-.07,.08),U(-.18,.15),0))
        for z in [.45,.88]:p.tube((s*6.3,-6,z),(s*6.3,178,z),.014,iron,6)
        p.finish('Barbed wire')
    group('Van  |  road')
    vehicle=bus()
    move(vehicle,(169,(-.92,2.3,0)),(240,(-.68,32.3,0)));lin(vehicle)
    m,t,out=rawshader('Windblown road dust')
    fog=newnode(t,'ShaderNodeVolumeScatter')
    xyz=newnode(t,'ShaderNodeTexCoord').outputs['Generated']
    color=noise(t,xyz,4,4)
    n=newnode(t,'ShaderNodeVectorMath');n.operation='DISTANCE'
    feed(t,xyz,n.inputs[0]);n.inputs[1].default_value=(.5,.5,.5)
    fade=scalar(t,'SUBTRACT',.5,n.outputs['Value'],True)
    feed(t,scalar(t,'MULTIPLY',scalar(t,'MULTIPLY',color,fade),.92),fog.inputs[1])
    fog.inputs[0].default_value=rgba('FFD29E');fog.inputs[2].default_value=.23
    feed(t,fog.outputs[0],out.node.inputs['Volume'])
    for s in SIDE:
        ob=box('Wake',(.92*s,-6.72,.539),(2.96,10.64,1.94),m,p=vehicle)
        ob.display_type='WIRE'
    group('Needle')
    scenery=null('Spaceport  |  distant',(6.63,181,0))
    anchor()
    ground_terminal(False)
    for ob in list(C.objects):
        if ob!=scenery and ob.parent is None:ob.parent=scenery
    scenery.scale=(.74,)*3
    camera(4,(2.61,-12,1.16),(.699,9.01,2.46),53,(3.15,10,1.56),(.68,33,3.27))
    scene('02  |  Anchor',241,288,'FFEDD7',.68,.19)
    sky=backdrop('Amber cirrus',0,(0,0,0),1,1,2.83)
    sky.hide_render=True;sky.hide_viewport=True
    def panorama(u,v):
        az=(u-.5)*3.69;alt=v*1.613-.052
        return V((sin(az)*cos(alt)*323,-48+cos(az)*cos(alt)*323,323*sin(alt)))
    scrim=patch('Terminal  /  desert sky',113,56,panorama,sky.active_material,uv=lambda u,v:(.01+.98*u,(2.081+.901*v)/3))
    scrim.visible_shadow=False
    light('Sun',(-5,-2,6),O,6.8,'FFD3AA',.14,'SUN')
    box('Tarmac',(0,0,-.087),(180,170,.17),mat('Concrete','918479',.08,.82,1.08,.015))
    anchor()
    group('Interchange | west doors')
    ground_terminal(True)
    group('Arrival  |  bay 4')
    bus((-3.97,-35.7,0),-1.384)
    for i,j in enumerate([1,0,2]):
        g,h=cast(('Eli','Noah','June')[i],j,(-.35+.93*i,-35.25+.28*j,0),pi,'walk')
        turn(h,(241,(-.15,0,0)),(278,(-.65,0,.087)))
    camera(6,(-5.37,-51.45,.621),(-2.1,-21,6.86),18.7,(-3.4,-46.92,.874),(5.7,-16,26.57))
road()
