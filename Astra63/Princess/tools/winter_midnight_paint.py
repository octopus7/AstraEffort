"""Embroidery layouts for the two winter court dresses, in cutting-table units."""
import numpy as np
from PIL import Image, ImageDraw
from mesh import PI, mix, smooth, g, texture

TAU = PI*2
sin, cos = np.sin, np.cos
IVORY = '#fff9ec'
SILVER = '#e6f4ff'
ICE = '#d1edf8'
WHITE = '#ffffff'
GOLD = '#ffd997'
LEMON = '#fff3ce'
COPPER = '#ca8d61'
ROSE = '#ffcbb5'
GRAY = '#b2adc0'


class Embroidery:
    """Draw motifs on a continuous wide repeat with sub-pixel antialiasing."""
    def __init__(self,w,h,colors):
        self.w,self.h = w,h
        self.k = 3 if w>1000 else 4
        row = np.linspace(0,1,h*self.k)
        base = colors[0][1]
        for (lo,_),(hi,c) in zip(colors,colors[1:]):
            base = mix(base,c,smooth(lo,hi,row))
        self.img = Image.fromarray(np.uint8(base[:,None])).resize((w*self.k,h*self.k))
        self.d = ImageDraw.Draw(self.img)

    def pts(self,x,y):
        return list(zip(np.int32(np.round(self.k*np.asarray(x))),
                        np.int32(np.round(self.k*np.asarray(y)))))

    def line(self,x,y,c=IVORY,r=1):
        self.d.line(self.pts(x,y),fill=c,width=max(1,round(r*self.k)),joint='curve')

    def dot(self,x,y,r,c=IVORY):
        self.d.ellipse(((x-r)*self.k,(y-r)*self.k,(x+r)*self.k,(y+r)*self.k),fill=c)

    def leaf(self,x,y,dx,dy,w,c=GOLD):
        j = np.sqrt(dx*dx+dy*dy)
        t = np.linspace(0,1,9)
        s = sin(PI*t)**.83*w/j
        self.d.polygon(self.pts(x+dx*np.r_[t,t[::-1]]+dy*np.r_[s,-s[::-1]],
                                y+dy*np.r_[t,t[::-1]]-dx*np.r_[s,-s[::-1]]),fill=c)

    def scroll(self,x,y,r,d=1,c=IVORY,width=1.3):
        t = np.linspace(0,1,38)
        a = t*1.78*PI
        radius = r*(1-t)**1.15
        self.line(x+d*radius*sin(a),y+radius*cos(a),c,width)
        self.dot(x,y,width*1.4,c)

    def flake(self,cx,cy,r,c=IVORY,aspect=1.,detail=True):
        # Six dendrites, each with three pairs of branches and a diamond tip.
        for a in np.arange(6)*PI/3:
            def point(p,q=0):
                return (cx+aspect*r*(p*sin(a)+q*cos(a)),cy-r*(p*cos(a)-q*sin(a)))
            def limb(start,end,b):
                x1,y1 = point(*start)
                x2,y2 = point(*end)
                self.line([x1,x2],[y1,y2],c,max(.67,b*r))
            limb((0,0),(.92,0),.052)
            self.dot(*point(.955),r*.047,c)
            for s in [-1,1]:
                limb((.36,0),(.56,s*.205),.047)
                limb((.62,0),(.785,s*.166),.046)
                limb((.09,0),(.235,s*.126),.042)
                if detail:
                    limb((.51,s*.145),(.65,s*.165),.029)
                    limb((.72,s*.095),(.87,s*.107),.022)
                    self.dot(*point(.34,s*.186),.032*r,c)
                    self.dot(*point(.685,s*.266),.032*r,c)
                    limb((.61,s*.165),(.625,s*.315),.023)
                    limb((.24,0),(.22,s*.126),.043)
                    limb((.07,0),(.15,s*.088),.055)
            if detail:
                self.dot(*point(.51),r*.045,c)
                self.dot(*point(.81),r*.04,c)
        self.dot(cx,cy,r*.103,c)

    def sprig(self,x,y,h,w,direction=1,c=GOLD,light=LEMON,levels=6):
        # Delicate coiled shoots with one metallic highlight on each leaf.
        def along(t):
            return x+direction*w*(.21*t+.225*sin(2.4*PI*t)),y-h*t
        self.line(*along(np.linspace(0,1,48)),c,max(1.32,w*.084))
        for j,t in enumerate(np.linspace(.12,.9,levels)):
            a,b = along(t)
            s = direction*(1 if j%2 else -1)
            f = 1-.49*t
            dx,dy = s*w*.69*f,-h*.124*f
            self.line([a,a+.5*dx,a+dx],[b,b+dy*.28,b+dy],c,1.53)
            self.leaf(a+.66*dx,b+.58*dy,dx*.67,dy*.87,w*.178*f,light)
            self.leaf(a+.37*dx,b+.22*dy,dx*.05,dy*.98,w*.12*f,c)
            self.dot(a+.98*dx,b+dy*.11,w*.08*f,c)
        a,b = along(1.)
        self.leaf(a,b,w*.08,-h*.11,w*.107,light)
        self.dot(a,b-.147*h,w*.067,light)

    def flecks(self,n,colors,seed):
        rng = np.random.default_rng(seed)
        for _ in range(n):
            x,y = rng.uniform([1,1],[self.w-1,self.h-1])
            r = rng.uniform(.32,1.25)
            c = rng.choice(colors)
            self.dot(x,y,r,c)
            if r>1.17:
                self.line([x,x],[y-3*r,y+3*r],c,.84)
                self.line([x-1.8*r,x+1.8*r],[y,y],c,.71)

    def save(self,name,scale=1.5):
        im = self.img.resize((round(self.w*scale),round(self.h*scale)),Image.Resampling.LANCZOS)
        texture(name,np.asarray(im,dtype=np.uint8))


def ice_skirt():
    w,h = 1920,650
    b = Embroidery(w,h,[(0,'84b6c4'),(.25,'99cad8'),(.74,'a5d0db'),(.94,'86b6cb'),(1,'d7e7ef')])
    b.flecks(1120,['#cbeaf1','#b3d5e3','#c6e2ec','#dcf2f5'],511)
    # A vertical fall of crystals down the center panel. Anisotropic motifs
    # counter the tighter upper part of the conical skirt.
    cx = w*.5
    for x,y,r,s in [(cx,64,25,2.7),(cx,122,17,2.2),(cx,203,33,2.1),
                     (cx,283,24,1.67),(cx,352,14,1.55)]:
        b.flake(x,y,r,WHITE,s)
    for s in [-1,1]:
        t = np.linspace(0,1,64)
        b.line(cx+s*(120-9*t+17*sin(t*PI)),t*128,SILVER,3)
        b.line(cx+s*(147-32*t),t*110,IVORY,2)
        for i in range(5):
            y = i*24+6
            b.leaf(cx+s*116,y,s*26,-13,5.3,IVORY)
            b.leaf(cx+s*119,y,-s*26,-11,5.1,SILVER)
        b.sprig(cx+s*72,86,73,27,s,IVORY,SILVER,4)
        for i in range(9):
            b.dot(cx+s*53,170+i*8,1.9,WHITE)
        for i in range(10):
            y = 340+15*i
            b.leaf(cx,y,s*(14-i*.35),-10,2.45,IVORY)
    for j in range(2,70):
        b.dot(cx,j*6,1.55+(j%3)*.48,WHITE)
    for i in range(13):
        x = i*160
        r = 66 if i==6 else 54
        b.flake(x,511,r,IVORY,1.13)
        b.flake(x+80,520,32,WHITE,1.05)
        for s in [-1,1]:
            b.dot(x+s*17,454,2.5,SILVER)
            b.leaf(x+s*17,463,s*13,-14,2.8,WHITE)
            b.scroll(x+44*s,567,18,s,IVORY,2.5)
            b.leaf(x+38*s,581,s*20,-6,2.4,IVORY)
            b.leaf(x+45*s,584,s*18,3,2.2,WHITE)
            b.dot(x+58*s,571,2.3,IVORY)
            b.scroll(x+16*s,583,18,-s,WHITE,1.7)
            b.leaf(x+s*10,590,s*25,-24,3.6,IVORY)
            b.leaf(x+s*10,596,s*9,-18,3.2,WHITE)
            b.flake(x+40*s,612,11,IVORY,1.,False)
        b.sprig(x+80,593,38,14,1,IVORY,SILVER,3)
        b.flake(x,614,17,WHITE,1.2,False)
    x = np.linspace(0,w,w*2+1)
    for j,c,r in [(50,IVORY,4.5),(42,SILVER,1.7),(7,IVORY,4),(2,WHITE,1.5)]:
        b.line(x,h-j+1.4*cos(x*TAU/160),c,r)
    b.line(x,h-25+9*sin(x*TAU/40),WHITE,1.6)
    b.line(x,h-25-9*sin(x*TAU/40),IVORY,1.7)
    b.save('Hoarfrost')


def underskirt():
    w,h = 1792,650
    b = Embroidery(w,h,[(0,'724465'),(.4,'ad749f'),(.68,'bc8eb6'),(.97,'936594'),(1,'bd97b7')])
    b.flecks(590,['#d8adc5','#c995bd','#d4afbb'],386)
    x = np.linspace(0,w,w*2+1)
    for k in [20,26]:
        b.line(x,h-k+4*cos(x*TAU/112),GOLD,2)
    b.line(x,h-33-13*np.abs(sin(x*PI/112)),LEMON,1.4)
    for i in range(17):
        a = i*112
        b.sprig(a,h-38,204 if i==8 else 98,18,1,GOLD,LEMON,11 if i==8 else 6)
        for s in [-1,1]:
            b.sprig(a+s*25,h-38,58,13,s,GOLD,LEMON,4)
            b.scroll(a+s*14,h-52,14,s,GOLD,2)
            b.leaf(a+s*9,h-37,s*25,-8,3,LEMON)
            b.leaf(a+s*5,h-32,s*20,2,2,GOLD)
        b.dot(a,h-25,3.3,LEMON)
        b.dot(a+56,h-39,2,GOLD)
        b.sprig(a+56,h-39,40,13,1,LEMON,GOLD,3)
    b.save('Mauve taffeta')


def velvet_skirt():
    w,h = 1400,560
    b = Embroidery(w,h,[(0,'60294c'),(.35,'4c2143'),(.69,'61284f'),(1,'4d1d40')])
    y = np.linspace(0,h,1400)
    for s in [-1,1]:
        x = 0 if s==1 else w
        for k,c,r in [(3,LEMON,2.2),(8,GOLD,1.6)]:
            b.line(x+s*(k+y*0),y,c,r)
        for j in range(5):
            b.sprig(x+s*38,541-j*105,103,24,s,GOLD,LEMON,7)
            b.scroll(x+s*61,507-j*105,13,s,GOLD,1.8)
            b.leaf(x+s*53,499-j*105,s*15,-16,3.0,LEMON)
            b.leaf(x+s*55,501-j*105,s*21,-2,2.7,GOLD)
        b.sprig(x+s*70,549,64,16,s,LEMON,GOLD,4)
    x = np.linspace(0,w,w*2+1)
    for k,c,r in [(4,LEMON,2.8),(9,COPPER,1.2),(14,GOLD,1.5)]:
        b.line(x,h-k+x*0,c,r)
    b.line(x,h-22+7*sin(x*TAU/79),GOLD,1.4)
    for i in range(13):
        cx = 100+i*100
        b.sprig(cx,h-24,47 if i%2 else 76,19,1,GOLD,LEMON,5)
        for s in [-1,1]:
            b.scroll(cx+s*34,h-47,14,s,GOLD,1.9)
            b.leaf(cx+s*8,h-22,s*22,-17,3.7,LEMON)
            b.leaf(cx+s*17,h-25,s*22,1,3,GOLD)
            b.leaf(cx+s*7,h-23,s*5,-19,3,GOLD)
    b.save('Orchid orphrey',1.8)


def bodice(is_ice):
    w,h = 400,190
    palette = ([(0,'93bed2'),(.55,'70aac0'),(1,'629ab4')] if is_ice else
               [(0,'4e2547'),(.5,'532346'),(1,'391732')])
    b = Embroidery(w,h,palette)
    if is_ice:
        for i in [0,1,2]:
            x = i*200
            for j in range(3):
                b.flake(x,67+j*41,19-2*j,IVORY)
            for s in [-1,1]:
                b.sprig(x+s*21,166,94,12,s,WHITE,IVORY)
                b.scroll(x+s*17,49,13,s,SILVER,1.7)
                j = np.linspace(0,1,64)
                for k in [0,5]:
                    b.line(x+s*(k+55-18*j),j*177,IVORY,1.5)
    else:
        for x in [0,200,400]:
            b.line([x,x],[47,149],GOLD,1.45)
            for j in range(5):
                b.dot(x,74+17*j,2.4,LEMON)
                for s in [-1,1]:
                    b.leaf(x,81+17*j,s*(11-1.45*j),-8,1.85,GOLD)
            for s in [-1,1]:
                b.scroll(x+s*16,80,10,s,GOLD,1.5)
                b.sprig(x+s*14,106,38,8,s,LEMON,GOLD,3)
    b.save('Silk stomacher',2.7)


def ermine():
    b = Embroidery(660,161,[(0,'fff8ee'),(.48,'faf6f3'),(.82,'fffaf8'),(1,'e8e2e8')])
    for i in range(12):
        x = i*60
        b.flake(x,112,21,'#aba6b6',1.,False)
        for s in [-1,1]:
            b.leaf(x+s*9,124,s*17,-10,1.9,GRAY)
            b.scroll(x+s*23,109,7,s,GRAY,1.15)
            b.dot(x+s*17,95,1.8,GRAY)
            b.leaf(x+s*8,94,s*14,-11,1.7,GRAY)
    x = np.linspace(0,660,661)
    for k in [68,72,140]:
        b.line(x,x*0+k,GRAY,1.13)
    b.save('Snow on ermine',2.5)
