"""Seasonal extensions to the Princess gardens. Run with Python 3 and -B.

The salon, garden, and new structures use metres, +Y away from the camera, +Z up.
Each exported GLB is standalone. The web source and its assets remain read-only.
"""
from math import pi, sin, cos
from pathlib import Path
import argparse
import random
import sys

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'Saved' / 'Decor' / 'Garden'
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT.parent / 'Princess' / 'tools'))
import garden as g
import seasons
import mesh
from mesh import rgb, mix, unit, spline
from decor import surface, box, lathe, ball, rod, shade, revolve

# Shader routing is by mesh name on import. Keep garden coordinates across all seasons.
FOUNT = 'Garden | Swan fountain'
WATER = 'Garden | Fountain water'
STATUE = 'Garden | Carrara swan'
PALACE = 'Garden | The east palace'
GLASS = 'Garden | Palace glazing'
LANTERN = 'Garden | Lantern panes'
RIDGES = 'Garden | Mountain ridges'
ARCH = 'Garden | Rose arbor'
ROSE = 'Garden | Rose garlands'
WALK = 'Garden | Flagstone path'
BORDER = 'Garden | Flower border'
SNOW = 'Garden | Snow caps'
SEASONS = ('Spring', 'Summer', 'Autumn', 'Winter')

# In the classic camera the white swan should read through the open door,
# the rose arbor through the west window, and the spire above the arbor.
SWAN = (3.33, 14.25)
ARBOR = (-2.57, 12.42)
TOWER = (-8.68, 46.1)
# Mirror these positions in Outside.hlsl for the cast light. Keep the
# gold centres between the two sets of mullions in both camera framings.
LAMPS = ((-2.79, 10.38), (3.73, 11.43))


def mountains(season):
    """Two cut-paper ridgelines, with a saddle below the moon."""
    distant, near, rim = {
        'Spring': ('a4b5cf', '7996a3', 'ffdcd7'),
        'Summer': ('91b3cf', '659894', 'fff2ce'),
        'Autumn': ('b7a8b5', 'a07565', 'ffd4aa'),
        'Winter': ('99abcf', '6c86a8', 'e9f5ff'),
    }[season]
    # Irregular snow tongues and folds sit on a gently rolling skyline.
    # Directional strokes follow the slope instead of striping the sky.
    for back in (True, False):
        peaks = [(-29,9),(-18,11.5),(-15.1,13.45),(-12.6,10.8),(-10,11.5),
                 (-8.2,13.8),(-7.8,13.74),(-6.9,14.56),(-4,11.7),(0,10.8),
                 (4.7,14.5),(7.8,12.45),(10,10.92),(12.45,11.32),
                 (14.35,13.63),(14.81,13.42),(15.43,14.36),(16.25,13.21),
                 (16.87,12.97),(17.9,11.79),(20,10.7),(29,13.7)]
        hills = [(-28,5),(-17,9.16),(-14.3,8.75),(-11,6.49),(-6.2,8.76),
                 (0,6.12),(7,6.45),(11,9.32),(13.34,8.19),(15,7.24),
                 (16.42,7.11),(19.42,9.31),(23,7.93),(28,9.42)]
        x = np.linspace(-28,28,481)
        h = np.interp(x,*zip(*(peaks if back else hills)))
        h += .129*np.sin(x*3.72)+.061*np.cos(12.1*x)+.072*np.sin(x*21.)
        if back:
            fold = .53+.35*np.tanh(-3.1*np.gradient(h))+.095*np.cos(11.4*x)
            ledge = np.maximum(.11,(h-(10.9 if season=='Winter' else 12.2))*
                               (.54+.23*np.cos(x*6.2)+.18*np.cos(x*13.11)))
            snow = np.clip((h-(10.8 if season=='Winter' else 12.35))*.72,0,1)
            foot = mix(distant,'e6eef7',.58)
            shade = mix(distant,rim,fold*.33)
            colors = [foot,mix(shade,'fbe8db',.27),shade,
                      mix(shade,'edf6ff',snow*(.58+.27*fold)),mix(shade,rim,.37+.51*snow)]
            levels = [x*0, h*.56, h-ledge-.08, h-ledge, h]
        else:
            forest = near
            # Break up the treeline with small dark tips against the mist.
            h += .25*np.sin(37*x)**6
            foot = mix(forest,'c9deec',.58)
            colors = [foot, mix(forest,distant,.33),mix(forest,rim,.17+.1*np.sin(2.2*x)),
                      mix(forest,distant,.26+.08*np.sin(24*x))]
            levels = [x*0,h*.59,h-.53,h]
        heights = np.array(levels)
        xx = x + (h-heights)*.063*np.sin(x*.53)
        points = np.stack([xx,heights*0+(58.2 if back else 53.4),heights],-1)
        surface(RIDGES,points,np.array([np.broadcast_to(c,(len(x),3)) for c in colors]))


def lanterns(winter):
    """Tapered opaline panes with a flared copper hood and a brass finial."""
    copper, gilt = '445663', 'db9f55'
    for x,y in LAMPS:
        p = np.array([x,y,g.ground(y)])
        lathe(ARCH,p,[(-.055,.139),(.124,.139),(.155,.098),(.344,.084),
                      (.399,.055),(1.508,.041),(1.662,.127)],copper,10)
        for z,r in ((.138,.119),(.357,.089),(1.496,.074),(1.649,.143),(2.019,.202)):
            lathe(ARCH,p,[(z,r),(z+.034,r)],gilt,10)
        lathe(LANTERN,p,[(1.678,.121),(2.024,.181)],'ffedc6',6)
        for i in range(6):
            a = i*pi/3
            radial = np.array([cos(a),sin(a),0])
            rod(ARCH,p+.122*radial+[0,0,1.667],p+.182*radial+[0,0,2.032],.012,copper,5)
        lathe(ARCH,p,[(2.047,.233),(2.071,.233),(2.122,.142),
                      (2.211,.047),(2.27,.021)],copper,6)
        if winter:
            lathe(SNOW,p,[(2.069,.229),(2.119,.183),(2.205,.086),(2.232,.025)],'f6fbff',9)
        ball(ARCH,p+[0,0,2.273],[.045,.045,.064],gilt,8,5)


def posies(season):
    """Tiny five-petal wild roses around the nearer sprays of hydrangea."""
    petals, light, leaf = {
        'Spring': ('ee597e','fff4e4','549253'),
        'Summer': ('f49083','fff3d0','5b8c55'),
        'Autumn': ('d75832','ffdf8c','967234'),
        'Winter': ('b52e52','fbadb1','3c6c68'),
    }[season]
    rng = random.Random(859)
    for x,y,z in [(-2.09,7.27,1.255),(-1.92,7.21,1.37),(-1.58,7.34,1.17),
                  (-1.34,7.25,1.28),(1.63,7.26,.59),(1.89,7.31,.373),
                  (1.83,7.36,.714),(2.104,7.53,.436),(2.116,7.45,.665)]:
        root = np.array([x-.045,y+.099,z-.367])
        rod(BORDER,root,root-[0,0,max(0,root[2])],.009,leaf,5)
        for i in range(5):
            p = np.array([x+.065*sin(i*2.31),y+rng.uniform(-.051,.042),
                          z+.092*cos(i*2.31)-.024*i])
            rod(BORDER,root,p,.006,leaf,5,.003)
            g.sprig(BORDER,p-[0,0,.079],.051,mix(leaf,'e2eb90',rng.random()*.5))
            r = rng.uniform(.042,.079)*(.72 if season=='Winter' else 1)
            a = np.linspace(0,2*pi,21)[None,:]+i
            ray = r*np.array([.08,.49,.97])[:,None]*(.82+.21*np.cos(5*(a-i)))
            tone = mix(petals,light,rng.uniform(.0,.67))
            pigment = np.array([rgb('ffbe50'),tone*.94,mix(tone,light,.73)])
            shape = np.stack([ray*np.cos(a),-.24*ray,ray*np.sin(a)],-1)
            surface(BORDER,p+shape,pigment[:,None,:],flip=True)
            ball(BORDER,p-[0,r*.237,0],[r*.223]*3,'ffc450',6,3)


def tube(name, path, radius, pigment, sides=7):
    """Sweep along a centreline with a stable radial frame and tapered tips."""
    path = np.asarray(path)
    tangent = unit(np.gradient(path, axis=0))
    ref = np.eye(3)[np.abs(tangent).max(axis=0).argmin()]
    u = unit(np.cross(tangent, ref))
    v = np.cross(tangent, u)
    a = np.linspace(0, 2*pi, sides+1)[None, :, None]
    radial = u[:, None] * np.cos(a) + v[:, None] * np.sin(a)
    radius = np.broadcast_to(radius, (len(path),))[:, None, None]
    surface(name, path[:, None] + radius*radial, shade(pigment, radial))


def swan(origin):
    """A carved swan with fluted wings, a bent neck and a little gold crown."""
    white, gold = 'fff5dc', 'e6b663'
    def o(p):
        return origin+np.asarray(p)
    ball(STATUE, o([-.05, 0, .206]), [.327, .183, .203], white, 16, 8)
    neck = spline([(.03, 0, .206), (.21, 0, .317), (.221, 0, .453),
                   (.134, 0, .627), (.147, 0, .75), (.244, 0, .813)], 23)
    tube(STATUE, o(neck), np.interp(np.linspace(0, 1, 23),
         [0, .35, .64, .9, 1], [.139, .087, .047, .051, .066]), white, 12)
    ball(STATUE, o([.254, 0, .81]), [.109, .075, .082], 'fff9e7', 12, 8)
    rod(STATUE, o([.321, 0, .818]), o([.45, 0, .762]), .041, gold, 8, .012)
    for side in (-1, 1):
        ball(STATUE, o([.288, side*.070, .822]), [.015]*3, '7a6a5b', 8, 5)
        # The two overlapping ranks catch the light on individual flight feathers.
        for j in range(7):
            r = j/6
            y = side*(.10+.059*r)
            crest = spline([(.089, y, .195), (-.055, y*1.23, .325-.12*r),
                            (-.244, y*1.47, .45-.24*r), (-.372-.069*r, y*1.52, .69-.43*r)], 11)
            tube(STATUE, o(crest), np.linspace(.066, .010, 11),
                 mix('fdf9e9', 'ddd2bd', r*.65), 7)
    lathe(STATUE, o([.226, 0, .882]), [(0,.073), (.018,.066), (.049,.079)], gold, 10)
    for i in range(5):
        a = i*pi*2/5
        p = o([.226+.064*cos(a), .064*sin(a), .925])
        rod(STATUE,p,p+[0,0,.065],.022,gold,6,.002)


def fountain(winter):
    x, y = SWAN
    p = np.array([x, y, g.ground(y)])
    cream, sun, shaded = 'ecdfc4', 'fff3d6', 'bbac97'
    # The shallow pool is recessed, leaving a real stone rim above it.
    lathe(FOUNT,p,[(-.085,1.63),(.034,1.63),(.066,1.59),(.084,1.45),
          (.119,1.461),(.136,1.39),(.261,1.398),(.28,1.485),(.37,1.48),
          (.412,1.402),(.409,1.297),(.381,1.25),(.1,1.25)],cream,48)
    lathe(FOUNT,p,[(.19,1.405),(.227,1.407)],shaded,48)
    lathe(FOUNT,p,[(.316,1.487),(.351,1.487)],sun,48)
    lathe(SNOW if winter else WATER,p,[(.225,1.271),(.326,1.271)],
          'd9ebfa' if winter else '82d2d1',48)
    for i in range(16):
        a = 2*pi*i/16
        ball(FOUNT,p+[1.41*cos(a),1.41*sin(a),.226],[.047]*3,'d7ae68',8,4)
    lathe(FOUNT,p,[(.262,.47),(.375,.47),(.42,.38),(.49,.367),(.55,.328),
          (.608,.259),(.841,.18),(.901,.205),(1.023,.388),
          (1.128,.584),(1.194,.62),(1.201,.61),(1.209,.574)],cream,32)
    lathe(FOUNT,p,[(1.18,.646),(1.215,.646),(1.254,.621)],sun,36)
    lathe(FOUNT,p,[(1.238,.22),(1.295,.205),(1.40,.141),(1.504,.133),
          (1.563,.153),(1.59,.243),(1.64,.303),(1.67,.341),(1.724,.344)],cream,28)
    for j in range(14):
        a = 2*pi*j/14
        path = np.array([[r*cos(a),r*sin(a),z] for z,r in
                         ((.891,.193),(1.004,.363),(1.105,.558),(1.177,.622))])
        tube(FOUNT,p+path,[.013,.026,.037,.016],sun,6)
    for z,r in ((1.167,.622),(1.673,.355),(.392,1.458)):
        lathe(FOUNT,p,[(z,r),(z+.027,r)],'e3b56c',36)
    swan(p+[0,0,1.705])
    if winter:
        for z, r in ((.414,1.368),(1.273,.425)):
            d = np.linspace(-pi/2,pi/2,6)[:,None]
            a = np.linspace(0,2*pi,37)[None,:]
            r0 = r+np.sin(d)*(.136 if z<1 else .22)
            h = z + .063*np.cos(d) + .009*np.sin(12*a)
            surface(SNOW, np.stack([x+r0*np.cos(a),y+r0*np.sin(a),p[2]+h],-1),
                    mix('c2d4e8','ffffff',.15+.75*np.cos(d)),flip=True)
        for i in range(18):
            a = i*2*pi/18
            start = p+[.635*cos(a),.635*sin(a),1.232]
            rod(SNOW,start,start-[0,0,.179+.091*cos(i*13)],.03,'e1f6ff',6,.003)
        return
    # Parabolic jets into the pool and a fine set of vertical falls from the shell.
    for j in range(7):
        a = (j+.24)*2*pi/7
        t = np.linspace(0,1,21)
        r = .294 + t*.831
        h = 1.671+.97*t-2.334*t*t
        q = p + np.column_stack([r*cos(a), r*sin(a), h])
        tube(WATER,q,.02*(1.08-.34*t),'b8e9ed',6)
        for i in (6, 9, 15, 18, 20):
            ball(WATER,q[i]+[.009*sin(i),0,.011*cos(i)],[.019,.019,.026],'f9ffff',6,4)
        ball(WATER,q[-1],[.125,.119,.046],'deffff',9,5)
    for j in range(12):
        a = 2*pi*j/12
        t = np.linspace(0,1,11)
        r = .621+t*.158
        z = 1.257+.138*t-1.088*t*t
        q = p + np.column_stack([r*cos(a),r*sin(a),z])
        tube(WATER,q,.026*(1-.48*t),'d7f1ee')
        # A few free droplets leave the stream at the lower lip.
        for i in (3,6,8):
            ball(WATER,q[i]+[.039*cos(a),.039*sin(a),.045*sin(i+j)],
                 [.016,.016,.031],'f6fdff',5,3)

def palace(winter):
    """Soft blue zinc roofs and pale limestone, held well behind the linden trees."""
    stone, trim, shadow = 'eadac4', 'fff5dd', 'c2b8b6'
    slate, flash = '7799b2', 'b8cdd7'
    gilt = 'e7bc72'
    # Store a constant reflection value per window. Outside.hlsl reads the
    # blue channel to keep the whole pane together, even on the round turrets.
    def glazing(i):
        return mix('496076','b5cdde',((i*17+5)%23)/22)
    snow = 'f0f6ff'
    ox, oy = TOWER
    # Recessed gallery with rhythmical high windows. Its turrets overlap the
    # cornice and break the straight roof line into intervals of varying width.
    gallery = np.array([ox+.14,oy+2.4,0])
    box(PALACE,gallery+[0,0,3.4],[13.4,3.7,6.8],stone)
    for z, h, w, c in [(4.2,.103,4.01,shadow),(4.31,.121,4.08,trim),
                       (6.66,.141,3.99,shadow),(6.84,.258,4.08,trim)]:
        box(PALACE,gallery+[0,0,z],[13.66,w,h],c)
    box(PALACE,gallery+[0,0,7.22],[13.3,3.84,.75],slate)
    for side in (-1,1):
        profile = [(-2.08,6.952),(-1.938,7.194),(-1.75,7.513),(-1.57,7.971),
                   (-1.45,8.313),(-.023,8.576)]
        grid = [[gallery+[x,side*y,z] for x in (-6.73,6.73)] for y,z in profile]
        color = np.array([rgb(k) for k in [slate,slate,'8ba7bf','8ba7bf',snow if winter else flash,snow if winter else flash]])
        surface(PALACE,grid,color[:,None,:],flip=side<0)
    for i in range(-5,6):
        center = gallery+[i*1.18,-1.86,0]
        box(PALACE,center+[0,0,5.46],[.656,.113,1.631],trim)
        box(GLASS,center+[0,-.073,5.46],[.51,.059,1.432],glazing(i))
        box(PALACE,center+[0,-.106,5.48],[.057,.042,1.464],trim)
        box(PALACE,center+[0,-.102,5.73],[.538,.051,.073],trim)
        box(PALACE,center+[.57,0,5.53],[.14,.18,2.181],trim)
        if i%2:
            box(PALACE,center+[0,-.06,7.53],[.742,.66,.856],stone)
            box(GLASS,center+[0,-.41,7.511],[.444,.058,.566],glazing(i+8))
            lathe(PALACE,center+[0,-.09,7.95],[(0,.611),(.469,.003)],snow if winter else slate,8)
    for dx, dy, scale in [(0.,0.,1.),(3.52,1.46,.76),(-4.91,1.02,.705)]:
        origin = np.array([ox+dx,oy+dy,.06])
        def onion(profile,color,sides=24):
            lathe(PALACE,origin,np.asarray(profile)*scale,color,sides)
        def block(x,y,z,w,d,h,c,name=PALACE,rot=0):
            box(name,origin+np.array([x,y,z])*scale,np.array([w,d,h])*scale,c,rot)
        onion([(0,1.13),(7.31,1.13),(7.5,1.267),(7.72,1.267),(7.79,1.076),
               (9.44,1.076),(9.62,1.27),(9.717,1.27)],stone,16)
        onion([(7.42,1.266),(7.56,1.301)],shadow,16)
        onion([(7.602,1.323),(7.721,1.323)],trim,16)
        onion([(9.411,1.116),(9.531,1.252)],shadow,16)
        onion([(9.611,1.321),(9.771,1.336)],trim,16)
        for j in range(-2,3):
            a = pi*j/4
            block(1.071*sin(a),-1.071*cos(a),8.53,.417,.061,1.096,glazing(j+10),GLASS,a)
            block(1.097*sin(a),-1.097*cos(a),8.651,.44,.063,.082,trim,rot=a)
            block(1.142*sin(a),-1.142*cos(a),5.22,.49,.105,1.807,trim,rot=a)
            block(1.195*sin(a),-1.195*cos(a),5.23,.344,.083,1.558,glazing(j+15),GLASS,a)
            block(1.246*sin(a),-1.246*cos(a),5.57,.354,.049,.079,trim,rot=a)
            b = a + pi/8
            block(1.071*sin(b),-1.071*cos(b),8.54,.138,.124,1.713,trim,rot=b)
        onion([(9.731,1.341),(9.827,1.357),(9.946,1.12),(10.349,.927),
               (10.729,.797),(11.047,.611),(11.331,.317)],slate)
        if winter:
            onion([(10.56,.895),(10.81,.803),(11.136,.584),(11.355,.317)],snow)
        for i in range(12):
            a = pi*i/6
            line = [(9.81,1.361),(9.96,1.151),(10.349,.941),(10.752,.802),
                    (11.078,.618),(11.325,.321)]
            tube(PALACE,origin+scale*np.array([[r*cos(a),r*sin(a),z] for z,r in line]),
                 scale*.028,flash,5)
        onion([(11.30,.351),(11.42,.352),(11.435,.264),(11.78,.264),
               (11.824,.363),(11.869,.379)],trim)
        onion([(11.87,.42),(12.03,.223),(12.356,.024)],slate)
        onion([(12.136,.048),(12.991,.027)],gilt,8)
        ball(PALACE,origin+[0,0,12.35*scale],[.094*scale]*3,gilt,7,5)
        if scale>.84:
            # A slightly folded swallowtail pennon; tessellated by rows for the fork.
            uu,vv = np.meshgrid(np.linspace(0,1,10),np.linspace(-1,1,5))
            cloth = np.stack([uu*(.79+np.abs(vv)*.258),.149*np.sin(uu*6),
                              12.72+.211*vv-.128*np.sin(uu*4.371)],-1)
            surface(PALACE,origin+cloth,mix('cd7c82','f8bdab',.55+.37*np.sin(uu*7.1)),twoside=True)
    # Air between the camera and palace reduces contrast without erasing warm windows.
    for name in (PALACE,GLASS):
        for parts in mesh.PARTS[name].values():
            for _,_,c,_,_ in parts:
                c[:] = mix(c, 'd2e4f1', .325 if winter else .294)


def roses(season):
    rng = random.Random(4779)
    x,y = ARBOR
    base = np.array([x,y,g.ground(y)])
    winter = season=='Winter'
    iron = '63816e' if not winter else '628596'
    gold = 'd7ad65'
    high = 'e6ddb7' if not winter else 'e4f3ff'
    floral = {
        'Spring': ('f692ac','fff2ee','38805c','9fd476'),
        'Summer': ('d75772','ffbcb8','396f54','9ac465'),
        'Autumn': ('ca6441','ffda8a','8f603a','dd9441'),
        'Winter': ('b52f49','f68579','376062','638585'),
    }[season]
    def arch(t,r=.956,d=0):
        return base+[r*cos(t),d,1.726+r*sin(t)]
    for dy in (-.239,.239):
        for s in (-1,1):
            for w in (.914,1.007):
                p = base+[s*w,dy,0]
                rod(ARCH,p,p+[0,0,1.735],.022,iron,6)
            p = base+[s*.956,dy,0]
            lathe(ARCH,p,[(0,.166),(.13,.166),(.23,.107),(.43,.086),(.545,.132)],high,10)
            for z in (.61,1.645,1.712):
                lathe(ARCH,p+[0,0,z],[(0,.098),(.044,.098)],gold,8)
            for i in range(5):
                z0 = .60+.21*i
                twist = 1 if i%2 else -1
                rod(ARCH,p+[twist*.047,0,z0],p+[-twist*.047,0,z0+.21],.012,iron,5)
        for width in (.914,1.007):
            tube(ARCH,[arch(t,width,dy) for t in np.linspace(0,pi,41)],.023,iron)
        # Short gold peaks extend over the top of the linked double arch.
        for i in range(25):
            a = pi*i/24
            rod(ARCH,arch(a,.914,dy),arch(a,1.07,dy),.014,gold,6)
            if i%3==0:
                ball(ARCH,arch(a,1.07,dy),[.034]*3,gold,7,4)
    for a in np.linspace(0,pi,13):
        rod(ARCH,arch(a,.994,-.251),arch(a,.994,.251),.017,iron,5)
    # Individual clusters on the crest and trailing sprays around the two piers.
    for j in range(53):
        a = j*pi/52
        p = arch(a,.982+.041*sin(13*a),-.252)
        scale=.087+.039*sin(6*a+.226)**2
        if j<9 or j>35:
            scale*=1.32
        elif 14<j<21 and j%3:
            continue
        g.crown(ROSE,p,(scale,scale,scale*.88),*floral[2:],6,4,.19)
        if winter:
            ball(SNOW,p+[0,-.006,.056],[scale,scale,.056],'f3f8ff',6,4)
        if j%4==0:
            continue
        for k in range(rng.randint(1,3)):
            q = p + [rng.uniform(-.094,.094),-scale*.786,rng.uniform(-.079,.073)]
            rad = rng.uniform(.039,.092)*(.5 if winter else 1)
            tint = mix(*floral[:2],rng.uniform(.13,.87))
            # Fluted, scalloped corollas with a warm central curl.
            theta = np.linspace(0,2*pi,13)[None,:]
            r = np.array([.01,.31,.76,1.0])[:,None]*rad*(.89+.12*np.cos(6*theta))
            shape = [r*np.cos(theta),r*0-rad*np.array([.41,.71,.35,.22])[:,None],r*np.sin(theta)]
            c = np.array([mix(tint,'ffd67a',.54),tint*.90,tint*1.016,mix(tint,'fff5dc',.51)])
            surface(ROSE,q+np.stack(shape,-1),c[:,None,:],flip=True)
    for side in (-1,1):
        for j in range(12):
            p = base+[side*(.956+.12*cos(j*1.127)),-.247,.592+.099*j]
            g.crown(ROSE,p,(.12,.14,.134),*floral[2:],6,4,.15)
            if j%3 and j>4:
                ball(ROSE,p+[0,-.098,-.04],[.054,.059,.056],floral[j%2],8,5)
    for j in (2,8,36,43,50):
        start = arch(pi*j/52,.926,-.247)
        for i in range(6):
            p = start+[.032*sin(i*2.26),-.017*i,-.072*i]
            g.sprig(ROSE,p,.079-i*.005,mix(*floral[2:],rng.random()))
            if i%2==1:
                ball(ROSE,p+[.028,-.017,0],[.043-.002*i]*3,floral[j%2],7,5)

def walks(season):
    """A path through the roses and a curved border on the walk to the pool."""
    rng = random.Random(903)
    winter = season=='Winter'
    bouquets = {
        'Spring':('f3a3ad','fff7eb','f3c492','a982b9'),
        'Summer':('ffd38e','f4a095','fff5dd','c3a4e6'),
        'Autumn':('f7b976','eee2a3','e08742','db6840'),
        'Winter':('b73453','915969','f2fbff','e9f6ff'),
    }[season]
    foliage = {
        'Spring':('4a9068','bacc73'),'Summer':('5f8954','b7ca76'),
        'Autumn':('9a6536','e7ac4f'),'Winter':('447176','bbdbec')
    }[season]
    for wing in (-1,1):
        def place(t, offset=0):
            if wing>0:
                x = 2.59 + .119*(t-7.66) - .009*(t-9.5)**2
            else:
                x = ARBOR[0] - .52*sin((t-ARBOR[1])*.701)
            return np.array([x+offset,t,g.ground(t)+.012])
        start, end = (7.611,12.87) if wing>0 else (9.372,17.28)
        sections = np.linspace(start,end,17 if wing>0 else 23)
        for j,(left,right) in enumerate(zip(sections,sections[1:])):
            for k in range(3):
                width = .36
                m = (-1.5+k)*width
                pts = [[place(y, off) for off in (m,m+width-.007)] for y in (left,right-.01)]
                c = mix('d1bd93','fff1cd',rng.uniform(.18,.83))
                surface(WALK,pts, mix(c,'f2fbff',.85) if winter else c)
            for side in (-1,1):
                pts = [[place(y,side*off)+[0,0,.01] for off in (.54,.604)] for y in (left,right)]
                surface(WALK,pts,'eff8ff' if winter else 'ffebc0',flip=side<0)
            if wing<0 or j==0 or (j<5 and wing>0):
                continue
            # Keep the pool end clear to let the stone rim show through the leaves.
            for side in (-1,1):
                if (j>=13 and side<0) or (side>0 and abs(left-LAMPS[1][1])<.355):
                    continue
                p = place(left,side*.82)
                scale = rng.uniform(.26,.367)
                g.crown(BORDER,p+[0,0,.10],[.287,.31,scale],*foliage,8,4,.21)
                if winter:
                    ball(SNOW,p+[0,0,scale+.059],[.231,.26,.112],'f7fcff',9,5)
                for i in range(7):
                    q = p + [rng.uniform(-.212,.212),rng.uniform(-.21,.17),scale+rng.uniform(.088,.213)]
                    pigment = rng.choice(bouquets)
                    r = rng.uniform(.034,.067) if not winter else rng.uniform(.019,.046)
                    rod(BORDER,q-[0,0,.161],q,.006,foliage[0],5)
                    ball(BORDER,q,[r,r,r*1.06],pigment,7,4)
                    g.sprig(BORDER,q-[0,0,.072],.081,foliage[1])
    # A radial apron follows the slight slope of the original lawn.
    a = np.linspace(0, 2*pi, 49)[None,:]
    r = np.array([1.50,1.676,1.779,2.079,2.127])[:,None]
    x,y = SWAN[0]+r*np.cos(a),SWAN[1]+r*np.sin(a)
    p = np.stack([x,y,g.ground(y)+.018],-1)
    tints = ['8c806e','b1a384','e3cba0','fbebbf','9d986a']
    c = np.array([rgb(t) for t in tints])[:,None,:]
    surface(WALK,p,mix(c,'edf8ff',.69 if winter else .0),flip=True)


def project(x,y,z,full=False):
    # Same pinhole projection as ASalonStage::CalcCamera at 1280 by 720.
    cam, height, f = (2.6,.86,823) if full else (1.72,1.055,1050)
    ratio = f*720/765/(y+cam)
    return [round(640+x*ratio),round(360-(z-height)*ratio)]


def generate(season):
    mesh.PARTS.clear()
    mesh.IMAGES.clear()
    g.garden(season)
    winter = season=='Winter'
    if season!='Summer':
        seasons.pigments(season)
    if winter:
        for tree in [(-4.82,15.5,4.37),(-6.5,16,3.33),(5.41,15.65,4.82),
                     (7.47,18.65,3.62),(4.45,17,3.27),(-3.77,17.2,3.8)]:
            seasons.fir(*tree)
        seasons.snowman()
    # Petals, snow and leaves in the air are animated in the UE stage.
    fountain(winter)
    palace(winter)
    roses(season)
    walks(season)
    mountains(season)
    lanterns(winter)
    posies(season)
    mesh.export(OUT/(season+'.glb'))


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('season', nargs='*', metavar='SEASON')
    args=parser.parse_args()
    if any(s not in SEASONS for s in args.season):
        parser.error('Available seasons: '+', '.join(SEASONS))
    OUT.mkdir(exist_ok=True, parents=True)
    for label,xy,z in [('Swan',SWAN,2.49),('Arbor',ARBOR,2.689),('Palace',TOWER,12.38)]:
        print(label, 'classic',project(*xy,z),'full',project(*xy,z,True))
    for s in args.season or SEASONS:
        print('Building',s,flush=True)
        generate(s)
