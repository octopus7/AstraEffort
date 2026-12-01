"""Cast cab structure, slew transmission and removable rear cooling cassette."""

import math

from mech_assemblies import CAB, CAB_N, CAB_UP, cab_ring, wind_outline
from mech_geometry import (REST, Surface, V, X, Y, Z, chamfer_rect, circle2d,
                           drilled_plate, hose, inset, lathe, plate)
from refine_shoulder import socket_screw


def ccw(points):
    area = sum(x * v - y * u for (x, y), (u, v) in zip(points, points[1:] + points[:1]))
    return points if area > 0 else points[::-1]


def ring_loft(rings, smooth=False):
    mesh = Surface()
    mesh.wrap(rings, smooth)
    mesh.cap(rings[0][::-1])
    mesh.cap(rings[-1])
    return mesh


def ribbon(stations):
    """Rectangular cast rib with changing section, tangent and knock-off at each corner."""
    positions = [V(st[:3]) for st in stations]
    rings = []
    for i, (p, st) in enumerate(zip(positions, stations)):
        tangent = (positions[min(i + 1, len(positions) - 1)] - positions[max(0, i - 1)]).normalized()
        side = (X - tangent * X.dot(tangent)).normalized()
        normal = tangent.cross(side)
        width, depth = st[3:]
        profile = chamfer_rect(width, depth, min(width, depth) * .46)
        rings.append([p + side * x + normal * y for x, y in profile])
    return ring_loft(rings)


def shell():
    outer = wind_outline(.684, .645)
    front = cab_ring(CAB - CAB_N * .033, X, CAB_UP, outer)
    trim_seat = cab_ring(CAB - CAB_N * .033, X, CAB_UP, inset(outer, .042))
    liner_back = cab_ring(V((0, .395, 3.92)), X, Z, wind_outline(.562, .536))
    # Preserve the two original roof facets under the sensor mount and cable gland.
    mid_outline = wind_outline(.77, .696)
    for i, v in {0:(-.388,-.667), 1:(.388,-.667), 2:(.571,-.522), 3:(.701,.3132),
                 8:(-.701,.3132), 9:(-.571,-.522)}.items():
        mid_outline[i] = v
    mid = cab_ring(V((0, -.12, 3.91)), X, Z, mid_outline)
    back = cab_ring(V((0, .48, 3.92)), X, Z, wind_outline(.625, .595))

    def hinge_rebates(loop, setback):
        # The moving leaves on x = ±.246 rotate about a pin behind the original
        # rim. Two local cast recesses let the leaves sweep into the roof sill.
        right, left = loop[5:7]
        half = right.x
        stations = [(.333,0),(.320,.011),(.313,.067),(.307,.073),
                    (.185,.073),(.179,.067),(.172,.011),(.159,0)]
        stations += [(-x,depth) for x,depth in reversed(stations)]
        extra = [right.lerp(left,(half-x)/(2*half))-CAB_N*(depth*setback) for x,depth in stations]
        return loop[:6]+extra+loop[6:]

    back,mid,front=hinge_rebates(back,0),hinge_rebates(mid,0),hinge_rebates(front,1)
    trim_seat,liner_back=hinge_rebates(trim_seat,1),hinge_rebates(liner_back,0)
    s = Surface()
    s.wrap([back, mid, front])
    def solid_cap(loop):
        centre=sum(loop,V((0,0,0)))/len(loop)
        chart=s.chart()
        for i,p in enumerate(loop):
            triangle=[centre,p,loop[(i+1)%len(loop)]]
            s.face(triangle,[(q.x,q.z) for q in triangle],chart)
    solid_cap(back[::-1])
    s.annulus(front, trim_seat)
    s.wrap([trim_seat, liner_back])
    solid_cap(liner_back)
    return s


def cab_structure(ctx, torso):
    b = ctx.bench
    def put(name, shape, material, priority=1.):
        return b.part('Core detail | ' + name, shape, material, torso, priority)

    ctx.remove('Cabin | hollow monocoque', *(f'{s} cabin | {name}' for s in ('L','R')
               for name in ('cradle horn', 'sill rail')))
    put('armoured cab tub and glazing land', shell(), 'dark', 1.03)

    # Coordinates in the cheek planes are world Y and height above the shoulder spindle.
    cast_outline = ccw([(-.409,-.021),(-.404,.105),(-.358,.196),(-.264,.267),
                         (-.132,.318),(.018,.336),(.143,.323),(.236,.281),(.324,.206),
                         (.385,.079),(.395,-.072),(.345,-.206),(.299,-.305),
                         (.303,-.460),(.265,-.545),(.175,-.582),(.086,-.565),
                         (.008,-.493),(-.063,-.432),(-.150,-.416),(-.255,-.397),
                         (-.322,-.334),(-.327,-.241),(-.365,-.148)])

    for s, side in [(1, 'L'), (-1, 'R')]:
        # The glazing land and all visible corners of the moving canopy stay clear.
        centre = [(.431,-.364,4.505,.037,.033),(.500,-.353,4.477,.049,.044),
                  (.639,-.343,4.394,.054,.053),(.691,-.392,4.221,.055,.064),
                  (.703,-.423,4.166,.050,.059),(.657,-.488,3.838,.045,.053),
                  (.606,-.550,3.511,.041,.047),(.564,-.575,3.398,.036,.042),
                  (.482,-.583,3.308,.033,.039)]
        put(side+' forward structural cheek', ribbon([(s*x,y+.065,z,w,h) for x,y,z,w,h in centre]), 'cast', 1.13)

        # An arched load member bridges the glass corners to the aft bulkhead.
        roof = [(.466,-.347,4.497,.056,.033),(.483,-.302,4.537,.056,.039),
                (.508,-.212,4.583,.055,.038),(.537,-.097,4.619,.054,.037),
                (.558,.033,4.634,.054,.035),(.574,.164,4.623,.054,.035),
                (.584,.252,4.593,.055,.035),(.582,.330,4.540,.052,.036),
                (.559,.391,4.454,.047,.037),(.538,.420,4.379,.044,.033)]
        # The indexed head has its cable box on the left aft quarter. Splay that
        # foot around the box while retaining the same front load station.
        if s > 0:
            roof=[(x+max(0.,min(.084,(y-.112)*.45)),y,z,w,h) for x,y,z,w,h in roof]
        put(side+' arched roof longeron', ribbon([(s*x,y,z,w,h) for x,y,z,w,h in roof]), 'nickel', 1.15)
        for j, (x,y,z,n) in enumerate([(.484,-.268,4.572,(0,-.45,.89)),
                                        (.563,.111,4.666,(0,.10,.995))],1):
            put(f'{side} roof longeron socket {j}',socket_screw(V((s*x,y,z)),V(n),.018),'dark',.88)

        def cheek(y, z, thick):
            # The lower casting inclines toward the keel, rather than hanging vertically.
            spread = .635 + .075 * z + .028 * max(0., -y)
            return V((s * spread + thick, y, 4.29 + z))

        vent = ccw([(.056,-.322),(.072,-.285),(.122,-.264),(.203,-.287),
                    (.229,-.324),(.221,-.439),(.188,-.466),(.130,-.455),(.073,-.395)])
        g = drilled_plate(cheek, cast_outline,
                          [circle2d(.095, 0, .228, 64), vent], .095, .005)
        put(side+' shoulder bulkhead casting', g, 'cast', 1.10)
        p = V((s*.676,.095,4.29))
        put(side+' socket mounting land',lathe(p, X*s,[(-.047,.254),(-.016,.286),
            (.002,.290),(.014,.284),(.022,.268)],64,bore=.232),'nickel',1.02)
        for j,(y,z) in enumerate([(-.158,.119),(-.166,-.148),(.282,-.237)],1):
            port = cheek(y,z,s*.050)
            put(f'{side} shoulder-web screw {j}',socket_screw(port,X*s,.018),'dark',.86)

        # The portal brace and its eye are visible below the shoulder on the reference.
        low = ccw([(-.234,-.404),(-.180,-.377),(-.102,-.409),(.035,-.423),
                   (.205,-.378),(.272,-.378),(.298,-.418),(.279,-.464),(.164,-.501),
                   (-.049,-.553),(-.139,-.547),(-.214,-.487)])
        put(side+' lower yoke bridge',drilled_plate(cheek,low,
            [circle2d(-.145,-.465,.031,30),circle2d(.217,-.427,.020,24)],.145,.008), 'nickel',1.07)
        for y,z,r in [(-.145,-.465,.027),(.217,-.427,.017)]:
            pt = cheek(y,z,s*.070)
            put(f'{side} yoke locating pin {abs(round(y*100))}',socket_screw(pt,s*X,r),'dark',.88)

        # The left seat supports the original shoulder's existing oil-return bulkhead.
        port = V((s*.646,-.162,3.778))
        put(side+' return-port backing boss',lathe(port,s*X,[(-.013,.049),(.003,.060),
            (.024,.060),(.035,.047)],40,bore=.018),'cast',.96)
        if s < 0:
            put(side+' unused return-port closure',socket_screw(port+s*X*.034,s*X,.026),'rim',.90)

        # Removable vented lower casting follows the slope of the actual quarter wall.
        def quarter(y,z,h):
            wy,wz=.177+y,3.735+z
            width=.631-.110*(wy+.12)+.156*(wz-3.70)
            return V((s*width+h,wy,wz))
        outline=ccw([(-.155,-.122),(-.094,-.205),(.079,-.210),(.161,-.152),(.168,.135),
                     (.127,.183),(-.078,.181),(-.148,.107)])
        openings=[]
        for j,z in enumerate((-.114,-.056,.002,.060)):
            openings.append([(y+.009, h+z) for y,h in chamfer_rect(.084+j*.003,.012,.006)])
        put(side+' vented service cheek',drilled_plate(quarter,outline,openings,.031,.004),'cast',1.07)
        for j,(yy,zz) in enumerate([(-.096,.103),(.120,.126),(.112,-.133),(-.090,-.125)],1):
            put(f'{side} cheek cover fixing {j}',socket_screw(quarter(yy,zz,s*.017),s*X,.0125),'dark',.81)

        # Bolted diagonal stay, from the rotating deck to the low sill of the moving cab.
        foot = V((s*.543,-.389,3.343))
        top = V((s*.688,-.222,3.780))
        axis = (top - foot).normalized()
        length = (top - foot).length
        put(side+' lower cab tubular stay',lathe(foot,axis,[(.020,.049),(.043,.058),
            (.073,.057),(.085,.045),(length-.080,.044),(length-.059,.062),
            (length-.032,.062),(length-.020,.051)],40),'rim',1.01)
        put(side+' sill stay wrench flats',lathe(foot,axis,[(.080,.046),(.089,.052),
            (.130,.052),(.139,.043)],8,bore=.037,smooth=False),'cast',.94)
        for j,end in enumerate((top,foot),1):
            put(f'{side} stay pivot lug {j}',lathe(end,s*X,[(-.078,.041),(-.062,.059),
                (.036,.067),(.047,.059),(.059,.052)],40,bore=.026),'cast',.98)
            b.pin(f'Core detail | {side} stay pin {j}',end-X*.086,end+X*.086,.025,'rim',torso,.89,40)
        # The lower clevis reaches the side casting just behind the cab's chin.
        at_tub=V((s*.432,-.392,3.347))
        put(side+' chin stay anchor',lathe(at_tub,X*s,[(-.041,.051),(-.021,.069),
            (.056,.072),(.074,.059),(.087,.043)],44,bore=.027),'cast',1.02)
        pipe = [V((s*.147,-.076,3.109)),V((s*.180,-.153,3.091)),V((s*.238,-.234,3.067)),
                V((s*.296,-.277,3.064)),V((s*.345,-.307,3.104))]
        put(side+' formed swivel elbow',hose(pipe,.030,18,5),'bronze',.93)
        direction = (pipe[-1]-pipe[-2]).normalized()
        put(side+' swivel-line union',lathe(pipe[-1],direction,[(-.018,.035),(-.013,.041),
            (.023,.041),(.031,.033)],6,bore=.025,smooth=False),'nickel',.93)
        end = foot-V((s*.014,-.014,.011))
        pickup=(end-pipe[-1]).normalized()
        tube_length=(end-pipe[-1]).length
        put(side+' pressure return hard line',lathe(pipe[-1],pickup,[(.024,.028),(.041,.030),
            (tube_length-.034,.030),(tube_length-.015,.032)],36),'rim',1.0)
        put(side+' sill pickup coupling',lathe(end, pickup,
            [(-.026,.030),(-.018,.038),(.012,.038),(.021,.030)],6,bore=.018,smooth=False),'rim',.90)


def differential(ctx, root, torso):
    b = ctx.bench
    centre = V((0,.045,2.78))
    def put(name, shape, material, parent=root, priority=1.):
        return b.part('Core detail | '+name,shape,material,parent,priority)

    ctx.remove('Pelvis | cast transfer case','Pelvis | differential cover','Pelvis | input shaft cap',
               *(f'{s} pelvis | {name}' for s in ('L','R') for name in ('lower truss','shouldered coupling')),
               *(f'Slew bearing | {name}' for name in ('pedestal','thrust race','rotating table')))
    yz=ccw([(-.185,-.103),(-.150,-.185),(-.090,-.208),(.095,-.208),(.160,-.170),
            (.183,-.104),(.183,.098),(.119,.165),(.060,.180),(-.075,.180),
            (-.158,.143),(-.196,.079)])
    stations=[(-.306,.81),(-.297,.89),(-.265,1.04),(-.239,1.06),(-.221,1.),
              (-.135,.976),(.121,.976),(.191,1.),(.218,1.08),(.246,1.08),(.291,.91),(.301,.83)]
    rings=[[centre+X*x+(Y*y+Z*z)*scale for y,z in yz] for x,scale in stations]
    def bore(x):
        return [centre+X*x+(Y*y+Z*z).normalized()*.114 for y,z in yz]
    casing=Surface()
    casing.wrap(rings)
    left,right=bore(stations[0][0]),bore(stations[-1][0])
    casing.annulus(rings[0][::-1],left[::-1])
    casing.annulus(rings[-1],right)
    casing.wrap([right,left],True)
    put('central differential forging',casing,'cast',priority=1.18)
    cover=centre-Y*.194-Z*.012
    cv=V((0,-.085,1)).normalized()
    out=X.cross(cv)
    shape=ccw([(-.134,-.111),(-.098,-.144),(.100,-.144),(.135,-.112),
               (.148,.067),(.110,.109),(-.098,.109),(-.145,.068)])
    locs=[(-.103,-.095),(.106,-.095),(-.104,.060),(.106,.060)]
    put('differential inspection lid',drilled_plate(lambda u,v,w:cover+X*u+cv*v+out*w,
        shape,[circle2d(x,z,.0105,20) for x,z in locs],.022,.003),'nickel',priority=1.14)
    for i,(x,z) in enumerate(locs,1):
        put(f'differential lid screw {i}',socket_screw(cover+X*x+cv*z+out*.011,out,.014),'dark',priority=.88)
    for s,side in [(1,'L'),(-1,'R')]:
        axis=X*s
        p=centre+axis*.300
        put(side+' output bearing housing',lathe(p,axis,[(0,.139),(.009,.157),(.031,.157),
            (.043,.140),(.061,.123),(.097,.123),(.105,.135),(.119,.135)],56,bore=.108),'dark')
        put(side+' split axle coupling',lathe(p,axis,[(.118,.140),(.124,.161),(.142,.173),
            (.166,.174),(.176,.164),(.185,.147)],56,bore=.109),'cast',priority=1.03)
        put(side+' output seal land',lathe(p,axis,[(.177,.145),(.188,.151),(.201,.150),(.207,.140)],
            48,bore=.108),'rim',priority=.96)
        top=centre+axis*.232+Z*.142
        put(side+' thrust seat pedestal',plate(top,X,Y,chamfer_rect(.065,.131,.029),.104,.015),'cast')

    p=REST[torso.name]
    for name,profile,bore,mat,parent in [
        ('slew gearcase foot',[(-.170,.205),(-.158,.249),(-.138,.262),(-.103,.262),(-.084,.251)],.142,'cast',root),
        ('slew labyrinth',[(-.093,.244),(-.077,.249),(-.067,.249)],.171,'dark',root),
        ('stationary thrust flange',[(-.076,.250),(-.067,.266),(-.040,.267),(-.034,.254)],.174,'nickel',root),
        ('rotary seal',[(-.035,.251),(-.022,.252),(-.018,.245)],.173,'rubber',root),
        ('swivel oil distributor',[(-.022,.236),(-.011,.247),(.014,.247),(.026,.230),(.048,.207)],.127,'cast',torso)]:
        put(name,lathe(p,Z,profile,64,bore=bore),mat,parent)
    mount = [(-.234,-.160),(-.137,-.211),(.135,-.211),(.241,-.152),(.285,-.075),
             (.278,.112),(.200,.175),(-.204,.175),(-.279,.104),(-.282,-.077)]
    put('rotating lower cab saddle',plate(p+Z*.073,X,Y,ccw(mount),.081,.012),'dark',torso,1.05)
    for i,a in enumerate((24,76,128,180,232,284,334),1):
        t=math.radians(a)
        q=p+V((math.cos(t)*.233,math.sin(t)*.233,-.033))
        put(f'thrust flange fixing {i}',socket_screw(q,Z,.013),'dark',root,.84)


def fins(centre):
    mesh=Surface()
    profile=chamfer_rect(.365,.075,.012)
    for i in range(21):
        z=(i-10)*.026
        rings=[[centre+X*x+Y*y+Z*(z+dz) for x,y in profile] for dz in (-.0034,.0034)]
        mesh.wrap(rings)
        mesh.cap(rings[0][::-1])
        mesh.cap(rings[1])
    return mesh


def impeller(centre):
    mesh=Surface()
    for j in range(7):
        rings=[]
        for r,sweep,chord in [(.069,0,.026),(.095,.025,.034),(.151,.106,.049),
                              (.208,.220,.052),(.222,.270,.043)]:
            angle=math.tau*j/7+sweep
            radial=X*math.cos(angle)-Z*math.sin(angle)
            tangent=Y.cross(radial)
            section=ccw([(-1,-.019),(-.80,-.017),(.49,.013),(.96,.015),(1,.019),
                         (.73,.022),(.37,.019),(-.63,-.007),(-1,-.014)])
            rings.append([centre+radial*r+tangent*x*chord+Y*y for x,y in section])
        mesh.wrap(rings,True)
        mesh.cap(rings[0][::-1])
        mesh.cap(rings[-1])
    return mesh


def guard_hoop(c,rad,wire):
    mesh=Surface()
    rings=[]
    for i in range(64):
        t=math.tau*i/64
        radial=X*math.cos(t)-Z*math.sin(t)
        ring=[]
        for j in range(10):
            a=math.tau*j/10
            ring.append(c+radial*(rad+wire*math.cos(a))-Y*(wire*math.sin(a)))
        rings.append(ring)
    mesh.wrap(rings+[rings[0]], True)
    return mesh


def rear_cassette(ctx, torso):
    b=ctx.bench
    def put(name, shape, material, priority=1.):
        return b.part('Core detail | '+name,shape,material,torso,priority)

    old=['Power unit | radiator case','Power unit | lower manifold']
    old.extend(f'Power unit | heat-exchanger fin {i:02d}' for i in range(1,10))
    old.extend(f'{s} power unit | {label}' for s in ('L','R') for label in ('radiator upright','accumulator','return line'))
    old.extend(f'{s} accumulator | clamp {i}' for s in ('L','R') for i in (1,2))
    ctx.remove(*old)

    # Doweled engine block and the top and bottom water tanks behind the cab liner.
    rings=[[V((x,y+.504,z)) for x,y in chamfer_rect(w,d,cut)] for z,w,d,cut in
           [(3.330,.207,.100,.040),(3.353,.279,.136,.046),(3.413,.334,.145,.047),
            (3.506,.361,.140,.055),(3.555,.338,.115,.041)]]
    put('lower engine manifold casting',ring_loft(rings),'cast',1.08)
    cleanout=V((-.030,.644,3.455))
    put('manifold cleanout cover',drilled_plate(lambda x,z,d:cleanout+X*x+Z*z-Y*d,
        chamfer_rect(.149,.051,.018),[circle2d(x,0,.009,20) for x in (-.116,.116)],.023,.003),'dark',.98)
    for i,x in enumerate((-.116,.116),1):
        put(f'manifold cleanout screw {i}',socket_screw(cleanout+X*x+Y*.013,Y,.013),'nickel',.84)
    c=V((0,.667,3.989))
    put('laminated radiator core',fins(c),'nickel',.82)
    for z,label in [(-.305,'lower'),(.305,'upper')]:
        rings=[[c+V((x,y,z+dz)) for x,y in chamfer_rect(w,d,.038)] for dz,w,d in
               [(-.042,.357,.090),(-.029,.399,.111),(.022,.400,.111),(.040,.372,.095)]]
        put(label+' radiator header tank',ring_loft(rings),'cast',1.02)

    for s,side in [(1,'L'),(-1,'R')]:
        x=s*.390
        sections=[(-.311,.043,.086),(-.290,.050,.101),(-.258,.049,.095),(.258,.049,.095),
                  (.286,.052,.102),(.306,.044,.086)]
        rings=[[c+V((x+dx,dy,z)) for dx,dy in chamfer_rect(w,d,.020)] for z,w,d in sections]
        put(side+' brazed radiator side tank',ring_loft(rings),'dark',1.04)
        for j,z in enumerate((-.259,.257),1):
            top=c+V((s*.365,-.094,z))
            foot=V((s*.337,.475,top.z-.035))
            put(f'{side} cooler mount bobbin {j}',lathe(foot,top-foot,[(0,.040),(.010,.051),
                (.017,.051),(.026,.039),((top-foot).length-.007,.039),((top-foot).length,.048)],36),
                'rubber',.87)
    shroud=V((0,.792,3.991))
    hole=[circle2d(0,0,.240,72)]
    screw_centres=[(s*.324,z*.222) for s in (-1,1) for z in (-1,1)]
    hole.extend(circle2d(x,z,.0105,20) for x,z in screw_centres)
    for sign in (-1,1):
        for z in (-.146,-.088,-.030,.030,.088,.146):
            hole.append([(x+sign*.319,v+z) for x,v in chamfer_rect(.051,.012,.006)])
    put('radiator fan mounting shroud',drilled_plate(lambda x,z,dy:shroud+X*x+Z*z-Y*dy,
        chamfer_rect(.400,.295,.061),hole,.029,.0035),'dark',1.06)
    put('fan inlet rolled rim',lathe(shroud,Y,[(-.013,.253),(-.003,.258),(.015,.258),
        (.023,.251),(.026,.246)],72,bore=.237),'nickel',.96)
    for i,(x,z) in enumerate(screw_centres,1):
        put(f'cassette shroud screw {i}',socket_screw(shroud+X*x+Z*z+Y*.016,Y,.017),'rim',.86)
    hub=V((0,.777,3.991))
    put('seven swept fan blades',impeller(hub),'nickel',.96)
    put('axial fan cast hub',lathe(hub,Y,[(-.035,.054),(-.024,.079),(.010,.083),
        (.035,.070),(.043,.044)],48),'cast')
    guard=shroud+Y*.057
    for i,r in enumerate((.151,.219),1):
        put(f'protective fan hoop {i}',guard_hoop(guard,r,.0055 if i==1 else .0065),'rim',.82)
    for i,angle in enumerate((26,146,266),1):
        theta=math.radians(angle)
        rad=X*math.cos(theta)+Z*math.sin(theta)
        tang=Y.cross(rad)
        q=shroud+rad*.261+Y*.017
        pts=[guard+rad*.044+Y*.006,guard+rad*.122+tang*.009,guard+rad*.211+tang*.008,
             guard+rad*.241,q]
        put(f'fan guard stay {i}',hose(pts,.007,12,4),'nickel',.84)
        put(f'fan guard root {i}',socket_screw(q,Y,.013),'dark',.80)
    put('fan guard centre',lathe(guard,Y,[(-.010,.041),(-.002,.051),(.006,.051),
        (.012,.043)],44),'cast',.88)

    fill=c+V((-.234,.033,.349))
    put('coolant fill neck',lathe(fill,Z,[(-.019,.038),(0,.044),(.016,.044),(.022,.040)],40,bore=.029),'dark')
    put('coolant pressure cap',lathe(fill,Z,[(.016,.042),(.022,.055),(.038,.055),(.046,.048)],12),'nickel')

    for s,side in [(1,'L'),(-1,'R')]:
        foot=V((s*.508,.477,3.501))
        put(side+' drawn pressure bottle',lathe(foot,Z,[(0,.043),(.017,.067),(.049,.083),
            (.079,.088),(.428,.088),(.464,.083),(.491,.067),(.511,.041),(.527,.034)],56),'cast',1.03)
        for j,z in enumerate((.114,.371),1):
            p=foot+Z*z
            put(f'{side} pressure bottle saddle {j}',lathe(p,Z,[(-.003,.089),(.002,.095),
                (.027,.095),(.032,.089)],48,bore=.087),'nickel',.91)
            arm=V((s*.443,.471,p.z+.013))
            b.block(f'Core detail | {side} bottle saddle lug {j}',arm,(.112,.069,.045),'dark',torso,.010,.004,.86)
        valve=foot+Z*.533
        put(side+' bottle valve',lathe(valve,Z,[(-.015,.033),(0,.042),(.031,.042),
            (.040,.031)],6,bore=.014,smooth=False),'bronze',.96)
        target=c+V((s*.396,-.081,.202))
        route=[valve+Z*.027,valve+Z*.081,valve+V((-s*.015,.005,.125)),
               target+V((s*.040,-.038,.027)),target+V((0,-.027,0)),target]
        put(side+' cooler supply hose',hose(route,.021,16,6),'rubber',.90)
        put(side+' cooler hose union',lathe(target,-Y,[(-.005,.029),(.003,.034),
            (.027,.034),(.032,.026)],6,bore=.017,smooth=False),'nickel',.90)
        low=foot+V((-s*.026,.036,.030))
        root=V((s*.272,.588,3.440))
        drain=[low,low+V((0,.040,-.011)),low+V((-s*.056,.074,-.068)),
               root+V((s*.068,.039,-.017)),root+V((s*.023,.014,0)),root]
        put(side+' formed scavenge pipe',hose(drain,.019,16,5),'rim',.91)
        put(side+' scavenge gland',lathe(root,X*s,[(-.011,.028),(0,.034),(.024,.034),
            (.032,.024)],6,bore=.016,smooth=False),'bronze',.88)


def build(ctx):
    torso=ctx.obj('Axis | waist slew')
    root=ctx.obj('MECH | chassis root')
    cab_structure(ctx,torso)
    differential(ctx,root,torso)
    rear_cassette(ctx,torso)
