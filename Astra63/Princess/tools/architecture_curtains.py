"""Gathered voile, hem embroidery and brass silk tiebacks."""
import numpy as np
from mesh import rgb, smooth, g
from decor import surface, rod, lathe, ball

PI=np.pi


class Drapery:
    def __init__(self, bay, inner):
        self.bay = bay
        self.name = bay.label+(' | Inner voile' if inner else ' | Outer voile')
        self.inner = inner
        self.east = bay.side>0
        self.reverse = self.inner != self.east
        # The backs of the curtains stay on short brass holdbacks. The leading
        # edges fan out from the cord at different rates above and below it.
        # Values mark distances on the original perspective construction.
        if inner:
            self.back, self.tie, self.hem, self.crown = ((63,89,93,197) if self.east else (74,107,132,178))
        else:
            self.back, self.tie, self.hem, self.crown = ((422,370,343,292) if self.east else (353,299,272,216))
        self.count=4.15 if inner else 5.72
        self.phi=(.31 if self.east else .91)+(.44 if inner else 0)
        self.anchor=.182 if inner else .215

    def u(self,x):
        return (x*7.12*np.hypot(1,.9)+(945-x)*self.anchor)/(1050+.90*x)

    def coord(self,s,z,delta=0, belt=False):
        # s=0 at the wall, 1 towards the centre of the window.
        bunch=1.16+.13*(1-s)**1.6
        high=np.maximum(0.,(z-bunch)/(3.67-bunch))
        low=np.maximum(0.,(bunch-z)/bunch)
        bell=high**1.28
        if self.inner and self.east:
            bell=high**2.9
        edge=self.u(self.tie)+(self.u(self.crown)-self.u(self.tie))*bell
        edge+=(self.u(self.hem)-self.u(self.tie))*low**.83
        back=self.u(self.back) + (.023 if self.inner else -.023)*g(z-1.2,.59)
        u=back+(edge-back)*s
        u+=.008*np.sin(z*2.8+s*4.0+self.phi)+.009*np.sin(7*s+z)*high
        theta=(self.count*s+self.phi+.12*np.sin(s*8.4+z*1.9)+.13*s*np.cos(z*1.58))*2*PI
        theta+=1.17*g(z-bunch,.42)*np.cos(s*6+2*z)
        radius=.038+.010*(.75+.25*np.sin(14*s+z*2.))-.034*g(z-bunch,.20)
        radius*=.73 if self.inner else 1
        wave=.71*np.sin(theta)+.21*np.sin(theta*2.05-.8)+.08*np.cos(theta*3.18)
        d=self.anchor+radius*wave+.032*np.sin(PI*s)
        d+=.016*np.sin(z*2.45-s*1.2+self.phi)
        if belt:
            d=self.anchor+.050+.038*np.sin(PI*s)+.004*np.cos(6*s)
        return self.bay.p(u,z,d+delta), theta, wave

    def fabric(self):
        # Deeper walnut shadows on the wall side, sky bounce on the voile.
        s,z=np.meshgrid(np.linspace(0,1,85),np.linspace(0,3.705,48))
        z += (.024+.011*np.sin(self.count*s*PI*2)+.004*np.sin(56*s))*g(z,.50)
        p,theta,wave=self.coord(s,z)
        amount=smooth(.04,1.,s)*.85+.04*g(z-2,1.)
        if self.inner:
            amount+=.075
        shade=rgb('a39386')+amount[...,None]*rgb('535c5f')
        shade+=np.array([10,10,11])*g(z-2.06,1.3)[...,None]
        shade-=(g(z-1.15,.077)*11+g(z-.0,.42)*9)[...,None]
        shade-=(23*g(z-2.62,.060)+14*g(z-2.07,.035)+16*g(z-1.58,.031)+14*g(z-.6,.067))[...,None]*s[...,None]**1.5
        # A restrained hint of greenery through the fine fabric.
        shade-=np.array([23.,17.,29.])*s[...,None]**3.7*g(z-1.58,.57)[...,None]
        shade+=np.array([-4.,0.,8.])*s[...,None]**3*g(z-2.96,.66)[...,None]
        fold=10*wave+12*np.cos(theta-.5)+7*np.cos(2*theta-1.4)
        fold+=8*np.sin(s*31+1.2*z)-10*g(wave+.63,.13)
        fold+=9*np.sin(8*s+z)*g(z-2,.78)
        fold-=13*g(z-1.125-.13*(1-s)**1.6,.05)
        fold-=14*g(s,.040)+25*g(s-1,.013)
        fold+=19*g(s-.974,.016)-7*g(s-.941,.016)+9*g(s-.909,.019)
        fold+=9*g(z-.14,.022)-9*g(z-.015,.019)
        shade+=fold[...,None]
        # Consistent inward winding across the four mirrored panels.
        surface(self.name,p,shade,flip=self.reverse)
        for at,w,color in [(.998,.0043,'b6a493'),(.983,.005,'f2eee5'),(.953,.003,'d4c4b1')]:
            t,h=np.meshgrid([at-w,at],np.linspace(0,3.70,48))
            h += (.024+.011*np.sin(self.count*t*PI*2)+.004*np.sin(56*t))*g(h,.50)
            q,b,a=self.coord(t,h,.0025)
            c=rgb(color)*(1+.093*a[...,None])
            surface(self.name,q,c,flip=self.reverse)
        # Embroidered border follows the undulating hem rather than a flat strip.
        for at in [.094,.174]:
            t,b=np.meshgrid(np.linspace(.03,.962,86),[-.0028,.0028])
            h=b+at+.008*np.sin(t*PI*self.count*2)+.005*np.cos(64*t)
            p,theta,w=self.coord(t,h,.0025)
            c=rgb('deceba')*(.97+.08*w[...,None])
            surface(self.name,p,c,flip=self.reverse)
        for m in np.linspace(.13,.87,5):
            for sign in [-1,1]:
                t,r=np.meshgrid(np.linspace(0,2*PI,13),[.73,1.])
                q=m+sign*(.031+r*.036*np.cos(t))
                h=.132+r*.024*np.sin(t)+sign*.10*(q-m)
                p,theta,w=self.coord(q,h,.003)
                surface(self.name,p,rgb('e6d7be')*(.95+.09*w[...,None]),
                        flip=self.reverse != (sign>0))

    def tieback(self):
        name=self.name+' | Silk tassel'
        s,q=np.meshgrid(np.linspace(0.,1.,27),np.array([0,.034,.095,.16,.25,.40,.69,.85,.936,.98,1.]))
        z=1.100+.13*(1-s)**1.6+.083*q
        p,_,_=self.coord(s,z,.008*np.sin(PI*q),True)
        shade=np.array([.52,.70,.95,1.15,.96,.98,1.08,1.13,.95,.77,.5])[:,None,None]
        shade=shade*(.91+.135*s[...,None]+.013*np.cos(17*s)[...,None])
        surface(name,p,shade*rgb('dad0bd'),flip=self.reverse)
        for q in [0,1]:
            for j in range(1,27,2):
                rod(name,p[-q,j-1],p[-q,j+1],.0037,'b39773',6)
        clasp=p[3,0]
        ball(name,clasp,[.024,.024,.033],'946a40')
        ball(name,clasp+self.bay.inward*.014,[.016,.016,.024],'dfb972')
        at=p[1,-1]+self.bay.inward*.008
        knot=at+[(-.022 if self.inner else .022)*self.bay.side,-.012,-.129]
        mid=(at+knot)/2
        for dx in [-.006,.006]:
            rod(name,at,mid+[dx,0,0],.005,'ad8959',7)
            rod(name,mid+[dx,0,0],knot,.005,'c4a06a',7)
        for i in range(3):
            ball(name,at-[0,0,.011*i],[.008,.008,.010],'cbaf7d',8,5)
        base=knot-[0,0,.174]
        lathe(name,base,[(0,.029),(.006,.035),(.022,.034),(.123,.020),(.144,.011)],
              'cfb88e',18)
        lathe(name,base,[(.126,.018),(.135,.020),(.147,.014),(.157,.020),(.170,.018),
              (.179,.010),(.187,.012),(.193,.008)],'b69259',16)
        for i in range(15):
            a=2*PI*i/15
            r=np.array([np.cos(a),np.sin(a),0])
            rod(name,base+.031*r+[0,0,.005+.005*np.sin(i*14.3)],
                base+.018*r+[0,0,.127],.004,'e3c992' if i%3 else 'ac834c',6,top=.0021)

    def hang(self):
        self.fabric()
        self.tieback()


def curtains(bay):
    for inner in [True,False]:
        Drapery(bay,inner).hang()
    for z,r,col in [(3.68,.022,'936740'),(3.702,.008,'dab981')]:
        rod('Brass curtain rail',bay.p(.43,z,.180),bay.p(2.93,z,.180),r,col,12)
    for a in [.43,2.93]:
        ball('Brass curtain rail',bay.p(a,3.68,.18),[.044,.044,.044],'bd9456')
        rod('Brass curtain rail',bay.p(a,3.68,0),bay.p(a,3.68,.18),.014,'926c39',10)
