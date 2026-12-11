"""Swept hair locks with strand coordinates and painted anisotropic shine."""
import numpy as np

from mesh import PI, g, grid, mix, smooth, spline, texture, unit

FRINGE = '06 • Fringe'
FRAME = '07 • Face framing'
CROWN = '05 • Crown'
CASCADE = '08 • Waves'
PLAIT = '09 • Braid'
BOW = '10 • Bow'
FINE = '11 • Wisps'


def silk_paint():
    """UV follows the hair. A broad clear highlight breaks into individual fibres."""
    u,v = np.meshgrid(np.linspace(-PI,PI,1024),np.linspace(0,1,512))
    x = u+.016*np.sin(7*v+u*5)+.03*np.cos(5*v+u*2)
    wave = .38*np.sin(6*x+v*3)+.31*np.sin(25*x-v*2)+.14*np.cos(44*x)+.09*np.sin(80*x)
    fiber = .39*np.sin(94*x)+.26*np.cos(120*x+v*4)+.24*np.sin(30*x)+.11*np.cos(154*x+v*5)
    val = 1-.052*(.5+.5*wave)-.021*(.5+.5*fiber)
    val -= .102*(.5+.5*np.sin(12*x+3*v+wave))**12 * (.65+.35*np.cos(18*v+x))
    val -= .041*(.5+.5*np.sin(53*x+v))**12
    luster = g(v-.345-.021*wave-.028*np.cos(5*x),.049+.015*np.cos(8*x))
    shine = smooth(.26,.55,luster+.15*wave+.065*fiber)*smooth(-.85,.08,wave)
    val -= .094*g(v-.242,.076)
    val += .11*shine + .04*g(v-.35,.1)
    val += .02*np.sin(10*x+2*v)
    val = np.minimum(1,val)
    texture('Silver silk',np.stack([val*255,val*254,255*(.75*val+.25)],-1))


def sweep(name, a, sides=12, shade=0, print_range=(0,1), ink=1.35, ribbon=False):
    """Knot fields: middle xyz, half width, thickness radius, section heading in degrees."""
    center = a[:,:3]
    t = unit(np.gradient(center,axis=0))
    ang = np.deg2rad(a[:,5])
    right = np.stack([np.cos(ang),np.zeros_like(ang),-np.sin(ang)],1)
    out = unit(np.cross(right,t))
    right = np.cross(t,out)
    theta,along = np.meshgrid(np.linspace(-PI,PI,sides+1),np.linspace(0,1,len(a)))
    w,d = np.maximum(.13, a[:,3:5].T)
    p = (center[:,None,:] + right[:,None,:]*(w[:,None]*np.sin(theta))[...,None]
         + out[:,None,:]*(d[:,None]*np.cos(theta))[...,None])
    uv = np.stack((theta/(2*PI)+.5, np.interp(along,[0,1], print_range)), -1)
    def painted(n):
        lambert = n@unit(np.array([.37,-.77,.50]))
        if ribbon:
            col = mix('187281','3bd1ce',smooth(-.43,.45,lambert))
            col = mix(col,'94f9ee',.78*smooth(.48,1,lambert))
            return mix(col,'207586',.27*g(along-.18,.12))
        # Soft lavender half-tones, ivory lights, darker inner locks.
        h = uv[:,:,1]
        band = .5+.27*np.cos(13*theta)+.23*np.cos(7*theta+3*along)
        highlight = g(h-.34-.023*np.sin(6*theta),.062)*(.52+.48*band)
        light = .41+.33*lambert+.09*smooth(-10,-289,p[:,:,1])-shade
        light += .075*smooth(.66,.87,lambert) + .073*np.cos(theta*2)
        light += .18*highlight+.088*g(h-.73,.073)*band
        light -= .17*g(p[:,:,1]+301,44)
        light -= .10*g(p[:,:,1]+339,42)*g(p[:,:,0],22)
        light += .09*g(p[:,:,1]+210,37)*band
        light -= .13*smooth(.45,.99,np.sin(theta)**2)*smooth(.45,1,n[:,:,2])
        light -= .13*smooth(.82,1,np.abs(np.sin(theta)))
        if name==PLAIT:
            light -= .12+.11*np.sin(theta)**2
        if name==CASCADE:
            light += .20*smooth(-.28,-.96,n[:,:,2])
            light -= .12*smooth(-40,-175,p[:,:,2])*smooth(-.3,.6,n[:,:,2])
        light -= .16*smooth(-15,154,p[:,:,1])*smooth(50,-140,p[:,:,2])
        light -= .23*g(p[:,:,1]-173,97)*smooth(-120,-232,p[:,:,2])*smooth(-.2,.6,n[:,:,2])
        light += .11*smooth(250,600,p[:,:,1])
        light -= .12*(1-smooth(0,.19,along))
        col = mix('827b9d','e0dbea',smooth(-.16,.58,light))
        col = mix(col,'fffbf2',smooth(.49,.93,light))
        return mix(col,'ffffff',smooth(.21,.7,highlight)*.79)
    thick = 1.37*ink*np.minimum(1,w[:,None]*.22)
    grid(name,p,painted,uv,'Satin' if ribbon else 'Silver silk',True,
         (thick,'174956' if ribbon else '5e526e') if ink else None)


def lock(name,knots,*,steps=4,sides=12,**kwargs):
    a = spline(knots, (len(knots)-1)*steps+1)
    sweep(name,a,sides,**kwargs)


def dome():
    # Layers over the part deliberately intersect the cap so no gaps reveal scalp.
    theta,t = np.meshgrid(np.linspace(-PI,PI,57),np.linspace(.001,1,23))
    phi = t*(1.13+.85*smooth(.52,2.58,np.abs(theta)))
    p = np.stack([209*np.sin(phi)*np.sin(theta), -44-304*np.cos(phi),
                  -28+256*np.sin(phi)*np.cos(theta)],-1)
    uv = np.stack((.5+theta/(2*PI),t),-1)
    grid(CROWN,p,lambda n:mix('9487a8','f4edf2',smooth(-.8,.76,n@np.array([.22,-.8,.55]))),
         uv,'Silver silk',True)
    # A few slim raised streaks break the round contour at the parting.
    for s in [-1,1]:
        lock(FINE,[(8,-345,19,1,1,0),(39*s,-352,70,10,7,12*s),
                   (92*s,-327,108,11,6,28*s),(146*s,-276,118,9,6,39*s),
                   (190*s,-193,117,4,3,50*s),(215*s,-126,105,.2,.2,53*s)],
             steps=5,sides=8,ink=.85,print_range=(.03,.49))


def fringe():
    # Distinct outer crescents, an asymmetric centre point, and narrow split tips.
    lock(FRINGE,[
        (10,-344,-41,1,2,0),(-27,-344,50,46,15,-10),(-76,-316,109,61,22,-24),
        (-108,-264,156,62,27,-36),(-140,-189,183,48,24,-38),
        (-153,-115,179,39,21,-42),(-169,-60,150,24,15,-54),(-167,-18,137,.3,.4,-54)])
    lock(FRINGE,[
        (9,-338,-32,3,4,0),(-11,-337,91,41,20,-3),(-41,-297,165,40,19,-11),
        (-74,-234,203,38,25,-22),(-101,-169,216,25,18,-29),
        (-117,-110,204,10,9,-29),(-110,-51,189,.3,.3,-25)],print_range=(.01,.82))
    lock(FRINGE,[
        (5,-340,-51,1,1,5),(49,-342,43,49,19,22),(82,-306,114,64,28,31),
        (111,-251,164,59,21,36),(127,-163,185,50,21,43),
        (142,-93,170,33,17,40),(164,-26,140,.5,.35,50)])
    lock(FRINGE,[
        (8,-348,14,2,3,0),(26,-342,76,43,16,12),(52,-309,149,48,20,14),
        (79,-241,195,45,21,20),(104,-170,205,33,20,26),
        (126,-102,192,16,11,32),(156,-53,164,.3,.3,44)],print_range=(0,.96))
    lock(FRINGE,[
        (10,-346,-32,2,2,0),(-14,-343,69,45,19,-6),(-26,-304,153,56,23,-5),
        (-30,-238,211,56,23,-5),(-36,-171,231,48,22,-5),
        (-24,-105,232,36,19,-3),(-3,-57,220,19,12,0),(32,-17,202,.3,.4,5)])
    lock(FRINGE,[
        (15,-337,0,2,1,0),(17,-330,112,32,15,5),(20,-284,182,39,20,6),
        (28,-212,230,34,17,6),(36,-147,238,22,11,10),
        (36,-92,222,10,7,12),(27,-37,207,.2,.4,14)],print_range=(-.05,1))
    for coords in [
        [(-45,-248,207,2,1,-15),(-67,-197,235,14,7,-16),(-71,-126,233,10,6,-20),
         (-59,-73,221,7,4,-16),(-35,-28,198,.3,.2,-14)],
        [(15,-235,228,3,2,10),(16,-151,251,10,4,12),(12,-96,246,9,4,0),
         (0,-56,224,5,3,0),(-22,-19,196,.25,.25,-7)],
        [(-11,-301,155,2,1,-6),(-29,-262,222,7,6,-8),(-22,-195,258,7,6,-2),
         (-5,-145,262,5,5,3),(35,-100,240,.25,.25,12)],
        [(65,-235,202,2,1,17),(74,-156,235,12,6,22),(91,-91,206,6,4,29),
         (119,-47,177,.25,.25,30)]
    ]:
        lock(FRINGE,coords,steps=5,sides=8,ink=.82,print_range=(.26,1))


def temples():
    lock(FRAME,[
        (14,-346,-60,1,1,0),(-52,-342,28,43,18,-16),(-107,-306,95,55,27,-29),
        (-154,-249,133,53,25,-39),(-190,-153,138,53,30,-52),
        (-202,-57,130,44,28,-52),(-189,9,139,37,23,-48),
        (-159,45,152,20,12,-34),(-119,69,153,.2,.3,-27)],steps=5,print_range=(.03,1))
    lock(FRAME,[
        (9,-345,-36,2,2,0),(61,-340,49,49,17,19),(115,-304,105,52,21,36),
        (158,-230,148,48,26,49),(186,-143,157,44,25,51),
        (201,-54,126,42,22,55),(196,37,107,36,23,54),
        (165,111,99,30,19,46),(124,181,133,20,14,21),
        (111,244,184,12,8,-22),(137,274,205,.3,.3,-33)],steps=5,print_range=(.04,1.31))
    for path in [
        [(-61,-323,44,1,1,-25),(-128,-287,100,21,14,-35),(-186,-197,149,19,14,-42),
         (-202,-107,164,16,11,-49),(-194,-14,163,12,8,-53),(-168,40,151,.35,.4,-50)],
        [(145,-235,135,1,1,36),(166,-161,169,26,12,46),(177,-69,154,21,12,45),
         (173,0,133,17,9,43),(151,52,128,10,8,34),(108,85,142,.25,.2,29)],
        [(-193,-65,57,1,1,-50),(-189,61,72,23,17,-39),(-188,144,110,21,15,-35),
         (-163,211,138,19,13,-11),(-124,254,161,14,10,20),
         (-118,296,175,10,7,21),(-145,345,177,8,6,-7),(-137,374,179,.3,.3,-28)]
    ]:
        lock(FRAME,path,sides=10,ink=1.1,print_range=(.12,1))
    # Flyaways lift away from the silhouette at the temples.
    for path in [
        [(-70,-312,50,1,1,-28),(-175,-253,101,9,7,-54),(-240,-132,84,10,7,-64),
         (-263,-26,89,6,4,-56),(-258,18,103,3,2,-52),(-243,39,126,.2,.2,-49)],
        [(36,-316,113,1,1,5),(108,-308,130,6,5,22),(186,-221,137,8,5,42),
         (214,-116,123,4,3,45),(194,-40,110,.2,.2,45)],
        [(-181,-174,154,1,1,-32),(-176,-97,175,5,4,-31),(-171,-16,174,4,3,-24),
         (-142,44,169,.25,.25,-22)]
    ]:
        lock(FINE,path,sides=8,steps=6,ink=.75)


def waves():
    # Narrow nape layer bridges the part, even at grazing views.
    lock(CASCADE,[(0,4,-241,2,2,180),(11,100,-249,65,21,180),
                  (2,177,-259,63,24,182),(-29,270,-290,51,27,175),
                  (6,360,-301,41,20,171),(39,468,-289,.3,.3,170)],shade=.14)
    for sign in [-1,1]:
        for j, angle in enumerate([70,91,112,134,156,178]):
            if j==5 and sign==-1:
                continue
            # Meridians start at the central part, separate into S-locks and taper.
            knots = []
            for y,rad,drift,w,d in [
                (-347, .015,0,3,3), (-339,.31,0,32,17), (-303,.60,0,51,25),
                (-237,.82,0,57,27),(-137,.96,0,61,28),(-28,1,0,61,33),
                (83,1.02,1,60,37),(193,1.1,2,64,39),(281,1.28,6,62,35),
                (359,1.32,8,58,30),(448,1.24,7,51,28),(524,1.32,6,39,23),
                (592,1.31,8,26,17),(648,1.19,12,.25,.25)]:
                tail = smooth(20,340,y)
                a = np.deg2rad(angle+drift)
                phase = .016*y+.74*j+sign*.62
                sx = 218*np.sin(a)*rad + (32*np.cos(phase)+5*j)*tail
                z = 263*np.cos(a)*rad-32 + 24*np.sin(phase)*tail
                h = y + tail*(35*np.sin(2*j+sign)+10*np.cos(phase))
                width = w + (16*g(y-175,112) if j==5 else 0)
                knots.append((sign*sx,h,z,width,d,sign*(angle+drift+26*tail*np.sin(phase))))
            lock(CASCADE,knots,steps=3,sides=12,shade=.065 if j<2 else .085,
                 print_range=(.185+.012*np.cos(j),1.08),ink=1.43)
        # Long outer curls and the lighter ribbon of hair on the leading edge.
        for k,path in enumerate([
            [(89,-307,15,1,1,30),(168,-244,44,36,18,61),(212,-127,53,43,24,70),
             (220,19,48,51,25,77),(239,140,49,51,29,60),(287,251,66,47,28,42),
             (364,345,62,45,24,17),(383,404,46,36,21,-14),(346,494,11,29,19,-32),
             (355,550,-8,22,13,-2),(392,607,-19,14,10,32),(374,645,-33,.3,.3,41)],
            [(187,-61,57,1,1,62),(217,92,64,33,24,49),(242,187,88,41,28,39),
             (299,274,93,34,20,19),(370,348,90,25,15,0),(383,398,86,16,10,-16),
             (363,446,85,9,6,-22),(371,506,68,6,4,2),(410,531,54,3,2,15),(431,508,45,.3,.3,25)],
            [(199,-160,-7,1,1,73),(236,-35,8,8,7,62),(263,84,-7,8,6,48),
             (329,189,-33,7,6,35),(344,269,-28,5,4,23),(314,302,7,.3,.3,25)],
            [(198,62,16,1,1,60),(219,185,42,28,18,49),(239,261,49,33,18,37),
             (298,350,48,36,22,13),(300,425,71,33,20,-24),(281,506,83,26,17,-9),
             (314,583,63,21,14,34),(302,657,32,11,8,49),(261,663,27,.25,.25,51)]
        ]):
            knots = [(sign*(x+(8*np.sin(.023*y) if sign==-1 else 0)),y+sign*10*smooth(100,500,y),
                      z,w,d,sign*angle) for x,y,z,w,d,angle in path]
            lock(CASCADE if k!=2 else FINE,knots,sides=12 if k!=2 else 8,
                 print_range=[(.19,1),(.05,.82),(0,1),(.09,.94)][k],ink=1.25 if k!=2 else .8)


def weave():
    # Swept-back twisted temple section converges behind the right ear.
    for i in range(3):
        lock(PLAIT,[
            (76,-300,52,1,1,30),(152,-259+23*i,95,25,15,44),
            (205,-185+29*i,101,30-i*2,19,61),(228,-125+30*i,83,27,17,73),
            (246,-73+26*i,38,24,16,88),(244,-59+27*i,-20,22,14,102),
            (212,-50+29*i,-53,1,1,111)],steps=4, ink=1.2,print_range=(.14,1))
    # Each physical strand travels through a figure eight as the braid comes forward.
    core = spline([
        (218,-74,-46,8,11),(229,22,2,28,22),(205,108,76,34,26),
        (180,193,150,36,24),(149,258,200,34,22),(137,322,226,31,20),
        (125,378,244,25,17),(119,413,247,5,9)
    ],80)
    for i in range(3):
        t = np.linspace(0,1,len(core))
        phase = (1.84*t+.81*t**2)*2*PI + 2*PI*i/3
        x,y,z,rx,w = core.T
        twist = .81*(1-smooth(0,.52,t))
        lateral,depth = rx*np.sin(phase), -rx*.66*np.sin(phase*2)
        a = np.stack([x+lateral*np.cos(twist)+depth*np.sin(twist),y,
                      z+depth*np.cos(twist)-lateral*np.sin(twist),
                      w*1.24,w*1.08,26*np.cos(phase*2)+np.degrees(twist)],-1)
        sweep(PLAIT,a,12,shade=-.01,print_range=(.01,.81),ink=1.72)
    for path in [
        [(121,402,246,2,2,0),(122,430,250,17,13,0),(115,469,256,25,17,10),
         (111,514,257,20,12,15),(125,568,243,10,7,18),(100,603,236,.3,.3,24)],
        [(117,411,244,2,2,0),(135,446,242,17,13,14),(143,495,240,19,12,32),
         (140,548,231,10,7,9),(158,574,219,.25,.25,-16)],
        [(118,412,248,2,2,0),(99,452,250,16,12,-24),(88,494,246,10,8,-37),
         (99,544,233,.25,.25,-19)]
    ]:
        lock(PLAIT,path,shade=-.04,ink=1.1)
    for s in [-1,1]:
        # Flattened, folded loops with the cut ends tucked under the central knot.
        u,v = np.meshgrid(np.linspace(-1,1,9),np.linspace(0,2*PI,21))
        f = .5-.5*np.cos(v)
        x = 119+s*(6+55*f-7*f*u+4*np.sin(v))
        y = 416+12*f + (8+14*f)*u - 5*np.sin(v)
        z = 257+15*np.sin(v)+3*np.cos(u*PI*1.8)*np.sin(v)
        col = mix('166476','53dcda', smooth(-.05,.94,np.sin(v)))
        col = mix(col,'118493',g(u+.11,.22)*g(f-.19,.29)*.74)
        col = mix(col,'a7fffa',.48*g(f-.63,.1)*g(u+.51,.4))
        col = mix(col,'215565',.85*smooth(.8,1,np.abs(u)))
        p = np.stack([x,y,z],-1)
        grid(BOW,p,col,paint='Satin',flip=s>0,outline=(1.65,'194f5c'))
        # A small inset keeps the inside of each folded loop distinct.
        inner = p.copy()
        inner[:,:,2] -= 2.3*np.sin(v)
        inner[:,:,0] -= 1.4*s*(2*f-1)
        grid(BOW,inner,mix('176879','28959f',f),paint='Satin',flip=s<0)
        lock(BOW,[(119,418,260,6,3,0),(119+23*s,448,251,12,4,5*s),
                  (119+38*s,482,253,14,4,20*s),(119+48*s,515,260,14,4,33*s),
                  (119+52*s,527,264,14,4,41*s),
                  (119+52.3*s,527.8,264,.3,.3,41*s)],steps=3,sides=8,ribbon=True,ink=1.5)
    lock(BOW,[(119,403,268,1,1,0),(119,405,268,12,9,0),(119,416,268,13,11,0),
              (119,426,268,10,9,0),(119,427,268,.3,.5,0)],ribbon=True,ink=1.6)


def make_hair():
    silk_paint()
    dome()
    waves()
    fringe()
    temples()
    weave()
