"""Three adjacent seats. Hinges, independent four-point restraints and matched looks."""
def cabin():
    scene('03  |  Cable car',289,480,'D1DCF8',.18,.21,.15)
    group('Car  |  pressure shell')
    box('Aft wall',(0,.655,1.35),(4.98,.08,2.78),iron,.03)
    box('Floor',(0,0,-.07),(5,5,.13),steel,.024)
    box('Overhead',(0,0,2.34),(5,4,.105),steel,.025)
    for sign in SIDE:
        box('Sidewall',(sign*1.92,-.7,1.2),(.1,3,2.4),hull,.025)
    t=Parts()
    for i in range(-2,3):
        x=i*.793
        t.box((x,.58,1.26),(.77,.13,2.24),hull)
        t.box((x,.502,1.54),(.65,.046,1.13),steel)
        t.box((x,.464,1.52),(.604,.04,1.057),ivory)
        for s in SIDE:
            t.tube((x+.325*s,.426,.35),(x+.325*s,.426,2.13),.041,iron)
            t.tube((x+.324*s,.383,.35),(x+.324*s,.383,2.11),.016,alloy)
        if i<2:
            t.box((x+.395,.28,1.28),(.12,.29,2.24),ivory)
            for z in [.65,1.36,2.05]:
                t.box((x+.395,.118,z),(.097,.081,.371),iron)
                t.box((x+.395,.071,z),(.039,.039,.258),pinline)
                t.box((x+.395,.046,z),(.009,.012,.247),distantlight)
                for q in SIDE:t.box((x+.395,.037,z+q*.117),(.091,.025,.012),moly)
            for z in [1.045,1.145,1.58,1.72]:t.tube((x+.394,.109,z),(x+.394,.145,z),.012,iron,6)
            for ss in SIDE:
                for k in range(10):
                    pt=V((x+.395+.031*ss,.083,1.624+.019*k))
                    t.box(pt,(.034,.074,.011),moly)
            for z in [1.173,1.562]:
                bearing(t,V((x+.395,.061,z)),-Y,.018)
    t.finish('Dividers  |  cabin lights and longerons',bv=.005)
    for i,j in enumerate((1,0,2)):
        x=(i-1)*.793
        group(f'Car  |  restraint 0{i+1}')
        box('Couch',(x,0,.366),(.636,.656,.159),rubber,.068)
        box('Backrest',(x,.221,.96),(.598,.19,1.093),iron,.087)
        box('Pad',(x,.133,1.002),(.534,.114,1.004),rubber,.051)
        box('Headrest',(x,.111,1.319),(.367,.153,.411),clothpad,.059)
        box('Guide rail',(x,.29,1.09),(.16,.158,1.62),alloy,.018)
        label('Car number','0'+str(i+1),(x,.403,1.994),.114,iron)
        for side in SIDE:
            xx=x+side*.256
            box('Seat bolster',(xx,.084,.96),(.115,.262,.986),clothpad,.053)
            box('Base',(xx,.014,.242),(.144,.423,.43),ivory,.03)
            tube('Axle',(xx-.095,.164,1.311),(xx+.095,.164,1.311),.076,alloy,k=32,bv=.008)
        # Pivot around a common lateral shaft behind each occupant.
        g=null('Safety bar | hinge',(x,.164,1.311))
        for side in SIDE:
            dx=.19*side
            path=[(dx,0,0),(dx,-.16,-.008),(dx,-.31,-.065),(dx,-.414,-.235),(dx,-.505,-.441),(dx,-.514,-.619)]
            curve('Energy absorbing foam',path,.066,shade,g)
            curve('Upholstered shoulder pads',[(a,b-.041,c+.012) for a,b,c in path],.058,clothpad,g)
            for q in [-.047,.047]:curve('Pad  /  piping',[(a+q,b-.076,c+.017) for a,b,c in path],.0023,armcast,g)
            curve('Outer trim',[(a+.042*side,b-.077,c+.017) for a,b,c in path],.004,armcast,g)
            curve('Hand grip',[(dx,-.567,-.416),(dx,-.628,-.455),(dx,-.63,-.608),(dx,-.534,-.628)],.021,iron,g)
            for z in [-.274,-.307]:
                tube('Socket',(dx,-.551,z),(dx,-.58,z),.011,iron,g,8)
            box('Reflective strip',(dx,-.547,-.33),(.052,.013,.031),whitepaint,.003,g,(-.39,0,0))
        box('Waist catch',(0,-.524,-.628),(.485,.113,.109),armcast,.047,g)
        box('Buckle housing',(0,-.569,-.627),(.104,.053,.076),iron,.014,g)
        restraint_detail(i,x,g)
        turn(g,(289,(-1.74,0,0)),(317+i*2,(-1.74,0,0)),(347+i*4,(-.18,0,0)),(355+i*5,(.016,0,0)),(358+i*5,O))
        group(['Eli','Noah','June'][i]+'  |  seated')
        traveller,h=cast(['Eli','Noah','June'][i],j,(x,-.021,.02),pose='seat',detail=True)
        movements=[
          [(-.24,0,-.22),(-.31,.03,-.1),(.07,.02,-.27),(-.08,-.03,-.29),(-.04,-.06,.58),(-.029,.05,.83),(.016,.06,.72)],
          [(-.12,0,.02),(-.32,.02,.13),(.19,.02,.11),(.017,0,.59),(-.04,.02,-.41),(.03,-.044,-.87),(-.011,.01,-.55)],
          [(-.15,0,.23),(-.27,.03,.36),(.083,.03,-.19),(-.095,.01,.49),(-.16,0,.65),(-.03,-.03,-.63),(.036,0,-.31)]]
        turn(h,*zip((289,317,362,404,419,451,480),movements[i]))
    group('Traveling sunlight')
    light('Raking sunlight',(-2.35,-.85,2.02),(0,0,1.09),110,'FFE7C9',1.06,sy=.7)
    light('Return',(1.55,-.92,1.71),(.1,0,1.18),31,'C2D9F3',1.34)
    light('Softbox',(-.24,-2.68,1.72),(0,0,1.18),39,'FFE9D9',2.4)
    light('Window return',(-.368,-.475,1.52),(-.71,-.126,1.22),3.05,'DDDFFA',.29)
    for x in [-1.16,-.38,.38,1.16]:
        light('Edge lamp',(x,.04,1.84),(x,0,1.08),7.5,'FFD3A0',.318)
    camera(7,(0,-2.75,1.29),(0,0,1.332),29,(0,-2.58,1.19),(0,0,1.278))
    camera(8,(-.61,-1.095,1.25),(0,-.163,1.103),50,(-.53,-.988,1.13),(.013,-.159,.983),ap=3.6,roll=.09)
    camera(9,(0,-2.41,1.085),(0,0,1.059),32,(.034,-2.48,1.14),(0,0,1.057),ap=5.6)
    camera(10,(-.384,-1.494,1.385),(-.399,-.14,1.257),44,(-.458,-1.403,1.331),(-.384,-.14,1.245),ap=4.8,focus=1.294)
cabin()

def last_look():
    scene('07  |  Home in reflection',1129,1212,'34435D',.32,.18,.1)
    group('Noah  |  observation deck')
    g,h=cast('Noah',0,O,.12,'still',True)
    turn(h,(1129,(.012,.03,-.12)),(1157,(-.086,-.015,-.29)),(1188,(-.043,-.04,-.33)),(1212,(.017,-.038,-.53)))
    group('Cabin  |  observation blister')
    box('Pressure wall',(0,.53,1.39),(5,.2,2.8),steel,.035)
    for j in range(-4,5):
        x=j*.21
        box('Veneer',(x,.395,1.49),(.202,.066,1.11),iron,.016)
        box('Overhead practical',(x,.314,1.793),(.142,.036,.011),amber,.004)
        box('Headliner',(x,.325,1.82),(.192,.064,.021),brass,.003)
    glassdoor=glass('Borosilicate | subtle reflection','F3F7FF',.18,.004)
    bs=next(n for n in glassdoor.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Metallic'].default_value=1
    pane=box('Pane  |  real planet reflection',(0,-.325,1.6),(1.49,.009,.85),glassdoor,.002)
    pane.visible_shadow=False
    for x in [-.378,.246]:
        for i,m in enumerate([iron,gold,steel]):
            box('Window frame',(x+.016*i,-.34,1.6),(.028,.054,.762),m,.006,r=(0,.09,0))
    for hgt in [1.35,1.885]:
        box('Inset',(0,-.34,hgt),(.83,.039,.053),iron,.018)
    group('Reflected ocean')
    planet=earth((-1.58,-2.51,.435),1.43,angle=-1.52)
    for ob in planet.children:
        ob.visible_shadow=False
    light('Window blue',(-.46,-.72,1.735),(0,0,1.68),5.6,'77BCFF',.51)
    light('Daylight',(-.29,-.35,1.81),(0,0,1.686),2.6,'DBEBFF',.22)
    light('Copper rim',(.24,.223,1.86),(0,0,1.67),17,'FF9C45',.28)
    light('Cabin fill',(.49,-.26,1.64),(0,0,1.65),3.2,'FFD293',.5)
    light('World light',(-1.41,-2.1,2.35),(-1.59,-2.51,.62),82,'96C3FF',.74)
    for ob in S.objects:
        if ob.type=='LIGHT':ob.visible_glossy=False
    camera(21,(.173,-.968,1.655),(-.083,-.132,1.630),45,(.122,-.909,1.682),(-.073,-.12,1.629),ap=8.6,focus=.828,roll=-.047)
last_look()
