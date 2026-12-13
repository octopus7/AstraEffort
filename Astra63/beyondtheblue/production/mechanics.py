"""Mechanical design | Calder orbital service, vehicles and flight hardware.
All dimensions are local to each lens unit. The same rolling carriage appears at
ground level and during the flyby. Flight timing is fixed to the 60-second cut.
"""
def service_colors():
    global signal,ceramic,gasket,oxide,runlight,emerald,coolwindow,primer
    signal=mat('Calder   /   safety vermilion','764C38',.45,.39,18,.0007)
    oxide=mat('Aster   /   firebrick plating','743B2A',.58,.38,26,.0008)
    ceramic=mat('Orbiter   /   cream enamel','E3DAC3',.43,.31,24,.0009)
    gasket=mat('EPDM  /  weather seals','141B22',.1,.51,31,.001)
    primer=mat('Calder   /   zinc chromate','9C8260',.47,.41,16,.00072)
    coolwindow=mat('Aero glass  /  midnight','183445',.54,.15)
    runlight=emit('Rail LEDs  /  arctic','D1DDE5',3.3)
    emerald=emit('Departure  /  clear','A6BDAE',2.5)
service_colors()

def guide_car(g):
    # High-speed cabin. Continuous pressure vessel behind a detachable segmented
    # shell. Running faces are at x = +/- 1.337 in guide coordinates.
    rng=random.Random(53)
    casing=Parts();frame=Parts();trim=Parts()
    sections=[(-1.69,.366),(-1.52,.49),(-1.23,.808),(-.91,.965),(-.69,1.012),(.715,1.012),(.959,.965),(1.23,.808),(1.48,.512),(1.62,.36)]
    def radial(z):
        return interp(sections,z)
    def vec_at(a):
        return V((sin(a),-cos(a),0))
    def plate(t,z0,z1,a0,a1,h,m,n=4,thick=.015):
        vs=[]
        for d in [0,-thick]:
            for z in (z0,z1):
                for j in range(n+1):
                    e=vec_at(a0+(a1-a0)*j/n)
                    vs.append(e*(radial(z)+h+d)+z*Z)
        s=n+1
        fs=grid(s,2)
        fs.extend([(a,a+1,2*s+a+1,2*s+a) if a>=s else (a,2*s+a,2*s+a+1,a+1) for a in list(range(n))+list(range(s,s+n))])
        fs.extend([(0,s,3*s,2*s),(n,2*s+n,3*s+n,s+n)])
        t.add(vs,fs,m,[True]*n+[False]*(len(fs)-n))
    for (z0,r0),(z1,r1) in zip(sections,sections[1:]):
        frame.tube(z0*Z,z1*Z,r0-.011,plenum,88,r1-.011)
    for z0,z1,n in [(-1.62,-1.518,20),(-1.513,-1.231,16),(-1.219,-.918,20),(-.912,-.702,20),(-.694,-.433,16),(-.428,-.362,16),(-.357,.026,16),(.371,.711,16),(.729,.954,20),(.962,1.223,20),(1.231,1.462,16),(1.47,1.558,16)]:
        for j in range(n):
            delta=tau/n;a=(j-.5)*delta
            mod=panels[rng.choice([0,0,1,2,3,5,6])]
            if z0==-.428:mod=burnt if j%5 else dullgold
            plate(casing,z0,z1,a+.0025,a+delta-.0025,rng.uniform(.003,.01),mod,7)
            for side in SIDE:
                angle=a+.5*delta+side*(.5*delta-.034)
                e=vec_at(angle)
                for z in [z0+.022,z1-.022]:
                    pt=Z*z+e*(radial(z)+.009)
                    trim.tube(pt,pt+e*.006,.006,moly,7)
            if n==16 and j%3==0 and z0 in [-.694,.371]:
                e=vec_at(a+.5*delta)
                for i in range(4):plate(trim,z0+.046+.027*i,z0+.057+.027*i,a+.113,a+delta-.113,.015,moly,4,.004)
    # Observation ports recessed behind individual window frames and sunshades.
    for i in range(16):
        a=tau*i/16;w=pi/16;e=vec_at(a)
        plate(frame,.023,.373,a-w,a+w,.002,moly,5)
        plate(frame,.067,.324,a-w+.023,a+w-.023,.014,plenum,5)
        plate(trim,.086,.301,a-w+.044,a+w-.044,.019,glazing,6)
        for z in [.022,.344]:
            plate(trim,z,z+.021,a-w+.002,a+w-.002,.039,titanium,6,.027)
        if i%4==1:
            plate(trim,.132,.157,a-.091,a+.084,.024,pinline,3,.006)
        for side in SIDE:
            phi=a+side*(w-.034)
            trim.box(vec_at(phi)*1.045+.197*Z,(.017,.012,.252),titanium,(0,0,phi))
        if i%4==2:
            for z in [-.521,.548]:
                c=e*1.04+z*Z
                trim.box(c,(.267,.062,.19),moly,(0,0,a))
                trim.box(c+.033*e,(.228,.02,.151),panels[2],(0,0,a))
            for s in SIDE:
                for offset in [-.09,.09]:
                    p=vec_at(a+offset)*1.055
                    frame.tube(p+Z*s*.69,p+Z*s*.359,.013,titanium,9)
    # Flush service door, lock recess, datum numbers and gaskets.
    for a in [0,pi]:
        e=vec_at(a)
        plate(trim,-.651,.638,a-.156,a+.156,.044,plenum,7,.025)
        plate(trim,-.633,.621,a-.144,a+.144,.052,panels[1],7)
        plate(trim,-.428,-.361,a-.144,a+.144,.055,burnt,6,.005)
        plate(trim,.051,.34,a-.112,a+.112,.063,moly,5)
        plate(trim,.081,.307,a-.089,a+.089,.071,glazing,5)
        trim.box(e*1.074-Z*.287,(.131,.006,.016),moly,(0,0,a))
        bearing(trim,e*1.071-.517*Z,e,.062)
    label('Fleet index  /  aft door','C03',(0,-1.073,-.126),.116,moly,g,track=1.07,depth=.00036)
    label('Fleet index  /  fine print','CALDER  /  TRANSIT',(0,-1.076,-.213),.018,moly,g,track=1.01,depth=.0001)
    for z,radius,mt in [(-1.558,.476,titanium),(-1.23,.819,moly),(-.92,.977,burnt),(-.698,1.02,titanium),(.714,1.026,moly),(.724,1.021,edge),(.957,.97,titanium),(1.228,.817,moly),(1.477,.521,titanium)]:
        trim.ring(z*Z,radius,.009,mt,Z,80,5)
    for sign in SIDE:
        for z,r,mt in [(1.52,.49,plenum),(1.579,.43,burnt),(1.624,.358,titanium),(1.644,.312,moly),(1.655,.263,plenum)]:
            frame.tube(sign*Z*(z-.055),sign*Z*z,r,mt,48)
        trim.ring(sign*1.66*Z,.211,.016,titanium,Z,48,6)
        for i in range(16):
            a=tau*i/16;e=vec_at(a)
            trim.tube(.365*e+sign*Z*1.576,.365*e+sign*Z*1.6,.015,edge,7)
            if i%4==2:
                c=.767*e+1.263*Z*sign
                trim.box(c+e*.045,(.141,.112,.074),moly,(0,0,a))
                trim.box(c+e*.11,(.073,.029,.034),docklight,(0,0,a))
            if i%2:
                pts=[e*.24+Z*(1.649*sign),e*.25+Z*(1.784*sign),e*.131+Z*(1.85*sign)]
                trim.pipe(pts,.014,moly,9)
        # Traction shoes, rain covers, actuator rods and cable looms.
        side=sign
        for y in [-.164,.164]:
            frame.box((side*1.083,y,0),(.203,.123,1.81),moly)
            frame.box((side*1.178,y,0),(.051,.123,1.926),titanium)
            for s in SIDE:
                p=V((side*1.207,y*1.33,s*.846))
                k=1 if y>0 else -1
                frame.box(p,(.449,.192,.44),moly)
                frame.box(p+Y*.112*k,(.408,.09,.378),panels[2])
                for q in SIDE:
                    c=p+X*q*.123+Y*k*.163
                    bearing(trim,c,Y*k,.059)
                for j in range(5):trim.box(p+Y*k*.164+Z*(j-2)*.028,(.081,.023,.014),burnt)
                frame.beam(p+Z*s*.14,(side*.547,y*1.11,1.411*s),.094,titanium,.157)
                frame.beam(p+Z*s*.181,(side*.343,y*.796,1.566*s),.047,moly,.088)
        for j in range(4):
            y=-.277-.024*j
            trim.tube((side*(1.126+.042*j),y,-.726),(side*(1.126+.042*j),y,.716),.017,edge if j%2 else moly,12)
        for h in [-.516,-.109,.469]:
            trim.box((side*1.199,-.322,h),(.227,.162,.041),moly)
        for q in SIDE:
            for j in range(4):
                d=.029*j
                pts=[(side*.863,q*(.559+d),-.521),(side*.954,q*(.484+d),-.427),(side*1.082,q*(.371+d),-.408),(side*1.089,q*(.371+d),.478),(side*.88,q*(.519+d),.736)]
                trim.pipe(pts,.012,titanium if j%3 else burnt,9)
    for a in [.41,-.69,2.72,-2.45]:
        e=vec_at(a)
        for k in range(3):
            angle=a+k*.028;v=vec_at(angle)
            trim.pipe([Z*z+v*(radial(z)+r) for z,r in [(1.533,.056),(1.481,.061),(1.252,.038),(1.19,.056),(1.064,.049),(1.033,.016)]],.008,titanium if k!=1 else burnt,7)
        for z in [1.13,1.31,1.52]:
            trim.box((radial(z)+.049)*vec_at(a+.028)+Z*z,(.08,.031,.029),moly,(.88,0,a+.028))
    for k in range(32):
        a=tau*k/32
        z=.802
        e=vec_at(a)
        if k%8 in [1,2,3]:
            plate(trim,.753,.826,a-.067,a+.067,.015,burnt,4,.006)
            for j in range(5):plate(trim,.759,.817,a-.061+j*.025,a-.055+j*.025,.019,titanium,1,.004)
        if k%8==5:
            plate(trim,.478,.623,a-.069,a+.069,.018,moly,4)
            plate(trim,.483,.614,a-.061,a+.061,.024,panels[2],4)
        for sign in SIDE:
            p=e*.323+Z*sign*1.633
            trim.box(p,(.03,.053,.072),burnt,(0,0,a))
    casing.finish('C03  /  individually bolted protection blankets',g,.0015)
    frame.finish('C03  /  pressure hull and traction assemblies',g,.004)
    trim.finish('C03  /  braided lines, fasteners and laminated windows',g)
def high_sky():
    # A hemispherical ground projection below a separate atmospheric dome avoids
    # exposing a flat backdrop edge when the lens travels through the horizon.
    for low in [True,False]:
        m,t,out=rawshader('Cloud deck' if low else 'Zenith  /  air column')
        m.diffuse_color=rgba('B9BEBC' if low else '406C99')
        geo=newnode(t,'ShaderNodeNewGeometry').outputs['Position']
        sep=newnode(t,'ShaderNodeSeparateXYZ');feed(t,geo,sep.inputs[0])
        z=scalar(t,'MULTIPLY',sep.outputs[2],(-1 if low else 1)/175)
        air='F4E6CB'
        if low:
            ground=tex(t,'horizons',limit=True)
            mix=newnode(t,'ShaderNodeMixRGB');mix.inputs[1].default_value=rgba(air)
            feed(t,scalar(t,'MULTIPLY',z,2.3,True),mix.inputs[0]);feed(t,ground,mix.inputs[2])
            col=mix.outputs[0]
        else:
            col=ramp(t,z,[(0,air),(.041,'BECFDD'),(.16,'6497C3'),(.39,'255188'),(.8,'081931'),(1,'040919')])
        em=newnode(t,'ShaderNodeEmission');feed(t,col,em.inputs[0]);em.inputs[1].default_value=1.56
        feed(t,em.outputs[0],out);m.cycles.emission_sampling='NONE'
        def vect(u,v):
            a=tau*u;lat=(v-1 if low else v)*pi*.5
            return V((cos(lat)*cos(a),cos(lat)*sin(a),sin(lat)))
        def coords(u,v):
            q=vect(u,v)
            return (.5+q.x*.415,(.5+q.y*.474)/3)
        ob=patch('Sky  /  horizon panorama',112,42,lambda u,v:175*vect(u,v),m,uv=coords)
        ob.visible_shadow=False
        ob.visible_diffuse=False

def flyby():
    scene('04A  |  Through the cloud deck',481,576,'9FBDDE',.46,.22)
    S.render.motion_blur_shutter=.26
    high_sky()
    pod=cable_pod((0,0,0))
    t=Parts()
    for side in SIDE:
        x=side*1.337
        t.box((x,0,0),(.105,.093,263),iron)
        for q in SIDE:t.box((x+q*.052,0,0),(.034,.159,263),rail)
        t.box((x,-.052,0),(.032,.013,259),burnt)
        for j in range(-32,33):
            if j%3==1:
                t.box((x,.0,j*3.91),(.136,.134,.153),moly)
                t.box((x,-.079,j*3.91),(.058,.013,.049),diode)
    t.finish('Climbing ribbons   /   anodized running faces')
    light('Upper sun',(-6,1.3,4.9),O,7.27,'FFEFDA',.026,'SUN')
    light('Limb',(.14,2,1),O,1.29,'D2E1FF',.064,'SUN')
    light('Ground scatter',(-2.4,-4,-9),O,1.18,'F0E2D2',.71,'SUN')
    a,z=edit[11]['frames']
    move(pod,(a,(0,0,-24)),(z,(0,0,25)));lin(pod)
    def loc_aim(f):
        u=(f-a)/(z-a);heading=.65-.87*u
        h=13*max(0,(u-.42)/.58)**1.68
        d=5.66+6.91*(u-.53)**2
        pos=V((sin(heading)*d,-cos(heading)*d,h))
        aim=V((-.32*cos(3.39*u),0,-24+49*u-.367*gauss(u-.555,.124)))
        return pos,aim
    cam=camera(11,*loc_aim(a),22.8,*loc_aim(z))
    prior=None
    for f in list(range(a,z,3))+[z]:
        p,q=loc_aim(f)
        rot=(q-p).to_track_quat('-Z','Y').to_euler()
        rot.rotate_axis('Z',-.075+.109*(f-a)/(z-a))
        if prior:rot.make_compatible(prior)
        cam.location=p;cam.rotation_euler=rot
        prior=rot.copy()
        for prop in ['location','rotation_euler']:cam.keyframe_insert(data_path=prop,frame=f)


def ground_terminal(near):
    civil=Parts();structure=Parts()
    # Glazed headhouse and the line of the original county highway at -9 m.
    civil.box((-2,-21,2.77),(29,5.61,5.57),iron)
    for i in range(25):
        x=-15.4+1.12*i
        civil.box((x,-23.9,2.65),(1.073,.19,4.71),coolwindow)
        civil.box((x-.551,-24.017,2.68),(.065,.12,4.86),rail)
        for z in [1.2,3.64,4.91]:civil.box((x,-24.013,z),(1.13,.069,.09),alloy)
        civil.box((x,-24.05,4.54),(.74,.063,.076),amber if i%6 else ice)
    for x in [-9,0,9]:
        civil.box((x,-24.21,1.86),(5.72,.74,3.72),steel)
        civil.box((x,-24.68,1.75),(4.81,.18,3.53),gasket)
        civil.box((x,-24.8,3.55),(4.93,.09,.072),ice)
        for q in SIDE:
            civil.box((x+q*2.19,-24.8,1.78),(.071,.1,3.33),amber)
            civil.box((x+q*1.01,-24.77,1.71),(1.961,.063,3.27),coolwindow)
            civil.box((x+q*1.01,-24.83,1.15),(1.912,.072,.19),primer)
    # Drop-off roof, deep trussed soffit, fascia and overhead ticketing numbers.
    civil.box((-7.02,-27.55,5.34),(22.81,9.51,.44),ivory)
    civil.box((-7.02,-27.55,5.63),(23.21,9.71,.21),steel)
    civil.box((-7.02,-32.45,5.192),(23.24,.38,1.69),iron)
    civil.box((-7.02,-32.68,4.49),(23.21,.073,.091),amber)
    civil.box((-7.02,-32.68,5.981),(23.24,.071,.061),rail)
    civil.box((2.39,-32.68,5.28),(3.96,.14,1.244),signal)
    for x in [-17.9,-13.1,-5.2,3.7]:
        civil.box((x,-30,2.42),(.39,.61,4.83),steel)
        civil.box((x,-30.09,.51),(.61,.77,1.02),iron)
        for k in SIDE:structure.beam((x,-30,3.24),(x+1.59*k,-30,5.06),.188,alloy)
        for z in [.67,.83,1.13,1.35]:civil.box((x,-30,z),(.65 if z<1 else .428,.851 if z<1 else .653,.084),primer)
    for k in range(21):
        x=-18.14+1.1*k
        structure.box((x,-27.31,5.021),(.14,8.9,.32),iron)
        structure.box((x,-30.3,4.803),(.059,3.1,.059),ice)
        structure.beam((x,-31.86,4.27),(x+.543,-31.86,5.066),.084,steel)
        structure.beam((x+.543,-31.86,5.066),(x+1.094,-31.86,4.27),.084,steel)
    label('Calder | terminal fascia','CALDER    /    ORBITAL LIFT',(-8.84,-32.672,5.287),1.14,whitepaint,track=1.23)
    label('Calder | bay','C 03',(2.36,-32.785,5.29),1.122,ice,track=1.05)
    label('Departures','D E P A R T U R E S',(0,-24.27,4.18),.52,whitepaint)
    for x in [-13.55,-4.95,3.91]:
        civil.box((x,-46.3,.029),(.166,30,.019),primer)
        for i in range(7):
            y=-34.11-i*4.3
            civil.box((x+.213,y,.035),(.081,2.61,.015),ivory)
            civil.box((x-.12,y,.04),(.098,.35,.045),diode)
        for i in range(3):
            y=-28.59-2*i
            civil.tube((x,y,0),(x,y,.94),.115,primer,10)
            for z in [.58,.73]:civil.tube((x,y,z),(x,y,z+.079),.122,black,10)
    for i in range(9):civil.box((-.015,-25.81-i*.791,.036),(3.9,.391,.02),ivory)
    for x in [-9,8.32]:
        for y in [-46.67,-40.2,-34.71]:
            civil.box((x,y,.051),(.13,1.78,.018),ivory)
            for k in SIDE:civil.beam((x,y+.79,.051),(x+k*.59,y-.052,.051),.109,ivory,.022)
    for side in SIDE:
        for j in range(5):
            xx=(21.86+j*7.46)*side
            ht=[5.74,6.59,4.6,3.1,1.8][j]
            civil.box((xx,-11,ht/2),(7.19,14,ht),hull)
            civil.box((xx,-18.13,ht*.67),(7.22,.39,.96),iron)
            civil.box((xx,-18.39,ht*.73),(6.95,.092,.094),amber)
            for k in range(3):
                civil.box((xx+(k-1)*1.31,-17.9,ht+.413),(.94,1.54,.784),steel)
                for z in [.19,.39,.59]:civil.box((xx+(k-1)*1.31,-18.69,ht+z),(.813,.07,.071),black)
            if j in [0,3]:
                civil.tube((xx,-15,ht),(xx,-15,ht+8),.059,iron,8)
                civil.ell((xx,-15,ht+8),(.125,)*3,redled,8)
    civil.finish('C03   /   county road, terminals, curb and shelter',bv=.019)
    # Mechanically distinct transfer floors around the tapered shaft.
    for level,(z,r) in enumerate([(7.4,17.9),(14.49,11.58),(23.38,7.51),(34.19,5.69),(45.3,4.18)]):
        for h,radial,depth,m in [(0,r,.134,steel),(-.81,r-.43,.128,iron),(.16,r,.059,amber),(.86,r,.033,alloy)]:
            structure.ring(Z*(z+h),radial,depth,m,Z,64,6)
        for j in range(48):
            a=j*tau/48;e=V((cos(a),sin(a),0));d=V((-sin(a),cos(a),0))
            p=e*r+Z*z;b=p+e*(-.96)
            structure.box(b,(1.92,2*pi*(r-.36)/48,.22),iron if j%3 else alloy,(0,0,a))
            structure.beam(p-Z*.82-e*.39,p+d*(r*.12),.075,primer if j%4 else rail)
            structure.tube(p,p+Z*.88,.035,alloy,5)
            if j%4==1:
                structure.beam(b,b-e*(r*.39)-2.27*Z,.29,steel)
                structure.box(p+.291*Z,(.41,.91,.38),signal,(0,0,a))
                structure.box(p+.26*e+.291*Z,(.11,.56,.141),diode,(0,0,a))
    # Outboard guideway. Independent crossheads tie it back to the main shaft.
    center=V((6.74,-20.14,0))
    for side in SIDE:
        railBase=center+side*X*2.13
        back=railBase+Y*2.91
        structure.box(back+Z*39.9,(.46,.62,79.8),steel)
        structure.box(railBase+Z*39.9,(.162,.211,79.8),alloy)
        structure.box(railBase+Z*39.9-Y*.13,(.089,.063,79.8),gold)
        for j in range(20):
            p=back+Z*(3.96*j)
            structure.beam(p,railBase+3.96*j*Z,.166,iron)
            structure.beam(p,railBase+3.96*(j+1)*Z,.13,rail)
            structure.box(p,(.75,.9,.7),signal if j%3==1 else steel)
            if j in [2,5,8,11,14,17]:
                structure.beam(p,p+17*Y-5*X,.62,steel,.75)
                structure.beam(p,p+17*Y-5*X-3.81*Z,.317,alloy)
                for k in range(7):
                    q=p+Y*(2.3*k)-X*(.67*k)
                    structure.beam(q,q+2.3*Y-.67*X-.53*(k+1)*Z,.12,primer)
        for y in [-.04,.39]:
            structure.tube(back+Y*y+.34*X*side,back+79*Z+Y*y+.34*X*side,.113,primer if y<0 else alloy,8)
    for i in range(19):
        p=center+Y*2.91+Z*(2.84+3.96*i)
        structure.box(p,(4.64,.47,.36),steel)
        structure.box(p-Y*.26,(3.9,.04,.088),diode)
        structure.beam(p-2.07*X,p+2.07*X+Z*3.96,.167,rail)
    structure.finish('Calder   /   five maintenance galleries and vertical transfer track',bv=.014 if near else 0)
    pod=cable_pod(center+Z*9,1.594)
    if near:
        move(pod,(241,center+Z*9.1),(252,center+Z*11.12),(267,center+Z*16.26),(288,center+Z*33.44))
        light('Concourse wash',(-1,-30,4.36),(0,-35,0),445,'FDD3A1',6)
        light('Guide highlight',(9,-31,18),(6,-20,12),4223,'B6E3FF',6)
    else:move(pod,(169,center+Z*16),(240,center+Z*48))

def restraint_detail(i,x,pivot):
    stop=358+i*5
    idx=f'{i+1:02d}'
    led=emit('Car status | '+idx,'EEAC68',1.68)
    lamp=next(n for n in led.node_tree.nodes if n.type=='EMISSION')
    for ob,prop in [(lamp.inputs['Color'],'default_value'),(led,'diffuse_color')]:
        keys(ob,prop,(stop-1,rgba('FFC279')),(stop,rgba('7ECDAF')))
    housing=Parts();arm=Parts()
    for side in SIDE:
        # Fixed bearing, concentric races, gearbox and exposed axle.
        c=V((x+.266*side,.164,1.311))
        housing.box(c+V((.009*side,-.028,-.052)),(.117,.238,.313),iron)
        for dz,diam,mt in [(0,.117,steel),(.019,.099,alloy),(.031,.081,gasket),(.036,.054,primer)]:
            housing.tube(c+X*side*(.053+dz),c+X*side*(.071+dz),diam,mt,32)
        a=c+V((.015*side,-.171,-.024))
        housing.box(a,(.091,.078,.176),steel)
        housing.box(a-.052*Y,(.087,.046,.157),gasket)
        for k in range(6):
            housing.box(a-.078*Y+Z*(.062-k*.023),(.038,.006,.005),led if k==0 else armcast)
        mount=V((side*.19,-.017,-.006))
        arm.tube(mount-.083*X,mount+.083*X,.109,iron,32)
        for offset in [-.067,.067]:
            arm.ring(mount+X*offset,.107,.009,alloy,X,32,5)
        for k in range(12):
            a=k*tau/12
            arm.box(mount+.109*V((0,-cos(a),sin(a))),(.093,.008,.019),brass if k%3==0 else steel,(-a,0,0))
        # Strapped cable guards and guide plates along the shoulder.
        for z,y,ang in [(-.098,-.333,-.49),(-.228,-.41,-.43),(-.384,-.481,-.41)]:
            center=V((side*.19,y-.032,z+.019))
            axis=V((0,-.41,-.913))
            arm.tube(center-axis*.015,center+axis*.015,.071,iron,24)
            arm.tube(center-axis*.007,center+axis*.007,.072,armcast,24)
        q=V((.191*side,-.557,-.299))
        arm.box(q,(.069,.023,.121),armcast,(-.385,0,0))
        arm.box(q+V((0,-.017,.006)),(.049,.022,.067),gasket,(-.385,0,0))
        arm.box(q+V((0,-.024,.032)),(.029,.011,.006),led,(-.385,0,0))
        for u in range(4):
            arm.box(q+V((-.013+u*.0085,-.035,.0)),(.003,.01,.017),armcast,(-.385,0,0))
        for z in [-.05,.05]:
            pt=q+V((0,-.017+z*.39,z+.011))
            arm.tube(pt,pt-Y*.011,.008,alloy,8)
        for k in range(8):
            cc=V((.19*side,-.63,-.47-k*.017))
            arm.tube(cc-Z*.0025,cc+Z*.0025,.023,rail if k in [0,7] else gasket,16)
        arm.box((.141*side,-.58,-.631),(.06,.042,.096),iron)
        arm.box((.141*side,-.608,-.631),(.048,.013,.06),alloy)
        arm.tube((.054*side,-.598,-.63),(.156*side,-.598,-.63),.02,steel,18)
        bolt=Parts()
        bolt.tube(O,.047*X*side,.013,alloy,16)
        bolt.tube(.039*X*side,.051*X*side,.016,burnt,16)
        bolt.box(.034*X*side-Y*.014,(.022,.006,.022),dullgold)
        pin=bolt.finish('Seat '+idx+' | latch pin',pivot,.001)
        end=V((side*.041,-.621,-.63))
        move(pin,(stop-5,end+X*side*.04),(stop-1,end+X*side*.04),(stop,end),(stop+3,end+X*.002*side))
    arm.box((0,-.606,-.627),(.117,.037,.087),iron)
    arm.box((0,-.626,-.627),(.103,.012,.068),alloy)
    arm.box((0,-.635,-.627),(.086,.012,.056),gasket)
    arm.box((0,-.642,-.612),(.045,.006,.006),led)
    for s in SIDE:
        arm.tube((.046*s,-.631,-.629),(.046*s,-.641,-.629),.004,steel,8)
    label('Car ID','C  /  '+idx,(0,-.644,-.635),.021,ivory,pivot,depth=.0003)
    arm.finish('Restraint '+idx+' | moving shoulder links and buckle',pivot,.0016)
    housing.finish('Restraint '+idx+' | fixed servo and bearings',bv=.002)


# Boarding decks and moving bridges are referenced to the same hull stations.
BERTHS=[(-10.38,-1.764),(-2.32,-1.986),(6.294,-1.815)]
def berth_arms(quay,release):
    for i,(x,height) in enumerate(BERTHS):
        railcar=null('Pier   /   sliding carriage '+str(i+1),(x,-3.227,0),quay)
        release_at=1215+i*5
        color=emit('Jetway  /  connection '+str(i+1),'A7C9BE',2.63)
        if release:
            lamp=next(n for n in color.node_tree.nodes if n.type=='EMISSION')
            for target,prop in [(lamp.inputs['Color'],'default_value'),(color,'diffuse_color')]:
                keys(target,prop,(release_at-1,rgba('A7C9BE')),(release_at+1,rgba('FFBE7F')))
            move(railcar,(release_at+5,(x,-3.227,0)),(release_at+13,(x,-4.721,0)))
        base=V((-3.79,0,-5.633))
        t=Parts()
        t.box(base,(.998,.821,.37),moly)
        t.box(base+.144*Z,(.861,.683,.18),titanium)
        for k in SIDE:
            t.box(base+X*k*.378+Z*.16,(.051,.66,.03),pinline)
            t.box(base+X*k*.247-Z*.146,(.148,.781,.14),plenum)
        t.finish('Boarding carriage  /  lateral dolly',railcar,.019)
        segments=[]
        length=2.86
        for link_index in range(2):
            arm=null('Articulated passage   /   '+str(link_index),O,railcar)
            t=Parts()
            t.box((0,0,length/2),(.247,.245,length),glazing)
            for ss in SIDE:
                t.box((.142*ss,0,length/2),(.052,.339,length),panels[4])
                t.box((.168*ss,0,length/2),(.046,.36,length),moly)
                t.box((.122*ss,-.162,length/2),(.013,.023,length-.04),pinline)
                for k in range(2):
                    xh=ss*(.205+.028*k)
                    t.tube((xh,-.067,.252),(xh,-.067,length-.252),.012,titanium if k else burnt,7)
                for j in range(6):
                    t.box((.201*ss,-.064,.371+j*.397),(.079,.086,.021),titanium)
            for j in range(21):
                z=.088+j*.134
                t.box((0,-.124,z),(.123,.019,.099),observation[1] if j%5 else observation[0])
                t.box((0,-.14,z+.055),(.253,.035,.023),iron)
                for ss in SIDE:t.box((.05*ss,-.142,z),(.008,.011,.112),moly)
                if j%3==0:t.beam((-.137,-.157,z-.044),(.135,-.157,z+.096),.013,titanium)
            for z in [0,length]:
                c=Z*z
                t.tube(c+.189*Y,c-.164*Y,.223,moly,24)
                bearing(t,c-.16*Y,-Y,.213)
                t.ring(c-.186*Y,.135,.009,burnt,Y,22,5)
            for k,(c,ang) in enumerate([(titanium,.08),(burnt,.134),(moly,.086)]):
                path=[V((-.174-ang*sin(u*pi)-.037*k,-.047-.063*k,.12+(length-.24)*u)) for u in [j/24 for j in range(25)]]
                t.pipe(path,.009 if k!=2 else .014,c,6)
            for k in range(5):
                p=V((.206,-.113,.358+.511*k))
                t.box(p,(.156,.152,.207),moly)
                t.box(p-Y*.083,(.141,.062,.158),titanium)
                for n in [-1,0,1]:t.box(p-Y*.113+Z*n*.041,(.074,.014,.023),plenum)
            t.finish('Passage  /  roof pipes, inspection lamps and hinge pin',arm,.002)
            segments.append(arm)
        head=null('Berth   /   sliding pressure lock',(0,0,height),railcar)
        t=Parts()
        t.tube((0,-.17,0),(0,.379,0),.293,plenum,36)
        for k in range(8):t.ring((0,k*.044,0),.299,.016,titanium if k%2 else moly,Y,32,5)
        t.box((0,-.184,0),(.771,.206,.512),titanium)
        t.box((0,-.289,0),(.623,.032,.307),moly)
        for ss in SIDE:
            t.box((ss*.332,-.307,.12),(.051,.039,.033),color)
            t.box((ss*.332,-.31,-.13),(.054,.023,.039),pinline)
            for k in range(6):t.box((ss*.233,-.303,-.084+k*.032),(.096,.019,.013),plenum)
        t.finish('Dock head   /   bellows and lift fascia',head,.008)
        label('Pier number','0'+str(i+1),(0,-.309,0),.162,panels[3],head,track=1.16,depth=.001)
        for ss in SIDE:
            claw=null('Docking jaw | '+str(i+1),(.314*ss,.017,-.135),head)
            a=Parts()
            a.box((ss*.062,.061,.161),(.082,.146,.44),burnt)
            a.box((ss*.064,.176,.343),(.09,.581,.091),panels[2])
            a.box((ss*.063,.435,.266),(.105,.068,.191),moly)
            a.box((ss*.064,-.118,.339),(.093,.021,.047),color)
            bearing(a,V((ss*.067,-.093,.153)),-Y,.087)
            a.finish('Capture latch  /  bearing and claw',claw,.009)
            if release:turn(claw,(release_at,O),(release_at+6,(0,ss*1.25,0)))
        side=-1
        # Constant arm lengths. The elbow is the intersection of two equal circles.
        for j in (range(19) if release else [0]):
            k=j/18;f=release_at+12+j
            tip=V((0,0,height-(height+4.113)*(.5-.5*cos(k*pi))))
            v=tip-base
            elbow=(base+tip)/2+side*V((v.z,0,-v.x)).normalized()*sqrt(length**2-v.length_squared/4)
            head.location=tip
            if release:head.keyframe_insert(data_path='location',frame=f)
            for a,b,o in [(base,elbow,segments[0]),(elbow,tip,segments[1])]:
                d=b-a
                assert abs(d.length-length)<1e-4
                o.location=a;o.rotation_euler=(0,atan2(d.x,d.z),0)
                if release:
                    for prop in ['location','rotation_euler']:o.keyframe_insert(data_path=prop,frame=f)
    if release:
        # The shot tracks the rising ship as the stationary pier drops out of frame.
        move(quay,(1213,O),(1245,O),(1268,(-3,0,-8.86)),(1296,(-12,0,-25)))
        for part in quay.children_recursive:keys(part,'hide_render',(1213,False),(1297,True))

def departure_camera():
    ca=camera(22,(-9.37,-29.93,1.32),(-3.036,-3.25,-2.16),39,(-17,-65,3.42),O)
    for frame,pos,target,lens in [(1213,(-9.37,-29.93,1.32),(-3.036,-3.25,-2.16),39),(1232,(-8.51,-30.27,1.19),(-2.846,-3.34,-2.14),39),(1261,(-11.29,-44,1.62),(-.994,-1.21,-1.844),38),(1296,(-17,-65,3.42),O,37)]:
        ca.location=pos;ca.rotation_euler=(V(target)-V(pos)).to_track_quat('-Z','Y').to_euler()
        ca.data.lens=lens
        ca.data.keyframe_insert(data_path='lens',frame=frame)
        for attr in ['location','rotation_euler']:ca.keyframe_insert(data_path=attr,frame=frame)
