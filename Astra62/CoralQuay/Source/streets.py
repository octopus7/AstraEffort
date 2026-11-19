"""Streets, harbor infrastructure and everyday life for the Coral Quay miniature."""

import math
import random

from citykit import Block


ROAD = -0.16
WATER = -0.85
TAU = 2.0 * math.pi
STREET_X = (-25.0, 1.0)
STREET_Y = (-12.0, 13.0)
BLOCK_X = ((-47.7, -28.15), (-21.85, -2.15), (4.15, 26.85))
BLOCK_Y = ((-37.7, -15.0), (-9.0, 10.0), (16.0, 37.7))
CURB = "#C0BAB1"
STRIPE = "#F4EAD2"
PATINA = "#396C71"
COPPER = "#E2AE69"
DOCK_WOOD = ("#B8865D", "#C8996A", "#C18D61", "#D0A87A")


def cut_rect(x0, y0, x1, y1, clip=0.0):
    if clip <= 0.0001:
        return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    c = min(clip, (x1 - x0) / 3.0, (y1 - y0) / 3.0)
    return [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c),
            (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]


def centered_rect(w, length, y=0.0, clip=0.12):
    return cut_rect(-w / 2, y - length / 2, w / 2, y + length / 2, clip)


def level(points, z):
    return [(x, y, z) for x, y in points]


def loft(m, layers, materials, deck=None):
    """Connect counterclockwise horizontal section rings."""
    m.face(list(reversed(level(layers[0][1], layers[0][0]))), materials[0])
    for i, ((z0, ring0), (z1, ring1)) in enumerate(zip(layers, layers[1:])):
        low, high = level(ring0, z0), level(ring1, z1)
        for j in range(len(low)):
            k = (j + 1) % len(low)
            m.face([low[j], low[k], high[k], high[j]], materials[i])
    m.face(level(layers[-1][1], layers[-1][0]), deck or materials[-1])


def ring(m, center, radius, tube, axis, colors, steps=20, sides=6):
    """Torus in a vertical plane, optionally with four color bands."""
    cx, cy, cz = center

    def vertex(i, j):
        angle, section = TAU * i / steps, TAU * j / sides
        radial = radius + tube * math.cos(section)
        u, v, n = radial * math.cos(angle), radial * math.sin(angle), tube * math.sin(section)
        if axis == "x":
            return cx + n, cy + u, cz + v
        return cx + u, cy - n, cz + v

    for i in range(steps):
        color = colors[(i * len(colors) // steps) % len(colors)]
        for j in range(sides):
            m.face([vertex(i, j), vertex(i + 1, j), vertex(i + 1, j + 1), vertex(i, j + 1)], color)


def make_base():
    base = Block("Blue enamel • cutaway pedestal", "Streets/Display plinth")
    base.prism(cut_rect(-47.98, -37.98, 53.98, 37.98, 0.90), -2.65, -2.43, "#263F4C", bevel=0.06)
    base.prism(cut_rect(-48, -38, 54, 38, 0.85), -2.43, -2.29, "#759E9A", bevel=0.025)
    base.prism(cut_rect(-47.98, -37.98, 53.98, 37.98, 0.82), -2.29, -1.88, "#3A6170", bevel=0.035)
    base.prism(cut_rect(-47.96, -37.96, 32.99, 37.96, 0.74), -1.89, -0.23, "#9A8372")
    base.prism(cut_rect(46.02, -37.96, 53.96, 37.96, 0.58), -1.89, -0.12, "#9A8372")
    base.prism(cut_rect(-47.94, -37.94, 27.04, 37.94, 0.68), -0.24, ROAD, "#545D5C", top="asphalt")
    base.finish()

    walks = Block("Nine chamfered pavement islands", "Streets/Pavement and crossings")
    for x0, x1 in BLOCK_X:
        for y0, y1 in BLOCK_Y:
            curb=cut_rect(x0,y0,x1,y1,0.87)
            inset=cut_rect(x0+0.19,y0+0.19,x1-0.19,y1-0.19,0.78)
            walks.face(list(reversed(level(curb,ROAD))),CURB)
            for i in range(len(curb)):
                j=(i+1)%len(curb)
                walks.face([(*curb[i],ROAD),(*curb[j],ROAD),(*curb[j],0),(*curb[i],0)],CURB)
                walks.face([(*curb[i],0),(*curb[j],0),(*inset[j],0),(*inset[i],0)],CURB)
            walks.face(level(inset,0),"paving")
            # Joints in the sill make the little cast curb stones read at close range.
            for x in range(math.ceil(x0 + 1.2), math.floor(x1 - 0.9), 2):
                for y in (y0 + 0.10, y1 - 0.10):
                    walks.box((x, y, 0.002), (0.030, 0.17, 0.004), "#9B9991")
            for y in range(math.ceil(y0 + 1.2), math.floor(y1 - 0.9), 2):
                for x in (x0 + 0.10, x1 - 0.10):
                    walks.box((x, y, 0.002), (0.17, 0.030, 0.004), "#9B9991")
    walks.finish()


def make_markings():
    m = Block("Zebra crossings • stop bars • center lines", "Streets/Pavement and crossings")
    z = ROAD + 0.007

    def mark(x, y, w, length, color=STRIPE):
        m.face([(x-w/2,y-length/2,z+.005),(x+w/2,y-length/2,z+.005),
                (x+w/2,y+length/2,z+.005),(x-w/2,y+length/2,z+.005)],color)

    for x in STREET_X:
        for k in range(-9, 10):
            y = k * 4.15 + 0.35
            if all(abs(y - crossing) > 5.65 for crossing in STREET_Y):
                start,end=max(-37.83,y-0.74),min(37.83,y+0.74)
                mark(x,(start+end)*0.5,0.105,end-start,"#E3C983")
    for y in STREET_Y:
        for k in range(-11, 7):
            x = k * 4.15 - 0.11
            if x < 25.0 and all(abs(x - crossing) > 5.65 for crossing in STREET_X):
                mark(x, y, 1.50, 0.105, "#E3C983")
    for x in STREET_X:
        for y in STREET_Y:
            for side in (-1, 1):
                for i in range(7):
                    d = (i - 3) * 0.775
                    mark(x + d, y + side * 3.95, 0.43, 1.05)
                    mark(x + side * 4.06, y + d, 1.05, 0.42)
            mark(x + 1.47, y - 5.12, 2.50, 0.12)
            mark(x - 1.47, y + 5.12, 2.50, 0.12)
            mark(x - 5.19, y - 1.42, 0.12, 2.42)
            mark(x + 5.19, y + 1.42, 0.12, 2.42)
    for y in STREET_Y:
        mark(25.08, y - 1.46, 0.16, 2.39)
        for dy in (-1.2, 0.0, 1.2):
            m.face([(26.09, y + dy - 0.36, z + 0.008),
                    (26.47, y + dy, z + 0.008),
                    (26.09, y + dy + 0.36, z + 0.008)], "#C6B582")
    for x, y in [(-23.45, -5.4), (-16.5, -13.65), (-26.4, 20.40), (-0.35, -24.7),
                 (9.45, 14.55), (-34.80, 11.57), (2.33, 32.7)]:
        m.cyl((x, y, z + 0.002), 0.27, 0.018, "#596463", segments=12)
        for offset in (-0.09, 0.0, 0.09):
            m.box((x + offset, y, z + 0.013), (0.026, 0.27, 0.008), "#7A8580")
    for x, y, along_y in [(-22.08,-25,True),(-28.00,3,True),(-2.05,24.4,True),
                          (4.01,-31.8,True),(-39.3,10.12,False),(-9.1,-14.86,False),
                          (17.4,-9.12,False),(10.8,15.86,False)]:
        w, l = (0.22, 0.62) if along_y else (0.62, 0.22)
        m.box((x,y,z), (w,l,0.018), "#454F50")
        for i in range(4):
            offset = (i-1.5)*0.13
            m.box((x+(0 if along_y else offset), y+(offset if along_y else 0), z+0.011),
                  (w-0.035 if along_y else 0.023, 0.023 if along_y else l-0.035, 0.006), "#848A80")
    m.finish()


def palm(number,x,y,h,r):
    m=Block(f"{number:02d} • salt-tolerant date palm","Props/Street trees",(x,y,0.15))
    lean=0.27
    for j in range(9):
        t0,t1=j/9,(j+1)/9
        m.beam((lean*t0*t0,0.04*t0,h*0.72*t0),(lean*t1*t1,0.04*t1,h*0.72*t1),
               h*(0.039-0.009*t0),"#967D58" if j%2 else "#AE956C",segments=9)
    for i in range(11):
        a=TAU*i/11+0.15*(number%3)
        reach=r*(0.85+0.15*math.sin(i*4.4))
        rise=0.44 if i%2 else 0.68
        root=(lean,0.04,h*0.72)
        for j in range(5):
            t0,t1=j/5,(j+1)/5
            def pt(t,side):
                frond_width=math.sin(math.pi*t)*r*0.145*side
                z=root[2]+h*(rise*math.sin(math.pi*t)-t*0.27)*0.31
                return (root[0]+reach*t*math.cos(a)-frond_width*math.sin(a),
                        root[1]+reach*t*math.sin(a)+frond_width*math.cos(a),
                        z-abs(frond_width)*0.68)
            for side,col in [(-1,"#77A468" if i%3 else "#92B575"),(1,"#5D916C" if i%3 else "#7CA36B")]:
                face=[pt(t0,0),pt(t1,0),pt(t1,side),pt(t0,side)]
                if j==0:
                    face=face[:3]
                elif j==4:
                    face=[face[0],face[1],face[3]]
                m.face(face if side>0 else list(reversed(face)),col)
        m.beam(root,(root[0]+0.30*math.cos(a),root[1]+0.30*math.sin(a),root[2]+0.34),0.039,
               "#8DA46B",segments=6)
    m.finish()


def flowers(m,x,y,length,heading=0):
    c,s=math.cos(heading),math.sin(heading)
    def pt(u,v,z):
        return x+u*c-v*s,y+u*s+v*c,z
    m.box(pt(0,0,0.26),(length,0.64,0.28),"#B8A487",bevel=0.095,rot=heading)
    m.box(pt(0,0,0.417),(length-0.12,0.49,0.045),"#897D5F",bevel=0.03,rot=heading)
    for i in range(max(3,round(length/0.34))):
        u=-(length-0.47)/2+i*0.32
        if u>(length-0.35)/2:
            break
        pos=pt(u,0.065*math.sin(3.0*i),0.56)
        m.ellipsoid(pos,(0.23,0.22,0.19),("#809B67","#94A66C","#77996A")[i%3],segments=8,rings=4)
        for j in range(3):
            delta=(j-1)*0.084
            m.ellipsoid(pt(u+delta,(j%2)*0.10-0.05,0.718+0.024*math.cos(i+j)),
                        (0.065,0.068,0.060),("#E3BB6D","#D68C77","#F0D9A1")[(i//2+j//2)%3],
                        segments=7,rings=4)


def bicycle(number,x,y,heading,color):
    m=Block(f"{number:02d} • harbor bicycle","Props/Bicycles",(x,y,0.02),heading)
    for yy in (-0.53,0.53):
        ring(m,(0,yy,0.335),0.292,0.037,"x",("#445656",),steps=16,sides=5)
        for j in range(5):
            a=j*math.pi/5
            m.beam((0,yy+0.26*math.cos(a),0.335+0.26*math.sin(a)),
                   (0,yy-0.26*math.cos(a),0.335-0.26*math.sin(a)),0.010,"#B5BCAB",segments=4)
        m.beam((-0.069,yy,0.335),(0.069,yy,0.335),0.037,"#819394",segments=6)
    crank=(0,-0.06,0.34)
    saddle=(0,-0.23,0.84)
    stem=(0,0.36,0.83)
    for a,b in [((0,-0.53,0.335),crank),((0,-0.53,0.335),saddle),(crank,saddle),
                (saddle,stem),(crank,stem),(stem,(0,0.53,0.335))]:
        m.beam(a,b,0.034,color,segments=7)
    m.beam(stem,(0,0.40,0.99),0.031,"metal",segments=7)
    m.beam((-0.22,0.40,0.99),(0.22,0.40,0.99),0.035,"#5F716D",segments=7)
    m.box((0,-0.25,0.89),(0.19,0.26,0.076),"#855E46",bevel=0.048)
    m.finish()


def notice(name,x,y,angle):
    m=Block(name,"Props/Quayside signs",(x,y,0.018),angle)
    for sx in (-0.43,0.43):
        m.cyl((sx,0,0.73),0.067,1.44,PATINA,segments=9)
        m.cyl((sx,0,0.08),0.115,0.15,"stone",segments=9)
    m.box((0,0,1.25),(1.06,0.15,1.36),"#4D7772",bevel=0.045)
    m.panel((-0.445,-0.079),(0.445,-0.079),0.658,1.848,"poster_ferry")
    m.panel((0.445,0.079),(-0.445,0.079),0.658,1.848,"poster_ferry")
    m.box((0,0,2.05),(1.38,0.19,0.37),"#E9C784",bevel=0.055)
    m.panel((-0.63,-0.099),(0.63,-0.099),1.906,2.191,"sign_quay")
    m.panel((0.63,0.099),(-0.63,0.099),1.906,2.191,"sign_quay")
    m.finish()


def traffic_signal(number,x,y,deg,go):
    m=Block(f"{number:02d} • crossing signal","Props/Street lighting",(x,y,0.0),math.radians(deg))
    m.cyl((0,0,0.10),0.133,0.20,"#939C88",segments=10)
    m.cyl((0,0,1.34),0.063,2.60,PATINA,segments=9)
    m.box((0,-0.005,2.64),(0.32,0.24,0.90),"#455B58",bevel=0.072)
    for j,(bright,dim) in enumerate([("#72AC84","#597B6D"),("#DDB566","#978B6B"),("#D67963","#8E7166")]):
        z=2.39+j*0.256
        on=(j==0 and go) or (j==2 and not go)
        m.beam((0,-0.107,z),(0,-0.143,z),0.087,bright if on else dim,segments=11)
        m.box((0,-0.176,z+0.093),(0.205,0.154,0.039),"#576D62",bevel=0.019)
    m.box((0,-0.02,0.94),(0.18,0.19,0.26),"#CBA35D",bevel=0.030)
    m.finish()


def landscaping():
    urban=[
        (-46.10,-35.74,3.15,1.13),(-29.0,-29.20,3.16,1.09),(-40.3,-15.70,2.96,1.04),
        (-21.16,-20.85,3.16,1.09),(-3.02,-35.15,3.29,1.11),(4.90,-28.83,3.12,1.05),
        (24.35,-36.12,3.24,1.11),(25.99,-16.0,3.03,1.07),
        (-46.18,-7.64,3.33,1.16),(-29.0,5.92,3.16,1.13),(-37.30,9.35,3.06,1.10),
        (-21.19,-6.92,3.02,1.05),(-2.82,7.73,3.12,1.05),(5.0,-7.90,3.06,1.07),
        (25.97,8.90,3.18,1.03),(-46.18,31.4,3.45,1.17),(-29.0,20.28,3.37,1.14),
        (-21.12,34.22,3.33,1.12),(-3.0,18.38,3.09,1.12),(4.96,29.6,3.27,1.07),
        (24.8,36.12,3.48,1.18),(18.54,16.72,2.97,1.04)]
    for i,(x,y,h,r) in enumerate(urban,1):
        tree(i,x,y,h,r,"pollarded lime",True)
    quay=[(29.14,-33.93,3.85,1.38),(28.92,-24.71,3.60,1.26),(28.93,-6.60,3.55,1.29),
          (29.04,7.17,3.61,1.28),(28.93,21.04,3.64,1.32),(29.09,34.28,3.78,1.38)]
    for i,(x,y,h,r) in enumerate(quay,30):
        tree(i,x,y,h,r,"harbor lime",True,0.021)
    park=[(51.49,-34.5,4.85,1.72,"sea oak"),(50.22,-29.88,4.25,0.88,"cypress"),
          (51.67,-15.12,4.57,1.65,"sea oak"),(50.48,-9.95,4.17,1.40,"sea oak"),
          (51.29,2.32,5.00,1.71,"sea oak"),(50.2,7.85,4.28,0.85,"cypress"),
          (51.62,19.14,4.77,1.68,"sea oak"),(51.54,34.62,4.90,1.72,"sea oak")]
    for i,(x,y,h,r,form) in enumerate(park,40):
        tree(i,x,y,h,r,form,False,0.146)
    palm(52,50.94,-22.60,4.86,1.89)
    palm(53,51.12,27.44,5.04,1.93)
    fixtures=Block("Wooden slat benches • flower troughs • bins","Props/Seating and planting")
    for x,y,a in [(29.36,-30.18,90),(29.28,-19.45,90),(29.27,-2.65,90),(29.35,4.55,90),
                  (29.28,24.62,90),(29.30,30.64,90),(48.23,-32.06,-90),(48.15,-18.34,-90),
                  (48.22,-3.55,-90),(48.20,20.62,-90),(48.23,31.67,-90),
                  (-29.0,-22.48,-90),(-21.19,3.46,90),(-14.65,16.62,0),(5.02,21.25,90)]:
        benches(fixtures,x,y,math.radians(a),0.02)
    for x,y in [(29.33,-28.62),(31.25,-17.59),(29.39,2.74),(29.36,26.11),
                (48.22,-16.94),(48.18,22.08),(-29.0,-20.98),(-21.15,5.02),(5.03,22.74)]:
        bin_at(fixtures,x,y,0.02)
    for x,y,length,deg in [(50.36,-36.20,2.16,0),(51.11,-26.38,2.37,90),
                           (51.29,-5.94,2.38,90),(51.57,17.56,2.17,0),(51.13,31.54,2.22,90),
                           (29.06,-9.24,1.92,90),(29.0,18.58,1.94,90)]:
        flowers(fixtures,x,y,length,math.radians(deg))
    for x,y in [(31.50,-34.8),(31.53,18.5),(47.30,-24.25)]:
        for off in (-0.37,0.37):
            for end in (-1,1):
                fixtures.beam((x+off,y+end*0.20,0.055),(x+off,y+end*0.20,0.64),
                              0.032,PATINA,segments=7)
            fixtures.beam((x+off,y-0.20,0.64),(x+off,y+0.20,0.64),0.034,PATINA,segments=7)
    fixtures.finish()
    bicycle(1,31.29,-34.82,0.13,"#C98365")
    bicycle(2,31.72,18.34,-0.05,"mustard")
    bicycle(3,47.18,-24.14,0.19,"#728F9D")
    notice("Ferry sailings • pier entrance",31.03,3.78,math.radians(-67))
    notice("Quay walking map • south square",29.04,-16.98,math.radians(-14))
    streetlamps=[(-28.75,-33.76,0),(-43.33,-15.66,90),(-21.17,-27.53,180),(-7.54,-15.70,90),
                 (4.83,-18.62,180),(20.46,-15.70,90),(-44.54,-8.36,-90),(-28.82,0.64,0),
                 (-21.14,7.59,180),(-4.64,-8.35,-90),(4.83,5.22,180),(22.3,-8.38,-90),
                 (-35.31,16.67,-90),(-28.83,30.23,0),(-21.12,24.94,180),(-6.27,16.68,-90),
                 (4.81,33.78,180),(22.89,16.65,-90)]
    for i,(x,y,deg) in enumerate(streetlamps,1):
        lamp(i,x,y,deg)
    for i,(x,y) in enumerate([(32.04,-36.65),(32.04,-27.78),(32.0,-18.45),
                              (32.03,-8.89),(31.98,0.25),(31.95,10.18),(32.03,16.16),
                              (32.01,23.55),(31.95,32.08),(46.92,-33.37),(46.94,-20.65),
                              (46.92,-9.78),(46.99,3.56),(47.09,9.85),(47.12,16.14),
                              (46.94,25.59),(46.92,35.24)],41):
        lamp(i,x,y,0,True)
    for i,(x,y,deg,go) in enumerate([(-28.62,-15.48,0,True),(-21.40,-8.53,90,False),
                                      (4.63,16.44,180,True),(-2.66,9.50,-90,False)],1):
        traffic_signal(i,x,y,deg,go)


def make_banks():
    m = Block("Quayside paving and cut stone coping", "Canal/Banks")
    m.prism(cut_rect(26.99, -37.90, 33.06, 37.90, 0.35), -0.32, -0.075, "#A5A499")
    m.prism(cut_rect(27.02, -37.87, 32.95, 37.87, 0.30), -0.076, 0.018, CURB, top="paving")
    m.prism(cut_rect(45.97, -37.90, 53.91, 37.90, 0.55), -0.17, 0.018, "#94A88F", top="paving")
    for y0, y1 in ((-37.5, 9.75), (16.48, 37.52)):
        m.prism(cut_rect(48.72, y0, 53.55, y1, 0.66), 0.015, 0.105, "#A3AC87")
        m.prism(cut_rect(48.86, y0 + 0.14, 53.40, y1 - 0.14, 0.59),
                0.105, 0.145, "#A2BA79", top="lawn")
        # A flush terracotta edging follows the park path.
        m.box((48.58, (y0+y1)*0.5, 0.024), (0.13, y1-y0-0.65, 0.012), "#C28F72")
    for x, water_side in ((33.00, 1), (46.00, -1)):
        for band in range(3):
            for i in range(-18, 19):
                y = i*2.12 + (band%2)*1.06
                start, end = max(-37.67, y-1.048), min(37.67, y+1.048)
                if end <= start:
                    continue
                h = 0.34
                m.box((x + 0.022*water_side, (start+end)*0.5, -1.01 + h*band),
                      (0.15, end-start, h-0.012),
                      ("#928E7E", "#A8A696", "#A1A397")[(i+band)%3])
        for i in range(-19,20):
            start, end = max(-37.74, i*1.97-0.98), min(37.74, i*1.97+0.98)
            if end>start:
                m.box((x, (start+end)*0.5, 0.015), (0.40, end-start, 0.16), "#C9C6AC", bevel=0.027)
    for y in (-31.0,-25.20,-17.0,-11.7,-4.5,5.6,19.0,26.8,34.6):
        for dy in (-0.34, 0.0, 0.34):
            m.box((31.98,y+dy,0.027), (0.65,0.105,0.012), "#DDBB75", rot=-0.45)
    m.finish()

    water = Block("Turquoise tidal channel", "Canal/Water")
    water.prism(cut_rect(32.97,-37.89,46.04,37.89,0.10), -1.89, -1.66, "#417586")
    water.prism(cut_rect(32.97,-37.90,46.04,37.90,0.10), -1.66, WATER, "#5CA9AD", top="water")
    water.finish()

    # Broken arcs give fixed little wavelets at piles and beside the moorings.
    ripples = Block("Current lines and mooring ripples", "Canal/Water")
    rng = random.Random(410)
    def crescent(cx,cy,rx,ry,a0,a1,color):
        for i in range(7):
            t0,t1 = i/7,(i+1)/7
            a,b = a0+(a1-a0)*t0,a0+(a1-a0)*t1
            wa=0.035+0.060*math.sin(math.pi*t0)
            wb=0.035+0.060*math.sin(math.pi*t1)
            z = WATER+0.012
            ripples.face([(cx+rx*math.cos(a),cy+ry*math.sin(a),z),
                          (cx+rx*math.cos(b),cy+ry*math.sin(b),z),
                          (cx+(rx-wb)*math.cos(b),cy+(ry-wb)*math.sin(b),z),
                          (cx+(rx-wa)*math.cos(a),cy+(ry-wa)*math.sin(a),z)], color)
    for _ in range(43):
        x,y = rng.uniform(34.0,45.0),rng.uniform(-36.8,36.8)
        r = rng.uniform(0.40,1.04)
        angle = rng.uniform(-2.35,-0.15)
        crescent(x,y,r,r*0.36,angle,angle+rng.uniform(0.7,1.65),
                 rng.choice(("#9BD8CF","#A9DCD1","#89C6C0")))
    for x,y,side in ((35.7,-7,-1),(35.7,3.5,-1),(37.45,-25.8,1),(44.2,23.2,-1),(43.7,-31,1)):
        for radius in (0.6,1.0):
            a = 0.1 if side==1 else 2.05
            crescent(x,y,radius,radius*0.48,a,a+1.5,"#B0DDD0")
    ripples.finish()


def bridge_height(x):
    t=min(1.0,max(0.0,(x-29.47)/(50.15-29.47)))
    return 0.115 + 1.58*math.sin(math.pi*t)**1.42


def bridge():
    m = Block("Tidegate footbridge • curved iron trusses", "Canal/Bridge", (0,13,0))
    start,end = 29.47,50.15
    height=bridge_height
    def arch(x):
        t=min(1.0,max(0.0,(x-32.35)/(46.70-32.35)))
        return height(x)+1.12+1.03*math.sin(math.pi*t)
    for x in (32.9,46.1):
        m.box((x,0,-0.22), (1.0,4.38,1.22), "#9D9F93", bevel=0.12)
        m.box((x,0,0.36), (1.19,4.53,0.22), "#CEC5AF", bevel=0.065)
        for side in (-1,1):
            m.box((x,side*1.80,0.53),(0.66,0.44,0.43),PATINA,bevel=0.065)

    # Bend the deck itself. Board joints and grain come from the wood image.
    count=16
    for i in range(count):
        x0=start+(end-start)*i/count
        x1=start+(end-start)*(i+1)/count
        z0,z1=height(x0),height(x1)
        m.face([(x0,-1.79,z0),(x1,-1.79,z1),(x1,1.79,z1),(x0,1.79,z0)],
               "deck_wood",[(0,(x0-start)/2.2),(0,(x1-start)/2.2),
                            (1,(x1-start)/2.2),(1,(x0-start)/2.2)])
        for side in (-1,1):
            y=side*1.79
            face=[(x0,y,z0-0.15),(x1,y,z1-0.15),(x1,y,z1),(x0,y,z0)]
            m.face(face if side<0 else list(reversed(face)), "#846B55")
    for side in (-1,1):
        y=side*1.73
        for i in range(18):
            x0=start+(end-start)*i/18
            x1=start+(end-start)*(i+1)/18
            z0,z1=height(x0),height(x1)
            m.beam((x0,y,z0-0.10),(x1,y,z1-0.10),0.127,PATINA,segments=8)
            m.beam((x0,y,z0+1.00),(x1,y,z1+1.00),0.073,"#4C8581",segments=8)
            m.beam((x0,y,z0+0.44),(x1,y,z1+0.44),0.034,"#5F8D83",segments=7)
            if i%2==0 or i in (1,17):
                m.beam((x0,y,z0+0.03),(x0,y,z0+1.02),0.052,PATINA)
                m.cyl((x0,y,z0+1.055),0.074,0.06,COPPER,segments=8)
        m.beam((end,y,height(end)),(end,y,height(end)+1.02),0.055,PATINA)
        for i in range(9):
            x0 = 32.35+(46.70-32.35)*i/9
            x1 = 32.35+(46.70-32.35)*(i+1)/9
            m.beam((x0,y,arch(x0)),(x1,y,arch(x1)),0.109,"#578A7E",segments=8)
            m.beam((x0,y,height(x0)+0.12),(x0,y,arch(x0)),0.069,PATINA,segments=8)
            if i<4:
                m.beam((x0,y,arch(x0)-0.08),(x1,y,height(x1)+0.13),0.060,"#769F8F",segments=7)
            elif i>4:
                m.beam((x0,y,height(x0)+0.13),(x1,y,arch(x1)-0.08),0.060,"#769F8F",segments=7)
            else:
                m.beam((x0,y,height(x0)+0.2),(x1,y,arch(x1)-0.08),0.052,"#769F8F",segments=7)
                m.beam((x0,y,arch(x0)-0.08),(x1,y,height(x1)+0.2),0.052,"#769F8F",segments=7)
            m.ellipsoid((x0,y+side*0.065,arch(x0)), (0.115,0.073,0.105), COPPER, segments=8, rings=4)
        m.beam((46.70,y,height(46.70)+0.08),(46.70,y,arch(46.70)),0.071,PATINA)
    m.finish()


def bollard(m,x,y,z=0.02,paint=PATINA):
    m.cyl((x,y,z+0.055),0.18,0.11,"#777D71",segments=10)
    m.cyl((x,y,z+0.22),0.115,0.34,paint,segments=10,top_radius=0.148)
    m.cyl((x,y,z+0.40),0.157,0.10,paint,segments=10)
    m.cyl((x,y,z+0.46),0.117,0.035,COPPER,segments=10)


def mooring_cleat(m,x,y,z):
    m.box((x,y,z+0.027),(0.25,0.47,0.054),"dark_metal",bevel=0.025)
    m.cyl((x,y,z+0.101),0.075,0.113,"metal",segments=9)
    m.beam((x,y-0.245,z+0.16),(x,y+0.245,z+0.16),0.06,"#627974",segments=8)


def pontoon(name,x0,x1,y0,y1,shore_x,ramp_y):
    m=Block(name,"Canal/Pontoons and harbor fittings")
    deck=-0.31
    m.prism(cut_rect(x0,y0,x1,y1,0.18),-0.68,deck-0.12,"#594D41")
    m.prism(cut_rect(x0+.03,y0+.012,x1-.03,y1-.012,.14),deck-.13,deck,
            "#AE815B",top="deck_wood")
    for x in (x0+0.09,x1-0.09):
        m.box((x,(y0+y1)*0.5,deck+0.025),(0.14,y1-y0-0.12,0.10),"#B39166")
        for y in (y0+0.35,y1-0.35):
            m.cyl((x,y,-0.49),0.15,1.63,"#786754",segments=11)
            m.cyl((x,y,0.25),0.17,0.24,"#EBDFB8",segments=11,top_radius=0.14)
        for y in (y0+1.2,y1-1.30):
            mooring_cleat(m,x,y,deck+0.05)
    jetty_x = x0+0.25 if shore_x<x0 else x1-0.25
    start=(shore_x,ramp_y,0.095)
    finish=(jetty_x,ramp_y,deck+0.13)
    verts=[(shore_x,ramp_y-.68,start[2]),(jetty_x,ramp_y-.68,finish[2]),
           (jetty_x,ramp_y+.68,finish[2]),(shore_x,ramp_y+.68,start[2])]
    uv=[(p[1]/2.4,p[0]/2.4) for p in verts]
    m.face(verts if shore_x<jetty_x else verts[::-1],"deck_wood",uv if shore_x<jetty_x else uv[::-1])
    for s in (-1,1):
        y=ramp_y+s*0.635
        m.beam((shore_x,y,start[2]-0.064),(jetty_x,y,finish[2]-0.064),0.072,PATINA)
        m.beam((shore_x,y,start[2]+0.67),(jetty_x,y,finish[2]+0.67),0.041,PATINA)
        for x,h in [(shore_x,start[2]),(jetty_x,finish[2])]:
            m.beam((x,y,h),(x,y,h+0.69),0.041,PATINA)
    m.finish()


def quay_fittings():
    m=Block("Harbor coping • mooring posts • life stations","Canal/Pontoons and harbor fittings")
    for x in (32.58,46.43):
        for y in (-35.7,-30.1,-24.8,-16.1,-10.3,-4.6,5.6,8.5,18.1,23.1,32.3,36.1):
            if (x>45 and y in (-30.1,23.1)) or (x<35 and y==-24.8):
                continue
            bollard(m,x,y)
    for x,y in ((31.97,-15.25),(32.04,7.0),(32.0,29.6),(46.66,-6.2),(46.66,33.85)):
        m.box((x,y,0.08),(0.40,0.46,0.12),"stone",bevel=0.045)
        m.box((x,y,0.69),(0.13,0.15,1.15),PATINA,bevel=0.03)
        m.box((x,y,1.19),(0.15,0.71,0.10),"#D5C499",bevel=0.055)
        for sign in (-1,1):
            ring(m,(x+0.12*sign,y,0.97),0.242,0.071,"x",("coral","cream")*4,steps=24,sides=6)
    for y in STREET_Y:
        for dy in (-2.15,0.0,2.15):
            bollard(m,27.48,y+dy,0.02,"#4B7372")
    # A brass compass set into the open turning square.
    cx,cy=29.78,-12.1
    m.cyl((cx,cy,0.028),1.04,0.019,"#A5926F",segments=32)
    m.cyl((cx,cy,0.042),0.97,0.015,"#C0C2AD",segments=32)
    m.cyl((cx,cy,0.054),0.83,0.012,"#8DA49A",segments=32)
    for i in range(8):
        a=TAU*i/8
        rr=0.77 if i%2==0 else 0.49
        point=(cx+rr*math.cos(a),cy+rr*math.sin(a),0.066)
        left=(cx+0.11*math.cos(a+math.pi/2),cy+0.11*math.sin(a+math.pi/2),0.066)
        right=(cx-0.11*math.cos(a+math.pi/2),cy-0.11*math.sin(a+math.pi/2),0.066)
        m.face([(cx,cy,0.066),point,left],"cream")
        m.face([(cx,cy,0.066),right,point],PATINA)
    m.finish()


def hull_ring(w,length,scale=1.0):
    return [(x*w*scale,y*length*scale) for x,y in (
        (0,0.5),(-0.29,0.433),(-0.45,0.30),(-0.50,0.075),(-0.49,-0.32),
        (-0.40,-0.475),(-0.29,-0.50),(0.29,-0.50),(0.40,-0.475),(0.49,-0.32),
        (0.50,0.075),(0.45,0.30),(0.29,0.433))]


def hull(m,w,length,h,color,gunwale):
    layers = [(-0.27,hull_ring(w,length,0.72)), (h*0.32,hull_ring(w,length,0.90)),
              (h*0.77,hull_ring(w,length,0.99)), (h*0.88,hull_ring(w,length,1.0)),
              (h,hull_ring(w,length,1.0))]
    loft(m,layers,["#345659",color,"cream",gunwale],deck="#B99266")
    inside=hull_ring(w,length,0.92)
    m.prism(inside,h,h+0.028,"#C49A6C")
    for i,(x,y) in enumerate(inside):
        xx,yy=inside[(i+1)%len(inside)]
        m.beam((x,y,h+0.032),(xx,yy,h+0.032),0.032,"#E5C494",segments=6)


def launch():
    m=Block("MV Clementine • two-tone passenger launch","Canal/Boats",(37.77,-2.0,WATER),-0.023)
    w,length=3.43,10.60
    deck=0.76
    hull(m,w,length,deck,"#C6654F","#486E70")
    for sx in (-1,1):
        for y in (-3.45,-1.5,0.70,2.45):
            m.ellipsoid((sx*1.68,y,0.45),(0.105,0.15,0.30), "#425B59",segments=9,rings=5)
            m.beam((sx*1.66,y,0.71),(sx*1.70,y-0.06,0.57),0.023,"sand",segments=6)
    cabinlow=cut_rect(-1.27,-3.05,1.27,2.11,0.27)
    cabinhigh=cut_rect(-1.18,-2.95,1.18,1.86,0.22)
    loft(m,[(0.78,cabinlow),(1.08,cabinlow),(2.17,cabinhigh)],["#4E8984","cream"])
    for sx in (-1,1):
        for j in range(5):
            ya=-2.66+j*0.84
            verts=[(sx*1.274,ya,1.17),(sx*1.274,ya+0.70,1.17),
                   (sx*1.193,ya+0.70,1.99),(sx*1.193,ya,1.99)]
            m.face(verts if sx==1 else list(reversed(verts)),
                   ("#417782","#61999C","#507F86")[j%3])
            m.beam((sx*1.285,ya,1.125),(sx*1.285,ya+0.70,1.125),0.023,COPPER,segments=6)
        m.beam((sx*1.31,-2.70,1.03),(sx*1.31,1.76,1.03),0.038,"#A96E4C",segments=8)
    for j in range(3):
        xa=-0.96+j*0.67
        m.face([(xa+0.57,2.105,1.17),(xa,2.105,1.17),(xa,1.91,2.01),(xa+0.57,1.91,2.01)],
               ("#376675","#498793","#61999C")[j])
    for j in range(3):
        xa=-0.94+j*0.65
        m.face([(xa,-3.060,1.18),(xa+0.54,-3.060,1.18),(xa+0.54,-2.97,1.99),(xa,-2.97,1.99)],"glass")
    m.prism(cut_rect(-1.40,-3.22,1.40,2.15,0.31),2.14,2.24,"#376D72")
    m.prism(cut_rect(-1.36,-3.16,1.36,2.12,0.30),2.235,2.31,"#EDDDB1")
    m.prism(cut_rect(-0.79,-1.91,0.79,-0.25,0.15),2.30,2.42,"#D0B787")
    for y in (-1.66,-1.38,-1.10,-0.82,-0.54):
        m.box((0,y,2.44),(1.11,0.046,0.025),"#907F64")
    m.cyl((0,-2.56,2.59),0.24,0.57,"#BD6552",segments=16,top_radius=0.22)
    m.cyl((0,-2.56,2.89),0.25,0.12,"#425D60",segments=16)
    m.cyl((0,1.02,2.42),0.115,0.23,"cream",segments=12)
    m.beam((0,1.02,2.40),(0,1.02,3.31),0.04,"#947446",segments=8)
    m.face([(0,1.02,3.29),(0.02,0.30,3.13),(0,1.02,2.98)],"coral")
    m.cyl((0,1.02,3.33),0.052,0.06,COPPER,segments=8)
    for sx in (-1,1):
        for y in (-3.55,-1.3,0.8,2.54,3.80):
            width=1.59 if y<2.6 else 1.13
            m.beam((sx*width,y,deck+0.02),(sx*width,y,deck+0.55),0.032,"cream",segments=7)
        stations=[(sx*1.44,-3.85),(sx*1.59,-3.55),(sx*1.59,2.54),(sx*1.13,3.80),(0,5.02)]
        for aa,bb in zip(stations,stations[1:]):
            m.beam((*aa,deck+0.54),(*bb,deck+0.54),0.042,"cream",segments=8)
        ring(m,(sx*1.32,-2.17,1.41),0.24,0.066,"x",("coral","cream")*4,steps=24)
    m.prism(cut_rect(-0.51,2.66,0.51,3.55,0.14),deck+0.03,deck+0.16,PATINA)
    for x in (-0.44,0.44):
        mooring_cleat(m,x,4.26,deck+0.04)
    m.finish()


def skiff(name,x,y,heading,length,w,paint,interior,kind):
    m=Block(name,"Canal/Boats",(x,y,WATER),heading)
    h=0.43 if kind=="row" else 0.54
    hull(m,w,length,h,paint,"#785D4B")
    m.prism(hull_ring(w,length,0.80),h+0.024,h+0.055,interior)
    for station in (-0.27,-0.05,0.15):
        m.box((0,station*length,h+0.13),(w*(0.71 if station<0.14 else 0.61),0.21,0.16),
              "#DBB579",bevel=0.045)
    for sx in (-1,1):
        m.beam((sx*w*0.28,-length*0.27,h+0.18),(sx*w*0.37,length*0.15,h+0.22),0.035,
               "#A87545",segments=7)
    if kind=="fishing":
        deck=cut_rect(-w*0.30,-length*0.11,w*0.30,length*0.18,0.13)
        loft(m,[(h+0.04,deck),(h+0.44,deck),(h+1.03,deck)],["cream","glass"])
        for xx in (-w*0.30,w*0.30):
            for yy in (-length*0.09,length*0.15):
                m.box((xx,yy,h+0.76),(0.08,0.09,0.65),"cream")
        m.prism(cut_rect(-w*0.38,-length*0.14,w*0.38,length*0.21,0.11),
                h+1.00,h+1.11,paint)
        m.beam((0,length*0.02,h+1.08),(0,length*0.02,h+1.73),0.032,"cream",segments=7)
        m.face([(0,length*0.02,h+1.68),(0.01,-0.46,h+1.53),(0,length*0.02,h+1.41)],"mustard")
        m.box((-w*0.19,-length*0.30,h+0.32),(0.54,0.52,0.39),"#9A7051",bevel=0.03)
    elif kind=="outboard":
        m.prism(cut_rect(-w*0.29,0,w*0.29,length*0.18,0.12),h+0.04,h+0.19,"cream")
        for sx in (-1,1):
            m.beam((sx*w*0.30,length*0.03,h+0.17),(sx*w*0.27,length*0.01,h+0.64),0.037,"metal")
        m.face([(-w*0.30,length*0.03,h+0.18),(w*0.30,length*0.03,h+0.18),
                (w*0.27,length*0.01,h+0.63),(-w*0.27,length*0.01,h+0.63)],"glass_light")
        m.box((0,-length*0.475,h+0.23),(0.42,0.38,0.47),"navy",bevel=0.08)
    m.finish()


def harbor():
    make_banks()
    bridge()
    pontoon("Ferry floating stage",34.18,35.79,-8.45,4.75,32.68,2.86)
    pontoon("South fishers' finger pier",36.70,38.00,-26.75,-18.90,32.68,-22.60)
    pontoon("Park dinghy landing",43.85,45.14,-34.00,-27.20,46.28,-28.75)
    pontoon("Northern boating club slip",44.05,45.37,21.20,30.60,46.28,23.90)
    quay_fittings()
    launch()
    skiff("Marigold • day fishing boat",39.33,-22.03,-0.061,5.63,1.94,"mustard","#527E79","fishing")
    skiff("Sea glass • varnished rowing skiff",42.65,-30.45,0.047,4.20,1.55,
          "#92BEB0","#A67B53","row")
    skiff("Ruby • little motor cruiser",42.74,25.43,-0.045,5.35,1.89,
          "#AC534D","#D2B187","outboard")
    ropes=Block("Woven breast lines on the moored craft","Canal/Pontoons and harbor fittings")
    for a,b in [((35.70,-7.2,-0.12),(36.62,-5.92,-0.09)),((35.73,3.45,-0.10),(37.27,2.17,-0.08)),
                ((37.89,-24.94,-0.12),(38.60,-23.98,-0.30)),((37.91,-20.05,-0.12),(38.90,-20.02,-0.30)),
                ((43.91,-32.47,-0.13),(43.14,-31.81,-0.41)),((44.13,28.85,-0.13),(43.03,27.57,-0.31))]:
        mid=((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2-0.12)
        ropes.beam(a,mid,0.029,"#9B805E",segments=6)
        ropes.beam(mid,b,0.029,"#9B805E",segments=6)
    for x,y,col in [(40.75,-11.90,"#D5A553"),(43.65,6.15,"#AC6557"),(39.12,33.05,"#4F9181")]:
        ropes.cyl((x,y,WATER+0.13),0.22,0.28,col,segments=12,top_radius=0.16)
        ropes.cyl((x,y,WATER+0.37),0.10,0.23,"cream",segments=10,top_radius=0.075)
        ropes.cyl((x,y,WATER+0.52),0.084,0.10,col,segments=10,top_radius=0.05)
    ropes.finish()


def car(number,x,y,heading,paint,roof_paint,kind):
    """A small post-war city car, facing local +Y."""
    m=Block(f"{number:02d} • {kind}","Streets/Motor traffic",(x,y,ROAD),heading)
    spec={
        "city saloon": (1.74,3.94,0.93,1.53,-1.31,0.96),
        "compact": (1.62,3.35,0.92,1.49,-1.12,0.87),
        "estate": (1.77,4.20,0.97,1.61,-1.62,1.09),
        "cab": (1.78,4.12,0.97,1.58,-1.37,1.03),
        "delivery van": (1.81,4.37,1.02,2.01,-1.69,1.10),
    }
    w,length,belt,high,rear,front=spec[kind]
    s0=centered_rect(w*0.90,length*0.95,clip=0.25)
    s1=centered_rect(w,length,clip=0.32)
    s2=centered_rect(w*0.98,length-0.11,clip=0.27)
    s3=centered_rect(w*0.90,length-0.27,clip=0.27)
    loft(m,[(0.36,s0),(0.50,s1),(belt-0.14,s2),(belt,s3)],["#516567",paint,paint],deck=paint)
    for sign in (-1,1):
        for wy in (-length*0.305,length*0.286):
            inner=sign*(w*0.421)
            outer=sign*(w*0.528)
            m.beam((inner,wy,0.316),(outer,wy,0.316),0.310,"#34434A",segments=14)
            m.beam((outer,wy,0.316),(outer+sign*0.025,wy,0.316),0.184,"#A9B9AF",segments=12)
            m.beam((outer+sign*0.024,wy,0.316),(outer+sign*0.039,wy,0.316),0.093,roof_paint,segments=10)
        m.box((sign*w*0.489,-0.12,belt-0.15),(0.055,length*0.57,0.045),"#D8D6BB",bevel=0.015)
    xlo=w*0.431
    xhi=w*(0.392 if kind=="delivery van" else 0.364)
    rear_hi=rear+(0.12 if kind in ("estate","delivery van") else 0.33)
    front_hi=front-(0.24 if kind=="delivery van" else 0.40)
    cabin0=cut_rect(-xlo,rear,xlo,front,0.143)
    cabin1=cut_rect(-xhi,rear_hi,xhi,front_hi,0.16)
    loft(m,[(belt-0.015,cabin0),(high,cabin1)],[roof_paint],deck=roof_paint)
    za=belt+0.083
    zb=high-0.105
    def at(a,b,z):
        t=(z-(belt-0.015))/(high-belt+0.015)
        return a+(b-a)*t
    lo_x,hi_x=at(xlo,xhi,za),at(xlo,xhi,zb)
    front_lo,front_up=at(front,front_hi,za),at(front,front_hi,zb)
    rear_lo,rear_up=at(rear,rear_hi,za),at(rear,rear_hi,zb)
    for sign in (-1,1):
        ca,cb=sign*(lo_x+0.008),sign*(hi_x+0.008)
        for j in range(2):
            f0=0.05 if j==0 else 0.55
            f1=0.51 if j==0 else 0.95
            yl0=rear_lo+0.12+(front_lo-rear_lo-0.24)*f0
            yl1=rear_lo+0.12+(front_lo-rear_lo-0.24)*f1
            yu0=rear_up+0.13+(front_up-rear_up-0.26)*f0
            yu1=rear_up+0.13+(front_up-rear_up-0.26)*f1
            pts=[(ca,yl0,za),(ca,yl1,za),(cb,yu1,zb),(cb,yu0,zb)]
            if kind=="delivery van" and j==0:
                side_mat=paint
            else:
                side_mat="#447582" if j==0 else "#68999D"
            m.face(pts if sign>0 else list(reversed(pts)),side_mat)
        for yy in (-0.53,0.36):
            m.box((sign*(w*0.457),yy,belt-0.04),(0.041,0.18,0.042),"cream",bevel=0.008)
        m.box((sign*(w*0.50),front-0.28,belt+0.125),(0.18,0.18,0.10),paint,bevel=0.045)
    for endface in (1,-1):
        ya=(front_lo+0.01) if endface==1 else (rear_lo-0.01)
        yb=(front_up+0.01) if endface==1 else (rear_up-0.01)
        pts=[(lo_x-0.12,ya,za),(-lo_x+0.12,ya,za),(-hi_x+0.14,yb,zb),(hi_x-0.14,yb,zb)]
        m.face(pts if endface==1 else list(reversed(pts)), "#427681" if endface==-1 else "#79A9AA")
    m.prism(cut_rect(-xhi-0.027,rear_hi-0.029,xhi+0.027,front_hi+0.029,0.16),
            high-0.012,high+0.038,roof_paint,bevel=0.012)
    for endface in (-1,1):
        yy=endface*(length*0.50-0.02)
        m.box((0,yy,0.489),(w*0.75,0.17,0.12),"#B3BBB0",bevel=0.045)
        for sign in (-1,1):
            m.box((sign*w*0.326,yy-endface*0.010,belt-0.18),
                  (0.30,0.124,0.15),"#FFF0C6" if endface==1 else "#B45245",bevel=0.046)
        m.box((0,yy+endface*0.068,0.56),(0.38,0.036,0.105),"#E6D3A6",bevel=0.010)
    m.box((0,length*0.50-0.018,belt-0.20),(0.56,0.065,0.08),"#607778",bevel=0.022)
    if kind=="cab":
        m.box((0,-0.08,high+0.111),(0.54,0.30,0.17),"mustard",bevel=0.055)
        m.box((0,0.077,high+0.112),(0.31,0.018,0.071),"#584F43")
    elif kind=="estate":
        for side in (-1,1):
            m.beam((side*xhi*0.66,rear_hi+0.26,high+0.102),
                   (side*xhi*0.66,front_hi-0.24,high+0.102),0.032,"metal",segments=7)
    elif kind=="delivery van":
        for offset in (-0.40,-0.13,0.13,0.40):
            m.box((offset,(rear_hi+front_hi)*0.5,high+0.056),
                  (0.045,front_hi-rear_hi-0.55,0.045),roof_paint,bevel=0.012)
    m.finish()


def traffic():
    vehicles=[
        (-23.52,-27.4,0,"#74AFA1","cream","compact"),
        (-26.48,-1.70,180,"#D2A14B","#E7C785","city saloon"),
        (-23.52,24.25,0,"#BE5B4F","#F2DCB4","estate"),
        (-26.48,32.10,180,"#C6AF78","cream","delivery van"),
        (2.48,-22.05,0,"#E1A34A","cream","cab"),
        (-0.47,-32.10,180,"#438D8A","#A5CEC0","compact"),
        (2.48,1.64,0,"#D78575","#F1DFBF","city saloon"),
        (-0.47,26.90,180,"#739BAE","cream","delivery van"),
        (-39.7,-13.45,-90,"#D76F58","cream","city saloon"),
        (-13.5,-10.55,90,"#668B7C","#C5CFAD","estate"),
        (11.4,-13.45,-90,"#6EA391","#C5D6B1","compact"),
        (18.8,-10.55,90,"#E5AA50","#F1CD7F","cab"),
        (-37.5,14.48,90,"#488B91","cream","delivery van"),
        (-14.1,11.54,-90,"#568E91","#E2DABC","city saloon"),
        (-8.38,14.48,90,"#C96D5C","#D48672","compact"),
        (14.05,11.54,-90,"#D0AE66","#EEE4C8","estate"),
    ]
    for i,(x,y,deg,paint,roof,kind) in enumerate(vehicles,1):
        car(i,x,y,math.radians(deg),paint,roof,kind)


TREE_COLORS=[
    ("leaf_shade","leaf_canopy","leaf_canopy","leaf_sun"),
    ("leaf_canopy","leaf_canopy","leaf_sun","leaf_sun"),
    ("leaf_shade","leaf_shade","leaf_canopy","leaf_canopy"),
]


def tree(number,x,y,h,r,form,grate,base=0.0):
    seed=699+number*37
    rng=random.Random(seed)
    palette=TREE_COLORS[(number*3+number//4)%len(TREE_COLORS)]
    m=Block(f"{number:02d} • {form}","Props/Street trees",(x,y,base),rng.uniform(-0.9,0.9))
    if grate:
        m.prism(cut_rect(-0.45,-0.45,0.45,0.45,0.11),0.003,0.05,"#909D8C")
        m.prism(cut_rect(-0.36,-0.36,0.36,0.36,0.09),0.049,0.065,"#6F7E69")
        for angle in (0,math.pi/2,math.pi/4,-math.pi/4):
            m.box((0,0,0.072),(0.69,0.026,0.014),"#A8AA92",rot=angle)
    radius=h*0.036
    stem=h*(0.59 if form!="cypress" else 0.45)
    lean=rng.uniform(-0.10,0.10)
    m.beam((0,0,0.04),(lean,0.04,stem),radius,"#907050",segments=9)
    m.cyl((0,0,0.145),radius*1.24,0.28,"#8F7151",segments=9,top_radius=radius*0.94)
    if form=="cypress":
        for j,(z,rs,vs,off) in enumerate(((0.55,0.84,0.30,0),(0.69,0.73,0.29,0.12),
                                            (0.81,0.51,0.20,-0.02))):
            m.ellipsoid((off*r,0.02*r,z*h),(rs*r,rs*0.84*r,vs*h),palette[j],segments=10,rings=7)
    else:
        for i in range(3):
            a=TAU*i/3+0.17
            tip=(lean+math.cos(a)*r*0.49,math.sin(a)*r*0.49,h*(0.65+0.04*i))
            m.beam((lean*0.70,0,stem*0.72),tip,radius*0.57,"#98714F",segments=7)
        m.ellipsoid((lean,0,0.70*h),(r*0.87,r*0.84,h*0.20),palette[0],segments=11,rings=6)
        for j in range(5):
            a=j*TAU/5+rng.uniform(-0.13,0.13)
            dist=r*rng.uniform(0.31,0.45)
            z=h*(0.72+rng.uniform(-0.035,0.040))
            rad=r*rng.uniform(0.61,0.73)
            m.ellipsoid((math.cos(a)*dist+lean,math.sin(a)*dist,z),
                        (rad,rad*rng.uniform(0.83,1.04),h*rng.uniform(0.14,0.19)),
                        palette[1 if j%3 else 2],segments=10,rings=6)
        m.ellipsoid((lean-0.11*r,0.07*r,0.837*h),(0.74*r,0.67*r,0.164*h),
                    palette[2],segments=11,rings=6)
        m.ellipsoid((lean-0.39*r,-0.12*r,0.83*h),(0.38*r,0.41*r,0.117*h),
                    palette[3],segments=9,rings=5)
    m.finish()


def benches(m,x,y,heading=0,z=0.02):
    """Seat faces local -Y. Its back and slats are visible from either bank."""
    co,si=math.cos(heading),math.sin(heading)
    def pt(u,v,h):
        return x+u*co-v*si,y+u*si+v*co,z+h
    for u in (-0.63,0.63):
        for v in (-0.22,0.22):
            m.beam(pt(u,v,0.04),pt(u,v,0.48),0.062,PATINA,segments=8)
        m.beam(pt(u,-0.30,0.40),pt(u,0.25,0.40),0.063,PATINA,segments=8)
        m.beam(pt(u,0.23,0.40),pt(u,0.31,0.91),0.057,PATINA,segments=8)
    for j in range(4):
        m.box(pt(0,-0.23+0.143*j,0.49),(1.72,0.128,0.076),DOCK_WOOD[j],bevel=0.018,rot=heading)
    for j in range(2):
        m.box(pt(0,0.28+0.030*j,0.70+0.16*j),(1.71,0.083,0.12),
              DOCK_WOOD[j+1],bevel=0.022,rot=heading)


def bin_at(m,x,y,z):
    m.cyl((x,y,z+0.34),0.212,0.65,"#54817C",segments=12,top_radius=0.248)
    m.cyl((x,y,z+0.66),0.262,0.083,PATINA,segments=12)
    m.cyl((x,y,z+0.716),0.207,0.042,"#344E51",segments=12)
    for i in range(9):
        a=TAU*i/9
        m.beam((x+0.213*math.cos(a),y+0.213*math.sin(a),z+0.07),
               (x+0.244*math.cos(a),y+0.244*math.sin(a),z+0.61),0.013,"#86A296",segments=5)


def lamp(number,x,y,deg,harbor=False):
    m=Block(f"{number:02d} • {'pier lantern' if harbor else 'curved streetlight'}",
            "Props/Street lighting",(x,y,0.022),math.radians(deg))
    m.cyl((0,0,0.075),0.18 if harbor else 0.155,0.15,"#6C8079",segments=12)
    m.cyl((0,0,0.34),0.12,0.46,PATINA,segments=10,top_radius=0.088)
    h=2.62 if harbor else 3.70
    m.cyl((0,0,(h+0.54)/2),0.075,h-0.54,"#4C6E6E",segments=10,top_radius=0.057)
    m.cyl((0,0,0.58),0.107,0.12,"#788980",segments=10)
    if harbor:
        m.cyl((0,0,h+0.012),0.24,0.13,PATINA,segments=8,top_radius=0.19)
        m.cyl((0,0,h+0.27),0.185,0.39,"#F3DC9F",segments=8,top_radius=0.27)
        for j in range(4):
            a=TAU*j/4+math.pi/4
            m.beam((0.18*math.cos(a),0.18*math.sin(a),h+0.08),
                   (0.266*math.cos(a),0.266*math.sin(a),h+0.48),0.023,PATINA,segments=6)
        m.cyl((0,0,h+0.503),0.326,0.13,"#477675",segments=8,top_radius=0.25)
        m.cyl((0,0,h+0.64),0.25,0.18,PATINA,segments=8,top_radius=0.055)
        m.ellipsoid((0,0,h+0.751),(0.059,0.059,0.065),COPPER,segments=8,rings=4)
    else:
        path=[(0,0,h-0.06),(0.07,0,h+0.19),(0.25,0,h+0.33),(0.51,0,h+0.35),
              (0.73,0,h+0.22),(0.78,0,h+0.10)]
        for a,b in zip(path,path[1:]):
            m.beam(a,b,0.055,"#4C6E6E",segments=8)
        m.cyl((0.78,0,h+0.01),0.277,0.22,"#447476",segments=12,top_radius=0.079)
        m.ellipsoid((0.78,0,h-0.096),(0.222,0.222,0.074),"#F7E8BC",segments=12,rings=5)
    m.finish()


COATS=("#C87564","#709C99","#DFB15E","#728DA6","#B98C88","#92A274","#DFB995","#749C80")
SKIN=("#D8A57D","#AE7A59","#DBB28F","#A57151","#C29472")
HAIR=("#584C43","#71604C","#554741","#AD8959","#746456","#A8A59C")
TROUSERS=("#586979","#6C756A","#826D63","#4F6870")


def person(number,x,y,z,angle,height):
    m=Block(f"{number:02d} • {'ferry crew' if number==37 else 'waterfront resident'}",
            "Props/Residents",(x,y,z),math.radians(angle))
    factor=height/1.69
    coat=COATS[(number*3+number//7)%len(COATS)]
    pants=TROUSERS[number%len(TROUSERS)]
    skin=SKIN[(number+number//5)%len(SKIN)]
    hair=HAIR[(number*5+number//4)%len(HAIR)]
    if number==37:
        coat,pants,hair="cream","navy","#6D5F4E"
    def p(xl,yl,zl):
        return (xl*factor,yl*factor,zl*factor)
    def ell(center,radii,mat,segments=9,rings=5):
        m.ellipsoid(p(*center),p(*radii),mat,segments=segments,rings=rings)
    def limb(a,b,r,mat):
        m.beam(p(*a),p(*b),r*factor,mat,segments=8)
    walk=(0.065,0.12,0.15,0.04)[number%4]
    for sign in (-1,1):
        fy=sign*walk
        hip=(sign*0.086,0,0.83)
        knee=(sign*0.089,fy*0.63+0.019,0.43)
        ankle=(sign*0.10,fy,0.105)
        limb(hip,knee,0.080,pants)
        limb(knee,ankle,0.064,pants)
        ell((sign*0.10,fy+0.041,0.079),(0.082,0.145,0.068),"#544F48")
    ell((0,-0.004,0.83),(0.183,0.123,0.166),pants)
    if number%5 in (2,3):
        bottom=centered_rect(0.47*factor,0.32*factor,clip=0.08*factor)
        waist=centered_rect(0.31*factor,0.23*factor,clip=0.06*factor)
        loft(m,[(0.72*factor,bottom),(1.02*factor,waist)],[coat])
    ell((0,0,1.105),(0.20,0.139,0.283),coat,segments=10,rings=6)
    for sign in (-1,1):
        swing=-sign*walk*0.76
        elbow=(sign*0.226,swing*0.5-0.022,1.04)
        hand=(sign*0.245,swing+0.032,0.875)
        limb((sign*0.158,0,1.268),elbow,0.073,coat)
        limb(elbow,hand,0.059,coat)
        ell(hand,(0.061,0.061,0.072),skin,segments=8,rings=4)
    limb((0,0,1.30),(0,0.01,1.47),0.081,skin)
    ell((0,0.014,1.515),(0.141,0.135,0.17),skin,segments=10,rings=6)
    ell((0,-0.035,1.612),(0.149,0.136,0.093),hair)
    ell((0,0.132,1.518),(0.043,0.053,0.045),skin,segments=8,rings=4)
    if number%5==0 or number==37:
        cap="#E6D5B1" if number!=37 else "cream"
        ell((0,-0.005,1.652),(0.160,0.153,0.077),cap)
        ell((0,0.11,1.625),(0.140,0.115,0.034),cap)
    elif number%4==1:
        ell((0,-0.122,1.52),(0.095,0.075,0.110),hair)
    if number%4==0:
        m.box(p(-0.205,0.045,0.78),p(0.120,0.214,0.214),"#BC9867",bevel=0.033)
        limb((-0.158,-0.015,1.24),(-0.205,0.045,0.86),0.020,"#A88459")
    if number%6==1:
        m.cyl(p(0,0,1.323),0.124*factor,0.067*factor,"#D9AC6A",segments=10)
        m.box(p(0.055,0.108,1.222),p(0.073,0.044,0.172),"#D9AC6A",bevel=0.012)
    m.finish()


def residents():
    sidewalk=[
        (-45.6,-15.60,77),(-29.05,-19.25,6),(-21.15,-23.77,11),(-3.00,-17.52,192),
        (5.03,-23.08,5),(16.7,-15.69,-88),(19.0,-15.63,100),(-46.06,8.90,83),
        (-30.78,-8.32,-90),(-21.17,0.56,18),(-14.13,-8.32,-92),(-13.36,-8.26,167),
        (-2.83,4.30,183),(4.98,-3.28,5),(12.41,9.30,88),(25.99,5.61,182),
        (-39.3,16.60,90),(-28.88,27.28,197),(-18.70,16.68,-92),(4.98,25.79,181)]
    waterfront=[
        (30.56,-30.11,83),(31.13,-25.19,185),(30.04,-19.37,-5),(30.26,-11.50,43),
        (31.44,-5.67,91),(30.90,2.18,61),(30.20,3.05,74),(30.0,20.19,-25),
        (31.28,27.49,181),(47.30,-21.56,12),(47.88,-8.53,188),(47.53,4.16,176)]
    for i,(x,y,angle) in enumerate(sidewalk+waterfront,1):
        h=(1.61,1.72,1.67,1.78,1.55,1.70)[i%6]
        person(i,x,y,0.022,angle,h)
    for i,(x,y,angle) in enumerate(((34.80,12.40,-77),(40.25,13.66,92),(41.11,13.44,75)),33):
        person(i,x,y,bridge_height(x)+0.006,angle,(1.75,1.63,1.53)[i-33])
    person(36,35.00,-3.95,-0.306,14,1.66)
    person(37,37.42,-5.95,WATER+0.81,146,1.60)
    person(38,37.35,-25.30,-0.306,48,1.72)
    person(39,-25.95,-15.96,ROAD+0.014,88,1.62)


def seabirds():
    for i,(x,y,z,a) in enumerate(((40.58,-14.58,1.12,0.20),(41.93,-16.04,1.32,0.13),
                                  (43.52,-15.12,1.03,0.44),(38.99,20.02,1.70,-0.85),
                                  (40.43,21.11,2.13,-0.67)),1):
        m=Block(f"{i:02d} • wheeling gull","Canal/Harbor gulls",(x,y,z),a)
        m.ellipsoid((0,0,0),(0.105,0.265,0.095),"#F3ECD4",segments=8,rings=4)
        m.ellipsoid((0,0.201,0.045),(0.080,0.093,0.077),"cream",segments=8,rings=4)
        m.beam((0,0.266,0.04),(0,0.36,0.034),0.027,COPPER,segments=6)
        for side in (-1,1):
            wing=[(side*0.035,0.13,0.03),(side*0.43,0.14,0.11),
                  (side*0.64,-0.060,0.12),(side*0.32,-0.07,0.073),(side*0.065,-0.15,0.03)]
            inner=wing if side<0 else list(reversed(wing))
            m.face(inner,"#D2D7CB")
            m.face(list(reversed([(xx,yy,zz-0.012) for xx,yy,zz in inner])),"cream")
            tip=[wing[1],(side*0.77,-0.18,0.085),wing[2]]
            tip=tip if side<0 else list(reversed(tip))
            m.face(tip,"#516468")
            m.face(list(reversed([(xx,yy,zz-0.008) for xx,yy,zz in tip])),"#80928E")
        m.finish()


def build():
    make_base()
    make_markings()
    harbor()
    traffic()
    landscaping()
    residents()
    seabirds()
