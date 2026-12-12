"""Winter wardrobe, designs 1, 5 and 6 on the Princess model sheet.

Run with python -B tools/winter_rose.py Cranberry, Blush or Academy.
Coordinates are those of figure.py. Hair and hand positions are fixed by the pose.
"""
import argparse

import numpy as np
from PIL import Image, ImageDraw

from figure import SUN, oval, pipe
from mesh import PI, g, grid, mix, rgb, smooth, spline, texture, unit, mesh_group


sin, cos = np.sin, np.cos
CRIMSON = ('3e0d25','89132e','b82437','ed5760')
ROSE = ('77405a','c97182','f199a1','ffd2bf')
NAVY = ('17152c','2c2a48','494867','747493')
CHECK = ('29253e','555473','8582a6','acaacd')
RIBBON = ('46122b','76132f','ac2345','ed6381')
LEATHER = ('3f1021','68132a','93263a','e78469')
IVORY = ('a87c7d','ebcebd','fff4df','fffef5')
MAUVE = ('8c536a','d58294','ed9dac','ffbfbe')
INK = '421e34'

FUR = 'Cashmere pile'
TWILL = 'Rose damask'
ICE = 'Snow garden'
PLAID = 'Strawberry check'


def wool(n, palette=None, shadow=0., light=0.):
    dark,midtone,base,shine=palette or CLOTH
    d=n@SUN+light
    c=mix(dark,midtone,smooth(-.85,.05,d))
    c=mix(c,base,smooth(-.04,.65,d))
    c=mix(c,shine,.62*smooth(.61,1,d)+.15*g(d-.88,.105))
    return mix(c,dark,np.clip(shadow,0,.94))


def gold(n):
    d=n@SUN
    c=mix('753822','d89638',smooth(-.47,.02,d))
    c=mix(c,'ffdf83',smooth(.07,.66,d))
    return mix(c,'fff9dd',.94*g(d-.8,.15))


def normal(p):
    n=unit(np.cross(np.gradient(p,axis=1),np.gradient(p,axis=0)))
    if np.allclose(p[:,0],p[:,-1],atol=.01):
        n[:,0]=n[:,-1]=unit(n[:,0]+n[:,-1])
    return n


def uv(p):
    return np.stack(np.meshgrid(np.linspace(0,1,p.shape[1]),np.linspace(0,1,len(p))),-1)


def edging(group,line,r,paint,sides=5):
    pipe(group,[(*p,r) for p in line],paint,steps=1,sides=sides)


def dome(group,center,r,shade=None):
    """Reflective pressed brass stud with a dark back and beaded edge."""
    x,y,z=center
    oval(group,(x,y,z),(r*1.12,r*1.11,.48*r),shade or INK,sides=12,steps=6)
    oval(group,(x,y,z+.38*r),(r,r,.69*r),gold,sides=14,steps=8)
    oval(group,(x+.31*r,y-.31*r,z+.98*r),(.25*r,.2*r,.095*r),'fff5dc',sides=7,steps=4)


def pattern_maps():
    # The pile consists of small clusters of curved strands in three directions.
    rng=np.random.default_rng(2711)
    if ACADEMY:
        return
    im=Image.new('RGB',(768,256),'#fff8ed')
    draw=ImageDraw.Draw(im)
    for k in range(3):
        for _ in range(3100):
            x=rng.uniform(0,768)
            y=rng.uniform(-14,256)
            dx=6*sin(.048*x+.073*y)+rng.normal()*3
            dy=rng.uniform(4,20)
            value=int(rng.choice([218,228,239,246,251,255,255,255],p=[.035,.085,.09,.10,.14,.18,.18,.19]))
            for off in ([-768,0,768] if x<22 or x>746 else [0]):
                draw.line([(x+off,y),(x+off+.29*dx,y+dy*.5),(x+off+dx,y+dy)],
                          fill=(value,min(255,value+1),min(255,value+4)),width=1+k)
    texture(FUR,np.asarray(im.resize((576,192),Image.Resampling.LANCZOS),float))
    if CRANBERRY:
        a,b=np.meshgrid(np.linspace(0,PI*2,512),np.linspace(0,PI*2,384))
        x=(a*12+PI)%(PI*2)-PI
        y=(b*9+PI)%(PI*2)-PI
        petal=g(np.hypot(x,y)-1.42-.36*cos(4*np.arctan2(y,x)),.23)
        loom=.955+.012*sin(12*a)*cos(9*b)+.012*cos(x+y)+.015*cos(y-x)
        loom+=.052*petal+.013*sin(a*186+b*82)
        texture(TWILL,np.stack([loom*255,loom*254,loom*255],-1))
    else:
        # Two-dimensional Argyle-style check, with narrow woven pinstripes.
        u,v=np.meshgrid(np.linspace(0,3,256),np.linspace(0,8,512))
        def stripe(t):
            return smooth(.18,.16,abs(t%1-.5))+.34*g(abs(t%1-.5)-.27,.023)
        c=mix('fff4df','f19b9f',.36*(stripe(u)+stripe(v)))
        c*=1-.052*(.5+.5*sin(u*47*PI-v*30*PI))[:,:,None]
        texture(PLAID,c)
        snow_border()


def snow_border():
    # White silhouette embroidery on rose cloth. One original repeat is shared
    # around both skirts, using the hemline as the horizontal grain.
    im=Image.new('RGB',(768,384),'#ffc2be')
    dr=ImageDraw.Draw(im)
    def line(pts,w,c='#fff9ee'):
        dr.line(list(pts),fill=c,width=w,joint='curve')
    def dot(x,y,r):
        dr.ellipse([x-r,y-r,x+r,y+r],fill='#fff5df')
    def branch(x,y,a,l,w):
        end=x+sin(a)*l,y-cos(a)*l
        line([(x,y),end],w)
        return end

    for x in [0,384,768]:
        for a in np.arange(6)*PI/3:
            xx,yy=branch(x,211,a,72,7)
            dot(xx,yy,7)
            for d in [-1,1]:
                for t in [33,47]:
                    branch(x+t*sin(a),211-t*cos(a),a+d*.79,27,6)
        for d in [-1,1]:
            arc=np.linspace(0,1,80)
            x1=x+d*(192-166*arc)
            y1=306-162*arc+25*sin(arc*PI)
            line(zip(x1,y1),7)
            for i in range(8,72,11):
                p=i/80
                angle=-d*.72
                for a in [angle-d*.65,angle+d*.46]:
                    xx,yy=branch(x1[i],y1[i],a,30-12*p,8)
                    dot(xx,yy,5)
    for x in [192,576]:
        for a in np.arange(5)*2*PI/5:
            dot(x+11*sin(a),188+11*cos(a),8)
        for j in range(4):
            dot(x,228+20*j,7-j)
            dot(x,146-27*j,4+j*.45)
        for d in [-1,1]:
            for k in [1,2,3]:
                dot(x+d*25*k,97+16*k,5)
    for y,w in [(312,5),(344,14),(367,5)]:
        line([(0,y),(768,y)],w)
    for x in range(0,769,16):
        dot(x,328,4)
    texture(ICE,np.asarray(im.resize((512,256),Image.Resampling.LANCZOS),float))


def fur(group,p,cycles=16,amount=1.,ink=.0):
    """Perturb an entire surface around the seam, keeping soft broad normals."""
    n=normal(p)
    st=uv(p)
    a=st[:,:,0]*2*PI
    h=st[:,:,1]
    toss=sin(cycles*a+1.3*cos(12*h+7*a))+.58*sin((cycles*2+3)*a+22*h)+.34*sin(34*h-13*a)
    q=p+n*(amount*toss)[:,:,None]
    blend=unit(.8*n+.2*normal(q))
    c=wool(blend,IVORY,shadow=.031*(1-toss),light=.15)
    grid(group,q,c,st,FUR,seam=True,outline=(ink,'825c67') if ink else None)
    return q


def snowflake(group,pos,r,theta=0,paint=gold):
    """Cast brooch with forked tips on a plane tangent to the hat."""
    u=np.array([cos(theta),0,-sin(theta)])
    v=np.array([0,1,0])
    out=np.array([sin(theta),0,cos(theta)])
    center=np.asarray(pos)
    for a in np.arange(6)*PI/3+.14:
        d=sin(a)*u-cos(a)*v
        b=cos(a)*u+sin(a)*v
        tip=center+r*d
        edging(group,[center,tip],.065*r,paint,6)
        for t in [-1,1]:
            for k in [.4,.65]:
                elbow=center+r*k*d
                edging(group,[elbow,elbow+.22*r*(d+t*b)],.052*r,paint)
        oval(group,tip,[r*.09]*3,paint,sides=7,steps=5)
    oval(group,center+out*(r*.08),[r*.22]*3,paint,sides=10,steps=5)


def crest(group,center,scale,theta):
    """Enamelled shield, fleur-de-lis with a tiny crown and laurel leaves."""
    right=np.array([cos(theta),0,-sin(theta)])
    out=np.array([sin(theta),0,cos(theta)])
    down=np.array([0,1,0])
    c=np.asarray(center)
    def point(x,y,z=0):
        return c+scale*(x*right+y*down+z*out)
    def stroke(pts,width):
        edging(group,[point(x,y,1.15) for x,y in pts],scale*width,gold)
    coords=[(-10,-10),(0,-12),(10,-10),(9,1),(7,6),(0,12),(-7,6),(-9,1),(-10,-10)]
    rim=np.asarray([point(x,y) for x,y in coords])
    panel=np.stack([c+.002*(rim-c)+.19*out,rim])
    grid(group,panel,'252345',flip=True)
    stroke(coords,1.32)
    stroke([(0,6),(0,-5)],1)
    stroke([(-4,3),(4,3)],.74)
    for s in [-1,1]:
        stroke([(0,2),(s*3,-3),(s*5,-2),(s*4,0)],.87)
        stroke([(0,15),(s*7,13),(s*13,8),(s*15,2),(s*16,-5)],.61)
        for j in range(5):
            angle=.52+.27*j
            x,y=s*16*sin(angle),15*cos(angle)
            a,b=point(x,y),point(x+s*(3-.5*j),y-3.5,1)
            pipe(group,[(*a,.14),(*((a+b)*.5),scale*1.43),(*b,.14)],gold,sides=6,steps=2)
    stroke([(-5,-15),(-6,-19),(-3,-17),(0,-21),(3,-17),(6,-19),(5,-15),(-5,-15)],.92)
    oval(group,point(0,-6,1.5),[scale*1.7]*3,gold,sides=8,steps=4)


def beret():
    # A hollow slanted band opens just above the eyebrows. The crown leans
    # slightly against the head tilt and overhangs the band on both sides.
    group=TAG+'Accessory beret'
    profile=[(39,2,3),(40,26,28),(46,55,59),(62,82,87),(86,103,108),
             (103,111,119),(117,110,120),(127,104,116),(129,98,109),
             (139,100,109),(143,99,110),(143,93,101)]
    h,w,d=spline(profile,34).T
    a,y=np.meshgrid(np.linspace(-PI,PI,97),h)
    t=smooth(40,128,y)
    x=-8+w[:,None]*sin(a)-7*(1-t)
    bulge=2.1*sin(5*a+.02*y)*t+1.16*cos(9*a)*t
    tilt=-.13*x-29*cos(a)*t-4*sin(2*a)*t
    z=(d[:,None]+bulge)*cos(a)-8-10*t*smooth(-.1,-1,cos(a))
    p=np.stack([x+bulge*sin(a),y+tilt,z],-1)
    n=normal(p)
    c=wool(n,CLOTH,.08*g(y-124,7)+.12*g(y-76,8)*sin(a*4)**2+.16*g(y-103,12)*smooth(0,1,sin(9*a)))
    c=mix(c,wool(n,NAVY if ACADEMY else LEATHER),smooth(125,130,y))
    grid(group,p,c,seam=True,outline=(.84,INK))
    oval(group,(-15,41,-8),(9,4,10),lambda n:wool(n),sides=12,steps=5)
    edging(group,p[-5],1.72,gold if ACADEMY else '4c1124')
    edging(group,p[-2],1.12,'231431')
    pos=p[18,57]
    if ACADEMY:
        crest(group,pos+[2,0,4],.94,.58)
    else:
        snowflake(group,pos+[1,1,3],18,.53)
        oval(group,pos+[3,1,6],[3.2]*3,'bb1c34')



def sleeve(s):
    """Long set-in sleeve with cloth eased at the elbow and wrist."""
    rows=[(282,70,-4,3,5),(285,74,-3,14,18),(295,80,-3,22,25),
          (313,83,-3,26,28),(334,84,-4,24,26),(368,85,-4,23,24),
          (412,89,-6,22,22),(437,93,-7,21,21),(452,96,-6,21,21),
          (462,100,-5,21,21),(486,108,0,23,22),(520,121,7,21,21),
          (539,128,13 if s>0 else 24,20,20),(560,135,19 if s>0 else 36,20,20),
          (578,140,25 if s>0 else 50,18,18)]
    def shape(y,a,r=0,fold=True):
        h,x,z,w,d=np.moveaxis(spline(rows,0,[row[0] for row in rows],y),-1,0)
        rip=.73*cos(5*a+.02*y)+.65*sin(3*a-.02*y)
        rip+=2*g(y-442-13*s*sin(a),6)-1.35*g(y-453-12*s*sin(a),4)
        rip+=1.6*g(y-463+8*s*sin(a),6)-.85*g(y-474+9*s*sin(a),6)
        rip*=smooth(285,308,y)*smooth(545,513,y)*float(fold)
        rip-=1.65*g(y-351,43)*smooth(0,1,s*sin(a))
        # Inside each cuff the cloth compresses against the skirt.
        f=smooth(.45,1,-s*sin(a))*smooth(490,557,y)
        rx=(w+r+rip)*(1-.25*f)
        return np.stack([s*(x+1.23*smooth(435,554,y))+rx*sin(a),h,
                         z+(d+r+rip)*cos(a)],-1)

    a,h=np.meshgrid(np.linspace(-PI,PI,37),spline(rows,48)[:-2,0])
    p=shape(h,a)
    n=normal(p)
    shadow=.19*g(h-300,23)+.16*g(h-461,7)+.24*g(h-548,23)
    shadow+=.19*g(s*sin(a)+1,.6)+.07*cos(6*a-.021*h)
    c=wool(n,shadow=shadow)
    grid(COAT,p,c,seam=True,outline=(.89,INK))
    if ACADEMY:
        a,t=np.meshgrid(np.linspace(-PI,PI,37),np.linspace(0,1,10))
        y=531+t*41-5*s*sin(a)
        p=shape(y,a,2.1,False)
        grid(COAT,p,lambda n:wool(n),seam=True,outline=(.78,INK))
        for i in [1,2]:
            edging(TRIM,p[i],1.86 if i==1 else .92,gold)
        edging(TRIM,p[-1],1.33,'181326')
        a,t=np.meshgrid(np.linspace(-PI,PI,33),np.linspace(0,1,4))
        p=shape(567+t*12-4*s*sin(a),a,-.7,False)
        grid(TRIM,p,lambda n:wool(n,IVORY),seam=True,outline=(.66,INK))
    else:
        t,r=spline([(0,1),(.1,6),(.25,9),(.64,10),(.9,8),(1,4),(.98,-2)],15).T
        a,t=np.meshgrid(np.linspace(-PI,PI,57),t)
        p=shape(529+49*t-4*s*sin(a),a,r[:,None],False)
        fur(TRIM,p,20,.94,.6)


TOP=[(268,23,24,-7),(274,28,26,-6),(279,42,31,-6),(285,65,35,-5),
     (292,78,39,-4),(301,83,42,-2),(314,81,44,-1),(331,71,46,0),
     (347,69,49,0),(365,72,54,0),(389,73,57,0),(410,70,53,0),
     (430,66,51,0),(448,68,52,0),(471,77,58,0),(501,90,69,0),
     (529,99,81,0),(560,113,91,0),(602,134,108,0),(636,146,118,0),
     (667,162,135,0),(701,177,151,0),(743,193,165,0),(790,208,178,0),
     (825,216,184,0)]
TIMES=[k[0] for k in TOP]


def form(y,a,extra=0,*,skirt=False):
    """Section through the coat block, shared by appliqué, seams and pockets."""
    y,a=np.broadcast_arrays(y,a)
    h,w,d,z=np.moveaxis(spline(TOP,0,TIMES,y),-1,0)
    s,c=sin(a),cos(a)
    # Broad princess-seamed panels for the coat. Knife pleats for school wool.
    edge=smooth(460,785,h)
    fold=cos(12*a+.28*cos(3*a-.011*h))+.31*cos(5*a-.008*h)
    if skirt and ACADEMY:
        q=((a*20/(PI*2)+.5)%1)-.5
        fold=.83-.17*g(q,.2)-2.31*smooth(.394,.47,abs(q))
    if skirt and BLUSH:
        fold=cos(16*a+.38*sin(6*a-.017*y))+.21*cos(32*a)+.26*cos(7*a)
    if not skirt:
        r=(.35+.25*g(h-455,42))*sin(14*a+.032*h)
        r+=smooth(452,567,h)*(2+6*edge)*fold
    else:
        r=-9+smooth(482,553,h)*8+(2+7*edge)*fold
        if ACADEMY:
            r-=3
    clear=smooth(529,589,h)*smooth(664,628,h)*g(a-1.38,.44)
    pinch=g(a+1.03,.22)*g(h-637,23)
    pull=g(a+1.04,.45)*g(h-630,64)
    if BLUSH:
        pull*=.49
        pinch*=.44
    r+=extra-5*clear
    x=(w+r)*s-4*edge-12*pull-8*pinch
    y=h+edge*(-11*s*s+6*s+2*cos(5*a))-13*pull
    return np.stack([x,y,z+(d+r)*c-3*edge+5*pull+5*pinch],-1)


def lining(p):
    # Fitted petticoat closes the underside at the top of the stocking meshes.
    rows=p[[-1,-3,-6]].copy()[:,::2]
    rows[:,:,[0,2]]*=.993
    a=np.linspace(-PI,PI,rows.shape[1])
    for r,h in [(96,680),(.035,678)]:
        if h>rows[-1,:,1].min():
            h=rows[-1,:,1].min()-3
        row=np.stack([r*sin(a),h+0*a,.8*r*cos(a)],-1)
        rows=np.concatenate([rows,row[None,...]],axis=0)
    grid(TRIM,rows,{'Academy':'28223b','Cranberry':'5b1530','Blush':'ad5068'}[LOOK],seam=True)


def pinch_fold():
    if BLUSH:
        return
    paint=CHECK if ACADEMY else CRIMSON
    pipe(COAT,[(-157,609,65,.6,1.1),(-159,618,65,3,3),(-153,631,74,5,4),
               (-140,645,83,5,5),(-119,656,86,.1,.2)],lambda n:wool(n,paint),(.49,INK))


def placket():
    hline=spline(TOP[:23],61)[:,0] if CRANBERRY else spline(TOP[:16],38)[:,0]
    a,y=np.meshgrid(np.linspace(-PI,PI,145 if CRANBERRY else 89),hline)
    if ACADEMY:
        y+=smooth(445,501,y)*(13-46*g(a,.169))
    elif BLUSH:
        y+=smooth(465,501,y)*(7-11*g(a-.34,.16))
    p=form(y,a)
    n=normal(p)
    shadow=.22*g(y-312,34)+.15*g(y-403,21)+.26*g(y-440,14)*float(CRANBERRY)
    shadow+=.19*g(a-.53,.34)*g(y-346,63)+.16*g(abs(sin(a))-1,.12)
    shadow+=.27*g(a+.45,.31)*g(y-382,76)*float(BLUSH)
    shadow+=.16*g(y-503,14)*float(BLUSH)+.19*g(y-748,22)
    shadow+=.12*g(y-354,37)*g(a,.24)
    c=wool(n,shadow=shadow)
    if CRANBERRY:
        # Subtle jacquard motif follows all gores of the cranberry coat.
        grid(COAT,p,c,uv(p),TWILL,seam=True)
    else:
        grid(COAT,p,c,seam=True,outline=(.92,INK))
    # Tailoring seams are part of the surface. Match the panel under all buttons.
    for s in [-1,1]:
        h=np.linspace(309,744 if CRANBERRY else 499,48 if CRANBERRY else 27)
        a=s*(.64-.29*smooth(365,675,h) if CRANBERRY else .77+.06*sin(.021*h))
        base=form(h,a,.4)
        edging(COAT,base,1.12 if CRANBERRY else .87,INK if not BLUSH else '995868')
        edging(COAT,form(h,a+.026*s,.64),.93,CLOTH[-1] if not CRANBERRY else 'd95759')
        edging(COAT,form(h,PI-s*.63,.5),.91,'2e223b' if ACADEMY else CLOTH[0])
    if ACADEMY:
        edging(TRIM,p[-1],2.22,gold)
        edging(TRIM,p[-2],.68,'251c35')
        edging(TRIM,form(np.linspace(360,469,22),.114,1.03),1.99,gold)
    elif BLUSH:
        # Fur piping on the right-hand edge and along the jacket hem.
        a,t=np.meshgrid(np.linspace(-PI,PI,26),np.linspace(0,1,33))
        h=308+197*t
        edge=form(h,.31,3)
        q=edge+np.stack([7*sin(a),.43*cos(12*t),4*cos(a)],-1)
        fur(TRIM,q,8,.73)
        ah,v=np.meshgrid(np.linspace(-PI,PI,125),np.linspace(-1.55,1.95,11))
        bottom=500-9*g(ah-.34,.18)
        q=form(bottom+13*sin(v),ah,2+6*cos(v))
        fur(TRIM,q,44,1.02)
    else:
        t,r=spline([(-5,-3),(0,5),(6,9),(30,13),(49,13),
                    (56,10),(60,4),(59,-3),(51,-7)],18).T
        a,h=np.meshgrid(np.linspace(-PI,PI,241),t+731)
        q=form(h,a,r[:,None]-3.6*g(abs(a)-.37,.035))
        fur(TRIM,q,72,1.35)
        lining(q)
    return p


def pockets():
    for s in [-1,1]:
        u,v=np.meshgrid(np.linspace(-1,1,11),np.linspace(0,1,10))
        if CRANBERRY:
            a=s*(.807+.227*u-.11*v)
            h=484+13*u+v*(61-6*u**6)
            p=form(h,a,1.97+1.4*sin(PI*v))
            grid(COAT,p,lambda n:wool(n,CRIMSON,.08),flip=s<0)
            for sl in [p[:,0],p[:,-1],p[-1]]:
                edging(COAT,sl,.95,'66102c')
            edging(TRIM,p[0],4.1,gold)
            edging(TRIM,p[1],2.01,LEATHER[0])
        else:
            y=452 if ACADEMY else 419
            a=s*(.797+.236*u-.038*v)
            h=y-3*u+(14 if ACADEMY else 44)*v-2*v*u**6
            p=form(h,a,2.33+.53*cos(PI*u))
            grid(COAT,p,lambda n:wool(n,CLOTH,.06),flip=s<0,outline=(.75,INK))
            edging(TRIM,p[0],1.91 if ACADEMY else 2.42,gold if ACADEMY else 'ffd3c6')
            edging(TRIM,p[-1],1.25,gold if ACADEMY else '985365')
            if BLUSH:
                edging(TRIM,p[2],1.44,'a65a6e')


def collar_bow(academy):
    """Paired satin ribbon loops with a gathered throat and forked tails."""
    center=np.array([0,304 if academy else 310,47 if academy else 50])
    w=36 if academy else 33
    for s in [-1,1]:
        u,t=np.meshgrid(np.linspace(-1,1,9),np.linspace(0,PI*2,21))
        f=.5-.5*cos(t)
        x=s*w*(.09+.88*f-.062*f*u+.061*sin(t))
        y=w*((.11+.31*f)*u-.096*sin(t)-.079*f)
        z=w*(.19*sin(t)+.066*cos(u*1.67*PI)*sin(t)+.12)
        p=center+np.stack([x,y,z],-1)
        col=mix('50132d','a31e3c',smooth(-.22,1,sin(t)))
        col=mix(col,'d54d61',.8*g(f-.74,.19)*g(u+.46,.5))
        col=mix(col,'3c0d23',.67*g(u,.22)*g(f-.19,.26))
        grid(TRIM,p,col,flip=s>0,outline=(.68,INK))
        inner=p.copy()
        inner[:,:,2]-=.86*sin(t)
        inner[:,:,0]-=.86*s*(2*f-1)
        grid(TRIM,inner,'521429',flip=s<0)
        u,t=np.meshgrid(np.linspace(-1,1,9),np.linspace(0,1,16))
        x=s*(3+17*t+4*sin(PI*t)+u*(6+6.6*t))
        y=46*t-6*(1-abs(u))*t**4-5.5*u*t
        z=7.6+1.7*sin(t*PI)-3.29*t+1.42*u
        p=center+np.stack([x,y,z],-1)
        grid(TRIM,p,mix('65102e','ad2645',.62+.29*cos(2*PI*t)+.15*u),flip=s<0,outline=(.73,INK))
        grid(TRIM,p-[0,0,.53],'731129',flip=s>0)
        edging(TRIM,p[-1],.81,'da6975')
    oval(TRIM,center+[0,0,6],(9.3,9.7,6.4),lambda n:wool(n,RIBBON),(.84,INK))
    if not academy:
        dome(TRIM,center+[0,0,12],7.5)
        oval(TRIM,center+[0,0,17],(4.9,5.1,3.3),lambda n:mix('13324b','57ccac',smooth(-.3,.95,n@SUN)))
        edging(TRIM,[center+[0,5,14],center+[0,29,10]],1.03,gold)
        oval(TRIM,center+[0,29,10],(3.6,5.7,3.6),gold)



def cranberry_coat():
    # A rounded fur shawl lies over a small cream yoke.
    a,t=np.meshgrid(np.linspace(-PI,PI,133),np.linspace(0,1,19))
    h=268+t*(43+29*cos(a)**2-37*g(sin(a),.31))
    p=form(h,a,2.4+9*sin(PI*t)+3*t)
    fur(TRIM,p,44,.94,.53)
    u,t=np.meshgrid(np.linspace(-1,1,13),np.linspace(0,1,13))
    q=form(267+42*t,u*(.91-.87*t),7.8+8*sin(PI*t))
    grid(TRIM,q,lambda n:wool(n,IVORY,.07),outline=(.54,INK))
    for s in [-1,1]:
        edging(TRIM,q[:,0 if s<0 else -1],1.18,gold)
    # A small V necklace sits over the ivory insert.
    for s in (-1,1):
        t=np.linspace(0,1,17)
        strand=form(269+29*t,s*(.71-.69*t),9.8+8*sin(PI*(2+29*t)/42))
        edging(TRIM,strand,.93,gold)
    pendant=form(298,0,18)
    dome(TRIM,pendant,3.83)
    collar_bow(False)
    # Double rows of buttons follow the taper of the princess seams.
    for s in [-1,1]:
        for h,x in [(363,.31),(406,.311),(484,.281),(540,.245)]:
            dome(TRIM,form(h,s*x,1.7),7.5)
    a,t=np.meshgrid(np.linspace(-PI,PI,85),np.linspace(0,1,13))
    p=form(423+27*t+1.7*cos(2*a),a,3.19+1.3*sin(t*PI))
    grid(COAT,p,lambda n:wool(n,LEATHER),seam=True,outline=(.96,INK))
    for i in [1,-2]:
        edging(COAT,p[i],.73,'cf5a4d')
    # Raised belt keepers with a burnished rectangular buckle.
    for s in [-1,1]:
        u,t=np.meshgrid(np.linspace(-1,1,7),np.linspace(0,1,8))
        q=form(420+33*t,s*.81+.068*u,5.31+1.58*cos(PI*u/2))
        grid(COAT,q,lambda n:wool(n,LEATHER),outline=(.63,INK))
        dome(TRIM,form(438,s*.36,5.15),2.85)
    buckle=[(-15,-9),(-13,-11),(13,-11),(15,-9),(15,9),(13,11),(-13,11),(-15,9),(-15,-9)]
    edging(TRIM,[(x,438+y,59) for x,y in buckle],2.2,gold,8)
    edging(TRIM,[(0,438,59),(16,438,59)],1.65,gold,7)
    oval(TRIM,(0,438,59),(2.88,2.67,1.7),gold,sides=8,steps=5)
    # A short loose end is tucked underneath the second keeper.
    u,t=np.meshgrid(np.linspace(.69,1.09,11),np.linspace(0,1,5))
    p=form(432+t*17+30*(u-.69),u,5.62)
    grid(COAT,p,lambda n:wool(n,LEATHER),outline=(.76,INK))
    beret()


def school_skirt():
    group=TAG+'Knife pleats'
    # A crease has two lips, a shadowed return and an underfold. Extra samples
    # at the crease keep the straight woven gold stripes sharp through the folds.
    profile=np.array([-.5,-.455,-.421,-.395,-.37,-.18,.06,.27,.4,.435,.47])
    local=np.r_[np.tile(profile,20),-.5]
    panel=np.r_[np.repeat(np.arange(-10,10),len(profile)),10]
    hline=np.r_[np.linspace(452,713,26),717,718,722,723,729,730,733,734,741,742,747,748,760,770]
    a,h=np.meshgrid((panel+local)*PI/10,hline)
    s=np.broadcast_to(local,a.shape)
    ease=smooth(493,735,h)
    crease=smooth(.26,.47,abs(s))
    skew=(.4-s)*.014*smooth(-.48,-.4,s)*smooth(.49,.4,s)*ease
    a=a-skew
    p=form(h,a,.74+ease*1.47*sin(s*PI),skirt=True)
    n=normal(p)
    shade=.23*g(h-514,23)+.57*crease+.2*g(s+.37,.09)+.07*g(h-686,86)
    # Each box face stays mostly planar, with ribbon pinstripes in the weave.
    c=wool(n,CHECK,shade-.1*g(abs(s)-.23,.1))
    c=mix(c,'241f3b',.5*g(s-.407,.031))
    c=mix(c,'b2abcc',.16*g(s-.22,.23))
    for lo,hi in [(718,722),(730,733),(742,747)]:
        stripe=12*g(h-(lo+hi)/2,(hi-lo)/2+.16)
        c=mix(c,wool(n,('76512f','cc904e','ffe2a0','fff3ce'),.29*crease),
              np.minimum(1,stripe)*((h>=lo)&(h<=hi)))
    grid(group,p,c,seam=True)
    edging(group,p[-1],1.35,'29223e')
    lining(p)


def academy_uniform():
    group=TAG+'Blouse and lapels'
    school_skirt()
    # Standing shirt collar joined to the V-shaped ivory insert.
    t,a=np.meshgrid(np.linspace(0,1,19),np.linspace(-PI,PI,61),indexing='ij')
    start=258+4*g(a,.17)
    h=start+(281-start)*t
    p=form(np.maximum(268,h),a,2+2*cos(PI*t))
    p[:,:,1]=h
    c=wool(normal(p),IVORY,.19*g(h-283,11)+.19*g(a,.09))
    grid(group,p,c,seam=True,outline=(.72,INK))
    edging(group,p[0],1.07,'f5deb9')
    u,t=np.meshgrid(np.linspace(-1,1,13),np.linspace(0,1,22))
    p=form(269+114*t,u*(.58*(1-t)+.069),3.4+.53*cos(5*u*PI))
    grid(group,p,lambda n:wool(n,IVORY,.21*g(t-.5,.22)),outline=(.79,'573b4e'))
    edging(group,p[:,6],.69,'d0b59c')
    for s in [-1,1]:
        u,t=np.meshgrid(np.linspace(0,1,6),np.linspace(0,1,10))
        q=form(274+t*(24+19*u),s*(.1+.51*u)*(1-.23*t),5.38+3*t)
        grid(group,q,lambda n:wool(n,IVORY),flip=s<0,outline=(.71,INK))
        edging(group,q[-1],.74,'926768')
        # Each notch is cut into the boundary of the lapel. Its gold braid
        # is swept along the exposed edge and into the front closure.
        knots=[(276,.62,.69),(284,.53,.75),(296,.446,.78),(304,.401,.61),
               (307,.391,.503),(312,.35,.69),(326,.307,.62),(347,.209,.444),
               (365,.108,.256),(382,.023,.125),(386,.008,.048)]
        h,ai,ao=spline(knots,31).T
        u,h=np.meshgrid(np.linspace(0,1,8),h)
        a=s*(ai[:,None]+(ao-ai)[:,None]*u)
        p=form(h,a,4.6+1.4*sin(PI*u)+2*u)
        grid(group,p,lambda n:wool(n,NAVY,.1,light=.11),flip=s<0,outline=(.8,INK))
        edging(group,p[:,-1],1.87,gold)
        edging(group,p[:,0],.89,'66556e')
    for h in [392,423,454]:
        dome(TRIM,form(h,.018,1.2),6.2)
    # The school insignia is repeated on the cap.
    crest(TRIM,form(401,.71,3.8),.82,.61)
    collar_bow(True)
    beret()


def pink_skirt():
    group=TAG+'Embroidered crepe'
    for top,bottom in [(602,778),(459,694)]:
        upper=bottom<700
        hline=np.r_[np.linspace(top,bottom-66,23,endpoint=False),np.linspace(bottom-66,bottom,13)]
        a,h=np.meshgrid(np.linspace(-PI,PI,257),hline)
        offset=-14+12*smooth(684,778,h)
        if upper:
            offset=5.3*smooth(502,680,h)
        p=form(h,a,offset+3.2*smooth(551,690,h)*cos(16*a+.38*sin(6*a-.017*h)),skirt=True)
        n=normal(p)
        fold=.5-.5*cos(16*a+.38*sin(6*a-.017*h))
        shade=.35*g(h-(513 if upper else 690),25)+.24*fold**2+.08*g(h-639,16)*g(a+1,.17)
        highlight=.3*g(h-594,35)*smooth(-.4,.82,cos(16*a))
        c=wool(n,('a44263','ce707f','ef9aa0','ffc2be'),shade,light=highlight)
        grid(group,p[:24],c[:24],seam=True)
        # Multiply the painted rose base by a neutral light map so the snowflake
        # appliqué stays ivory, including on the reverse side of the garment.
        d=c/rgb('ffc2be')
        color=255*d
        for j in range(8):
            sl=slice(j*32,j*32+33)
            q=p[23:,sl]
            grid(group,q,color[23:,sl],uv(q),ICE)
        edging(group,p[-1],1.52,'fff1da')
        if upper:
            inner=p[[-1,-4,-8]].copy()
            inner[:,:,[0,2]]*=.993
            grid(group,inner,'ad4e63',seam=True)
        else:
            lining(p)


def mittens(s):
    group=TAG+'Accessory mittens'
    if s>0:
        rows=[(550,132,14,12,12),(568,138,21,15,15),(580,144,26,15,15),
              (594,152,30,19,17),(607,159,33,21,20),(623,162,34,23,25),
              (636,163,36,22,22),(647,167,40,16,16),(654,170,42,5,6),(655,170,42,1,1)]
        thumb=[(144,591,32,6),(146,606,42,8),(151,618,49,7),(156,627,51,5),(158,632,51,.4)]
    else:
        rows=[(550,130,26,14,14),(568,136,43,16,16),(580,140,51,17,16),
              (594,147,56,20,17),(607,154,60,20,18),(618,158,61,20,18),
              (631,159,64,17,16),(639,160,65,10,12),(643,160,65,1,1)]
        thumb=[(-142,590,59,7),(-143,602,69,8),(-147,617,76,8),(-151,627,78,6),(-154,632,79,.4)]
    h,x,z,w,d=spline(rows,32).T
    a,h=np.meshgrid(np.linspace(-PI,PI,37),h)
    p=np.stack([s*x[:,None]+w[:,None]*sin(a),h,z[:,None]+d[:,None]*cos(a)],-1)
    c=wool(normal(p),MAUVE,.31*g(h-578,13)+.16*g(s*sin(a)+.82,.25))
    grid(group,p,c,seam=True,outline=(.8,INK))
    pipe(group,thumb,lambda n:wool(n,MAUVE,.05),(.81,'9d5263'),sides=14)
    # Project the six branches of a white stitched snowflake onto the palm.
    def stitch(a,b,width):
        t=np.linspace(0,1,5)
        u=a[0]*(1-t)+b[0]*t
        y=(604 if s<0 else 608)+a[1]*(1-t)+b[1]*t
        h,x,z,w,d=spline(rows,0,[k[0] for k in rows],y).T
        u+=3*s
        path=np.stack([s*x+u,h,z+d*np.sqrt(1-(u/w)**2)+.53],-1)
        edging(group,path,width,'ffefdf')
    for a in np.arange(6)*PI/3:
        direction=np.array([sin(a),cos(a)])
        stitch([0,0],direction*13,1.04)
        for side in [-1,1]:
            stitch(direction*7,direction*9+side*3.2*np.array([cos(a),-sin(a)]),.92)


def pom(group,center,r):
    a,b=np.meshgrid(np.linspace(-PI,PI,41),np.linspace(-1.54,1.54,24))
    p=np.stack([sin(a)*cos(b),sin(b),cos(a)*cos(b)],-1)
    fur(group,center+p*r,14,1.01,.57)


def earmuffs():
    group=TAG+'Accessory earmuffs'
    # Two slim bound rails hug the crown, just in front of the part.
    t=np.linspace(-1.58,1.58,51)
    x=-9+98*sin(t)+2*sin(t)**2
    y=182-120*cos(t)-7*sin(t)
    z=27+10*cos(t)
    line=np.stack([x,y,z],-1)
    pipe(group,[(*p,5.3,7.1) for p in line],lambda n:wool(n,ROSE),(.68,INK),sides=12,steps=1)
    edging(group,line+[0,0,6.5],1.63,'ffead8')
    for s in [-1,1]:
        c=np.array([-4+s*97,185-8*s,30])
        oval(group,c-[0,0,10],[24,36,31],lambda n:wool(n,ROSE),(.93,INK),sides=24,steps=15)
        a,b=np.meshgrid(np.linspace(-PI,PI,65),np.linspace(-1.55,1.55,25))
        p=c+np.stack([25*sin(a)*cos(b)+s*6*sin(b),36*sin(b),32*cos(a)*cos(b)],-1)
        fur(group,p,25,1.17,.78)


def scarf():
    group=TAG+'Check scarf'
    # Checked wool wraps twice around the neck. For each turn the rolling upper
    # and lower edges are continuous with its front so no cut face is visible.
    for k in [0,1]:
        row=[(-18,-11),(-22,-6),(-19,-1),(-10,3),(0,4),(10,4),(18,1),(21,-5),(17,-11)]
        delta,r=spline(row,20).T
        a,dh=np.meshgrid(np.linspace(-PI,PI,113),delta)
        x=(62+1.8*k+r[:,None])*sin(a)
        y=275+29*k+dh+(1 if k==0 else -1)*.239*x+6*cos(a)
        z=-4+(54+6.7*k+r[:,None])*cos(a)+5.2*smooth(15,60,-x)
        # The loose silver lock and braid lie over the scarf.
        z-=7.1*g(x+47,12)*g(y-304,25)*smooth(9,32,z)
        p=np.stack([x,y,z],-1)
        n=normal(p)
        c=wool(n,('97656c','f9ced0','fffaf4','fffef7'),.2*g(dh+17,7)+.11*g(dh-17,6),light=.08)
        st=uv(p)
        for j in range(4):
            sl=slice(j*28,j*28+29)
            tex=st[:,sl].copy()
            tex[:,:,0]=tex[:,:,0]*4-j
            tex[:,:,1]=tex[:,:,1]*.3
            grid(group,p[:,sl],c[:,sl],tex,PLAID)
        edging(group,p[15,24:-24],1.49,'f6e3cd')
        # A dark inner face closes the neck opening underneath the top fold.
        inner=p[::4].copy()
        inner[:,:,[0,2]]*=.91
        grid(group,inner,'a96971',seam=True,flip=True)
    for k in [0,1]:
        rows=[(-22,302,39),(-32,325,50),(-41,356,49),(-46,391,53),(-48,423,46),(-52,447,50)] if k==0 else [
             (-7,309,43),(-12,331,54),(-13,366,61),(-15,396,62),(-15,437,58),(-19,474,64)]
        x,h,z=spline(rows,32).T
        a,h=np.meshgrid(np.linspace(-PI,PI,23),h)
        profile=np.sign(cos(a))*abs(cos(a))**.5
        p=np.stack([x[:,None]+14*sin(a),h,z[:,None]+6*profile+1.09*cos(5*a)],-1)
        st=uv(p)
        c=wool(normal(p),('ae7272','ffe5d7','fffcf1','fffdf3'),.11*g(h-330,16),light=.11)
        grid(group,p,c,st,PLAID,seam=True,outline=(.55,'ad6668'))
        for i in [5,17]:
            edging(group,p[:,i],.89,'f9e8d8')
        pom(group,p[-1,11],17.5 if k==0 else 20.4)


def blush_ensemble():
    pink_skirt()
    earmuffs()
    scarf()
    for s in [-1,1]:
        mittens(s)
    for h in [358,410,463]:
        a=.143
        p=form(h,a,2.76)
        dome(TRIM,p,7.72)
        oval(TRIM,p+[.4,0,6.2],(3.2,3.2,2),lambda n:wool(n,LEATHER),sides=9,steps=5)
        line=form(h,np.linspace(-.105,.13,10),3.46)
        edging(TRIM,line,3.82,lambda n:wool(n,LEATHER),7)


def create(name):
    global TAG, LOOK, CRANBERRY, BLUSH, ACADEMY, CLOTH, COAT, TRIM
    LOOK=name
    TAG=name+' | '
    CRANBERRY=name=='Cranberry'
    BLUSH=name=='Blush'
    ACADEMY=name=='Academy'
    CLOTH=CRIMSON if CRANBERRY else NAVY if ACADEMY else ROSE
    COAT=TAG+('Princess coat' if CRANBERRY else 'Wool blazer' if ACADEMY else 'Fleece jacket')
    TRIM=TAG+'Trimmings'
    pattern_maps()
    placket()
    with mesh_group(TAG+'Sleeves'):
        for side in [-1,1]:
            sleeve(side)
    pockets()
    pinch_fold()
    if CRANBERRY:
        cranberry_coat()
    elif ACADEMY:
        academy_uniform()
    else:
        blush_ensemble()



if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('outfit',choices=['Cranberry','Blush','Academy'])
    outfit=parser.parse_args().outfit
    create(outfit)
    from wardrobe import save_outfit
    save_outfit(outfit)
