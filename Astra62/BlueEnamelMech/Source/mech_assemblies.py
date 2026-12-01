"""Hinge-centered modules for the Blue Enamel Mech blocking model."""

import math
from mech_geometry import (REST, TARGETS, Surface, V, X, Y, Z, box, chamfer_rect,
                           cheek, circle2d, drilled_plate, hose, inset, lathe,
                           link_web, pivot, plate, shaft)


class Bench:
    def __init__(self, col, tile, mats):
        self.col,self.tile,self.mats=col,tile,mats

    def part(self,name,shape,material,parent,priority=1.,tile=None):
        return shape.finish(name,self.mats[material],parent,self.col,tile or self.tile,priority)

    def pin(self,name,a,b,r,material,parent,priority=.82,segments=32):
        return self.part(name,shaft(a,b,r,segments),material,parent,priority)

    def block(self,name,pos,dims,material,parent,cut=.035,bevel=.008,priority=1.):
        return self.part(name,box(pos,dims,cut,bevel),material,parent,priority)

    def joint(self,name,p,parent,axis):
        return pivot(name,p,parent,self.col,axis)

    def hydraulic_line(self,name,points,r,parent,span):
        points=[V(p) for p in points]
        self.part(name+" | hose",hose(points,r),"rubber",parent,.73)
        for n,pos,adj in [("inlet",points[0],points[1]),("return",points[-1],points[-2])]:
            direction=(adj-pos).normalized()
            start=pos-direction*.018
            self.pin(name+" | "+n+" cross drilling",start-X*span,start+X*span,
                     r*1.54,"dark",parent,.78)
            self.pin(name+" | "+n+" union",start,pos+direction*.037,r*1.46,
                     "rim",parent,.85,6)

    def bearing(self,name,p,width,r,sign,parent,bolts=False):
        p=V(p)
        axis=X*sign
        half=width*.5
        core=width*.105
        profile=[(-core,r*.84),(-core+.008,r*.96),(-core+.016,r),
                 (core-.016,r),(core-.008,r*.96),(core,r*.84)]
        self.part(name+" | bored knuckle",lathe(p,axis,profile,bore=r*.50),"dark",parent)
        self.pin(name+" | continuous through axle",p-axis*(half+.032),p+axis*(half+.032),
                 r*.49,"rim",parent.parent,1.)
        for side,face in [(-1,"inner"),(1,"outer")]:
            end=p+axis*(side*half)
            d=axis*side
            self.part(name+" | "+face+" race",
                      lathe(end,d,[(-.012,r*.85),(.002,r*.88),(.016,r*.88),(.024,r*.80)],
                            bore=r*.51),"rim",parent,.88)
            self.pin(name+" | "+face+" axle retainer",end+d*.030,end+d*.043,
                     r*.55,"cast",parent.parent)
        if bolts:
            for k in range(4):
                angle=math.pi*.25+k*math.pi*.5
                q=p+axis*(half+.021)+(Y*math.cos(angle)+Z*math.sin(angle))*r*.706
                self.pin(name+f" | keeper {k+1}",q,q+axis*.012,r*.093,
                         "nickel",parent,.70,6)

    def mount(self,name,origin,eye,rig,r):
        a,b=V(origin),V(eye)
        span=.105+.49*r
        self.pin(name+" | bridge between load webs",a-X*span,a+X*span,r*.43,"dark",rig,.84)
        gap=.70*r+.018
        for side,label in [(-1,"inner"),(1,"outer")]:
            off=X*(side*gap)
            self.part(name+" | "+label+" fork ear",link_web(a+off,b+off,.032,
                      r*.62,r*.58,r*.405,r*.32,False),"cast",rig,.78)
        self.pin(name+" | clevis pin",b-X*(gap+.023),b+X*(gap+.023),r*.306,"rim",rig,.84)

    def actuator(self,name,a,b,base_parent,tip_parent,r):
        """Independent eyes are attached to the two moving links, never to each other."""
        a,b=V(a),V(b)
        length=(b-a).length
        base=pivot(name+" / base eye",a,base_parent,self.col)
        tip=pivot(name+" / rod eye",b,tip_parent,self.col)
        def carrier(label,pos,parent,target):
            driver=pivot(name+" / "+label,pos,parent,self.col)
            con=driver.constraints.new("DAMPED_TRACK")
            con.name="Aim along bore to opposite eye"
            con.track_axis='TRACK_Z'
            con.target=target
            return driver
        barrel=carrier("sleeve axis",a,base,tip)
        rod=carrier("rod axis",b,tip,base)
        stroke=r*.53
        self.part(name+" | bored barrel",lathe(a,Z,[
            (.045*length,r*.78),(.11*length,r),(.16*length,r),
            (.18*length,r*.9),(.48*length,r*.9),(.50*length,r),
            (.555*length,r),(.58*length,r*.82)],bore=stroke+.007),
            "cast",barrel)
        self.part(name+" | screw-in gland",lathe(a,Z,[
            (.53*length,r*1.03),(.545*length,r*1.09),(.585*length,r*1.09),
            (.60*length,r*.83)],segments=12,bore=stroke+.005),
            "bronze",barrel,.9)
        self.part(name+" | rod wiper",lathe(a,Z,[(.59*length,r*.80),(.616*length,r*.74)],
                  bore=stroke+.001),"rubber",barrel,.72)
        self.pin(name+" | polished sliding rod",b+Z*(length*.042),b+Z*(length*.62),
                 stroke,"chrome",rod,1.02)
        self.part(name+" | rod coupling",lathe(b,Z,[(.025*length,r*.67),(.09*length,r*.73),
                  (.115*length,r*.61)],segments=12),"rim",rod)
        for p,owner,eye in [(a,base,"base"),(b,tip,"rod")]:
            self.part(name+" | "+eye+" eye bushing",lathe(p,X,[
                      (-r*.67,r*.67),(-r*.59,r*.75),(r*.59,r*.75),(r*.67,r*.67)],
                      bore=r*.32),"dark",owner,.85)
        barrel["bore_depth_m"]=.616*length
        rod["rod_reach_m"]=.62*length
        TARGETS.append((barrel.name,rod.name,base.name,tip.name,length))


def spine_and_power(b,root):
    hip=V((0,.045,2.78))
    shape=[(-.34,-.192),(.34,-.192),(.49,-.119),(.586,-.096),
           (.586,.099),(.432,.167),(.255,.204),(-.255,.204),
           (-.432,.167),(-.586,.099),(-.586,-.096),(-.49,-.119)]
    b.part("Pelvis | cast transfer case",plate(hip,X,Z,shape,.40,.025),"cast",root)
    b.pin("Pelvis | transverse drive shaft",hip-X*.79,hip+X*.79,.107,"rim",root)
    cover=hip-Y*.209
    b.part("Pelvis | differential cover",lathe(cover,-Y,[(-.024,.152),(.007,.173),
           (.025,.173),(.047,.150),(.072,.112)]),"dark",root)
    b.part("Pelvis | input shaft cap",lathe(cover,-Y,[(.063,.082),(.087,.081),
           (.099,.063)],segments=12),"rim",root)
    for s,side in [(1,"L"),(-1,"R")]:
        p=hip+X*s*.41
        b.part(side+" pelvis | shouldered coupling",lathe(p,s*X,[
            (-.10,.151),(-.085,.188),(.042,.188),(.057,.161),(.105,.161)]),"dark",root)
        b.part(side+" pelvis | lower truss",cheek(p+Y*.06-Z*.08,
               V((s*.255,.095,3.17)),.12,.117,.082,False),"nickel",root)
    for z,r,h,mat,title in [(2.985,.32,.13,"dark","pedestal"),(3.055,.345,.067,"rim","thrust race"),
                             (3.105,.317,.072,"cast","rotating table")]:
        b.pin("Slew bearing | "+title,(0,.075,z-h/2),(0,.075,z+h/2),r,mat,root)
    return b.joint("Axis | waist slew",(0,.075,3.11),root,"Z")


CAB=V((0,-.545,3.89))
CAB_UP=V((0,.205,1)).normalized()
CAB_N=X.cross(CAB_UP)


def wind_outline(w,h):
    return [(-.62*w,-h),(.62*w,-h),(.82*w,-.81*h),(w,.45*h),
            (.89*w,.79*h),(.62*w,h),(-.62*w,h),(-.89*w,.79*h),
            (-w,.45*h),(-.82*w,-.81*h)]


def cab_ring(center,u,v,points):
    return [center+u*x+v*y for x,y in points]


def frame_and_power(b,torso):
    outer=wind_outline(.684,.645)
    front=cab_ring(CAB-CAB_N*.033,X,CAB_UP,outer)
    mid=cab_ring(V((0,-.12,3.91)),X,Z,wind_outline(.77,.696))
    rear=cab_ring(V((0,.48,3.92)),X,Z,wind_outline(.625,.595))
    inner=cab_ring(CAB-CAB_N*.033,X,CAB_UP,inset(outer,.042))
    inside_rear=cab_ring(V((0,.395,3.92)),X,Z,wind_outline(.562,.536))
    s=Surface()
    s.wrap([rear,mid,front])
    s.cap(rear[::-1])
    s.annulus(front,inner)
    s.wrap([inner,inside_rear])
    s.cap(inside_rear)
    b.part("Cabin | hollow monocoque",s,"dark",torso,1.0)
    for sign,side in [(1,"L"),(-1,"R")]:
        x=sign*.60
        b.part(side+" cabin | cradle horn",cheek((x*.76,.095,3.13),
               (x,.085,3.67),.13,.15,.112),"cast",torso)
        b.pin(side+" shoulder | drive spindle",(x,.095,4.29),(sign*.89,.095,4.29),
              .115,"rim",torso)
        b.part(side+" shoulder | fixed socket",lathe((sign*.74,.095,4.29),sign*X,
               [(-.14,.18),(-.075,.27),(.045,.27),(.085,.235)],bore=.137),"cast",torso)
        b.part(side+" shoulder | concentric reduction case",lathe((sign*.815,.095,4.29),sign*X,
               [(-.012,.207),(.002,.226),(.042,.226),(.068,.185)],segments=16,bore=.121),
               "dark",torso)
        b.part(side+" cabin | sill rail",hose([(sign*.30,-.26,3.25),(sign*.48,-.25,3.23),
               (sign*.61,-.12,3.31),(sign*.63,.19,3.53)],.038),"rim",torso,.83)
    # Rear power cassette is supported on the same rotating frame as the cockpit.
    b.block("Power unit | radiator case",(0,.60,3.97),(.88,.31,.77),"dark",torso,.11,.022)
    for i in range(9):
        z=3.67+i*.072
        b.block(f"Power unit | heat-exchanger fin {i+1:02d}",(0,.771,z),
                (.76,.12,.029),"nickel",torso,.039,.005,.69)
    for sign,side in [(1,"L"),(-1,"R")]:
        b.block(side+" power unit | radiator upright",(sign*.43,.755,3.96),
                (.082,.13,.81),"cast",torso,.023,.008)
        p=V((sign*.53,.48,3.51))
        b.part(side+" power unit | accumulator",lathe(p,Z,[
            (0,.063),(.03,.092),(.069,.102),(.49,.102),(.535,.085),(.558,.046)]),
            "cast",torso)
        for j,z in enumerate((.12,.42)):
            b.part(side+f" accumulator | clamp {j+1}",lathe(p,Z,[(z,.105),(z+.029,.105)],
                   bore=.100),"rim",torso,.77)
        b.part(side+" power unit | return line",hose([p+Z*.56,
               p+Z*.62+Y*.023,V((sign*.45,.68,4.17)),V((sign*.32,.69,4.29))],.024),
               "rubber",torso,.76)
    b.block("Power unit | lower manifold",(0,.49,3.46),(.64,.30,.15),"cast",torso,.06,.012)


def strap(points,width,thickness):
    s=Surface()
    rings=[]
    for p in points:
        c=V(p)
        rings.append([c-X*width/2-Y*thickness/2,c+X*width/2-Y*thickness/2,
                      c+X*width/2+Y*thickness/2,c-X*width/2+Y*thickness/2])
    s.wrap(rings[::-1])
    s.cap(rings[0])
    s.cap(rings[-1][::-1])
    return s


def cockpit(b,torso):
    arm=wind_outline(.684,.645)
    opening=inset(arm,.068)
    hatch=b.joint("Axis | canopy top hinge",CAB+CAB_UP*.63-CAB_N*.024,torso,"X")
    b.part("Canopy | chipped enamel retainer",plate(CAB,X,CAB_UP,arm,.067,.010,opening),
           "paint",hatch,1.,1001)
    rubber=inset(opening,-.007)
    b.part("Canopy | glazing gasket",plate(CAB+CAB_N*.013,X,CAB_UP,rubber,.032,.003,
           inset(opening,.012)),"rubber",hatch,.83)
    b.part("Canopy | 14 mm clear tempered pane",plate(CAB+CAB_N*.011,X,CAB_UP,
           inset(opening,.003),.014,.002),"glass",hatch,.80)
    for i,(x,length,parent) in enumerate([(-.27,.14,torso),(-.10,.17,hatch),(.10,.17,hatch),(.27,.14,torso)]):
        p=REST[hatch.name]+X*x
        b.pin(f"Canopy | hinge knuckle {i+1}",p-X*length/2,p+X*length/2,.037,
              "rim" if parent==hatch else "dark",parent)
    for sign,side in [(1,"L"),(-1,"R")]:
        p=CAB+X*(sign*.27)-CAB_UP*.622+CAB_N*.042
        b.part(side+" canopy | latch foot",plate(p,X,CAB_UP,chamfer_rect(.057,.077,.014),
               .047,.005),"cast",hatch)
        b.pin(side+" canopy | latch roller",p-X*.061+CAB_N*.029,p+X*.061+CAB_N*.029,
              .024,"rim",hatch)
    # The seat, instruments and controls occupy real space behind the closed pane.
    b.block("Pilot seat | pedestal",(0,.018,3.36),(.44,.44,.16),"inside",torso,.06,.014)
    b.block("Pilot seat | seat cushion",(0,-.025,3.48),(.51,.44,.113),"seat",torso,.085,.026)
    lean=V((0,.12,1)).normalized()
    for label,c,w,h in [("lumbar",(0,.155,3.68),.253,.155),
                        ("shoulder",(0,.185,3.96),.253,.174),
                        ("head restraint",(0,.211,4.207),.157,.104)]:
        b.part("Pilot seat | "+label,plate(c,X,lean,chamfer_rect(w,h,.046),.117,.022),
               "seat",torso,1.05)
    for sign,side in [(1,"L"),(-1,"R")]:
        b.part(side+" seat | shoulder harness",strap([
            (sign*.149,.163,4.129),(sign*.155,.103,4.109),(sign*.143,.091,3.96),
            (sign*.117,.069,3.79),(sign*.093,.061,3.66),(sign*.052,-.004,3.545)],.043,.012),
            "belt",torso,1.08)
        b.block(side+" seat | armrest",(sign*.292,-.019,3.627),(.088,.288,.080),
                "seat",torso,.028,.015)
        p=V((sign*.29,-.132,3.659))
        tip=p+V((sign*.011,-.029,.133))
        b.pin(side+" controls | gaiter",p,p+Z*.049,.044,"rubber",torso)
        b.pin(side+" controls | stick",p+Z*.025,tip,.016,"rim",torso)
        b.part(side+" controls | hand grip",lathe(tip-Z*.028,Z,[(0,.023),(.017,.029),
               (.057,.028),(.069,.019)]),"rubber",torso)
    b.block("Harness | lap buckle",(0,-.020,3.554),(.085,.037,.054),"rim",torso,.01,.006)
    panel=V((0,-.369,3.407))
    pv=V((0,.87,.49)).normalized()
    pn=X.cross(pv)
    b.part("Dashboard | instrument binnacle",plate(panel,X,pv,chamfer_rect(.293,.099,.034),
           .087,.012),"inside",torso,1.12)
    b.part("Dashboard | glass screen",plate(panel+pn*.049,X,pv,chamfer_rect(.109,.056,.008),
           .015,.003),"scope",torso,1.12)
    for i in range(3):
        q=panel+pn*.058-X*(.036+i*.014)+pv*(.029-i*.021)
        b.part(f"Dashboard | readout {i+1}",plate(q,X,pv,chamfer_rect(.047+i*.012,.0035,.002),
               .002,.0004),"display",torso)
    for sign,side in [(-1,"R"),(1,"L")]:
        q=panel+X*(sign*.198)+pn*.045
        b.pin(side+" dash | gauge bezel",q,q+pn*.015,.047,"rim",torso)
        b.pin(side+" dash | dial glass",q+pn*.014,q+pn*.018,.038,"scope",torso)
        b.pin(side+" dash | dial needle",q+pn*.020,q+pn*.020+X*.017+pv*.016,
              .0026,"lamp",torso,.9,8)
        p=V((sign*.37,-.28,4.341))
        b.block(side+" cabin | lamp bracket",p+Z*.077,(.102,.094,.145),"inside",torso,.016,.004)
        b.block(side+" cabin | overhead lamp",p,(.088,.098,.031),"lamp",torso,.012,.003)


def sensor(b,torso):
    q=V((0,.036,4.60))
    t=b.joint("Axis | sensor azimuth",q,torso,"Z")
    b.part("Sensor | turret turntable",lathe(q,Z,[(-.063,.196),(-.035,.214),(.021,.214),
           (.038,.172),(.067,.153)]),"rim",t)
    p=V((0,-.030,4.758))
    b.part("Sensor | optical bar",plate(p,X,Z,chamfer_rect(.337,.102,.047),
           .343,.016),"cast",t)
    b.block("Sensor | protective brow",(0,-.023,4.863),(.709,.402,.056),"nickel",t,.076,.014)
    for j,(x,r) in enumerate([(-.192,.052),(0,.083),(.192,.058)]):
        q=V((x,-.192,4.754))
        b.part(f"Optic {j+1} | lens barrel",lathe(q,-Y,[(-.012,r*.91),(0,r*1.14),
               (.066,r*1.14),(.079,r*.97)],bore=r*.78),"dark",t)
        b.part(f"Optic {j+1} | convex objective",lathe(q,-Y,[
               (.039,r*.77),(.055,r*.77),(.064,r*.67),(.071,r*.44),(.073,r*.13)]),
               "scope",t,1.12)


def shoulder_shell():
    def xyz(u,v,inside):
        angle=math.radians(-56+137*u)
        w=2*v-1
        return V((1.055+(.509-.032*inside)*math.sin(angle)*(1-.09*w*w),
                  .095+w*(.41-.039*(2*u-1)**2),
                  4.28+(.425-.033*inside)*math.cos(angle)-.108*w*w-.010*inside))
    def grid(k):
        return [[xyz(i/20,j/8,k) for i in range(21)] for j in range(9)]
    def boundary(g):
        return g[0]+[r[-1] for r in g[1:]]+g[-1][-2::-1]+[r[0] for r in g[-2:0:-1]]
    outer,inner=grid(0),grid(1)
    mesh=Surface()
    mesh.wrap(outer,True,False,4)
    mesh.wrap(inner[::-1],True,False,4)
    mesh.wrap([boundary(inner),boundary(outer)])
    return mesh,xyz


def arms(b,torso,sign):
    side="L" if sign>0 else "R"
    a=V((sign*1.060,.095,4.29))
    e=V((sign*1.362,.049,3.395))
    w=V((sign*1.515,-.212,2.706))
    upper=b.joint(side+" axis | shoulder pitch",a,torso,"X")
    lower=b.joint(side+" axis | elbow pitch",e,upper,"X")
    palm=b.joint(side+" axis | wrist pitch",w,lower,"X")
    for name,p,width,r,rig in [("shoulder",a,.445,.239,upper),
                               ("elbow",e,.477,.158,lower),("wrist",w,.332,.102,palm)]:
        b.bearing(side+" "+name,p,width,r,sign,rig,name!="wrist")
    for suffix,s in [("inboard",-1),("outboard",1)]:
        d=X*sign*s
        b.part(side+" humerus | "+suffix+" web",link_web(a+d*.158,e+d*.191,
               .068,.177,.128,.120,.081),"cast",upper)
        b.part(side+" forearm | "+suffix+" web",link_web(e+d*.097,w+d*.118,
               .067,.143,.094,.081,.052),"nickel",lower)
    for name,p0,p1,rig,rad in [("upper arm",a,e,upper,.115),("forearm",e,w,lower,.085)]:
        c=p0.lerp(p1,.47)+Y*.096
        b.pin(side+" "+name+" | inner spacer",c-X*.152,c+X*.152,rad*.59,"dark",rig)
        b.hydraulic_line(side+" "+name,[p0.lerp(p1,.13)+Y*.100,
               p0.lerp(p1,.28)+Y*.216,p0.lerp(p1,.67)+Y*.204,p0.lerp(p1,.85)+Y*.105],
               .019 if name=="upper arm" else .017,rig,.172 if name=="upper arm" else .121)
    aa=a.lerp(e,.15)-Y*.19
    ab=e.lerp(w,.16)-Y*.18
    b.mount(side+" elbow ram base",a.lerp(e,.15),aa,upper,.095)
    b.mount(side+" elbow ram lever",e.lerp(w,.16),ab,lower,.095)
    b.actuator(side+" elbow ram",aa,ab,upper,lower,.095)
    aa=e.lerp(w,.20)-Y*.14
    ab=w-Y*.143-Z*.093
    b.mount(side+" wrist ram base",e.lerp(w,.20),aa,lower,.065)
    b.mount(side+" wrist ram lever",w-Z*.092,ab,palm,.065)
    b.actuator(side+" wrist ram",aa,ab,lower,palm,.065)
    b.block(side+" claw | gearbox",w-Z*.122,(.348,.235,.183),"cast",palm,.050,.019)
    for j,dy in enumerate((-.095,.095)):
        center=w-Z*.188+Y*dy
        cut=chamfer_rect(.185,.082,.025)
        b.part(side+f" claw | gearbox cheek {j+1}",drilled_plate(
               lambda x,y,z:center+X*x+Z*y-Y*z,cut,
               [circle2d(-.117,-.017,.037),circle2d(.117,-.017,.037)],.027,.005),
               "dark",palm)
    for s,label in [(-1,"A"),(1,"B")]:
        jp=w+X*(s*.117)-Z*.205
        jaw=b.joint(side+" axis | jaw "+label,jp,palm,"Y")
        # Two opposed forged fingers taper back towards the grasp centre.
        coords=[(-.057,.044),(-.045,-.089),(.073,-.190),(.010,-.326),
                (.029,-.369),(.158,-.234),(.178,-.147),(.128,-.072),(.056,.059)]
        coords=[(s*x,z) for x,z in coords]
        if s<0:
            coords.reverse()
        b.part(side+" claw | finger "+label,drilled_plate(lambda x,y,z:jp+X*x+Z*y-Y*z,
               coords,[circle2d(0,0,.027)],.135,.003),"nickel",jaw)
        b.pin(side+" claw | hinge "+label,jp-Y*.114,jp+Y*.114,.026,"rim",palm)
        b.pin(side+" claw | pin face "+label,jp-Y*.118,jp-Y*.108,.040,"nickel",palm)
    if sign>0:
        shell,point=shoulder_shell()
        b.part("L shoulder | arched enamel guard",shell,"paint",upper,1.,1001)
        for j,(u,v) in enumerate([(.23,.085),(.72,.065),(.23,.915),(.72,.935)]):
            p=point(u,v,0)
            du=point(u+.001,v,0)-point(u-.001,v,0)
            dv=point(u,v+.001,0)-point(u,v-.001,0)
            n=du.cross(dv).normalized()
            b.pin(f"L shoulder guard | fixing {j+1}",p-n*.013,p+n*.012,.025,"rim",upper,.80,6)
        for j,dy in enumerate((-.195,.195)):
            q=a+Y*dy
            b.part(f"L shoulder guard | standoff {j+1}",
                   cheek(q+Z*.102,q+Z*.333,.108,.078,.066,False),"dark",upper)


def foot(b,ank,ankle,sign,side):
    a=ank
    b.block(side+" foot | midsole",(a.x,a.y-.013,.113),(.602,.648,.186),
            "dark",ankle,.107,.022)
    b.block(side+" foot | heel pad",(a.x,a.y+.239,.046),(.586,.283,.092),
            "rubber",ankle,.050,.010)
    b.block(side+" foot | heel casting",(a.x,a.y+.222,.155),(.614,.313,.139),
            "cast",ankle,.064,.015)
    for s,label in [(-1,"inner"),(1,"outer")]:
        q=V((a.x+s*sign*.165,a.y-.429,0))
        b.block(side+" toe "+label+" | sole",q+Z*.040,(.302,.552,.080),
                "rubber",ankle,.057,.009)
        rings=[]
        for z,halfx,halfy,shift in [(.066,.154,.281,0),(.095,.160,.286,0),
                                    (.186,.159,.261,.013),(.253,.129,.194,.035)]:
            rings.append(cab_ring(q+Z*z+Y*shift,X,Y,chamfer_rect(halfx,halfy,.055)))
        shell=Surface()
        shell.wrap(rings)
        shell.cap(rings[0][::-1])
        shell.cap(rings[-1])
        b.part(side+" toe "+label+" | ground shoe",shell,"nickel",ankle)
        x=a.x+s*sign*.211
        b.part(side+" ankle fork | "+label,link_web((x,a.y+.04,.168),
               (x,a.y,a.z),.086,.138,.128,.044,.075,False),"cast",ankle)
    p=V((a.x,a.y-.209,.188))
    b.pin(side+" foot | toe through pin",p-X*.306,p+X*.306,.051,"rim",ankle)


def legs(b,root,sign):
    side="L" if sign>0 else "R"
    hip=V((sign*.667,.045,2.78))
    knee=V((sign*.802,-.185+sign*.043,1.536))
    ank=V((sign*.914,.075+sign*.090,.443))
    thigh=b.joint(side+" axis | hip pitch",hip,root,"X")
    shin=b.joint(side+" axis | knee pitch",knee,thigh,"X")
    ankle=b.joint(side+" axis | ankle pitch",ank,shin,"X")
    for title,p,width,r,parent in [("hip",hip,.435,.224,thigh),("knee",knee,.515,.185,shin),
                                   ("ankle",ank,.535,.146,ankle)]:
        b.bearing(side+" "+title,p,width,r,sign,parent,title!="ankle")
    for s,label in [(-1,"inboard"),(1,"outboard")]:
        d=X*s*sign
        b.part(side+" thigh | "+label+" load web",link_web(hip+d*.16,
               knee+d*.205,.082,.183,.151,.113,.094),"cast",thigh)
        b.part(side+" shank | "+label+" load web",link_web(knee+d*.101,
               ank+d*.102,.072,.162,.128,.094,.075),"nickel",shin)
    for name,p0,p1,rig in [("thigh",hip,knee,thigh),("shank",knee,ank,shin)]:
        q=p0.lerp(p1,.48)+Y*.110
        b.pin(side+" "+name+" | web spacer",q-X*.168,q+X*.168,.077,"dark",rig)
        b.hydraulic_line(side+" "+name,[p0.lerp(p1,.15)+Y*.11,
               p0.lerp(p1,.30)+Y*.205,p0.lerp(p1,.72)+Y*.204,p0.lerp(p1,.84)+Y*.10],
               .025,rig,.187 if name=="thigh" else .115)
    aa=hip-Y*.222+Z*.055
    ab=hip.lerp(knee,.84)-Y*.182
    b.mount(side+" hip ram base",hip,aa,root,.126)
    b.mount(side+" hip ram lever",hip.lerp(knee,.84),ab,thigh,.126)
    b.actuator(side+" hip ram",aa,ab,root,thigh,.126)
    aa=hip.lerp(knee,.85)+Y*.208
    ab=knee.lerp(ank,.73)+Y*.198
    b.mount(side+" knee ram base",hip.lerp(knee,.85),aa,thigh,.104)
    b.mount(side+" knee ram lever",knee.lerp(ank,.73),ab,shin,.104)
    b.actuator(side+" knee ram",aa,ab,thigh,shin,.104)
    aa=knee.lerp(ank,.16)-Y*.184
    ab=ank-Y*.201-Z*.082
    b.mount(side+" ankle ram base",knee.lerp(ank,.16),aa,shin,.103)
    b.mount(side+" ankle ram lever",ank-Z*.082,ab,ankle,.103)
    b.actuator(side+" ankle ram",aa,ab,shin,ankle,.103)
    foot(b,ank,ankle,sign,side)
    if sign<0:
        v=(knee-ank).normalized()
        u=(X-v*X.dot(v)).normalized()
        n=u.cross(v)
        p=knee.lerp(ank,.50)+n*.299
        outline=[(-.138,-.439),(.122,-.439),(.157,-.395),(.223,.318),(.192,.420),
                 (.133,.451),(-.135,.451),(-.214,.390),(-.212,.290),(-.167,-.361)]
        b.part("R shank | tapered enamel guard",plate(p,u,v,outline,.056,.017),
               "paint",shin,1.,1001)
        for j,(x,y) in enumerate([(-.153,.333),(.157,.329),(-.110,-.355),(.105,-.355)]):
            q=p+u*x+v*y
            b.pin(f"R shank guard | fixing {j+1}",q+n*.024,q+n*.040,.021,"rim",shin,.80,6)
        for j,f in enumerate((.22,.77)):
            q=knee.lerp(ank,f)
            b.block(f"R shank guard | bridge {j+1}",q+n*.199,(.326,.195,.062),
                    "dark",shin,.016,.006)
