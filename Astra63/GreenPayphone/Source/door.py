"""Hardware carried on the back of the front casting."""
from math import sin, cos, tau
from housing import rim


def build(g):
    def stud(x,y,z,r=.033,material='nickel'):
        g.lathe('Staked stud',(x,y,z),(0,1,0),[(r,0),(r,.009),(.88*r,.013),(.62*r,.019)],material,20)
        g.path('Slot',[(x-r*.57,y+.018,z-r*.22),(x+r*.57,y+.018,z+r*.22)],r*.082,'ink',n=6)

    # Roll a lip around the back face, stopping short of the gasket.
    rim(g,'Pressing • return flange',.03,2.505,[(3.483,4.728,.197,.076),(3.483,4.728,.197,.132),
        (3.466,4.709,.189,.145),(3.428,4.669,.171,.145),(3.412,4.654,.165,.128),(3.412,4.654,.165,.076)],'inner')
    g.box('Maintenance diagram • card backing',(-.575,.104,4.214),(2.037,.044,1.015),'darksteel')
    g.box('Maintenance diagram • printed sheet',(-.575,.13,4.214),(1.987,.014,.972),'drawing',.003)
    for x in (-1.53,.38):
        for z in (3.761,4.665):
            stud(x,.137,z,.028,'brass')
    for x in (-1.09,-.385):
        for z in (1.435,.537):
            stud(x,.089,z,.052,'brass')
    g.box('Reinforcement • hook switch',(-1.013,.116,3.342),(1.034,.072,.525),'steel')
    g.box('Hookswitch • phenolic insulator',(-.718,.184,3.343),(.288,.116,.384),'brown')
    for z in (3.19,3.491):
        for x in (-1.44,-.714):
            stud(x,.244 if x>-.9 else .152,z,.035)
    g.rod('Cradle actuator • shaft',(-1.239,.14,3.361),(-1.239,.308,3.361),.069,'brass')
    g.box('Cradle actuator • cam',(-1.257,.252,3.36),(.139,.079,.26),'black',.031)
    for i in range(4):
        z = 3.246+i*.065
        g.box('Cradle • bent leaf',(-.962,.23,z),(.498,.063,.015),'brass',.005)
        g.rod('Silver point',(-1.157,.227,z-.017),(-1.157,.227,z+.018),.021,'nickel',16)
        g.rod('Solder eye',(-.624,.206,z),(-.624,.264,z),.019,'nickel',16)

    # Key switch stack, riveted crossbars, springs and plunger backs.
    cx,cz = .762,2.554
    g.box('Switch block • base',(cx,.126,cz),(1.524,.085,1.636),'darksteel',.028)
    g.box('Switch block • phenolic wafer',(cx,.177,cz),(1.41,.049,1.533),'brown',.022)
    for i in range(3):
        x = cx+(i-1)*.338
        g.box('Column electrode',(x,.209,cz),(.086,.015,1.298),'copper',.003)
        for z in (1.913,3.19):
            stud(x,.218,z,.035,'brass')
    for j in range(4):
        z = cz+(1.5-j)*.306
        g.box('Row spring • nickel',(cx,.248,z),(1.262,.013,.066),'nickel',.004)
        for x in (.142,1.381):
            g.rod('Row • insulator',(x,.201,z),(x,.259,z),.052,'ivory',20)
            stud(x,.259,z,.03,'brass')
        for i in range(3):
            x = cx+(i-1)*.338
            g.lathe('Key • insulating washer',(x,.211,z),(0,1,0),[(.113,0),(.113,.022),(.087,.031)],'black',24)
            pts = [(x+.059*cos(k*tau/12),.239+k*.00136,z+.059*sin(k*tau/12)) for k in range(49)]
            g.path('Key • compression spring',pts,.0063,'brass',n=6)
            g.rod('Key • rear pin',(x,.238,z),(x,.311,z),.035,'rubber',18)
            g.lathe('Key • fastener',(x,.303,z),(0,1,0),[(.063,0),(.064,.011),(.054,.016)],'steel',24)
            stud(x,.319,z,.028,'brass')
    for x in (.135,1.389):
        for z in (1.88,3.226):
            stud(x,.202,z,.046)
    g.text('Key block part number','KT  12 - B',(cx,.205,3.279),.042,'ivory',back=True)
    # Wiring terminating at the shared pivot, so the loom stays connected in motion.
    g.path('Hinge • cotton braid',[(-1.84,.055,1.91),(-1.739,.157,1.875),(-1.543,.204,1.842),
            (-1.147,.182,1.817),(-.801,.172,1.92),(-.563,.189,2.09)],.058,'rubber',smooth=True)
    colors = ('red','ochre','ivory','blue','teal','black','red')
    for i,col in enumerate(colors):
        z = 2.05+i*.113
        g.path('Key bank • harness',[(-.591,.183+(i%3)*.015,2.064+(i-3)*.008),
            (-.428+i*.032,.178,z-.051),(-.175,.192,z),(.066,.228,z)],.015,col,smooth=True)
        g.rod('Key bank • lug',(.005,.223,z),(.096,.223,z),.024,'brass',14)
    for i in range(4):
        g.path('Cradle • loom',[(-1.26+i*.018,.188,1.824),(-1.36+i*.044,.17,2.21),
            (-1.28+i*.052,.18,2.643),(-.937+i*.074,.184,2.888),
            (-.515+i*.032,.188,3.075),(-.5+i*.034,.224,3.239+i*.065),(-.63,.249,3.246+i*.065)],
               .016,colors[i+1],smooth=True)
    for z in (2.187,2.585):
        g.box('Loom • retainer',(-1.24,.215,z),(.435,.055,.078),'steel')
        for x in (-1.421,-1.059):
            stud(x,.243,z,.023)
    for x in (-1.469,-.977):
        g.box('Loom • clamp',(x,.208,1.843),(.064,.126,.22),'steel')
        stud(x,.271,1.92,.022)
    # Return lever and coin box hardware.
    g.box('Coin reject • yoke',(1.179,.208,3.871),(.49,.06,.169),'steel')
    g.rod('Refund • cam',(1.25,.149,3.87),(1.25,.334,3.87),.092,'brown')
    g.path('Refund • lever',[(1.25,.312,3.868),(1.129,.312,3.668),(.914,.312,3.672)],.028,'brass')
    for x in (1.002,1.363):
        stud(x,.24,3.87,.035)
    for z in (.329,1.297):
        g.box('Coin door • reinforcing angle',(.466,.117,z),(2.267,.062,.115),'inner')
        g.box('Coin door • rolled edge',(.466,.16,z+.051),(2.27,.051,.025),'steel')
        for x in (-.599,.166,1.514):
            stud(x,.149,z,.035)
    for x in (-.594,-.206,.176):
        for z in (.668,1.023):
            stud(x,.093,z,.028)
    g.box('Refund • chute hood',(.735,.286,.759),(.772,.039,.521),'steel')
    g.box('Refund • brace',(.735,.312,.755),(.681,.019,.297),'darksteel',.008)
    g.text('Refund • tag','반환구',(.735,.324,.755),.099,'ivory',back=True)
    for x in (.47,1.0):
        stud(x,.322,.755,.029)
    stud(1.444,.254,.839,.052,'brass')
