"""The station is entirely indoors. The colony lies beyond the curtain wall."""
def rounded(x,y,w,h,r,n=12):
    pts=[]
    for cx,cz,start in [(x+w/2-r,y-h/2+r,-90),(x+w/2-r,y+h/2-r,0),(x-w/2+r,y+h/2-r,90),(x-w/2+r,y-h/2+r,180)]:
        for i in range(n+1):
            a=rad(start+90*i/n);pts.append((cx+r*cos(a),cz+r*sin(a)))
    return pts+[pts[0]]
def archpts(y,xmax,base,rise):
    return [(-xmax,y,0)]+[(-xmax*cos(i*pi/44),y,base+rise*sin(i*pi/44)) for i in range(45)]+[(xmax,y,0)]
def crowds(x,y,z,angle,style=0):
    # distant passengers with separate limbs, shoulder bags and coats
    t=Parts();me=R.choice([0,1,2]);ht=U(.86,1.08)
    m=R.choice(shirts[1:]+[iron,canvas,cotton,leather])
    l=R.choice(bottoms)
    leg=U(-.17,.17)
    swing=U(.023,.16)
    for q in SIDE:
        k=(q*.096,leg*q*.6,.48)
        t.tube((q*.091,0,.92),k,.096,l,9,.074)
        t.tube(k,(q*.087,leg*q,.092),.079,l,8,.052)
        t.ell((.087*q,leg*q-.051,.065),(.069,.132,.062),rubber,10)
        arm=(.225*q,-leg*q,.862)
        el=(q*(.20+swing*.39),.023-leg*q*.42,1.097)
        if q==-1 and style%3==0:arm=(-.123,-.237,1.15)
        t.tube((q*.17,0,1.35),el,.082,m,9,.06)
        t.tube(el,arm,.066,m,9,.044)
        t.ell(arm,(.043,.058,.079),skin[me],10)
    t.tube((0,0,.73 if style%2 else .867),(0,0,1.14),.216 if style%2 else .182,m,12,.154)
    t.tube((0,0,1.135),(0,0,1.347),.156,m,12,.204)
    t.ell((0,0,1.377),(.23,.182,.095),m,12)
    t.tube((0,0,1.4),(0,-.03,1.58),.079,skin[me],10)
    t.ell((0,-.026,1.582),(.1,.118,.135),skin[me],14)
    t.ell((0,-.001,1.655),(.104,.114,.089),hair[me][0],12)
    if style%5==0:t.ell((0,.062,1.556),(.115,.105,.158),hair[me][0],14)
    if style%4==1:t.ell((0,-.045,1.656),(.109,.166,.042),m,12)
    if style%3==1:t.box((0,.183,1.186),(.288,.21,.412),canvas)
    elif style%3==2:
        t.box((.32,-leg+.11,.303),(.215,.356,.572),R.choice([gold,leather,iron]))
        t.tube((.29,-leg,.48),(.29,-leg,.846),.016,alloy)
    o=t.finish('Transit | passenger',loc=(x,y,z),rot=(0,0,angle))
    o.scale=(ht*U(.85,1.14),.83*ht,ht)
    if z==0 and style%2==0:
        move(o,(S.frame_start,(x-.41*sin(angle),y+.41*cos(angle),0)),(S.frame_end,(x+.96*sin(angle),y-.96*cos(angle),0)))
    return o
def gates():
    group('Lift  |  opening doors')
    g=null('Vestibule',(0,-5.95,0))
    for side in SIDE:
        d=null('Automatic door',O,g)
        box('Leaf',(side*1.62,0,1.82),(3.22,.17,3.64),steel,.026,d)
        box('Leaf inlay',(side*1.71,-.093,1.71),(3.186,.066,3.29),hull,.033,d)
        for dx,w,m in [(.024,.03,black),(.088,.07,brass),(.157,.016,amber)]:
            box('Door edge',(side*dx,-.14,1.74),(w,.058,3.47),m,.006,d)
        for z in [.17,.22,2.74,2.8]:box('Etched line',(side*1.6,-.131,z),(3,.005,.011),iron,p=d)
        move(d,(673,O),(677,(.12*side,0,0)),(714,(2.61*side,0,0)),(720,(2.61*side,0,0)))
        box('Lift sidewall',(side*2.37,-1.84,1.62),(.21,3.81,3.23),steel,.037,g)
        box('Safety strip',(side*2.23,-.25,1.63),(.053,.11,2.66),amber,.01,g)
    box('Header',(0,-.06,3.1),(4.7,.46,.38),iron,.063,g)
    box('Arrival light',(0,-.31,3.08),(.81,.056,.083),amber,.016,g)
    move(g,(720,(0,-5.95,0)),(721,(0,-24,0)));lin(g,720)
def gallery():
    group('Concourse  |  ribbed steel vault')
    f=Parts()
    for j in range(12):
        y=26.3-j*3.7
        for dx,dz,r,m in [(0,0,.375,steel),(-.24,-.15,.176,alloy),(-.48,-.34,.042,amber),(-.58,-.41,.091,gold)]:
            f.pipe(archpts(y,17.4+dx,7,9+dz),r,m,10)
        if j<11:
            a=archpts(y,17.66,7,9.35);b=archpts(y-3.7,17.66,7,9.35)
            for i in range(1,45):
                f.add([a[i],b[i],b[i+1],a[i+1]],[(0,1,2,3)],R.choice([steel,iron,steel,hull]))
                f.beam(a[i],b[i],.116,iron)
                if i%3==1:
                    f.beam(V(a[i])-.18*Z,V(b[i])-.18*Z,.07,brass)
                if i%7==0:
                    pt=blend(a[i],b[i],.5)-Z*.31
                    f.box(pt,(.55,2.3,.11),iron)
                    f.box(pt-.069*Z,(.25,1.94,.049),amber)
    f.finish('Vault • 12 bays')
    for s in SIDE:
        group('West gallery' if s<0 else 'East gallery')
        t=Parts()
        t.box((s*17.63,5,5.44),(.22,44,11.1),steel)
        for k in range(3):
            z=k*3.54
            t.box((s*15.21,5,z-.16),(5.3,44,.35),iron)
            t.box((s*12.58,5,z-.079),(.26,44,.41),hull)
            t.box((s*12.42,5,z-.174),(.038,44,.047),amber)
            if k:
                for u in [.54,.93,1.08]:
                    t.tube((s*12.65,-16,u+z),(s*12.65,26.5,u+z),.037,alloy,7)
                for j in range(40):t.box((s*12.65,j-14,z+.52),(.067,.089,1.05),iron)
            for j in range(11):
                y=26.3-j*3.7
                t.box((s*12.99,y,z+1.72),(.53,.67,3.42),steel)
                t.box((s*12.705,y,z+1.74),(.07,.44,3.07),alloy)
                t.box((s*12.626,y,z+2.48),(.073,.12,1.36),amber)
                for zz in [.13,2.2,3.07]:
                    t.box((s*12.94,y,z+zz),(.79,.77,.174),gold)
                t.beam((s*12.93,y,z+2.18),(s*12.93,y-1.3,z+3.38),.128,steel)
                t.beam((s*12.93,y,z+2.18),(s*12.93,y+1.3,z+3.38),.128,steel)
                t.box((s*15.28,y-1.85,z+1.32),(.15,3.37,2.7),R.choice([iron,steel,black]))
                for i in range(4):
                    yy=y-.56-i*.71
                    t.box((s*15.16,yy,z+1.72),(.047,.58,1.374),R.choice([amber,alloy,steel,black,diode]))
                    t.box((s*15.057,yy,z+1.61),(.1,.661,.167),iron)
                t.box((s*14.52,y-1.87,z+2.87),(1.52,3.4,.128),iron)
                t.box((s*13.62,y-1.87,z+2.893),(.105,2.94,.106),amber)
        t.finish('Retail arcades • galleries and brass trim',bv=.018)
        for k in [1,2]:
            for j in range(12):crowds(s*U(13.1,14.3),U(0,25),k*3.54,U(0,tau),j)
    group('Platform   |   floor kicks and strips')
    floor_m=[mat('Polished steel tile '+str(i),v,.62,r,1.75,.00025,.17) for i,(v,r) in enumerate([('505C69',.239),('525B64',.238),('666D74',.297)])]
    t=Parts()
    for j in range(24):
        for k in range(-7,7):
            t.box(((k+.5)*2,j*2-18,-.075),(1.989,1.989,.138),R.choice(floor_m))
    for s in SIDE:
        for v in [3.62,8.16]:
            t.box((s*v,4,-.003),(.18,46,.012),iron)
            t.box((s*(v+.17),4,-.002),(.05,46,.009),brass)
            for j in range(28):t.box((s*v,j*1.54-14,.006),(.078,1.46,.016),amber)
        for j in range(26):
            t.box((s*1.96,j*1.67-12,.002),(.056,.41,.008),brass)
    t.finish('Modular floor  |  brushed stainless',bv=.007)
def curtain():
    group('Inner curtain wall  |  sealed panes')
    backdrop('Colony   /   mirror valley',1,(0,57,11.26),82,41,1.51,arc=4.1)
    t=Parts()
    box('Low iron glazing',(0,26.77,8.44),(35,.026,17.1),glassblue)
    for j in range(-10,11):
        x=j*1.68;h=6.8+9*sqrt(max(0,1-(x/17.4)**2))
        t.box((x,26.67,h*.5),(.104,.22,h),steel)
        t.box((x,26.545,h*.5),(.036,.047,h),brass)
        for k in range(1,9):
            if h>=k*1.91:
                t.box((x,26.54,k*1.91),(.18,.115,.157),alloy)
    for k in range(1,9):
        z=k*1.91
        t.box((0,26.68,z),(34*sqrt(1-(max(z-7,0)/9)**2),.108,.064),steel)
    for z,r,m in [(.17,.16,steel),(.37,.042,gold),(.91,.037,iron),(1.03,.028,alloy)]:
        t.tube((-17,26.14,z),(17,26.14,z),r,m)
    t.finish('Mullions & glazing bars',bv=.006)

def furnishings():
    group('Transit  |  platform and shuttle')
    t=Parts()
    for x in [-8.65,8.65]:
        for y in ((13.1,18.3,23.5) if x<0 else (1.8,6.9,12.4,18.8,23.81)):
            for k in range(4):
                t.box((x+(k-1.5)*.123,y,.445),(.111,3.66,.072),leather)
                t.box((x+.24,y,.56+k*.095),(.066,3.66,.084),leather)
            for k in [-1.62,-.54,.54,1.62]:
                t.box((x,y+k,.25),(.42,.103,.36),steel)
                t.box((x,y+k,.061),(.589,.29,.12),iron)
                t.box((x+.24,y+k,.69),(.055,.089,.52),gold)
            t.box((x-.22,y,.392),(.052,3.41,.033),amber)
    t.finish('Waiting benches',bv=.017)
    train=null('Line C  |  transfer car',(-10.37,15.6,0))
    box('Train | car shell',O,(3.1,17.5,3.14),ivory,.58,train).location.z=1.95
    box('Train | panoramic glass',(0,-.01,2.08),(3.14,17.53,1.89),iron,.39,train)
    t=Parts()
    for i in range(14):
        x=i*1.14-7.25
        t.box((1.54,x,2.065),(.049,.94,1.42),brass)
        t.box((1.583,x,2.045),(.022,.899,1.329),R.choice([steel,steel,amber,iron]))
        t.box((1.596,x,2.69),(.027,.905,.028),diode)
        t.box((1.596,x,1.48),(.021,.888,.089),alloy)
    t.box((1.526,0,.935),(.078,16.66,.119),amber)
    t.box((0,0,.353),(2.61,16.4,.62),black)
    for k in SIDE:
        t.box((k*.83,-8.663,1.052),(.481,.316,.163),iron)
        t.box((k*.83,-8.84,1.052),(.376,.071,.046),diode)
        t.box((k*.83,-8.88,1.278),(.398,.041,.042),brass)
    t.box((0,-8.79,2.494),(1.273,.071,.34),black)
    t.box((0,-8.803,1.956),(.045,.064,1.079),brass)
    label('Train route','03   CALDER',(0,-8.835,2.495),.215,amber,train)
    for z in [.419,.523,.627]:t.box((0,-8.629,z),(2.47,.143,.055),steel)
    t.finish('Shuttle windows',train,bv=.01)
    for x,y,tag in [(-5.93,14.6,'C  /  03'),(6.33,16.3,'D  /  07')]:
        box('Gate sign',(x,y,4.26),(3.98,.18,1.03),iron,.09)
        for k in SIDE:tube('suspension',(x+1.56*k,y,4.72),(x+1.56*k,y,15.3),.018,alloy)
        label('Platform ID',tag,(x,y-.109,4.29),.67,amber)
        box('Sign trim',(x,y-.13,3.87),(3.61,.03,.027),gold)
    for i in range(84):
        x=U(-11,11);y=U(5.3,25.7)
        if abs(x)<2.18 and y<17:continue
        if (x<-8 and y<24) or 8<x<9.1:continue
        crowds(x,y,0,U(0,tau),i)
def plaza():
    scene('05  |  Ring terminal',673,912,'A9BCD2',.32,.17,.3)
    gates();gallery();curtain();furnishings()
    group('Concourse  |  reflected daylight')
    light('Glass roof',(-3,24,12),(0,-3,1),5250,'E1EFFF',19,sy=10)
    light('Veiled sun',(5,10,4),O,2.24,'FFE0B1',.16,'SUN')
    for y in (0,12,23):
        roof_lamp=light('Vault wash',(0,y,13),(0,y+4,2),880,'C3D9FF',10,sy=3.6)
        roof_lamp.visible_glossy=False
        light('Ceiling bounce',(0,y,7),(0,y,14),780,'B8D0FF',8)
        for x in [-11,11]:
            light('Arcade wash',(x,y,7),(x*.31,y,0),630,'FFB869',3,sy=7)
            light('Gallery gold',(x*.78,y,5),(x*1.39,y,4.5),560,'FFBD72',3,sy=6)
    light('Boarding',(0,-7.2,2.83),(0,-6.61,1),86,'FFC07D',3)
    group('Passengers  |  first steps')
    for i,j in enumerate([1,0,2]):
        x=(i-1)*.939
        ob,h=cast(('Eli','Noah','June')[i],j,(x,-7.37,0),pi,'walk',False,(711+i*3,842,1))
        move(ob,(673,(x,-7.27,0)),(702,(x,-7.27,0)),(720,(x,-6.41,0)),(721,(x,-4.07+.31*(j>0),0)),(840,(x,1.03+.24*(j>0),0)),(841,(x,1.1,0)));lin(ob,720)
        turn(h,(673,O),(712,(-.13,0,.073)),(759,(-.29,.065,[.15,-.24,.33][j])),(835,(-.14,0,0)))
    # Camera and passengers cross the threshold between shots. The door set is parked behind both cameras.
    camera(15,(0,-10.29,1.5),(0,-6,1.54),34,(0,-9.44,1.58),(0,-6,1.61))
    camera(16,(0,-12.86,1.54),(0,19,5.32),22,(0,-8.51,1.398),(0,19,4.91))
    group('Ticket insert')
    arm=passage_hand(None)
    insert_sleeve(arm)
    move(arm,(841,(.692,26.571,1.620)),(858,(.709,26.639,1.650)),
             (885,(.72,26.701,1.665)),(897,(.721,26.704,1.664)),(912,(.722,26.702,1.662)))
    turn(arm,(841,(.084,.106,-.129)),(858,(.04,.021,-.091)),(887,(-.021,-.014,-.038)),
             (899,(-.008,-.032,-.019)),(912,(-.017,-.025,-.033)))
    light('Glazing   /   reflected sunlight',(.42,26.72,2.027),(.68,26.675,1.665),4.2,'FFF1E2',.42,sy=.31)
    light('Glazing   /   bounce',(.938,26.432,1.759),(.68,26.67,1.667),.56,'BDDFFF',.235)
    cam=camera(17,(.85,25.862,1.722),(.667,26.57,1.638),57.3,
                  (.857,26.018,1.711),(.702,26.684,1.681),ap=8.6)
    focus=null('Focus  /  cuticle',(-.004,-.015,.006),arm)
    cam.data.dof.focus_object=focus
    for item in list(C.objects):
        if item.type not in {'CAMERA','EMPTY'}:
            keys(item,'hide_render',(673,True),(841,False))
            keys(item,'hide_viewport',(673,True),(841,False))
plaza()

def gangway():
    scene('06A  |  At the departure glass',913,960,'57647E',.15,.34)
    space()
    group('Observation galley')
    g,h=cast('Noah',0,(0,-.02,0),.85,'quay',True)
    turn(h,(913,(-.11,0,-.11)),(938,(-.25,.015,.06)),(960,(-.34,.02,.29)))
    box('Glass',(0,.918,1.8),(16,.013,4.4),glassblue)
    for i in range(-4,5):
        x=.55+2.2*i
        box('Mullion',(x,.85,1.84),(.072,.134,4.49),iron,.014)
        box('Rub rail',(x-.05,.78,1.84),(.018,.017,4.49),gold,.004)
    box('Deck',(0,-1.68,-.069),(26,5.43,.127),steel)
    box('Sill',(0,.81,.956),(15,.13,.099),rail,.014)
    group('Distant hull')
    a,e=ark();a.location=(-6.15,18,5.89)
    move(a,(913,(-6.15,18,5.89)),(960,(-6.02,18,5.87)))
    light('Edge',(1.01,.74,2.34),(0,0,1.5),83,'FFB14F',.57)
    light('Sky',(1.3,-1.64,2.51),(0,0,1.5),64,'B3DAFF',1.78)
    light('Berth',(0,4,1),(0,18,5),1200,'FFA364',8)
    camera(18,(.411,-1.079,1.497),(.108,-.041,1.596),45,(.502,-.922,1.504),(.119,-.044,1.677),ap=8)
    scene('06C  |  The bridge',1069,1128,'6780A3',.44,.26)
    space();earth((-69,29,-167),164,angle=.95)
    t=Parts()
    for j in range(14):
        y=-4.87+1.639*j
        path=rounded(0,1.31,5.24,4.84,1.45)
        for i,mt in [(0,steel),(.137,brass)]:
            t.pipe([(x,y+i,z) for x,z in path],.105 if i==0 else .042,mt,9)
        t.box((0,y,3.59),(.843,.22,.06),diode)
        t.box((0,y,-.084),(4.6,1.63,.145),steel)
        for s in SIDE:
            for z in [.1,.58,1.02,1.133]:
                t.tube((2.188*s,y,z),(2.188*s,y+1.646,z),.029 if z!=1.02 else .066,amber if z in [.1,1.133] else rail,9)
            t.box((2.195*s,y,.51),(.135,.13,1.03),iron)
            t.box((s*1.821,y,.002),(.037,1.633,.014),amber)
    t.finish('Boarding bridge | 14 pressure frames')
    for s in SIDE:
        box('Glazing',(s*2.55,6.2,1.26),(.018,23,3.4),glassblue)
    box('Aster entrance',(0,16.99,1),(44,1,18),hull,.092)
    box('Portal',(0,16.37,1.66),(4.974,.473,3.68),iron,.132)
    box('Portal | flight deck',(0,16.079,1.624),(3.16,.27,3.26),amber,.116)
    for k in [0,7,14]:
        light('Area',(0,k,3.5),(0,k,0),135,'FFCC93',2.2)
    light('Welcome',(0,15.8,1.681),(0,-3,1.73),970,'FFAF63',3)
    for i in range(12):crowds(U(-1.6,1.6),7.1+i*.73,0,pi,i)
    for i,j in enumerate([1,0,2]):
        x=(i-1)*.812
        ob,h=cast(('Eli','Noah','June')[i],j,(x,0,0),pi,'walk',False,(1069+i*4,1128,1))
        move(ob,(1069,(x,.58*j,0)),(1128,(x,2.95+.57*j,0)));lin(ob)
        turn(h,(1069,O),(1128,(-.11,0,[.33,-.18,.23][j])))
    camera(20,(0,-5.25,1.465),(0,7,1.18),29,(0,-2.29,1.51),(0,8,1.33))

if 'ark' in globals():gangway()
