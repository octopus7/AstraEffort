"""Winter wardrobe sewing patterns. Run python -B tools/winter_meadow.py Library|Pine|Alpine."""
import argparse

import numpy as np
from PIL import Image, ImageDraw

import figure
from figure import SUN, metal, oval, pipe, stack
from mesh import PARTS, PI, g, grid, mix, rgb, smooth, spline, texture, unit


def paint(dark, mid, light):
    def shade(n):
        k = n@SUN
        c = mix(dark,mid,smooth(-.78,.21,k))
        return mix(c,light,smooth(.06,.87,k))
    return shade


cream = paint('a17b74','f5dccc','fffef3')
velvet = paint('0e2526','284840','557869')
ochre = paint('814434','ce8745','f5c472')
honey = paint('965025','db8a2f','ffc960')
hide = paint('3c2125','84452c','bd774b')
cocoa = paint('2b1c24','603830','925640')
berry = paint('591b2a','a32c33','da6056')
ivory_ink, gold_ink, pine_ink, dark = '8e6e69','75452b','102329','3c2328'


def line(name,points,r,shade,guide=(0,1,0),sides=5):
    pipe(name,[(*p,r) for p in points],shade,steps=1,sides=sides,guide=guide)


def loom():
    """Knit a repeat of large crossed cables, side ropes and purl channels.
    The depth of each crossing switches at the next twist in the yarn.
    """
    u,v = np.meshgrid(np.linspace(-.5,.5,256,endpoint=False),np.linspace(0,1,200,endpoint=False))
    col = .58+.061*np.cos(2*PI*(v*17+np.abs((u*21+.5)%1-.5)))
    col += .028*np.cos(42*PI*u)
    def yarn(x,dx,w,height,rows):
        nonlocal col
        loc = (x-dx)/w
        stitch = np.sin(2*PI*v*rows+2*np.abs(loc))
        height = height+.35*np.sqrt(np.maximum(0.,1-loc*loc))+.027*stitch
        col = np.maximum(col,.55+(height-.55)*smooth(1.19,.87,np.abs(loc)))
    for s in [-1,1]:
        # Broad centre diamond, alternately crossing strands at top and bottom.
        phase = 2*PI*v
        tri = .72*np.sin(phase)+.28*2/PI*np.arcsin(np.sin(phase))
        yarn(u,s*.162*tri,.052,.66+.099*s*np.cos(phase),17)
        yarn(np.abs(u),.237,.018,.66,26)
        yarn(np.abs(u),.457,.018,.63,26)
        yarn(np.abs(u),.347+s*.054*np.sin(4*PI*v),.039,.62+.083*s*np.cos(4*PI*v),24)
    # Purl stitches tucked into the central diamond.
    center = smooth(.081,.013,np.abs(u))*smooth(.72,.94,np.abs(np.sin(2*PI*v)))
    col += center*(.13+.09*np.cos(2*PI*v*12+np.abs(u)*65))
    shade = 2.3*np.gradient(col,axis=1)-1.5*np.gradient(col,axis=0)
    factor = .765+.232*col+.59*shade
    c = mix('8b5945','ffffff',np.clip((factor-.64)*2.84,0,1))
    texture('Twisted yarn',np.tile(c,(4,6,1)))


def knit(name,p,shade,ink,count,cycles,flip=False,axis=None):
    h,w = p.shape[:2]
    if axis is None:
        axis = p[:,0,1]
    v = (axis-axis.min())/max(1,np.ptp(axis))
    x,y = np.meshgrid(np.linspace(-.5,.5,w)*count/6+.5+1/12,v*cycles/4)
    # Keep the mirrored yarn repeats continuous at the rear seam.
    if count==6:
        x -= 1/12
    grid(name,p,shade,np.stack([x,y],-1),'Twisted yarn',True,(.94,ink),flip=flip)


def rib(name,profile,num,shade=cream,ink=ivory_ink,side=1,tilt=0):
    p = stack(profile,steps=2,sides=num*6)
    a = np.linspace(-PI,PI,p.shape[1])
    f = np.cos(a*num)
    p[...,0] += .66*f*np.sin(a)
    p[...,2] += .7*f*np.cos(a)
    p[...,1] -= tilt*np.sin(a)
    p[...,0] *= side
    def yarn(n):
        return mix(shade(n),ink,.27*g(f+1,.54))
    grid(name,p,yarn,seam=True,outline=(.78,ink),flip=side<0)
    for j in (1,-2):
        line(name,p[j,::2],.66,shade)


def plaid():
    u,v = np.meshgrid(np.linspace(0,1,160,endpoint=False),np.linspace(0,1,160,endpoint=False))
    def tartan(t):
        x = np.abs(t-.5)
        c = mix('dfae7c','583334',smooth(.176,.19,x))
        c = mix(c,'c18b60',smooth(.37,.39,x))
        c = mix(c,'543133',g(x-.416,.021)+g(x-.315,.013))
        c = mix(c,'f1c899',g(x-.224,.016)+g(x-.463,.011))
        return mix(c,'f6dbb9',g(x,.017))
    cross = .5+.18*np.sin(PI*80*(u+v))
    c = mix(tartan(u),tartan(v),cross)
    texture('Cocoa tartan',np.tile(c,(5,11,1)))


def library():
    name = 'Library | Aran pullover'
    loom()
    plaid()
    p = stack([(0,267,-7,28,29),(0,278,-6,50,35),(0,285,-5,73,39),
               (0,301,-3,84,44),(0,331,-1,76,50),(0,384,0,80,58),
               (0,414,0,76,55),(0,439,0,79,56),(0,461,0,86,60),
               (0,474,0,83,58),(0,482,0,73,54)],steps=4,sides=100)
    a = np.linspace(-PI,PI,101)
    x,y,z = p.transpose(2,0,1)
    gather = np.cos(a*16+np.sin(5*a)+y*.019)
    wave = gather*(.91+2.04*g(y-470,17))
    x += wave*np.sin(a)
    z += wave*np.cos(a)
    y += g(y-468,27)*2.3*np.cos(5*a)
    def shade(n):
        shade = .31*g(y-297,17)+.23*g(y-476,6)+.25*g(x-44,16)*g(y-350,55)
        shade += .26*g(np.abs(x)-77,10)+.16*g(gather+1,.41)*g(y-467,28)
        return mix(cream(n),ivory_ink,np.minimum(.67,shade))
    knit(name,p,shade,ivory_ink,5,2.25)
    rib(name,[(0,477,0,75,56),(0,480,0,80,60),(0,500,0,82,64),
              (0,508,0,83,65),(0,510,0,78,60)],39)
    rib(name,[(0,251,-6,28,27),(0,253,-6,38,37),(0,264,-6,39,39),
              (0,280,-5,41,43),(0,292,-3,48,48),(0,299,-2,44,46)],27,tilt=2)
    # Balloon sleeves with narrowed ribbed wrists.
    name = 'Library | Sleeves'
    for s in (-1,1):
        z = 15 if s>0 else 28
        p = stack([(70,284,-3,4,6),(77,288,-3,17,20),(80,301,-3,25,28),
                   (84,324,-4,28,31),(87,373,-4,26,30),(93,420,-7,26,28),
                   (104,463,-4,30,33),(114,488,1,33,34),(121,509,6,35,36),
                   (125,525,z*.65,30,32),(126,535,z*.76,21,24)],sides=48)
        angle = np.linspace(-PI,PI,49)
        y = p[...,1]
        fold = np.cos(9*angle+.02*y+np.sin(angle*3))
        depth = (1+2.12*g(y-526,19))*fold
        p[...,0] = (p[...,0]+depth*np.sin(angle))*s
        p[...,2] += depth*np.cos(angle)
        p[...,1] -= 3*np.sin(angle)*g(y-523,39)
        def sleeve(n):
            shade = .3*g(y-533,11)+.29*g(y-304,31)+.24*g(fold+1,.6)*g(y-517,35)
            return mix(cream(n),ivory_ink,shade)
        knit(name,p,sleeve,ivory_ink,2,3.25,flip=s<0)
        rib(name,[(126,531,z*.67,20,22),(126,534,z*.75,24,24),
                  (132,555,z,20,21),(135,563,z*1.23,20,20),(135,566,z*1.23,17,17)],
            16,side=s,tilt=5.3)
    name = 'Library | Knife-pleat tartan'
    a,h = np.meshgrid(np.linspace(-PI,PI,201),np.linspace(482,886,56))
    sn,cs = np.sin(a),np.cos(a)
    v = (h-482)/404
    w,d = np.moveaxis(spline([(70,54),(85,68),(105,84),(129,101),(153,122),
                              (179,143),(194,153)],0,[482,520,566,625,702,808,886],h),-1,0)
    wave = 22*a+.33*np.sin(3*a+.01*h)+.5*np.sin(7*a+.6*v)
    fold = .83*np.sin(wave)+.28*np.sin(wave*2)+.14*np.sin(wave*3)
    drag = g(a+1,.45)*g(h-633,54)
    tug = g(a+1.025,.18)*g(h-634,15)
    depth = (3+6*v)*fold*smooth(506,539,h)-4*smooth(524,494,h)
    x = (w+depth)*sn-17*drag-27*tug-4*v
    z = (d+depth)*cs+7*drag+3*tug-2*v
    y = h+v*(9*sn-8*sn*sn+3*np.cos(4*a)+2*fold)-11*drag
    p = np.stack([x,y,z],-1)
    def skirt(n):
        shade = .46*g(h-499,26)+.23*g(a+1,.24)*g(h-623,29)+.18*g(np.abs(a)-1.14,.4)*g(h-558,72)
        shade += .27*smooth(0,-.86,fold)+.28*smooth(.02,-.98,np.cos(wave))
        return mix(mix('c5a0a4','fffdf3',smooth(-.84,.38,n@SUN)),'6c4757',np.minimum(.68,shade))
    grid(name,p,skirt,np.stack([.5+a/(2*PI),v],-1),'Cocoa tartan',True,(1.19,dark))
    line(name,p[-1],1.08,'68402f')
    lining = p[-10:].copy()
    lining[...,[0,2]] *= .987
    grid(name,lining,'49313a',flip=True,seam=True)


def buckle(group,p,w,h,z=1.56):
    """Rounded keeper and fastening tongue. p maps local buckle coordinates."""
    corners = [(-w,-h+2),(-w+2,-h),(w-2,-h),(w,-h+2),(w,h-2),
               (w-2,h),(-w+2,h),(-w,h-2),(-w,-h+2)]
    line(group,[p(x,y) for x,y in corners],z,metal,(0,0,1),sides=7)
    line(group,[p(-w,0),p(2,0)],z*.86,metal,(0,0,1),sides=6)


def sleeves(group,cloth,ink):
    alpine = group.startswith('Alpine')
    for s in (-1,1):
        z = 18 if s>0 else 35
        p = stack([(71,285,-3,5,6),(76,288,-3,18,21),(80,303,-3,25,29),
                   (82,333,-5,26,28),(85,387,-5,24,26),(91,439,-7,23,26),
                   (99,462,-5,25,27),(112,501,4,26,29),(126,535,z*.55,29,30),
                   (134,562,z,31,33),(136,570,z*1.14,31,33)],sides=42)
        a = np.linspace(-PI,PI,43)
        y = p[...,1]
        fold = (1+.5*np.cos(6*a))*np.sin(.2*y-3*np.sin(a))*g(y-445,24)
        p[...,0] = s*(p[...,0]+1.56*fold*np.sin(a))
        p[...,1] -= 10*np.sin(a)*smooth(500,570,y)
        p[...,2] += 1.46*fold*np.cos(a)
        def surface(n):
            dim = .33*g(y-306,33)+.23*g(fold+1.1,.55)*g(y-445,21)
            dim += .31*g(np.sin(a)+1,.35)+.25*g(y-541,16)
            return mix(cloth(n),ink,dim)
        grid(group,p,surface,seam=True,outline=(.88,ink),flip=s<0)
        inside = p[-6:].copy()
        inside[...,0] -= s*2*np.sin(a)
        inside[...,2] -= 2*np.cos(a)
        grid(group,inside,ink,flip=s>0,seam=True)
        line(group,p[-1],1.34,cloth if alpine else metal)
        if alpine:
            band = stack([(126,533,z*.57,28,29),(126,535,z*.57,32,33),
                          (131,549,z*.79,33,35),(132,552,z*.83,30,31)],steps=2,sides=32)
            band[...,0] *= s
            band[...,1] -= np.sin(np.linspace(-PI,PI,33))*8
            grid(group,band,honey,flip=s<0,seam=True,outline=(.77,gold_ink))
            line(group,band[2],.8,'ffce78')
            buckle(group,lambda x,y:(s*(137+x+.25*y),541+y-.19*x,z*.72+35+.24*y),9,7)
        else:
            fringe = p[-6:].copy()
            fringe[...,0] += s*.8*np.sin(a)
            fringe[...,2] += .8*np.cos(a)
            uv = np.stack(np.meshgrid(np.linspace(0,.5,43),np.linspace(0,1,6)),-1)
            grid(group,fringe,lambda n:mix('ba9594','fffcf6',smooth(-.9,.3,n@SUN)),uv,
                 'Laurel braid',flip=s<0,seam=True)


def gloves(spread=False):
    """Resew the glove shells over the model's posed fingers."""
    group = 'Alpine | Riding gloves'+(' (fist)' if spread=='fist' else ' (spread)' if spread else '')
    for s in (-1,1):
        figure.limbs(s,spread)
        for key in (figure.ARMS,figure.HANDS,figure.LEGS):
            surfaces = PARTS.pop(key)['Ink']
            if key==figure.LEGS:
                continue
            for p,n,*_ in surfaces:
                if key==figure.ARMS:
                    p,n = p[-18:],n[-18:]
                q = p+n*(2.2 if key==figure.ARMS else 1.45)
                grid(group,q,cocoa,seam=True,outline=(.55,dark),flip=key==figure.ARMS and s<0)
        z = 21 if s>0 else 44
        p = stack([(133,555,z-5,15,15),(136,562,z,16,16),(139,576,z+3,15,15),
                   (141,583,z+7,13,13)],steps=2,sides=22)
        p[...,0] *= s
        grid(group,p,cocoa,seam=True,flip=s<0,outline=(.57,dark))
        line(group,p[-2],.83,'b57c51')


def duffle_surface(a,y):
    w,d,z = np.moveaxis(spline([(23,25,-7),(52,35,-5),(79,40,-3),(85,46,-3),
                              (76,49,-1),(79,60,0),(72,54,0),(76,56,0),
                              (91,71,0),(109,83,-1),(126,96,-2),(142,110,-3),(154,117,-4)],
                             0,[267,279,289,305,335,380,431,459,505,557,617,682,729],y),-1,0)
    sn,cs = np.sin(a),np.cos(a)
    wave = 1.2*np.cos(11*a+.011*y)*g(y-430,42)+1.54*np.cos(9*a+.006*y)*smooth(475,690,y)
    drag = g(a+1,.45)*g(y-630,58)
    pinch = g(a+1.04,.19)*g(y-630,14)
    x = (w+wave)*sn-16*drag-32*pinch
    z = z+(d+wave)*cs+8*drag+9*pinch
    h = y+smooth(557,729,y)*(4*sn-7*sn**2+1.6*np.cos(7*a))-9*drag
    return np.stack([x,h,z],-1)


def duffle():
    coat = 'Alpine | Honey duffle'
    a,y = np.meshgrid(np.linspace(-PI,PI,129),
                      np.r_[np.linspace(267,330,15,endpoint=False),np.linspace(330,729,51)])
    p = duffle_surface(a,y)
    x = p[...,0]
    def tone(n):
        shade = .36*g(y-313,40)+.32*g(np.abs(x)-76,15)*g(y-387,105)
        shade += .37*g(a+.76,.32)*g(y-411,68)+.29*g(a-.64,.35)*g(y-367,53)
        for h in (358,422,486,550):
            shade += .35*g(x,47)*g(y-h-6,13)
        shade += .34*g(np.abs(a)-.86,.28)*g(y-579,49)
        shade += .25*g(a+1,.32)*g(y-635,22)+.15*g(y-430,17)
        shade += .12*g(y-511,21)*smooth(-.6,-1,np.cos(a))
        return mix(honey(n),gold_ink,np.minimum(.7,shade))
    grid(coat,p,tone,seam=True,outline=(1.,gold_ink))
    inside = p[-13:].copy()
    inside[...,[0,2]] *= .978
    grid(coat,inside,'6c4032',seam=True,flip=True)
    for j,ink in [(-1,'ffe2a0'),(-2,'ac6330'),(-3,'eeb15a')]:
        line(coat,p[j],1.02,ink)
    # Overlapping fly with twin rows of topstitching.
    u,h = np.meshgrid(np.linspace(-1,1,11),np.linspace(315,730,49))
    w = duffle_surface(PI/2+u*0,h)[...,0]
    placket = duffle_surface(np.arcsin((2+16*u)/w),h)
    placket[...,2] += 3+1.8*(1-u*u)
    grid(coat,placket,honey,outline=(1.,gold_ink))
    for j in (0,1,-2,-1):
        line(coat,placket[:,j],1.12 if j in (0,-1) else .66,
             '8c5436' if j in (0,-1) else 'ffdd93',guide=(1,0,0))
    # Horn toggles sit proud of the leather tabs and twisted cord loops.
    for k,h in enumerate((358,422,486,550)):
        z = duffle_surface(np.array(0.),np.array(float(h)))[2]
        for s in (-1,1):
            q = (s*30,h,z-1.5)
            oval(coat,q,[12,11,5],cocoa,(.85,dark))
            oval(coat,[31*s,h,z+3.3],[2.5,2.5,1.7],metal,(.42,gold_ink),sides=8,steps=5)
            for t in (-1,1):
                pipe(coat,[(s*29,h,z+4,1.52),(s*16,h+t*2.3,z+7,1.7),
                           (s*6,h+t*2.4,z+10,1.5),(s*1,h+t*2,z+10,1.36)],metal,(.46,dark),
                     sides=6,steps=2)
        v = (-1)**k
        pipe(coat,[(-8*v,h-8,z+11,.38),(-6*v,h-6,z+11,3),(0,h,z+11,2.6),
                   (5*v,h+6,z+11,3.4),(7*v,h+8,z+11,.26)],hide,(.73,dark))
        oval(coat,[0,h,z+13],[3.6,3.2,2.2],metal,sides=8,steps=5)
    for s in (-1,1):
        u,v = np.meshgrid(np.linspace(-1,1,15),np.linspace(0,1,18))
        for flap in (False,True):
            h = 520+(29 if flap else 107)*v-6*u-v**4*5*u**6
            q = duffle_surface(s*(.839+u*(.291 if flap else .272)),h)
            q[...,2] += (7.2 if flap else 3.1)+2*(1-u*u)
            q[...,0] += s*(5.6 if flap else 1.4)
            grid(coat,q,honey,flip=s<0,outline=(.93,gold_ink))
            for points in (q[:,-1],q[:,0],q[-1]):
                line(coat,points,1.4,'89502d',guide=(0,0,1))
            for points in (q[:,-2],q[:,1],q[-2]):
                line(coat,points,.91,'ffdb89',guide=(0,0,1))
    # Rear martingale and box pleat.
    u,v = np.meshgrid(np.linspace(-1,1,35),np.linspace(-1,1,7))
    q = duffle_surface(PI+.81*u,481+12*v-5*u*u)
    q[...,2] -= 4
    grid(coat,q,honey,outline=(1,gold_ink))
    for j in (0,-1):
        line(coat,q[j],1.2,'ad642e')
        oval(coat,q[3,j]-[0,0,2],[5,5,2.5],cocoa,(.61,dark))
    for s in (-1,1):
        line(coat,p[30:,s*2],1.,'af642f',guide=(1,0,0))
    sleeves('Alpine | Sleeves',honey,gold_ink)
    gloves()
    gloves(True)
    gloves('fist')


def snowflake(draw,x,y,r,tint,width):
    for a in np.arange(6)*PI/3:
        d = np.array([np.sin(a),-np.cos(a)])
        p = np.array([x,y])
        draw.line([tuple(p),tuple(p+d*r)],tint,width=width)
        for s in [-1,1]:
            draw.line([tuple(p+d*r*.52),tuple(p+d*.77*r+s*r*.19*d[::-1]*[1,-1])],tint,width=width)


def scarf():
    group = 'Alpine | Cranberry scarf'
    # Interleaved turns, each at a different neck angle.
    for s in [-1,1]:
        p = stack([(0,249,-6,29,31),(0,254,-6,44,43),(0,264,-6,53,49),
                   (0,284,-6,62,52),(0,295,-5,65,53),(0,307,-4,61,49),
                   (0,312,-4,52,43)],steps=4,sides=76)
        a = np.linspace(-PI,PI,77)
        p[...,1] += s*(12*np.sin(a)+3.5*np.cos(2*a))+6
        if s>0:
            p[...,1] += 10
            p[...,2] += 6.5
        axis = np.linspace(0,1,len(p))
        knit(group,p,berry,dark,4,1.12,axis=axis)
    # A knitted snowflake repeat above a hand-cut fringe.
    cloth = Image.new('RGB',(320,210),'#ab353b')
    draw = ImageDraw.Draw(cloth)
    for h in [8,24,184,200]:
        draw.line([(0,h),(320,h)],'#ffd8a4',width=5)
    for j in range(3):
        snowflake(draw,53+107*j,105,49,'#fff0cf',8)
    for j in range(12):
        for h in (45,166):
            x = 12+27*j
            draw.polygon([(x-7,h),(x,h-8),(x+7,h),(x,h+8)],'#fff0cf')
    texture('Snowfall',np.asarray(cloth))
    path = spline([(-41,287,42,20),(-51,313,55,25),(-59,365,65,26),
                   (-67,418,62,27),(-77,456,64,29),(-81,490,70,30)],33)
    x,y,z,w = path.T
    u,v = np.meshgrid(np.linspace(-1,1,17),np.linspace(0,1,len(path)))
    p = np.stack([x[:,None]+w[:,None]*u,y[:,None]+6*u,z[:,None]+u*8+2*np.cos(6*u)],-1)
    knit(group,p[:26],berry,dark,1,2.25)
    uv = np.stack([.5+.5*u[25:],(v[25:]-v[25,0])/(1-v[25,0])],-1)
    grid(group,p[25:],lambda n:mix('be9a9b','fffbef',smooth(-.64,.48,n@SUN)),uv,'Snowfall',
         outline=(.79,dark))
    for j in (0,-1):
        line(group,p[:,j],1.27,berry,(1,0,0))
    for j in range(0,17,2):
        x,y,z = p[-1,j]
        pipe(group,[(x,y,z,2.7),(x-1,y+11,z,3),(x-4,y+28+3*np.sin(j),z+1,2.5),
                    (x-4,y+30+3*np.sin(j),z+1,.17)],berry,(.69,dark),sides=7,steps=2)


def beanie():
    group = 'Alpine | Accessory beanie'
    p = stack([(6,40,-34,2,2),(4,44,-32,29,30),(-1,49,-23,51,56),
               (-6,61,-13,73,79),(-8,80,-9,88,93),(-9,100,-7,94,103),
               (-9,117,-7,94,107)],steps=4,sides=80)
    a = np.linspace(-PI,PI,81)
    p[...,1] -= (12*np.cos(a)+5*np.sin(a))*smooth(35,112,p[...,1])
    knit(group,p,cream,ivory_ink,5,1.12,axis=np.linspace(0,1,len(p)))
    # Rolled ribbed brim follows the character's slight head tilt.
    p = stack([(-9,88,-8,91,96),(-9,90,-8,96,103),(-9,108,-8,100,111),
               (-9,133,-8,100,114),(-9,136,-8,95,108)],steps=3,sides=192)
    a = np.linspace(-PI,PI,193)
    f = np.cos(32*a)
    p[...,0] += .88*f*np.sin(a)
    p[...,2] += .91*f*np.cos(a)
    p[...,1] -= 19*np.cos(a)+6*np.sin(a)
    grid(group,p,lambda n:mix(cream(n),ivory_ink,.29*g(f+1,.51)),seam=True,outline=(1.,ivory_ink))
    for j in (1,-2):
        line(group,p[j,::2],1.31,cream)
    c = np.array([34,51,-42])
    oval(group,c,(25,24,25),cream,(.97,ivory_ink),sides=24,steps=13)
    for j in range(47):
        k = 2*(j+.5)/47-1
        r = np.sqrt(1-k*k)
        v = np.array([r*np.cos(j*2.4),k,r*np.sin(j*2.4)])
        oval(group,c+v*21,[6,6+2*np.sin(j),6],cream,sides=7,steps=5)


def alpine():
    loom()
    duffle()
    scarf()
    beanie()


def embroidery():
    """Two original embroidered borders for the travelling outfit."""
    def leaf(draw,origin,tip,width,color):
        a,b = np.array(origin),np.array(tip)
        t = np.linspace(0,1,11)
        axis = b-a
        normal = unit(axis[::-1]*[1,-1])
        arc = np.sin(t*PI)**.82
        points = np.vstack([a+t[:,None]*axis+normal*width*arc[:,None],
                            (a+t[:,None]*axis-normal*width*.66*arc[:,None])[::-1]])
        draw.polygon(list(map(tuple,points)),color)
        draw.line([tuple(a),tuple(a+axis*.84)],'#fce9a8',width=2)

    def star(draw,x,y,r,tint):
        draw.polygon([(x+np.sin(a)*(r if k%2==0 else .24*r),
                       y+np.cos(a)*(r if k%2==0 else .24*r))
                      for k,a in enumerate(np.arange(8)*PI/4)],tint)

    # Gold silk branch mirrored at the opening, also used on hood and cuffs.
    image = Image.new('RGB',(320,144),'#264138')
    draw = ImageDraw.Draw(image)
    gold,shine = '#e8ad57','#ffdf89'
    for y,w,color in ((9,7,gold),(19,2,shine),(135,3,'#62805d')):
        draw.line([(0,y),(320,y)],color,width=w)
    def path(x):
        return (x,78+12*np.sin(PI*x/160))
    draw.line([path(i) for i in range(321)],gold,width=5)
    for j in range(2):
        for s in [-1,1]:
            x = 160*j+19+(9 if s<0 else 0)
            a = path(x)
            leaf(draw,a,(x+52,a[1]+31*s),11,gold)
            a = path(x+40)
            draw.line([a,(x+63,a[1]+16*s),(x+89,a[1]+27*s)],shine,width=3)
            draw.ellipse([x+81,a[1]+27*s-7,x+95,a[1]+27*s+7],shine)
            leaf(draw,path(x+92),(x+123,path(x+92)[1]+24*s),8,'#d79b49')
        star(draw,83+160*j,67 if j else 89,17,'#fff1b2')
    texture('Laurel braid',np.tile(np.asarray(image),(1,10,1)))
    # Tall wheat sheaves rise out of a curling border on the ochre petticoat.
    image = Image.new('RGB',(300,500),'#cd8846')
    draw = ImageDraw.Draw(image)
    pale = '#ffe7aa'
    for y,w,c in [(373,5,pale),(383,4,'#754630'),(393,4,'#d9a567'),
                  (475,3,pale),(493,8,pale)]:
        draw.line([(0,y),(300,y)],c,width=w)
    draw.line([(150,352),(150,83)],pale,width=4)
    star(draw,150,50,25,pale)
    for s in [-1,1]:
        for j in range(5):
            leaf(draw,(150,131+j*40),(150+s*(21+j*7),78+j*41),7,pale)
        t = np.linspace(0,1,61)
        stem = np.column_stack([150+s*(21*t+95*t*t),355-117*np.sin(t*PI*.68)])
        draw.line(list(map(tuple,stem)),pale,width=4)
        for j in [13,25,38,51]:
            x,y = stem[j]
            leaf(draw,(x,y),(x+s*(16+j*.1),y-31),6,pale)
        delta = np.linspace(0,2*PI,54)
        r=47-5.5*delta
        xx = 150+s*(87+r*np.cos(delta))
        yy = 313-r*np.sin(delta)
        draw.line(list(zip(xx,yy)),pale,width=4)
        star(draw,150+82*s,155,14,pale)
        star(draw,150+89*s,313,9,pale)
    x = np.arange(301)
    draw.line(list(zip(x,433+15*np.cos(x*PI/50))),pale,width=4)
    for j in range(6):
        star(draw,25+j*50,430+17*(-1)**j,11,pale)
    texture('Golden sheaves',np.tile(np.asarray(image),(1,12,1)))


def thread(n):
    return mix('a3858a','fffdf3',smooth(-.88,.31,n@SUN))


def hood():
    group = 'Pine | Forest hood'
    # Radial stations from the face opening, over the crown, to the back point.
    # Front rim curves in front of the silver fringe then back under the braid.
    shapes = [
        [(0,84,108),(31,99,105),(63,134,98),(88,178,88),(110,220,77),(114,240,72),
         (100,252,68),(67,258,62),(30,270,56),(0,298,55)],
        [(0,68,105),(40,86,104),(75,127,96),(101,168,85),(126,222,76),(128,245,70),
         (109,266,66),(69,273,58),(31,287,52),(0,313,52)],
        [(0,47,65),(47,61,62),(87,104,57),(119,165,52),(140,221,48),(136,256,44),
         (113,276,43),(69,285,33),(28,295,32),(0,313,32)],
        [(0,38,-13),(52,49,-15),(98,99,-18),(128,161,-20),(146,221,-23),(137,262,-23),
         (113,287,-23),(71,292,-25),(33,298,-25),(0,307,-25)],
        [(0,58,-87),(44,69,-92),(86,111,-95),(113,167,-102),(127,221,-105),(122,264,-111),
         (105,284,-115),(75,296,-117),(34,301,-117),(0,305,-117)],
        [(0,107,-137),(39,118,-140),(67,150,-143),(86,194,-148),(91,225,-151),
         (85,259,-155),(69,281,-159),(46,299,-162),(24,308,-163),(0,312,-163)],
        [(0,184,-163),(22,189,-166),(40,206,-169),(48,230,-171),(49,251,-174),
         (46,276,-178),(34,298,-179),(22,310,-180),(10,319,-180),(0,322,-180)],
        [(0,256,-178),(9,257,-180),(17,268,-182),(19,283,-185),(18,297,-187),
         (15,307,-188),(11,317,-188),(6,324,-188),(3,327,-188),(0,328,-188)],
        [(0,316,-189),(.05,316,-189),(.08,316.03,-189),(.1,316.06,-189),
         (.11,316.1,-189),(.105,316.13,-189),(.08,316.16,-189),(.06,316.18,-189),
         (.03,316.19,-189),(0,316.2,-189)]]
    stations = np.stack([spline(row,55) for row in shapes])
    p = spline(stations.reshape(len(shapes),-1),33).reshape(33,55,3)
    p = np.concatenate([p[:,1:][:,::-1]*[-1,1,1],p],axis=1)
    x,y,z = p.transpose(2,0,1)
    x -= 6*smooth(291,79,y)
    x += 3*g(y-245,48)*np.sin(.049*z)
    y += np.sin(x*.064)*g(y-262,32)*1.94
    # Curve the side fold over the small flyaways above each shoulder.
    side = smooth(80,117,np.abs(x))*g(y-259,43)*g(z+13,58)
    x += 7*np.sign(x)*side
    y += 8*side
    # The left tendril runs in front of the folded rim all the way to the cheek.
    fall = smooth(-100,-73,x)*smooth(-22,-41,x)*smooth(214,252,y)*smooth(310,285,y)
    z -= .55*fall*np.maximum(0,z)
    p = np.roll(p[:,:-1],27,axis=1)
    p = np.concatenate([p,p[:,:1]],axis=1)
    # Roll the seam to a well-hidden side of the hood.
    grid(group,p[4:],velvet,seam=True,flip=True,outline=(1.25,pine_ink))
    uv = np.stack(np.meshgrid(np.linspace(0,1,109),np.linspace(0,1,5)),-1)
    grid(group,p[:5],thread,uv,'Laurel braid',True,(1,pine_ink),flip=True)
    inside = p.copy()
    inside[...,0] *= .968
    inside[...,1] = 194+(inside[...,1]-194)*.977
    inside[...,2] -= .024*inside[...,2]
    grid(group,inside,paint('0b171c','142b2b','2f4e40'),seam=True)
    line(group,p[0],2.5,metal,(0,0,1))
    line(group,p[4],1.02,'c3974b',(0,0,1))


def ochre_dress():
    group = 'Pine | Wheatfield dress'
    p = stack([(0,267,-7,23,24),(0,279,-4,45,32),(0,288,-3,74,37),
               (0,310,-3,85,43),(0,342,-1,71,47),(0,382,0,73,57),
               (0,427,0,63,47),(0,439,0,62,45),(0,446,0,60,44)],sides=54)
    grid(group,p,ochre,seam=True,outline=(.9,gold_ink))
    for s in (-1,1):
        q = np.array([[0,295,45],[20*s,264,29],[35*s,268,34],[13*s,306,43]])
        # Folded ivory lapels under the throat clasp.
        u,v = np.meshgrid(np.linspace(0,1,8),np.linspace(0,1,9))
        p = ((1-v)*(1-u))[...,None]*q[1]+((1-v)*u)[...,None]*q[2]
        p += (v*(1-u))[...,None]*q[0]+(v*u)[...,None]*q[3]
        p[...,2] += 3*np.sin(PI*v)
        grid(group,p,cream,flip=s<0,outline=(.6,ivory_ink))
        line(group,p[:,0],1.3,cream,(0,0,1))
    a,y = np.meshgrid(np.linspace(-PI,PI,117),
            np.r_[np.linspace(439,682,20,endpoint=False),np.linspace(682,856,18)])
    sn,cs = np.sin(a),np.cos(a)
    v = (y-439)/417
    fold = np.cos(17*a+.38*np.sin(a*5+.005*y))+.18*np.sin(34*a)
    r = (2.24+4*v)*fold*smooth(445,487,y)
    x = (65+114*v+r)*sn
    z = (48+99*v+r)*cs
    h = y+v*(3*np.cos(5*a)+2.3*fold-6*sn**2)
    p = np.stack([x,h,z],-1)
    def shadow(n):
        dim = .31*smooth(.05,-.96,fold)+.23*g(y-458,28)+.21*smooth(.21,.54,np.abs(a))
        return mix(thread(n),'98575a',dim)
    light = shadow(unit(np.cross(np.gradient(p,axis=1),np.gradient(p,axis=0))))
    grid(group,p[:21],light[:21]*rgb('cd8846')/255,seam=True,outline=(.88,gold_ink))
    uv = np.stack([.5+a[20:]/(2*PI)+1/24,(y[20:]-682)/174],-1)
    # Half-repeat at the centre places the tallest sheaf at the fold.
    uv[...,0] = .5+(uv[...,0]-.5)*.90
    grid(group,p[20:],light[20:],uv,'Golden sheaves',True,(.94,gold_ink))
    line(group,p[-1],1.6,cream)
    line(group,p[-5],1.88,ochre)
    inside = p[-8:].copy()
    inside[...,[0,2]] *= .979
    grid(group,inside,'65382c',seam=True,flip=True)
    p = stack([(0,416,0,65,49),(0,419,0,69,52),(0,440,0,69,53),
               (0,443,0,66,50)],steps=2,sides=42)
    grid(group,p,hide,seam=True,outline=(.95,dark))
    for j in [1,-2]:
        line(group,p[j],.92,'c88145')
    oval(group,[0,430,54],[15,13,2.5],cocoa,(.59,dark))
    buckle(group,lambda x,y:(x,y+430,58),14,12,2)


def mantle():
    group = 'Pine | Laurel mantle'
    for s in (-1,1):
        u,y = np.meshgrid(np.r_[np.linspace(0,1,8,endpoint=False),np.linspace(1,2,54)],
                  np.r_[np.linspace(288,784,48,endpoint=False),np.linspace(784,854,10)])
        w,d = np.moveaxis(spline([(72,46),(82,55),(81,67),(75,61),(93,78),(122,97),
                                  (146,117),(178,143),(219,172),(242,193)],0,
                                 [288,320,378,430,500,568,630,698,793,854],y),-1,0)
        opening = .078+.24*smooth(320,449,y)+.273*smooth(419,801,y)
        trim = 34/(w*.91)
        a = opening+trim*np.minimum(1,u)+(PI-opening-trim)*np.maximum(0,u-1)
        sn,cs = np.sin(a),np.cos(a)
        wave = 14*a+.45*np.sin(5*a+.005*y)
        fold = np.cos(wave)+.26*np.cos(2*wave)
        v = smooth(438,854,y)
        depth = (2.4+6*v)*fold+3.3*g(y-553,78)
        room = g(y-543,120)*g(sn-1,.14)
        drag = g(a-1.06,.39)*g(y-633,49) if s<0 else 0
        pinch = g(a-1.06,.17)*g(y-631,14) if s<0 else 0
        x = s*((w+depth-7*room)*sn+10*drag+22*pinch)
        z = (d+depth)*cs-4*v+4*drag+6*pinch
        h = y+v*(14-29*cs+5*fold+7*np.cos(6*a))-10*drag
        p = np.stack([x,h,z],-1)
        def shade(n):
            f = fold[:49,8:]
            k = .31*smooth(.2,-.98,f)+.19*g(y[:49,8:]-357,68)
            k += .20*g(a[:49,8:]-.92,.3)*g(y[:49,8:]-536,81)
            k += .36*g(a[:49,8:]-1.26,.25)*g(y[:49,8:]-462,99)
            return mix(velvet(n),pine_ink,k)
        grid(group,p[:49,8:],shade,outline=(1.1,pine_ink),flip=s<0)
        q = p[:,:9]
        uv = np.stack([(y[:,:9]-288)/566*.8,u[:,:9]],-1)
        grid(group,q,thread,uv,'Laurel braid',outline=(.91,pine_ink),flip=s<0)
        q = p[48:,8:]
        uv = np.stack(np.meshgrid(np.linspace(0,.7,q.shape[1]),np.linspace(1,0,len(q))),-1)
        grid(group,q,thread,uv,'Laurel braid',outline=(.93,pine_ink),flip=s<0)
        lining = p.copy()
        lining[...,0] -= 2.56*sn*s
        lining[...,2] -= 2.56*cs
        grid(group,lining,paint('0c1d21','122d2b','294139'),flip=s>0)
        line(group,p[:,0],2.2,metal,(1,0,0))
        line(group,p[:,8],1.18,'b68044',(1,0,0))
        line(group,p[-1],1.87,metal)
        line(group,p[48,8:],1.04,'b8874d')
    sleeves('Pine | Sleeves',velvet,pine_ink)


def capelet():
    group = 'Pine | Shoulder cape and clasp'
    a,v = np.meshgrid(np.linspace(-PI,PI,113),np.linspace(0,1,19))
    sn,cs = np.sin(a),np.cos(a)
    curve = 1-np.maximum(cs,0)**3
    w,d = np.moveaxis(spline([(40,40),(78,47),(102,57),(119,68),(137,76)],
                             0,[0,.21,.49,.76,1],v),-1,0)
    fold = 4*np.sin(12*a+2*v)*v*v
    h = 267+v*(60+84*curve+17*smooth(0,-1,cs))+fold+30*(1-v)*g(a,.56)
    p = np.stack([(w+fold)*sn,h,(d+fold)*cs-7],-1)
    def tone(n):
        return mix(velvet(n),pine_ink,.22*g(v-.27,.27)+.19*g(a-.42,.21)+.22*g(fold+3,1.5))
    grid(group,p,tone,seam=True,outline=(1.14,pine_ink))
    inside = p[-5:].copy()
    inside[...,[0,2]] *= .977
    grid(group,inside,'0c2025',seam=True,flip=True)
    line(group,p[-1],2.,metal)
    line(group,p[-2],.9,'bd9250')
    # Two pierced rosettes and a curved brass link.
    for s in (-1,1):
        x = s*24
        oval(group,[x,311,70],[13.5,13.5,5],metal,(.8,gold_ink),sides=18)
        oval(group,[x,311,74],[10.1,10.1,3],hide,(.56,gold_ink),sides=15)
        for a in np.arange(8)*PI/4:
            oval(group,[x+6*np.sin(a),311+6*np.cos(a),77],[2.6,2.6,2],metal,sides=6,steps=4)
        oval(group,[x,311,78],[4.8,4.8,3.7],metal,(.44,gold_ink),sides=8,steps=5)
    for dy in (0,6):
        pipe(group,[(-15,310+dy,73,2.2),(0,311+dy,76,2.2),(15,310+dy,73,2.2)],
             metal,(.65,gold_ink),sides=8)


def satchel():
    group = 'Pine | Chestnut satchel'
    # Sling dips under the capelet, follows the breast, and rests on the hip.
    path = spline([(-36,307,51),(-28,335,66),(-14,366,70),(1,395,65),
                   (21,423,65),(45,450,71),(60,470,79),(72,487,87)],39)
    u,v = np.meshgrid(np.linspace(-1,1,7),np.linspace(0,1,len(path)))
    strap = np.broadcast_to(path[:,None,:],(*v.shape,3)).copy()
    strap[...,0] += 7*u
    strap[...,1] -= 4*u
    strap[...,2] += 1.75*(1-u*u)
    grid(group,strap,hide,outline=(.89,dark))
    for j in (1,-2):
        line(group,strap[:,j],.67,'d39756',(0,0,1))

    def at(x,y,z):
        x,y,z = np.broadcast_arrays(x,y,z)
        xx = x*.982+y*.18
        return np.stack([96+.928*xx+.373*z,532+.982*y-.18*x,77-.373*xx+.928*z],-1)
    def leather_box(rows,front):
        y,w,d = spline(rows,(len(rows)-1)*3+1).T
        a = np.linspace(-PI,PI,35)
        def rounded(t):
            return np.sign(t)*np.abs(t)**.32
        p = at(w[:,None]*rounded(np.sin(a)),y[:,None],front+d[:,None]*rounded(np.cos(a)))
        def grain(n):
            col = mix(hide(n),'5a2c20',.13+.16*g(y[:,None]-5,12))
            return mix(col,'d49667',.13*g(y[:,None]+37,16)*smooth(-.6,.35,n@SUN))
        grid(group,p,grain,seam=True,outline=(1.01,dark))
        return p
    leather_box([(-51,12,5),(-49,39,15),(-42,49,19),(-30,51,20),(25,51,21),
                 (39,47,19),(45,40,16),(47,28,9),(48,.7,.8)],0)
    flap = leather_box([(-51,36,2),(-48,49,6),(-39,52,7),(-9,52,7),
                        (1,48,7),(6,40,5),(7,28,.6)],20)
    line(group,flap[-4],1.,'ebb97d')
    for s in (-1,1):
        path = [at(s*x,y,z) for x,y,z in [(43,-41,27),(47,-36,27),
                (47,-12,27),(45,-4,27),(39,0,27),(23,2,27),(0,2,27)]]
        line(group,path,.92,'d7914b',(0,0,1))
        line(group,[at(s*x,y,z) for x,y,z in [(46,-12,18),(46,28,18),
                   (42,37,17),(32,42,17),(0,42,17)]],1.36,'63352a',(0,0,1))
        oval(group,at(s*49,-30,5),[7,8,6],metal,(.59,dark))
        pipe(group,[(*at(s*51,y,2),6,4) for y in (-34,-21,-9,7)],hide,(.73,dark),sides=8)
        oval(group,at(s*53,-9,4),[3,2,3],metal,sides=7,steps=4)
    path = [(*at(0,y,z),10,2.6) for y,z in [(-19,29),(-5,30),(12,28),(32,25),(35,23)]]
    pipe(group,path,cocoa,(.62,dark))
    buckle(group,lambda x,y:at(x,6+y,33),12,11,2.14)
    for y in (19,26):
        oval(group,at(0,y,29),[1.7,1.7,1.5],dark,sides=6,steps=4)


def pine():
    embroidery()
    hood()
    ochre_dress()
    mantle()
    capelet()
    satchel()


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('outfit',choices=['Library','Pine','Alpine'])
    outfit = parser.parse_args().outfit
    globals()[outfit.lower()]()
    from wardrobe import save_outfit
    save_outfit(outfit)
