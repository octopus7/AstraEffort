"""Aster | passenger liner in orbit. Hull, terminal and departure"""
# Build the entire rigid hull once, then instance its meshes in each set.
# Only the engine emission is local to the take.
shipyard=[]
def ark():
    root=null('ASTER    /    long range liner')
    if shipyard:
        for source in shipyard:
            ob=link(source.name,source.data,source.location,root,source.rotation_euler)
    else:
        plate_liner(root)
        shipyard.extend([o for o in C.objects if o.parent==root])
    glow=emit('Ion drive   /   throat','C6DFEB',.12)
    t=Parts()
    for y,z in nozzles:
        for r in [.34,.38,.427]:
            t.ring((-15.867,y,z),r,.017,glow,X,40,5)
    t.finish('Aster  /  idle glow',root)
    return root,glow

nozzles=[(a*.863,b*1.622) for a in SIDE for b in (-1,0,1)]
def plate_liner(root):
    rng=random.Random(84119)
    ur=rng.uniform;pick=rng.choice
    shell=Parts();deck=Parts();panel=Parts();fittings=Parts()
    ribs=[(-14.141,1.863),(-13.38,2.026),(-12.78,2.448),(-11.87,2.749),(-10.25,2.946),(-8.01,3.069),(-5.18,3.16),(4.15,3.16),(7.11,3.125),(9.81,3.059),(11.51,2.952),(12.94,2.786),(13.89,2.547),(14.78,2.205),(15.34,1.784),(15.72,1.331),(15.94,.78),(16,.31),(16.02,0)]
    def skin(x,a,d=0):
        r=interp(ribs,x)+d
        return V((x,-r*cos(a),.88*r*sin(a)))
    def strip(t,x1,x2,a1,a2,d,material,n=6):
        vs=[skin(x,a1+(a2-a1)*k/n,d) for k in range(n+1) for x in (x1,x2)]
        t.add(vs,grid(2,n+1),material,True)
    def shoe(t,x,a,d,size,m):
        t.box(skin(x,a,d),size,m,(-a,0,0))
    gaps=[-8.319,3.914]
    for (a,_),(b,_) in zip(ribs,ribs[1:]):
        strip(shell,a,b,0,tau,0,moly,120)
        # The ribbon tapers towards the prow, with the deck glazing set back.
        for angle in [0,pi]:
            strip(deck,a,b,angle-.182,angle+.182,.017,plenum,18)
        for angle in [0,pi]:
            for beta in [-.179,-.077,.021,.128,.179]:
                strip(deck,a,b,angle+beta-.0032,angle+beta+.0032,.057,titanium if abs(beta)>.16 else moly,2)
    for half in [0,pi]:
        # Low-contrast, staggered thermal plating. No coloured rings on the hull.
        bounds=[.181,.248,.384,.482,.647,.816,.917,1.094,1.283,1.456,1.677,1.902,2.085,2.281,2.409,2.661,2.788,2.892,pi-.181]
        for i,(a,b) in enumerate(zip(bounds,bounds[1:])):
            aa,bb=a+half,b+half
            for (x0,_),(x1,_) in zip(ribs,ribs[1:]):
                count=max(1,round((x1-x0)/ur(.64,1.28)))
                for j in range(count):
                    x=x0+(x1-x0)*j/count
                    x2=x+(x1-x0)/count;delta=x2-x
                    mt=pick(panels+[panels[1],panels[5],panels[0],panels[6]])
                    if i in [0,8,13,17] and rng.random()<.28:mt=panels[4]
                    h=ur(.036,.051)
                    strip(shell,x+.0045,x2-.0045,aa+.0015,bb-.0015,h,mt,5)
                    if x>14.43 or x<-12.4:continue
                    if rng.random()<.28:
                        v=(aa+bb)*.5
                        strip(panel,x+.048,x+.391*delta,v-.012,v+.012,h+.009,panels[4] if i%4 else titanium,2)
                        if rng.random()<.45:
                            strip(panel,x+.067,x+.298*delta,v-.008,v+.008,h+.012,moly,2)
                    if rng.random()<.36:
                        # Small embossed witness plates and fasteners.
                        for k in range(3):
                            shoe(fittings,x+.052+.039*k,aa+.023,h+.009,(.015,.011,.017),burnt)
                    if rng.random()<.15:
                        shoe(fittings,x+delta*.5,(aa+bb)*.5,h+.025,(delta*.431,.049,.093),titanium)
                        for k in range(5):
                            shoe(fittings,x+delta*(.35+.065*k),(aa+bb)*.5,h+.051,(.022,.012,.072),moly)
    shell.finish('Aster  /  overlapping ceramic panels',root)
    for side in SIDE:
        # About thirty metres per scene unit. Windows are grouped into cabins.
        for j in range(9):
            alpha=.15-j*.0375;ang=alpha if side==1 else pi-alpha
            pitch=.103 if j not in [1,6] else .081
            for k in range(351):
                x=-12.28+k*pitch
                if x>15.29:break
                if x<(-12.19+.41*abs(j-4)) or x>15.22-.63*abs(j-4):continue
                if any(abs(x-g)<.382 for g in gaps):continue
                if (k%21 in [0,1]) or (j%4==1 and k%13<5):continue
                if rng.random()<.275 or (k%29 in [21,22,23,24] and j%3):continue
                ht=ur(.016,.037)
                shoe(deck,x,ang,.029,(pitch*ur(.38,.72),.018,ht),flight_lamp(rng))
            for i in range(24):
                x=ur(-12,12.72)
                shoe(deck,x,ang+.016,.043,(ur(.089,.491),.018,.022),titanium if i%3 else burnt)
        for j in range(70):
            x=-12.331+j*.391
            a=0 if side>0 else pi
            shoe(deck,x,a,.037,(.017,.055,.33),moly)
        # Service bands taper into the observation ribbon at either end.
        for b in [.192,-.192,.389,-.389]:
            a=b if side>0 else pi-b
            for i in range(117):
                x=-11.82+i*.214
                if rng.random()>.29 and i%9 not in [0,1]:
                    shoe(panel,x,a,.062,(.169,.024,.079),moly if abs(b)<.3 else titanium)
                    if rng.random()>.29:
                        shoe(panel,x,a,.079,(.076,.014,.022),flight_lamp(rng))
    for gx in gaps:
        for dx,w,h,mt in [(0,.702,.063,plenum),(0,.558,.089,burnt),(-.191,.096,.117,titanium),(.191,.096,.117,titanium),(0,.201,.11,moly),(-.302,.037,.123,edge),(.302,.037,.123,edge),(.142,.019,.133,dullgold)]:
            strip(panel,gx+dx-w/2,gx+dx+w/2,0,tau,h,mt,136)
        for k in range(142):
            a=k*tau/142
            shoe(panel,gx,a,.119,(.166,.051,.097),titanium if k%4 else moly)
            if k%7==0:
                shoe(panel,gx,a,.137,(.419,.071,.109),burnt)
                for side in SIDE:shoe(panel,gx+.154*side,a,.179,(.055,.018,.054),edge)
    deck.finish('Aster  /  recessed passenger promenades',root)
    panel.finish('Aster  /  collars and access recesses',root)
    # Low relief rescue cradles and conduit runs. Keep broad areas of hull quiet.
    for sg in SIDE:
        for l,r in [(-11.89,-9.18),(-7.61,-2.72),(-1.33,3.19),(4.65,9.973)]:
            for j in range(int((r-l)/.342)):
                x=l+.342*j
                angle=.711 if sg>0 else pi-.711
                shoe(fittings,x,angle,.087,(.325,.215,.217),moly)
                shoe(fittings,x,angle,.162,(.286,.172,.179),panels[j%3])
                shoe(fittings,x,angle-.02*sg,.258,(.151,.025,.027),moly)
        for sign in SIDE:
            for p in range(4):
                a=.98*sign+.014*p
                if sg<0:a=pi-a
                pts=[skin(x,a,.076) for x in [-11.9,-10.8,-10.25,-9.56,-8.81]]
                fittings.pipe(pts,.017,edge if p==2 else moly,6)
    # Recesses on the ventral side make the hull read as a load-bearing volume.
    for x in [-10.8,-9.52,-6.42,-4.88,-2.76,.412,2.366,5.134,7.078,9.21,10.7]:
        r=interp(ribs,x)
        for a in [-.89,-1.24,-1.51,-1.775,-2.03]:
            if rng.random()<.27:continue
            wide=ur(.4,1.18)
            shoe(fittings,x,a,.052,(wide,.19,.454),titanium)
            shoe(fittings,x,a,.119,(wide-.06,.101,.269),moly)
            for i in range(7):
                shoe(fittings,x-wide*.36+i*wide*.12,a,.171,(.035,.072,.209),pick([burnt,titanium,moly]))
            if rng.random()<.23:shoe(fittings,x,a+.047,.196,(.189,.046,.025),docklight)
    fittings.finish('Aster  /  inspection plates and lifeboat coves',root)
    # Rounded shoulders and set-back terraces cap the pressure shell.
    t=Parts()
    def terrace(x,z,w,d,h,mt):
        def outline(u,v,a):
            return [(-u+a,-v),(u-a,-v),(u,-v+a),(u,v-a),(u-a,v),(-u+a,v),(-u,v-a),(-u,-v+a)]
        vs=[]
        for ratio,up in [(1,0),(.964,h*.86),(.953,h)]:
            for dx,dy in outline(w*.5*ratio,d*.5*ratio,min(.26,d*.21)*ratio):
                vs.append((x+dx,dy,z+up))
        t.add(vs,grid(8,3,True)+[tuple(range(16,24)),tuple(range(7,-1,-1))],mt)
    for x,z,span,width,h in [(-9.74,2.39,3.42,2.01,.181),(-6.21,2.535,3.67,2.13,.272),(-1.855,2.709,4.56,2.32,.209),(-1.436,2.969,3.42,1.602,.207),(5.91,2.67,4.66,2.26,.238),(6.57,2.963,2.814,1.736,.226),(10.004,2.409,3.87,2.34,.245),(10.35,2.694,2.615,1.91,.225),(10.012,2.965,1.72,1.43,.233)]:
        terrace(x,z-.094,span+.18,width+.22,.13,titanium)
        terrace(x,z,span,width,h,moly)
        terrace(x,z+h,span+.025,width+.057,.067,panels[2])
        for side in SIDE:
            for k in range(int((span-.8)/.107)):
                t.box((x-span/2+.412+.107*k,side*(width*.497),z+h*.63),(.076,.026,.055),flight_lamp(rng))
        for j in range(int(span*2.1)):
            dx=ur(-span*.39,span*.39);dy=ur(-width*.28,width*.28)
            t.box((x+dx,dy,z+h+.082),(ur(.09,.272),ur(.1,.31),ur(.039,.142)),pick([moly,titanium,*panels]))
    for x,z,r in [(-10.72,2.66,.18),(-5.2,2.87,.278),(-2.214,3.285,.148),(6.814,3.26,.243),(10.19,3.296,.159)]:
        t.tube((x,0,z-.126),(x,0,z+.12),r,moly,24)
        t.ell((x,0,z+.12),(r,r,r),panels[3],22)
        t.ring((x,0,z+.12),r,.011,titanium,Z,24,4)
    for x,h,z in [(-10.1,.68,2.63),(-5.904,.811,2.86),(1.78,.549,2.75),(6.175,1.293,3.19),(9.528,.741,3.17)]:
        for j in range(8):
            tip=h*(1 if not j else ur(.12,.72))
            u=x+ur(-.25,.25);y=ur(-.35,.35)
            t.tube((u,y,z),(u,y,z+tip),.016,edge,7,.007)
            if j==0:
                t.ell((u,y,z+tip),(.021,)*3,lowred,8)
                t.box((u,y,z+tip*.71),(.162,.035,.031),titanium)
                for k in SIDE:t.beam((u+k*.137,y,z),(u,y,z+tip*.48),.016,edge)
    t.finish('Aster  /  navigation, radomes and terrace pavilions',root)
    # Dark, layered annular exits. Piping is routed along the shaft, never across it.
    t=Parts()
    for j,(y,z) in enumerate(nozzles):
        def p(x):return V((x,y,z))
        for xa,xb,r1,r2,m in [(-12.62,-13.52,.86,.79,panels[2]),(-13.52,-14.26,.79,.739,titanium),(-14.26,-14.81,.739,.63,burnt),(-14.81,-15.51,.634,.697,moly),(-15.51,-16.096,.691,.77,titanium),(-16.096,-16.21,.765,.782,burnt),(-16.21,-15.87,.722,.536,plenum)]:
            t.tube(p(xa),p(xb),r1,m,48,r2,caps=False)
        t.tube(p(-15.82),p(-15.861),.562,plenum,44)
        for a,r in [(-13.38,.812),(-14.103,.766),(-14.343,.742),(-14.78,.65),(-15.423,.695),(-15.822,.747),(-16.201,.767)]:
            t.ring(p(a),r,.029,edge if a<-16 else moly,X,48,6)
        for k in range(32):
            a=tau*k/32;u=V((0,cos(a),sin(a)))
            t.beam(p(-15.462)+u*.701,p(-16.171)+u*.777,.021,moly)
            if k%3==0:
                t.pipe([p(-13.17)+u*.831,p(-14.246)+u*.78,p(-14.82)+u*.673,p(-15.455)+u*.736],.028,dullgold if k%5==0 else titanium,7)
        for k in range(11):t.ring(p(-14.86-k*.043),.651+.0038*k,.014,titanium,X,40,5)
    # The service pockets between adjacent engine jackets carry bus lines.
    for side in SIDE:
        for k in range(6):
            angle=side*(.29+k*.068)
            pt=skin(-12,angle,.049)
            t.pipe([pt,skin(-12.72,angle,.074),skin(-13.38,angle,.083),skin(-13.88,angle,.19)],.025 if k%2 else .018,titanium if k%2 else burnt,7)
            for x in [-12.42,-12.88,-13.22]:
                shoe(t,x,angle,.081,(.072,.075,.066),burnt)
        for z in [-.807,.813]:
            for j in range(4):
                y=side*(1.256+.115*j)
                t.tube((-12.105,y,z),(-15.035,y,z),.081,burnt if j%3 else titanium,12)
                for x in [-14.337,-14.652,-13.844]:
                    t.tube((x,y,z),(x+.058,y,z),.113,moly,10)
    t.finish('Aster  /  six recessed ion drives',root)
    # Small docking interfaces low on the near side.
    t=Parts()
    for i,(x,h) in enumerate(BERTHS):
        p=V((x,-2.54,h))
        t.box(p+Y*.408,(1.121,1.043,.829),moly)
        t.box(p+.268*Y,(.911,.971,.567),titanium)
        for k in SIDE:
            t.box(p+X*.511*k-Y*.064,(.136,.34,.91),panels[5])
            t.box(p+X*.471*k-Y*.261,(.052,.083,.081),docklight)
        for j in range(6):
            t.ring(p-Y*(.201+.029*j),.326,.019,edge if j%2 else moly,Y,32,6)
        t.tube(p-Y*.234,p-Y*.38,.27,plenum,32)
        t.box(p-.381*Y,(.027,.012,.425),titanium)
    t.finish('Aster  /  lower boarding vestibules',root)
    label('Registry  /  07','A S T E R    /    0 7',(-5.976,-3.101,-.766),.215,moly,root,track=1.01,depth=.0009)
def dock(release=False):
    quay=null('Pier 09  |  berth reference')
    rng=random.Random(886)
    t=Parts()
    for i,(x,h) in enumerate(BERTHS):
        base=V((x-3.79,-3.89,-5.973))
        t.box(base,(2.469,3.44,.319),titanium)
        t.box(base-Z*.238,(2.221,3.053,.214),moly)
        for k in SIDE:
            t.box(base+X*.246*k+Z*.157,(.078,2.874,.053),edge)
            t.box(base+X*1.135*k+Z*.163,(.027,3.234,.019),pinline)
            t.beam(base-1.704*Y+X*1.097*k,base+X*1.11*k-1.088*Z,.114,moly)
            for j in range(9):
                p=base+X*1.157*k+Y*(-1.53+j*.372)+Z*.151
                t.tube(p,p+Z*.18,.013,edge,5)
            for z in [.225,.316]:t.box(base+X*1.155*k+Z*z,(.016,3.084,.012),edge)
        for k in range(14):
            c=base+X*(-1.107+k*.171)-1.741*Y
            t.box(c,(.137,.073,.087),plenum)
            t.box(c-.042*Y,(.086,.02,.039),pinline if k%4 else docklight)
        c=base+Y*1.173-X*.86
        for j in range(5):
            p=c-Y*.186*j+.327*Z
            t.box(p,(.502,.157,.331),panels[2])
            t.box(p+X*.26,(.031,.117,.14),moly)
    for k in [-7.517,-6.162]:
        t.box((-12.449,-3.26,k),(34.3,2.19,.293),titanium)
        t.box((-12.449,-4.35,k+.02),(34.3,.042,.119),moly)
        t.box((-12.449,-4.38,k+.073),(34.3,.041,.029),edge)
    for j in range(59):
        x=-29.562+j*.58
        t.beam((x,-4.187,-7.393),(x+.55,-4.187,-6.233),.093,steel if j%2 else titanium)
        t.beam((x+.56,-4.026,-7.393),(x,-4.026,-6.233),.051,edge)
        t.box((x,-4.412,-6.16),(.21,.048,.024),pinline if j%4 else moly)
        t.box((x,-4.297,-7.59),(.565,.26,.378),rng.choice([titanium,moly,burnt]))
        for k in [0,1,2]:
            t.box((x+k*.139-.158,-4.443,-7.568),(.096,.052,.107),flight_lamp(rng))
        t.box((x,-4.16,-5.941),(.029,.032,.226),edge)
        if j%5==1:t.box((x,-4.169,-5.82),(.029,.045,.043),docklight)
        if j%7==1:
            pt=V((x,-4.143,-5.985))
            t.tube(pt,pt+1.027*Z,.026,burnt,7)
            t.box(pt+Z,(.267,.076,.05),moly)
            t.box(pt+Z*.972,(.2,.07,.027),docklight)
        for n in range(2):
            p=V((x,-3.535+n*.645,-7.29))
            t.box(p,(.473,.542,1.24),moly)
            for k in range(3):
                t.box(p-Y*.28+Z*(.131+.154*k),(.217,.046,.052),titanium)
    for h in [-5.871,-5.949]:
        t.box((-12.45,-4.165,h),(34.32,.036,.014),edge)
    for j in range(6):
        y=-3.664-.045*j
        t.tube((-29,y,-6.479-.148*j),(4.52,y,-6.479-.148*j),.052,burnt if j==1 else titanium,8)
    for x in [-20.2,-18.81,-16.34,-8.4,-6.57,-1.19,4.471]:
        t.box((x,-3.514,-8.741),(.38,.884,3.059),moly)
        for k in SIDE:t.beam((x,-3.988,-9.08),(x+1.843*k,-3.988,-7.57),.173,steel)
    # Equipment cabinets, dockside cranes and safety rail attached to the pier.
    for x in [-20.5,-17.7,-12.7,-9.26,-4.64,-2.41,.212,4.04]:
        p=V((x,-3.73,-5.961))
        t.box(p+.199*Z,(1.048,.865,.416),titanium)
        t.box(p+.267*Z-.437*Y,(.94,.034,.161),plenum)
        for j in range(8):
            q=p+X*(-.424+.12*j)
            t.box(q+Z*.274-.465*Y,(.082,.021,.093),pinline if j%5 else moly)
            t.box(q+Z*.416,(.098,.745,.047),panels[2])
        if x in [-17.7,-9.26,.212]:
            for u in [-.145,.145]:
                t.beam(p+X*u,p+.036*X+2.026*Z,.043,titanium)
            t.box(p+2.033*Z,(.21,.11,.063),burnt)
            t.box(p+1.997*Z-.074*Y,(.156,.035,.032),docklight)
            for k in range(9):t.box(p+Z*(.5+.15*k),(.185,.057,.013),edge)
            t.tube(p+Z*2.04,p+Z*2.679,.014,edge,6)
            t.ell(p+Z*2.68,(.022,)*3,lowred,8)
    t.finish('Berth  /  maintenance promenade and cargo spine',quay,.006)
    if not release:
        for x,z in BERTHS:
            light('Dock spill',(x,-4.1,z-1.096),(x,-1.916,z+.281),10,'FFD5A2',.72)
    berth_arms(quay,release)
    if release:return
    for i,p in enumerate([(12.45,-1.31,-3.791),(6.68,-8.088,-4.101),(-10.211,-8.74,-3.39)]):
        q=Parts();q.box(O,(.481,.236,.111),panels[1])
        q.box((.184,-.05,.044),(.177,.136,.091),glazing)
        q.box((-.067,0,.062),(.186,.142,.077),titanium)
        for k in SIDE:
            q.box((-.187,.124*k,-.011),(.228,.078,.111),moly)
            q.box((-.308,.124*k,-.015),(.024,.074,.063),distantlight)
            q.box((.129,.127*k,.03),(.111,.029,.026),docklight)
        shuttle=q.finish('Yard tug',bv=.007)
        if i==2:shuttle.scale=(1.62,)*3
        end=V(p)+V((i*1.21+1,.88,.21))
        move(shuttle,(961,p),(1068,end));lin(shuttle)

def starlight():
    light('Sun | hard daylight',(-5.3,.32,4.22),O,7.16,'FFF0D9',.021,'SUN')
    light('Earth | falloff',(.64,-.59,-1.2),O,.802,'ACC4DD',.74,'SUN')
    light('Pier reflection',(-7.4,-8.88,-5.848),(0,0,-1.873),416,'FFD39B',13,sy=.68)
    light('Forward edge',(8,3.1,1.31),O,2.31,'D3DFED',.15,'SUN')
def transition():
    g=null('Warp  |  caustic field',(2,0,.4))
    arc=Parts()
    glows=[emit('Caustic strand '+str(i),co,v) for i,(co,v) in enumerate([('536C8D',.48),('9DB9D5',1.07),('C7DFEB',2.53),('EDFAFF',7.3)])]
    for i in range(810):
        angle=U(0,tau);r=U(15.6,30)
        a=U(.045,.39)*(1+max(0,25-r)*.08)
        dz=(r-7)*.83
        y=U(1,8)
        pts=[(r*cos(angle+a*k/7)+.6,y,dz*sin(angle+a*k/7)) for k in range(8)]
        arc.pipe(pts,U(.003,.017),R.choices(glows,weights=[12,6,3,1])[0],4)
    for i in range(85):
        start=U(-.06,.06);sgn=R.choice(SIDE);r=U(13,22)
        c=U(.45,1.56)
        pts=[(r-(r-15.3)*cos(k*c/11)-r*(1-cos(k*c/11)),-3.65+U(-.1,.1),sgn*(r*.39*sin(k*c/11)+start)) for k in range(12)]
        arc.pipe(pts,.014,R.choice(glows[:2]),4)
    for i in range(4):
        b=15.6+i*.038
        pts=[(b*cos(j*tau/160),.2,7.6*sin(j*tau/160)+.025*i) for j in range(161)]
        arc.pipe(pts,.014,glows[1 if i%3 else 2],5)
    arc.finish('Lensed starlight  |  arcs',g)
    shaft=Parts()
    for j in range(124):
        pt=(15.4,-4,0)
        shaft.tube(pt,(U(-17,6),-4,U(-.45,.45)),U(.009,.056),R.choice(glows),5,0)
    for i in SIDE:shaft.tube((15.4,-4,0),(15+i*46,-4,0),.058,glows[3],6,0)
    shaft.finish('Compressed horizon',g)
    nova=emit('Bow flash','E8F9FF',80)
    ell('Focal point',(15.4,-4,0),(.46,.25,.27),nova,g)
    light('Fold  |  flash',(14,-5,.4),O,3950,'6698FF',3,'POINT',g)
    scale(g,(1296,.000001),(1300,.06),(1314,.94),(1326,1),(1340,1.22),(1344,.000001))
    # An emissive object hidden by scale must not continue lighting the other shots.
    for ob in g.children:
        if ob.type=='LIGHT':keys(ob.data,'energy',(1296,0),(1318,3400),(1337,9700),(1344,0))
        keys(ob,'hide_render',(1213,True),(1297,False),(1345,True))
def arrivals():
    scene('06B  |  Aster at berth',961,1068,'1F2634',.35,.24)
    space();starlight()
    earth((151,62,-170),166,angle=-1.6)
    group('Hull and propulsion')
    a,eng=ark()
    group('Mooring tower')
    dock()
    camera(19,(-34.9,-32.91,-5.92),(-4.4,0,-1.21),46.7,(-29.89,-33.18,-3.69),(-3.48,0,-.97),roll=-.084)
    scene('08  |  Departure',1213,1440,'101625',.28,.45)
    space();starlight()
    earth((-118,111,-218),203,angle=1.21)
    v,eng=ark()
    dock(True)
    move(v,(1213,O),(1245,O),(1296,(.6,0,.2)),(1325,(2.5,0,.39)),(1341,(20.2,0,.37)),(1344,(21,0,.37)))
    scale(v,(1316,1),(1328,(1,.81,.76)),(1343,.00001))
    keys(shine(eng),'default_value',(1213,.3),(1297,4.9),(1324,18.0),(1343,0))
    for o in v.children:keys(o,'hide_render',(1213,False),(1344,True))
    transition()
    departure_camera()
    for i in (23,24):camera(i,(-17,-65,3.42),(0,0,0),37)
    ink=emit('End titles  |  ivory','FFECC2',1.8)
    title=label('End card','Beyond the Blue',(0,0,0),2.5,ink,r=(pi/2-.025,0,-.109),font='georgia.ttf',track=1.15,depth=.01)
    keys(title,'hide_render',(1213,True),(1369,False))
    keys(shine(ink),'default_value',(1369,0),(1398,2.06),(1435,2.06),(1440,1.76))
arrivals()
