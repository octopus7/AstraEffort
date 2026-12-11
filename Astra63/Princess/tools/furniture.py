"""Rococo reading corner, hand-bound library and mantel in metres."""
from math import pi, sin, cos
import random

import numpy as np

import mesh
from mesh import rgb, unit, mix, spline
import decor as d
import furniture_paint

R=random.Random(288)
WALNUT='8c583a'
BRONZE='b78148'
GILT='d0a26b'
INK='503127'
IVORY='e1cead'
STONE='ccb595'

class Frame:
    def __init__(self,name,origin,yaw=0):
        self.name=name
        self.origin=np.asarray(origin)
        self.yaw=yaw
        c,s=cos(yaw),sin(yaw)
        self.mat=np.array([[c,s,0],[-s,c,0],[0,0,1.]])
    def group(self,name):
        return Frame(name,self.origin,self.yaw)
    def contact(self,x,y,r):
        radial=np.array([.00001,.48,.84,1])[:,None]*r
        a=np.linspace(0,2*pi,16)[None,:]
        points=np.stack([x+np.cos(a)*radial,y+.71*np.sin(a)*radial,np.zeros_like(radial*a)+.008],-1)
        colors=mix('49342b','75543e',np.array([.0,.18,.69,.96]))[:,None,:]
        self.surf(points,colors,flip=True)
    def __call__(self,p):
        return np.matmul(p,self.mat)+self.origin
    def b(self,x,y,z,w,t,h,col,rot=0):
        d.box(self.name,self([x,y,z]),[w,t,h],col,self.yaw+rot)
    def rod(self,p,q,r,col,s=8,t=None):
        d.rod(self.name,self(p),self(q),r,col,s,t)
    def o(self,x,y,z,r,col,v=None,h=None,s=10):
        d.ball(self.name,self([x,y,z]),[r,v or r,h or r],col,s,max(s//2,5))
    def surf(self,p,c,**kw):
        d.surface(self.name,self(p),c,**kw)
    def lathe(self,x,y,z,profile,col,s=20):
        a=np.linspace(0,2*pi,s+1)
        l=np.array([[profile[0][0],.00001],*profile,[profile[-1][0],.00001]])
        zz,rr=l.T
        n=unit(np.stack([np.gradient(zz)[:,None]*np.cos(a),np.gradient(zz)[:,None]*np.sin(a),
                         -np.gradient(rr)[:,None]*np.ones_like(a)],axis=-1))
        points=np.stack([x+rr[:,None]*np.cos(a),y+rr[:,None]*np.sin(a),
                         z+zz[:,None]*np.ones_like(a)],axis=-1)
        lit=n@unit(np.array([-.6,.1,.75]))
        spec=np.maximum(0,n@unit(np.array([-.92,-.36,.4])))**14
        b=np.clip(.85+.24*lit+.27*spec,.54,1.33)
        self.surf(points,rgb(col)*b[...,None])
    def art(self,x,y,z,w,h,paint,c='ffffff'):
        self.surf([[[x-w/2,y,z-h/2],[x+w/2,y,z-h/2]],[[x-w/2,y,z+h/2],[x+w/2,y,z+h/2]]],
                  c,paint=paint,uv=[[[0,1],[1,1]],[[0,0],[1,0]]])
    def pipe(self,knots,r,col,axis=(0,1,0),s=8,count=None):
        # Profiled carved rails. Cross-section follows the local tangent.
        n=count or len(knots)*4
        path=spline(knots,n)
        direction=unit(np.gradient(path,axis=0))
        u=unit(np.cross(direction,axis))
        v=np.cross(direction,u)
        if np.ndim(r):
            r=np.interp(np.linspace(0,len(r)-1,n),np.arange(len(r)),r)[:,None,None]
        phi=np.linspace(0,2*pi,s+1)[None,:,None]
        radial=np.cos(phi)*u[:,None]+np.sin(phi)*v[:,None]
        light=(radial@unit(np.array([-.68,-.16,.75])))
        glow=np.maximum(0,radial@unit(np.array([-.66,-.62,.48])))**7
        self.surf(path[:,None]+radial*r, rgb(col)*(.84+.26*light+.17*glow)[...,None])
    def medallion(self,x,y,z,r,c):
        for i in range(8):
            a=i*pi*.25
            self.o(x+r*.69*cos(a),y,z+r*.69*sin(a),r*.31,c,h=r*.35,s=7)
        self.o(x,y-.006,z,r*.42,rgb(c)*1.12)
    def border(self,x,y,z,w,h,b,col):
        for k in [-1,1]:
            self.b(x+k*(w-b)*.5,y,z,b,b,h,col)
            self.b(x,y,z+k*(h-b)*.5,w-2*b,b,b,col)
    def trim(self,x,y,z,w,depth,bands):
        for thickness,overhang,col in bands:
            self.b(x,y-overhang*.5,z+thickness*.5,w+overhang*2,depth+overhang,thickness,col)
            z+=thickness

def leaf(f,p,q,width,color,twist=0,ivy=False):
    v=unit(np.subtract(q,p))
    u=unit(np.cross(v,[0,-1,.12]))
    u=cos(twist)*u+sin(twist)*np.cross(v,u)
    normal=np.cross(u,v)
    t=np.array([0,.18,.33,.42,.6,.73,1])[:,None,None]
    scale=[.013,1,.62,.75,.56,.32,.007] if ivy else [.02,.68,.92,1,.89,.55,.005]
    w=np.array(scale)[:,None,None]
    s=np.array([-1,-.05,0,.05,1])[None,:,None]
    a=p+t*(np.subtract(q,p))+u*width*w*s+width*normal*(.5*np.sin(pi*t)-.26*w*np.abs(s))
    c=rgb(color)*(.78+.22*t+np.array([.11,0,.53,.19,.29])[None,:,None])
    f.surf(a,c)
    f.surf(a-normal*.0009,c*.88,flip=True)

def ivy(f,cx,cy,z):
    f=f.group('Library | climbing ivy')
    f.lathe(cx,cy,z,[(0,.076),(.012,.083),(.018,.071),(.105,.108),(.12,.115),(.13,.112)],'c0b8a3')
    for i in range(61):
        a=R.random()*2*pi
        q=(cx+cos(a)*R.uniform(.075,.215),cy+sin(a)*.17,z+R.uniform(.078,.226))
        leaf(f,(cx,cy,z+.134),q,R.uniform(.035,.06),
             R.choice(['65773d','41492b','8b944d','485932','586a39']),R.uniform(-.8,.8),True)
    for j in range(26):
        a=2.39996*j
        p=(cx+.104*cos(a),cy-.048-.036*sin(a),z+.154+.025*sin(3*a))
        q=(p[0]+.046*cos(a),p[1]-.045,p[2]+.069*sin(a)-.009)
        leaf(f,p,q,.043,['53682f','495d33','5e7138','728349'][j%4],.16*sin(5*a),True)
    for j in range(4):
        p=(cx+.03*j,cy,z+.158)
        length=R.uniform(.36,.93)
        for k in range(19):
            u=k/18
            q=(cx+.05+(j-1.5)*(.09+.06*u)+.033*sin(u*9+j*3),cy-(cy+.097+.018*j)*min(1,u*8),z+.15-u*length)
            f.rod(p,q,.004,R.choice(['394228','434b2e']),6)
            sign=1 if k%2==0 else -1
            if k%2==0 or R.random()<.55:
                tip=(q[0]+sign*R.uniform(.04,.083),q[1]-.022,q[2]-R.uniform(.033,.078))
                leaf(f,q,tip,R.uniform(.034,.049),R.choice(['65783b','434d2e','747b43','444f2b','586a39']),R.uniform(-.7,.7),True)
            p=q

def book(f,x,y,z,w,h,c,horiz=False,lean=0):
    depth=R.uniform(.17,.213)
    accent=mix(c,'cba16b',.55)
    if horiz:
        f.b(x,y+depth*.5,z+w*.5,h,depth,w*.86,'b59570')
        for dz in [-1,1]:
            f.b(x,y+depth*.5,z+w*(.5+dz*.47),h+.01,depth+.013,.006,c)
        f.rod((x-h*.5-.005,y,z+w*.5),(x+h*.5+.005,y,z+w*.5),w*.53,c,9)
        for t in [-.4,-.34,.34,.4]:
            f.rod((x+t*h-.002,y,z+w*.5),(x+t*h+.002,y,z+w*.5),w*.54,accent,9)
        return
    # Distinct convex leather spines and gilt bands.
    xs=np.array([-.5,-.39,0,.37,.5])*w
    ys=np.array([.006,-.001,-.004,-.001,.006])+y
    heights=np.array([0,.03,.095,.31,.65,.87,.96,1])[:,None]*h
    points=np.stack([x+xs+lean*heights,ys+0*heights,z+0*xs+heights],-1)
    intensity=np.array([.56,.96,1.10,.93,.59])[None,:]*np.array([.62,.85,1,1,1,.99,.91,.68])[:,None]
    f.surf(points,rgb(c)*intensity[...,None])
    topx=x+lean*h
    for t in [-.5,.5]:
        f.surf([[[x+t*w,y+.006,z],[x+t*w,y+depth,z]],[[topx+t*w,y+.006,z+h],[topx+t*w,y+depth,z+h]]],
               rgb(c)*.69,flip=t<0)
    f.b(topx,y+depth*.5,z+h-.002,w*.92,depth,.004,mix(c,'b09a73',.74))
    for t in [.12,.16,.80,.84]:
        f.b(x+lean*h*t,y-.004,z+h*t,w*.75,.002,R.uniform(.002,.005),accent)
    if R.random()<.6:
        for t in [.595,.626,.655]:
            f.b(x+lean*h*t,y-.004,z+h*t,w*R.uniform(.32,.61),.002,.003,accent)

def folios(f,x0,x1,z,light=1.):
    x=x0
    while x1-x>.039:
        c=R.choice(['704135','663b33','384150','424439','484333','5f4936','3f4142','765137','836144','5d3b30'])
        w=min(x1-x,R.uniform(.041,.066))
        h=R.uniform(.232,.318)
        lean= -.26 if R.random()<.14 and x1-x>w+.1 else 0
        x-=lean*h
        book(f,x+w*.5,R.uniform(.012,.044),z,w,h,rgb(c)*light,lean=lean)
        x+=w+.003

def pile(f,x,y,z,n):
    for i in range(n):
        w=R.uniform(.045,.062)
        book(f,x+R.uniform(-.01,.01),y+R.uniform(-.01,.01),z,w,R.uniform(.21,.28),
             R.choice(['724439','61503c','413f32','3e4c3c','393d41']),True)
        z+=w+.004
    return z

def bust(f,x,y,z):
    f=f.group('Library | plaster bust')
    col='b6a795'
    f.lathe(x,y,z,[(0,.058),(.012,.06),(.017,.044),(.031,.036),(.039,.05),(.046,.032),
                  (.065,.083),(.092,.098),(.115,.087),(.141,.031),(.192,.034)],col)
    f.o(x,y-.002,z+.198,.058,col,v=.056,h=.071,s=14)
    f.o(x+.009,y-.034,z+.166,.038,col,v=.036,h=.032)
    f.o(x+.018,y-.054,z+.201,.013,col,h=.023)
    f.o(x+.023,y-.068,z+.193,.011,col,h=.009)
    for k in [-1,1]:
        xx=x+.017+.021*k
        yy=y-.057+.006*k
        f.pipe([(xx-.013,yy+.001,z+.212),(xx-.003,yy-.001,z+.216),
                (xx+.009,yy+.002,z+.215)],.0038,'cfbfad',s=6)
        f.pipe([(xx-.009,yy,z+.205),(xx,yy-.001,z+.203),(xx+.008,yy+.002,z+.206)],.0021,'7a6759',s=6)
    f.o(x+.017,y-.068,z+.175,.009,'997b6b',v=.003,h=.0028,s=7)
    for i in range(14):
        a=i*2*pi/14
        f.o(x+cos(a)*.049,y+.012+sin(a)*.051,z+.237+.006*sin(3*a),.023,'a29282',h=.031)
    f.o(x,y+.012,z+.252,.055,col,h=.033)
    f.o(x-.013,y+.06,z+.185,.031,col,h=.047)
    for i in range(3):
        f.pipe([(x-.076,y-.041,z+.119-i*.006),(x-.02,y-.084,z+.077-i*.006),
                (x+.036,y-.075,z+.091-i*.006),(x+.07,y-.04,z+.129-i*.006)],.0055,'d1c1ac',s=5)

def library():
    f=Frame("Library | walnut bookcase",(-1.646,3.28,0),.733)
    f.b(-.96,.285,1.21,1.915,.068,2.385,'53352c')
    for i in range(24):
        f.b(-1.91+.08*i,.246,1.62,.004,.005,1.45,'42271e')
    for center in [-1.431,-.477]:
        for z in [.906,1.279,1.652,2.025]:
            f.b(center,.13,z-.017,.948,.31,.034,'774b34')
            f.b(center,-.027,z-.031,.951,.006,.007,'41261f')
            f.b(center,-.027,z-.006,.951,.006,.004,'9d694a')
            f.b(center,.237,z+.328,.933,.017,.062,'422921')
    f.trim(-.954,.108,.771,1.93,.324,[(.032,.012,'513022'),(.031,.023,'784c34'),(.027,.032,'966340'),
                                           (.011,.042,'543729'),(.023,.053,'9b6b49'),(.011,.049,'c28e63')])
    f.b(-.954,.121,.44,1.925,.308,.705,'583524')
    f.trim(-.954,.106,.025,1.915,.325,[(.075,.029,'764a32'),(.014,.024,'542f22'),(.018,.018,'8e5d3b')])
    for i in range(4):
        x=-.954/2*(i+.5)
        f.b(x,-.046,.443,.465,.039,.649,'845336')
        f.border(x,-.070,.443,.355,.535,.018,'553023')
        f.border(x,-.079,.443,.347,.529,.011,'986343')
        f.b(x,-.074,.443,.308,.017,.488,'79472f')
        f.border(x,-.084,.443,.276,.45,.005,'ad7552')
        dx=.177*(-1)**(i+1)
        f.o(x+dx,-.096,.437,.015,'af8149',h=.04)
    for x in [-1.908,-.954,0]:
        f.b(x,.11,1.633,.095,.34,1.49,'70462e')
        for s in [-1,1]:
            f.b(x+s*.035,-.064,1.633,.011,.018,1.49,'946240')
            f.b(x+s*.044,-.064,1.633,.005,.018,1.49,'4f3024')
        for a in range(5):
            for s in [-1,1]:
                f.o(x+s*(.008+a*.003),-.073,2.167+a*.03,.011+a*.002,'93603d',h=.032,s=7)
                f.o(x+s*.017,-.073,.951+a*.021,.012,'845133',h=.022,s=7)
        f.b(x,-.066,.441,.068,.047,.667,'794d34')
        for z in [.19,.709,2.321,.953]:
            f.medallion(x,-.092,z,.029,'aa7350')
    f.trim(-.954,.12,2.334,1.988,.34,[(.015,.016,'482a20'),(.023,.026,'865638'),(.117,.015,'75452f'),
                                           (.017,.033,'4c2b20'),(.023,.041,'976546'),(.016,.055,'a66f4b')])
    for x in [-.477,-1.431]:
        f.art(x,-.069,2.432,.819,.107,'Regency carving')
    for x in [-1.908,-.954,0]:
        f.b(x,-.079,2.435,.116,.037,.113,'633824')
        f.border(x,-.106,2.435,.105,.097,.016,'936447')
        f.b(x,-.104,2.435,.061,.014,.066,'845338')
    f=f.group('Library | leather bindings')
    folios(f,-.895,-.409,.907)
    z=pile(f,-.245,.044,.91,3)
    f.lathe(-.25,.106,z,[(0,.024),(.014,.036),(.044,.034),(.052,.021),(.061,.027)],'9b9180')
    folios(f,-.895,-.732,1.28)
    pile(f,-.586,.052,1.28,2)
    f.lathe(-.59,.074,1.39,[(0,.04),(.012,.048),(.034,.032),(.055,.026),(.079,.013),(.087,.021)],BRONZE)
    book(f,-.426,.034,1.28,.049,.242,'77503d',lean=.245)
    folios(f,-.328,-.05,1.28)
    for z in [1.653,2.026]:
        folios(f,-.90,-.576,z)
        book(f,-.49,.024,z,.047,.236,'775138',lean=-.26)
        pile(f,-.339,.047,z,R.choice([2,3]))
        folios(f,-.19,-.059,z)
    for z in [.907,1.653,2.026]:
        folios(f,-1.845,-1.018,z,.86)
    folios(f,-1.851,-1.333,1.28,.84)
    bust(f,-1.218,.055,1.28)
    folios(f,-1.107,-1.008,1.28,.81)
    folios(f,-1.138,-.858,2.547)
    pile(f,-.706,.06,2.547,2)
    ivy(f,-.272,.082,2.547)
    ivy(f,-1.33,.066,2.547)


def chair():
    f=Frame("Armchair | carved bergere",(-1.461,1.233,0),.809)
    # The textile is projected panel by panel so a repeat keeps the same size at every seam.
    def cushion(center,size,r,puff=0,lean=0,twist=0,brightness=1.,pipe=False,edge='58544d',pitch=.269):
        h=np.array(size)*.5
        ctr=np.array(center)
        rotation=np.array([[cos(twist),0,-sin(twist)], [0,1,0], [sin(twist),0,cos(twist)]])
        def transform(x):
            a=x@rotation
            a[...,1]+=lean*a[...,2]
            return a+ctr
        def rounded(v):
            core=np.clip(v,r-h,h-r)
            n=unit(v-core)
            p=core+n*r
            relief=np.prod(1-(core/np.maximum(h-r,.0001))**2,axis=-1)
            p+=n*relief[...,None]*puff
            return p
        for i in range(3):
            j,k=(i+1)%3,(i+2)%3
            for sign in [-1,1]:
                def samples(axis):
                    a=h[axis]
                    return np.r_[np.linspace(-a,-a+r,4),np.linspace(-a+r,a-r,11)[1:-1],np.linspace(a-r,a,4)]
                u,v=np.meshgrid(samples(j),samples(k))
                coord=np.zeros((*u.shape,3))
                coord[...,i]=h[i]*sign
                coord[...,j]=u
                coord[...,k]=v
                p=rounded(coord)
                world=transform(p)
                normal=unit(np.cross(np.gradient(world,axis=1),np.gradient(world,axis=0)))*sign
                lighting=.86+.31*(normal@unit(np.array([.76,-.23,.66])))+.08*p[...,0]/h[0]
                if i==1:
                    lighting+=.14*(1-(u/h[j])**2)*(1-(v/h[k])**2)
                rim=np.minimum(1-np.abs(u/h[j]),1-np.abs(v/h[k]))
                shade=brightness*(lighting-.12*np.exp(-rim/.15))
                if ctr[2]<.6:
                    shade*=np.clip(1.23-.83*world[...,1],.57,1)
                else:
                    shade*=np.clip(.50+.62*world[...,2],.56,1)
                col=np.minimum(255,shade[...,None]*np.array([246,244,244]))
                uu=p[...,1 if i==0 else 0]
                vv=p[...,1 if i==2 else 2]
                uv=np.stack([.5+uu/(6*pitch),.5-vv/(6*pitch)],-1)
                f.surf(world,col,uv=uv,paint='Lyon silk',flip=sign<0)
        if pipe:
            # Upholstery welting near a rounded seam.
            face=2 if pipe=='seat' else 1
            a=0
            b=1 if face==2 else 2
            for side in ([-1,1] if face==2 else [-1]):
                directions=np.linspace(0,pi*2,85)
                path=np.zeros((len(directions),3))
                path[:,a]=np.sign(np.cos(directions))*np.abs(np.cos(directions))**.28*h[a]
                path[:,b]=np.sign(np.sin(directions))*np.abs(np.sin(directions))**.28*h[b]
                path[:,face]=side*h[face]
                draws=transform(rounded(path))
                f.pipe(draws,.004,edge,axis=[0,0,1] if face==2 else [0,1,0],count=len(draws),s=6)
    for s in [-1,1]:
        x=.299*s
        leg=[(x+.009*s,-.032,.235),(x+.022*s,-.023,.184),(x-.004*s,.003,.083),
             (x,.004,.035),(x+.008*s,-.012,.013)]
        f.pipe(leg,[.04,.031,.016,.018,.015],WALNUT,s=11)
        f.pipe(np.array(leg)-[0,.023,0],[.009,.006,.004,.003,.002],'b88153',s=6)
        f.o(x+.007*s,-.011,.018,.018,BRONZE,h=.015)
        f.contact(x+.007*s,-.011,.027)
        f.contact(x+s*.019,.568,.025)
        f.pipe([(x,.513,.27),(x,.534,.145),(x+s*.019,.568,.012)],[.035,.027,.017],'634230',s=9)
        f.pipe([(x,-.014,.249),(x,.182,.237),(x,.426,.245),(x,.548,.27)],.035,'744a32',axis=[1,0,0])
        f.b(x,.278,.254,.052,.514,.047,'66442f')
    rail=np.array([[-.307,-.016,.237],[-.244,-.016,.272],[-.132,-.016,.254],[0,-.016,.244],
                   [.132,-.016,.254],[.244,-.016,.272],[.307,-.016,.237]])
    f.pipe(rail,.037,'925d3b',s=14)
    for dz,col in [(-.018,'643923'),(-.013,'c28a58'),(.014,'b78052')]:
        f.pipe(rail+[0,-.034,dz],.004,col)
    for s in [-1,1]:
        f.pipe([(0,-.057,.246),(s*.043,-.057,.235),(s*.073,-.057,.253),(s*.106,-.057,.265),
                (s*.137,-.057,.256)],[.004,.005,.005,.004,.001],'c48d5d',s=6)
        f.pipe([(s*.037,-.057,.238),(s*.047,-.056,.248),(s*.043,-.057,.257),
                (s*.034,-.057,.253)],.0036,'cb9766',s=5)
        f.pipe([(s*.073,-.057,.25),(s*.086,-.057,.247),(s*.099,-.056,.25)],[.002,.005,.001],BRONZE,s=6)
    f.medallion(0,-.056,.245,.023,'b88554')
    # Base, seat and high back.
    cushion([0,.26,.314],[.588,.55,.101],.027,.005,brightness=.89)
    cushion([0,.252,.432],[.596,.57,.146],.038,.017,brightness=1.06,pipe='seat')
    f.pipe([[-.283,-.013,.362],[0,-.022,.363],[.283,-.013,.362]],.0047,'51433b',s=6)
    cushion([0,.591,.752],[.613,.145,.598],.063,.028,lean=.17,brightness=1.03,pipe=True,edge='aa906e')
    for s in [-1,1]:
        x=.311*s
        cushion([x,.263,.465],[.071,.502,.354],.029,.009,brightness=.83)
        front=np.array([[x,-.009,.221],[x+s*.004,-.039,.303],[x+s*.016,.003,.399],
                        [x+.005*s,.017,.561],[x+.004*s,-.003,.633],[x+.004*s,-.03,.638]])
        f.pipe(front,[.033,.031,.022,.021,.027,.024],'986743',s=12)
        f.pipe(front+[s*.008,-.021,0],.006,'c09261')
        f.pipe(front-[s*.008,.021,0],.003,'603721')
        arm=np.array([[x,-.029,.635],[x,.037,.641],[x,.189,.638],[x,.382,.652],[x,.487,.718],
                      [x,.529,.899],[x*.946,.579,1.002],[x*.736,.608,1.048],[x*.389,.623,1.056],[0,.634,1.069]])
        f.pipe(arm,.025,'96603c',axis=(1,.22*s,0),s=12)
        f.pipe(arm-[.011*s,.019,0],.004,'d2a071',axis=(1,.22*s,0),s=7)
        f.pipe(arm+[.013*s,-.021,0],.004,'754327',axis=(1,.22*s,0),s=7)
        f.o(x,-.031,.634,.029,'ac7c50',h=.025)
        f.rod((x-.031,-.019,.635),(x+.031,-.019,.635),.023,'a06c44',14)
        for k in [-1,1]:
            f.o(x+k*.031,-.019,.635,.012,BRONZE)
        cushion([x,.215,.66],[.108,.314,.063],.027,.006,brightness=1.)
        for i in range(23):
            f.o(x-s*.034,.037+.018*i,.609+.027*(i/23)**4,.0047,'b38a56',s=6)
        for i in range(16):
            f.o(x-s*.03,.008,.347+.017*i,.0044,'ba915e',s=6)
        for i in range(22):
            f.o(s*(.01+.0125*i),-.015,.286,.0054,'be9459',s=6)
        f.medallion(x,-.06,.263,.018,'bd8655')
    for s in [-1,1]:
        f.pipe([(0,.602,1.066),(.059*s,.604,1.075),(.109*s,.604,1.061),
                (.132*s,.603,1.068)],[.01,.008,.006,.002],'bf8a58',s=7)
    for k in range(-4,5):
        x=k*.014
        f.rod((0,.595,1.06),(x,.604,1.082+.027*cos(k*.376)),.005,'bb8757',8,.01)
    f.medallion(0,.579,1.069,.019,'b88d59')
    f=f.group('Armchair | damask pillow')
    cushion([-.052,.393,.65],[.399,.159,.374],.067,.053,lean=.56,
            twist=.157,brightness=1.01,pipe=True,edge='48505a',pitch=.236)


def timepiece(f,x,y,z):
    f=f.group('Mantel | bracket clock')
    brass='b88a51'
    dark='654634'
    f.b(x,y,z+.036,.256,.095,.035,dark)
    f.b(x,y-.008,z+.047,.273,.105,.018,brass)
    f.b(x,y,z+.089,.18,.083,.074,dark)
    for k in [-1,1]:
        f.o(x+.104*k,y,z+.014,.021,brass,h=.024)
        for depth,t,col in [(0,.025,dark),(-.043,.012,brass),(-.056,.004,'deb271')]:
            f.pipe([(x+.113*k,y+depth,z+.042),(x+.086*k,y+depth,z+.092),
                    (x+.08*k,y+depth,z+.142),(x+.095*k,y+depth,z+.209),
                    (x+.077*k,y+depth,z+.251),(x+.035*k,y+depth,z+.279)],t,col)
        f.o(x+.08*k,y-.042,z+.248,.012,brass)
        f.pipe([(x,y-.056,z+.062),(x+.015*k,y-.056,z+.08),
                (x+.043*k,y-.056,z+.092)],.005,GILT,s=6)
    f.medallion(x,y-.034,z+.277,.036,brass)
    f.o(x,y-.04,z+.311,.013,GILT,h=.022)
    for i,(r,col) in enumerate([(.10,dark),(.089,brass),(.078,'654326'),(.072,'d9b574'),(.066,'f4e6c4')]):
        f.rod((x,y+.045-i*.018,z+.187),(x,y-.043-i*.008,z+.187),r,col,32)
    for i in range(12):
        a=pi*i/6
        f.rod((x+.054*cos(a),y-.077,z+.187+.054*sin(a)),
              (x+.045*cos(a),y-.077,z+.187+.045*sin(a)),.0025,dark,6)
    for a,r in [(2.49,.034),(.713,.053)]:
        f.rod((x,y-.082,z+.187),(x+r*cos(a),y-.082,z+.187+r*sin(a)),.0035,dark,7,.0019)
    f.o(x,y-.082,z+.187,.007,'784839')
    f.medallion(x,y-.051,z+.04,.019,'c69b61')

def candelabrum(f,x,y,z):
    f=f.group('Mantel | candlesticks')
    brass='b3854e'
    f.lathe(x,y,z,[(0,.069),(.009,.07),(.012,.055),(.024,.049),(.033,.043),(.035,.025),(.061,.013),
                  (.092,.012),(.13,.022),(.166,.011),(.178,.019),(.189,.011),(.256,.008)],brass,20)
    for s in [-1,0,1]:
        dx=s*.094
        if s:
            f.pipe([(x,y,z+.205),(x+.033*s,y,z+.225),(x+.078*s,y,z+.193),(x+dx,y,z+.209),
                    (x+dx,y,z+.232)],.0068,brass)
            f.pipe([(x,y,z+.215),(x+.02*s,y,z+.237),(x+.044*s,y,z+.229),(x+.04*s,y,z+.212)],.0048,brass)
        zz=z+(.269 if not s else .228)
        f.lathe(x+dx,y,zz,[(0,.01),(.008,.03),(.011,.029),(.015,.012),(.036,.015),(.041,.021),
                           (.046,.021),(.047,.013)],brass)
        f.lathe(x+dx,y,zz+.043,[(0,.011),(.139,.011),(.145,.009),(.15,.005)],'fff3d8',12)
        f.rod((x+dx,y,zz+.193),(x+dx+.002,y,zz+.206),.0016,'523627',6)

def mantel():
    f=Frame('Hearth | carved limestone',(2.055,3.051,0),-.733)
    w=1.405
    x=w/2
    for h,dep,col in [(.016,.758,'80634b'),(.021,.742,'c5b396'),(.027,.697,'d7c6ad')]:
        f.b(x,.346-dep/2,h*.5,w+.28,dep,h,col)
    # Hearth opening and fire basket.
    f.b(x,.218,.578,w,.029,1.109,'302524')
    f.art(x,.201,.591,1.061,1.03,'Hearth bricks')
    f.b(x,.137,.095,1.24,.162,.125,'3c2c24')
    # The grate holds cold, seasoned logs.
    for i in range(5):
        xx=x-.32+i*.157
        f.rod((xx,.143,.179),(xx+.088,.008,.205),.051,'44332b',11,.043)
        f.rod((xx+.088,.008,.205),(xx+.091,.004,.206),.034,'674837',12)
    f.rod((x-.338,.081,.211),(x+.301,.119,.255),.048,'392820',12)
    f.rod((x-.261,.127,.284),(x+.333,.045,.238),.042,'554033',12)
    f.rod((x-.294,.068,.267),(x+.249,.014,.304),.036,'3f2d26',11)
    for i in range(6):
        xx=.246+.181*i
        f.rod((xx,-.087,.032),(xx,-.087,.573),.007,'966937')
        f.o(xx,-.087,.574,.012,'c59956',h=.019)
        f.rod((xx,-.087,.064),(xx,-.134,.031),.008,'92693c')
        if i<5:
            f.pipe([(xx,-.087,.538),(xx+.038,-.087,.593),(xx+.09,-.087,.609),
                    (xx+.142,-.087,.593),(xx+.181,-.087,.538)],.006,'a3794a',s=7)
    f.rod((.246,-.087,.043),(1.15,-.087,.043),.009,'a87842')
    f.b(x,.129,1.157,w,.427,.149,'c9b493')
    f.b(x,.165,1.094,1.167,.354,.048,'b8a082')
    f.b(x,-.014,1.091,1.144,.035,.017,'ecdbb9')
    for xx in [.094,w-.094]:
        f.b(xx,.153,.664,.197,.351,1.259,'d0bb98')
        f.b(xx,-.029,.647,.167,.024,1.043,'c7ab86')
        f.b(xx,-.041,.658,.133,.006,.96,'d7bd9e')
        f.border(xx,-.044,.651,.123,.957,.006,'ae9275')
        f.trim(xx,.115,.022,.201,.435,[(.133,.01,'ceb99d'),(.017,.019,'a38a70'),
                      (.035,.012,'dfc7aa'),(.01,.006,'bba282')])
        for sign in [-1,1]:
            curve=[(xx+sign*.079,-.091,.175),(xx+sign*.064,-.068,.506),(xx+sign*.067,-.095,.821),
                   (xx+sign*.076,-.117,1.025),(xx+sign*.078,-.107,1.169)]
            f.pipe(curve,.013,'ebd5b1')
            f.pipe(np.asarray(curve)+[sign*.01,.004,0],.005,'957960',s=6)
        f.pipe([(xx,-.04,.177),(xx,-.023,.56),(xx,-.036,.874),(xx,-.064,1.061),(xx,-.052,1.175)],
               [.065,.061,.071,.082,.075],'e3ccac',s=16)
        for i in range(6):
            for sign in [-1,1]:
                z=.815+.052*i
                f.pipe([(xx+.006*sign,-.144,z),(xx+(.012+.004*i)*sign,-.148,z+.045),
                        (xx+(.018+.007*i)*sign,-.126,z+.067)],[.004,.015,.006],IVORY,s=7)
        f.trim(xx,.107,1.156,.205,.446,[(.01,0,'8d715b'),(.019,.012,'ead5b5'),
                   (.014,.005,'c5aa87'),(.183,.003,'dfc9a7')])
        f.border(xx,-.122,1.288,.141,.159,.008,'b69978')
        f.medallion(xx,-.133,1.288,.058,'c7ac88')
        f.o(xx,-.15,1.288,.02,'e9d3af')
    for xx in [.371,1.034]:
        f.b(xx,-.061,1.285,.341,.09,.19,'dec9a9')
        f.art(xx,-.107,1.285,.319,.118,'Limestone carving')
        f.border(xx,-.108,1.285,.33,.131,.008,'b29778')
    f.b(x,-.084,1.282,.423,.161,.205,'e8d5b4')
    f.art(x,-.167,1.282,.402,.178,'Limestone carving')
    f.trim(x,.101,1.372,w,.465,[(.012,.017,'917962'),(.022,.014,'c3ae8e'),(.011,.018,'9e8367'),
           (.025,.025,'d6bf9e'),(.019,.043,'ceb594'),(.013,.052,'a68d72'),(.023,.067,'e6d3b4'),
           (.011,.061,'f1e2c3')])
    for i in range(43):
        f.b(i*.0335,-.154,1.395,.021,.021,.028,'e8d3b0')
    candelabrum(f,.176,.027,1.506)
    timepiece(f,.733,.048,1.506)
    # Gilded oil painting above the mantel.
    f=f.group('Painting | Afternoon in the Garden')
    xx=x+.117
    zz=2.617
    f.b(xx,.309,zz,.955,.045,1.209,'59462d')
    for i,(width,depth,col) in enumerate([(.975,.033,'664224'),(.963,.024,'bb8b4f'),(.935,.02,'7c562f'),
                         (.907,.035,'a97840'),(.883,.006,'ddb779'),(.857,.017,'76562e'),(.841,.009,'dcb370')]):
        f.border(xx,.265+i*.002,zz,width,width+.26,depth,col)
    f.art(xx,.277,zz,.834,1.094,'Afternoon in the garden')
    for sx in [-1,1]:
        for sz in [-1,1]:
            ax=xx+sx*.462
            az=zz+sz*.593
            f.medallion(ax,.238,az,.047,BRONZE)
            for dx,dz in [(-sx,0),(0,-sz)]:
                f.pipe([(ax,.24,az),(ax+dx*.059+sx*.014,.234,az+dz*.059+sz*.014),
                         (ax+dx*.126,.241,az+dz*.126)], [.012,.016,.003],GILT,s=8)
        for cx,cz,dx,dz in [(xx,zz+sx*.604,1,0),(xx+sx*.47,zz,0,1)]:
            f.medallion(cx,.242,cz,.039,BRONZE)
            for k in [-1,1]:
                f.pipe([(cx,.227,cz),(cx+dx*k*.042+sx*dz*.031,.228,cz+dz*k*.042+sx*dx*.031),
                        (cx+dx*k*.074,.235,cz+dz*k*.074),(cx+dx*k*.093,.244,cz+dz*k*.093)],
                       [.009,.011,.006,.003],GILT,s=7)


def hydrangea(f,center,radius,shift):
    # A small mophead is a spray of four-lobed florets.
    tones=['838ece','8ca9e5','848cd1','8198dc','97a7eb']
    tint=rgb(tones[shift])
    f.o(*center,radius*.913,tint*.69,s=13)
    n=59
    petals=np.linspace(0,2*pi,21)[None,:,None]
    ring=np.array([.002,.65,1.0])[:,None,None]
    for j in range(n):
        a=j*2.3999632297
        z=1-2*(j+.5)/n
        dxy=np.sqrt(1-z*z)
        direction=np.array([cos(a)*dxy,sin(a)*dxy,z])
        if direction[1]>.63 or z<-.72:
            continue
        base=center+direction*radius*R.uniform(.894,.945)
        normal=unit(direction+[-.32,-.54,.09])
        u=unit(np.cross(normal,[0,0,1]))
        v=np.cross(normal,u)
        ang=R.random()*2*pi+petals
        petal=(.54+.46*(1-np.cos(petals*4))**.36)*radius*R.uniform(.26,.345)
        radial=ring*petal*(np.cos(ang)*u+np.sin(ang)*v)
        pts=base+radial+normal*(ring*.091+np.sin(ring*pi)*.075)*radius
        sunlight=(direction@unit(np.array([-.92,-.25,.72])))
        top=.932+.301*sunlight+R.uniform(-.12,.11)
        col=mix(tint*top,'f0f1ff',max(0,sunlight-.43)*.73)
        colors=col*np.array([.7,1.042,.88])[:,None,None]*(1+.092*np.cos(ang))
        f.surf(pts,colors,flip=True)
        if direction[1]<.26:
            f.o(*base,.0025,'e6e1cc',s=5)

def flowers(f,x,y,z):
    f=f.group('Tea | porcelain vase and hydrangeas')
    rim=z+.199
    f.lathe(x,y,z,[(0,.041),(.004,.048),(.011,.047),(.022,.035),(.033,.035),
                   (.059,.055),(.092,.071),(.119,.076),(.135,.074),(.152,.065),(.167,.047),
                   (.178,.043),(.194,.048),(.198,.053),(.201,.053)],'f8f0dc',40)
    for zz,rr in [(.008,.048),(.015,.044),(.158,.061),(.163,.055),(.198,.054)]:
        f.lathe(x,y,z+zz,[(0,rr),(.003,rr)],'c9ab70',32)
    for k in range(9):
        a=k*pi*2/9
        point=lambda angle,height,rad:(x+rad*cos(angle),y+rad*sin(angle),z+height)
        f.pipe([point(a-.34,.159,.062),point(a,.15,.068),point(a+.34,.159,.062)],.0016,'c69f65',axis=(0,0,1),s=5)
        if k%2==0:
            f.pipe([point(a-.17,.053,.055),point(a+.04,.088,.071),
                    point(a-.02,.119,.077),point(a-.25,.147,.069)],.0016,'9d9367',axis=(1,0,0),s=5)
            for j in range(6):
                t=j/6
                pos=point(a+.15*(-1)**j,.074+t*.075,.077-.011*(t-.5)**2)
                f.o(*pos,.0038*R.uniform(.8,1.5),'929eb3',h=.005,s=6)
    for j in range(27):
        a=j*2.39996
        r=R.uniform(.119,.189)
        center=np.array([x,y,rim])+[cos(a)*r,sin(a)*r,R.uniform(-.035,.145)]
        b=np.array([x,y,rim-.023])
        mid=b*.565+center*.435+[0,0,.057]
        f.rod(b,mid,.0039,'3b4a21',6)
        leaf(f,mid,center,R.uniform(.032,.054),R.choice(['526432','405521','697836','374e29','869447']),
             R.uniform(-1.06,.91))
    for k,(dx,dy,h,r) in enumerate([(-.132,.018,.107,.052),(-.05,.082,.159,.055),
                          (.071,.061,.127,.05),(.106,-.038,.105,.06),
                          (-.069,-.046,.085,.064),(.044,-.067,.123,.049),(-.016,.006,.182,.054)]):
        center=np.array([x+dx,y+dy,rim+h])
        f.rod((x,y,rim-.026),center,.0042,'405526',s=6)
        hydrangea(f,center,r,[4,0,1,2,1,0,4][k])

def teatime():
    f=Frame('Tea | rosewood gueridon',(1.395,.737,0))
    f.lathe(0,0,0,[(.108,.033),(.116,.044),(.124,.041),(.173,.035),(.179,.042),(.19,.041),(.21,.029),
             (.22,.031),(.223,.038),(.231,.039),(.233,.032),(.247,.04),(.265,.045),
             (.279,.047),(.297,.046),(.31,.037),(.319,.032),(.324,.043),(.33,.044),
             (.337,.04),(.351,.035),(.37,.032),(.401,.027),(.423,.027),(.429,.032),
             (.434,.032),(.439,.028),(.45,.03),(.494,.051),(.513,.054),(.528,.077),
             (.543,.078),(.549,.102),(.563,.103),(.585,.194),(.596,.223)],'81553c',32)
    for zz,rr in [(.217,.033),(.328,.045),(.433,.033),(.511,.058),(.55,.105)]:
        f.lathe(0,0,zz,[(0,rr),(.004,rr)],'47291f',28)
    for k in range(10):
        a=k*pi*.2
        f.o(cos(a)*.041,sin(a)*.041,.28,.012,'966846',h=.03)
    for k in range(3):
        a=k*pi*2/3+.36
        arc=np.array([[.019,0,.177],[.073,0,.146],[.125,0,.061],[.184,0,.033],[.198,0,.047]])
        arc=arc@np.array([[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1]])
        f.pipe(arc,[.025,.022,.016,.027,.019],'885a3e',axis=(-sin(a),cos(a),0),s=14)
        f.pipe(arc+[0,0,.018],.005,'bf8853',axis=(-sin(a),cos(a),0),s=6)
        f.o(.186*cos(a),.186*sin(a),.02,.022,'775036')
        f.contact(.186*cos(a),.186*sin(a),.031)
    f.lathe(0,0,0,[(.555,.202),(.569,.23),(.573,.286),(.578,.296),(.584,.306),(.599,.309),
                   (.609,.311),(.619,.313),(.623,.321),(.634,.328),(.648,.327),(.655,.322),(.659,.31)],'845437',64)
    for z,r,col in [(.58,.306,'553122'),(.592,.31,'986548'),(.617,.314,'613723'),(.626,.324,'533424'),
                    (.646,.328,'be8b61'),(.656,.32,'b8855d')]:
        f.lathe(0,0,z,[(0,r),(.003,r)],col,64)
    phi=np.linspace(0,2*pi,73)[None,:]
    rs=np.linspace(.00001,.317,29)[:,None]
    xx,yy=np.cos(phi)*rs,np.sin(phi)*rs
    shine=1+.17*np.cos(phi)+.017*np.sin(223*rs+2*np.cos(phi))
    shine-=.33*np.exp(-((xx+.051)**2+(yy+.011)**2)*39)
    f.surf(np.stack([xx,yy,np.full_like(xx,.66)],axis=-1),rgb('a77855')*shine[...,None],flip=True)
    for i in range(13):
        a=2*pi*i/13
        f.o(.307*cos(a),.307*sin(a),.606,.013,'9c6b48',h=.015)
    # Lace mat with picot loop edging and etched rings.
    x,y=.061,.01
    f.lathe(x,y,.661,[(0,.099),(.0015,.103)],'f5e5ce',48)
    for i in range(34):
        a=pi*i/17
        u=np.array([cos(a),sin(a),0])
        v=np.cross([0,0,1],u)
        f.pipe([np.array([x,y,.663])+u*rr+v*tt for rr,tt in [(.094,-.01),(.114,-.008),
                      (.119,0),(.114,.008),(.094,.01)]],.0021,'ead7ba',axis=(0,0,1),s=5,count=11)
        f.o(x+.106*cos(a),y+.106*sin(a),.663,.0042,'dfccae',h=.0019,s=5)
    flowers(f,x,y,.664)
    for n,(z,col,rot,width,height) in enumerate([(.665,'804334',-1.33,.169,.033),(.701,'535537',-1.426,.149,.031)]):
        bookframe=Frame('Tea | calf-bound albums',f([-.16+n*.004,-.026,z]),rot)
        bookframe.b(0,0,height/2,width,.121,height*.84,'ddc098')
        for a in [-1,1]:
            bookframe.b(0,0,height/2+a*.496*height,width+.007,.129,.0046,col)
        bookframe.rod((-width*.52,-.059,height/2),(width*.52,-.059,height/2),height*.555,col,14)
        for a in [-.412,-.378,-.35,.35,.378,.412]:
            bookframe.rod((a*width,-.059,height/2),(a*width+.002,-.059,height/2),height*.573,'be9158',14)
        for a in [-1,1]:
            bookframe.b(0,.051*a,height+.0023,width-.016,.0016,.0009,'ab8553')
            bookframe.b(a*(width*.5-.008),0,height+.0023,.0014,.102,.0009,'ab8553')
        for a in [.011,.018,.023]:
            bookframe.b(width*.5005,0,a,.0007,.118,.001,'b9966f')

def window_light():
    """Bake broad corner occlusion and a soft wash of window light onto vertex colors."""
    for name,group in mesh.PARTS.items():
        for paint,parts in group.items():
            for p,_,c,_,_ in parts:
                x,z,ny=np.moveaxis(p*mesh.SCALE,-1,0)
                if name.startswith('Library'):
                    f=.89+.12*mesh.smooth(-2.72,-1.59,x)
                    if 'bookcase' in name:
                        f*=.91+.13*mesh.smooth(.06,.37,z)
                    if 'ivy' in name:
                        f*=.97+.095*np.sin(x*15-z*6)
                elif name.startswith('Armchair'):
                    f=.945+.12*mesh.smooth(-2.07,-1.28,x)
                    f*=.79+.21*mesh.smooth(.003,.289,z)
                    if paint=='Ink':
                        f*=.87+.08*mesh.smooth(.08,.54,z)+.025*np.sin(z*19)
                elif name.startswith('Tea'):
                    if 'porcelain' in name:
                        f=.84+.16*mesh.smooth(.673,.808,z)
                        f*=1.070-.17*mesh.smooth(1.315,1.485,x)
                    else:
                        f=.71+.28*mesh.smooth(.029,.634,z)
                        f+=.05*np.sin(z*12)
                        f+=.044*np.cos(7*x)
                elif name.startswith('Hearth'):
                    f=.97+.061*np.sin(7*z+.12)
                    f+=.061*mesh.smooth(2.5,1.82,x)
                    f*=.90+.1*mesh.smooth(.03,.265,z)
                else:
                    continue
                c*=f[...,None]

if __name__=='__main__':
    furniture_paint.paint()
    library()
    chair()
    mantel()
    teatime()
    window_light()
    mesh.export('Furniture.glb')
