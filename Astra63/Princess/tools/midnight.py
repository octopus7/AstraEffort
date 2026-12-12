"""Midnight. Fitted court dress with a lantern skirt and celestial goldwork.

All dimensions are in the design space used by figure.py. Paint is packed
directly into the glTF, including the embroidery and ombré fabric.
"""
import numpy as np
from PIL import Image, ImageDraw
from mesh import PI, g, grid, mix, smooth, spline, texture, unit, mesh_group
from figure import SUN, oval, pipe, stack

SKIRT = 'Midnight | Sky atlas'
SWAG = 'Midnight | Velvet train'
BODICE = 'Midnight | Silk doublet'
SLEEVES = 'Midnight | Sleeves'
GOLD = 'Midnight | Goldwork'
GEMS = 'Midnight | Star drops'
INK = '151536'
GILT = '6e4431'
STARS = 'Midnight sky'
CAPE = 'Midnight swags'
TAU = PI * 2
sin, cos = np.sin, np.cos


def gold(n):
    d = n@SUN
    base = mix('a75535', 'f8bd65', smooth(-.86, .14, d))
    return mix(base, 'fff7c6', smooth(.14, .65, d))


def aqua(n):
    d = n@SUN
    c = mix('11316a', '27bacb', smooth(-.62, .46, d))
    return mix(c, 'ceffff', smooth(.3, .86, d))


def blue(n):
    d = n@SUN
    c = mix('171637', '30366d', smooth(-.7, .2, d))
    c = mix(c, '4759a5', smooth(.18, .76, d))
    return mix(c, '8da9f3', .54*smooth(.68, .98, d))


def pearl(n):
    return mix(mix('736498','c1c9ed',smooth(-.88,.14,n@SUN)),
               'fff9ee',smooth(.1,.8,n@SUN))


def draw_sky(cape=False):
    """Design in a flat cutting layout. The UV follows the droop of each panel."""
    w,h = (1260,390) if cape else (1920,650)
    k = 3
    y = np.linspace(0,1,h*k)
    if cape:
        bg = mix('222354','3f54a1',smooth(0,.54,y))
        bg = mix(bg,'1c1c51',smooth(.37,.93,y))
        bg = mix(bg,'637bce',.73*g(y-.965,.049))
    else:
        bg = mix('1b204e','314791',smooth(.16,.56,y))
        bg = mix(bg,'6187dd',smooth(.52,.88,y))
        bg = mix(bg,'9bdaf5',.8*g(y-.86,.08))
        bg = mix(bg,'343671',smooth(.84,.972,y))
        bg = mix(bg,'17143d',smooth(.976,.989,y))
    im = Image.fromarray(np.uint8(bg[:,None])).resize((w*k,h*k))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(384 if cape else 735)
    light,mid,dark,white = '#fff2b6','#ecaa59','#ab5d48','#f8fcff'

    def pts(x,y):
        return list(zip(np.int32(np.round(k*np.asarray(x))),
                        np.int32(np.round(k*np.asarray(y)))))

    def line(x,y,c=light,r=1):
        d.line(pts(x,y),fill=c,width=max(1,round(r*k)),joint='curve')

    def dot(x,y,r,c=light):
        d.ellipse(((x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k),fill=c)

    def star(x,y,r,points=4,c=light):
        a = np.arange(2*points)*PI/points
        rays = np.where(np.arange(2*points)%2,.23,.7+.3*cos(2*a)**2)
        d.polygon(pts(x+.79*r*rays*sin(a),y+r*rays*cos(a)),fill=c)
        if r>5:
            dot(x,y,r*.16,white)

    def crescent(x,y,r,s):
        t = np.linspace(0,1,60)
        a = .30*PI+1.4*PI*t
        b = 1.52+(.996*PI)*t
        xx = np.r_[r*cos(a), r*(.542+.81*cos(b[::-1]))]
        yy = np.r_[r*sin(a), r*.81*sin(b[::-1])]
        d.polygon(pts(x+s*(.83*xx+.56*yy), y+.83*yy-.56*xx),fill=light)

    # Diffuse flecks and individual worked stars are deliberately different scales.
    for i in range(810 if cape else 1720):
        x,y = rng.uniform(2,w-2), rng.uniform(5,h-34)
        col = rng.choice([white,light,'#9cdaf0','#91acfb','#7395dc'])
        if i%10==0 and 10<x<w-10 and y<h-72:
            star(x,y,rng.uniform(3.3,10.5),4 if i%30 else 8,col)
        else:
            dot(x,y,rng.uniform(.4,1.5),col)
    count = 14 if cape else 16
    step = w/count
    x = np.linspace(0,w,w*2+1)
    t = TAU*x/step
    # A repeated row of interlocking ogives, each holding a little moon or sun.
    if cape:
        for v,c,r in [(9,mid,3),(8,light,1.1),(16,light,1.1)]:
            line(x,h-v+cos(t)*2.15,c,r)
        for i in range(count):
            cx = (i+.5)*step
            a = np.linspace(-1,1,92)
            base = h-22+4*cos(a*PI)
            line(cx+a*step/2,base-18*a**2,mid,1.4)
            line(cx+a*step/2,base-18*a**2-3,light,.72)
            line([cx,cx],[h-30,h-56],mid,1)
            star(cx,h-52,13,8,light)
            dot(cx,h-74,1.5)
            for s in [-1,1]:
                star(cx+s*19,h-33,5)
                dot(cx+s*8,h-28,1.45)
    else:
        for bottom, r,c in [(7,5,mid),(6,1.8,light),(22,2,light),(26,1,mid)]:
            line(x,x*0+h-bottom,c,r)
        wave = np.abs(np.sin(t*.5))
        line(x,h-27-28*wave**.63,mid,4)
        line(x,h-27-28*wave**.63,light,1.65)
        arch = h-34-79*(1-wave**.68)
        line(x,arch,'#394787',5.6)
        line(x,arch,mid,3.2)
        line(x,arch-1,light,1.2)
        line(x,arch-8,light,1)
        for i in range(count):
            cx = (i+.5)*step
            dot(cx,h-14,3.6,light)
            for m in range(-5,6):
                if m: dot(cx+m*10,h-14,1.45,mid)
            if i%2:
                crescent(cx,h-76,17,(-1)**(i//2))
                star(cx+6*(-1)**(i//2),h-81,7,4,white)
            else:
                star(cx,h-78,22,8)
            for s in [-1,1]:
                a = np.linspace(0,1,60)
                p = (1-a)**2
                spiral = TAU*a*.85
                line(cx+s*(32-13*p*cos(spiral)),h-99+22*p*sin(spiral),light,1.4)
                dot(cx+s*32,h-99,2.4)
                star(cx+s*26,h-66,6)
                star(cx+s*38,h-44,7,4,mid)
                dot(cx+s*45,h-48,1.9)
            star(cx,h-121,8,4,white)
        for i in range(count+1):
            cx = i*step
            line([cx,cx],[h-30,h-162],mid,1.3)
            star(cx,h-118,21,4)
            star(cx,h-152,7,4,white)
            dot(cx,h-167,2)
    im = im.resize((int(w*1.5),int(h*1.5)),Image.Resampling.LANCZOS)
    texture(CAPE if cape else STARS,np.asarray(im,dtype=np.uint8))


def trim(name,line,r,paint=gold,sides=5):
    """A closed cord trimmed to the seam. The outer ring faces away from its core."""
    tangent = unit(np.roll(line,-1,axis=0)-np.roll(line,1,axis=0))
    outward = unit(np.cross(tangent,[0,1,0]))
    down = np.cross(outward,tangent)
    a = np.linspace(-PI,PI,sides+1)[:,None,None]
    p = line+r*(cos(a)*outward+sin(a)*down)
    grid(name,p,paint,seam=True)


# The hoop expands below the fingertips. The train flattens as it meets the floor.
def skirt_point(u,v,layer=0):
    u,v = np.broadcast_arrays(u,v)
    profile = [(62,47),(83,63),(108,84),(132,109),(159,134),
               (208,177),(252,223),(282,253),(296,266)]
    w,d = np.moveaxis(spline(profile,0,[0,.070,.153,.235,.32,.48,.68,.86,1],v),-1,0)
    edge = smooth(0,1,v)
    fold = 14*u+.48*sin(6*u-3*v)+.22*sin(3*u+1.9*v)+.33*cos(4.8*v)
    pleat = cos(fold)-.23*cos(2*fold+.6)+.26*sin(5*u+2*v)
    lift = g(u+1.16,.40)*g(v-.275,.21)
    gather = g(u+1.07,.255)*g(v-.274,.068)
    pull = g(u+1.04,.108)*g(v-.27,.033)
    flare = edge*(9+5*v)+2.
    wave = flare*pleat+lift*4*sin(34*v+7*u)+2.2*g(v-.033,.08)*cos(26*u)
    wave += layer*(4+6*smooth(.28,.55,v)+2.7*cos(fold-1)*smooth(.28,.55,v))
    wave *= .45+.55*smooth(.03,.08,v)
    x = (w+wave)*sin(u)-6*edge-1.8*lift-11*gather-7*pull
    z = (d+wave)*cos(u)-edge*42+4*lift+7*gather+2*pull
    y = 454+630*v - 9*lift - 6*gather
    y += edge*(6*sin(u)-11*cos(u)+4*cos(5*u)+2.6*pleat-3)
    # Keep the wrist and palm clear, leaving a single ridge between the fingers.
    x += g(u+1.24,.63)*(10*g(y-592,24)+2*g(y-561,19))
    x += g(u+1.17,.43)*(3.3*g(y-611,22)+2.8*g(y-623,12))
    x -= 2*g(y-633,20)*g(u-1.35,.31)
    return np.stack((x,y,z),-1)


def skirt():
    draw_sky()
    draw_sky(True)
    u,v = np.meshgrid(np.linspace(-PI,PI,161),
                      np.r_[np.linspace(0,.36,15,endpoint=False),np.linspace(.36,1,17)])
    p = skirt_point(u,v)

    def tint(n):
        d = n@SUN
        gleam = g(d-.86,.13)*smooth(.24,.72,v)
        side = .15*smooth(.45,-.69,d)
        a = .76+.22*smooth(-.22,.66,d)-side+.12*gleam
        a -= .30*g(v-.15,.32)+.12*g(u+1.09,.26)*g(v-.257,.061)
        a += .13*cos(14*u+.48*sin(6*u-3*v)+.22*sin(3*u+1.9*v)+.33*cos(4.8*v))
        return mix('806793','fffeff',2*a-1)
    uv = np.stack([.5+u/TAU,v],-1)
    grid(SKIRT,p,tint,uv,STARS,seam=True,outline=(1.1,'201b49'))
    trim(GOLD,p[-1],2)
    # The satin frill is inset from the skirt and only shows at the very edge.
    a,t = np.meshgrid(np.linspace(-PI,PI,321),np.linspace(0,1,4))
    inset = skirt_point(a,1.)
    scallop = cos(a*80)
    scale = .954 + .047*t + .014*t*scallop
    inset[:,:,[0,2]] *= scale[...,None]
    inset[:,:,1] += -21+30*t+2*t*scallop
    grid(SKIRT,inset,pearl,seam=True,outline=(.8,'474373'))
    lining = inset[[0,-1]].copy()
    lining[:,:,[0,2]] *= .97
    grid(SKIRT,lining,'575488',seam=True,flip=True)

    # A second skirt opens at the front, pinched up to either side of the clasp.
    a,t = np.meshgrid(np.linspace(-PI,PI,161),np.linspace(0,1,29))
    ends = .27+.41*(1-cos(a))*.5+.157*sin(1.5*a)**2
    ends -= .053*g(a+1.14,.43)
    q = skirt_point(a,t*ends,1)
    def velvet(n):
        d = n@SUN
        glow = .31+.67*smooth(-.54,.86,d)-.3*g(t,.17)
        glow -= .14*g(t-.86,.073)
        v = t*ends
        wave = 14*a+.48*sin(6*a-3*v)+.22*sin(3*a+1.9*v)+.33*cos(4.8*v)
        glow += .21*cos(wave)
        return mix('594f80','fffaff',glow)
    grid(SWAG,q,velvet,np.stack([.5+a/TAU,t],-1),CAPE,seam=True,outline=(1,INK))
    trim(GOLD,q[-1],1.75)
    def fold(n):
        return mix('181a4c','374890',smooth(-.73,.9,n@SUN))
    pipe(SWAG,[(-157,609,65,1,1.2),(-159,618,65,3.3,3),
               (-153,632,70,4.3,4),(-134,645,80,4,4),(-107,654,83,.1,.2)],
         fold)


def cord(path,r=1.2,paint=gold,sides=5):
    pipe(GOLD,[(*p,r) for p in path],paint,sides=sides,steps=1)


def chains():
    # A double festoon is fastened to the belt at the sides and the back.
    # The smaller ornaments retain the different angles of the front/back panels.
    def position(a,v):
        p = skirt_point(a,v,1)
        p[...,0] += 3.6*sin(a)
        p[...,2] += 3.6*cos(a)
        return p

    for direction in [1,-1]:
        for s in [-1,1]:
            t = np.linspace(0,1,26)
            a = s*1.25*t
            if direction<0:
                a = s*PI-a
            for j,dip in enumerate([.043,.077]):
                v = .064*(1-t)+.023*t+4*dip*t*(1-t)
                path = position(a,v)
                cord(path,1.08 if j else .77)
                for point in path[3:24:5]:
                    oval(GEMS,point,(1.75,)*3,pearl,sides=6,steps=4)
        v = np.linspace(.025,.195,22)
        path = position(0 if direction>0 else PI,v)
        cord(path,1.27)
        for i in [6,11,13,20]:
            oval(GEMS,path[i],(3.1,)*3,pearl,sides=8,steps=5)
        # Long compass rose pendant, embossed on both faces.
        ax = np.arange(17)*PI/8
        r = np.where(np.arange(17)%2,3.6,9.8+8.9*cos(2*ax)**2)
        star = np.stack([.73*r*sin(ax),r*cos(ax),-direction*.46*r*cos(ax)],-1)
        for flip in [True,False]:
            p = path[16]+star[None]*np.array([.006,.37,1])[:,None,None]
            p[:,:,2] += np.array([3.8,3.,.0])[:,None]*(-1 if flip else 1)
            grid(GOLD,p,gold,seam=True,flip=flip)
        oval(GEMS,path[16],(4.2,6.4,5.1),aqua,sides=10,steps=7)


def brooch(center,r):
    """Eight raised rays around a turquoise cabochon, set in a gold bezel."""
    x,y,z = center
    def setting(a,b,depth,paint):
        oval(GEMS,(x,y,z+r*depth),(a*r,b*r,.29*r),paint,sides=14,steps=8)
    for sign in [-1,1]:
        for dx,dy in [(0,1.6),(1.34,0),(.89,.94),(-.89,.94)]:
            pipe(GOLD,[(x,y,z,1.4),
                       (x+sign*dx*r*.39,y+sign*dy*r*.39,z+.1*r,.24*r),
                       (x+sign*dx*r,y+sign*dy*r,z,.12)],gold,
                 sides=5,steps=2)
    setting(.75,.92,.02,gold)
    setting(.57,.74,.18,aqua)
    oval(GEMS,(x+r*.17,y-r*.3,z+r*.44),(.13*r,.1*r,.04*r),'fcfffd',sides=8,steps=5)


def bodice():
    # Continuous shoulder and waist shell. The bottom rounds inward under the belt.
    form = [(0,267,-7,24,24),(0,277,-6,31,27),(0,283,-6,54,33),
            (0,290,-4,77,37),(0,300,-3,84,40),(0,315,-1,82,43),
            (0,335,0,72,47),(0,358,0,70,51),(0,386,0,71,54),
            (0,416,0,65,49),(0,444,0,61,46),(0,460,0,65,49),
            (0,466,0,68,51)]
    p = stack(form,steps=3,sides=56)
    x,y,z = p.transpose(2,0,1)
    def silk(n):
        c = blue(n)
        dim = .42*g(y-337,16)+.4*g(y-445,12)+.42*g(x-40,17)*g(y-349,37)
        dim += .15*g(x,27)*g(y-420,27)
        return mix(c,'15143a',np.clip(dim,0,.8))
    grid(BODICE,p,silk,seam=True,outline=(1.,INK))
    # Alternating dark and pale satin insets taper across the torso.
    for s in [-1,1]:
        j,i = np.meshgrid(np.linspace(0,1,7),np.arange(14,35))
        t = s*(.04+j*(.23+.61*(1-(i-14)/20)))
        a,b = p[i,42,0]+1.35,p[i,28,2]+1.35
        q = np.stack([a*sin(t),y[i,0],b*cos(t)],-1)
        grid(BODICE,q,lambda n:mix('31336e','687bd0',smooth(-.25,.92,n@SUN)),flip=s<0)
        cord(q[:,-1],1.15)
        cord(q[:,0],.76)
        path = []
        for i in range(16,34):
            a = p[i,42,0]+1.
            b = p[i,28,2]+1.
            t = .62+.63*(1-(i-16)/17)
            path.append([s*a*sin(t),y[i,0],b*cos(t)])
        cord(path,.95)
    for i in [22,25,28,31]:
        oval(GOLD,(0,y[i,0],z[i,28]+2),(2.6,2.6,2.6),gold,sides=8,steps=5)
    # A pale mantle fans outward from a short stand collar.
    a,b = np.meshgrid(np.linspace(-PI,PI,97),np.linspace(0,1,13))
    flounce = np.abs(sin(a))**1.36
    heights = b*(64-19*flounce+5*cos(6*a)*b)
    h = heights+273
    radius = spline([(26,26,-6),(36,30,-5),(66,37,-4),
                     (80,41,-2),(87,45,-1),(85,50,0),(78,53,0),(73,55,0)],
                    0,[273,278,284,290,300,315,331,345],h)
    w,d,o = np.moveaxis(radius,-1,0)
    wave = 1.25*cos(18*a)*b**1.5
    q = np.stack([(w+wave)*sin(a),h,o+(d+wave)*cos(a)],-1)
    grid(BODICE,q,pearl,seam=True,outline=(.8,'554777'))
    trim(GOLD,q[-1],1.8)
    trim(GOLD,q[-2],.91)
    band = q[4:7].copy()
    band[:,:,0] *= 1.03
    band[:,:,2] *= 1.045
    grid(BODICE,band,blue,seam=True)
    for edge in [0,-1]:
        trim(GOLD,band[edge],.94)
    # A short cravat follows the curved slope of the bib between the two jewels.
    j,t = np.meshgrid(np.linspace(-1,1,9),np.linspace(0,1,13))
    spine = spline([(281,32,3),(288,40,8),(302,48,11),
                    (321,53,7),(339,57,4)],len(t))
    y,z,w = spine.T[:,:,None]
    tie = np.stack([w*j,y+2*j*j,z+2+1.2*cos(PI*j)],-1)
    grid(BODICE,tie,blue,outline=(.47,INK))
    for k in [0,-1]:
        cord(tie[:,k],.88)
    collar = stack([(0,263,-7,23,24),(0,266,-7,25,25),
                    (0,275,-6,29,27),(0,279,-5,38,31)],steps=2,sides=40)
    grid(BODICE,collar,blue,seam=True,outline=(.83,INK))
    trim(GOLD,collar[0],1.3)
    trim(GOLD,collar[-1],1.5)
    for s in [-1,1]:
        path = [(0,335,55),(18*s,330,53),(39*s,318,45),
                (55*s,307,36),(61*s,293,28),(60*s,283,9)]
        cord(spline(path,16),1)
        for j,pt in enumerate(spline(path,13)[1:]):
            r = 2.05-.03*j
            oval(GEMS,pt,(r,r,r),pearl,sides=8,steps=5)
    brooch((0,339,56),13)
    brooch((0,284,37),7.4)
    # A shaped belt with a pointed front and two narrow bands of raised galloon.
    a,v = np.meshgrid(np.linspace(-PI,PI,81),np.linspace(0,1,7))
    center = g(a,.47)
    y = 437+26*v+14*center*(.72+.28*v)
    r = smooth(443,478,y)
    w,d = 66+16*r,51+13*r
    belt = np.stack([w*sin(a),y,d*cos(a)],-1)
    grid(BODICE,belt,lambda n:mix('181636','384a89',smooth(-.72,.66,n@SUN)),seam=True)
    for i in [0,-1]:
        trim(GOLD,belt[i],2.05)
    trim(GOLD,belt[2],.81)
    brooch((0,464,63),16)


@mesh_group(SLEEVES)
def sleeves():
    for s in (-1,1):
        p = stack([(74,284,-4,3,3),(76,288,-4,17,21),
                   (80,302,-4,27,30),(84,324,-4,31,34),
                   (85,345,-4,28,30),(85,358,-4,21,24),
                   (85,366,-4,19,21)],steps=3,sides=40)
        a,b = np.meshgrid(np.linspace(-PI,PI,41),np.linspace(0,1,19))
        fold = 2.65*cos(8*a)*sin(PI*b)
        p[:,:,0] += fold*sin(a)
        p[:,:,2] += fold*cos(a)
        p[:,:,0] *= s
        grid(SLEEVES,p,blue,seam=True,flip=s<0,outline=(.95,INK))
        for j in range(0,40,5):
            cord(p[2:15,j],.92)
        cuff = stack([(85*s,352,-4,28,30),(85*s,356,-4,26,27),
                      (85*s,365,-4,22,23),(85*s,370,-4,22,23)],
                     steps=2,sides=32)
        grid(SLEEVES,cuff,blue,seam=True)
        trim(GOLD,cuff[0],1.6)
        trim(GOLD,cuff[-1],1.5)
        a,b = np.meshgrid(np.linspace(-PI,PI,65),np.linspace(0,1,6))
        r = 21+b*(6+2.4*cos(15*a))
        flounce = np.stack([s*85+r*sin(a),368+14*b+1.7*b*cos(15*a),-4+(r+1)*cos(a)],-1)
        grid(SLEEVES,flounce,pearl,seam=True,outline=(.74,'534973'))
        trim(GOLD,flounce[-1],.78)
        # The bracelets follow the different forearm angles.
        start = (-129.9,23.6) if s<0 else (131,14.4)
        end = (-134,37.6) if s<0 else (136.4,19.3)
        p = stack([(start[0],548,start[1],13.5,13.5),
                   (end[0],562,end[1],12.45,12.45)],steps=4,sides=24)
        grid(GOLD,p,blue,seam=True)
        trim(GOLD,p[0],1.55)
        trim(GOLD,p[-1],1.55)
        brooch((p[2,18,0],555,p[2,12,2]+.55),5.7)


def bow():
    # The blue silk loops and splayed tails meet behind the waist jewel.
    for s in [-1,1]:
        a,t = np.meshgrid(np.linspace(-PI,PI,21),np.linspace(0,1,14))
        height = 11+18*sin(PI*t*.73)
        breadth = 8+7*sin(PI*t*.93)
        x = 6+57*t+6*t*cos(a)
        y = 451-13*t+height*sin(a)
        z = -59-7*t-breadth*cos(a)
        loop = np.stack([s*x,y,z],-1)
        grid(SWAG,loop,blue,seam=True,outline=(.79,INK),flip=s<0)
        # Both faces are lined, as the cut ends can be seen in three-quarter view.
        back = loop.copy()
        back[:,:,1] = 451-13*t+.9*height*sin(a)
        back[:,:,2] = -59-7*t-.88*breadth*cos(a)
        grid(SWAG,back,'201839',seam=True,flip=s>0)
        cord(loop[-1],1.35)
        j,t = np.meshgrid(np.linspace(-1,1,9),np.linspace(0,1,26))
        a = s*(PI-.19-.43*t+.145*j+.045*sin(t*TAU))
        v = .016+.29*t+.026*t**5*(1-np.abs(j))
        tail = skirt_point(a,v,1)
        tail[:,:,2] -= 7+4*sin(PI*t)+2*cos(PI*j)
        grid(SWAG,tail,blue,outline=(.72,INK),flip=s<0)
        for edge in [0,-1]:
            cord(tail[:,edge],1.05)
        cord(tail[-1],1.35)
    oval(SWAG,(0,450,-64),(15,16,14),blue,(.78,INK),sides=16,steps=9)
    oval(GOLD,(0,450,-76),(10,12,5),gold,sides=12,steps=8)
    oval(GEMS,(0,450,-79),(7,9,5),aqua,sides=12,steps=8)


def gown():
    skirt()
    bodice()
    sleeves()
    chains()
    bow()


if __name__ == '__main__':
    gown()
    from wardrobe import save_outfit
    save_outfit('Midnight')
