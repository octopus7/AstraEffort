"""Street addresses, new-town towers and the Orbit cinema."""
from math import cos, sin, pi, tau

from studio import Mesh, animate, timeline
from facades import (Front, slab, sides, planter, shade_tree, parasol, roof_hardware, hip_roof,
                     rooftop, blade, townhouse, INK, IVORY, JADE, SALMON, GOLD, MILK, CREAM,
                     ZINC, TIN, BLUE, SLATE)
from waterfront import hotel, piazza, skin, parapet, lawn_table, CORAL, COPPER, CYAN, LAGOON, NAVY, RED


def poster(f,u,z,w,number):
    f.block(u,.094,z,w+.17,.16,w+.17,IVORY)
    f.panel(u,.185,z,w,w,f"print{number}")


def cinema():
    group = "Landmarks/Orbit"
    pos = (11.17,11.52,0)
    m = Mesh("Orbit · fluted auditorium",group)
    w,d = 10.72,10.88
    m.box((0,0,4.11),(w,d,8.22),"#0D657A")
    m.box((0,0,.28),(w+.29,d+.27,.56),NAVY)
    m.box((0,-2.92,5.08),(w+.26,5.14,10.16),"#E86B53")
    m.box((0,-2.91,10.2),(w+.43,5.26,.32),IVORY)
    m.box((0,-4.39,9.93),(7.17,2.18,2.48),CORAL)
    m.box((0,-4.39,11.25),(7.24,2.28,.18),CREAM)
    f = Front(m,(0,-5.5))
    for x in (-2.35,2.35):
        f.block(x,.06,1.69,4.55,.16,3.38,INK)
        f.panel(x,.16,1.70,4.25,3.12,"shop9")
    for u in (-4.74,-4.17,4.17,4.74):
        f.block(u,.19,6.76,.32,.36,6.38,CREAM)
        f.block(u,.41,6.76,.115,.085,6.13,GOLD)
    f.block(0,.06,7.47,7.14,.16,5.69,NAVY)
    poster(f,0,7.57,4.93,2)
    for x in (-3.04,3.04):
        for v,col in enumerate([GOLD,MILK,RED]):
            f.block(x,.17,6.88+v*.56,.78,.13,.23,col)
    for j,(h,paint,thick) in enumerate([(3.35,RED,.30),(3.58,CREAM,.19),(3.84,GOLD,.31),
                                          (4.10,IVORY,.17),(4.31,RED,.27)]):
        m.roundbox((0,-6.28,h),(9.74+j*.055,2.29,thick),.67,paint)
    for u in range(-8,9):
        m.ellipsoid((u*.486,-7.45,3.84),(.082,.049,.082),MILK,6,4)
    for j in [-1,1]:
        side = Front(m,(j*w/2,0),j*pi/2)
        for u,num in zip([-3.36,0,3.36],[5,7,0]):
            poster(side,u,3.94,2.65,num)
            side.block(u,.11,6.13,2.83,.22,.15,GOLD)
        side.block(0,.048,7.43,d,.21,.44,IVORY)
    h = 8.21
    m.box((0,2.52,h),(w+.28,5.99,.22),IVORY)
    m.box((0,2.52,h+.16),(w-.09,5.53,.16),"roof")
    for i in range(4):
        m.roundbox((-3.65+2.46*i,2.75,h+.46),(1.75,3.0,.52),.3,JADE)
        slab(m,-3.65+2.46*i,2.75,h+.737,1.58,2.7,"solar")
    f.block(-3.63,.39,10.3,1.59,.56,9.72,CREAM)
    f.panel(-3.63,.681,10.3,1.46,9.56,"blade1")
    m.finish(pos)
    # The rocket on the film poster is echoed by a rotating rooftop model.
    mount = Mesh("Orbit · display mounting",group)
    mount.cylinder((.58,-3.79,11.51),1.47,.44,NAVY,24)
    mount.cylinder((.58,-3.79,11.83),1.28,.19,GOLD,24)
    mount.finish(pos)
    toy = Mesh("Orbit · revolving rocket",group)
    toy.cylinder((0,0,1.72),.68,2.4,IVORY,16,.82)
    toy.cylinder((0,0,3.00),.82,.28,RED,16,.79)
    toy.cylinder((0,0,3.74),.79,1.23,RED,16,.035)
    toy.cylinder((0,0,.34),.63,.64,GOLD,16,.40)
    for j in range(3):
        a = j*tau/3
        side = Front(toy,(0,0),a)
        toy.beam(side.p(0,.69,2.20),side.p(0,.82,2.20),.37,GOLD,14)
        toy.beam(side.p(0,.81,2.20),side.p(0,.86,2.20),.26,LAGOON,14)
        corners = [(.53,.62),(1.4,.14),(1.27,1.03),(.57,1.68)]
        for u in (-.08,.08):
            toy.face([side.p(u,v,z) for v,z in corners],RED)
        for i,(v,z) in enumerate(corners):
            p,q = corners[i-1]
            toy.quad(side.p(-.08,p,q),side.p(.08,p,q),side.p(.08,v,z),side.p(-.08,v,z),RED)
    obj = toy.finish((pos[0]+.58,pos[1]-3.79,11.97))
    times = timeline(6)
    animate(obj,times,rotations=[(0,.32,t*tau/12) for t in times])


def glasshouse(x,y,w,d,levels,name,accent,step):
    group = "New Town/" + name
    m = Mesh(name + " · curtain wall",group)
    corner = min(w,d)*.23
    m.roundbox((0,0,1.64),(w,d,3.28),corner,NAVY,6)
    for side,span in sides(m,w,d):
        side.panel(0,.038,1.56,span*.56,3.10,"shop9")
        side.block(0,.27,3.11,span*.63,.76,.22,accent)
    for level in range(levels):
        z = 3.28+3.05*level
        if level and level % step==0:
            m.roundbox((0,0,z),(w+.2,d+.2,.19),corner,MILK,6)
            w,d,corner = w-1.50,d-1.05,corner-.41
        m.roundbox((0,0,z+.15),(w+.46,d+.46,.32),corner+.21,MILK,6)
        skin(m,w,d,corner,z+.28,z+2.86,"glazing",1)
        m.roundbox((0,0,z+2.90),(w+.16,d+.16,.32),corner+.08,accent,6)
        for side,span in sides(m,w,d):
            side.block(span/2-corner,.046,z+1.65,.25,.16,2.94,IVORY)
    z = 3.3+3.05*levels
    m.roundbox((0,0,z),(w+.37,d+.37,.32),corner+.18,IVORY,6)
    m.roundbox((0,0,z+.175),(w,d,.068),corner,"roof",6)
    parapet(m,(0,0),w+.3,d+.30,corner+.175,z+.1,accent)
    m.box((-.53,.74,z+1.02),(w*.52,3.4,1.66),IVORY)
    slab(m,-.53,.74,z+1.867,w*.48,3.1,"solar")
    roof_hardware(m,-1.7,-2.50,z+.21,2)
    m.cylinder((1.33,.24,z+2.56),.11,4.7,SLATE,8,.037)
    m.ellipsoid((1.33,.24,z+4.90),(.15,.15,.17),RED,8,4)
    m.finish((x,y,0))


def museum():
    group = "Landmarks/Maritime gallery"
    m = Mesh("Pinacoteca · vaulted gallery",group)
    m.box((0,0,4.64),(17.55,9.5,9.28),"#83C9D3")
    m.box((0,0,.67),(18.05,9.76,1.34),"stone")
    for i in range(5):
        m.box((0,-5.41+.14*i,.138+i*.24),(15.66-i*.14,1.77-i*.28,.26),"stone")
    for j,(f,w) in enumerate(sides(m,17.55,9.5)):
        count = 7 if j%2==0 else 4
        step = (w-.7)/count
        for k in range(count):
            u = step*(k-(count-1)/2)
            f.arch(u,.09,1.34,step*.84,7.34,IVORY)
            if k==count//2 and j==0:
                f.arch(u,.12,1.34,step*.71,7.11,"window5")
            else:
                f.arch(u,.12,1.55,step*.71,7.11,"window6")
            if j%2 and k in (1,2):
                poster(f,u,4.83,1.79,0 if k==1 else 7)
        f.block(0,.095,8.47,w+.34,.58,.57,CREAM)
        f.block(0,.12,9.23,w+.63,.73,.38,MILK)
    for x in (-7.45,-5,-2.5,2.5,5,7.45):
        for z,r,h in [(1.41,.52,.35),(4.84,.335,6.74),(7.99,.48,.36),(8.21,.56,.19)]:
            m.cylinder((x,-5.65,z),r,h,IVORY,12)
    m.box((0,-5.16,8.97),(16.18,2.31,1.11),IVORY)
    for y in (-6.33,-4.13):
        m.face([(-8.2,y,9.44),(8.2,y,9.44),(0,y,12.65)],CREAM)
    for end in (-8.2,8.2):
        m.beam((end,-6.42,9.48),(0,-6.42,12.68),.154,MILK)
    m.beam((0,-6.35,10.88),(0,-6.53,10.88),.86,GOLD,24)
    m.beam((0,-6.53,10.88),(0,-6.55,10.88),.64,COPPER,24)
    hip_roof(m,17.97,9.86,9.38,3.14,"tile")
    for x in (-5,0,5):
        m.roundbox((x,.67,11.44),(3.26,2.32,1.84),.17,IVORY,2)
        slab(m,x,.67,12.37,3.12,2.23,"glazing")
    m.finish((-15,35.1,0))


def bookends():
    """The street plan alternates quiet back courtyards with larger civic buildings."""
    # Each tuple gives the shop address, center, footprint, upper floors, paint,
    # trim, architectural variation, storefront art index and roof type.
    lots = [
        ("Casa Mirto", -49.77,-13.44,8.47,10.71,3, "#79CFA5","#337C77", 4,5,False),
        ("Chiosco di Sole",-40.53,-13.53,8.56,10.81,2,"#FFAC36","#DC5B32",3,8,True),
        ("La Rosa",40.14,-12.67,8.12,11.1,2,"#FB8796","#B73F62",7,2,False),
        ("Trattoria Rossa",49.27,-13.11,8.52,10.80,3,"#F77548","#BD4439",2,4,True),
        ("Blu Ceramica",-39.82,11.16,7.44,10.55,3,"#679FE6","#2150A5",6,7,False),
        ("Bar Sole",-19.71,10.46,8.59,10.51,4,"#FFA23D","#BD5F2F",1,0,False),
        ("Palazzo Verde",-10.55,11.15,8.43,11.03,3,"#54BDA4","#14757A",5,6,True),
        ("Disco Club",20.46,11.26,7.41,11.08,3,"#9687D5","#585193",10,1,False),
        ("Casa Limone",40.11,11.42,8.07,10.81,4,"#FFCE59","#E77831",8,10,True),
        ("Casa Rosa",49.51,10.74,8.43,10.53,3,"#FF8083","#BD445A",9,11,False),
        ("Cantina Porto",-39.37,34.94,6.92,11.23,2,"#E76550","#A64239",12,4,True),
        ("Pensione Sole",10.18,34.64,8.34,10.87,4,"#F5A356","#C66130",11,9,True),
        ("Libreria",19.57,35.14,8.86,10.76,5,"#50B7C5","#145F7C",13,5,False),
        ("Fiorista",39.78,34.58,7.92,10.46,3,"#ED7584","#A14864",15,2,False)
    ]
    for name,x,y,w,d,levels,wall,trim,style,shop,roof in lots:
        townhouse(name,x,y,w,d,levels,wall,trim,style,shop,gable=roof)
    glasshouse(-49.37,11.13,9.45,11.29,5,"Marina House",CYAN,3)
    glasshouse(-48.97,35.19,9.69,11.62,7,"Vela Tower",LAGOON,3)
    glasshouse(49.54,35.40,8.88,10.94,5,"Tourmaline",JADE,4)
    # Paired advertising panels add local identity to the walk down the tram line.
    for x,y,z,num,angle in [(-49.23,-14.88,12.70,0,0),(-40.74,8.74,12.70,3,-.07),
                (42.21,-14.52,10.09,6,.17),(-18.73,8.69,16.27,8,.09),(19.76,8.78,12.70,5,0)]:
        m = Mesh(f"Skyboard · {num}", "Old Port/Roof signs")
        f = Front(m,(0,0))
        for dx in (-1.08,1.08):
            f.block(dx,0,.745,.10,.13,1.83,SLATE)
        f.block(0,0,2.57,3.29,.16,3.31,NAVY)
        poster(f,0,2.57,3.04,num)
        m.finish((x,y,z),(0,0,angle))


def build():
    bookends()
    hotel()
    piazza()
    cinema()
    museum()
