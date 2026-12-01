"""Hip rotary housings, forked upper-leg forgings and forward ram fittings."""

import math

from mech_geometry import REST, Surface, V, X, Y, Z, axes, circle2d, drilled_plate, hose, lathe
from refine_shoulder import socket_screw


class LegFrame:
    def __init__(self, hip, knee):
        self.hip, self.knee = hip, knee
        self.delta = knee-hip
        yz = V((0, self.delta.y, self.delta.z))
        self.span = yz.length
        self.down = yz.normalized()
        self.front = self.down.cross(X)

    def point(self, fore, station, side=0.):
        # The bores remain transverse while the two forged arms splay out towards the knee.
        return self.hip+self.delta*(station/self.span)+self.front*fore+X*side

    def profile(self, point):
        return (point-self.hip).dot(self.front), (point-self.hip).dot(self.down)


def arc(center, radius, start, end, steps=22):
    u,v = center
    return [(u+radius*math.cos(start+(end-start)*i/steps),
             v+radius*math.sin(start+(end-start)*i/steps)) for i in range(steps+1)]


def finished_web(point, outline, holes, depth, bevel):
    mesh = drilled_plate(point, outline, holes, depth, bevel)
    # Curved edge walls carry a continuous cast highlight. The milled sides stay flat.
    for i,chart in enumerate(mesh.groups):
        if chart < mesh.chart_count-2:
            mesh.smooth[i] = True
    return mesh


def upper_web(frame, offset):
    span = frame.span
    joint = (-.010,.70*span)
    outline = (arc((0,0),.213,math.pi,math.tau)+
               [(.208,.091*span),(.190,.157*span),(.158,.240*span),(.118,.329*span),
                (.083,.444*span),(.067,.548*span),(.068,.602*span),(.089,.656*span)] +
               arc(joint,.108,0,math.pi)+
               [(-.118,.628*span),(-.127,.552*span),(-.150,.450*span),(-.173,.363*span),
                (-.193,.313*span),(-.198,.262*span),(-.191,.205*span),(-.208,.133*span)])
    window = [(-.033,.181*span),(.030,.184*span),(.071,.213*span),(.071,.251*span),
              (.035,.340*span),(.010,.455*span),(.010,.526*span),(.021,.566*span),
              (.005,.588*span),(-.019,.592*span),(-.047,.570*span),(-.076,.504*span),
              (-.111,.391*span),(-.124,.343*span),(-.110,.317*span),(-.080,.298*span),
              (-.068,.276*span),(-.069,.237*span),(-.061,.203*span)]
    holes = [circle2d(0,0,.149,64),circle2d(*joint,.0615,40),
             circle2d(-.142,.268*span,.030,32),window]
    def point(u,v,h):
        side = .143+.013*min(1.,max(0.,v/(.70*span)))
        # Flare the front lips of the two forgings away from the wide upper ram.
        # The rear pads and distal cross-pin lands stay on their register planes.
        fade = max(0., min(1., (.64-v/span)/.32))
        side += fade*(.014+.300*max(0., u+.011))
        return frame.point(u,v,offset*side+h)
    return finished_web(point,outline,holes,.064,.0045)


def knee_fork(frame, offset, rod_eye):
    span = frame.span
    top = (-.010,.70*span)
    u,d = frame.profile(rod_eye)
    outline = (arc(top,.105,math.pi,math.tau)+
               [(.106,.729*span),(.123,.752*span),(u-.024,d-.070)]+
               arc((u,d),.069,-math.pi*.5,math.pi*.5,22)+
               [(u-.044,d+.069),(.130,.940*span),(.135,.972*span)]+
               arc((0,span),.141,0,math.pi)+
               [(-.137,.960*span),(-.121,.925*span),(-.101,.895*span),(-.095,.861*span),
                (-.101,.815*span),(-.117,.760*span)])
    opening = [(-.017,.770*span),(.020,.772*span),(.065,.809*span),(.082,.843*span),
               (.075,.866*span),(.049,.889*span),(.013,.896*span),(-.024,.887*span),
               (-.044,.869*span),(-.048,.840*span),(-.047,.800*span),(-.037,.780*span)]
    holes = [circle2d(*top,.0635,40),circle2d(0,span,.105,52),circle2d(u,d,.0404,40),opening]
    def point(fore,v,h):
        t = max(0.,min(1.,(v/span-.70)/.30))
        width = .216-.003*t
        return frame.point(fore,v,offset*width+h)
    return finished_web(point,outline,holes,.054,.0035)


def eyebrow(hip, sign):
    """Arched guard relieved at the front to clear the ram over its working stroke."""
    outer,inner = [],[]
    for j in range(38):
        angle = math.radians(-28+182*j/37)
        fade = max(0.,min(1.,(math.radians(61)-angle)/math.radians(40)))
        fade = fade*fade*(3-2*fade)
        start = -.104+.291*fade
        out,back = [],[]
        for k in range(9):
            f = k/8
            axial = start+(.220-start)*f
            t = angle+math.radians(4.5)*(1-f)*fade
            radius = .275 + .010*math.sin(math.pi*f) + .004*math.cos(t-.9)
            radial = -Y*math.cos(t)+Z*math.sin(t)
            p = hip+X*(axial*sign)
            out.append(p+radial*radius)
            back.append(p+radial*(radius-.023))
        outer.append(out)
        inner.append(back)
    if sign<0:
        outer,inner=outer[::-1],inner[::-1]
    def border(g):
        return g[0]+[row[-1] for row in g[1:]]+g[-1][-2::-1]+[row[0] for row in g[-2:0:-1]]
    s=Surface()
    s.wrap(outer,True,False)
    s.wrap(inner[::-1],True,False)
    s.wrap([border(inner),border(outer)])
    return s


def axle_end(hip,axis):
    u,v,d = axes(axis)
    s=Surface()
    sections=[(.235,.100),(.256,.106),(.262,.126),(.270,.146),(.281,.153),(.312,.153),
              (.317,.149),(.331,.149),(.345,.143),(.351,.131),(.351,.089),(.348,.085),
              (.348,.059),(.344,.052),(.331,.049)]
    rings=[[hip+d*z+(u*math.cos(i*math.tau/80)+v*math.sin(i*math.tau/80))*r
            for i in range(80)] for z,r in sections]
    s.wrap(rings,True)
    s.cap(rings[0][::-1])
    s.cap(rings[-1])
    return s


def hip_gearcase(part,hip,sign,thigh,root):
    ax=X*sign
    def turned(label,direction,profile,bore,mat,rig,detail=1.):
        return part(label,lathe(hip,direction,profile,72,bore),mat,rig,detail)
    # The existing through axle and pelvis coupling remain on the stationary side.
    turned("stationary input ring",-ax,[(.150,.171),(.173,.189),(.188,.204),(.204,.204),
           (.211,.189),(.219,.185)],.1108,"dark",root)
    turned("inboard race retaining flange",-ax,[(.186,.205),(.191,.228),(.207,.228),
           (.214,.215)],.176,"nickel",root)
    turned("inboard rotary register",-ax,[(.112,.139),(.123,.148),(.174,.148),(.178,.222),
           (.184,.229),(.190,.227)],.111,"cast",thigh)
    # A split rear saddle leaves the forward axle quadrant open for the top eye.
    limit=math.radians(104)
    saddle=arc((0,0),.147,-limit,limit,46)+arc((0,0),.112,limit,-limit,46)
    journal=finished_web(lambda y,z,h:hip+Y*y+Z*z+X*h,saddle,[],.244,.002)
    part("split rear journal saddle",journal,"dark",thigh)
    turned("outboard cast bell",ax,[(.112,.140),(.120,.148),(.173,.148),(.176,.242),
           (.186,.271),(.197,.283),(.225,.283),(.239,.278),(.247,.266)],.112,"cast",thigh,1.10)
    turned("round cover joint",ax,[(.243,.267),(.247,.274),(.252,.273)],.131,"dark",thigh)
    u,v,_ = axes(ax)
    def radius(t):
        # Six raised fastener lands interrupt the otherwise round casting perimeter.
        land=(.5+.5*math.cos(6*t-.33))**5
        return .275+.009*land
    def ring(t,r):
        return (r*math.cos(t),r*math.sin(t))
    outline=[ring(t,radius(t)) for t in [i*math.tau/96 for i in range(96)]]
    centers=[ring(.055+i*math.tau/6,.248) for i in range(6)]
    holes=[circle2d(0,0,.170,64)]+[circle2d(a,c,.0120,24) for a,c in centers]
    face=hip+ax*.262
    cover=finished_web(lambda a,c,h:face+u*a+v*c+ax*h,outline,holes,.024,.0026)
    part("six-bolt service annulus",cover,"cast",thigh,1.12)
    for j,(a,c) in enumerate(centers,1):
        p=face+u*a+v*c+ax*.013
        part(f"hip cover keeper {j}",socket_screw(p,ax,.016),"dark",thigh,.83)
    turned("outer reduction bearing lip",ax,[(.235,.161),(.247,.167),(.266,.167),(.271,.176),
           (.277,.175),(.283,.165)],.144,"rim",thigh)
    turned("outboard dust seal",ax,[(.264,.154),(.275,.157),(.281,.154),(.284,.149)],
           .133,"rubber",thigh,.87)
    part("dished hip axle end",axle_end(hip,ax),"nickel",root,1.11)
    part("relieved arched hip guard",eyebrow(hip,sign),"cast",thigh,1.08)


def hydraulic_fittings(ctx,part,side):
    name=side+" hip ram / "
    high,low=REST[name+"base eye"],REST[name+"rod eye"]
    span=(low-high).length
    sleeve,rod=ctx.obj(name+"sleeve axis"),ctx.obj(name+"rod axis")
    # The pressure housing and lower chrome rod keep their original driver meshes.
    # This ground sleeve fits around the reduced middle diameter of the pressure housing.
    part("ground pressure sleeve",lathe(high,Z,[(.181*span,.116),(.188*span,.120),
         (.202*span,.121),(.460*span,.121),(.475*span,.120),(.479*span,.116)],
         72,bore=.1144),"chrome",sleeve,1.10)
    part("sleeve shoulder band",lathe(high,Z,[(.136*span,.128),(.143*span,.133),
         (.159*span,.133),(.169*span,.127)],64,bore=.1253),"cast",sleeve)
    outline=[(.137+.010*(.5+.5*math.cos(a*4))**.75)*V((math.cos(a),math.sin(a)))
             for a in [math.tau*i/64 for i in range(64)]]
    guard=drilled_plate(lambda x,y,h:high+X*x+Y*y+Z*(.231*span+h),
                        [tuple(p) for p in outline],[circle2d(0,0,.1225,64)],.031,.0026)
    part("cast upper guide saddle",guard,"cast",sleeve,1.04)
    part("gland compression shoulder",lathe(high,Z,[(.493*span,.127),(.501*span,.135),
         (.515*span,.138),(.523*span,.135)],64,bore=.124),"nickel",sleeve)
    part("rod-end wrench collar",lathe(low,Z,[(.052*span,.089),(.060*span,.099),
         (.068*span,.105),(.091*span,.105),(.101*span,.099),(.107*span,.090)],
         12,bore=.085),"nickel",rod,1.04)
    part("rod-end polished lip",lathe(low,Z,[(.106*span,.081),(.110*span,.091),
         (.120*span,.091),(.126*span,.078)],64,bore=.0687),"rim",rod)


def build(ctx):
    bench=ctx.bench
    for side,sign in (("L",1),("R",-1)):
        thigh=ctx.obj(side+" axis | hip pitch")
        root=thigh.parent
        knee=REST[side+" axis | knee pitch"]
        hip=REST[thigh.name]
        frame=LegFrame(hip,knee)
        span=frame.span
        ctx.remove(*(side+" hip | "+name for name in ("bored knuckle","inner race","outer race",
                   "inner axle retainer","outer axle retainer","keeper 1","keeper 2","keeper 3","keeper 4")),
                   *(side+" thigh | "+name for name in ("inboard load web","outboard load web",
                   "web spacer","hose","inlet cross drilling","inlet union","return cross drilling","return union")))

        def part(label,shape,mat,owner=thigh,detail=1.):
            return bench.part("Thigh detail | "+side+" "+label,shape,mat,owner,detail)

        hip_gearcase(part,hip,sign,thigh,root)
        eye=REST[side+" hip ram / rod eye"]
        cross=frame.point(-.010,.70*span)
        rear=frame.point(-.142,.268*span)
        for label,direction in [("inboard",-sign),("outboard",sign)]:
            axis=X*direction
            part(label+" windowed upper forging",upper_web(frame,direction),"cast",thigh,1.11)
            part(label+" three-eye lower clevis",knee_fork(frame,direction,eye),"nickel",thigh,1.11)
            part(label+" knee fork bushing",lathe(knee,axis,[(.185,.103),(.239,.103),
                 (.241,.113),(.244,.113)],56,bore=.0927),"rim",thigh,.95)
            part(label+" clevis shoulder bush",lathe(cross,axis,[(.187,.0627),(.240,.0627),
                 (.242,.077),(.247,.078),(.250,.072)],48,bore=.0592),"rim",thigh,.95)
            part(label+" rod-eye cross pin extension",lathe(eye,axis,[(.116,.0375),(.239,.0375),
                 (.241,.049),(.249,.051),(.253,.046)],48),"rim",thigh,.94)
            part(label+" rod-eye lock screw",socket_screw(eye+axis*.255,axis,.016),"dark",thigh,.86)
        part("clevis through pin",lathe(cross,X*sign,[(-.253,.056),(-.249,.059),(.248,.059),
             (.252,.066),(.261,.066),(.266,.060)],52),"rim",thigh)
        part("clevis spindle plug",socket_screw(cross+X*(sign*.266),X*sign,.022),"dark",thigh,.90)
        part("upper web tie tube",lathe(rear,X*sign,[(-.144,.045),(-.136,.048),(.136,.048),
             (.144,.045)],44,bore=.026),"dark",thigh)
        part("web tie bolt",lathe(rear,X*sign,[(-.187,.026),(.180,.026),(.184,.039),
             (.196,.039),(.202,.033)],12),"nickel",thigh,.92)
        hydraulic_fittings(ctx,part,side)

        # A flexible return is kept on the inboard side of the otherwise open frame.
        start=frame.point(-.221,.133*span,-sign*.150)
        end=frame.point(-.151,.842*span,-sign*.140)
        points=[start,frame.point(-.252,.159*span,-sign*.149),
                frame.point(-.277,.243*span,-sign*.155),frame.point(-.258,.359*span,-sign*.157),
                frame.point(-.215,.486*span,-sign*.152),frame.point(-.180,.625*span,-sign*.147),
                frame.point(-.166,.781*span,-sign*.142),end]
        part("inboard return hose",hose(points,.0195,18,6),"rubber",thigh,.90)
        for tag,p,near in [("upper",start,points[1]),("lower",end,points[-2])]:
            direction=(near-p).normalized()
            part(tag+" hose fitting",lathe(p,direction,[(-.014,.025),(-.004,.029),
                 (.024,.029),(.032,.023)],6,bore=.016,smooth=False),"nickel",thigh,.9)
            part(tag+" swaged ferrule",lathe(p,direction,[(.026,.0205),(.032,.023),
                 (.053,.023),(.057,.021)],36,bore=.0183),"dark",thigh,.87)
