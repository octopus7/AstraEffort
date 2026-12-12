"""Build a gilded bay, glazed French doors and embroidered silk for the UE salon.

Run with Python 3, NumPy and Pillow. Source helpers live in the read-only web
project. The resulting geometry and paintings are self contained in the GLBs.
"""
import sys
from pathlib import Path
import io
import numpy as np
from PIL import Image, ImageDraw

sys.dont_write_bytecode = True
PROJECT = Path(__file__).resolve().parents[1]
OUT = PROJECT / 'Saved' / 'Decor' / 'Architecture'
sys.path.insert(0, str(PROJECT.parent / 'Princess' / 'tools'))

import mesh
import architecture as original
from architecture import Bay, UNIT
from architecture_curtains import Drapery
from architecture_floor import RX, RY, CURVE, oak, tapestry
from decor import surface, ball, box, rod, lathe
from mesh import rgb, g, smooth

PI = np.pi
LEFT, RIGHT = .60*UNIT+.047, 1.90*UNIT-.047
EAST = 1.428*UNIT
WEST = 1.284*UNIT


def brocade():
    """Mirrored acanthus scrollwork with a pearl and fleur-de-lis centre."""
    tile = Image.new('L', (320, 448), 0)
    pen = ImageDraw.Draw(tile)
    for sign in [-1, 1]:
        def loc(x, y):
            return (int(160+sign*x), int(y))

        def bend(pts, tone, width):
            path = mesh.spline([loc(*p) for p in pts], 60)
            pen.line([tuple(p) for p in path], tone, width=width, joint='curve')

        def leaf(x, y, dx, dy, w, tone):
            size = np.hypot(dx, dy)
            a, b = -dy*w/size, dx*w/size
            t = np.linspace(0, 1, 24)
            blade = np.sin(PI*t)**.9
            outline = []
            for side in (1, -1):
                for f, r in zip(t[::side], blade[::side]):
                    bulge = r*(side+.42-.49*f)
                    outline.append(loc(x+dx*f+a*bulge, y+dy*f+b*bulge))
            pen.polygon(outline, tone)
            pen.line([loc(x,y), loc(x+dx*.73,y+dy*.73)], 45, 2)

        bend([(0,2),(35,55),(105,110),(140,169),(132,209),(93,214),(86,187),(104,179),(112,192)], 146, 5)
        bend([(0,20),(30,65),(83,110),(114,157),(122,186)], 85, 2)
        bend([(0,415),(29,377),(90,344),(129,289),(117,249),(86,247),(74,267),(87,281),(101,274)], 164, 6)
        bend([(0,432),(34,388),(99,349),(142,291)], 99, 3)
        for x,y,dx,dy,w in [(1,58,15,61,8),(44,78,-6,47,9),(71,102,-7,53,9),
                             (97,137,-17,38,6),(109,311,-33,11,6),(76,345,-22,-20,8),
                             (9,399,-1,-48,5),(15,306,38,-34,10),(49,336,-32,-12,7)]:
            leaf(x,y,dx,dy,w,138)
        bend([(0,330),(22,293),(60,257),(52,213),(30,187),(36,163),(64,171)], 202, 5)
        leaf(0,260,4,-134,14,202)
        leaf(7,243,33,-41,9,254)
        leaf(4,277,38,-18,7,214)
        leaf(0,351,28,-46,8,200)
        leaf(154,230,-21,-18,7,120)
        leaf(154,232,-21,15,6,133)
        for x,y,r in [(0,113,7),(0,372,6),(110,190,6),(100,272,7),(52,190,4),
                      (65,216,5),(41,280,4),(127,143,4),(60,360,5),(82,85,3)]:
            h,k = loc(x,y)
            pen.ellipse((h-r,k-r,h+r,k+r), 200)
    return np.asarray(tile).astype('f')/255


def wall_paint():
    # A short palette keeps this complex weave quieter than the dress fabric.
    filigree = brocade()
    h,w = filigree.shape
    y,x = np.mgrid[0:8*h,0:4*w]
    # Embossing has a narrow lit upper edge and a broader cast shadow.
    light = np.roll(filigree, (-4,-2), (0,1))
    shadow = np.roll(filigree, (5,3), (0,1))
    field = 245. - 26*filigree + 34*light - 26*shadow
    tone = np.stack([field+3+10*filigree,field-1,field-5-13*filigree],-1)
    tone = np.tile(tone,(8,4,1))
    tone += (1.7*np.cos(x*.178)+.95*np.sin(2.78*x))[:,:,None]
    # High frequency detail is filtered at image creation for the first mip.
    pic = Image.fromarray(np.clip(tone,0,255).astype('uint8'))
    mesh.texture('FleurDamask', np.asarray(pic.resize((640,1792),Image.Resampling.LANCZOS)))


def embroider():
    """Gilt-edged blue-grey silk with a repeating chain of small buds."""
    w,h = 512,2048
    y,x = np.mgrid[0:h,0:w]
    band = 1-smooth(.109,.117,(w-1-x)/w)
    motif = brocade()
    cloth = motif[(y*3)%448,(x*2)%320]
    filaments = 1.55*np.cos(x*1.78)+1.55*np.sin(y*2.51)
    tone = 249 - cloth*25 + 12*(np.roll(cloth,-2,0)-np.roll(cloth,2,0)) + filaments
    color = tone[...,None]*[1,.99,.965]
    color = mesh.mix(color, np.array([99,144,166])+filaments[...,None], band)
    for px, thick, c in [(444,2,'bc935d'), (451,2,'f5d898'), (458,2,'fff2d8'), (469,2,'896444'),
                         (474,1,'efd19a'), (501,2,'f3d897'), (505,1,'a37344'), (507,4,'fff0d7')]:
        color[:,px-thick:px+thick] = rgb(c)
    img = Image.fromarray(np.clip(color,0,255).astype('uint8'))
    pen = ImageDraw.Draw(img)
    for v in range(0,h,51):
        pen.polygon([(463,v+2),(468,v+14),(463,v+26),(458,v+14)],'#efd191')
        pen.ellipse((461,v+31,466,v+37),'#fff3da')
        pen.line([(487,v),(497,v+12),(487,v+24),(478,v+12),(487,v)],'#fae1b5',2)
        pen.ellipse((483,v+8,491,v+16),'#f5e7c6')
        pen.line([(487,v+24),(487,v+51)],'#edd5a9',2)
        pen.polygon([(487,v+40),(477,v+35),(477,v+29),(485,v+31)],'#e9cc90')
        pen.polygon([(487,v+47),(497,v+42),(497,v+36),(489,v+38)],'#ffe9c1')
    # The same threadwork runs along the scalloped hem and the swag.
    for x0 in range(0,449,56):
        pen.arc((x0-28,86,x0+28,126),0,180,'#ba9562',3)
        pen.arc((x0-28,80,x0+28,120),0,180,'#fff0cc',3)
        for side in [-1,1]:
            pen.polygon([(x0,114),(x0+side*18,96),(x0+side*13,107)],'#cdac72')
            pen.polygon([(x0,110),(x0+side*10,81),(x0+side*3,93)],'#e3c594')
        pen.ellipse((x0-3,75,x0+3,81),'#c19a5c')
        pen.ellipse((x0-4,108,x0+4,116),'#ffefc8')
    mesh.texture('LyonSilk',np.asarray(img))


def cornice(bay):
    """Continuous mitred cove above the doors, with a dentil course."""
    # Coordinate u=.9*d puts the cut at x=0, including on projecting lips.
    def course(name,profile):
        z,d,col = zip(*profile)
        d=np.asarray(d)[:,None]
        u=np.column_stack([.9*d, np.full_like(d,4.90*UNIT)])
        c=np.stack([rgb(value) for value in col])[:,None,:]
        surface(name,bay.p(u,np.asarray(z)[:,None],d),c,flip=bay.side<0)
    course('Crown moulding',[
        (3.61,0,'806853'),(3.622,.058,'987b5e'),(3.64,.075,'e4c9a6'),
        (3.655,.064,'c1a381'),(3.674,.065,'9f856c'),(3.714,.077,'715843'),
        (3.719,.119,'97836a'),(3.743,.135,'efdbb8'),(3.753,.122,'a69275'),
        (3.779,.136,'c8ad86'),(3.818,.153,'e1ccaa'),(3.846,.19,'cebb9b'),
        (3.854,.205,'8f7557'),(3.862,.236,'b79e7e'),(3.889,.24,'eddabd'),
        (3.908,.226,'a08868'),(3.948,.246,'d7c5a4'),(3.984,.312,'c6af88'),
        (4,.342,'8d785e')])
    course('Antique gilt | cornice',[
        (3.635,.075,'714828'),(3.644,.084,'e1b571'),(3.652,.079,'ffe1a2'),
        (3.658,.064,'8f6036')])
    course('Antique gilt | ceiling',[
        (3.999,.357,'997746'),(3.986,.369,'dfba7c'),(3.987,.382,'eec789'),
        (3.999,.392,'946434')])
    for u in np.arange(.132,4.9*UNIT-.024,.076):
        bay.solid('Crown moulding',u-.024,u+.024,3.666,3.72,.107,.041,'dbbf98')


def panel_detail(bay,left,right):
    count = 1 if left<.1 else 3
    base = 'c7b196' if bay.side<0 else 'dbc5a7'
    for i in range(count):
        a = left+(right-left)*i/count+.151
        b = left+(right-left)*(i+1)/count-.151
        top = (3.51 if left<.1 else 3.64)-.085
        # Denser sampling beside the narrow bevels, sparse on the flat field.
        xs=np.r_[a,a+.018,np.linspace(a+.052,b-.052,14),b-.018,b]
        zs=np.r_[1.09,1.126,np.linspace(1.19,top-.10,23),top-.036,top]
        u,z = np.meshgrid(xs,zs)
        shade = (1.09-.19*g(z-4.,.80)-.14*g(u,.34)
                 -.21*g(u-1.90*UNIT,.24)*g(z-1.,2)
                 -.12*g(u-a,.03)-.10*g(u-b,.03)
                 -.115*g(z-top,.085)-.09*g(z-1.09,.075))
        # The short panels at the apex share the same pattern repeat length.
        uv = np.stack([.5+(u-(a+b)/2)/1.091, (top-z)/2.56],-1)
        surface('Damask | French silk',bay.p(u,z,.002),shade[...,None]*rgb(base),
                uv=uv, paint='FleurDamask', flip=bay.side<0)
        for at,sign in [(a,1),(b,-1)]:
            bay.relief('Antique gilt | sprigs', at, 1.096, sign, .013, 1)
        bay.mould('Antique gilt | wainscot',a-.026,b+.026,.284,.709,.003,
                  .015,'cea56f',.008,True)
        bay.mould('Boiserie | inner bevel',a+.004,b-.004,.314,.679,.002,
                  .020,'cebaa0',.009)
        # Small gilt fans cut flush into the lower corners.
        for at,sign in [(a,1),(b,-1)]:
            along,across=np.meshgrid(np.linspace(.005,.107,9),[-1.,0.,1.])
            width=.013*np.sin(PI*along/.108)
            for angle in [.22,.785,1.35]:
                dx=along*np.cos(angle)+across*width*np.sin(angle)
                dy=along*np.sin(angle)-across*width*np.cos(angle)
                p=bay.p(at+sign*(.03+dx),.653-dy,.006+width*(1-across**2)*.42)
                surface('Antique gilt | wainscot',p,rgb('cfa36a')*(1.-.22*across[...,None]),
                        flip=bay.side*sign<0)
    for h,r in [(.156,.004),(.872,.006),(.915,.004),(3.734,.007),(3.863,.008)]:
        rod('Antique gilt | reeding',bay.p(left,h,.065),bay.p(right,h,.065),r,'c19258',9)


def glass(bay,left,right,depth,upper=False):
    """Each individual light has a full UV square for edge frost."""
    mid = (left+right)/2
    if upper:
        cols = [(left,mid-.012),(mid+.012,right)]
        rows = [(2.682,3.087),(3.115,3.512)]
    else:
        cols = [(left+.051,mid-.016),(mid+.016,right-.051)]
        rows = [(.624,1.088),(1.118,1.560),(1.590,2.030),(2.060,2.508)]
    uv = np.array([[[0.,1.],[1.,1.]],[[0.,0.],[1.,0.]]])
    for x0,x1 in cols:
        for z0,z1 in rows:
            u,z = np.meshgrid([x0,x1],[z0,z1])
            surface('Glazing | beveled panes',bay.p(u,z,depth),'ffffff',uv=uv,
                    paint='Crystal',flip=bay.side<0)


def door_trim(bay,l,r,d):
    bay.mould('Antique gilt | French door',l+.142,r-.142,.15,.468,d,
              .012,'cfa46a',.006,True)
    # Three-leaf anthemion in the centre of each lower panel.
    mid = (l+r)*.5
    for s in [-1,1]:
        bay.relief('Antique gilt | French door',mid,.276,s,d+.009,1)
    for z in [.276,.255]:
        ball('Antique gilt | French door',bay.p(mid,z,d+.014),[.015,.015,.009],'c8a572',10,6)


def canopy(bay):
    """A swag of pleated shot silk thrown across the brass rail."""
    name = 'Sapphire voile | lambrequin'
    def coords(t,q):
        arch = np.maximum(0,np.sin(PI*t))**.87
        u = .486+2.382*t
        drop = (.10+.487*arch)*q
        h = 3.735-drop-.16*arch
        d = .292+.027*np.sin(7*PI*q+1.7*arch)*(.3+.7*arch)+.059*arch
        return u,h,d,arch
    t,q = np.meshgrid(np.linspace(0,1,121),np.linspace(0,1,58))
    u,h,d,arch = coords(t,q)
    phase=7*PI*q+1.7*arch
    folds = (.938+.115*np.cos(phase)-.086*np.sin(phase)
             -.034*np.cos(2*phase+.9)-.13*g(q-.992,.028)+.055*arch)
    c = mesh.mix('63819b','c7d9df',.19+.32*arch+.11*q)
    uv=np.stack([.025+.81*t,.035+.335*(1-q)],-1)
    surface(name,bay.p(u,h,d),c*folds[...,None],flip=bay.side>0,
            uv=uv,paint='LyonSilk')
    for level,width,col in [(.93,.012,'d6b376'),(.952,.004,'fff2bf'),(.993,.023,'c39b5a'),(1.002,.006,'f6d596')]:
        t,q = np.meshgrid(np.linspace(0,1,121),[level-width,level])
        u,h,d,arch = coords(t,q)
        surface(name,bay.p(u,h,d+.004),rgb(col)*(.95+.11*arch[...,None]),flip=bay.side>0)
    for i in range(49):
        t = i/48
        u,h,d,arch = coords(t,1.)
        accent = (i%4==0)
        length = .057 if accent else .026+.014*(i%2)
        p = bay.p(u,h-length,d)
        rod('Antique gilt | drops',p,bay.p(u,h,d),.0035,'dcc18f',6)
        ball('Antique gilt | drops',p,[.011,.011,.020] if accent else [.007,.007,.009],
             'f4ddaa' if accent else 'ccb081',8,5)
        if accent:
            lathe(name,p-[0,0,.078],[(0,.017),(.006,.020),(.049,.010),(.064,.006)],
                  '7c9db2',10)
            lathe('Antique gilt | drops',p-[0,0,.077],
                  [(0,.019),(.008,.021),(.011,.019)],'efc581',10)
    for u in [.5,2.855]:
        # A gathered rosette and small pearl on each shoulder.
        for i in range(8):
            a = i*PI/4
            ball('Antique gilt | rosettes',bay.p(u+.046*np.sin(a),3.635+.046*np.cos(a),.316),
                 [.032,.028,.034],'be945a' if i%2 else 'ebc78c',10,6)
        ball('Antique gilt | rosettes',bay.p(u,3.635,.346),[.03,.03,.03],'fff3da',12,7)


def shell():
    mesh.texture('Crystal',np.ones((8,8,3))*255)
    wall_paint()
    embroider()
    for side,split in [(-1,WEST),(1,EAST)]:
        bay=Bay(side)
        bay.room()
        cornice(bay)
        panel_detail(bay,0,.60*UNIT)
        panel_detail(bay,1.90*UNIT,4.90*UNIT)
        glass(bay,LEFT,split,-.01,True)
        glass(bay,split,RIGHT,-.01,True)
        glass(bay,split,RIGHT,-.008)
        door_trim(bay,split,RIGHT,.014)
        if side<0:
            glass(bay,LEFT,split,-.008)
            door_trim(bay,LEFT,split,.014)
        else:
            # The moving shutter gets its own interchangeable component.
            del mesh.PARTS['Open leaf | French doors']
        original.curtains(bay)
        for inner in [True,False]:
            drape = Drapery(bay,inner)
            groups=mesh.PARTS[drape.name]
            pos,n,c,_,indices=groups['Ink'].pop(0)
            v,u=pos.shape[:2]
            s,t=np.meshgrid(np.linspace(0,1,u),np.linspace(0,1,v))
            uv=np.stack([s,t],-1)
            # The canopy shades the pleats underneath. The stripe on the
            # sash and its gilt stitching share the voile's wind deformation.
            tint = c*(1-.23*smooth(.80,.97,t))[...,None]+smooth(.90,.95,s)[...,None]*12
            groups['LyonSilk'].append((pos,n,tint,uv,indices))
            for h0,h1,col in [(.17,.83,'7895a7'),(.21,.28,'ffd694'),(.72,.79,'ffd694')]:
                a,b=np.meshgrid(np.linspace(0,1,27),[h0,h1])
                z=1.10+.13*(1-a)**1.6+.083*b
                p,_,_=drape.coord(a,z,.012+.008*np.sin(PI*b),True)
                surface(drape.name,p,rgb(col)*(.87+.17*a[...,None]),flip=drape.reverse)
        canopy(bay)
    box('Ceiling',[0,1.25,4.025],[10,8.5,.05],'d7c5a7')


def savonnerie(w,h):
    """A muted celadon field with smaller curved vines between the original roses."""
    image = Image.fromarray(tapestry(w,h))
    pen = ImageDraw.Draw(image)
    def xy(x,y):
        return (round(.5*w*(1+x/RX)),round(.5*h*(1+y/RY)))
    def dotted(x,y,r,col):
        pen.ellipse([xy(x-r,y-r),xy(x+r,y+r)],fill=col)
    def curlicue(x,y,a,b):
        path = [(x+a*(.076+.051*np.cos(t)*(1-t/9)),y+b*(.071+.063*np.sin(t)*(1-t/8)))
                for t in np.linspace(.7,6.33,29)]
        pen.line([xy(*p) for p in path],fill='#53696e',width=4)
        pen.line([xy(*p) for p in path],fill='#a7aea1',width=2)
        dotted(*path[-1],.006,'#c7bd9e')
    for j in range(-6,7):
        for i in range(-5,6):
            x,y = .325*(i+.5*(j%2)),.31*j
            if (abs(x/RX)**CURVE+abs(y/RY)**CURVE)>.405:
                continue
            for sign in [-1,1]:
                curlicue(x,y,sign,-sign)
                dotted(x,y+sign*.085,.012,'#865e46')
                dotted(x,y+sign*.085,.008,'#d5b783')
            dotted(x+.157,y,.012,'#b89569')
            dotted(x+.157,y,.007,'#dfc699')
    return np.asarray(image)


def ambient(x,y):
    """Shade only permanent walls here. Furniture occlusion follows its visibility in UE."""
    shade = .37*g(5.4-y-.9*abs(x)-.045,.125)
    shade += .35*g(abs(x)-1.785,.23)*g(y-3.52,.18)
    return np.clip(.985+.075*g(x-.06,1.85)*g(y-2,1.93)-shade,.42,1.10)


def floor():
    rng = np.random.default_rng(827)
    for rug in [False,True]:
        w,h,rx,ry,cy,name = ((2048,2560,RX,RY,0,'Aubusson') if rug
                             else (3072,2560,5.,4.25,1.25,'Oak'))
        base = savonnerie(w,h) if rug else None
        canvas = np.empty((h,w,3),'uint8')
        ys = cy+np.linspace(-ry,ry,h,dtype='f')
        for row in range(0,h,64):
            x,y = np.meshgrid(np.linspace(-rx,rx,w,dtype='f'),ys[row:row+64])
            raw = base[row:row+64].astype('f') if rug else oak(x,y)
            if rug:
                field = np.clip((raw[:,:,2]-raw[:,:,0]+19)/27,0,1)
                raw += field[...,None]*[-27,-9,6]
                stitch = np.cos(x*709)*np.sin(y*486)
                raw *= (.998+.026*np.cos(x*909)+.012*np.sin(y*674)+.051*stitch)[...,None]
                raw += np.gradient(raw[:,:,0],axis=1)[:,:,None]*.10
                raw += rng.normal(0,3.5,x.shape)[...,None]
            else:
                # Thin parallel strands double back where planks meet.
                a,b = (x+y)*6.5473,(y-x)*6.5473
                along = (np.floor(a)-np.floor(b))%12<6
                short = np.where(along,b,a)
                long = np.where(along,a,b)
                strand = short+.04*np.sin(.75*long+.2*short)
                grain = np.sin(103*strand+3.6*np.sin(7*short+.02*long))
                raw *= (.99+.029*grain+.019*np.cos(55*strand))[...,None]*[1.,.983,.97]
                raw += rng.normal(0,1.6,x.shape)[...,None]
            raw *= ambient(x,y)[...,None]
            canvas[row:row+64] = np.clip(raw+.5,0,255)
        data = io.BytesIO()
        Image.fromarray(canvas).save(data,'JPEG',quality=95,subsampling=0)
        mesh.IMAGES[name] = data.getvalue()
        if rug:
            t,r = np.meshgrid(np.linspace(0,-2*PI,257),[.000001,.994,.998,1.])
            def coord(q):
                return r*np.sign(q)*abs(q)**(2/CURVE)
            xx,yy=coord(np.cos(t)),coord(np.sin(t))
            zz = np.where(r<.998,.004,np.where(r==1.,.00075,.0055))
        else:
            xx = np.array([[-1.,0,1],[-1.,0,1]])
            yy = np.array([[-1.,-1.,-1.],(5.47-.90*rx*abs(xx[1])-cy)/ry])
            zz=np.zeros_like(xx)
        p = np.stack([rx*xx,cy+ry*yy,zz],-1)
        uv = np.stack([xx,yy],-1)*.5+.5
        surface(name,p,'ffffff',uv=uv,paint=name)


def save(name, expected_panes):
    assert len(mesh.PARTS['Glazing | beveled panes']['Crystal']) == expected_panes
    for group in mesh.PARTS.values():
        for paint,parts in group.items():
            assert paint in ('Ink','Contour') or paint in mesh.IMAGES
            for pos,norm,col,uv,tri in parts:
                assert np.isfinite(uv).all()
                assert uv.min()>=0 and uv.max()<=1
    print(name,flush=True)
    mesh.export(OUT/(name+'.glb'),transparent=('Crystal',))
    mesh.PARTS.clear()
    mesh.IMAGES.clear()


def build():
    OUT.mkdir(parents=True,exist_ok=True)
    shell()
    floor()
    save('Common',40)
    for opened in (True,False):
        mesh.texture('Crystal',np.ones((8,8,3))*255)
        bay = Bay(1,opened)
        l,r = (0,EAST-LEFT) if opened else (LEFT,EAST)
        bay.shutter(l,r,opened=opened)
        door_trim(bay,l,r,.044 if opened else .014)
        glass(bay,l,r,.022 if opened else -.008)
        save('Open' if opened else 'Closed',8)


if __name__=='__main__':
    build()
