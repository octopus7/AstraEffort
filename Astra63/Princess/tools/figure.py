"""Complete the silver-haired character in the full-length portrait coordinates.
Dimensions follow the second drawing in pixels, x centered on the spine.
"""
import numpy as np
from mesh import PI, g, grid, mix, rgb, smooth, spline, texture, unit, PARTS, export

SKIN = '12 • Neck and shoulders'
ARMS = '13 • Arms'
HANDS = '14 • Hands'
LEGS = '15 • Legs'
SHOES = '16 • Sandals'
DRESS = '17 • Aqua cotton'
TRIM = '18 • Broderie anglaise'
TIES = '19 • Bow and sash'
SKIN_INK = '854c49'
AQUA_INK = '395568'
PEARL_INK = '686074'
SUN = unit(np.array([.51,-.68,.66]))
FLOOR = 1114.
ACTOR_SCALE = 1.235
RATIO = 2.8


def skin(p, warmth=0., shade=0.):
    def paint(n):
        light = n@SUN
        c = mix('eca897','ffeadd',smooth(-.48,.12,light))
        c = mix(c,'fffae7',.39*smooth(.04,.6,light))
        c = mix(c,'ffb596',warmth)
        c = mix(c,'ce837d',np.maximum(shade,.22*smooth(.43,.92,n[:,:,1])))
        return mix(c,'fffaed',.17*smooth(.63,1,light))
    return paint


def pearl(n):
    return mix('aea5b0','fffcf6',smooth(-.85,.52,n@SUN))


def metal(n):
    d = n@SUN
    return mix(mix('794933','e6ae62',smooth(-.66,.14,d)), 'fff2b4',smooth(.33,.82,d))


def stack(knots,steps=3, sides=20):
    x,y,z,w,d = spline(knots,(len(knots)-1)*steps+1).T
    t = np.linspace(-PI,PI,sides+1)
    return np.stack((x[:,None]+np.maximum(.05,w[:,None])*np.sin(t),
                    np.broadcast_to(y[:,None],(len(y),len(t))),
                    z[:,None]+np.maximum(.05,d[:,None])*np.cos(t)),-1)


def pipe(name,path,paint,outline=None,*,sides=9,steps=3,guide=(0,0,1)):
    # Section axes are transported using the previous ring at sharp bends.
    a = spline(path,(len(path)-1)*steps+1)
    p = a[:,:3]
    tangent = unit(np.gradient(p,axis=0))
    u = np.empty_like(tangent)
    for i,t in enumerate(tangent):
        ax = np.cross(t,guide)
        if np.linalg.norm(ax) < .02:
            ax = u[i-1] if i else np.cross(t,[0,1,0])
        if i and ax@u[i-1]<0:
            ax = -ax
        u[i] = unit(ax-t*(ax@t))
    v = np.cross(u,tangent)
    phi = np.linspace(-PI,PI,sides+1)[None,:,None]
    pos = (p[:,None,:]+u[:,None,:]*np.maximum(.07,a[:,None,3:4])*np.sin(phi)
           +v[:,None,:]*np.maximum(.07,a[:,None,-1:])*np.cos(phi))
    grid(name,pos,skin(pos,.18) if isinstance(paint,str) and paint=='skin' else paint,
         seam=True,outline=outline)


def oval(name,c,r,paint,outline=None,*,sides=12,steps=8):
    a,b = np.meshgrid(np.linspace(-PI,PI,sides+1),np.linspace(-1.57,1.57,steps))
    n = np.stack([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)],-1)
    p = np.array(c)+n*r
    grid(name,p,paint,seam=True,outline=outline)


def upper_body():
    p = stack([(0,231,-10,21,23),(0,251,-9,21,22),(0,269,-7,22,22),
               (0,277,-6,28,24),(0,284,-5,47,29),(0,290,-4,70,33),
               (0,298,-3,81,35),(0,312,-2,79,38),(0,326,0,69,41),
               (0,351,0,63,42),(0,364,0,62,40)],sides=52)
    x,y,z = p.transpose(2,0,1)
    p[:,:,2] -= 2*g(y-307+.22*np.abs(x),3)*g(np.abs(x)-24,17)*smooth(0,18,z)
    def tone(n):
        collar = g(y-307+.22*np.abs(x),2)*g(np.abs(x)-24,17)*smooth(0,18,z)
        shade = .75*smooth(292,267,y)+.44*collar
        shade += .33*g(x-45,19)*smooth(348,302,y)+.13*g(x+46,11)*g(y-313,33)
        shade += .28*smooth(19,-22,z)*smooth(275,309,y)
        return skin(p,shade=np.minimum(.93,shade))(n)
    grid(SKIN,p,tone,seam=True,outline=(.81,SKIN_INK))


def hand(s, spread=False, name=HANDS):
    if spread:
        # Keep identical wrist and finger topology for the bare hand and gloves.
        origin = np.array([141,574,23] if s>0 else [-137,574,48])
        along = unit(np.array([37.,56.,13.] if s>0 else [-32.,51.,16.]))
        across = unit([0,0,1]-along*along[2])
        def point(d,w,*r):
            return (*origin+along*d+across*w,*r)
        palm = [point(0,0,7,7),point(16,0,11,13),point(32,0,10,17),
                point(42,0,7,17),point(47,0,1,8)]
        fingers = [[point(16,7,6),point(24,15,6),point(30,21,4.8),
                    point(38,26,3.8),point(41,27,.2)]]
        for w,length,r in [(12,76,4.5),(4,80,4.6),(-4,76,4.2),(-12,67,3.6)]:
            fingers.append([point(38,w,r),point(47,w*1.1,r*.95),
                            point(51+.48*(length-51),w*1.36,r*.84),
                            point(length-3,w*1.65,r*.73),point(length,w*1.68,.1)])
        if spread=='fist':
            inward = s*np.cross(across,along)
            def bent(d,w,depth,r):
                return (*origin+along*d+across*w+inward*depth,r)
            # Fold the four fingers against the palm, thumb over the first two.
            fingers = [[bent(15,7,2,6),bent(24,16,8,6),bent(31,16,17,5),
                        bent(34,6,19,4),bent(35,2,18,.2)]]
            for w,d,r in [(12,48,4.6),(4,50,4.6),(-4,48,4.3),(-12,44,3.9)]:
                fingers.append([bent(36,w,-2,r),bent(d,w,0,r),bent(d-2,w,10,r*.95),
                                bent(d-11,w,13,r*.84),bent(d-15,w,9,.2)])
    elif s>0:
        palm = [(141,574,23,5,6),(149,591,27,12,11),(160,606,31,12,11),
                (166,615,32,9,10),(169,620,32,1,1)]
        fingers = [
            [(149,596,32,6),(150,608,40,5),(155,618,46,4.3),(160,628,49,3.5),(162,630,49,.1)],
            [(164,606,39,5),(172,615,42,4.4),(177,628,45,3.5),(173,642,46,3.4),(171,646,46,.1)],
            [(165,611,33,4.8),(173,623,33,4.1),(170,632,34,3.9),(157,640,36,3),(154,640,36,.1)],
            [(163,612,26,4.3),(169,624,26,4),(164,629,27,3.5),(151,634,28,2.6),(148,634,28,.1)],
            [(162,610,21,3.5),(166,620,18,3),(158,625,18,3),(150,627,20,2.6),(148,627,20,.1)]]
    else:
        palm = [(-137,574,48,6,6),(-142,587,55,11.4,10.5),(-152,600,59,13,10),
                (-158,608,60,11,9),(-160,614,60,2,2)]
        fingers = [[(-145,592,61,6),(-147,604,69,5),(-151,618,74,4.1),
                    (-155,627,75,3.1),(-157,628,75,.1)]]
        for i in range(4):
            fingers.append([(-159+i*1.7,602,65-5*i,4.7-i*.3),
                (-167+i*1.8,610,66-5*i,4-i*.23),(-169+i*2,621-i,65-5*i,3.8-i*.22),
                (-162+i*1.9,627-i*2,64-i*5,3-i*.24),(-160+i*2,627-i*2,64-i*5,.15)])
    pipe(name,palm,'skin',(.69,SKIN_INK),sides=14)
    for finger in fingers:
        pipe(name,finger,'skin',(.48,SKIN_INK),sides=9)


def limbs(s, spread=False):
    knots = [(72,291,-3,2,2),(77,296,-3,11,15),(80,308,-4,18,21),
             (82,327,-4,19.6,22),(84,362,-4,18,19.6),(88,409,-7,15.6,17),
             (94,444,-7,14.8,15.4),(99,461,-5,15.9,16),(108,486,0,15.5,16),
             (124,530,9,12.3,12.5),(135,558,18,10,10.3),(140,573,23,9.9,10.4),
             (144,585,26,10,9),(150,601,32,7,8),(155,607,33,.2,.2)]
    if s==-1:
        knots[-5:] = [(133,558,34,10,10),(137,574,48,10,10),
                      (144,590,56,12,9),(151,599,59,9,8),(155,605,60,.1,.1)]
    p = stack(knots,sides=19)
    p[:,:,0] *= s
    x,y,z = p.transpose(2,0,1)
    warm = .32*g(y-460,16)+.26*g(y-594,18)
    occlusion = .43*smooth(340,293,y)+.14*g(np.abs(x)-78,8)
    grid(ARMS,p,skin(p,warm,occlusion),seam=True,flip=s<0,outline=(.87,SKIN_INK))
    hand(s,spread)
    # Knee, calf, taper to the ankle.
    p = stack([(40,661,-5,31,38),(41,707,-4,35,39),(39,746,-1,33,36),
               (38,781,1,29,31),(38,803,3,28,29),(39,821,2,28,28),
               (44,863,-5,30,33),(45,896,-9,30,33),(42,948,-11,24,26),
               (38,986,-9,18,19),(37,1010,-7,16,18),(37,1035,-6,17,18),
               (38,1056,-6,18,18),(38,1074,-5,17,17),(38,1085,1,8,9)],sides=28)
    p[:,:,0] *= s
    x,y,z = p.transpose(2,0,1)
    p[:,:,2] += 4*g(y-810,14)*g(x-38*s,14)*smooth(0,22,z)
    warmth = .47*g(y-815,19)+.22*g(y-1030,19)
    occlusion = .52*smooth(785,771,y+2*np.cos(.19*x))
    occlusion += .24*g(y-814,10)*g(np.abs(x-s*38)-15+.19*(y-814),2.6)
    grid(LEGS,p,skin(p,warmth,occlusion),seam=True,flip=s<0,outline=(1.,SKIN_INK))


def sandal(s):
    # Foot and stacked sole run from heel toward toes. Local width follows a slight turnout.
    def foot(a,b,c):
        return np.stack([s*(37+a+.09*c),b,c],-1)
    def shoe_profile(rows,paint,ink):
        z,w,y,d = spline(rows,(len(rows)-1)*3+1).T
        t = np.linspace(-PI,PI,25)
        def shape(v):
            power = .35 if ink=='724439' else .73
            return np.sign(v)*np.abs(v)**power
        a = np.maximum(.1,w[:,None])*shape(np.sin(t))
        b = y[:,None]-np.maximum(.1,d[:,None])*shape(np.cos(t))
        p = foot(a,b,np.broadcast_to(z[:,None],b.shape))
        grid(SHOES,p,paint,seam=True,flip=s<0,outline=(.67,ink))
    shoe_profile([(-35,.5,1104,5),(-32,13,1104,8.6),(-14,21,1104,8.6),(16,20,1104,8.6),
                  (54,23,1104,8.6),(79,26,1104,8.6),(97,26,1104,8.6),(112,19,1104,8.6),
                  (118,.08,1104,1.5)],lambda n:mix('905331','eec38e',smooth(-.63,.43,n@SUN)),'724439')
    shoe_profile([(-30,1,1086,4),(-27,11,1080,14),(-13,18,1071,25),(3,19,1068,28),
                  (27,18,1075,21),(54,20,1080,17),(77,24,1082,15),
                  (88,23,1084,13),(96,17,1086,10),(101,.2,1089,.4)],skin(None,.08),SKIN_INK)
    for i in range(5):
        oval(SHOES,foot(-18+9*i,1089.5,99-1.9*i),[5.45-i*.28,7.2-i*.21,12-i*.5],
             skin(None,.22),(.44,SKIN_INK),sides=10,steps=6)
    for way in [-1,1]:
        t,h = np.meshgrid(np.linspace(-1.51,1.51,23),np.linspace(-1,1,5))
        z = 78+way*15*np.sin(t)+9*h
        p = foot(25.4*np.sin(t),1097-(34+way*1.1)*np.cos(t)+.9*h*h,z)
        p[:,:,1] -= np.maximum(0,73-z)*.1
        grid(SHOES,p,pearl,flip=s<0,outline=(.7,PEARL_INK))
        for edge in (0,-1):
            pipe(SHOES,[(*q,.52) for q in p[edge]],'837889',steps=1,sides=5)
    cuff = stack([(37,1012,-7,17,18),(37,1014,-7,19,20),(37,1024,-7,19,20),
                  (37,1026,-7,17,18)],steps=2,sides=24)
    cuff[:,:,0] *= s
    grid(SHOES,cuff,pearl,seam=True,flip=s<0,outline=(.7,PEARL_INK))
    pipe(SHOES,[(53*s,1021,-12,4,3),(56*s,1051,-16,4.2,3),(56*s,1084,-10,5,3),
                (54*s,1098,-6,6,3)],pearl,(.69,PEARL_INK))
    for ax,ay,bx,by in [(48,1013,55,1013),(48,1024,55,1024),(48,1013,48,1024),(55,1013,55,1024)]:
        pipe(SHOES,[(ax*s,ay,9,1.45),(bx*s,by,9,1.45)],metal,steps=1,sides=6)
    for a in np.arange(6)*PI/3:
        oval(SHOES,foot(10+6*np.sin(a),1064+5*np.cos(a),90+3*np.cos(a)),
             (4.6,5,5),pearl,(.61,PEARL_INK),sides=9,steps=6)
    oval(SHOES,foot(10,1064,95),(4,4,4),metal,(.45,'815336'))


def fabric(n):
    light = n@SUN
    col = mix('42697e','79b2bf',smooth(-.6,.08,light))
    col = mix(col,'a4e2de',smooth(.22,.5,light))
    return mix(col,'cdfff5',.46*smooth(.61,.94,light))


def eyelet():
    # Woven thread, raised embroidery, and rings of oval eyelets.
    x,y = np.meshgrid(np.linspace(0,32,4096),np.linspace(0,1,256))
    tone = .927+.01*np.sin(x*PI*39)+.015*np.sin(y*PI*94)
    rim = g(y-.08,.014)+g(y-.915,.014)
    for row,start,r in ((.57,0,.085),(.31,.5,.061)):
        dx = ((x-start+.5)%1)-.5
        dy = (y-row)*1.38
        phi = np.arctan2(dx,dy)
        dist = np.hypot(dx,dy)
        for angle in np.arange(6)*PI/3:
            ax = np.cos(phi-angle)*dist
            ay = np.sin(phi-angle)*dist
            hole = np.hypot((ax-1.61*r)/r,ay/(.45*r))
            tone -= .47*smooth(1,.66,hole)
            rim += g(hole-1.13,.22)
        tone -= .28*g(dist,r*.39)
        rim += g(dist-.42*r,r*.16)
    edge = np.hypot((x*6+.5)%1-.5,(y-.81)*7)
    tone -= .32*g(edge,.16)
    rim += g(edge-.21,.07)
    tone = np.minimum(1,tone+.18*rim)
    texture('Ivory eyelets',np.stack([253*tone,254*tone,255*tone],-1))


def dress():
    # Continuous gathered fabric, with a local pull towards the fingertips.
    u,v = np.meshgrid(np.linspace(-PI,PI,161),
        np.r_[np.linspace(0,1,19,endpoint=False),np.linspace(1,2,24,endpoint=False),np.linspace(2,2.21,7)])
    crv = [(344,65,46),(361,70,51),(389,75,57),(416,70,52),(444,72,53),
           (456,69,51),(461,64,46),(467,69,52),(506,89,70),(566,117,90),
           (630,144,110),(702,164,129),(758,179,140)]
    h,w,d = np.moveaxis(spline(crv,0,[0,.12,.36,.59,.81,.9,1,1.04,1.19,1.43,1.69,2,2.21],v),-1,0)
    sn,cs = np.sin(u),np.cos(u)
    collar = (8*sn**2-12*smooth(-.15,-1,cs))*smooth(.23,0,v)
    wave = 15*u+.52*np.sin(7*u+v*2)+.33*np.sin(3*u-4*v)
    fold = np.cos(wave)+.21*np.cos(2*wave+1.1)+.22*np.sin(7*u)
    amp = 1.15+1.9*g(v-1,.16)+smooth(1,1.95,v)*5.8
    drag = g(u+1.05,.4)*g(v-1.68,.27)
    pinch = g(u+1.05,.23)*g(v-1.68,.088)
    edge = smooth(1.07,2.19,v)
    scallop = smooth(2.14,2.21,v)*(2.5*np.cos(32*u)+.77*np.cos(128*u))
    y = (h+collar-12*drag+scallop+edge*(-16*sn**2+8*sn+3*np.cos(5*u))
         +1.6*np.cos(3*u)*g(v-1,.22))
    a = amp*fold-5*drag*np.cos((v-1.68)*22+(u+1.1)*4)
    x = (w+a)*sn-16*drag-7*edge-11*pinch
    z = (d+a)*cs+9*drag-5*edge+6*pinch
    pos = np.stack([x,y,z],-1)

    def tint(n):
        a = fabric(n)
        gathering = g(v-1,.19)*smooth(.4,1,np.cos(23*u+3*v+np.sin(u*6)))
        dim = .28*g(v-1,.043)+.28*g(v-.01,.045)+.26*g(v-.73,.28)*sn**4
        dim += .18*g(u-.62,.27)*g(v-.36,.4)+.26*g(u,.17)*g(v-.14,.4)
        dim += .4*gathering+.32*smooth(.22,-1,fold)*smooth(1.05,1.9,v)
        dim += .14*g(v-.6,.19)+.09*g(v-.48,.09)*g(u,.9)
        dim += .38*g(v-.93,.13)*smooth(.14,.96,np.sin(19*u+8*v+np.sin(u*5)))
        dim += .23*g(u-.5,.15)*g(v-.29,.41)+.26*g(u+1.05,.18)*g(v-1.63,.11)
        dim += .16*g(u,.68)*g(v-1.35,.47)*smooth(.47,.95,np.sin(17*u-2.2*v))
        return mix(a,'35596b',np.clip(dim,0,.73))
    split = 42
    cloth = pos[:split+1]
    col = tint(unit(np.cross(np.gradient(pos,axis=1),np.gradient(pos,axis=0))))
    grid(DRESS,cloth,col[:split+1],seam=True,outline=(1.16,AQUA_INK))
    band = pos[split:]
    lace_uv = np.stack([u[split:]/(2*PI)+.5,(v[split:]-2)/.21],-1)
    grid(TRIM,band,lambda n:mix('afb4c7','fffcf6',smooth(-.69,.45,n@SUN)),lace_uv,
         'Ivory eyelets',True,(.84,PEARL_INK))
    # The hem's underside remains lined in shadow at low camera angles.
    inside = band.copy()
    inside[:,:,[0,2]] *= .984
    grid(TRIM,inside,'9994aa',seam=True,flip=True)
    for k in (0,split):
        f = u[k]
        center = pos[k].copy()
        radius = 2.7 if k==0 else 1.6
        center[:,1] -= (2.4 if k==0 else 1.7)*np.cos(f*(50 if k==0 else 64))
        tube(TRIM,center,radius,pearl,.46)
    tube(TIES,pos[18],2.38,fabric,.49)
    # A small rolled pleat narrows into the left hand.
    pipe(DRESS,[(-157,609,65,1.2,1.4),(-159,618,65,3,3),(-152,632,70,5,4),
                (-138,643,83,6,4),(-115,651,89,.1,.2)],fabric,(.45,AQUA_INK))
    straps()


def tube(name,line,radius,paint,ink):
    """Piping follows a closed seam."""
    delta = unit(np.roll(line,-1,axis=0)-np.roll(line,1,axis=0))
    out = unit(np.cross(delta,[0,1,0]))
    down = np.cross(out,delta)
    a = np.linspace(-PI,PI,9)[:,None,None]
    p = line+radius*(np.cos(a)*out+np.sin(a)*down)
    grid(name,p,paint,seam=True,outline=(ink,PEARL_INK))


def straps():
    for s in [-1,1]:
        route = spline([(57,365,35),(54,341,37),(55,321,35),(55,296,25),
                        (55,286,13),(55,284,-4),(55,286,-21),(54,297,-33),
                        (53,316,-38),(52,342,-37),(53,358,-32)],65)
        for lace in [False,True]:
            u,v = np.meshgrid(np.linspace(0,1,7),np.linspace(0,1,len(route)))
            p = np.broadcast_to(route[:,None,:],(*v.shape,3)).copy()
            if lace:
                swell = np.sin(PI*v)**.7
                p[:,:,0] += 4+u*(21*swell+1.9*np.cos(32*PI*v))
                p[:,:,1] -= 4*swell*u+np.cos(30*PI*v)*1.9*u
                p[:,:,2] += 2.4*np.cos(32*PI*v)*u+1.8*np.sin(2*PI*v)
                uv = np.stack((v*.44,u),-1)
            else:
                p[:,:,0] += 14*(u-.5)
                p[:,:,1] -= 1.5*np.sin(PI*u)
                p[:,:,2] += 2*np.sin(2*PI*v)*np.sin(PI*u)
            p[:,:,0] *= s
            if lace:
                grid(TRIM,p,pearl,uv,'Ivory eyelets',outline=(.66,PEARL_INK),flip=s>0)
            else:
                grid(DRESS,p,fabric,outline=(.75,AQUA_INK),flip=s>0)
                for k in [0,-1]:
                    pipe(DRESS,[(*q,.72) for q in p[4:59:2,k]],'558795',steps=1,sides=5,guide=(1,0,0))
        for path in [[(0,346,50,1),(10,350,57,4),(21,363,64,5),(19,370,60,5),
                      (11,361,54,4),(1,347,49,1)],
                     [(1,346,53,1),(6,368,61,3.6),(10,392,63,4),(13,414,57,4),
                      (13,417,56,.2)]]:
            pipe(TIES,[(s*x,y,z,w,1.8) for x,y,z,w in path],pearl,(.72,PEARL_INK))
    oval(TIES,(0,347,54),(5,5,4),pearl,(.7,PEARL_INK))


def build():
    from portrait import make_face, FACE_MORPHS, SMILES, REACTIONS
    from silk import make_hair
    from shading import bake
    make_face(animated=True)
    make_hair()
    bake()
    head = set(PARTS)
    upper_body()
    for side in [-1,1]:
        limbs(side)
        hand(side,True,HANDS+' (spread)')
        hand(side,'fist',HANDS+' (fist)')
        sandal(side)
    eyelet()
    dress()
    position_parts(head)
    export('Princess.glb',FACE_MORPHS,transparent=(SMILES,REACTIONS))


def build_mouths():
    from portrait import extra_mouths, EXTRA_MORPHS, EXTRAS
    extra_mouths()
    position_parts(set(PARTS))
    export('Mouths.glb',EXTRA_MORPHS,transparent=(EXTRAS,))


def position_parts(head):
    for name,groups in PARTS.items():
        for surfaces in groups.values():
            for p,normal,_,_,_ in surfaces:
                if name in head:
                    x,y,z = p.transpose(2,0,1)
                    if name.startswith(('08','11')):
                        # Drape the long locks behind the shoulders.
                        z -= (111*g(np.abs(x)-219,110)*smooth(118,307,y)*
                              smooth(-231,11,z))
                    if name.startswith(('09','10')):
                        z -= 69*smooth(144,458,y)
                    if name.startswith('07'):
                        z -= 40*smooth(142,334,y)
                    # Tilt around the base of the neck. Long locks settle vertically.
                    ang = -.080*smooth(436,75,y)
                    tx = x*np.cos(ang)-(y-199)*np.sin(ang)
                    ty = x*np.sin(ang)+(y-199)*np.cos(ang)+199
                    nx,ny = normal[:,:,0].copy(),normal[:,:,1].copy()
                    normal[:,:,0] = nx*np.cos(ang)-ny*np.sin(ang)
                    normal[:,:,1] = nx*np.sin(ang)+ny*np.cos(ang)
                    p[:,:,0] = tx
                    p[:,:,1] = ty+(195-FLOOR)*RATIO
                else:
                    p[:,:,1] -= FLOOR
                    p *= RATIO
                p *= ACTOR_SCALE
                p[:,:,1] -= .0028/.000418


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('model', nargs='?', choices=('princess','mouths'), default='princess')
    args = parser.parse_args()
    if args.model == 'mouths':
        build_mouths()
    else:
        build()
