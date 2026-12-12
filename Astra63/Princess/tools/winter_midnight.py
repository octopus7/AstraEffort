"""Frost and Amethyst. Formal winter gowns for the fixed portrait pose.

Run in a fresh process with "Frost" or "Amethyst". The two dresses share
a fitted foundation, but use different skirt cuts, sleeves and accessories.
"""
import sys
import numpy as np
import figure
from figure import SUN, stack, oval, pipe
from mesh import PI, PARTS, g, grid, mix, smooth, spline, unit, mesh_group
from midnight import gold, skirt_point, trim
import winter_midnight_paint as art

TAU = 2*PI
sin,cos = np.sin,np.cos
IVORY_INK = '917989'
ICE_INK = '4c647f'
PLUM_INK = '1f1024'


def satin(n,dark,medium,light):
    d = n@SUN
    return mix(mix(dark,medium,smooth(-.8,.23,d)),light,smooth(.22,.87,d))


def ivory(n):
    return satin(n,'a694af','fff4e5','fffefa')


def white(n):
    return satin(n,'9693b0','f8f2f2','fffdf5')


def silver(n):
    return satin(n,'637089','cadbe8','ffffff')


def frost(n):
    return satin(n,'436681','80b6ca','bfe4ea')


def plum(n):
    return satin(n,'200f22','512447','82436f')


def ribbon(n):
    d = n@SUN
    return mix(satin(n,'311333','772c61','ad6294'),'dc93b3',.34*g(d-.77,.12))


def sapphire(n):
    return satin(n,'092452','155eb6','84ddff')


def cord(group,path,r,paint,sides=5):
    pipe(group,[(*p,r) for p in path],paint,sides=sides,steps=1)


def bead(group,p,r,paint=white):
    oval(group,p,(r,r,r),paint,sides=7,steps=5)


def lace(group,line,width,amp,paint):
    """Small irregular puffs carried along a seam; suitable for bent cape edges."""
    direction = unit(np.gradient(line,axis=0))
    outward = unit(np.cross(direction,[0,1,0]))
    down = np.cross(outward,direction)
    a,t = np.meshgrid(np.linspace(-PI,PI,10),np.arange(len(line)),indexing='ij')
    wave = (cos(t*2.9+a*.7)+.44*cos(t*1.53-a*2)+.6*sin(t*5.2+3*a))
    radius = width+amp*wave
    p = line+radius[...,None]*(cos(a[...,None])*outward+sin(a[...,None])*down)
    grid(group,p,paint,outline=(.75,IVORY_INK))


def glitter(n):
    return mix('d9def2','fffefa',smooth(-.59,.36,n@SUN))


class Court:
    def __init__(self,name):
        if name not in ('Frost','Amethyst'):
            raise ValueError('Choose Frost or Amethyst')
        self.name = name
        self.ice = name=='Frost'
        self.ink = ICE_INK if self.ice else PLUM_INK
        self.paint = frost if self.ice else plum
        self.base = name+' | Dress'
        self.mantle = name+(' | Ermine capeline' if self.ice else ' | Velvet overskirt')
        self.arms = name+(' | Satin sleeves' if self.ice else ' | Bishop sleeves')
        self.trim = name+(' | Crystal edging' if self.ice else ' | Guipure')
        self.belt = name+(' | Silver fillet' if self.ice else ' | Taffeta sash')
        self.hair = name+(' | Accessory tiara' if self.ice else ' | Accessory ribbon')

    def shape(self,a,v,outer=False):
        """Keep the contact patch at the fingers. Let the two hems flare differently."""
        p = skirt_point(a,v,1)
        hem = smooth(.265,.99,v)
        gather = smooth(.28,.59,v)
        wave = 12*a+.24*sin(4*a+3*v)+.09*sin(11*a-v)
        old = 14*a+.48*sin(6*a-3*v)+.22*sin(3*a+1.9*v)+.33*cos(4.8*v)
        if self.ice:
            # A narrow A-line, pressed into long knife pleats below the waist.
            r = (-32*g(v-.67,.45)-2)*gather
            r += (14*cos(wave)-4*cos(2*wave)-11*cos(old))*hem
            p[...,1] += hem*(8*cos(2*a)+14*cos(a)+6+2*cos(wave))
        else:
            r = gather*(-21-20*g(v-.65,.28))
            r += hem*(6*cos(22*a+v)-7*cos(old))
            p[...,1] += hem*(7*cos(2*a)+12*cos(a)+8)
            if not outer:
                r -= 4+12*hem
        r -= 2.65*g(v-.18,.10)*g(np.abs(a)-1.46,.57)
        r -= 6.1*g(p[...,1]-522,42)*g(np.abs(a)-1.48,.52)
        p[...,0] += r*sin(a)
        p[...,2] += r*cos(a)
        return p

    def skirt(self):
        if self.ice:
            art.ice_skirt()
        else:
            art.underskirt()
            art.velvet_skirt()
        angles = np.linspace(-PI,PI,169)
        v = np.r_[np.linspace(0,.36,16,endpoint=False),np.linspace(.36,1,18)]
        a,v = np.meshgrid(angles,v)
        p = self.shape(a,v)
        def weave(n):
            d = n@SUN
            phase = 12*a+.24*sin(4*a+3*v)+.09*sin(11*a-v)
            wave = cos(phase)
            shine = 1.4*g(wave-.45,.33)*smooth(-.13,.9,d)
            if self.ice:
                y = .5+.36*smooth(-.54,.8,d)+.28*wave+.14*shine
                y -= .16*smooth(-.05,-.94,cos(a))+.19*g(v,.076)
                c = mix('5f7995','ffffff',y)
                c += np.array([33,8,0])*g(wave-.91,.096)[...,None]
            else:
                y = .44+.43*smooth(-.68,.79,d)+.21*cos(22*a+v)
                y -= .48*g(v,.5)+.14*g(a-.31,.26)*g(v-.46,.3)
                c = mix('6b475f','fffdf8',y)
            return c
        label = 'Hoarfrost' if self.ice else 'Mauve taffeta'
        uv = np.stack([.5+a/TAU,v],-1)
        grid(self.base,p,weave,uv,label,seam=True,outline=(1.25,self.ink))
        trim(self.trim,p[-1],1.55,silver if self.ice else ribbon)
        lining = p[[-4,-1]].copy()
        lining[:,:,[0,2]] *= .976
        grid(self.base,lining,'73889e' if self.ice else '52304d',seam=True,flip=True)
        if not self.ice:
            self.overskirt()
        # Cloth caught between the thumb and first finger of the left glove.
        pipe(self.base,[(-157,609,65,1,1.2),(-159,618,65,3,3),
                        (-153,632,70,4.3,4),(-134,645,80,4,4),(-107,654,83,.1,.2)],
             self.paint,(.39,self.ink))

    def overskirt(self):
        """The open front is cut in three descending waves. A rolling inner lip
        reveals the lining on the underside of each folded point."""
        t,v = np.meshgrid(np.linspace(0,1,155),np.linspace(0,1,54))
        side = np.where(t<.5,1.,-1.)
        near = np.minimum(t,1-t)
        opening = spline([(.008,),(.041,),(.116,),(.218,),(.51,),(.426,),
                          (.384,),(.668,),(.593,),(.541,),(.922,)],0,
                         [0,.09,.22,.285,.394,.451,.52,.69,.75,.799,1],v)[...,0]
        theta = opening+(TAU-2*opening)*t
        a = (theta+PI)%TAU-PI
        b = .928*v+.020*v*cos(a)
        p = self.shape(a,b,True)
        edge = g(near,.052)*smooth(.18,.36,v)
        roll = 23.4*v-1.61
        sweep = sin(roll)
        r = (6.+6*cos(17*a-2.3*v))*smooth(.30,.60,v)
        r += edge*(12+6*cos(near*105+roll)+12*sweep)
        p[:,:,0] += r*sin(a)
        p[:,:,2] += r*cos(a)
        p[:,:,1] += edge*(11*cos(roll)-5*cos(near*79))
        p[:,:,1] -= 38*smooth(.69,1,v)*g(near,.096)
        def fabric(n):
            d = n@SUN
            cv = cos(14*a+.42*sin(a*6-3*b)+.48*b)
            glint = .15*g(d-.83,.11)
            strength = .23+.61*smooth(-.8,.57,d)+.20*cv+glint
            strength -= .22*g(v-.07,.081)+.13*g(near-.038,.016)
            strength += .24*g(near,.063)
            c = mix('6a4964','fff7f1',strength)
            return c
        # Keep embroidery close to constant width along the exposed scallops.
        u = t+side*(.133*(.48-v))*sin(TAU*near)*g(near,.125)
        uv = np.stack([u,v],-1)
        grid(self.mantle,p,fabric,uv,'Orchid orphrey',seam=False,outline=(1.08,self.ink))
        self.over = p
        for j in [0,-1]:
            cord(self.trim,p[:,j],1.27,gold)
        cord(self.trim,p[-1],1.39,gold)

    def torso(self):
        art.bodice(self.ice)
        form = [(0,279,-7,26,26),(0,281,-6,38,29),(0,284,-5,58,34),
                (0,291,-4,77,38),(0,305,-2,83,41),(0,324,0,78,46),
                (0,343,0,71,49),(0,365,0,70,51),(0,388,0,72,53),
                (0,408,0,69,51),(0,432,0,62,47),(0,450,0,61,46),
                (0,464,0,66,49)]
        p = stack(form,steps=3,sides=72)
        x,y,z = p.transpose(2,0,1)
        a = np.broadcast_to(np.linspace(-PI,PI,73),x.shape)
        uv = np.stack([.5+a/TAU,(y-273)/191],-1)
        def silk(n):
            d = n@SUN
            seams = g(np.abs(a)-.63-.07*sin(y*.023),.041)
            pleats = .20*g(y-439,18)*smooth(.1,.93,cos(a*19+y*.06))
            light = .38+.6*smooth(-.76,.73,d)+.13*g(d-.87,.16)
            shadow = (.24*seams+pleats+.35*g(y-335,29)
                      +.34*g(x-45,18)*g(y-350,49)+.12*g(y-396,8))
            return mix('707496' if self.ice else '522b50','ffffff',light-shadow)
        grid(self.base,p,silk,uv,'Silk stomacher',seam=True,outline=(.95,self.ink))
        for s in [-1,1]:
            # Piped curved princess seams below the capelet or ruff.
            loc = np.arange(13,35)
            t = s*(.63+.09*sin(y[loc,0]*.023))
            seam = np.stack([(p[loc,54,0]+1.3)*sin(t),y[loc,0],
                             (p[loc,36,2]+1.3)*cos(t)],-1)
            cord(self.trim,seam,.91,silver if self.ice else ribbon)
        if self.ice:
            a,v = np.meshgrid(np.linspace(-PI,PI,89),np.linspace(0,1,8))
            point = 21*np.maximum(0,1-np.abs(a)*1.09)
            y = 438+24*v+point
            lift = smooth(448,482,y)
            p = np.stack([(65+16*lift)*sin(a),y,(50+14*lift)*cos(a)],-1)
            grid(self.belt,p,lambda n:mix(frost(n),'527d99',.24),seam=True)
            trim(self.belt,p[-1],2.,white)
            trim(self.belt,p[-2],.83,silver)
            trim(self.belt,p[0],.91,silver)
        else:
            self.sash()


    def gloves(self,spread=False):
        """Use the actual fingers as glove lasts. Keep the posed fingertips and
        finger gaps without changing the original character mesh or skin shader."""
        group = self.name+' | Kidskin gloves'+(' (fist)' if spread=='fist' else ' (spread)' if spread else '')
        names = (figure.HANDS,figure.ARMS,figure.LEGS)
        if any(name in PARTS for name in names):
            raise RuntimeError('Generate clothing separately from the portrait.')
        for s in [-1,1]:
            figure.limbs(s,spread)
        for name in names:
            model = PARTS.pop(name)
            if name==figure.LEGS:
                continue
            for p,n,_,uv,faces in model['Ink']:
                if name==figure.ARMS:
                    row = np.searchsorted(p[:,0,1],537)
                    p,n,uv = p[row:],n[row:],uv[row:]
                    offset = row*p.shape[1]
                    faces = faces[faces.min(1)>=offset]-offset
                    thickness = 1.4
                else:
                    thickness = 1.
                raised = p+thickness*n
                PARTS[group]['Ink'].append((raised,n,white(n),uv,faces))
                ink = np.broadcast_to([109.,102.,136.],p.shape)
                PARTS[group]['Contour'].append((raised+.55*n,-n,ink,uv,faces[:,::-1]))

    def sleeves(self):
        for s in [-1,1]:
            # Each sleeve follows a different forearm arc in the portrait.
            def reach(y):
                if s<0:
                    return np.interp(y,[486,530,545,558,574,590],[0,9,21,34,48,56])
                return np.interp(y,[486,530,558,574,590],[0,9,18,23,27])
            if self.ice:
                profile = [(77,291,-3,10,15),(79,310,-4,24,27),
                           (84,350,-4,22,24),(88,409,-7,20.5,21.5),
                           (94,443,-7,20,21),(97,451,-7,18,19),
                           (100,461,-5,20,21),(104,476,-2,19,21),
                           (108,486,0,19,20),(116,507,reach(507),17,18),
                           (125,532,reach(532),16,17)]
            else:
                profile = [(71,287,-3,7,11),(75,292,-3,19,17),(80,307,-4,26,27),
                           (82,327,-4,24,27),(84,357,-5,23,24),(88,398,-7,22,25),
                           (95,432,-8,24,27),(103,461,-5,27,30),
                           (114,488,0,30,33),(121,510,reach(510),32,32),
                           (127,526,reach(526),29,31),(130,538,reach(538),20,22),
                           (131,544,reach(544),16,16)]
            p = stack(profile,steps=3,sides=32)
            a = np.linspace(-PI,PI,33)[None]
            y = p[:,:,1]
            if self.ice:
                delta = (1.2*g(y-461,24)*cos(y*.42+3*a)
                         +.75*g(y-510,29)*sin(6*a+y*.06))
            else:
                delta = ((1.3+2.8*g(y-504,47)+1.3*g(y-316,22))*cos(8*a+.021*y)
                         +.74*cos(5*a-.063*y))
            p[:,:,0] = s*(p[:,:,0]+delta*sin(a))
            if not self.ice:
                p[:,:,0] += s*6.5*g(y-509,33)
            p[:,:,2] += delta*cos(a)
            def paint(n):
                c = self.paint(n)
                shade = .21*g(y-452,13)+.17*g(y-525,15)+.18*g(y-308,29)
                if self.ice:
                    shade += .43*g(y-395,25)
                else:
                    shade += .22*g(y-535,10)
                    c = mix(c,'c479a7',.16*g(n@SUN-.87,.14))
                    shade += .17
                return mix(c,self.ink,shade)
            grid(self.arms,p,paint,seam=True,flip=s<0,outline=(.91,self.ink))
            if self.ice:
                cuff = stack([(117*s,507,reach(507),21,23),
                              (119*s,514,reach(514),20,22),
                              (125*s,533,reach(533),20,21),
                              (132*s,553,reach(553),19,20),
                              (135*s,563,reach(563),19,20)],steps=3,sides=32)
                tilt = -s*6.1*sin(np.linspace(-PI,PI,33))
                cuff[:,:,2] += reach(cuff[:,:,1]+tilt)-reach(cuff[:,:,1])
                cuff[:,:,1] += tilt
                cuff[:,:,0] += s*.31*tilt
                grid(self.arms,cuff,white,seam=True,outline=(.82,IVORY_INK))
                trim(self.trim,cuff[0],2.35,white)
                trim(self.trim,cuff[-1],1.4,silver)
                trim(self.trim,cuff[2],1.,silver)
                for branch in range(6):
                    t = branch*PI/3
                    along = np.linspace(0,1,6)
                    u = sin(t)*along*.57
                    y = 535+11*along*cos(t)
                    q = np.stack([s*(125+(y-533)*.33)+20*sin(u),
                                  y,reach(y)+21.65*cos(u)],-1)
                    cord(self.trim,q,1.,silver)
                    bead(self.trim,q[-1],1.7,silver)
                    for side in [-1,1]:
                        r = q[3]+np.array([sin(t)*2+side*3*cos(t),cos(t)*2-side*3*sin(t),0])
                        r[2] += reach(r[1])-reach(q[3,1])
                        cord(self.trim,[q[3],r],.8,silver)
            else:
                cuff = stack([(134*s,536,reach(536),26,27),
                              (134*s,542,reach(542),22,22),
                              (134*s,552,reach(552),17,19)],steps=2,sides=28)
                grid(self.arms,cuff,plum,seam=True,outline=(.9,self.ink))
                trim(self.trim,cuff[1],1.62,gold)
                trim(self.trim,cuff[-1],1.54,gold)
                a,t = np.meshgrid(np.linspace(-PI,PI,61),np.linspace(0,1,7))
                r = 15+t*(12+2.8*cos(12*a))
                y = 550+t*(23+2.4*cos(12*a))
                q = np.stack([s*(133+.34*(y-552))+r*sin(a),y,reach(y)+(r+2)*cos(a)],-1)
                grid(self.trim,q,ivory,seam=True,outline=(.77,IVORY_INK))
                trim(self.trim,q[-1],1.12,ivory)
                trim(self.trim,q[-2],.75,ivory)

    def capeline(self):
        art.ermine()
        # A wrapped, front-opening cape. The center edges peel away from the clasp.
        t,v = np.meshgrid(np.linspace(0,1,153),np.linspace(0,1,25))
        a = PI*2*t
        cut = 1.12*smooth(.34,1.12,v)**.85
        a += cut*(1-2*t)
        profile = [(25,27,277),(47,34,280),(79,40,286),
                   (94,48,300),(104,53,318),(112,56,345),
                   (123,63,374),(135,70,401),(147,78,423)]
        w,d,y = np.moveaxis(spline(profile,0,np.linspace(0,1,len(profile)),v),-1,0)
        swell = 1.22*sin(11*a+.06*y)+1.32*sin(7*a)
        w += swell*v
        d += swell*v
        h = y+16*smooth(.53,1,v)*smooth(.15,-.92,cos(a))
        h += 8*g(np.minimum(t,1-t),.075)*g(v,.26)
        p = np.stack([w*sin(a),h,-6+5*v+d*cos(a)],-1)
        def velvet(n):
            d = n@SUN
            shade = .38+.61*smooth(-.65,.49,d)-.15*g(v-.55,.1)
            shade -= .18*g(t-.061,.044)*g(v-.48,.32)
            return mix('aaa0bb','ffffff',shade)
        grid(self.mantle,p,velvet,np.stack([t,v],-1),'Snow on ermine',outline=(1.,IVORY_INK))
        for i in [0,-1]:
            # Small puffs soften the cut edge where the two cape fronts part.
            path = spline(p[10:,i],45)
            lace(self.trim,path if i==0 else path[::-1],8.2,1.10,white)
            oval(self.trim,path[-1],(8.3,9.8,8.9),white,sides=12,steps=8)
        lace(self.trim,p[-1],9.5,1.09,white)
        collar = p[:13].copy()
        a = np.linspace(0,1,len(collar))[:,None]
        collar[:,:,[0,2]] *= 1.07
        collar[:,:,1] -= 2.3+5.8*sin(a*PI)**2
        grid(self.mantle,collar,white,outline=(1.1,IVORY_INK))
        lace(self.trim,collar[-1],6.7,1.12,white)
        trim(self.trim,collar[0],2.7,white)
        self.jewel(self.mantle,(0,319,60),18,True)

    def jewel(self,group,center,r,gilt):
        """Indigo oval with a beaded metal setting and twin painted highlights."""
        x,y,z = center
        metal = gold if gilt else silver
        for a in np.linspace(0,TAU,14,endpoint=False):
            px = x+r*.71*sin(a)
            py = y+r*.91*cos(a)
            bead(group,(px,py,z-1),r*.17,metal)
            bead(group,(px,py,z+r*.1),r*.106,white)
        oval(group,center,(r*.7,r*.93,r*.38),metal,(.75,'574763'),sides=16,steps=9)
        oval(group,(x,y,z+.28*r),(r*.51,r*.70,r*.35),
             sapphire,(.62,'233056'),sides=16,steps=9)
        for dx,dy,sz in [(-.135,-.24,.12),(.23,.25,.065)]:
            bead(group,(x+dx*r,y+dy*r,z+.6*r),sz*r,'faffff')
        bead(group,(x,y+1.18*r,z+1),.18*r,gold)
        oval(group,(x,y+1.62*r,z+1),(.19*r,.36*r,.20*r),sapphire,sides=9,steps=6)

    def snowpin(self):
        # The tiara sits against the tangent of the braid near the right temple.
        base = np.array([73.,128.,57.])
        u = unit(np.array([.78,0.,-.63]))
        v = np.array([0.,1.,0.])
        n = np.cross(u,v)
        for j in range(6):
            a = j*PI/3+.08
            forward = u*sin(a)+v*cos(a)
            across = u*cos(a)-v*sin(a)
            for is_ice in [False,True]:
                scale = .74 if is_ice else 1.
                length = 30 if j%3 else 36
                positions = np.array([.05,.63,1.0])
                width = np.array([.055,6.4,.055])
                t,b = np.meshgrid(np.linspace(-PI,PI,9),np.arange(3))
                p = (base+((.48+scale*(positions[b]-.48))*length)[...,None]*forward
                     +(scale*width[b]*sin(t))[...,None]*across
                     +(scale*.52*width[b]*cos(t)+(2.4 if is_ice else 0))[...,None]*n)
                grid(self.hair,p,glitter if is_ice else silver,seam=True,
                     outline=None if is_ice else (.88,'596385'))
            end = base+length*forward
            bead(self.hair,end,2.6,silver)
            for s in [-1,1]:
                p = base+forward*12+across*s*9
                bead(self.hair,p,2.8,white)
                bead(self.hair,p+forward*5+across*s*3,1.8,silver)
        self.jewel(self.hair,base+n*4,9.1,False)
        for j in range(2):
            top = base+u*(13+9*j)+v*14
            depth = 42-11*j
            end = top+np.array([2.,depth,4.])
            cord(self.hair,[top,end],.73,silver)
            for i in range(1,4):
                bead(self.hair,top+(end-top)*(i/4),2.3,white)
            oval(self.hair,end,(3.2,6.1,3.2),sapphire,(.65,'526183'),sides=9,steps=7)

    def bow_loop(self,group,center,axis,width,height,depth):
        """Folded taffeta loops with a visible inner lining and pinched root."""
        u = unit(np.array(axis,float))
        n = unit(np.cross(u,[0,1.,0.]))
        v = np.cross(n,u)
        a,t = np.meshgrid(np.linspace(-PI,PI,25),np.linspace(0,1,17))
        bulge = sin(PI*t)**.72
        def shape(k):
            x = width*t + height*t*(.17*sin(a)+.13*cos(a))
            y = height*k*(.31+.62*t+.33*bulge)*sin(a)
            z = depth*(k*(.4+.51*bulge+.38*t)*cos(a)+.27*bulge*cos(3*a))
            return center+x[...,None]*u+y[...,None]*v+z[...,None]*n
        p = shape(1)
        def satin_loop(normal):
            shade = .28*g(t,.24)+.34*g(a-.45,.24)+.24*g(a+.85,.29)
            c = mix(ribbon(normal),'eea7d2',.22*g(t-.74,.13))
            return mix(c,'35152d',shade)
        grid(group,p,satin_loop,outline=(.89,'37142c'),seam=True,flip=True)
        grid(group,shape(.84),'411932',seam=True)
        cord(group,p[-1],.96,ribbon)

    def sash(self):
        a,v = np.meshgrid(np.linspace(-PI,PI,81),np.linspace(0,1,14))
        y = 421+42*v+4*sin(2*a)*v
        fold = 1.2*cos(TAU*2.07*v+1.3*sin(a))+.65*cos(a*14)*v
        rad = 65+9*smooth(443,465,y)+fold
        p = np.stack([rad*sin(a),y,(rad-15)*cos(a)],-1)
        def satin_wrap(n):
            return mix(ribbon(n),'462036',.29*g(fold+1.2,.68))
        grid(self.belt,p,satin_wrap,seam=True,outline=(1.,self.ink))
        trim(self.belt,p[0],1.36,ribbon)
        trim(self.belt,p[-1],1.24,ribbon)
        for s in [-1,1]:
            # Long overlapping, bias-cut tails resting on the front panel.
            a,v = np.meshgrid(np.linspace(-1,1,13),np.linspace(0,1,26))
            length = 168 if s<0 else 221
            y = 454+v*length+(11*a*s+6*a*a)*v**3
            drape = 26+(8 if s<0 else 24)*v
            w = 12+13*v
            x = drape+s*(10+6*v)+a*w
            angle = np.arcsin(x/(70+.47*(y-454)))
            p = self.shape(angle,(y-454)/630,True)
            p[:,:,0] = x
            p[:,:,1] = y
            # Let the satin bridge the velvet waves, with the long end on top.
            silhouette = np.maximum(self.over[:,:13,2].max(1),self.over[:,-13:,2].max(1))
            height = self.over[:,0,1]
            bridge = np.interp(y,height,silhouette)
            p[:,:,2] = np.maximum(p[:,:,2]+7,bridge+5+5*v)
            p[:,:,2] += 7+3.1*sin(1.2*PI*a+v)+5.0*s
            def fold(n):
                return mix(ribbon(n),'4a1b3d',.24*g(a-.45,.22)+.38*g(v,.067))
            grid(self.belt,p,fold,outline=(.79,'40162c'))
            for j in [0,-1]:
                cord(self.belt,p[:,j],1.11,ribbon)
            cord(self.belt,p[-1],1.13,ribbon)
        self.bow_loop(self.belt,np.array([29,454,68]),[-1,.32,.08],45,24,10)
        self.bow_loop(self.belt,np.array([33,454,67]),[1,.28,-.67],47,24,10)
        oval(self.belt,(31,453,72),(12,15,11),ribbon,(.82,'371330'),sides=16,steps=8)

    def collar(self):
        # Gathered cream batiste over an ivory stand, with a scalloped edge.
        stand = stack([(0,262,-7,23.5,25),(0,268,-7,25,26),
                       (0,276,-6,31,29),(0,282,-5,42,34)],steps=2,sides=48)
        grid(self.trim,stand,ivory,seam=True,outline=(.79,IVORY_INK))
        trim(self.trim,stand[0],1.43,ivory)
        trim(self.trim,stand[-1],1.4,gold)
        a,t = np.meshgrid(np.linspace(-PI,PI,121),np.linspace(0,1,13))
        high = 55+9*cos(a)**2-27*sin(a)**2
        y = 279+t*high+t**3*(4*cos(14*a)+1.43*cos(48*a))
        shape = [(37,33),(61,37),(79,43),(85,46),(83,49),(78,54),(73,55)]
        w,d = np.moveaxis(spline(shape,0,[279,285,293,305,317,332,350],y),-1,0)
        pleat = 1.67*cos(24*a)*t+1.2*cos(a*14)
        p = np.stack([(w+pleat)*sin(a),y,-4+4*t+(d+pleat)*cos(a)],-1)
        def chiffon(n):
            return mix(ivory(n),'cd9589',.24*g(pleat+1.6,.91)+.18*g(t,.21)+.12)
        grid(self.trim,p,chiffon,seam=True,outline=(.83,IVORY_INK))
        trim(self.trim,p[-1],1.65,ivory)
        trim(self.trim,p[-3],.85,ivory)
        for k in range(0,120,5):
            line = p[3:-1,k].copy()
            line[:,2] *= 1.016
            line[:,0] *= 1.018
            cord(self.trim,line,.68,ivory)
        for s in [-1,1]:
            path = [(0,285,34),(12*s,287,37),(19*s,293,41),
                    (16*s,300,46),(6*s,295,47),(0,285,35)]
            cord(self.trim,spline(path,16),1.76,ivory,6)
            path = [(s*2,285,37),(s*6,297,46),(s*7,318,53),(s*14,327,54)]
            cord(self.trim,spline(path,13),1.21,ivory)
        bead(self.trim,(0,286,37),4.45,gold)

    def hairbow(self):
        c = np.array([82.,134.,-3.])
        self.bow_loop(self.hair,c,[.83,-.52,.01],34,17,10)
        self.bow_loop(self.hair,c,[-.66,.17,-.75],26,14,8)
        oval(self.hair,c,(9,10,8),ribbon,(.85,'391431'),sides=13,steps=7)
        for s in [-1,1]:
            a,v = np.meshgrid(np.linspace(-1,1,9),np.linspace(0,1,16))
            x = 83+v*(19+6*s)+9*sin(PI*v)+a*(8+6*v)
            y = 136+v*(62+12*s)+5*a*v-5*v**3*(1-np.abs(a))
            z = -6+4*cos(PI*a)-v*13+s*5+6*sin(PI*v)
            p = np.stack([x,y,z],-1)
            grid(self.hair,p,ribbon,outline=(.76,'351432'))
            grid(self.hair,p-[0,0,.64],'5b234a',flip=True)

    def build(self):
        if self.ice:
            self.gloves()
            self.gloves(True)
            self.gloves('fist')
        self.skirt()
        self.torso()
        with mesh_group(self.name+' | Sleeves'):
            self.sleeves()
        if self.ice:
            self.capeline()
            self.snowpin()
        else:
            self.collar()
            self.hairbow()


if __name__ == '__main__':
    from wardrobe import save_outfit
    name = sys.argv[1]
    Court(name).build()
    save_outfit(name)
