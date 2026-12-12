"""Build the UE salon ornaments in the original decor space (metres, Z up).

Run with python -B Tools/Furnishings.py from PrincessUE. Uses read-only
parametric surface helpers in the original project. No Blender project or
original GLB is overwritten. Renderable GLBs are intermediate products.
"""
import sys
from pathlib import Path
from math import cos, sin, pi
import random
from contextlib import contextmanager

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.dont_write_bytecode = True
PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT.parent / 'Princess' / 'tools'))
import mesh
import furniture as orig
import furniture_paint as paint
from furniture import Frame, leaf
from mesh import unit, rgb, mix, spline

OUTPUT = PROJECT / 'Saved' / 'Decor' / 'Furnishings'
MANTEL = Frame('Mantel | keepsake', (2.055, 3.051, 0), -.733)
TABLE = Frame('Tea | patisserie', (1.395, .737, 0))
CHAIR = Frame('Armchair | cashmere shawl', (-1.461, 1.233, 0), .809)
LIBRARY = Frame('Library | inlaid doors', (-1.646, 3.28, 0), .733)
SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter']
GOLD = 'd9ab62'
CREAM = 'fff5df'
ROSE = 'af5e66'
RNG = random.Random(145)


@contextmanager
def replace(obj, attr, replacement):
    old = getattr(obj, attr)
    setattr(obj, attr, replacement)
    try:
        yield
    finally:
        setattr(obj, attr, old)


def export(name):
    print(name, end=' ')
    orig.window_light()
    mesh.export(OUTPUT / (name + '.glb'))
    mesh.PARTS.clear()


def source_furniture():
    """Retain the vintage furniture, separating out changeable elements."""
    orig.R.seed(288)
    paint.hearth()
    paint.damask()
    paint.rococo()
    orig.library()
    orig.chair()
    original_rod = Frame.rod

    def fixed_hands(frame, p, q, r, *args):
        if frame.name == 'Mantel | bracket clock' and r == .0035 and q[0] > p[0]:
            return
        return original_rod(frame, p, q, r, *args)

    with replace(Frame, 'rod', fixed_hands):
        orig.mantel()
    del mesh.PARTS['Painting | Afternoon in the Garden']['Afternoon in the garden']
    with replace(orig, 'flowers', lambda *args: None):
        orig.teatime()
    del mesh.PARTS['Tea | calf-bound albums']


def clock():
    # Relative to decor position (2.574318, 2.532308, 1.693).
    f = Frame('Mantel | minute hand', (0, 0, 0), MANTEL.yaw)
    f.rod((0, 0, -.012), (0, 0, .054), .0031, '473122', 8, .0014)
    f.o(0, 0, .032, .0049, '583728', h=.008, v=.0025, s=8)
    f.o(0, -.0025, 0, .005, GOLD)
    export('Clock')


def ornamental_hardware():
    # Thin gold fillets, shell-shaped handles and marquetry echo the mantel frame.
    f = LIBRARY.group('Gilt | library handles')
    for i in range(4):
        x = -.477 * (i + .5)
        f.border(x, -.088, .443, .278, .451, .0036, 'bc894c')
        for k in [-1, 1]:
            for t in [-1, 1]:
                f.pipe([(x+.139*k,-.088,.443+t*.122), (x+.127*k,-.089,.443+t*.167),
                        (x+.079*k,-.089,.443+t*.178), (x+.065*k,-.089,.443+t*.210),
                        (x,-.088,.443+t*.225)], [.001,.003,.004,.003,.001], 'ba8b55', s=5)
                f.o(x+k*.113, -.091, .443+t*.196, .009, 'b98750', h=.013, v=.004, s=6)
        xx = x + .177*(-1)**(i+1)
        f.o(xx, -.105, .437, .011, GOLD, h=.014)
        f.pipe([(xx,-.111,.437),(xx-.021,-.119,.412),(xx,-.12,.397),
                (xx+.021,-.119,.412),(xx,-.111,.437)], .0033, GOLD, s=6)
    # A dark teal, gold mounted jewellery box with a ruby clasp.
    f = Frame('Mantel | peacock enamel', MANTEL([1.16,.031,1.508]), -.85)
    for s in [-1,1]:
        for t in [-1,1]:
            f.o(.097*s,.058*t,.011,.011,GOLD,h=.014)
    f.b(0,0,.069,.226,.146,.102,'245051')
    f.b(0,0,.128,.198,.12,.015,'336264')
    g = f.group('Gilt | casket')
    for z,w in [(.026,.231),(.097,.23),(.107,.23),(.121,.217),(.134,.198)]:
        g.b(0,0,z,w,.147*w/.228,.006,GOLD)
    for s in [-1,1]:
        g.b(s*.104,-.074,.062,.007,.004,.07,GOLD)
        g.pipe([(0,-.077,.067),(.034*s,-.077,.051),(.066*s,-.077,.081),
                (.086*s,-.077,.062),(.072*s,-.077,.054)],.003,GOLD,s=6)
    g.medallion(0,-.076,.093,.022,GOLD)
    g.o(0,-.084,.093,.010,'a33b4a')
    g.o(0,0,.139,.022,GOLD,h=.009)
    g.o(0,0,.151,.016,'b14b56',h=.012)


def reading_lamp():
    """A brass sconce fixed to the projecting centre stile of the library."""
    lamp = Frame('Reading lamp | metal',LIBRARY([-.954,-.39,1.738]),LIBRARY.yaw)
    brass,bronze,light = 'b58143','6a4130','f3cc7e'
    # The fluted backplate, rose screw and scrolled arm are visible below the skirt.
    for y,r,c in [(.302,.059,bronze),(.291,.054,brass),(.278,.044,bronze),(.27,.035,light)]:
        lamp.o(0,y,-.278,r,c,v=.016,h=r*1.93,s=16)
    for k in [-1,1]:
        lamp.o(0,.265,-.278+k*.069,.009,GOLD)
        lamp.o(0,.288,-.278+k*.113,.015,brass,h=.021)
    arm = [[0,.283,-.279],[0,.209,-.312],[0,.12,-.343],
           [0,.044,-.327],[0,0,-.264],[0,0,-.211]]
    lamp.pipe(arm,[.019,.013,.009,.011,.013,.016],brass,axis=(1,0,0),s=12)
    lamp.pipe(np.array(arm)+[0,-.009,.007],.003,light,axis=(1,0,0),s=6)
    lamp.pipe([[0,.167,-.329],[0,.135,-.255],[0,.174,-.235],
               [0,.187,-.261],[0,.16,-.265]],.006,GOLD,axis=(1,0,0))
    lamp.lathe(0,0,0,[(-.259,.016),(-.241,.023),(-.223,.034),(-.213,.028),
                        (-.195,.014),(-.189,.034),(-.181,.031),(-.175,.038),(-.152,.025),
                        (-.139,.051),(-.13,.052),(-.121,.031),(-.086,.026)],brass)
    for h,r in [(-.218,.034),(-.184,.035),(-.135,.054),(-.113,.031)]:
        lamp.lathe(0,0,h,[(0,r),(.005,r)],light)
    lamp.o(0,0,-.225,.024,'24635e',v=.033,h=.019)
    lamp.group('Reading lamp | bulb').o(0,0,-.051,.056,CREAM,h=.066,s=20)
    # Eight scalloped gores with narrow silk pleats and dark brass piping.
    phi = np.linspace(0,2*pi,145)[None,:]
    v = np.linspace(0,1,13)[:,None]
    flutes = np.cos(phi*32)
    scallop = .5-.5*np.cos(8*phi)
    r = .086+.091*(1-v)**1.64 + (.002+.002*(1-v))*flutes + .009*scallop
    z = -.097+.204*v-.024*scallop*(1-v)**2
    xyz = np.stack((r*np.cos(phi),r*np.sin(phi),z),-1)
    silk = mix('f5c890','fce8c3',np.sin(.25+v*pi*.91)**2)
    value = .91+.062*flutes+.047*np.sin(phi)-.085*np.cos(phi*8)**9
    lamp.group('Reading lamp | shade').surf(xyz,silk*value[...,None],twoside=True)
    for ring in [0,-1]:
        loop = xyz[ring]
        lamp.pipe(loop,.0047,brass,axis=(0,0,1),s=6,count=len(loop))
        lamp.pipe(loop+[0,0,.007 if ring==0 else -.007],.0022,light,
                  axis=(0,0,1),s=5,count=len(loop))
    for k in range(8):
        lamp.pipe(xyz[:,18*k],.0021,GOLD,s=5,count=13)
        end = xyz[0,18*k+9]
        lamp.o(*end,.006,light,s=7)
        lamp.o(*(end-[0,0,.012]),.005,'ecd1a2',h=.009,s=8)
        if k%2==0:
            lamp.rod((0,0,.118),xyz[-1,18*k],.0025,brass,6)
    lamp.lathe(0,0,.11,[(0,.017),(.006,.022),(.009,.012),(.015,.009)],GOLD)
    lamp.o(0,0,.137,.013,brass,h=.019)
    # A fine ball chain hanging from the socket, tipped in green enamel.
    lamp.rod((.025,0,-.117),(.078,0,-.136),.004,brass)
    lamp.rod((.078,0,-.136),(.078,0,-.315),.0017,brass,6)
    for k in range(11):
        lamp.o(.078,0,-.137-.016*k,.0035,light,s=5)
    lamp.o(.078,0,-.304,.009,GOLD)
    lamp.o(.078,0,-.32,.009,'317569',h=.014)


def hearth():
    # A pair of charred logs lip the projecting grate. Keep the crest uneven,
    # so the glowing gaps can break up the bottom of the translucent flame.
    f = MANTEL.group('Hearth | banked logs')
    embers = MANTEL.group('Hearth | hot coals')
    rng = random.Random(3811)
    for a,b,r in [((.32,-.044,.202),(.832,-.041,.277),.032),
                  ((.736,-.046,.194),(1.103,-.037,.232),.034),
                  ((.941,-.044,.23),(.798,-.046,.312),.026)]:
        p,q = np.array(a),np.array(b)
        f.rod(p,q,r,'39252a',14,.91*r)
        d = unit(q-p)
        up = unit(np.cross([0,-1,0],d))
        if up[2] < 0:
            up *= -1
        for k in range(7):
            u = -.92+.35*k
            offset = r*(np.sin(u)*up+np.cos(u)*np.array([0,-1,0]))
            pts = np.linspace(p,q,7)+offset+rng.uniform(-.003,.003)*up
            f.pipe(pts,.0038,rng.choice(['2b1d21','4d2c27','71402e']),s=5,count=len(pts))
        for i in range(9):
            t = rng.uniform(0,.93)
            start = p*(1-t)+q*t+[0,-.977*r,rng.uniform(-.007,.016)]
            end = start+d*rng.uniform(.018,.051)
            embers.pipe([start,(start+end)*.5+rng.uniform(-.006,.006)*up,end],
                        [.0008,.003,.0007],rng.choice(['db5420','ee6823','fd9f39']),s=5,count=5)
    for i in range(66):
        x = rng.uniform(.358,1.052)
        z = rng.uniform(.113,.183)+.019*sin(26*x)
        r = rng.uniform(.008,.029)
        f.o(x,-.047,z,r,'3c2827',v=r*.69,h=r*.64,s=6)
        embers.o(x,-.051-r*.64,z+.005,r*.72,
                 rng.choice(['e44516','ef711b','ba3013','ffc14c']),v=r*.26,h=r*.33,s=6)
    hot = mesh.PARTS.pop(embers.name)
    return hot


def table_contacts():
    # Occlusion painted directly into the radial grid of the tabletop. This
    # moves with the furniture when the room and rug are switched off.
    name = 'Tea | rosewood gueridon'
    points,c = next((p,clr) for p,_,clr,_,_ in mesh.PARTS[name]['Ink'] if p.shape==(29,73,3))
    pos = points*mesh.SCALE
    x = pos[...,0]-TABLE.origin[0]
    y = -pos[...,2]-TABLE.origin[1]
    for ox,oy,r in [(-.201,.04,.086),(-.116,-.151,.076),(.061,.01,.10),(-.04,.161,.04)]:
        q = ((x-ox)/r)**2+((y-oy)/r)**2
        c *= (1-.45*np.exp(-.76*q*q)-.15*np.exp(-.61*q))[...,None]


def dish(f,x,y,z,r):
    # Discrete lip, foot and gilt line. A capped gold cylinder would cover the
    # ivory well of the saucer and make the cup look detached from the china.
    f.lathe(x,y,z,[(0,.69*r),(.005,.90*r),(.012,r),(.014,.986*r),
                   (.010,.76*r),(.008,.5*r)],'f8e4ca',40)
    a = np.linspace(0,2*pi,49)
    for size,dz in [(.986,.013),(.805,.011)]:
        f.pipe(np.stack((x+size*r*np.cos(a),y+size*r*np.sin(a),a*0+z+dz),-1),
               .0014,GOLD,axis=(0,0,1),s=5,count=49)
    f.lathe(x,y,z+.008,[(0,.48*r),(.0015,.395*r)],'a58262',32)


def shawl():
    # A scalloped throw over the far arm. Lengthwise tension varies at each fold.
    f = CHAIR
    path = spline([[-.168,.508],[-.221,.57],[-.254,.663],[-.298,.700],
                   [-.348,.695],[-.384,.65],[-.39,.51],[-.399,.342],[-.411,.208]],53)
    u = np.linspace(0,1,53)[:,None]
    t = np.linspace(0,1,61)[None,:]
    nu = unit(np.gradient(path,axis=0))
    ripple = (.009+.009*u)*np.sin(t*pi*8+u)+.005*np.cos(19*pi*t-u*2)
    x = path[:,0,None]+nu[:,1,None]*ripple
    y = .029+.311*t+.005*np.sin(u*10+t*7)
    z = path[:,1,None]-nu[:,0,None]*ripple+u**5*(.021*np.cos(t*11)+.005*np.sin(48*t))
    pts = np.stack([x,y,z],-1)
    hue = mix('844b56','c47474',.35+.23*np.cos(t*8*pi+u)+.22*np.sin(u*3.5))
    hue = np.where(((u>.885)&(u<.91) | (u>.95)&(u<.97) | (t<.03) | (t>.97))[...,None],
                   rgb('e0b381')*(.95+4*ripple[...,None]),hue)
    f.surf(pts,hue,twoside=True)
    for i,p in enumerate(pts[-1,::2]):
        f.rod(p,p+[-.007,0,-.032-.008*sin(i)],.0021,'d9a474',5,.003)
    # Open folio with a burgundy ribbon, ivory page blocks and engraved lines.
    f = Frame('Armchair | open journal', CHAIR([.058,.114,.518]), .805-.11)
    for s in (-1,1):
        f.b(.072*s,0,.002,.144,.196,.006,'724039')
        f.b(.071*s,0,.012,.138,.185,.014,'dabe92')
        u,v = np.meshgrid(np.linspace(0,1,19),np.linspace(-1,1,9))
        def page(a,b):
            return np.stack([s*(.001+.14*a),.091*b,.022+.017*np.sin(a*pi)**.7+.004*b],-1)
        f.surf(page(u,v),mix('d1af85','fff2cf',.15+.81*np.sin(u*pi)**.5),flip=s<0)
        for k in range(-6,7):
            if s < 0 and k > 2:
                continue
            a = np.linspace(.135,RNG.uniform(.67,.93),10)
            points = page(a,np.full_like(a,k*.13)) + [0,0,.0006]
            f.pipe(points,.0007,'987656',s=4,count=10)
    f.pipe([(0,.077,.028),(0,-.07,.027),(.014,-.096,.011),(.029,-.129,-.024)],
           [.003,.0035,.003,.005],ROSE,axis=(1,0,0),s=6)


def quill():
    f = TABLE.group('Tea | ink and feather')
    x,y,z = -.04,.161,.661
    f.lathe(x,y,z,[(0,.03),(.006,.039),(.043,.041),(.052,.023),(.066,.022)],'263746',12)
    f.lathe(x,y,z+.053,[(0,.024),(.009,.025),(.012,.022)],GOLD,14)
    f.lathe(x,y,z+.065,[(0,.018),(.001,.019)],'312335')
    a = np.linspace(0,1,53)[:,None]
    s = np.array([-1,-.17,0,.12,1])[None,:]
    def spine(a):
        return np.stack([x-.089*a-.078*a*a,y+.036*a,z+.06+.289*a-.044*a*a],-1)
    width = .0003+.031*np.sin(np.clip((a-.18)/.82,0,1)*pi)**.88
    width *= np.where((np.arange(53)[:,None]%11==0),.66,1)
    vs = spine(a)+s[...,None]*width[...,None]*np.array([.87,-.16,.50])
    vs[...,2] += np.abs(s)*width*.51
    feather = mix('a77d56','ffe9bc',.56+a*.38+.082*np.cos(110*a))
    f.surf(vs[10:], (feather*(1+s[...,None]*.091))[10:],twoside=True)
    f.pipe(spine(a[:,0]),[.003,.0025,.0016,.0004],GOLD,s=5,count=26)


def teacup(season):
    f = TABLE.group('Porcelain | gilt rim')
    x,y,z = -.201,.04,.661
    dish(f,x,y,z,.092)
    f.lathe(x,y,z+.009,[(0,.033),(.008,.029)],'d6bb92',28)
    if season == 1:
        f.lathe(x,y,z+.016,[(0,.035),(.013,.038),(.025,.033),(.124,.046),(.128,.046)],'cd7b3b',28)
        for dz in [.017,.139]:
            f.lathe(x,y,z+dz,[(0,.04 if dz<.03 else .047),(.004,.04 if dz<.03 else .047)],'f3d7a0')
        for j in range(4):
            f.b(x+.016*cos(1.6*j),y+.016*sin(1.6*j),z+.145,.022,.024,.016,'f1d8a5',j*.45)
        for r,c,dy in [(.028,'efa436',0),(.025,'ffe796',-.002),(.020,'ffcc50',-.003)]:
            f.rod((x+.037,y+dy,z+.148),(x+.037,y+dy-.005,z+.148),r,c,24)
        for i in range(8):
            a = i*pi*.25
            f.rod((x+.037,y-.01,z+.148),(x+.037+.02*cos(a),y-.01,z+.148+.02*sin(a)),
                  .0008,'ffe9b9',5)
        return
    f.lathe(x,y,z+.015,[(0,.029),(.006,.031),(.014,.024),(.018,.035),(.032,.046),
                        (.048,.054),(.077,.06),(.086,.064),(.088,.063),(.085,.06),
                        (.075,.057),(.073,.05)], CREAM,40)
    for dz,r in [(.017,.031),(.088,.061),(.100,.064)]:
        f.lathe(x,y,z+dz,[(0,r),(.002,r)],GOLD,40)
    f.pipe([(x-.054,y,z+.09),(x-.084,y,z+.096),(x-.087,y,z+.068),
            (x-.064,y,z+.052),(x-.046,y,z+.049)], [.005,.007,.006,.004,.005],CREAM)
    f.pipe([(x-.057,y-.002,z+.093),(x-.085,y-.004,z+.1),(x-.092,y-.003,z+.068),
            (x-.063,y-.005,z+.048),(x-.046,y-.005,z+.045)],.0024,GOLD,s=6)
    f.lathe(x,y,z+.1022,[(0,.059),(.001,.059)],'67352a' if season==3 else '99472a',36)
    for j in range(8):
        a = j*.25*pi
        f.o(x+.055*cos(a),y+.055*sin(a),z+.068,.006,'537286',h=.009,s=8)
    if season == 3:
        for j in range(4):
            f.o(x+.023*cos(1.6*j),y+.023*sin(1.6*j),z+.105,.013,'fff1e0',h=.011)


def pastry(season):
    f = TABLE
    x,y,z = -.116,-.151,.661
    dish(f,x,y,z,.082)
    z -= .0045
    for layer,c in enumerate(['bd6664','dbb979','b56839','744137']):
        if layer != season:
            continue
        for j in range(3):
            dx = -.022 if j==0 else .024 if j==1 else .002
            h = .031 if j!=2 else .067
            f.lathe(x+dx,y,z+h-.017,[(0,.015),(.004,.021),(.012,.023),(.015,.02),
                        (.022,.02),(.024,.023),(.031,.021),(.036,.013)],c,20)
            f.lathe(x+dx,y,z+h-.003,[(0,.021),(.008,.021)],'ffe4be',20)
    for a in range(3):
        f.o(x+.01*cos(2*a),y+.01*sin(2*a),z+.09,.009,'b73342')
    leaf(f,[x,y,z+.091],[x+.026,y,z+.104],.007,'789048')


def bouquet_base():
    """Retain the gilded vase in Common. Separate the summer mopheads at the first stem."""
    name = 'Tea | porcelain vase and hydrangeas'
    split = []
    old = Frame.rod

    def stem(f,p,q,r,*args,**kw):
        if not split:
            split.append(len(mesh.PARTS[name]['Ink']))
        return old(f,p,q,r,*args,**kw)

    with replace(Frame,'rod',stem):
        orig.flowers(TABLE,.061,.01,.664)
    surfaces = mesh.PARTS.pop(name)['Ink']
    mesh.PARTS['Tea | porcelain amphora']['Ink'] = surfaces[:split[0]]
    return surfaces[split[0]:]


def sakura(f,center,size,rng):
    normal = unit(np.array([rng.uniform(-.8,.45),-1,rng.uniform(-.22,1.1)]))
    u = unit(np.cross(normal,[0,0,1]))
    v = np.cross(normal,u)
    phase = rng.random()*pi
    t = np.linspace(0,2*pi,36)[None,:,None]
    a = t+phase
    dist = np.array([.007,.38,.76,1])[:,None,None]
    lobes = np.sin(t*2.5)**2
    radius = (.48+.53*lobes**.36-.13*lobes**9)*dist
    bend = (.21*dist**2+.19*dist*lobes)*normal
    p = center+size*(radius*(np.cos(a)*u+np.sin(a)*v)+bend)
    col = mix('cd5273',rng.choice(['fff0ee','ffe2de','ffc8db','fff6ed']),
              np.array([0,.46,.88,1])[:,None])
    f.surf(p,col*(.93+.095*np.cos(a)),flip=True,twoside=True)
    f.o(*center,.165*size,'ffcc82',s=6)


def maple(f,base,angle,length,color):
    up = np.array([sin(angle),-.29,cos(angle)])
    side = np.array([cos(angle),.22,-sin(angle)])
    for i in range(-2,3):
        direction = up*cos(i*.57)+side*sin(i*.57)
        start = base-.002*direction
        end = start + length*direction*(1-.176*abs(i))
        leaf(f,start,end,length*.167,color,.15*i)
    f.rod(base,base+up*length*.8,length*.018,'efb356',5,.0006)


def poinsettia(f,c,radius,j):
    n = unit(np.array([.33*sin(j*3),-1,.4*cos(j)+.32]))
    u = unit(np.cross(n,[0,0,1]))
    v = np.cross(n,u)
    for i in range(14):
        a = i*2.399963+j
        d = u*cos(a)+v*sin(a)
        size = radius*(1.12-.058*i)
        tip = c+d*size+n*(i/14-.2)*radius*.44
        leaf(f,c,tip,size*.292,['9d223b','b62538','dd3746','f75750'][i//4],sin(a)*.31)
    for i in range(7):
        p = c+n*.010+radius*.112*(cos(i)*u+sin(i)*v)
        f.o(*p,.004,'eebb48',s=6)
    f.o(*(c+n*.009),.0054,'9c9c39',s=7)


def bouquet(season,summer):
    if season==1:
        mesh.PARTS['Tea | blue hydrangea']['Ink'] = summer
        return
    f = TABLE.group('Tea | '+SEASONS[season]+' flowers')
    base = np.array([.061,.01,.856])
    rng = random.Random(9731+season)
    hues = {0:['779040','577135','89a147'],2:['a44d2b','b98434','855327'],3:['2b5436','476842','224733']}
    # Leaves spilling over the rim are shorter on the side with the cup.
    for j in range(30):
        a = j*2.399963
        r = rng.uniform(.090,.176)
        v = np.array([cos(a),sin(a),0])
        h = rng.uniform(-.053,.101)
        mid = base+v*r*.37+[0,0,.056]
        f.rod(base,mid,.0033,'4c4732',6)
        leaf(f,mid,base+v*r+[0,0,h],rng.uniform(.022,.042),
             rng.choice(hues[season]),rng.uniform(-.8,.7))
    if season==3:
        for j in range(9):
            a = 2.399963*j
            r = .043+.067*abs(sin(a*1.3))
            center = base+[r*cos(a),r*sin(a),.125+.049*sin(a*1.3)]
            f.rod(base,center,.0029,'3e5024',6)
            poinsettia(f,center,.074,j)
        for j in range(11):
            a = 2.399963*j
            center = base+[.128*cos(a),.106*sin(a),.086+.066*cos(a*3)]
            f.rod(base,center,.0023,'492e25',6)
            for k in range(5):
                p = center+[.014*cos(k*1.618),.013*sin(k*1.618),.011*sin(k*2.7)]
                f.o(*p,.009,'bf2135',s=7)
        return
    for j in range(10):
        a = 2.399963*j
        h = rng.uniform(.119,.263)
        x = cos(a)*rng.uniform(.093,.187)
        y = sin(a)*rng.uniform(.06,.117)
        end = base+[x,y,h]
        elbow = .44*base+.56*end+[-.012,.015,-.026]
        f.pipe([base,.7*base+.3*elbow+[0,0,.024],elbow,end],
               [.0043,.0034,.0026,.0014],'6b4130',s=6,count=9)
        for k in range(7):
            t = .28+.71*k/6
            seed = elbow*(1-t)+end*t
            angle = a + k*2.4
            tip = seed + [.056*cos(angle),.041*sin(angle),rng.uniform(-.01,.04)]
            f.rod(seed,tip,.0013,'75482c',5,.0009)
            if season==0:
                sakura(f,tip,rng.uniform(.019,.036),rng)
                for i in range(2):
                    p = tip + [.014*cos(i*3),.019*sin(angle),.022*sin(i*4.5112)]
                    f.o(*p,.007,'ee92ad',h=.009,s=6)
            elif k%3:
                maple(f,tip,rng.uniform(-1.6,1.6),rng.uniform(.044,.061),
                      rng.choice(['e49d3c','d3632c','af3726','e99745','f9bf58']))
            else:
                for i in range(5):
                    p = tip+[.012*cos(i*2.4),.01*sin(i*2.4),.008*i]
                    f.o(*p,.009,'a12d23',s=6)


def oil_painting(season):
    """A study of the same lakeside chateau painted in four seasons."""
    palette = [
        ('5f8ea0','ffe7d4','8f9aa1','769171','a04358','f3a1b1','ffddd1','88a9b3','ffe9c7'),
        ('598298','fbe3a3','789496','516848','304733','788645','c1be62','527880','ffdf95'),
        ('b1775e','ffdd8f','ac7f6d','96562e','752d28','c65727','f0ab37','9a7870','ffdf87'),
        ('263863','d8cbea','747fa7','545e7e','1f3449','8ba8cc','e0e0ee','586885','ffe6ba'),
    ][season]
    sky,sun,ridge,pine,dark,leafcol,lit,water,light = palette
    rng = random.Random(673)
    img = Image.new('RGB',(480,640))
    d = ImageDraw.Draw(img)

    def ink(c,adjust=0):
        return tuple(np.clip(rgb(c)+adjust,0,255).astype(int))

    def dab(x,y,w,h,c,v=9):
        d.ellipse((x-w,y-h,x+w,y+h),fill=ink(c,rng.gauss(0,v)))

    for i,c in enumerate(mix(sky,sun,np.linspace(0,1,365))):
        d.line((0,i,480,i),fill=ink(c))
    dab(178,198,32,32,'fff0cb',1)
    for i in range(110):
        dab(rng.randrange(480),rng.randrange(152,308),rng.randrange(12,58),rng.randrange(1,5),sun,8)
    for layer in range(3):
        pts = [(x,302+layer*24+43*sin(.021*x+layer)+rng.randrange(-8,8)) for x in range(-6,490,8)]
        d.polygon([*pts,(490,400),(0,400)],fill=ink(mix(ridge,pine,layer*.36)))
    for i,c in enumerate(mix(water,dark,np.linspace(0,.72,268))):
        d.line((0,372+i,480,372+i),fill=ink(c))
    for i in range(1420):
        x,y = rng.randrange(480),rng.randrange(373,642)
        c = light if abs(x-178)<rng.uniform(1,72) else water
        dab(x,y,rng.randrange(3,23),rng.uniform(.25,2),c,18)

    # Warm-lit towers, slate roofs, spires and a narrow reflected island.
    for i in range(80):
        dab(rng.randrange(185,398),rng.randrange(344,380),rng.uniform(14,31),8,pine)
    for x,z,w in [(251,285,38),(288,257,32),(334,271,39),(298,311,58),(220,304,29)]:
        d.rectangle((x-w//2,z,x+w//2,355),ink('dbc19c' if season!=3 else 'a9b1c8'))
        d.rectangle((x,z,x+w//2,355),ink('9b7461' if season!=3 else '687396'))
        d.polygon([(x-w*.69,z),(x,z-w*1.7),(x+w*.69,z)],ink('3b435b'))
        d.polygon([(x-w*.69,z),(x,z-w*1.7),(x,z)],ink('737687' if season!=3 else 'd9e4ef'))
        d.line((x,z-w*1.7,x,z-w*1.7-17),ink(light),width=2)
        for yy in range(z+14,350,17):
            for xx in [x-7,x+4]:
                d.rectangle((xx,yy,xx+5,yy+9),ink(light if season==3 else dark))
    for i in range(252):
        dab(rng.randrange(175,426),rng.randrange(341,371),rng.randrange(4,17),rng.randrange(3,9),pine,13)
    for edge,sign in [(0,1),(480,-1)]:
        for j in range(17):
            px = edge + sign*rng.randrange(44,203)
            py = rng.randrange(-15,287)
            paint.line(d,[(edge,580),(edge+sign*36,334),(edge+sign*46,py+48),(px,py)],rng.randrange(5,14),'#503728')
            for k in range(100):
                x = rng.gauss(px,28)
                y = rng.gauss(py-24,25)
                tone = dark if y>py-7 else lit if y<py-39 else leafcol
                dab(x,y,rng.randrange(3,15),rng.randrange(2,12),tone,14)
        for j in range(820):
            x = rng.randrange(241)
            y = rng.randrange(458,664)
            if x<(y-437)*.93:
                dab(edge+sign*x,y,9,5,rng.choice([lit,leafcol,dark,pine]),18)
    if season==3:
        for i in range(196):
            dab(rng.randrange(480),rng.randrange(640),1.5,2,'f2eada',4)
    tex = np.asarray(img.filter(ImageFilter.GaussianBlur(1.2)),float)
    yy,xx = np.indices((640,480))
    vignette = 1-.43*((xx/480-.5)**2+(yy/640-.5)**2)
    grain = np.random.default_rng(31).normal(0,3,(640,480,1))
    name = 'Chateau '+SEASONS[season]
    mesh.texture(name,tex*vignette[...,None]+grain)
    MANTEL.group('Painting | '+name).art(.8195,.277,2.617,.834,1.094,name)


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    clock()
    source_furniture()
    table_contacts()
    reading_lamp()
    hot = hearth()
    ornamental_hardware()
    shawl()
    quill()
    summer = bouquet_base()
    export('Common')
    for i,name in enumerate(SEASONS):
        if name == 'Winter':
            mesh.PARTS['Hearth | hot coals'] = hot
        teacup(i)
        pastry(i)
        bouquet(i,summer)
        oil_painting(i)
        export(name)


if __name__ == '__main__':
    main()
