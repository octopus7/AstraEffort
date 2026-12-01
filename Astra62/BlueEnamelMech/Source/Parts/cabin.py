"""Seat, restraint, side sticks, lower console and fixed cabin lights."""

import math

import bpy
from mathutils.bvhtree import BVHTree

from mech_geometry import (Surface, V, X, Y, Z, chamfer_rect, circle2d, drilled_plate,
                           hose, lathe, plate)
from mech_materials import basic
from refine_shoulder import socket_screw


PREFIX = "Cabin detail | "


def rounded(w, h, r, divisions=5):
    """A rounded rectangle with vertices along long straight spans for padded faces."""
    points = []
    for i, (cx, cy) in enumerate([(w-r, h-r), (-w+r, h-r), (-w+r, -h+r), (w-r, -h+r)]):
        arc = [(cx+r*math.cos((i+k/divisions)*math.pi/2),
                cy+r*math.sin((i+k/divisions)*math.pi/2)) for k in range(divisions+1)]
        if points:
            join = V(points[-1]).lerp(V(arc[0]), .5)
            points.append(tuple(join))
        points.extend(arc)
    points.append(tuple(V(points[-1]).lerp(V(points[0]), .5)))
    return points


def cushion(map_point, w, h, radius, depth, crown):
    boundary = rounded(w, h, radius, 7)
    skin = Surface()
    sections = [(.89, .89, -depth), (.953, .955, -.94*depth), (.988, .990, -.76*depth),
                (1., 1., -.52*depth), (.993, .991, -.36*depth), (.966, .962, -.19*depth),
                (.911, .904, -.07*depth), (.821, .812, 0), (.56, .56, .68*crown),
                (.27, .27, .95*crown), (.10, .10, crown)]
    rings = [[map_point(x*a, y*b, d) for x, y in boundary] for a, b, d in sections]
    skin.wrap(rings, True)
    for idx in (0, -1):
        a,b,d = sections[idx]
        center = map_point(0,0,d)
        chart = skin.chart()
        ring = rings[idx]
        for i in range(len(ring)):
            j = (i+1) % len(ring)
            start,end = (j,i) if idx==0 else (i,j)
            xy = [(0,0),(boundary[start][0]*a,boundary[start][1]*b),
                  (boundary[end][0]*a,boundary[end][1]*b)]
            skin.face([center,ring[start],ring[end]],xy,chart,True)
    return skin


def interpolated(points, steps=3):
    path = [V(p) for p in points]
    samples = []
    for i, b in enumerate(path[:-1]):
        a, c, d = path[max(0, i-1)], path[i+1], path[min(len(path)-1, i+2)]
        for j in range(steps):
            t = j/steps
            samples.append(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return samples+[path[-1]]


def ribbon(points, guide, width, thickness):
    route = interpolated(points)
    web = Surface()
    profile = [(-.472, -.45), (.472, -.45), (.5, -.12), (.499, .15), (.469, .52),
               (.449,.49), (.435,.32), (.415,.46), (.31, .52), (0, .56), (-.31, .52),
               (-.415,.46),(-.435,.32),(-.449,.49),(-.469,.52),(-.499,.15),(-.5,-.12)]
    rings = []
    for i, p in enumerate(route):
        tangent = (route[min(i+1, len(route)-1)]-route[max(0, i-1)]).normalized()
        across = (guide-tangent*guide.dot(tangent)).normalized()
        up = tangent.cross(across)
        rings.append([p+across*(u*width)+up*(v*thickness+.001*(1.-4*u*u)) for u,v in profile])
    web.wrap(rings, True)
    web.cap(rings[0][::-1])
    web.cap(rings[-1])
    return web


def shell_back():
    # Cabin seat pan and back share one pressed load-bearing shell.
    stations = [(-.261, 3.447, .196), (-.231, 3.431, .250), (-.113, 3.425, .266),
                (.071, 3.430, .265), (.153, 3.464, .257), (.189, 3.548, .251),
                (.205, 3.702, .259), (.225, 3.907, .257), (.244, 4.070, .234),
                (.238, 4.123, .196)]
    ribs = (-1., -.982, -.913, -.82, -.65, -.34, 0, .34, .65, .82, .913, .982, 1.)
    front, rear = [], []
    for i,(y,z,w) in enumerate(stations):
        a, c = stations[max(0,i-1)], stations[min(i+1,len(stations)-1)]
        normal = X.cross(V((0,c[0]-a[0],c[1]-a[1]))).normalized()
        row = [V((u*w,y,z))+normal*(.047*abs(u)**6) for u in ribs]
        front.append(row)
        rear.append([p-normal*.014 for p in row])
    def border(g):
        return g[0]+[row[-1] for row in g[1:]]+g[-1][-2::-1]+[row[0] for row in g[-2:0:-1]]
    s = Surface()
    s.wrap(front, True, False)
    s.wrap(rear[::-1], True, False)
    s.wrap([border(rear),border(front)])
    return s


def bolster(sign):
    # The front of this roll moves out toward the driver's lower ribs; the top turns in.
    stations = [(3.521,.205,.009,.030,.050), (3.542,.216,.012,.048,.075),
                (3.585,.229,.032,.061,.089), (3.672,.242,.063,.062,.106),
                (3.805,.251,.103,.058,.110), (3.936,.243,.140,.056,.089),
                (4.037,.225,.159,.052,.069), (4.096,.205,.170,.045,.053),
                (4.121,.188,.173,.028,.035), (4.128,.183,.174,.013,.019)]
    # Interpolate center and radii separately; mathutils vectors have at most four axes.
    centers = interpolated([(x,y,z) for z,x,y,_,_ in stations])
    radii = interpolated([(rx,ry) for _,_,_,rx,ry in stations])
    rings = []
    for (x,y,z),(rx,ry) in zip(centers,radii):
        ring = []
        for i in range(40):
            a = math.tau*i/40
            c, s = math.cos(a), math.sin(a)
            ring.append(V((sign*x + rx*math.copysign(abs(c)**.81,c),
                           y+ry*math.copysign(abs(s)**.84,s), z)))
        rings.append(ring)
    shape = Surface()
    shape.wrap(rings, True)
    shape.cap(rings[0][::-1])
    shape.cap(rings[-1])
    return shape


def build(ctx):
    b = ctx.bench
    torso = ctx.obj("Axis | waist slew")
    targets = ["Pilot seat | "+s for s in ("pedestal","seat cushion","lumbar","shoulder","head restraint")]
    targets += ["Harness | lap buckle", "Dashboard | instrument binnacle", "Dashboard | glass screen"]
    targets += [f"Dashboard | readout {i}" for i in (1,2,3)]
    for side in ("L","R"):
        targets.extend(side+" "+s for s in ("seat | shoulder harness","seat | armrest","controls | gaiter",
                       "controls | stick","controls | hand grip","dash | gauge bezel","dash | dial glass",
                       "dash | dial needle","cabin | lamp bracket","cabin | overhead lamp"))
    ctx.remove(*targets)

    def part(name, geometry, mat, detail=1.):
        return b.part(PREFIX+name, geometry, mat, torso, detail)

    def pin(name, a, c, r, mat, sides=32):
        return b.pin(PREFIX+name, a, c, r, mat, torso, .90, sides)

    # These two finishes identify the guarded thumb controls and the instrument lamps.
    b.mats['button'] = basic("Cab controls | brick-red thermoset", (.27,.021,.012), .04, .35)[0]
    amber, shader = basic("Cab instruments | amber indicators", (.51,.240,.055), .12, .29)
    shader.inputs['Emission Color'].default_value = (.83,.313,.048,1)
    shader.inputs['Emission Strength'].default_value = .60
    b.mats['amber'] = amber

    def block(name, p, sizes, mat, cut=.018, bevel=.005):
        return b.block(PREFIX+name, p, sizes, mat, torso, cut, bevel)

    for sign, side in [(-1,"port"),(1,"starboard")]:
        block(side+" floor slide", (sign*.160,.005,3.351), (.068,.431,.106), "dark")
        block(side+" slider runner", (sign*.160,.002,3.413), (.047,.394,.040), "rim", .008,.003)
    arch = [(-.299,-.36),(.299,-.36),(.322,-.335),(.322,.219),(.268,.301),
            (.186,.357),(-.186,.357),(-.268,.301),(-.322,.219),(-.322,-.335)]
    opening = [(x*.924,z*.932) for x,z in arch]
    part("seat carrier back frame",plate((0,.300,3.89),X,Z,arch,.044,.005,opening),"inside")
    part("pressed suspension seat shell", shell_back(), "dark")
    pan = part("dished seat cushion", cushion(lambda u,v,n: V((u,-.032+v,3.516+n
               -.014*(1-(u/.270)**2) + .015*(v/.204)**2)), .268,.206,.058,.081,.006),"seat")
    pads = [pan]
    for label,zc,w,h,base,r in [("sacral pad",3.609,.184,.055,.079,.025),
                                ("lumbar pad",3.792,.192,.127,.106,.035),
                                ("upper back pad",4.025,.197,.105,.134,.034)]:
        def back(u,v,n):
            return V((u*(1+.043*v/h), base+.141*v-n-.014*(u/w)**2, zc+v))
        pads.append(part(label,cushion(back,w,h,r,.074,.007),"seat",1.08))
    for sign,side in [(-1,"port"),(1,"starboard")]:
        pads.append(part(side+" sculpted side bolster",bolster(sign),"seat",1.04))
        p = V((sign*.089,.197,4.098))
        pin(side+" head restraint post",p,p+Z*.083,.012,"rim")
        part(side+" post ferrule",lathe(p+Z*.026,Z,[(-.003,.019),(.014,.019),(.020,.014)],
             32,bore=.0123),"rubber")

    # Headrest end panels have small stitched depressions where the cover wraps the foam.
    def headrest(u,v,n):
        channel = .0042*math.exp(-((abs(u)-.119)/.0065)**2)
        return V((u,.140 + .074*v - n + channel,4.234+v))
    head_pad = part("padded head restraint",cushion(headrest,.174,.102,.041,.111,.011),"seat",1.09)

    bpy.context.view_layer.update()
    head_tree = BVHTree.FromPolygons([head_pad.matrix_world @ v.co for v in head_pad.data.vertices],
                                     [list(poly.vertices) for poly in head_pad.data.polygons])
    for sign,side in [(-1,"port"),(1,"starboard")]:
        seam = []
        for dz in (-.097,-.093,-.085,-.073,-.056,-.032,0,.032,.056,.073,.085,.093,.097):
            p = head_tree.ray_cast(V((sign*(.128-.006*(dz/.1)**2),-.35,4.234+dz)),Y,1.)[0]
            if p is not None:
                seam.append(p-Y*.00035)
        part(side+" headrest end-panel welt",hose(seam,.00145,10,3),"seat",1.03)
    trees = [BVHTree.FromPolygons([ob.matrix_world @ vert.co for vert in ob.data.vertices],
                                  [list(poly.vertices) for poly in ob.data.polygons]) for ob in pads]
    def front_of_foam(x,z):
        hits = []
        for offset in (-.026,0,.026):
            for tree in trees:
                p = tree.ray_cast(V((x+offset,-.45,z)),Y,1.)[0]
                if p is not None:
                    hits.append(p.y)
        return min(hits) if hits else .121

    buckle = V((0,-.111,3.591))
    face_up = V((0,.23,1)).normalized()
    out = X.cross(face_up)
    part("four-point buckle chassis",plate(buckle,X,face_up,chamfer_rect(.047,.034,.014),
         .023,.004),"dark")
    part("buckle release paddle",plate(buckle+out*.015,X,face_up,chamfer_rect(.037,.025,.009),
         .009,.0020),"nickel")
    part("buckle finger recess",plate(buckle+out*.020,X,face_up,chamfer_rect(.025,.007,.005),
         .0018,.00045),"dark")

    for sign, side in [(-1,"port"),(1,"starboard")]:
        top_anchor = V((sign*.185,.247,4.065))
        tab = drilled_plate(lambda x,z,d: top_anchor+X*x+Z*z-Y*d,
                            chamfer_rect(.048,.044,.011),[circle2d(0,-.020,.0085,20),
                            [(x,z+.016) for x,z in chamfer_rect(.033,.006,.003)]],.009,.0012)
        part(side+" upper belt anchor",tab,"rim")
        part(side+" anchor shoulder screw",socket_screw(top_anchor-Z*.020-Y*.004,-Y,.012),"dark")
        guide_z, guide_x = 3.863, sign*.151
        center = V((guide_x,front_of_foam(guide_x,guide_z)-.013,guide_z))
        gu = V((sign*.140,.137,1)).normalized()
        cross = (X-gu*X.dot(gu)).normalized()
        n = cross.cross(gu)
        guide_slots = [[(x,z+v) for x,z in chamfer_rect(.0318,.0068,.0022)] for v in (-.0107,.0107)]
        guide = drilled_plate(lambda x,z,d:center+cross*x+gu*z+n*d,
                              chamfer_rect(.0395,.0224,.006),guide_slots,.0086,.0009)
        part(side+" two-slot ladder adjuster",guide,"rim",1.08)
        def follows(x,z):
            return V((sign*x,front_of_foam(sign*x,z)-.0028,z))
        terminal = buckle + X*(sign*.098) + face_up*.019
        path = [top_anchor+Y*.007-Z*.003,top_anchor+Z*.015, V((sign*.187,.209,4.107)),
                V((sign*.192,.169,4.132)), V((sign*.195,.128,4.130)), follows(.189,4.109),
                follows(.183,4.069), follows(.169,3.999), follows(.158,3.933),
                center+gu*.031-n*.006,center+gu*.014-n*.006,center+gu*.010+n*.001,
                center+gu*.004+n*.007,center-gu*.004+n*.007,center-gu*.011+n*.001,
                center-gu*.015-n*.006,center-gu*.030-n*.005,follows(.146,3.802),
                follows(.133,3.731),V((sign*.119,.017,3.672)),V((sign*.105,-.063,3.637)),
                terminal+face_up*.016+out*.004,terminal+face_up*.005+out*.005,
                terminal,terminal-face_up*.004-out*.007,terminal-face_up*.017-out*.008]
        part(side+" threaded shoulder web",ribbon(path,X,.0585,.0043),"belt",1.13)
        mid = buckle + X*(sign*.082) + face_up*.011
        wing = [(-.051,-.017),(.029,-.024),(.054,-.011),(.050,.021),(.042,.025),
                (-.006,.022),(-.033,.011),(-.051,.008)]
        if sign < 0:
            wing = [(-x,z) for x,z in wing[::-1]]
        slot = [(x+sign*.016,z+.008) for x,z in chamfer_rect(.0308,.0064,.0025)]
        tongue = drilled_plate(lambda x,z,d:mid+X*x+face_up*z+out*d,wing,[slot],.010,.0010)
        part(side+" harness latch tongue",tongue,"nickel",1.03)
        hip = V((sign*.250,.014,3.505))
        pin(side+" lap pivot bolt",hip-X*.022,hip+X*.022,.017,"rim")
        part(side+" lap belt",ribbon([hip, V((sign*.217,-.034,3.535)),
             V((sign*.180,-.074,3.553)), V((sign*.139,-.092,3.570)),
             V((sign*.094,-.105,3.584)),buckle+X*(sign*.037)-out*.004],
             V((0,-.42,.91)),.048,.0038),"belt",1.07)

    for sign,side in [(-1,"port"),(1,"starboard")]:
        x = sign*.349
        yz = [(-.297,3.454),(-.261,3.422),(.121,3.422),(.153,3.461),(.153,3.596),
              (.115,3.625),(-.037,3.632),(-.072,3.653),(-.245,3.663),(-.297,3.629)]
        part(side+" side-stick pedestal",plate((x,0,0),Y,Z,yz,.128,.011),"inside")
        part(side+" padded elbow rest",cushion(lambda u,v,n:V((x+u,.051+v,3.664+n)),
             .070,.116,.024,.047,.004),"seat")
        stick = V((x,-.181,3.653))
        part(side+" stick gimbal bezel",lathe(stick,Z,[(0,.052),(.004,.055),(.011,.055),
             (.016,.047)],48,bore=.026),"dark")
        levels = [(.011,.046),(.017,.047),(.022,.041),(.026,.034),(.030,.041),
                  (.035,.041),(.039,.031),(.044,.027),(.048,.034),(.053,.033),
                  (.058,.025),(.062,.022),(.065,.027),(.070,.025),(.073,.020)]
        part(side+" folded rubber gaiter",lathe(stick,Z,levels,48,bore=.013),"rubber")
        axis = V((sign*.055,.090,1)).normalized()
        pin(side+" stick spindle",stick+Z*.036,stick+axis*.158,.013,"rim")
        p = stick+axis*.070
        grip_sections = [(0,.018,.017,0,0),(.011,.021,.020,0,0),(.027,.021,.020,.0003,0),
                         (.049,.0195,.0195,.0018,0),(.064,.023,.022,.0045,-.001),
                         (.077,.030,.024,.006,-.002),(.091,.034,.028,.007,-.0015),
                         (.101,.034,.028,.007,.0005),(.110,.029,.024,.006,.002),
                         (.115,.022,.020,.005,.003)]
        grip_rings = []
        for axial,rx,ry,lateral,aft in grip_sections:
            center_grip = p + axis*axial + X*sign*lateral + Y*aft
            grip_rings.append([center_grip+X*(rx*math.cos(math.tau*k/48))+
                               Y*(ry*math.sin(math.tau*k/48)) for k in range(48)])
        grip = Surface()
        grip.wrap(grip_rings,True)
        grip.cap(grip_rings[0][::-1])
        grip.cap(grip_rings[-1])
        part(side+" moulded side-stick grip",grip,"rubber")
        face_axis = V((sign*.13,-.54,.83)).normalized()
        cap = p+axis*.108 + V((sign*.005,-.008,.006))
        for index,(dx,r,material) in enumerate([(-.012,.009,"button"),(.009,.0064,"amber")],1):
            q = cap + X*(dx*sign)
            pin(f"{side} thumb cap {index}", q, q+face_axis*.009, r, material, 32)

    panel = V((0,-.404,3.424))
    up = V((0,.34,1)).normalized()
    normal = X.cross(up)
    def instrument(x,z,d=0.):
        return panel+X*x+up*z+normal*d
    for sign, side in [(-1,"port"),(1,"starboard")]:
        bracket = [(-.426,3.321),(-.416,3.289),(-.269,3.289),(-.251,3.306),
                   (-.259,3.325),(-.322,3.342),(-.346,3.422),(-.389,3.422)]
        part(side+" console mounting cleat",plate((sign*.211,0,0),Y,Z,bracket,.034,.004),"dark")
    outer = rounded(.287,.086,.032)
    inner = rounded(.270,.074,.023)
    part("console enclosure",plate(panel-X.cross(up)*.043,X,up,outer,.109,.008),"inside")
    part("console crash rim",plate(instrument(0,0,.014),X,up,outer,.021,.003,inner),"rubber")
    cutouts = [rounded(.105,.061,.009)]+[[(x+offset,z) for x,z in rounded(.052,.060,.007)]
                                        for offset in (-.189,.189)]
    face = drilled_plate(lambda x,z,d:instrument(x,z,.018+d),inner,cutouts,.016,.0024)
    part("three-bay console face",face,"nickel",1.11)
    part("instrument display well",plate(instrument(0,0,.015),X,up,rounded(.105,.060,.008),
         .005,.0008),"scope")
    # The original instrument is a teal circular sweep flanked by two six-position banks.
    screen = instrument(0,0,.020)
    for label,r,stroke in [("sweep circle",.047,.0023),("inner range scale",.027,.0013)]:
        part(label,lathe(screen,normal,[(0,r),(.0009,r)],80,bore=r-stroke),"display",1.14)
    def mark(name,x,z,length,width,angle):
        a = X*math.cos(angle)+up*math.sin(angle)
        c = -X*math.sin(angle)+up*math.cos(angle)
        part(name,plate(instrument(x,z,.0215),a,c,chamfer_rect(length*.5,width*.5,width*.25),
             .0013,.00022),"display",1.08)
    for i in range(12):
        a = i*math.tau/12
        mark(f"sweep graduation {i+1:02d}",.043*math.cos(a),.043*math.sin(a),
             .0063 if i%3==0 else .0036,.0019,a)
    mark("sweep radius",.014,.009,.033,.0017,.58)
    for i,(x,z) in enumerate([(-.020,.013),(.017,-.014),(.001,.004),(-.074,-.029),(-.072,-.035),
                              (.070,.034),(.071,.028)],1):
        mark(f"display return {i}",x,z,.006 if i<4 else .014,.0020,0)
    part("console cover glass",plate(instrument(0,0,.0245),X,up,rounded(.101,.057,.007),
         .003,.00065),"glass",1.04)
    for side, offset in [("port",-.189),("starboard",.189)]:
        controls = [(dx,dz) for dz in (-.035,0,.035) for dx in (-.025,.025)]
        inserts = [circle2d(dx,dz,.011,24) for dx,dz in controls]
        bank = drilled_plate(lambda x,z,d:instrument(x+offset,z,.015+d),rounded(.051,.059,.006),
                             inserts,.012,.0009)
        part(side+" annunciator insert",bank,"inside",1.02)
        for i,(dx,dz) in enumerate(controls):
            q = instrument(offset+dx,dz,.021)
            part(f"{side} switch collar {i+1}",lathe(q,normal,[(-.004,.0108),(.002,.0133),
                 (.006,.0127)],32,bore=.0096),"rim",.92)
            material = ("amber","rubber","amber","amber","rubber","amber")[(i+(2 if offset>0 else 0))%6]
            part(f"{side} indicator {i+1}",lathe(q,normal,[(0,.0094),(.005,.0094),
                 (.008,.0083),(.009,.0056)],32),material,1.04)
    for sign,side in [(-1,"port"),(1,"starboard")]:
        q = V((sign*.401,-.268,4.337))
        u = V((.80,0,-sign*.60))
        n = V((-sign*.38,-.78,-.50))
        n = (n-u*u.dot(n)).normalized()
        v = n.cross(u)
        mount = [(-.097,-.055),(.097,-.055),(.111,-.040),(.106,.044),(.079,.062),
                 (-.080,.062),(-.109,.041),(-.108,-.041)]
        part(side+" angled lamp housing",plate(q-n*.027,u,v,mount,.066,.008),"inside")
        rim = chamfer_rect(.078,.036,.009)
        window = chamfer_rect(.060,.022,.0045)
        part(side+" reading-light bezel",plate(q+n*.008,u,v,rim,.013,.0024,window),"rim")
        part(side+" recessed lamp diffuser",plate(q+n*.010,u,v,window,.006,.0016),"lamp")
        # A shaped backstay fastens the angled housing to the sheltered top corner of the cab.
        p = q-n*.040
        bracket = [(p.y-.044,p.z-.018),(p.y+.042,p.z-.020),(-.178,4.406),
                   (-.133,4.430),(-.133,4.461),(-.193,4.462),(-.240,4.424)]
        part(side+" lamp mounting stay",plate((p.x,0,0),Y,Z,bracket,.071,.003),"dark")
