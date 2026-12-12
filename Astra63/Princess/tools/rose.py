"""Roseraie. Sculpted tea roses, silk and broderie anglaise for Princess."""
import numpy as np
from PIL import Image, ImageDraw
from mesh import PI, grid, texture, spline, g, mix, unit, smooth, mesh_group
from figure import oval, pipe, metal, SUN

SILK = 'Rose | Petal silk'
LACE = 'Rose | Chantilly'
SASH = 'Rose | Garnet satin'
FLOWERS = 'Rose | Tea roses'
IVORY = 'Rose | Pearl buttons'
INK = '70344f'
ROSE = 'Rose vine'
EYELET = 'Tatted border'
sin, cos = np.sin, np.cos


def satin(n, hue=0., low=0.):
    d = n@SUN
    c = mix('a84b70','fa8b9f',smooth(-.69,.24,d))
    c = mix(c,'ffbcbc',smooth(.22,.89,d))
    c = mix(c, 'ffdfcd', .45*g(d-.84,.125))
    c = mix(c, 'ffd1ce', hue)
    return mix(c, '8c365d', np.clip(low,0,.89))


def cream(n):
    return mix(mix('b08ba2', 'ffebdf',smooth(-.8,.27,n@SUN)), 'fffdf0', smooth(.23,.7,n@SUN))


def berry(n):
    d = n@SUN
    c = mix('5c2548','bd3059',smooth(-.79,.18,d))
    return mix(c, 'ff8790', .8*smooth(.38,.94,d)+.23*g(d-.72,.08))


def thread(group, line, r, paint, sides=5):
    pipe(group,[(*p,r) for p in line],paint,steps=1,sides=sides)


def draw_border():
    """One panel of embroidery. The appliqué and gold vine follow the lifted edge."""
    im = Image.new('RGB',(1024,512),'white')
    d = ImageDraw.Draw(im)

    def line(points, color, width):
        d.line([(round(x),round(y)) for x,y in points], '#'+color, width, joint='curve')

    def dot(x,y,r,color):
        d.ellipse([x-r,y-r,x+r,y+r],fill='#'+color)

    def garland(x):
        return 292-25*sin(PI*x/1024*4)+9*cos(PI*x/1024*8)

    xs = np.arange(1025)
    for a,col,width in [(0,'c87666',10),(-3,'ffe3a7',5)]:
        line(zip(xs,garland(xs)+a),col,width)
    for x in range(0,1025,32):
        dot(x,garland(x)-80,6 if x%64 else 9,'fbe9b9')
        dot(x-2,garland(x)-83,4,'fffbee')
    for x in np.arange(0,1024,64):
        t = np.linspace(0,2*PI,28)
        h = garland(x)
        a = .66 if (x//64)%2==0 else -.63
        lx,ly = 19*cos(t), 9*sin(t)*(1-.5*cos(t))
        d.polygon(list(zip(x+22+lx*cos(a)-ly*sin(a),h+22*np.sign(a)+lx*sin(a)+ly*cos(a))),
                  fill='#618995',outline='#3e687e',width=2)
        line([(x+5,h),(x+35,h+32*np.sign(a))],'a3d4b5',3)
    for x,r in [(128,40),(384,41),(512,67),(640,41),(896,40)]:
        y = garland(x)
        for phase in np.arange(6)*PI/3:
            dot(x+.68*r*sin(phase),y+.68*r*cos(phase),.42*r,'af3755')
        dot(x,y,.88*r,'d72b51')
        for i in range(10):
            t = np.linspace(0,1,30)
            a = i*2.36+1.95*t
            radius = r*(.19+.079*i-.12*t)
            pts=list(zip(x+radius*sin(a),y+radius*cos(a)))
            line(pts,'971041',int(r*.18))
            line([(a-2,b-5) for a,b in pts],'ff9998' if i<7 else 'ffe3ce',int(r*.112))
    for y,width,color in [(425,10,'c96666'), (419,6,'ffe6a5'), (465,30,'a32448'),(462,11,'bb1f4d'),
                          (440,4,'fff4cc'),(490,6,'e39662'),(501,3,'a2384d')]:
        line([(0,y),(1024,y)],color,width)
    for x in range(0,1025,32):
        dot(x,465,5,'ffd28f')
    texture(ROSE,np.asarray(im.resize((512,256),Image.Resampling.LANCZOS),float))

    im = Image.new('RGB',(512,256),'#fff8f2')
    d = ImageDraw.Draw(im)
    for y,w,c in ((14,14,'dfb2ac'),(12,5,'ffffff'),(36,5,'e7c4c3'),(40,4,'ffffff'),(242,14,'ebbdba'),(239,5,'ffffff')):
        line([(0,y),(512,y)],c,w)
    for x in range(0,513,16):
        dot(x,28,3,'d09294')
    for x in range(0,513,128):
        for h,r,dx in [(115,17,0),(173,12,64)]:
            dot(x+dx,h,r*.4,'c07e91')
            for a in np.arange(7)*2*PI/7:
                t=np.linspace(0,2*PI,28)
                lx,ly=r*.48*sin(t),r*(1.75+cos(t))
                pts=list(zip(x+dx+lx*cos(a)-ly*sin(a),h+lx*sin(a)+ly*cos(a)))
                d.polygon(pts,fill='#ab7189',outline='#ffe9d7',width=3)
                line(pts,'dfafa6',2)
    for x in range(0,513,16):
        dot(x,215+6*cos(x*PI/64),4,'af7b94')
    texture(EYELET,np.asarray(im.resize((384,192),Image.Resampling.LANCZOS),float))


def panels(name, points, color, parts, paint):
    """Share a single embroidered panel between the gores."""
    n = (points.shape[1]-1)//parts
    t,h = np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,len(points)))
    for i in range(parts):
        sl = slice(n*i,n*i+n+1)
        grid(name,points[:,sl],color[:,sl],np.stack([t,h],-1),paint)


def normals(p):
    n=unit(np.cross(np.gradient(p,axis=1),np.gradient(p,axis=0)))
    n[:,0]=n[:,-1]=unit(n[:,0]+n[:,-1])
    return n


def skirt():
    # All three gathered layers follow a common underlying line of tension.
    profile = [(448,58,44),(456,63,47),(481,81,64),(543,108,89),
               (597,135,108),(633,146,118),(657,160,135),
               (687,180,153),(728,196,168),(773,206,176)]
    times=[k[0] for k in profile]
    def drape(a,h,offset,flounce):
        _,w,d = np.moveaxis(spline(profile,0,times,h),-1,0)
        s,c = sin(a),cos(a)
        edge=smooth(457,735,h)
        wave=16*a+.42*sin(5*a+.007*h)+.28*sin(8*a-.01*h)
        fold=.81*cos(wave)+.21*cos(2*wave+.7)+.29*cos(7*a+.017*h)
        pull=g(a+1.06,.42)*g(h-631,63)
        gather=g(a+1.05,.19)*g(h-642,24)
        clear=smooth(560,594,h)*smooth(660,630,h)*g(a-1.36,.36)
        y=h+edge*(-13*s*s+7*s+3*cos(5*a))-13*pull+1.65*flounce*cos(36*a)
        radius=(.25+2.55*smooth(465,478,h)+5.2*edge-2.8*clear)*fold+offset+flounce*(4.7*cos(36*a)+1.2*sin(48*a))
        x=(w+radius)*s-5*edge-12*pull-8*gather-6*clear
        z=(d+radius)*c-3*edge+6*pull+5*gather
        return np.stack([x,y,z],-1),fold
    for tier in range(3):
        # The scallop is deepest on the first tier. The ivory underskirt
        # hangs below a second tightly pleated layer of raspberry silk.
        top,bottom,count,repeat = [(453,688,208,8),(612,729,336,12),(672,770,288,12)][tier]
        hline = np.r_[np.linspace(0,1,21,endpoint=False), np.linspace(1,2,11)] if tier==0 else np.linspace(0,2,15)
        a,t=np.meshgrid(np.linspace(-PI,PI,count+1),hline)
        lobe=np.sqrt(.02+.5+.5*cos(a*repeat))
        rise=[39,17,4][tier]*(1-lobe)
        height=bottom-rise-[0,0,1.6][tier]*cos(a*48)
        border=[77,33,42][tier]
        h=np.where(t<1,top+(height-border-top)*t,height+border*(t-2))
        flounce=(0,.88,1.)[tier]*smooth(.3,2,t)
        offset=[0,-10,-22][tier]+[0,5,16][tier]*smooth(.82,2,t)
        p,fold=drape(a,h,offset,flounce)
        n=normals(p)
        if tier==0:
            shade=.21*smooth(.56,-1,fold)+.41*g(h-455,22)+.18*g(h-470,55)*smooth(.13,1,sin(27*a))
            shade+=.25*g(a+.68,.28)*g(h-470,34)+.13*g(a+1.05,.23)*g(h-638,29)
            col=satin(n,.22*g(h-557,78),shade)
            grid(SILK,p[:22],col[:22],seam=True)
            panels(SILK,p[21:],col[21:],8,ROSE)
            thread(SILK,p[-1],1.6,berry)
            # Side gathers are fixed with tiny matching flower studs.
            for i in range(13,208,26):
                center=p[-1,i].copy()
                theta=a[-1,i]
                if 1.1<abs(theta)<1.3:
                    anchor=center.copy()
                    center[1]+=11
                    thread(IVORY,[anchor,center],1.25,metal)
                    oval(IVORY,anchor,(2.3,2.3,2.3),metal,sides=8,steps=5)
                    size=7
                else:
                    size=10
                rose(center+2*np.array([sin(theta),0,cos(theta)]),size,theta,True)
        elif tier==1:
            col=satin(n,.08,.48*smooth(2,1,t)+.19)
            col=mix(col,berry(n),.89*smooth(1.6,1.72,t))
            grid(SILK,p,col,seam=True)
            thread(SILK,p[-2],1.21,metal)
        else:
            col=mix(cream(n),'a56687',.52*smooth(1.79,.83,t))
            grid(LACE,p[:8],col[:8],seam=True)
            panels(LACE,p[7:],col[7:],12,EYELET)
            thread(LACE,p[-1],1.5,cream)
        # Only the free edges need individual facings. Below the last one a
        # continuous deep lining closes the view between skirt and body.
        inner=p[[0,4,9,13,14] if tier==2 else [-5,-3,-1]].copy()
        inner[:,:,[0,2]]*=.993
        grid(LACE,inner,('7d3656','632c51','b58295')[tier],seam=True,flip=True)
    # The gathered bottom lining joins just below the tops of the thigh meshes.
    a,t=np.meshgrid(np.linspace(-PI,PI,len(inner[0])),np.linspace(0,1,4))
    r=.04+114*t
    lining=np.stack([r*sin(a),663+5*t,(.84*r)*cos(a)],-1)
    lining[-1]=inner[0]
    grid(LACE,lining,'75425f',seam=True,flip=True)
    pipe(SILK,[(-157,609,65,.6,1.1),(-159,618,65,3,3),(-153,631,69,5,4),
               (-140,645,82,6,5),(-119,656,88,.1,.2)],satin,(.49,INK))


def bodice():
    # Neck exit is inside the rolled collar. The sleeve heads overlap the armscyes.
    pattern = [(269,23.8,24,-7),(274,26,26,-6),(279,41,30,-6),(285,65,35,-5),
               (292,78,39,-4),(301,83,41,-2),(314,80,43,-1),(331,70,45,0),
               (347,67,47,0),(365,72,53,0),(389,73,57,0),(410,69,52,0),
               (431,65,49,0),(448,62,46,0),(460,64,48,0)]
    def base(a,y,offset=0):
        h,w,d,mid=np.moveaxis(spline(pattern,0,[k[0] for k in pattern],y),-1,0)
        r=offset+(.46+.64*g(h-425,17))*cos(18*a+.01*h)
        return np.stack([(w+r)*sin(a),h,mid+(d+r)*cos(a)],-1)

    a,y=np.meshgrid(np.linspace(-PI,PI,65),spline(pattern,29)[:,0])
    p=base(a,y)
    def tint(n):
        shade=.34*g(y-321,12)+.21*g(a-.61,.3)*g(y-366,41)+.28*g(y-435,12)
        shade+=.19*g(y-409,17)+.25*g(abs(a)-1.28,.36)*g(y-366,54)
        return satin(n,.14,shade)
    grid(SILK,p,tint,seam=True,outline=(.84,INK))
    # Soft ivory stomacher edged by two finely piped princess seams.
    t,y=np.meshgrid(np.linspace(-1,1,17),np.linspace(299,435,22))
    a=t*(.18+.33*smooth(444,307,y))
    p=base(a,y,1.66+.52*cos(t*6*PI))
    n=normals(p)
    edge=abs(t)
    c=mix(cream(n),'cd8291',.3*g(y-328,19)+.34*smooth(.39,.93,edge)+.26*g(y-437,12))
    grid(LACE,p,c)
    for s in [-1,1]:
        line=p[:,0 if s<0 else -1]
        thread(LACE,line,1.5,cream)
        thread(LACE,base(s*(.213+.33*smooth(444,307,y[:,0])),y[:,0],1.4),.87,metal)
        thread(SILK,base(s*(.66+.07*smooth(419,342,y[:,0])),y[:,0],.24),.82,'cf627f')
    for h in [364.,383.,402.,421.]:
        center=base(0.,np.array(h),2.52)
        oval(IVORY,center,(4.7,4.7,2),metal,(.51,INK),sides=10,steps=5)
        oval(IVORY,center+[0,0,1.6],(3.42,3.42,2.4),cream,sides=10,steps=6)

    # Peter Pan collar. The centre split and lobes are cut into the actual mesh.
    a,v=np.meshgrid(np.linspace(-PI,PI,97),np.linspace(0,1,14))
    drop=31+31*cos(a)**2-26*g(sin(a),.19)
    hem=268+drop+1.18*cos(48*a)
    h=269+v*(hem-269)
    p=base(a,h,2.1+2.2*v+.63*v*cos(48*a))
    n=normals(p)
    col=mix(cream(n),'c27b91',.25*g(v-.12,.18)+.18*g(v-.9,.07))
    grid(LACE,p,col,seam=True)
    thread(LACE,p[-1],1.32,cream)
    thread(LACE,p[-2],.79,metal)
    for j in range(28,69,2):
        oval(IVORY,p[-3,j],(1.5,1.5,1.4),cream,(.21,INK),sides=6,steps=4)
    thread(LACE,p[0],1.25,cream)
    # Raspberry silk cummerbund with folded upper and lower edges.
    h,w,d=spline([(430,67,52),(432,68,53),(438,67,52),(446,66,51),(453,68,53),
                  (457,70,55),(461,72,56),(463,71,55)],13).T
    a,y=np.meshgrid(np.linspace(-PI,PI,57),h)
    shift=2.1*cos(2*a+.1)
    p=np.stack([sin(a)*w[:,None],y+shift,cos(a)*d[:,None]],-1)
    col=mix(berry(normals(p)),'78274d',.33*g(y-448-4*sin(a),2.3)+.34*g(a+.69,.3))
    grid(SASH,p,col,seam=True,outline=(.74,INK))
    for k in [2,10]:
        thread(SASH,p[k],.93,metal)


@mesh_group('Rose | Sleeves')
def puff(s):
    rows=[(68,282,-4,1,1),(73,284,-4,12,16),(80,292,-3,23,27),
          (84,306,-2,31,34),(86,322,-1,32,36),(86,337,-3,29,30),
          (85,346,-3,24,25),(84,350,-3,21,22)]
    x,h,z,w,d=spline(rows,21).T
    a,y=np.meshgrid(np.linspace(-PI,PI,57),h)
    fold=(1.45+1.76*g(y-342,10))*smooth(351,339,y)*cos(11*a+.72*sin(4*a)+.024*y)*smooth(282,304,y)
    p=np.stack([s*x[:,None]+(w[:,None]+fold)*sin(a),y+.72*cos(6*a)*smooth(324,353,y),
                z[:,None]+(d[:,None]+fold)*cos(a)],-1)
    shade=.42*g(y-350,8)+.34*g(y-292,12)+.21*smooth(.72,-1,fold)+.21*g(s*sin(a)+.86,.3)
    col=satin(normals(p),.32,shade)
    grid(SILK,p,col,seam=True,outline=(.89,INK))

    a,t=np.meshgrid(np.linspace(-PI,PI,65),np.linspace(0,1,11))
    r=21.3+6.7*t+2.7*t*cos(16*a)
    p=np.stack([s*(84+1.8*t)+r*sin(a),357+21*t+1.7*t*cos(16*a),-3.8+(r+1.1)*cos(a)],-1)
    panels(LACE,p,cream(normals(p)),4,EYELET)
    thread(LACE,p[-1],1.18,cream)
    grid(LACE,p[::2]-np.stack([sin(a[::2]),.18*t[::2],cos(a[::2])],-1),'b08099',seam=True,flip=True)
    y,r=spline([(346,24.1),(348,26.4),(351,25.4),(356,24),(361,23.7),(363,22)],9).T
    a,y=np.meshgrid(np.linspace(-PI,PI,41),y)
    p=np.stack([s*84.2+r[:,None]*sin(a),y-1.65*s*sin(a),-4+(r[:,None]+.91)*cos(a)],-1)
    grid(SASH,p,berry,seam=True,outline=(.63,INK))
    for k in [2,-2]:
        thread(SASH,p[k],.75,metal)
    rose([s*99,355,16],8,s*.65,True)


def rose(center, radius, angle=0., mini=False):
    # Each bloom opens in a spiral. Petals are curved cups with curled rims.
    right=np.array([cos(angle),0,-sin(angle)])
    front=np.array([sin(angle),0,cos(angle)])
    down=np.array([0,1,0])
    def place(x,y,z):
        return np.array(center)+radius*(x[...,None]*right+y[...,None]*down+z[...,None]*front)

    for phase in [.18,2.35,3.32,5.21]:
        u,t=np.meshgrid(np.linspace(-1,1,5),np.linspace(0,1,6))
        w=(.03+.25*sin(PI*t))*u
        l=.57+.96*t
        p=place(l*sin(phase)+w*cos(phase),l*cos(phase)-w*sin(phase),
                .085+.18*sin(PI*t)-.13*abs(u))
        c=mix('1c5364','72bba8',.57+.33*u+.18*t)
        grid(FLOWERS,p,mix(c,'b9dba9',.62*g(u,.18)))
    oval(FLOWERS,np.array(center)+radius*.13*front,[radius*.64,radius*.64,radius*.49],
         '8a2347',sides=9 if mini else 15,steps=6)

    u,v=np.meshgrid(np.linspace(-1,1,7 if mini else 11),np.linspace(0,1,5 if mini else 7))
    count=8 if mini else 14
    for i in range(count):
        rank=i/(count-1)
        a=i*2.399+angle+(.97+.56*rank)*u+.29*v
        r=(1.1-.88*rank)*(.49+.51*v)*(1-.37*u*u)
        z=.075+.6*rank+.6*v-.24*v**5-.16*u*u-.045*u+.032*cos(4*a)
        p=place(r*sin(a),r*cos(a),z)
        c=mix('820e39','ec3655',smooth(-.08,.85,v)-.15*rank)
        c=mix(c,'ffada5',.87*smooth(.64,1,v))
        c=mix(c,'6e173b',.53*smooth(.78,1,abs(u)))
        grid(FLOWERS,p,c)
        if i<4:
            # Show the satin reverse of unfurling petals when viewed edge-on.
            inner=place((r-.018)*sin(a),(r-.018)*cos(a),z-.022)
            grid(FLOWERS,inner,mix('751440','e45972',v),flip=True)
    oval(FLOWERS,np.array(center)+.95*radius*front,[radius*.073]*3,metal,sides=7,steps=5)


def bow(center, width, reverse=False):
    x0,y0,z0=center
    f=-1 if reverse else 1
    for s in [-1,1]:
        u,t=np.meshgrid(np.linspace(-1,1,7),np.linspace(0,2*PI,21))
        v=.5-.5*cos(t)
        x=x0+s*width*(.06+.91*v-.11*v*u+.07*sin(t))
        y=y0+width*((.095+.29*v)*u-.08*sin(t)-.067*v)
        z=z0+f*width*(.19*sin(t)+.064*cos(u*1.59*PI)*sin(t)+.09)
        p=np.stack([x,y,z],-1)
        col=mix('7f1f46','da4262',smooth(-.14,.85,sin(t)))
        col=mix(col,'ff9390',.76*g(v-.74,.19)*g(u+.42,.56))
        col=mix(col,'791239',.48*g(u,.24)*g(v-.27,.22))
        grid(SASH,p,col,flip=f*s>0,outline=(.57,INK))
        inner=p.copy()
        inner[:,:,2]-=.02*f*width*sin(t)
        inner[:,:,0]-=.03*s*width*(2*v-1)
        grid(SASH,inner,'822349',flip=f*s<0)
        for j in [0,-1]:
            thread(SASH,p[:,j],width*.013,metal)
        # Curled, forked ribbon ends.
        u,t=np.meshgrid(np.linspace(-1,1,7),np.linspace(0,1,17))
        if reverse:
            x=x0+s*(8+45*t+12*sin(t*PI)+u*(8+10*t))
            y=y0+142*t-11*(1-abs(u))*t**4
            z=z0-2-48*t-2.8*sin(3*t*PI)+u*(4+3*sin(PI*t))
        else:
            x=x0+s*(3+14*t+4*sin(t*PI)+u*(4.5+2*t))
            y=y0+36*t-5*(1-abs(u))*t**4
            z=z0+4+7*t+2.5*sin(2*t*PI)+u
        p=np.stack([x,y,z],-1)
        col=mix('7b2047','e24965',.67+.24*cos(2.5*PI*t)+.09*u)
        grid(SASH,p,col,flip=f*s<0,outline=(.49,INK))
        grid(SASH,p-[0,0,.4*f],'842348',flip=f*s>0)
        for j in [0,-1]:
            thread(SASH,p[:,j],width*.012,metal)
        thread(SASH,p[-1],width*.012,metal)


def bouquet():
    bow((0,315,48),28)
    rose([0,315,53],11)
    bow((0,445,-57),68,True)
    rose([0,445,-70],19,PI)
    rose([-49,446,40],18,-.56)
    rose([-32,458,51],10,-.32,True)
    rose([-55,465,36],10,-.74,True)


def create():
    draw_border()
    bodice()
    for s in [-1,1]:
        puff(s)
    skirt()
    bouquet()


if __name__ == '__main__':
    create()
    from wardrobe import save_outfit
    save_outfit('Rose')
