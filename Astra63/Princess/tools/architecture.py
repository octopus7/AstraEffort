"""Build the salon shell in metres. From the Princess directory run this script."""
import numpy as np
import mesh
from mesh import g, rgb
from decor import surface, box, ball, rod
from architecture_floor import floor
from architecture_curtains import curtains

PI = np.pi
UNIT = np.hypot(1,.9)
UP = np.array([0.,0.,1.])
HEIGHT = 4.


class Bay:
    """Coordinates along the wall, above the floor and towards the room."""
    def __init__(self, side, leaf=False):
        self.side = side
        self.label = 'West' if side<0 else 'East'
        if leaf:
            self.label = 'Open leaf'
            self.axis = np.array([.275,-np.sqrt(1-.275**2),0])
            self.start = np.array([.636,4.799,0.])
        else:
            self.axis = np.array([side,-.9,0])/UNIT
            self.start = np.array([0,5.4,0])
        self.inward = np.cross(self.axis,UP)*side
        self.angle = np.arctan2(self.axis[1],self.axis[0])

    def p(self, u, z, d):
        return (self.start+self.axis*np.asarray(u)[...,None] +
                self.inward*np.asarray(d)[...,None]+UP*np.asarray(z)[...,None])

    def solid(self, name, l, r, b, t, d, thick, color):
        box(name, self.p((l+r)/2,(b+t)/2,d-thick/2),
            (r-l,thick,t-b),color,self.angle)

    def face(self, name, l, r, b, t, d, color):
        u,z = np.meshgrid([l,r],[b,t])
        surface(name,self.p(u,z,d),color,flip=self.side<0)

    def mould(self, name, l, r, b, t, d, width, color, height=.012, gold=False):
        # Mitred picture-frame extrusion. Shadow, bronze edge, rolled highlight,
        # flat centre and a narrow dark line against the inset panel.
        offsets = np.array([0,.13,.22,.34,.63,.83,.90,1.])[:,None]
        u = [l,r,r,l,l]+offsets*width*[1,-1,-1,1,1]
        z = [b,b,t,t,b]+offsets*width*[1,1,-1,-1,1]
        depth = d+height*np.array([.01,.1,.63,1,.94,.46,.11,0.])[:,None]
        level = np.array([.65,.51,1.08,1.2,1.02,.86,.55,.78])[:,None,None]
        if gold:
            level = np.array([.60,.43,.89,1.23,1.04,.81,.64,.52])[:,None,None]
        colors = level*rgb(color)*np.array([1.,1.045,.91,.99,1.])[None,:,None]
        surface(name,self.p(u,z,depth),colors,flip=self.side<0)

    def trim(self, name, l, r, b, t, d, color, thickness=.033, vertical=False):
        """Quirk and bead profiles on rails, jambs and fine glazing bars."""
        self.solid(name,l,r,b,t,d-.001,thickness,rgb(color)*.89)
        pos=np.array([0,.068,.125,.19,.27,.34,.65,.76,.86,.94,1.])
        relief=np.array([0,.04,.36,.77,.65,.93,1,.98,.94,.35,.0])
        value=np.array([.53,.68,1.03,1.16,.91,1.03,1.02,.97,1.16,.87,.57])
        if vertical:
            u,z = np.meshgrid(l+(r-l)*pos,[b,t])
            dep = relief[None,:]*min(.014,(r-l)*.18)
            c = value[None,:,None]*np.array([.96,1.03])[:,None,None]
        else:
            u,z = np.meshgrid([l,r],b+(t-b)*pos)
            dep=relief[:,None]*min(.014,(t-b)*.18)
            c = value[:,None,None]*np.array([1.04,.96])[None,:,None]
        surface(name,self.p(u,z,d+dep),c*rgb(color),flip=self.side<0)

    def relief(self, name, u, z, s, d, vertical=-1):
        """Gilt fan and leaves curling out from each corner."""
        for radius,degree in [(.119,.30),(.119,1.27),(.165,.785)]:
            a=np.linspace(-1.55,1.55,10)
            x=np.linspace(.012,radius,13)[:,None]
            width=.017*np.sin(x/radius*PI)**.72
            width=np.maximum(.0001,width)
            q=width*np.sin(a)
            xx=x*np.cos(degree)+q*np.sin(degree)
            zz=x*np.sin(degree)-q*np.cos(degree)
            c=(.75+.4*np.cos(a-.7)+.10*np.cos(a*5))[None,:,None]*rgb('c9a470')
            surface(name,self.p(u+xx*s,z+vertical*zz,d+np.cos(a)*width*.45),c,
                    flip=s*self.side*vertical<0)
        for i in range(4):
            angle=i*.52
            ball(name,self.p(u+s*.053*np.sin(angle),z+vertical*.053*np.cos(angle),d+.006),
                [.010,.010,.010],'d1b788',8,5)
        for bend in (0.,PI/2):
            theta = np.linspace(.0,5.94,15)
            radius = np.linspace(.048,.010,15)
            dx = .124-radius*np.cos(theta)
            dz = .049-radius*np.sin(theta)
            if bend:
                dx,dz = dz,dx
            curl = self.p(u+s*dx,z+vertical*dz,d+.005)
            for i in range(len(curl)-1):
                rod(name,curl[i],curl[i+1],.005,'bb955e',6)

    def panel(self, left, right):
        name=self.label+' | Boiserie'
        base='b7a58a' if self.side<0 else 'c7b49a'
        self.solid(name,left,right,-.01,HEIGHT,-.001,.125,'ad967b')
        u,z=np.meshgrid(np.linspace(left,right,27),np.linspace(0.,4.,25))
        shade=1.075-.20*g(z-4.,.88)-.22*g(z,.43)-.15*g(u,.34)
        shade-=.32*g(u-1.90*UNIT,.21)*g(z-1.,2)
        shade+=.025*np.cos(u*5)*g(z-2,1.6)
        surface(name,self.p(u,z,0.),shade[...,None]*rgb(base),flip=self.side<0)
        for b,t,d,col in [(0,.14,.041,'b49d83'),(.127,.165,.052,'ccb59a'),
                          (.81,.88,.043,'cfbfa5'),(.878,.918,.055,'e1cdb0'),
                          (3.70,3.82,.046,'b89f7e'),(3.82,3.9,.083,'c4af91'),
                          (3.88,4,.144,'d3c5ad')]:
            self.trim(name,left,right,b,t,d,col,.048)
        count=1 if left<.1 else 3
        for i in range(count):
            a=left+(right-left)*i/count+.069
            h=left+(right-left)*(i+1)/count-.069
            self.mould(name,a,h,.209,.777,.002,.041,'cbb89f')
            cap=3.51 if left<.1 else 3.64
            self.mould(name,a,h,1.005,cap,.002,.045,'c5af92')
            self.mould(name,a+.067,h-.067,1.076,cap-.069,.003,.020,'caa779',.008,True)
            for edge,s in [(a+.074,1),(h-.074,-1)]:
                self.relief(name,edge,cap-.080,s,.017)
                self.trim(name,min(edge,edge+.123*s),max(edge,edge+.123*s),
                          cap-.088,cap-.070,.021,'cab18f',.012)
        if left>.1 and self.side>0:
            # A second, gilded surround just above the mantel.
            self.mould(name,2.992,3.785,1.695,3.470,.005,.031,'c9aa79',.014,True)
            self.mould(name,3.116,3.721,1.751,3.413,.005,.038,'c29961',.016,True)
            self.mould(name,3.174,3.661,1.807,3.356,.005,.018,'dfc48f',.008,True)
            self.relief(name,3.187,1.821,1,.019,1)
        self.trim(name,left+.001,left+.045,.92,3.70,.026,'d9c6a8',.036,True)

    def bolt(self, u, z, d, color):
        name=self.label+' | French brass'
        self.trim(name,u-.018,u+.018,z-.077,z+.078,d,color,.015,True)
        ball(name,self.p(u,z,d+.014),[.025,.02,.052],'9e7340',10,8)
        ball(name,self.p(u,z,d+.028),[.022,.025,.044],'ffdc8d',10,8)
        for k in [-1,1]:
            ball(name,self.p(u,z+k*.091,d+.014),[.013,.013,.023],'b59155',10,6)
        rod(name,self.p(u,z,d+.020),self.p(u,z,d+.063),.011,'754825')
        ball(name,self.p(u,z,d+.069),[.026,.024,.038],'b99152',14,10)
        ball(name,self.p(u-.008,z+.013,d+.088),[.010,.009,.016],'ffe098',8,5)

    def shutter(self,l,r, opened=False, handle=False):
        name=self.label+' | French doors'
        color = 'f9edda' if opened else ('cfc1b1' if self.side>0 else 'bcb3a9')
        bottom=.014
        d=.042 if opened else .012
        self.solid(name,l,r,bottom,.612,d-.010,.067,color)
        self.face(name,l,r,bottom,.609,d-.007,
                  rgb(color)*np.array([.90,1.02])[:,None,None])
        self.mould(name,l+.062,r-.062,.076,.536,d-.006,.055,color,.014)
        self.mould(name,l+.132,r-.132,.143,.474,d-.005,.021,color,.008)
        self.face(name,l+.154,r-.154,.166,.45,d-.004,rgb(color)*.953)
        for a,h in [(l,l+.052),(r-.052,r)]:
            self.trim(name,a,h,bottom,2.572,d+.012,color,.063,True)
        self.trim(name,l+.052,r-.052,.559,.626,d+.008,color,.072)
        self.trim(name,l+.052,r-.052,2.506,2.572,d+.007,color,.072)
        mid=(l+r)/2
        self.trim(name,mid-.018,mid+.018,.626,2.506,d,color,.040,True)
        for z in (1.103,1.575,2.045):
            self.trim(name,l+.052,r-.052,z-.017,z+.017,d-.001,color,.038)
        for z in (.161,1.263,2.375):
            edge=l+.012 if opened else r-.011
            rod(name,self.p(edge,z-.059,d+.019),self.p(edge,z+.059,d+.019),
                .010,'a7875c',10)
        if handle:
            self.bolt(l+.023,1.244,d+.023,'bfa070')
            for z in (.075,2.508):
                self.trim(name,l+.014,l+.032,z-.058,z+.059,d+.027,'9d784a',.021,True)

    def room(self):
        self.panel(0.,.6*UNIT)
        self.panel(1.90*UNIT,4.90*UNIT)
        name=self.label+' | Transoms'
        l,r=.60*UNIT,1.90*UNIT
        color='cdbfaa' if self.side>0 else 'b9aea1'
        self.solid(name,l,r,3.55,HEIGHT,-.008,.13,'ae9f8b')
        self.trim(name,l-.075,l+.047,0.,3.61,.032,color,.16,True)
        self.trim(name,r-.047,r+.074,0.,3.61,.032,color,.16,True)
        self.trim(name,l+.047,r-.047,2.573,2.684,.031,color,.133)
        self.trim(name,l+.047,r-.047,3.51,3.60,.031,color,.133)
        self.trim(name,l+.047,r-.047,.0,.020,.039,color,.148)
        left,right=l+.047,r-.047
        split=(1.284 if self.side<0 else 1.428)*UNIT
        self.shutter(split,right,handle=True)
        if self.side<0:
            self.shutter(left,split)
        else:
            Bay(1,True).shutter(0,split-left,opened=True)
        for mid,w in [((left+split)/2,.029),(split,.075),((split+right)/2,.029)]:
            self.trim(name,mid-w/2,mid+w/2,2.684,3.51,.019,color,.072,True)
        self.trim(name,left,right,3.084,3.118,.015,color,.061)


def shell():
    for side in [-1,1]:
        bay = Bay(side)
        bay.room()
        curtains(bay)
    box('Ceiling',[0,1.25,4.025],[10,8.5,.05],'d7c5a7')


if __name__=='__main__':
    shell()
    floor()
    mesh.export('Architecture.glb')
