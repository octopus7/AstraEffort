"""Boutiques, arcades and the residential skyline of Port Azure."""
import math
from math import cos, sin, pi

from studio import Mesh, ring_xy

IVORY = "#FFF3D8"
CREAM = "#FFE5AD"
MILK = "#FFF9EC"
INK = "#203C54"
JADE = "#006F6B"
GOLD = "#F9B22F"
SALMON = "#FA5946"
BLUE = "#155CB2"
TIN = "#738892"
SLATE = "#425567"
ZINC = "#C5D6D7"
STRIPES = ("redcloth", "tealcloth", "goldcloth")
UNIT_UV = ((0,0), (1,0), (1,1), (0,1))


class Front:
    """Coordinates along a facade, out toward the street, and up."""
    def __init__(self, mesh, center, angle=0):
        self.mesh = mesh
        self.x, self.y = center
        self.angle = angle
        self.c, self.s = cos(angle), sin(angle)

    def p(self, u, out, z):
        return (self.x + self.c*u + self.s*out, self.y + self.s*u - self.c*out, z)

    def block(self, u, out, z, w, d, h, mat, bevel=0):
        self.mesh.box(self.p(u, out, z), (w, d, h), mat, self.angle, bevel)

    def panel(self, u, out, z, w, h, mat, uv=UNIT_UV):
        self.mesh.face([self.p(u+sx*w/2, out, z+sz*h/2) for sx,sz in
                        [(-1,-1),(1,-1),(1,1),(-1,1)]], mat, uv)

    def arch(self, u, out, bottom, w, top, mat, n=12):
        r = w/2
        pts = [(-r,bottom), (r,bottom)]
        pts.extend((r*cos(i*pi/n),top-r+r*sin(i*pi/n)) for i in range(n+1))
        self.mesh.face([self.p(u+x,out,z) for x,z in pts],mat,
                       [(.5+x/w,(z-bottom)/(top-bottom)) for x,z in pts])

    def canopy(self, u, z, width, depth, mat, drop=.46):
        a, b = u-width/2, u+width/2
        at = self.p
        panels = max(1, round(width/2.8))
        uv = ((0,0),(panels,0),(panels,.7),(0,.7))
        edge = depth+.08
        self.mesh.quad(at(a,edge,z-drop),at(b,edge,z-drop),at(b,.08,z),at(a,.08,z),mat,uv)
        self.mesh.quad(at(a,edge,z-drop-.215),at(b,edge,z-drop-.215),at(b,edge,z-drop),
                       at(a,edge,z-drop),mat,uv)
        for end in (a,b):
            self.mesh.face([at(end,.08,z),at(end,edge,z-drop),at(end,.08,z-drop)],mat,
                           [(0,1),(1,0),(0,0)])
        self.block(u,edge+.006,z-drop-.223,width+.04,.048,.048,IVORY)
        self.block(u,.07,z+.02,width+.1,.16,.10,IVORY)

    def balcony(self, u, bottom, w, color):
        self.block(u,.33,bottom,w+.16,.77,.14,IVORY)
        self.block(u,.645,bottom+.36,w+.06,.11,.68,color)
        self.block(u,.65,bottom+.725,w+.14,.155,.09,IVORY)
        for x in (u-w/2,u+w/2):
            self.block(x,.35,bottom+.385,.11,.66,.66,color)
        self.panel(u,.706,bottom+.45,w-.09,.39,"flowers")
        self.block(u,.69,bottom+.205,w+.02,.12,.14,"#CC6547")

    def shop(self, u, width, shop, shade, height=3.45, label=True):
        self.block(u,.026,1.39,width+.14,.09,2.73,INK)
        self.panel(u,.078,1.385,width,2.65,f"shop{shop}")
        if shade is not None:
            self.canopy(u,2.87,width+.14,.88,STRIPES[shade % 3],.30)
        if label:
            sign_width = min(2.35, width*.76)
            self.block(u,.153,height-.28,sign_width+.08,.21,.75,IVORY)
            self.panel(u,.269,height-.28,sign_width,.688,f"sign{shop}")


def sides(mesh,w,d):
    return [(Front(mesh,(0,-d/2)),w), (Front(mesh,(w/2,0),pi/2),d),
            (Front(mesh,(0,d/2),pi),w), (Front(mesh,(-w/2,0),-pi/2),d)]


def slab(m, x, y, z, w, d, tex, times=(1,1), yaw=0):
    corners = [(x+a*cos(yaw)-b*sin(yaw),y+a*sin(yaw)+b*cos(yaw),z)
               for a,b in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]
    m.face(corners,tex,[(a*times[0],b*times[1]) for a,b in UNIT_UV])


def planter(m,x,y,z,length=1.6):
    m.box((x,y,z+.19),(length,.64,.38),"#DA7142",bevel=.04)
    m.box((x,y,z+.415),(length+.09,.72,.1),IVORY)
    m.box((x,y,z+.565),(length,.60,.24),"leaves")
    slab(m,x,y,z+.695,length,.61,"flowers",(length/1.6,.46))


def shade_tree(m,x,y,z,r):
    m.cylinder((x,y,z+.67*r),.13*r,1.35*r,"#996546",7,.09*r)
    m.ellipsoid((x,y,z+1.68*r),(.90*r,.89*r,1.06*r),"leaves",8,5)
    m.ellipsoid((x+.44*r,y-.25*r,z+1.5*r),(.74*r,.64*r,.74*r),"leaves",7,4)


def parasol(m,x,y,z,r,accent):
    m.cylinder((x,y,z+1.065),.045,2.13,IVORY,8)
    m.cylinder((x,y,z+.10),.25,.20,SLATE,10)
    for k in range(12):
        angles = (k*pi/6,(k+1)*pi/6)
        edge = [(x+r*cos(a),y+r*sin(a),z+1.96) for a in angles]
        color = accent if k%2 else MILK
        m.face([*edge,(x,y,z+2.38)],color)
        m.quad((edge[0][0],edge[0][1],z+1.84),(edge[1][0],edge[1][1],z+1.84),
               edge[1],edge[0],color)
    m.cylinder((x,y,z+2.4),.075,.11,GOLD,8)


def roof_hardware(m,x,y,z,count=1):
    for i in range(count):
        px = x+i*1.22
        m.box((px,y,z+.10),(1.12,1.12,.2),SLATE)
        m.box((px,y,z+.42),(1.02,1.0,.57),ZINC)
        slab(m,px,y,z+.711,.97,.97,"hvac")
        Front(m,(px,y-.5)).panel(0,.007,z+.41,.91,.40,"vent")
    m.beam((x-.72,y,z+.1),(x-.72,y+1.21,z+.1),.07,TIN)


def tank(m,x,y,z):
    for dx in (-.58,.58):
        for dy in (-.58,.58):
            m.box((x+dx,y+dy,z+.62),(.10,.10,1.24),SLATE)
    m.cylinder((x,y,z+1.73),1.01,1.68,"wood",14)
    for h in (1.05,1.48,2.26,2.5):
        m.cylinder((x,y,z+h),1.03,.073,SLATE,14)
    m.cylinder((x,y,z+2.87),1.14,.61,"#4F8590",14,.04)


def rooftop(m,w,d,z,variant):
    """A small selection of working roofs and occupied terraces."""
    m.box((0,0,z-.065),(w-.12,d-.12,.13),"roof")
    for side,span in sides(m,w,d):
        side.block(0,-.11,z+.16,span,.22,.34,IVORY)
        side.block(0,-.11,z+.355,span+.07,.29,.075,MILK)
    x,y = .5*w-1.84,.5*d-1.86
    if variant % 5 == 0:
        tank(m,-x,y,z)
    elif variant % 5 == 1:
        for k in range(2):
            m.box((-x+k*1.32,y,z+.15),(1.23,2.1,.30),TIN)
            slab(m,-x+k*1.32,y,z+.16+.15,1.18,2.05,"solar")
    elif variant % 5 == 2:
        parasol(m,-x+.33,y-.18,z,1.28,SALMON)
        planter(m,x,y,z,2)
        m.cylinder((-x+.33,y-.18,z+.84),.72,.13,MILK,12)
    else:
        m.box((-x,y,z+.61),(2.18,1.85,1.22),"#DDCBAE")
        m.box((-x,y,z+1.255),(2.36,2.00,.135),MILK)
        Front(m,(-x,y-.93)).panel(0,.01,z+.54,.66,1.08,"vent")
        m.cylinder((-x+.64,y+.12,z+1.68),.14,.92,SLATE,8)
        m.cylinder((-x+.64,y+.12,z+2.12),.23,.11,ZINC,8)
    roof_hardware(m,x-1.05,-y,z,1+variant%2)
    if variant%3==0:
        m.cylinder((x,y,z+.73),.039,1.48,SLATE,7)
        for i in range(4):
            m.beam((x-.45+i*.04,y,z+1.45-i*.17),(x+.45-i*.04,y,z+1.45-i*.17),.028,TIN,6)
    elif variant % 3 == 1:
        m.box((-.5,-.38,z+.14),(1.73,1.12,.28),TIN)
        slab(m,-.5,-.38,z+.29,1.62,1.03,"vent")


def hip_roof(m, w, d, z, rise=2.0, mat="tile"):
    w, d = w+.32,d+.32
    ring = [(a,b,z) for a,b in ring_xy(w,d,0)]
    ridge = [((w-d)*.5*sig,0,z+rise) if w>=d else (0,(d-w)*.5*sig,z+rise)
             for sig in (-1,1)]
    tops = [ridge[0],ridge[1],ridge[1],ridge[0]] if w>=d else [ridge[0],ridge[0],ridge[1],ridge[1]]
    for i in range(4):
        a,b = ring[i-1],ring[i]
        roof = [a,b,tops[i]]
        if tops[i] != tops[i-1]:
            roof.append(tops[i-1])
        ex,ey = b[0]-a[0],b[1]-a[1]
        n = math.hypot(ex,ey)
        def uv(p):
            u = ((p[0]-a[0])*ex+(p[1]-a[1])*ey)/n
            return (u/4.9,math.sqrt(max(0,math.dist(p,a)**2-u*u))/4.9)
        m.face(roof,mat,[uv(p) for p in roof])
        m.beam(a,tops[i-1],.087,"#B9432F",8)
    m.beam(*ridge,.135,"#D5543E",8)


def blade(front, u, z, length, style):
    """Two-sided fascia hung perpendicular to a shop."""
    for h in (-length*.36,length*.36):
        front.block(u,.5,z+h,.11,1.0,.095,INK)
    front.block(u,.78,z,.21,.99,length+.10,CREAM)
    x,y,_ = front.p(u,.78,z)
    for side in (-1,1):
        sign = Front(front.mesh,(x,y),front.angle+side*pi/2)
        sign.panel(0,.111,z,.96,length,f"blade{style}")


def townhouse(name,x,y,w,d,levels,wall,trim,style,shop,yaw=0,gable=False):
    group = "Old Port/" + name
    body = Mesh(name + " · masonry",group)
    body.box((0,0,.15),(w+.1,d+.1,.30),SLATE)
    body.box((0,0,1.95),(w,d,3.50),trim)
    floor = 3.09 if style%2 else 2.93
    z0 = 3.64
    z1 = z0+floor*levels
    body.box((0,0,(z0+z1)/2),(w,d,z1-z0),wall)
    body.box((0,0,z0),(w+.29,d+.29,.255),MILK)
    body.box((0,0,z1-.13),(w+.27,d+.27,.31),trim)
    body.box((0,0,z1+.14),(w+.48,d+.48,.24),IVORY)
    if style % 4 == 2:
        for level in range(1,levels):
            body.box((0,0,z0+floor*level),(w+.13,d+.13,.14),CREAM)
    body.finish((x,y,0),(0,0,yaw))
    shopfront = Mesh(name+" · storefronts and bays",group)
    for side,(front,span) in enumerate(sides(shopfront,w,d)):
        main = side == 0
        width = min(7.8,span-1.0)
        if main:
            front.shop(0,width,shop,style)
        elif side == 2:
            front.panel(0,.037,1.49,3.12,2.65,"garage")
            for dx in (-.31*span,.31*span):
                front.panel(dx,.037,1.70,1.25,1.56,f"window{(style+2)%9}")
        else:
            front.shop(.08*span,span*.66,shop,(style if side==1 else None),label=False)
        bays = max(2,round(span/(2.48 if style%3==1 else 2.93)))
        step = (span-.40)/bays
        pane_w = min(step*.71,2.02)
        for level in range(levels):
            sill = z0+.52+floor*level
            for j in range(bays):
                u = (j-(bays-1)/2)*step
                variant = (style+side//2) % 9
                if (level*3+j+style) % 8 == 4:
                    variant = {0:2,2:0,3:8,8:3,1:7,7:1}.get(variant,variant)
                frame = f"window{variant}"
                front.panel(u,.026,sill+.984,pane_w+.13,2.06,trim)
                front.panel(u,.038,sill+1.005,pane_w,1.89,frame)
                if main or side==1:
                    if (level+j+style)%4==0 and not (level==levels-1 and style%2):
                        front.balcony(u,sill-.18,pane_w+.15,trim)
                    elif style%4 in (1,3):
                        front.block(u,.084,sill+.013,pane_w+.15,.19,.12,IVORY)
                    if style % 5 == 0 and level == levels-1:
                        front.canopy(u,sill+2.12,pane_w+.14,.40,STRIPES[shop%3],.17)
        if style%3 != 1:
            for u in (-span/2+.135,span/2-.135):
                front.block(u,.019,(z1+z0)/2,.243,.088,z1-z0,trim)
        if main and style in (1,6,12,15):
            blade(front,-span/2+.22,6.88,4.68,{1:3,6:4,12:5,15:2}[style])
    shopfront.finish((x,y,0),(0,0,yaw))
    cap = Mesh(name+" · roof",group)
    if gable:
        hip_roof(cap,w,d,z1+.27,1.65+levels*.22)
        cap.box((w*.28,d*.28,z1+1.16),(.75,.84,2.17),wall)
        cap.box((w*.28,d*.28,z1+2.32),(.93,1.0,.22),IVORY)
    else:
        rooftop(cap,w+.04,d+.04,z1+.269,style)
    cap.finish((x,y,0),(0,0,yaw))
