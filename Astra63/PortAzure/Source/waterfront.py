"""Signature buildings and little public squares on the tram line."""
from math import cos, sin, pi, tau, hypot, dist, radians

from studio import Mesh, animate, timeline, ring_xy
from facades import (Front, slab, sides, planter, shade_tree, parasol, roof_hardware, hip_roof,
                     rooftop, blade, townhouse, INK, IVORY, JADE, SALMON, GOLD, MILK, CREAM, ZINC, TIN,
                     BLUE, SLATE, STRIPES)

CORAL = "#EE674C"
COPPER = "#269E94"
CYAN = "#15ACBB"
LAGOON = "#026494"
NAVY = "#19345D"
RED = "#DF343B"
PEACH = "#FFB06B"


def skin(m,w,d,r,z0,z1,material,panes=3,offset=(0,0)):
    """Wrap the glazing by arc length so glass panels stay even around corners."""
    ring = [(x+offset[0],y+offset[1]) for x,y in ring_xy(w,d,r,7)]
    length = sum(dist(p,ring[i-1]) for i,p in enumerate(ring))
    repeats = max(1,round(length/8.2))
    u = 0
    for i, end in enumerate(ring):
        start = ring[i-1]
        a = u
        u += dist(start,end)/length*repeats
        m.quad((*start,z0),(*end,z0),(*end,z1),(*start,z1),material,
               [(a,0),(u,0),(u,panes/4),(a,panes/4)])


def parapet(m,center,w,d,r,z,color,h=.42):
    x,y = center
    inner = ring_xy(w-.28,d-.28,r-.14,6)
    outer = ring_xy(w,d,r,6)
    for i,p in enumerate(outer):
        a,b = outer[i-1],p
        c,e = inner[i],inner[i-1]
        def pt(v, height):
            return (x+v[0],y+v[1],height)
        m.quad(pt(a,z),pt(b,z),pt(b,z+h),pt(a,z+h),color)
        m.quad(pt(c,z),pt(e,z),pt(e,z+h),pt(c,z+h),color)
        m.quad(pt(a,z+h),pt(b,z+h),pt(c,z+h),pt(e,z+h),IVORY)


def lawn_table(m,x,y,accent,with_umbrella=True):
    if with_umbrella:
        parasol(m,x,y,.04,1.34,accent)
    else:
        m.cylinder((x,y,.46),.095,.86,INK,8)
    m.cylinder((x,y,.85),.62,.098,IVORY,14)
    for sign in (-1,1):
        m.cylinder((x+sign*.96,y,.25),.087,.5,INK,6)
        m.roundbox((x+sign*.96,y,.51),(.50,.57,.095),.075,accent,2)
        m.box((x+sign*1.18,y,.77),(.06,.54,.49),accent)


def hotel():
    """Streamline Moderne hotel with continuous curved ribbon windows."""
    loc = (-17.77,-12.55,0)
    group = "Landmarks/Azure Hotel"
    m = Mesh("Ocean liner · banded tower",group)
    w,d = 12.72,10.94
    m.roundbox((0,0,.22),(w+.22,d+.22,.43),2.2,NAVY,6)
    skin(m,w,d,2.1,.25,3.38,"glazing",2)
    for ang in range(4):
        if ang%2:
            continue
        f = Front(m,(0,(1 if ang else -1)*d/2),ang*pi/2)
        f.block(0,.055,1.72,6.12,.24,3.43,NAVY)
        f.panel(0,.186,1.545,5.93,3.05,"shop9")
        f.block(0,.69,3.10,6.34,1.59,.18,GOLD)
        f.block(0,.74,3.308,6.52,1.63,.205,MILK)
        for j in (-1,1):
            f.block(j*2.88,1.25,1.5,.16,.16,3.0,IVORY)
    for i in range(4):
        z = 3.39+2.915*i
        m.roundbox((0,0,z+.03),(w+.67,d+.67,.36),2.4,MILK,7)
        m.roundbox((0,0,z+.32),(w+.18,d+.18,.27),2.16,CYAN,7)
        skin(m,w,d,2.10,z+.42,z+2.46,"glazing",1)
        m.roundbox((0,0,z+2.61),(w+.25,d+.25,.40),2.16,LAGOON,7)
        m.roundbox((0,0,z+2.84),(w+.38,d+.38,.12),2.27,IVORY,7)
        for side in (-1,1):
            f = Front(m,(0,side*d/2),0 if side<0 else pi)
            for j in (-3.0,0,3.0):
                f.block(j,.047,z+1.45,.11,.11,2.05,MILK)
    cap = 15.05
    m.roundbox((0,0,cap),(w+.74,d+.74,.43),2.55,MILK,7)
    m.roundbox((0,0,cap+.237),(w+.28,d+.28,.08),2.24,"wood",7)
    parapet(m,(0,0),w+.48,d+.48,2.36,cap+.22,CYAN,.56)
    # Vertical fluted fin with a double-sided hotel blade.
    for x in (-4.65,-4.34,-4.03):
        m.box((x,-5.55,9.3),(.215,.38,12.8),IVORY)
    m.roundbox((-4.24,-5.58,10.28),(1.38,.48,8.85),.17,NAVY)
    Front(m,(0,-5.82)).panel(-4.24,.013,10.28,1.30,8.68,"blade0")
    blade(Front(m,(w/2,0),pi/2),-2.62,9.77,6.4,2)
    m.finish(loc)
    m = Mesh("Hotel · rooftop bathing club",group)
    top = cap+.28
    m.roundbox((-.96,-.65,top+.078),(6.98,4.37,.19),1.56,IVORY,7)
    m.roundbox((-.96,-.65,top+.17),(6.48,3.93,.086),1.41,"pool",7)
    for x in (-3.4,.36):
        parasol(m,x,2.89,top,1.46,RED)
        for dx in (-.71,.71):
            m.roundbox((x+dx,2.79,top+.20),(.58,1.62,.14),.11,MILK,2)
            m.box((x+dx,2.48,top+.28),(.54,.88,.035),CYAN)
    for y in (-2.18,.20,2.58):
        planter(m,4.5,y,top,1.49)
        shade_tree(m,4.50,y,top+.57,.73)
    for x in (-3.88,-1.78,.32,2.42):
        m.roundbox((x,-3.93,top+.21),(1.68,.70,.24),.12,MILK,2)
        m.box((x,-3.93,top+.35),(1.32,.59,.054),"tealcloth")
    m.finish(loc)
    gelateria()


def gelateria():
    group = "Landmarks/Gelateria"
    loc = (-8.33,-14.85,0)
    m = Mesh("Mint kiosk · shop and giant cone",group)
    m.roundbox((0,0,1.88),(4.92,6.86,3.76),.48,"#FF94AE",4)
    for j,(f,span) in enumerate(sides(m,4.92,6.86)):
        f.shop(0,span-.96,3,1,3.48,label=j!=2)
    for z,dif,height,paint in [(3.77,.66,.29,CYAN),(3.99,.88,.21,IVORY),(4.19,.59,.20,CYAN)]:
        m.roundbox((0,0,z),(4.92+dif,6.86+dif,height),.64,paint,4)
    m.roundbox((0,0,4.31),(4.63,6.56,.07),.33,"roof")
    m.cylinder((0,-.23,4.46),1.15,.28,IVORY,18)
    m.cylinder((0,-.23,4.70),.91,.24,"#D96A79",18)
    a,b = (-.52,.14,4.73),(.23,-.36,7.11)
    m.beam(a,b,.19,"#FCAC46",18,1.04)
    m.beam((.17,-.31,6.84),b,1.04,"#DE7533",18,1.1)
    m.ellipsoid((.24,-.35,7.33),(1.25,1.19,1.10),"#FF779B",16,10)
    m.ellipsoid((.48,-.14,8.39),(.88,.85,.81),"#FFF1B3",14,8)
    m.ellipsoid((.60,-.14,9.13),(.32,.32,.31),RED,10,6)
    m.beam((.60,-.14,9.32),(.82,-.12,9.81),.04,JADE)
    for k in range(13):
        a = k*2.4
        h = 7.38+.58*sin(k*1.17)
        r = 1.25*(1-((h-7.33)/1.14)**2)**.5
        p = (.24+r*cos(a),-.35+r*.955*sin(a),h)
        m.beam(p,(p[0]-.12*sin(a),p[1]+.12*cos(a),h+.14),.046,
               [MILK,JADE,GOLD,NAVY][k%4],5)
    lawn_table(m,0,5.23,"#FF6396")
    f = Front(m,(0,3.43),pi)
    f.block(0,.15,2.83,1.73,.21,1.73,IVORY)
    f.panel(0,.265,2.83,1.58,1.58,"print1")
    m.finish(loc)


def bell_tower(x,y):
    group = "Landmarks/Clock market"
    m = Mesh("Mercato · clock tower and lantern",group)
    m.box((0,0,7.3),(4.52,4.52,14.60),CORAL)
    for f,width in sides(m,4.52,4.52):
        f.arch(0,.047,.05,2.21,3.54,NAVY)
        f.arch(0,.064,.06,1.91,3.29,"window8")
        for u in (-1.97,1.97):
            f.block(u,.04,7.26,.33,.22,14.52,CREAM)
        for z in (5.4,8.26):
            f.arch(0,.034,z-.95,1.35,z+1.12,IVORY)
            f.arch(0,.051,z-.82,1.09,z+.95,"window5")
            f.block(0,.085,z-1,1.59,.25,.16,IVORY)
        # An atlas-cropped dial sits proud of a turned golden bezel.
        f.block(0,.11,12.54,3.13,.26,3.13,IVORY)
        m.beam(f.p(0,.23,12.54),f.p(0,.34,12.54),1.484,"#C88124",32)
        pts = [(cos(i*tau/32),sin(i*tau/32)) for i in range(32)]
        m.face([f.p(a*1.39,.347,12.54+b*1.39) for a,b in pts],"print4",
               [(.5+a*.50,.5+b*.50) for a,b in pts])
    for z,size,h,color in [(.25,4.92,.50,"stone"),(4.00,4.84,.33,IVORY),
            (10.31,4.84,.31,IVORY),(10.63,4.71,.2,GOLD),(14.52,4.98,.47,IVORY),
            (14.88,5.35,.29,COPPER),(15.16,4.74,.28,JADE)]:
        m.box((0,0,z),(size,size,h),color)
    m.cylinder((0,0,16.08),1.35,1.7,INK,12)
    for i in range(8):
        a = (i+.5)*pi/4
        m.cylinder((1.78*cos(a),1.78*sin(a),16.16),.17,1.88,CREAM,8)
    m.cylinder((0,0,17.17),2.27,.34,IVORY,16)
    for i in range(7):
        a,b = i*pi/14,(i+1)*pi/14
        z,h = 17.3+2.72*sin(a),2.72*(sin(b)-sin(a))
        m.cylinder((0,0,z+h/2),2.15*cos(a),h,COPPER,16,2.15*cos(b))
    m.cylinder((0,0,20.05),.39,.38,JADE,12)
    m.ellipsoid((0,0,20.45),(.35,.35,.42),GOLD,10,6)
    m.cylinder((0,0,21.28),.056,1.56,INK,7)
    m.finish((x,y,0))
    flag = Mesh("Market · swallowtail",group)
    flag.face([(0,0,0),(1.91,0,0),(1.36,0,.44),(1.94,0,.88),(0,0,.86)],RED)
    flag.face([(.023,-.018,.37),(1.51,-.018,.37),(1.51,-.018,.50),(.023,-.018,.50)],MILK)
    obj = flag.finish((x,y,21.07))
    times = timeline(10)
    animate(obj,times,rotations=[(.12*sin(t*tau*14/24),.072*sin(t*tau*11/24),
             .08+.34*sin(t*tau*5/24)+.12*sin(t*tau*9/24)) for t in times])


def fountain(x,y):
    group = "Landmarks/Clock market"
    m = Mesh("Piazza · fountain",group)
    for z,r,h,mat in ((.11,2.65,.22,CREAM),(.28,2.48,.25,"stone"),(.52,2.42,.22,IVORY),
                      (.64,2.18,.065,"pool"),(.97,.41,.76,IVORY),(1.48,.92,.22,CREAM),
                      (1.61,.86,.06,"pool")):
        m.cylinder((0,0,z),r,h,mat,24)
    m.cylinder((0,0,1.295),.24,.33,IVORY,18,.91)
    m.cylinder((0,0,1.86),.135,.5,GOLD,12)
    m.finish((x,y,0))
    jets = Mesh("Fountain · falling arcs",group)
    for k in range(8):
        a = k*pi/4
        def drop(u):
            radius = .14+1.55*u
            return (radius*cos(a),radius*sin(a),1.43+2.28*u-3.69*u*u)
        for j in range(9):
            jets.beam(drop(j/9),drop((j+1)/9),.045 if j<7 else .062,"#A0F7FA",5)
        jets.ellipsoid(drop(1),(.18,.18,.12),MILK,6,4)
    obj = jets.finish((x,y,.67))
    times = timeline(9)
    animate(obj,times,scales=[(1+.095*sin(t*pi),1+.095*sin(t*pi),1+.032*sin(t*pi)) for t in times])
    mist = Mesh("Fountain · crown",group)
    for k in range(7):
        a = k*tau/7
        mist.beam((0,0,0),(.24*cos(a),.24*sin(a),1.22+.23*sin(k*4)),.063,"#BDEBFF",6,.028)
        mist.ellipsoid((.24*cos(a),.24*sin(a),1.31+.23*sin(k*4)),(.065,.065,.104),MILK,6,4)
    obj = mist.finish((x,y,2.07))
    animate(obj,times,scales=[(1,1,.78+.17*sin(5*pi*t/3)+.048*sin(t*pi*4)) for t in times])


def piazza():
    group = "Landmarks/Clock market"
    m = Mesh("Mercato · covered market",group)
    w,d = 13.10,6.91
    m.box((0,0,3.57),(w,d,7.08),"#F5AB55")
    for j,(f,width) in enumerate(sides(m,w,d)):
        bays = 4 if j%2==0 else 2
        step = (width-.3)/bays
        for i in range(bays):
            u = (i-(bays-1)/2)*step
            f.arch(u,.042,.12,step-.15,4.12,IVORY)
            f.arch(u,.064,.13,step-.51,3.83,"window6")
            f.block(u,.068,5.57,2,.11,1.78,CORAL)
            f.panel(u,.135,5.57,1.70,1.52,"window0")
            f.block(u,.16,4.74,1.95,.33,.20,IVORY)
            if j!=2:
                f.canopy(u,3.22,step-.19,1.14,("redcloth","goldcloth")[i%2],.51)
        for i in range(bays+1):
            u = (i-bays/2)*step
            f.block(u,.09,2.21,.29,.22,4.30,IVORY)
        f.block(0,.086,4.28,width+.17,.24,.24,IVORY)
        f.block(0,.10,6.92,width+.2,.31,.24,IVORY)
    hip_roof(m,w,d,7.11,2.14)
    m.finish((17.35,-10.5,0))
    bell_tower(8.43,-11.86)
    fountain(15.48,-17.24)
    m = Mesh("Piazza · dining and orange trees",group)
    for x,y,col in [(8.31,-16.91,COPPER),(22.13,-16.14,RED),(21.74,-18.51,GOLD)]:
        lawn_table(m,x,y,col)
    for x,y in [(7.09,-8.66),(10.51,-18.75),(23.41,-13.77),(19.48,-18.56)]:
        m.cylinder((x,y,.39),.53,.78,"#DC6941",12,.70)
        m.cylinder((x,y,.8),.745,.14,CREAM,12)
        shade_tree(m,x,y,.84,1.09)
    m.finish()
