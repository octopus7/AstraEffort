"""Sculpted profile, facial linework and procedural face paint."""
from pathlib import Path

import numpy as np

from mesh import IMAGES, PI, g, grid, mix, rgb, smooth, spline, texture

# Y, temple/jaw half-width, front, back.
PROFILE = [
    (-326, 2, -32, -36), (-316, 66, 36, -109), (-283, 126, 98, -177),
    (-228, 169, 154, -221), (-169, 184, 184, -242), (-101, 185, 193, -248),
    (-63, 181, 191, -242), (-21, 176, 184, -229), (20, 171, 183, -207),
    (55, 162, 180, -177), (78, 149, 177, -154), (103, 134, 176, -121),
    (125, 115, 171, -80), (145, 88, 159, -29), (163, 57, 155, 27),
    (178, 25, 149, 83), (186, 8, 137, 111), (187.5, .6, 124, 122)
]


def profile(y):
    return np.moveaxis(spline([k[1:] for k in PROFILE], 0, [k[0] for k in PROFILE], y), -1, 0)


def sculpt(x, y, c, front, rear):
    # Soft cheek plane and a low bridge flowing into a small, upturned nose.
    # Flatten the front without expanding the rear of the skull.
    z = front - .5*(front-rear)*(1-c)*(1-.54*c*np.maximum(0.,1+np.minimum(c,0))*g(y-15,203))
    u = np.abs(x)
    relief = (9*g(u-99, 45)*g(y-44,38) - 9*g(u-86,53)*g(y,38)
              + 12*g(u,24)*g(y-28,62) + 20*g(u,17)*g(y-57,15)
              + 4*g(u,29)*g(y-62,11) + 5*g(u,36)*g(y-113,13))
    return z + smooth(0,.35,c)*relief


def face_z(x,y):
    w,f,r = profile(y)
    return sculpt(x,y,np.sqrt(np.maximum(0, 1-(x/w)**2)),f,r)


def head():
    def surface(t,y):
        w,f,r = profile(y[:,0])[:, :, None]
        x = w*np.sin(t)
        return x, y, sculpt(x, y, np.cos(t), f, r)

    t,y = np.meshgrid(np.linspace(-PI,PI,1536),np.linspace(PROFILE[0][0],PROFILE[-1][0],1024))
    x,_,z = surface(t,y)
    a = np.abs(x)
    edge = smooth(.65,1.55,np.abs(t))
    skin = mix('fff0e4','f4bfac',edge*.8)
    skin = mix(skin, 'ffe8d5', .36*g(x,128)*g(y-65,110))
    skin = mix(skin, 'ca8180', np.maximum(.69*smooth(1.33,2.35,np.abs(t)),
                                       .8*smooth(137,198,y)*smooth(.39,2,np.abs(t))))
    # Fringe shadow, eyelid warmth and diffuse cheek colour.
    under = 1-smooth(-97,-53,y-13*np.cos(x/30))
    skin = mix(skin,'eab1a5', .62*under)
    skin = mix(skin,'d78f86',.19*g(a-101,65)*g(y+31,26))
    skin = mix(skin,'ff9689',.51*g(a-107,49)*g(y-62,26))
    skin = mix(skin,'ffb4a1',.24*g(a-100,57)*g(y-50,16))
    for i in range(5):
        skin = mix(skin,'cf756d',.39*g(a-86-7*i+.52*(y-61),1.06)*g(y-61-(i%2)*1.8,7.2))
    skin = mix(skin,'ffb2a5',.33*g(x,18)*g(y-64,13))
    skin = mix(skin,'bf7461',.38*g(x-2,4)*g(y-66,4))
    skin = mix(skin,'fffef5',.87*g(x+2,3)*g(y-55,3.7))
    skin = mix(skin,'e69685',.23*g(x,39)*g(y-120,6))
    skin = mix(skin,'fffdf0',.95*g(x,7)*g(y-128,2.9))
    skin = mix(skin,'fff8dc',.96*g(a-123,4.1)*g(y-47,1.9))
    texture('Porcelain',skin)
    # Concentrate loops on the visible face and the short bridge of the nose.
    angles = np.r_[np.linspace(0,.22,10,endpoint=False),np.linspace(.22,PI/2,21,endpoint=False),
                   np.linspace(PI/2,PI,10)]
    t, y = np.meshgrid(np.r_[-angles[:0:-1],angles],np.r_[
        np.linspace(-326,-80,12,endpoint=False),np.linspace(-80,30,15,endpoint=False),
        np.linspace(30,80,14,endpoint=False),np.linspace(80,140,11,endpoint=False),
        np.linspace(140,187.5,11)])
    p = np.stack(surface(t,y),axis=-1)
    uv = np.stack((t/(2*PI)+.5, (y+326)/513.5),-1)
    grid('01 • Face',p,'ffffff',uv,'Porcelain',True,(2.9,'613844'))


def stroke(knots, color, side=1, lift=2., name='04 • Expression', count=20):
    x,y,w = spline(knots,count).T
    w = np.maximum(.06,w)
    dx,dy = np.gradient(x),np.gradient(y)
    f = (w / np.hypot(dx,dy))[:,None] * np.linspace(-1,1,3)
    u,v = x[:,None]-dy[:,None]*f, y[:,None]+dx[:,None]*f
    p = np.stack((u*side,v,face_z(u,v)+lift),-1)
    if isinstance(color,tuple):
        color = mix(*color, np.linspace(0,1,count)[:,None])
    grid(name,p,color,flip=side==1)


def eye_paint(side):
    x,y = np.meshgrid(np.linspace(44,151,768),np.linspace(-44,44,640))
    dx,dy = (x-88.8)/29, (y+0.7)/35
    r = np.hypot(dx,dy)
    a = np.arctan2(dy,dx*side)
    col = mix('293564','76c5ee',smooth(-.43, .88,dy))
    col = mix(col,'4894d1', g(r-.66,.2)*.44)
    col = mix(col,'bdf8ff',.9*g(r-.76,.25)*smooth(.1,.65,dy))
    col = mix(col,'eeffff',.65*g(dx,.35)*g(dy-.72,.16))
    # Faceted radial flecks around the pupil.
    fiber = (.5+.5*np.sin(27*a+2*np.sin(a*12)+r*1.4))**7
    col = mix(col,'d4fcff',.38*fiber*g(r-.73,.2))
    col = mix(col,'112344',.97*smooth(.82,.99,r))
    col = mix(col,'21203f',.85*smooth(-.18,-.95,dy))
    pupil = np.hypot(dx/.36,dy/.45)
    col = mix(col,'182248',smooth(1.13,.91,pupil))
    col = mix(col,'38588d',g(dx,.23)*g(dy-.14,.29))
    col = mix(col,'a8d0ff',.84*g(dx-.025,.10)*g(dy+.016,.106))
    col = mix(col,'87b7fe',.69*g(r-.64,.049)*g(dy+.61,.15))
    col = mix(col,'1773bc',.4*g(dx*side-.37,.29)*g(dy+.33,.11))
    sclera = mix('fffefa','bbaabd',smooth(5,-25,y)*.78)
    sclera = mix(sclera,'dbc6c3', .45*smooth(13,-1,np.minimum(x-44,151-x)))
    col = mix(sclera,col,smooth(1.014,.987,r))
    for cx,cy,rx,ry,tint in [
        (75,-15,6.9,6,'ffffff'), (97,-9,2.8,2.8,'bddeff'),
        (109,12,3.2,3.4,'efffff'), (67,18,3.3,2.1,'ffffff'),
        (112,17,1.6,1.7,'ffffff'), (81,-22,1.6,1.5,'fffaff'),
        (98,27,2.3,1.5,'e5ffff')]:
        d = np.hypot((side*(x-88.8)+88.8-cx+.31*(y-cy))/rx, (y-cy)/ry)
        col = mix(col,tint,.4*g(d,1.6))
        col = mix(col,tint,smooth(1.08,.83,d))
    texture('Lagoon '+str(side),col)


EYES = '02 • Eyes'
LASHES = '03 • Lashes'
BROWS = '03 • Brows'
MOUTH = '04 • Expression'
SMILES = '04 • Smile decals'
CHEER = SMILES+' 2'
SURPRISE = SMILES+' 3'
REACTIONS = 'Elise reactions'
EXTRAS = 'Elise mouths'
TRICKS = SMILES+' 4'
FEELINGS = SMILES+' 5'
EXTRA_MORPHS = {TRICKS: ('cat','fang','tongue'), FEELINGS: ('grin','panic','frown')}
# Control points across the forehead (x, y, half-width). All strokes use
# identical topology, so only the positions change between expressions.
BROW_LINES = {
    'angry': [(24,-42,.4),(42,-50,5.1),(76,-69,5),(110,-83,3.2),(147,-90,.1)],
    'sad': [(30,-100,.3),(47,-88,4.7),(78,-69,4.6),(111,-60,3.2),(146,-54,.2)],
    'surprise': [(50,-64,.2),(65,-88,3.5),(88,-101,4.5),(112,-91,4),(129,-62,.1)],
    'doubt': [(33,-58,.3),(57,-61,4.8),(86,-64,4.1),(111,-64,3),(139,-58,.1)],
    'gentle': [(41,-54,.2),(61,-72,3.6),(88,-78,4.4),(120,-70,2.9),(145,-49,.1)],
    'focus': [(34,-62,.6),(52,-63,5.8),(96,-75,6.1),(119,-72,3.6),(146,-53,.1)],
    'fluster': [(36,-74,.2),(56,-83,3.6),(77,-68,4.5),(102,-79,4.4),(123,-63,3.1),(144,-61,.1)],
    'straight': [(41,-68,.3),(57,-69,4.3),(91,-69,4.6),(123,-68,3.8),(143,-67,.1)]
}
RAISED_BROW = [(36,-70,.2),(61,-90,4.2),(96,-105,5.1),(122,-91,3.3),(146,-61,.1)]
FACE_MORPHS = {EYES: ('blink','joy'), LASHES: ('blink','joy'),
               BROWS: ('blink','joy',*BROW_LINES),
               MOUTH: ('hide','purse'), SMILES: ('wave','delight','welcome'),
               CHEER: ('cheer','bloom','pout'), SURPRISE: ('surprise','dream','hooray')}


def eyebrow(side,shape=None):
    suffix = ' ('+shape+')' if shape else ''
    if shape in BROW_LINES:
        line = RAISED_BROW if shape=='doubt' and side>0 else BROW_LINES[shape]
    else:
        lift = {'blink':9, 'joy':-7}.get(shape,0)
        line = [(43,-92+lift,.2),(70,-96+lift,2.8),(95,-94+lift,3.1),
                (122,-87+lift,2.4),(150,-72+lift,.1)]
    stroke(line,('a77568','795464'),side,3,BROWS+suffix)


def eyes(side,shape=None):
    suffix = ' ('+shape+')' if shape else ''
    # A resting lid follows the lower arc, a smiling lid is lifted by the cheek.
    def closed(x):
        t = (x-46)/100
        return 7-6*t + (-18 if shape=='joy' else 14)*4*t*(1-t)

    x,upper,lower = spline([
        (46,-9,-8.8),(54,-19,18),(69,-28,32),(90,-33,35),
        (110,-31,32),(126,-25,26),(139,-14,15),(146,-2,-1.8)
    ],41).T
    t = np.linspace(0,1,20)[:,None]
    v = upper*(1-t)+lower*t
    u = np.broadcast_to(x,v.shape)
    bulge = 9*np.sin(t*PI)**.85*np.sin(PI*(x-46)/100)**.74
    if shape:
        v = closed(u)
        bulge = 0.
    z = face_z(u,v) + 1.25 + bulge
    uv = np.stack(((u-44)/107,(v+44)/88),-1)
    grid(EYES+suffix,np.stack((side*u,v,z),-1),'ffffff',uv,'Lagoon '+str(side),flip=side<0)
    def line(points,c,lift=3):
        stroke(points,c,side,lift,LASHES+suffix)
    if shape:
        def lid(xs,widths,offset=0):
            return [(x,closed(x)+offset,w) for x,w in zip(xs,widths)]
        line(lid([43,54,71,91,112,127,139,147,155],[.1,1.9,3.2,4.1,5,5.6,5.1,3,.1]),
             ('271b29','50252b'),4)
        line(lid([48,62,85,111,129,141,148],[.1,1,2,2.8,3.1,1.9,.1],1.6),'39202a',4.6)
        line([(x,closed(141)+k,w) for x,k,w in [(135,1,.1),(143,-1,3.2),(151,-3,2),(160,-9,.1)]],
             '4d2826',5)
        for x in (132,139,119,112):
            y = closed(x)
            line([(x-4,y,.12),(x,y+2,1.9),(x+5,y+5,1.3),(x+10,y+7,.1)],'57322f',5.1)
        line(lid([53,68,86,105],[.1,1,1.3,.1],-13),'a05947')
        line(lid([53,64,86,104,116],[.05,.5,.6,.3,.05],5),'ae685b')
        for x in (120,126,131):
            y = closed(x)+4
            line([(x-1,y-1,.25),(x,y,1.04),(x+2,y+2,.05)],'713d34')
        return
    line([(43,-10,.1),(52,-24,2.7),(68,-35,4.4),(92,-39,5.4),(112,-37,6),
          (129,-29,7.1),(141,-15,8.3),(146,-4,6),(132,18,.3)],
         ('271b29','50252b'),4)
    line([(48,-11,.2),(63,-26,2.6),(89,-34,3.75),(115,-31,4.1),
          (131,-22,5.8),(140,-6,5.4),(137,7,.3)],'39202a',4.6)
    line([(137,-16,.1),(144,-8,4.1),(150,-4,3.6),(159,-3,.14)],'4d2826',5)
    for xx,yy,l in [(133,-25,13),(141,-17,15),(119,-34,11),(113,-36,7)]:
        line([(xx-5,yy+2,.12),(xx,yy,2),(xx+6,yy-1,1.2),(xx+l,yy-5,.1)],'57322f',5.1)
    line([(48,-37,.1),(64,-47,1.6),(84,-50,1.8),(103,-48,.1)],'a05947')
    line([(53,21,.05),(64,31,.72),(86,35,.84),(104,33,.3),(116,30,.05)],'ae685b')
    for xx,yy in [(120,29),(126,26),(131,22)]:
        line([(xx-1,yy-1,.25),(xx,yy,1.05),(xx+2,yy+2,.05)],'713d34')


def expression(shape=None):
    # Keep the two original closed-mouth strokes, including the small pout.
    name = MOUTH+(' ('+shape+')' if shape else '')
    width,corner,curve = (16,118,-3) if shape=='purse' else (35,110,9.7)
    u = np.linspace(-1,1,43)
    x = width*u
    arch = 1-u*u
    top = corner+curve*arch
    bottom = top+.03*(.001+.999*arch**.81)
    edge = np.linspace(-1,1,3)[:,None]*(.12+1.35*arch**.45)
    for y,color,depth in [(top+edge,'692e38',3.),(bottom+edge,'913d42',3.1)]:
        xx = np.broadcast_to(x,y.shape)
        z = face_z(xx,y)+(-4. if shape=='hide' else depth)
        grid(name,np.stack((xx,y,z),-1),color)


def smile_decals():
    # Each patch follows the skin. A key moves just its own drawing forward.
    # Mesh groups share their sheet, with up to three position targets per group.
    IMAGES[SMILES] = Path(__file__).with_name('EliseSmiles.png').read_bytes()
    IMAGES[REACTIONS] = Path(__file__).with_name('EliseReactions.png').read_bytes()
    groups = [
        (SMILES, SMILES, [
            # source rectangle in pixels, width, height, vertical centre
            ((124,164,900,366), 69,19,115),
            ((405,636,619,910), 25,29,117),
            ((195,1080,829,1498), 67,44,116)
        ]),
        (CHEER, REACTIONS, [
            ((95,215,433,343), 64,21,116),
            ((603,225,931,367), 68,28,115),
            ((89,736,422,832), 46,16,118)
        ]),
        (SURPRISE, REACTIONS, [
            ((663,687,869,870), 43,38,117),
            ((152,1253,361,1342), 49,20,117),
            ((606,1172,934,1412), 68,47,115)
        ])
    ]
    decal_groups(groups,FACE_MORPHS)


def extra_mouths():
    IMAGES[EXTRAS] = Path(__file__).with_name('EliseMouths.png').read_bytes()
    decal_groups([
        (TRICKS, EXTRAS, [
            ((81,224,457,341), 60,20,115),
            ((591,168,947,400), 68,44,115),
            ((89,691,446,912), 54,34,119)
        ]),
        (FEELINGS, EXTRAS, [
            ((562,682,951,878), 72,34,114),
            ((100,1161,432,1395), 57,42,117),
            ((576,1205,929,1347), 48,19,117)
        ])
    ],EXTRA_MORPHS)


def decal_groups(groups,morphs):
    s,t = np.meshgrid(np.linspace(0,1,23),np.linspace(0,1,15))
    for mesh,paint,frames in groups:
        for shape in (None,*morphs[mesh]):
            name = mesh+(' ('+shape+')' if shape else '')
            for key,((left,top,right,bottom),w,h,cy) in zip(morphs[mesh],frames,strict=True):
                x,y = w*(s-.5),cy+h*(t-.5)
                z = face_z(x,y)+(1.2 if shape==key else -4.)
                uv = np.stack(((left+s*(right-left))/1024,(top+t*(bottom-top))/1536),-1)
                grid(name,np.stack((x,y,z),-1),'ffffff',uv,paint)


def ear(side):
    theta, r = np.meshgrid(np.linspace(-PI, PI, 33),np.linspace(.01, 1, 12))
    h = 45*r*np.sin(theta)
    w = 28*r*np.cos(theta)-.22*h
    depth = 17*g(r-.77,.21) - 6*r + 6*g(r-.35,.18)
    p = np.stack((side*(170+.76*w+.65*depth),30+h,18-.65*w+.76*depth),-1)
    col = mix('d8887c','ffe5d4',smooth(.5,.78,r))
    col = mix(col,'cc7c70',.5*smooth(.87,1,r))
    grid('01 • Face',p,col,seam=True,outline=(1.8,'8a4c49'),flip=side>0)
    p[:,:,2] -= 16*np.sqrt(1-r*r)
    p[:,:,0] -= side*13*np.sqrt(1-r*r)
    grid('01 • Face',p,'edb6a2',seam=True,flip=side<0)


def make_face(animated=False):
    head()
    for side in (-1,1):
        eye_paint(side)
        eyes(side)
        eyebrow(side)
        if animated:
            for shape in FACE_MORPHS[EYES]:
                eyes(side,shape)
            for shape in FACE_MORPHS[BROWS]:
                eyebrow(side,shape)
        ear(side)
    stroke([(0,61,.1),(-1.5,64,1.15),(-.4,68,.94),(1.2,70,.1)],'b07b69',name='01 • Face')
    expression()
    if animated:
        for shape in FACE_MORPHS[MOUTH]:
            expression(shape)
        smile_decals()
