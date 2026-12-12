"""A daisy-chain pinafore, poplin blouse and gathered flounce for Princess.

The fabrics are woven and embroidered in UV space here and embedded in the GLB.
Run from the Princess directory using python -B tools/meadow.py.
"""
import numpy as np

from figure import SUN, oval, pipe, stack
from mesh import PI, g, grid, mix, smooth, spline, texture, unit

SHIRT = 'Meadow | Poplin blouse'
BIB = 'Meadow | Buttercup pinafore'
SKIRT = 'Meadow | Honey gingham'
HEM = 'Meadow | Daisy-chain flounce'
BOW = 'Meadow | Garden ribbons'
POCKET = 'Meadow | Picking pocket'
WHITE = '766274'
OCHRE = '8c4e32'
GREEN = '254d4c'


def poplin(n):
    l = n@SUN
    c = mix('a39aaa', 'f8e9d6', smooth(-.73,.23,l))
    return mix(c, 'fffef4', smooth(.15,.74,l))


def butter(n):
    l = n@SUN
    c = mix('ab5935','f7ac38',smooth(-.65,.18,l))
    return mix(c,'ffdf75',smooth(.1,.79,l))


def sage(n):
    l = n@SUN
    c = mix('235054','439586',smooth(-.76,.1,l))
    return mix(c,'8ed3ab',smooth(.15,.87,l))


def edge(group, path, radius, paint, guide=(0,1,0)):
    pipe(group, [(*p,radius) for p in path], paint, sides=5, steps=1, guide=guide)


def daisy(group, center, scale, yaw=0):
    """Cupped petals on a raised honey-coloured heart."""
    axis = np.array([np.sin(yaw),0,np.cos(yaw)])
    across = np.array([np.cos(yaw),0,-np.sin(yaw)])
    down = np.array([0,1,0])
    for a in np.linspace(0,2*PI,9,endpoint=False):
        v = down*np.cos(a)+across*np.sin(a)
        h = across*np.cos(a)-down*np.sin(a)
        t,j = np.meshgrid(np.linspace(-PI,PI,7),np.linspace(-1.56,1.56,6))
        along = .6+.423*np.sin(j)
        tip = .13*along**2+.16*np.cos(t)*np.cos(j)
        width = (.216+.056*np.sin(j))*np.sin(t)*np.cos(j)
        p = center+scale*(v*along[...,None]+h*width[...,None]+axis*tip[...,None])
        grid(group,p,poplin,outline=(.32,WHITE),seam=True)
    oval(group,center+axis*(.22*scale),scale*np.array([.36,.36,.34]),butter,
         (.45,OCHRE),sides=10,steps=6)


def fabrics():
    # Each yarn alternates with the unbleached ground of the cloth.
    a,b = np.meshgrid(np.linspace(-PI,PI,1537),np.linspace(0,1,769))
    x,y = 24*a, 2*PI*8*b
    warp = smooth(-.081,.081,np.cos(x))
    weft = smooth(-.081,.081,np.cos(y))
    c = mix('fff0ba','ffce59',(warp+weft)*.5)
    c = mix(c,'efa237',warp*weft)
    c = mix(c,'fffae7',.32*(g(np.cos(x)-.43,.064)+g(np.cos(y)-.43,.062)))
    texture('Honey check',c)

    # Repeat a single illustrated garland around the hem. The twisted vine
    # passes behind the flowers, so the front and rear seams are continuous.
    x,y = np.meshgrid(np.linspace(-.5,.5,192,endpoint=False),np.linspace(-.5,.5,160))
    c = mix('f2aa35','ffcf58',.73+.26*np.cos(2*PI*y))

    def paint(ink,weight):
        nonlocal c
        c = mix(c,ink,np.clip(weight,0,1))

    def ellipse(dx,dy,angle,w,h,ink):
        sn,cs = np.sin(angle),np.cos(angle)
        r = np.hypot(((x-dx)*cs+(y-dy)*sn)/w,((y-dy)*cs-(x-dx)*sn)/h)
        paint(ink,smooth(1.08,.91,r))

    for edge_y,rad,col in [(.44,.042,'528f76'),(.373,.017,'fff8dc'),(.46,.009,'badca0')]:
        paint(col,smooth(rad+.006,rad-.006,np.abs(np.abs(y)-edge_y)))
    paint('63875a',g(y-.094*np.sin(2*PI*x),.02))
    for sign in (-1,1):
        for v in (-1,1):
            ellipse(.326*sign,.081*sign+.066*v,.64*sign*v,.112,.044,
                    '417961' if v>0 else '6f9e62')
            ellipse(.319*sign,.081*sign+.061*v,.64*sign*v,.091,.008,'b7cf7a')
        ellipse(.389*sign,-.144*sign,0,.024,.026,'fff3d8')
        ellipse(.277*sign,-.215*sign,0,.015,.017,'fff3d8')
    for a in np.linspace(0,2*PI,10,endpoint=False):
        x0,y0 = .135*np.sin(a),.15*np.cos(a)
        ellipse(x0,y0+.01,PI/2-a,.109,.053,'c4873d')
        ellipse(x0,y0,PI/2-a,.105,.05,'fffdf3')
    ellipse(0,0,0,.085,.096,'ba682c')
    ellipse(0,-.007,0,.069,.078,'fca824')
    ellipse(.02,-.029,0,.035,.028,'ffe277')
    texture('Daisy chain',np.tile(c,(1,20,1)))


def blouse():
    # Gathered at the neckline and tucked under the upper edge of the bib.
    shell = [(0,269,-7,23,23),(0,275,-6,28,26),(0,280,-5,49,33),
             (0,287,-4,72,37),(0,299,-3,84,42),(0,313,-2,83,44),
             (0,329,-1,73,45),(0,351,0,68,46),(0,378,0,70,51),(0,408,0,65,48)]
    p = stack(shell,sides=80)
    t = np.linspace(-PI,PI,p.shape[1])
    x,y,z = p.transpose(2,0,1)
    crease = np.cos(20*t+.047*y+np.sin(6*t))
    x *= 1-.072*smooth(354,378,y)*smooth(.72,1,np.abs(np.sin(t)))
    z += 1.23*crease*np.cos(t)*g(y-329,37)

    def tone(n):
        shade = .17*g(y-285,27)+.34*g(y-345,7)+.19*g(y-322,31)*g(x-42,17)
        shade += .29*g(np.abs(x)-49,14)+.2*g(x,19)*g(y-320,23)+.08*crease
        return mix(poplin(n),'92798b',np.clip(shade,0,.65))
    grid(SHIRT,p,tone,seam=True,outline=(.8,WHITE))

    for s in (-1,1):
        # A soft puff over the shoulder rolls into a banded sleeve.
        sleeve = 'Meadow | Sleeves'
        p = stack([(72,283,-3,3,4),(79,284,-3,15,16),(84,292,-3,23,25),
                   (85,307,-4,29,31),(87,328,-4,31,33),(87,345,-4,29,30),
                   (86,354,-4,25,26),(85,359,-4,20.5,21.5)],sides=48)
        t = np.linspace(-PI,PI,49)
        y = p[...,1]
        ripple = np.cos(11*t+.047*y+.5*np.sin(4*t))
        a = (.6+1.27*g(y-354,11)+1.55*g(y-292,11))*ripple*smooth(359,354,y)
        p[...,0] = s*(p[...,0]+a*np.sin(t))
        p[...,2] += a*np.cos(t)

        def shade(n):
            shadow = .26*g(y-360,9)+.38*g(y-290,15)+.18*smooth(.1,-.93,ripple)
            shadow += .3*g(np.abs(p[...,0])-66,14)
            return mix(poplin(n),'8f7481',np.minimum(.64,shadow))
        grid(sleeve,p,shade,seam=True,flip=s<0,outline=(.81,WHITE))
        p = stack([(85,356,-4,22,23),(85,358,-4,23,24),(85,367,-4,23,24),
                   (85,370,-4,21,22)],steps=2,sides=32)
        p[...,0] *= s
        grid(sleeve,p,sage,seam=True,flip=s<0,outline=(.74,GREEN))
        for row in (2,-3):
            edge(sleeve,p[row],.57,'f5db81')
        a,v = np.meshgrid(np.linspace(-PI,PI,73),np.linspace(0,1,5))
        w = 21+5*v+v*2*np.cos(14*a)
        p = np.stack([s*(85+w*np.sin(a)),367+13*v+1.6*v*np.cos(14*a),
                      -4+(w+1)*np.cos(a)],-1)
        grid(sleeve,p,poplin,seam=True,flip=s<0,outline=(.59,WHITE))
        daisy(sleeve,np.array([s*96,363,17]),6,s*.51)

    # Both halves of the rounded collar share the profile of the blouse.
    for s in (-1,1):
        a,v = np.meshgrid(np.linspace(0,PI,35),np.linspace(0,1,13))
        outer = 336-56*smooth(.31,.84,np.sin(a))-19*g(a,.19)
        outer -= 12*smooth(.4,-.82,np.cos(a))*(1-smooth(.31,.84,np.sin(a)))
        y = 270+(outer-270)*v
        _,_,cz,w,d = np.moveaxis(spline(shell,0,[q[1] for q in shell],y),-1,0)
        angle = a + (.15*g(a,.26)*v**4)
        p = np.stack([s*(w+3)*np.sin(angle),y-1.4,
                      cz+(d+4+1.5*v)*np.cos(angle)],-1)
        grid(SHIRT,p,lambda n:mix(poplin(n),'fffdef',.46),flip=s<0,outline=(.67,WHITE))
        edge(SHIRT,p[0],1.,'cf9444')
        edge(SHIRT,p[1],.74,'e9bb57')
        edge(SHIRT,p[-1],1.25,sage)
        edge(SHIRT,p[-2],.5,'d89e46')


def bodice():
    a,v = np.meshgrid(np.linspace(-PI,PI,81),np.linspace(0,1,21))
    sn,cs = np.sin(a),np.cos(a)
    # The bib curves down to the armhole and follows the gathered waist.
    top = 348+38*smooth(.33,1,np.abs(sn))+5*np.cos(2*a)
    y = top+(456-top)*v
    w,d = np.moveaxis(spline([(74,52),(75,57),(73,55),(66,49),(65,49)],0,
                             [346,384,401,435,456],y),-1,0)
    w -= 8.3*smooth(.76,1,np.abs(sn))*g(y-382,32)
    tuck = 1.3*g(y-448,22)*np.cos(17*a+.062*y)
    p = np.stack([(w+tuck)*sn,y,(d+tuck)*cs],-1)
    def tone(n):
        shade = .21*g(y-444,9)+.19*g(v,.15)+.29*g(a-.63,.22)*g(y-378,33)
        shade += .39*g(a,.09)*(g(y-376,6)+g(y-401,6)+g(y-426,6))
        shade += .18*g(np.abs(a)-.67,.067)+.31*g(np.abs(sn)-1,.072)
        return mix(butter(n),'995332',np.minimum(.76,shade))
    grid(BIB,p,tone,seam=True,outline=(.85,OCHRE))
    edge(BIB,p[0],1.72,poplin)
    edge(BIB,p[1],.7,'ba722d')
    for s in (-1,1):
        edge(BIB,p[:,40+s*8],.72,'ffdc77',guide=(1,0,0))
    # Three porcelain buttons with a gold bezel and green thread.
    for y,z in ((373,57),(398,56),(423,52)):
        oval(BIB,(0,y,z),(4.5,4.5,2.3),butter,(.58,OCHRE),sides=10,steps=6)
        oval(BIB,(0,y,z+1.6),(3.8,3.8,1.58),poplin,(.32,'b3773f'),sides=10,steps=6)
        edge(BIB,[(-1.5,y,z+3),(1.5,y,z+3)],.63,sage)
    for s in (-1,1):
        u,v = np.meshgrid(np.linspace(-1,1,7),np.linspace(0,1,36))
        path = spline([(40,365,51),(44,340,46),(48,315,42),(52,293,35),
                       (52,282,24),(51,277,9),(51,277,-9),(52,283,-28),
                       (51,296,-41),(48,326,-42),(41,367,-51)],len(v))
        p = np.broadcast_to(path[:,None,:],(*v.shape,3)).copy()
        p[...,0] = s*(p[...,0]+u*8.1)
        p[...,2] += np.cos(PI*v)*(-3*u+1.5*(1-u*u))
        grid(BIB,p,butter,flip=s>0,outline=(.84,OCHRE))
        for j in (1,-2):
            edge(BIB,p[:,j],.64,'fff2bf',guide=(1,0,0))
        daisy(BIB,np.array([s*41,360,54]),9.3,s*.42)
    # Fold the grosgrain bow back on itself and pinch the loops at the knot.
    for s in (-1,1):
        u,v = np.meshgrid(np.linspace(0,1,19),np.linspace(-1,1,9))
        path = spline([(2,314,55,5),(14,312,58,9),(26,311,57,12),
                       (29,312,52,11),(24,313,49,9),(12,315,50,7),(3,314,52,4)],19)
        x,y,z,w = path.T
        p = np.stack([s*(x-v*1.58*u),y+v*w,
                      z-2.2*np.cos(v*PI)*g(u-.16,.22)+.8*np.cos(PI*v)],-1)
        grid(BOW,p,sage,flip=s<0,outline=(.63,GREEN))
        for j in (1,-2):
            edge(BOW,p[j],.48,'a4d6a7')
        pipe(BOW,[(0,314,52,2,2),(s*8,327,55,5,1.8),(s*12,342,56,5,2),
                  (s*18,352+(s*4),58,6,1.8)],sage,(.68,GREEN))
    daisy(BOW,np.array([0,314,59]),11.8)


def sweep(a,h):
    """Common pleats for the skirt, the flounce and the applied pocket."""
    w,d = np.moveaxis(spline([(65,47),(73,54),(88,69),(108,85),(124,98),
                              (141,113),(166,136),(192,156),(209,170),(219,175)],0,
                             [448,467,500,540,578,622,676,723,755,781],h),-1,0)
    sn,cs = np.sin(a),np.cos(a)
    edge = smooth(480,750,h)
    wave = 15*a+.57*np.sin(4*a-h*.008)+.33*np.cos(7*a+h*.007)+.002*h
    fold = np.cos(wave)+.28*np.cos(2*wave-.62)+.29*np.sin(8*a)
    size = 2.7+6*edge+3*g(h-468,30)
    pinch = g(a+1.04,.19)*g(h-624,13)
    pull = g(a+1.04,.39)*g(h-631,51)
    depth = size*fold-4.2*pull*np.cos((h-624)*.17+(a+1.04)*5)
    # Keep the narrow space between each wrist and the cloth open.
    room = g(np.abs(sn)-1,.13)*smooth(670,628,h)*smooth(460,486,h)
    depth *= (1-.75*room)*smooth(460,482,h)
    y = h+edge*(-13*sn**2+7*sn+4*np.cos(5*a+.5)+1.8*np.cos(wave))-9*pull
    y += smooth(735,755,h)*3.5*np.cos(20*a)
    wrist = g(a+1.09,.32)*g(h-604,17)
    x = (w+depth-room*3.4)*sn-4*edge-12*pull-11*pinch+8*wrist
    z = (d+depth)*cs-3*edge+8*pull+4*pinch
    return np.stack([x,y,z],-1), fold


def skirt():
    a,h = np.meshgrid(np.linspace(-PI,PI,181),
                      np.r_[np.linspace(448,691,40,endpoint=False),np.linspace(691,755,13)])
    p,fold = sweep(a,h)
    def shade(n):
        shade = .28*smooth(.22,-1.1,fold)+.45*g(h-452,18)
        shade += .13*g(h-475,35)*smooth(.1,.75,np.cos(26*a+.7*np.sin(5*a)))
        shade += .32*g(a+1.05,.24)*g(h-625,17)+.2*g(np.abs(a)-1.23,.4)*g(h-513,73)
        shade += .47*g(a+.59,.32)*g(h-558,39)
        shade += .23*g(np.abs(a)-PI,.64)*g(h-495,55)
        color = mix('ba8092','fff9ee',smooth(-.76,.43,n@SUN))
        color = mix(color,'ffffff',smooth(.17,.84,n@SUN))
        return mix(color,'914d54',np.minimum(.74,shade))
    c = shade(unit(np.cross(np.gradient(p,axis=1),np.gradient(p,axis=0))))
    u = .5+a/(2*PI)
    uv = np.stack([u,(h-448)/243],-1)
    grid(SKIRT,p[:41],c[:41],uv[:41],'Honey check',seam=True,outline=(1.,OCHRE))
    uv = np.stack([u,(h-691)/64],-1)
    grid(HEM,p[40:],c[40:],uv[40:],'Daisy chain',seam=True,outline=(.88,OCHRE))
    for j in (40,-1):
        edge(HEM,p[j],1.4,poplin)
    # The inner lining follows the full edge around the raised left side.
    a,h = np.meshgrid(np.linspace(-PI,PI,241),np.linspace(739,781,9))
    p,fold = sweep(a,h)
    v = (h-739)/42
    r = 2.8*np.cos(53*a)*v-5-3*(1-v)
    p[...,0] += r*np.sin(a)
    p[...,2] += r*np.cos(a)
    p[...,1] += 2.5*v*np.cos(53*a)
    def tint(n):
        shade = .4*g(h-754,8)+.21*smooth(.1,-1,fold)
        return mix(poplin(n),'99656b',shade)
    grid(HEM,p,tint,seam=True,outline=(.84,WHITE))
    inside = p.copy()
    inside[...,[0,2]] *= .986
    grid(HEM,inside,'8e7887',seam=True,flip=True)
    edge(HEM,p[-2],.85,'f1b854')
    # The pleat held at the fingertips broadens as it falls into the skirt.
    line = spline([(-156,609,65,1),(-158,618,65,3),(-151,632,68,5),
                   (-138,643,74,9),(-119,649,81,10),(-101,655,86,.3)],19)
    a,v = np.meshgrid(np.linspace(-PI,PI,13),np.linspace(0,1,len(line)))
    x,y,z,r = np.moveaxis(line[:,None,:],-1,0)
    p = np.stack([x+r*np.sin(a),y-r*np.sin(a)*v,z+r*np.cos(a)],-1)
    uv = np.stack([.333+.008*np.sin(a)+.02*v,(y-437)/243+.007*np.sin(a)],-1)
    grid(SKIRT,p,lambda n:mix('c78a71','fffeed',smooth(-.52,.64,n@SUN)),
         uv,'Honey check',seam=True,outline=(.44,OCHRE))


def waist():
    p = stack([(0,439,0,65,49),(0,441,0,69,52),(0,451,0,71,54),
               (0,461,0,74,56),(0,464,0,71,52)],steps=2,sides=58)
    grid(BOW,p,sage,seam=True,outline=(.85,GREEN))
    for j in (2,-3):
        edge(BOW,p[j],.79,'ffe9a1')

    for s in (-1,1):
        # Pull the rolled loops away from the back of the waist.
        pipe(BOW,[(0,452,-58,4,3),(s*21,446,-68,10,5),(s*43,441,-73,13,6),
                  (s*52,449,-74,12,6),(s*49,461,-74,12,6),(s*32,465,-78,9,5),
                  (s*19,459,-75,6,4),(0,452,-69,5,3)],sage,(.86,GREEN),sides=12)
        u,v = np.meshgrid(np.linspace(-1,1,9),np.linspace(0,1,19))
        h = 453+(112+s*9)*v-9*(1-np.abs(u))*v**6
        angle = s*(PI-(.08+.42*v+.068*np.sin(2*PI*v)+u*.149))
        p,_ = sweep(angle,h)
        p[...,2] -= 6+3*np.cos(2*PI*v)+1.6*np.cos(PI*u)
        grid(BOW,p,sage,flip=s>0,outline=(.75,GREEN))
        for j in (1,-2):
            edge(BOW,p[:,j],.66,'f6db91',guide=(1,0,0))
    oval(BOW,[0,453,-66],[12,12,16.2],sage,(.82,GREEN))
    daisy(BOW,np.array([0,453,-82]),11,PI)


def pocket():
    # Rounded patch pocket with a contrasting turned-down top.
    u,v = np.meshgrid(np.linspace(-1,1,21),np.linspace(0,1,18))
    angle = -.57+.075*v+u*(.326-.061*v-.045*v**7)
    h = 520+66*v-13*(u**4)*v**3-3*u
    p,_ = sweep(angle,h)
    normal = np.stack([np.sin(angle),np.zeros_like(v),np.cos(angle)],-1)
    p += normal*(1.4+8*(1-u*u)*(1-v*v))[...,None]
    grid(POCKET,p,butter,outline=(.72,OCHRE))
    for j in (0,-1):
        edge(POCKET,p[:,j],.95,'ac692e',guide=(1,0,0))
    edge(POCKET,p[-1],1.,'ac692e')
    for j in (1,-2):
        edge(POCKET,p[3:,j],.62,'fff3b8',guide=(1,0,0))
    edge(POCKET,p[-2,1:-1],.62,'fff3b8')
    q = p[:4]+normal[:4]*1.55
    grid(POCKET,q,poplin,outline=(.69,WHITE))
    edge(POCKET,q[-1],1.48,sage)
    # Fresh flowers poking out over the lip.
    for j,k in ((6,14),(10,6),(15,11)):
        center = q[0,j]+np.array([0,-k,0])
        pipe(POCKET,[(*(p[1,j]-2*normal[1,j]),1.34),(*center,1.2)],sage,steps=1,sides=6)
        daisy(POCKET,center+normal[0,j]*1.65,10 if j==6 else 8,angle[0,j])
    for j,s in ((4,-1),(8,-1),(12,1),(16,1)):
        x,y,z = p[1,j]-2*normal[1,j]
        pipe(POCKET,[(x,y,z,1,1),(x+5*s,y-12,z+2*s,4.2,2.4),
                     (x+11*s,y-20,z+5*s,.24,.22)],sage,(.47,GREEN),sides=6)


def build():
    fabrics()
    blouse()
    bodice()
    skirt()
    waist()
    pocket()


if __name__ == '__main__':
    build()
    from wardrobe import save_outfit
    save_outfit('Meadow')
