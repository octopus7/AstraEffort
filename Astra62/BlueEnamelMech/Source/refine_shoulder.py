"""Refine the painted shoulder in a copy of the saved mechanical blockout."""

import json
import math
import sys
from pathlib import Path

import bpy

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(SOURCE))
from mech_assemblies import Bench
from mech_geometry import (PARTS, REST, TARGETS, Surface, V, X, Y, Z, axes,
                           circle2d, collection, drilled_plate, hose, lathe,
                           link_web, pivot)
from mech_materials import attach_masks, basic
from projection_uv import TILES, make_masks, pack
from build_mech import aim, camera, light


# Close-up in the original reference occupies columns 864..1535.
SIZE = (672, 1024)
PX_M = 724.
YAW, ELEVATION = map(math.radians, (32., 23.))
RIGHT = V((math.cos(YAW), math.sin(YAW), 0))
SIGHT = V((math.sin(YAW)*math.cos(ELEVATION), -math.cos(YAW)*math.cos(ELEVATION),
           math.sin(ELEVATION)))
UP = SIGHT.cross(RIGHT)
AXIS = V((1.060, .095, 4.290))
CAP = V((1.428, AXIS.y, AXIS.z))
ELBOW = V((1.362, .049, 3.395))
WRIST = V((1.515, -.212, 2.706))
CAP_PIXEL = (542., 454.)
TILE = 1006
RAM = "L elbow ram"


def at_depth(px, py, y):
    """Reconstruct a cross-section on its measured fore/aft station."""
    dy = y-CAP.y
    dx = ((px-CAP_PIXEL[0])/PX_M-RIGHT.y*dy)/RIGHT.x
    dz = ((CAP_PIXEL[1]-py)/PX_M-UP.x*dx-UP.y*dy)/UP.z
    return CAP+V((dx,dy,dz))


def cubic(points,t):
    t = max(0.,min(1.,t))*(len(points)-1)
    i = min(int(t),len(points)-2)
    f = t-i
    a,b,c,d = [points[max(0,min(len(points)-1,j))] for j in (i-1,i,i+1,i+2)]
    return .5*(2*b+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3)


# The section depths form a continuous volumetric shell. The two rails describe
# the inboard mounting skirt and the scalloped lip around the outboard bearing.
SECTIONS = [
    (-.409,(93,392),(196,399)), (-.386,(77,367),(216,394)),
    (-.338,(76,289),(257,337)), (-.263,(94,191),(321,289)),
    (-.145,(127,102),(404,250)), (-.008,(185,64),(479,230)),
    (.137,(250,52),(555,236)), (.269,(319,54),(618,255)),
    (.376,(354,76),(654,285)), (.451,(349,135),(655,311)),
    (.474,(332,173),(641,340)), (.466,(318,196),(621,352)),
    (.451,(313,201),(611,346)), (.433,(314,196),(607,334))]
INNER_RAIL = [at_depth(*inside,y) for y,inside,outside in SECTIONS]
OUTER_RAIL = [at_depth(*outside,y+.012) for y,inside,outside in SECTIONS]


def guard_point(u,t):
    p = cubic(INNER_RAIL,t).lerp(cubic(OUTER_RAIL,t),u)
    # The pressing has a compound crown and a shallow break along its mounting land.
    crown = 4*u*(1-u)*(.005+.095*math.sin(math.pi*t)**.95)
    return p+Z*crown+Y*((2*t-1)*.022*4*u*(1-u))


def guard_normal(u,t):
    e = .0002
    a,b=max(0,u-e),min(1,u+e)
    c,d=max(0,t-e),min(1,t+e)
    return (guard_point(b,t)-guard_point(a,t)).cross(guard_point(u,d)-guard_point(u,c)).normalized()


def shell_patch(u0,u1,t0,t1,across,along,offset,thickness,roll):
    outer,inner=[],[]
    for j in range(along+1):
        frac=(1-math.cos(math.pi*j/along))*.5 if u1==1 else j/along
        t=t0+(t1-t0)*frac
        cut=0.
        if u1==1:
            end=min(t,1-t)
            if end<.065:
                cut=.14*(1-math.sqrt(max(0.,1-(1-end/.065)**2)))
        top,under=[],[]
        for i in range(across+1):
            u=u0+cut+(u1-u0-2*cut)*i/across
            p,n=guard_point(u,t),guard_normal(u,t)
            top.append(p+n*offset)
            lip=max(0.,(u-.86)/.14)**2*math.sin(math.pi*t) if u1==1. else 0.
            front_return=max(0.,1-t/.08)**2 if u1==1 else 0.
            under.append(p+n*(offset-thickness)-Z*(.014*lip+.010*front_return))
        outer.append(top)
        inner.append(under)
    def rim(grid):
        return grid[0]+[r[-1] for r in grid[1:]]+grid[-1][-2::-1]+[r[0] for r in grid[-2:0:-1]]
    front,back=rim(outer),rim(inner)
    upper_bevel,lower_bevel=[],[]
    for i,(a,b) in enumerate(zip(front,back)):
        tangent=(front[(i+1)%len(front)]-front[i-1]).normalized()
        outward=tangent.cross((a-b).normalized()).normalized()
        upper_bevel.append(a*.85+b*.15+outward*roll)
        lower_bevel.append(a*.15+b*.85+outward*roll)
    s=Surface()
    s.wrap(outer,True,False,4.)
    s.wrap(inner[::-1],True,False,4.)
    s.wrap([back,lower_bevel,upper_bevel,front],True)
    return s


def socket_screw(center,axis,r):
    """Turned head with an actual blind hexagonal drive."""
    center=V(center)
    u,v,d=axes(axis)
    n=36
    def ring(z,rad,hexagon=False):
        out=[]
        for i in range(n):
            t=i*math.tau/n
            rr=rad*math.cos(math.pi/6)/math.cos((t%(math.pi/3))-math.pi/6) if hexagon else rad
            out.append(center+z*d+rr*(u*math.cos(t)+v*math.sin(t)))
        return out
    base,side,edge,top=[ring(z*r,rr*r) for z,rr in [(-.20,.89),(-.07,1),(.28,1),(.39,.87)]]
    opening,bottom=ring(.39*r,.50*r,True),ring(-.015*r,.47*r,True)
    s=Surface()
    s.wrap([base,side,edge,top],True)
    s.cap(base[::-1])
    s.annulus(top,opening)
    s.wrap([opening,bottom])
    c=center-d*(.015*r)
    chart=s.chart()
    for i,p in enumerate(bottom):
        q=bottom[(i+1)%n]
        s.face([c,p,q],[(0,0),((p-c).dot(u),(p-c).dot(v)),((q-c).dot(u),(q-c).dot(v))],chart)
    return s


def make_guard(b,upper):
    guard=b.part("L shoulder | pressed cobalt guard",shell_patch(0,1,0,1,24,52,0,.018,.0045),
                 "paint",upper,1.22)
    b.part("L guard | curved saddle under mounting land",
           shell_patch(.285,.590,.018,.505,8,32,-.019,.024,.003),"dark",upper,.82)
    for i,(target,u,t) in enumerate([((122,355),.47,.06),((164,254),.55,.21),
                                     ((222,68),.35,.41)],1):
        # Fit the centre of each head to the visible surface, not to the silhouette.
        def projected(a,c):
            pos=guard_point(a,c)+guard_normal(a,c)*.036-CAP
            return V((CAP_PIXEL[0]+PX_M*pos.dot(RIGHT),CAP_PIXEL[1]-PX_M*pos.dot(UP)))
        for iteration in range(5):
            pos=projected(u,t)
            da=(projected(u+.0005,t)-pos)/.0005
            dc=(projected(u,t+.0005)-pos)/.0005
            err=V(target)-pos
            determinant=da.x*dc.y-da.y*dc.x
            u+=(err.x*dc.y-err.y*dc.x)/determinant
            t+=(da.x*err.y-da.y*err.x)/determinant
        p,n=guard_point(u,t),guard_normal(u,t)
        prefix=f"L guard | mounting {i}"
        b.part(prefix+" washer",lathe(p,n,[(-.002,.039),(0,.042),(.006,.042),(.008,.039)],
               48,bore=.0185),"dark",upper)
        du,dv,_=axes(n)
        def head_ring(z,r,hexagonal):
            pts=[]
            for j in range(48):
                angle=math.tau*j/48
                factor=math.cos(math.pi/6)/math.cos(angle%(math.pi/3)-math.pi/6) if hexagonal else 1
                pts.append(p+n*z+(du*math.cos(angle)+dv*math.sin(angle))*r*factor)
            return pts
        rings=[head_ring(z,r,h) for z,r,h in ((.006,.029,False),(.010,.036,True),
               (.029,.036,True),(.036,.030,False),(.037,.028,False))]
        head=Surface()
        head.wrap(rings)
        head.cap(rings[0][::-1])
        head.cap(rings[-1])
        b.part(prefix+" hex head",head,"nickel",upper)
        # Seat the saddle on the radial wall of the housing at each fastening station.
        radial=V((0,p.y-AXIS.y,p.z-AXIS.z)).normalized()
        root=V((max(.90,min(1.13,p.x)),AXIS.y,AXIS.z))+radial*.252
        b.pin(prefix+" saddle foot",root,p-n*.040,.037,"cast",upper,.82)
    toe=guard_point(.81,.75)-guard_normal(.81,.75)*.034
    b.part("L guard | aft inner saddle",
           link_web(AXIS+V((.084,.205,.129)),toe,.053,.059,.049,.023,.018,False),
           "dark",upper,.86)
    return guard


def split_casting():
    # Broad central casting, flared end seats, and a cast-in relief for the rod eye.
    sections=[(.852,.171,0),(.866,.182,0),(.889,.184,0),(.905,.214,0),
              (.929,.246,0),(.942,.251,0),(.960,.251,0),(.964,.246,0),
              (.970,.246,0),(.978,.268,.25),(1.012,.273,.65),(1.049,.274,1.),
              (1.141,.267,1.),(1.184,.257,1.),(1.194,.251,.85)]
    outer=[]
    n=84
    for x,r,relief in sections:
        row=[]
        for i in range(n):
            angle=i*math.tau/n
            delta=abs(math.atan2(math.sin(angle+1.86),math.cos(angle+1.86)))
            f=max(0.,min(1.,(1.22-delta)/.32))
            f=f*f*(3-2*f)
            radius=r-.113*relief*f
            row.append(V((x,AXIS.y+radius*math.cos(angle),AXIS.z+radius*math.sin(angle))))
        outer.append(row)
    def bore(x):
        return [V((x,AXIS.y+.118*math.cos(i*math.tau/n),AXIS.z+.118*math.sin(i*math.tau/n)))
                for i in range(n)]
    a,z=bore(sections[0][0]),bore(sections[-1][0])
    s=Surface()
    s.wrap(outer,True)
    s.annulus(outer[0][::-1],a[::-1])
    s.annulus(outer[-1],z)
    s.wrap([z,a],True)
    return s


def housing(b,torso,upper):
    b.part("L shoulder | relieved rotary casting",split_casting(),"cast",upper,1.15)
    def turned(label,profile,bore,mat,rig):
        return b.part("L shoulder | "+label,lathe(V((0,AXIS.y,AXIS.z)),X,profile,72,bore),
                      mat,rig,1.)
    turned("inboard labyrinth",[(.839,.180),(.850,.199),(.862,.199),(.866,.183)],.12,"dark",torso)
    turned("cover parting gasket",[(1.186,.247),(1.200,.247)],.130,"rubber",upper)
    def cover_radius(angle):
        diff=abs(math.atan2(math.sin(angle+2.01),math.cos(angle+2.01)))
        f=max(0.,min(1.,(.61-diff)/.29))
        return .268-.057*f*f*(3-2*f)
    angles=[math.radians(d) for d in (28,82,136,192,246,301)]
    centers=[((cover_radius(a)-.040)*math.cos(a),(cover_radius(a)-.040)*math.sin(a)) for a in angles]
    def outline(inset):
        return [((cover_radius(t)-inset)*math.cos(t),(cover_radius(t)-inset)*math.sin(t))
                for t in [i*math.tau/96 for i in range(96)]]
    face_x=1.216
    shell=drilled_plate(lambda y,z,dx:V((face_x+dx,AXIS.y+y,AXIS.z+z)),
                        outline(0),
                        [circle2d(0,0,.134,64)]+[circle2d(y,z,.0095,24) for y,z in centers],
                        .050,.0038)
    b.part("L shoulder | drilled bearing cover",shell,"cast",upper,1.12)
    face=drilled_plate(lambda y,z,dx:V((1.248+dx,AXIS.y+y,AXIS.z+z)),
                       outline(.006),
                       [circle2d(0,0,.135,64)]+[circle2d(y,z,.020,30) for y,z in centers],
                       .014,.0017)
    b.part("L shoulder | counterbored cover face",face,"nickel",upper,1.08)
    for j,(y,z) in enumerate(centers,1):
        p=V((1.244,AXIS.y+y,AXIS.z+z))
        b.part(f"L shoulder cover | socket {j}",socket_screw(p,X,.0172),"dark",upper,.92)
    turned("stepped bearing seat",[(1.243,.153),(1.250,.160),(1.261,.158),
           (1.271,.141),(1.281,.137)],.097,"rim",upper)
    turned("grease seal",[(1.274,.132),(1.284,.132),(1.288,.123)],.097,"dark",upper)
    turned("load pin",[(.797,.098),(.814,.111),(1.250,.111),(1.264,.095),
           (1.291,.095),(1.299,.063),(1.414,.063)],0,"rim",torso)
    turned("outer thrust bush",[(1.281,.121),(1.291,.124),(1.299,.115)],
           .096,"bronze",upper)
    turned("pin seal",[(1.400,.071),(1.408,.071)],.061,"dark",upper)
    turned("pivot end button",[(1.402,.061),(1.409,.066),(1.421,.064),
           (1.427,.059),(1.428,.056)],0,"nickel",torso)
    # An arced service cover terminates at a real cut edge above the trunnion.
    outer,inner=[],[]
    for j in range(31):
        r0,r1=[],[]
        for i in range(13):
            u=i/12
            x=1.020+u*.189
            t=j/30
            angle=math.radians(122+(114-23*u)*t)
            radial=Y*math.cos(angle)+Z*math.sin(angle)
            ctr=V((x,AXIS.y,AXIS.z))
            fade=max(0.,min(1.,(t-.58)/.42))
            radius=.284-(.065+.020*u)*fade*fade*(3-2*fade)
            r0.append(ctr+radial*(radius+.0025*math.sin(math.pi*u)))
            r1.append(ctr+radial*(radius-.017))
        outer.append(r0)
        inner.append(r1)
    def border(g):
        return g[0]+[row[-1] for row in g[1:]]+g[-1][-2::-1]+[row[0] for row in g[-2:0:-1]]
    # Positive X crossed with increasing polar angle points towards the bore.
    s=Surface()
    s.wrap(outer[::-1],True,False)
    s.wrap(inner,True,False)
    s.wrap([border(outer),border(inner)])
    b.part("L shoulder | curved service cover with lower cutaway",s,"cast",upper,1.10)


def outer_rocker(b,upper):
    top=AXIS+X*.290
    end=ELBOW+X*.191
    delta=end-top
    length=math.hypot(delta.y,delta.z)
    across=V((0,delta.z,-delta.y)).normalized()
    def point(x,t,z):
        return top+delta*(t/length)+across*x+X*(z+.118*t)
    # Open fork with a solid crown. A separately pinned tongue emerges from its toe.
    knots=[(-.141,0),(-.120,-.080),(-.071,-.126),(0,-.146),(.071,-.127),(.124,-.074),
           (.143,0),(.138,.092),(.123,.183),(.128,.258),(.147,.350),(.134,.442),
           (.118,.509),(.108,.523),(.014,.523),(-.008,.508),(-.018,.412),
           (-.022,.322),(-.038,.242),(-.061,.185),(-.088,.164),(-.113,.170),
           (-.132,.194),(-.138,.238),(-.139,.316),(-.147,.410),(-.172,.447),
           (-.206,.439),(-.220,.397),(-.219,.292),(-.201,.191),(-.165,.106)]
    cycle=[V((x,t*.79 if t<0 else t)) for x,t in knots]
    # Corner-cutting stays inside the forging outline, including the tight toe radii.
    for _ in range(2):
        cycle=[a.lerp(b,f) for a,b in zip(cycle,cycle[1:]+cycle[:1]) for f in (.25,.75)]
    outer=[tuple(p) for p in cycle]
    holes=[circle2d(0,0,.066,64),circle2d(.065,.326,.028,40)]
    rocker=drilled_plate(point,outer,holes,.103,.0045)
    # Continuous tangents on the forged perimeter; the two milled faces stay planar.
    for i,chart in enumerate(rocker.groups):
        if chart<rocker.chart_count-2:
            rocker.smooth[i]=True
    b.part("L humerus | forged outboard rocker",rocker,"nickel",upper,1.10)
    root=point(.065,.326,-.058)
    b.part("L humerus | inset load tongue",link_web(root,end,.073,.075,.123,.029,.081,False),
           "rim",upper)
    b.pin("L humerus | recessed tongue pin",point(.065,.326,-.098),
          point(.065,.326,.031),.0255,"dark",upper,.90)
    b.part("L humerus | inboard carrier web",
           link_web(AXIS-X*.170,ELBOW-X*.191,.063,.171,.128,.114,.081),"cast",upper,.88)
    aft=point(-.176,.401,-.044)
    inner=AXIS.lerp(ELBOW,.45)-X*.180+Y*.102
    b.pin("L humerus | aft fork tie",inner,aft,.046,"dark",upper,.90)


def wrench_collar(center,profile,bore):
    rings=[]
    angles=[math.tau*i/72 for i in range(72)]
    for z,r,flat in profile:
        ring=[]
        for a in angles:
            radius=min(r,flat/math.cos((a%(math.pi/3))-math.pi/6))
            ring.append(center+Z*z+radius*(X*math.cos(a)+Y*math.sin(a)))
        rings.append(ring)
    inner=[[center+Z*z+bore*(X*math.cos(a)+Y*math.sin(a)) for a in angles]
           for z in (profile[0][0],profile[-1][0])]
    s=Surface()
    s.wrap(rings,True)
    s.annulus(rings[0][::-1],inner[0][::-1])
    s.annulus(rings[-1],inner[1])
    s.wrap(inner[::-1],True)
    return s


def piston(b,upper,lower):
    # The shoulder is the rod end. The cylinder barrel and wiper travel with the elbow.
    high=at_depth(328,558,.088)
    low=at_depth(508,1128,-.114)
    span=(low-high).length
    base=pivot(RAM+" / base eye",low,lower,b.col)
    tip=pivot(RAM+" / rod eye",high,upper,b.col)
    def tracker(label,p,par,target):
        axis=pivot(RAM+" / "+label,p,par,b.col)
        con=axis.constraints.new('DAMPED_TRACK')
        con.name="Aim along the hydraulic bore"
        con.track_axis='TRACK_Z'
        con.target=target
        return axis
    barrel=tracker("sleeve axis",low,base,tip)
    rod=tracker("rod axis",high,tip,base)
    radius=.055
    def body(label,p,rig,profile,material,bore=0,segments=64):
        return b.part(RAM+" | "+label,lathe(p,Z,profile,segments,bore,segments>12),
                      material,rig,1.03)
    body("bored barrel",low,barrel,[(.040,.077),(.064,.104),(.083,.107),(.099,.099),
         (.424*span,.097),(.452*span,.108),(.485*span,.108),(.500*span,.103)],
         "cast",radius+.007)
    b.part(RAM+" | threaded head",wrench_collar(low,[
           (.484*span,.106,.106),(.495*span,.115,.105),(.537*span,.115,.105),
           (.547*span,.110,.105),(.555*span,.098,.097)],radius+.004),"nickel",barrel)
    body("gland backing ring",low,barrel,[(.420*span,.098),(.428*span,.112),
         (.439*span,.114),(.463*span,.114),(.472*span,.107)],"nickel",radius+.010)
    body("gland parting line",low,barrel,[(.472*span,.105),(.479*span,.106)],
         "dark",radius+.010)
    body("rod wiper",low,barrel,[(.548*span,.094),(.562*span,.094),(.568*span,.080)],
         "rubber",radius+.001)
    body("wiper retaining lip",low,barrel,[(.551*span,.098),(.566*span,.099),
         (.574*span,.088)],"rim",radius+.009)
    b.pin(RAM+" | polished sliding rod",high+Z*.064,high+Z*(span*.68),radius,"chrome",rod,1.14,64)
    body("swivel neck",high,rod,[(.019,.054),(.032,.064),(.048,.063),
         (.065,.057),(.088,.054)],"dark")
    b.part(RAM+" | upper union nut",wrench_collar(high,[
           (.059,.069,.069),(.065,.077,.077),(.072,.087,.079),(.109,.087,.079),
           (.119,.080,.078),(.126,.074,.074)],radius+.001),"bronze",rod,1.15)
    body("upper union seat",high,rod,[(.116,.074),(.121,.080),(.132,.077),
         (.136,.069)],"rim",radius+.0015)
    for p,rig,label in [(high,tip,"upper"),(low,base,"lower")]:
        b.part(RAM+" | "+label+" swivel eye",lathe(p,X,[(-.043,.053),(-.036,.065),
               (-.022,.068),(.022,.068),(.036,.065),(.043,.053)],48,bore=.0325),
               "nickel",rig)
    for j,side in enumerate((-1,1),1):
        p=high+X*(side*.061)
        radial=V((0,p.y-AXIS.y,p.z-AXIS.z)).normalized()
        root=p-radial*.070
        b.part(f"L rotary case | trunnion ear {j}",
               link_web(root,p,.030,.037,.051,.014,.0328,False),"cast",upper)
    b.pin("L rotary case | captive trunnion pin",high-X*.082,high+X*.082,.0315,"rim",upper)
    b.part("L rotary case | pin lock screw",socket_screw(high+X*.082,X,.021),"dark",upper,.86)
    b.mount("L elbow ram lever",ELBOW.lerp(WRIST,.10),low,lower,.102)
    barrel["bore_depth_m"]=.568*span
    rod["rod_reach_m"]=.68*span
    TARGETS.append((barrel.name,rod.name,base.name,tip.name,span))


def oil_line(b,upper,torso):
    a=at_depth(159,464,-.105)
    bent=[a,at_depth(129,463,-.145),at_depth(124,469,-.168),
          at_depth(144,483,-.190),at_depth(151,510,-.202)]
    b.part("L rotary case | formed return elbow",hose(bent,.020,16,6),"bronze",upper)
    q=bent[-1]
    b.part("L rotary case | hose union",lathe(q,-Z,[(0,.027),(.007,.039),
           (.039,.039),(.046,.032)],6),"nickel",upper)
    b.part("L rotary case | strain relief",lathe(q,-Z,[(.045,.030),(.055,.034),
           (.063,.034),(.067,.030),(.075,.034),(.082,.034),(.086,.029),
           (.095,.032),(.101,.029),(.108,.025)],36,bore=.020),"rubber",upper)
    wall=V((.691,-.162,3.778))
    path=[q-Z*.050,q-Z*.112,at_depth(138,631,-.213),at_depth(104,678,-.231),
          at_depth(64,714,-.223),wall+X*.106+Z*.013,wall+X*.053]
    tube=b.part("L rotary case | flexible return",hose(path,.023,20,9),"rubber",upper,.85)
    b.part("L rotary case | return bulkhead fitting",
           lathe(wall,X,[(-.014,.040),(.002,.041),(.008,.046),(.032,.046),
                         (.038,.034),(.059,.031)],6,bore=.020,smooth=False),"nickel",torso)
    # Blend the moving shoulder end into a rigidly attached cabin port.
    bpy.context.view_layer.update()
    group=tube.vertex_groups.new(name="Cabin end")
    for v in tube.data.vertices:
        p=tube.matrix_world@v.co
        dist=(p-wall).length
        f=max(0.,min(1.,(.38-dist)/.25))
        group.add([v.index],f*f*(3-2*f),'REPLACE')
    hook=tube.modifiers.new("Follow the bulkhead union","HOOK")
    hook.object=torso
    hook.vertex_group=group.name
    hook.matrix_inverse=torso.matrix_world.inverted()@tube.matrix_world


def review_scene(main):
    scene=bpy.data.scenes.new("Shoulder • clay comparison")
    scene.collection.children.link(bpy.data.collections["BLUE ENAMEL MECH"])
    studio=collection("Shoulder • neutral studio",scene.collection)
    target=CAP+RIGHT*((SIZE[0]/2-CAP_PIXEL[0])/PX_M)+UP*((CAP_PIXEL[1]-SIZE[1]/2)/PX_M)
    cam=camera(studio,"04 | Shoulder reference match",target+SIGHT*5,target,SIZE[1]/PX_M)
    scene.camera=cam
    scene.render.engine="CYCLES"
    scene.cycles.samples=56
    scene.cycles.use_denoising=True
    scene.cycles.adaptive_threshold=.025
    scene.render.resolution_x,scene.render.resolution_y=SIZE
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='BW'
    scene.render.filepath="//Renders/Shoulder_Clay.png"
    scene.view_settings.view_transform="AgX"
    clay,shader=basic("Review | untextured neutral finishes",(.285,.285,.285),.12,.44)
    # Neutral values and gloss distinguish a sliding surface from a casting in the
    # comparison, while the review layer contains no paint or corrosion textures.
    info=clay.node_tree.nodes.new("ShaderNodeObjectInfo")
    for output,socket,low,high in [("Color","Base Color",.060,.39),
                                   ("Alpha","Roughness",.15,.56),
                                   ("Alpha","Metallic",.80,.08)]:
        ramp=clay.node_tree.nodes.new("ShaderNodeMapRange")
        ramp.inputs["To Min"].default_value=low
        ramp.inputs["To Max"].default_value=high
        clay.node_tree.links.new(info.outputs[output],ramp.inputs["Value"])
        clay.node_tree.links.new(ramp.outputs[0],shader.inputs[socket])
    neutral={"02":(.44,.88),"03":(.24,.88),"04":(.64,.51),"05":(.56,.75),
             "06":(.91,.10),"07":(.46,.43),"08":(.06,1.)}
    for part in PARTS:
        value,finish=neutral.get(part.active_material.name[:2],(.55,.79))
        part.color=(value,value,value,finish)
    scene.view_layers[0].material_override=clay
    world=bpy.data.worlds.new("Shoulder review | neutral cove")
    scene.world=world
    world.use_nodes=True
    tree=world.node_tree
    bg=tree.nodes.get("Background")
    bg.inputs[0].default_value=(.4,.4,.4,1)
    bg.inputs[1].default_value=.19
    paper=tree.nodes.new("ShaderNodeBackground")
    paper.inputs[0].default_value=(.59,.59,.59,1)
    rays=tree.nodes.new("ShaderNodeLightPath")
    mix=tree.nodes.new("ShaderNodeMixShader")
    tree.links.new(rays.outputs["Is Camera Ray"],mix.inputs[0])
    tree.links.new(bg.outputs[0],mix.inputs[1])
    tree.links.new(paper.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes["World Output"].inputs[0])
    for label,loc,power,sz,ratio in [
        ("key",(-1.4,-3.5,7.7),510,2.1,1.35),
        ("broad fill",(4.6,-1.0,5.0),94,2.35,1.6),
        ("rim",(2.4,2.4,6.0),215,1.6,1.7)]:
        light(studio,"Shoulder review | "+label,loc,AXIS,power,sz,(1,1,1),ratio)
    main["shoulder_review_scene"]=scene.name
    return scene,target


def main():
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/"BlueEnamelMech_Blockout.blend"))
    main_scene=bpy.context.scene
    torso=bpy.data.objects["Axis | waist slew"]
    upper=bpy.data.objects["L axis | shoulder pitch"]
    lower=bpy.data.objects["L axis | elbow pitch"]
    for ob in (torso,upper,lower):
        REST[ob.name]=ob.matrix_world.translation.copy()
    # The three original torso-side input components remain on the fixed side of the bearing.
    fixed={f"L shoulder | {suffix}" for suffix in ("drive spindle","fixed socket","concentric reduction case")}
    old=[o for o in main_scene.objects if o.name not in fixed and
         o.name.startswith(("L shoulder | ","L shoulder guard | ","L humerus | ","L elbow ram"))]
    for ob in sorted(old,key=lambda o:o.type=="EMPTY"):
        bpy.data.objects.remove(ob,do_unlink=True)
    col=collection("L shoulder • reference refinement",upper.users_collection[0])
    mats={k:next(m for m in bpy.data.materials if m.name.startswith(f"{i:02d} |"))
          for i,k in enumerate(("paint","cast","dark","rim","nickel","chrome","bronze","rubber"),1)}
    mats["paint"]=mats["paint"].copy()
    mats["paint"].name="Cobalt | shoulder • paint and oxide masks"
    b=Bench(col,TILE,mats)
    housing(b,torso,upper)
    outer_rocker(b,upper)
    piston(b,upper,lower)
    oil_line(b,upper,torso)
    guard=make_guard(b,upper)
    layout=json.loads(main_scene["projection_layout"])
    previous=[d.value for o in main_scene.objects if o.type=="MESH" and
              o not in PARTS and o.data.attributes.get("Projection island")
              for d in o.data.attributes["Projection island"].data]
    first_id=max(previous)+1
    for ob in PARTS:
        for d in ob.data.attributes["Projection island"].data:
            d.value+=first_id
    TILES[TILE]=("Painted shoulder: guard, rotary case, upper rod end",1850)
    layout.update(pack())
    for changed in (1001,1004):
        ids={face.value for ob in main_scene.objects if ob.get("projection_tile")==changed
             for face in ob.data.attributes["Projection island"].data}
        layout[str(changed)]["islands"]=len(ids)
    main_scene["projection_layout"]=json.dumps(layout)
    drives=[row for row in json.loads(main_scene["tracked_cylinders"]) if not row[0].startswith(RAM+" /")]
    main_scene["tracked_cylinders"]=json.dumps(drives+TARGETS)
    preview="--preview" in sys.argv
    if not preview:
        paint=guard.active_material
        tree=paint.node_tree
        local=tree.nodes.new("ShaderNodeVectorMath")
        local.operation='SUBTRACT'
        local.label="Local mask coordinates • UDIM 1006"
        local.inputs[1].default_value=(5,0,0)
        uv=next(n for n in tree.nodes if n.type=='UVMAP')
        uv.label="Projection • UDIM 1006"
        uv.location.x-=240
        local.location=(-820,160)
        tree.links.new(uv.outputs[0],local.inputs[0])
        for key in ("COVERAGE","OXIDE"):
            tree.links.new(local.outputs[0],tree.nodes[key].inputs["Vector"])
        attach_masks(paint,make_masks(ROOT/"Textures",TILE,paint))
    rev,target=review_scene(main_scene)
    note=bpy.data.texts["START HERE | Assembly and projection"]
    prior=note.as_string().replace("Five unique 4K UDIM tiles.","Six unique 4K UDIM tiles.")
    note.clear()
    note.write(prior)
    note.write("\nSHOULDER REFINEMENT  |  The painted shoulder uses a separate projection tile, "
               "1006, and packed paint/oxide masks. The Shoulder clay comparison scene shares the "
               "actual model, with an untextured material override. The close-up camera was "
               "matched visually to the right panel of the supplied reference.\n")
    for scr in bpy.data.screens:
        for area in scr.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active.region_3d
                view.view_location=target
                view.view_distance=1.93
                view.view_rotation=rev.camera.rotation_euler.to_quaternion()
                view.view_perspective='ORTHO'
    bpy.context.preferences.filepaths.save_version=0
    if not preview:
        bpy.context.window.scene=rev
        bpy.context.view_layer.update()
        bpy.context.window.scene=main_scene
        bpy.context.view_layer.update()
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"BlueEnamelMech_Shoulder.blend"),compress=True)
    prefs=bpy.context.preferences.addons["cycles"].preferences
    for mode in ("OPTIX","CUDA"):
        try:
            prefs.compute_device_type=mode
            prefs.refresh_devices()
            for dev in prefs.devices:
                dev.use=dev.type==mode
            if any(d.use for d in prefs.devices):
                rev.cycles.device='GPU'
                break
        except (TypeError,RuntimeError):
            continue
    if preview:
        rev.render.resolution_percentage=65
        rev.cycles.samples=12
    bpy.ops.render.render(write_still=True,scene=rev.name)
    print("SHOULDER",len(PARTS),"components;",layout[TILE],flush=True)


if __name__=="__main__":
    main()
