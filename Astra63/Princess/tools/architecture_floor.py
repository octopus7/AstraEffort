"""Inlaid oak and botanical Savonnerie carpet, with shared projected sunlight."""
import io

import numpy as np
from PIL import Image, ImageDraw
import mesh
from mesh import smooth, g
from decor import surface

RX, RY, CURVE = 2.20, 2.84, 1.56
PI = np.pi


def daylight(x, y, ground, rug):
    # Trace a bundle of parallel sun rays towards each glazed wall.
    sun = np.zeros_like(x)
    for side in [-1, 1]:
        d = (5.40 - y - side*.90*x) / (1 + side*.90*.305)
        u = side * (x+.305*d)
        f = .008+.025*np.maximum(d, 0)
        glare = smooth(.57-f, .72+f, u) * smooth(1.85+f, 1.78-f, u)
        glare *= smooth(3.06+f, 2.91-f, d)*smooth(-.05, .07, d)
        opening = smooth(.84, .71, u) + smooth(1.42, 1.54, u) if side>0 else 1.
        cast = g(u-1.421, .033+f*.50)
        cast += .86*g(u-.79, .055+f*.52) if side>0 else 0
        cast += .84*(g(u-1.645, .017+.44*f)+g(u-1.015, .018+.45*f))*opening
        cast += .76*sum(g(d-k,.028+.60*f) for k in (.61,1.16,1.75,2.32,2.89))*opening
        glare *= 1.-np.clip(cast,0,1)*.77
        sun += glare * (1. if side>0 else .56)*smooth(3.7, 1.8, d)
    sky = .5*g(x-1.18,.37)*g(y-2.2,2.0)+.3*g(x+1.1,.39)*g(y-2.7,1.8)
    diffuse = g(x-.15, 1.65) * g(y-3, 2.66)
    shade = .36*g(x+1.66,.49)*g(y-1.43,.50)+.18*g(x-1.90,.52)*g(y-1.48,.55)
    shade += .34*g(x-1.395,.35)*g(y-.737,.30)
    for dx,dy in [(-1.46,1.233),(-1.85,1.622)]:
        for sign in [-1,1]:
            shade += .24*g(x-dx-.21*sign,.115)*g(y-dy-.22*sign,.109)
    shade += .25*g(x+2.28,.65)*g(y-2.83,.57)
    shade += .37*g(5.4-y-.9*abs(x)-.045,.125)
    shade += .35*g(abs(x)-1.785,.23)*g(y-3.52,.18)
    luminance = np.clip(.86 + .20*diffuse + .05*np.sin(x*3+y) - shade,.43,1.13)
    ground = ground*luminance[...,None] + sky[...,None]*[68,81,96]
    warm = np.array([255,227,184]) if not rug else np.array([255,240,208])
    lit = ground*.58+warm*.626
    ground += (lit-ground)*sun[...,None]
    if rug:
        ground *= 1-.27*(g(x,.24)*g(y+.05,.15))[...,None]
    return np.clip(ground, 0,255)


def oak(x, y):
    pitch, span = .108, 6
    u, v = (x+y)/pitch/np.sqrt(2), (y-x)/pitch/np.sqrt(2)
    h = (np.floor(u)-np.floor(v)) % (2*span) < span
    a = np.where(h, (u-np.floor(v)),(v-np.floor(u)-1))%(span*2)
    b = np.where(h,v,u)%1
    key = np.where(h, np.floor(u-a)*2.57+np.floor(v)*.77, np.floor(v-a)*2.36+np.floor(u)*.82)
    rng = np.sin(key*25.41+.22)*np.cos(key*14.05-.5)
    whorl = b+.06*np.sin(a*1.23+key)+.25*g(a-3.-rng,.52)*g(b-.59,.23)
    wave = np.sin(whorl*34+np.sin(whorl*10+key)*2+np.cos(a*2.5+key)*.28+key)
    fibers = .011*np.sin(whorl*111+key)+.026*np.sin(whorl*14+key) + .021*wave
    seam = np.minimum(np.minimum(a,span-a),np.minimum(b,1-b))
    level = 1+fibers+.10*rng+.055*h-.36*g(seam,.041)+.10*g(seam-.065,.020)
    outline = (abs(x/RX)**CURVE+abs(y/RY)**CURVE)**(1/CURVE)
    level *= 1-.33*g(outline-1,.012)
    return level[...,None]*np.array([145,104,75])


def tapestry(w, h):
    """Draw repeated roses, leaves and scalloped lace in local tangent frames."""
    img = Image.new("RGB", (w,h), '#899292')
    pen = ImageDraw.Draw(img)
    theta = np.linspace(0,2*PI,1601)
    def spow(v):
        return np.sign(v)*abs(v)**(2/CURVE)
    rim = np.stack([RX*spow(np.cos(theta)), RY*spow(np.sin(theta))], -1)
    scale = np.array([w/(RX*2),h/(RY*2)])
    off = np.array([w,h])/2
    def xy(v):
        return tuple((off+scale*v).astype(int))
    def disk(v,r,c):
        x,y = xy(v)
        d = round(r*scale[0])
        pen.ellipse((x-d,y-d,x+d,y+d),fill='#76543f',outline='#76543f')
        if d>=2:
            pen.ellipse((x-d+1,y-d+1,x+d-1,y+d-1),fill=c)
    def border(s,c):
        pen.polygon([xy(p) for p in rim*s], c)
    def line(points,c,k=1):
        pen.line([xy(p) for p in points], fill=c,width=k,joint='curve')
    def petal(p,v,width,hue,accent):
        n=np.array([-v[1],v[0]])*width
        pts = [p,p+.21*v+n*.84,p+.60*v+n,p+.86*v+n*.55,p+v,p+.73*v-n*.8,
               p+.39*v-n,p+.18*v-n*.69,p]
        pen.polygon([xy(pt) for pt in pts], hue)
        line(pts,'#74523f',1)
        line([p,p+v*.38+n*.29,p+v*.75],accent,2)
    def flower(center,radius,shift,petals=8):
        for i in range(petals):
            a = 2*PI*i/petals+shift
            dv = np.array([np.cos(a),np.sin(a)])
            petal(center,dv*radius,.25,'#ae7960','#e3c697')
        disk(center,radius*.45,'#d1a778')
        for i in range(5):
            a = 2*PI*i/5+shift
            disk(center+radius*.26*np.array([np.cos(a),np.sin(a)]),radius*.14,'#ecd7b0')
        disk(center,radius*.14,'#8b6048')
    def frames(count):
        arc = np.cumsum(np.r_[0,np.linalg.norm(np.diff(rim,axis=0),axis=1)])
        for i in range(count):
            j = np.searchsorted(arc,(i+.5)*arc[-1]/count)
            v = rim[j+1]-rim[j-1]
            tangent = v/np.linalg.norm(v)
            yield rim[j],tangent,np.array([-tangent[1],tangent[0]])
    for s,c in [(1,'#45372e'),(.995,'#c1ad8b'),(.991,'#787b79'),(.983,'#95958a'),(.978,'#766150'),
                (.975,'#d6b886'),(.970,'#834f3b'),(.966,'#dbbb8c'),(.962,'#b69471'),
                (.955,'#d7c09f'),(.848,'#b08b66'),(.844,'#744d3c'),(.840,'#dbc699'),
                (.833,'#946745'),(.829,'#b19b7b'),(.824,'#ccb08c'),(.810,'#896747'),
                (.806,'#e3c7a0'),(.802,'#848d8f')]:
        border(s,c)
    for p,t,n in frames(172):
        disk(p*.949,.007,'#b18354')
        disk(p*.818,.011,'#84715e')
        disk(p*.983,.007,'#e2cfaf')
    for p,t,n in frames(48):
        center = p*.901
        for k in [-1,1]:
            for arm in [-1,1]:
                start = center+t*(.047*k)
                v1 = t*.062*k+n*arm*.047
                v2 = t*.083*k-n*arm*.022
                petal(start,v1,.22,'#7b8079','#dbc99f')
                petal(start+v1*.6,v2,.20,'#aa8965','#ebcc98')
                disk(start+n*.056*arm,.011,'#c69670')
        flower(center,.072,.5,7)
    for p,t,n in frames(24):
        # Acanthus pendants hanging from the woven border.
        center = p*.801
        for side in [1,-1]:
            angle = np.linspace(.1,6.8,36)
            a = (.095-.011*angle)
            out = center+t*side*.122+n*.102
            scroll = [center]+[out+t*side*rr*np.cos(q)-n*rr*np.sin(q) for q,rr in zip(angle+1.83,a)]
            line(scroll,'#654633',9)
            line(scroll,'#d2b889',6)
            for i in [4,8,11,15]:
                petal(scroll[i], (scroll[i]-out)*.97,.32,'#c69f70','#f6ddae')
            petal(center+.04*n,(t*.105*side+n*.048),.25,'#dfc8a2','#957356')
            petal(center+.12*n,t*.063*side+n*.10,.32,'#b18557','#f3dba5')
        petal(center+.09*n,n*.194,.23,'#e1caa7','#956743')
        flower(center+.082*n,.058,.1,6)
        disk(center+.305*n,.013,'#caa97f')
    # Smaller repeating blossoms in the central duck-egg field.
    for j in range(-6,7):
        for i in range(-5,6):
            center=np.array([.325*(i+.5*(j%2)),.31*j])
            if sum(abs(center/[RX,RY])**CURVE)>.405:
                continue
            flower(center,.058,.35,6)
            for k in [-1,1]:
                arm=np.array([.16,.16*k])
                stalk=[center+arm*t+np.array([1,-k])*.019*np.sin(6*t) for t in np.linspace(0,1,14)]
                line(stalk,'#87694f',5)
                line(stalk,'#c9aa78',3)
                petal(stalk[6],np.array([.07,-.014*k]),.25,'#cdb48a','#f1d3a4')
                petal(stalk[9],np.array([-.013,.071*k]),.25,'#b39671','#dfc49b')
    return np.asarray(img)


def floor():
    rng = np.random.default_rng(713)
    for rug in (False,True):
        w,h,rx,ry,cy,name = (1536,1792,RX,RY,0,'Aubusson') if rug else (2304,1920,5.,4.25,1.25,'Oak')
        base = tapestry(w,h) if rug else None
        canvas = np.empty((h,w,3),'uint8')
        for row in range(0,h,64):
            x,y = np.meshgrid(np.linspace(-rx,rx,w,dtype='f'),
                              cy+np.linspace(-ry,ry,h,dtype='f')[row:row+64])
            raw = base[row:row+64].astype('f') if rug else oak(x,y)
            lit = daylight(x,y,raw,rug)
            if rug:
                lit *= (.986+.016*np.cos(x*908)+.023*np.sin(y*574))[...,None]
            # Low amplitude pigment variation avoids flat surfaces in broad light.
            lit += rng.normal(0,2.4 if rug else 1.,x.shape)[...,None]
            canvas[row:row+64] = np.clip(lit+.5,0,255)
        blob = io.BytesIO()
        Image.fromarray(canvas).save(blob,'JPEG',quality=93,subsampling=0)
        mesh.IMAGES[name] = blob.getvalue()
        if rug:
            t,r = np.meshgrid(np.linspace(0,-2*PI,257),[.000001,.997,1.])
            def coord(q):
                return r*np.sign(q)*abs(q)**(2/CURVE)
            xx,yy=coord(np.cos(t)),coord(np.sin(t))
            zz = np.where(r<1,.004,.0006)
        else:
            xx = np.array([[-1.,0,1],[-1.,0,1]])
            yy = np.array([[-1.,-1.,-1.],(5.47-.90*rx*abs(xx[1])-cy)/ry])
            zz=np.zeros_like(xx)
        p = np.stack([rx*xx,cy+ry*yy,zz],-1)
        uv = np.stack([xx,yy],-1)*.5+.5
        surface(name,p,'ffffff',uv=uv,paint=name)
