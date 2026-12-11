"""Painted decorative surfaces for the music room."""
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from mesh import texture, spline, rgb
from math import pi, sin, cos

def line(d, pts, w, col):
    d.line([tuple(x) for x in spline(pts, max(12,len(pts)*5))], fill=col,width=w,joint="curve")

def flower(d,x,y,r,tone,n=7):
    for a in np.arange(n)*2*pi/n:
        points=np.array([(0,0),(.53,.23),(.84,.28),(1,.17),(1.05,0),(.94,-.2),(.76,-.28),(.48,-.21)])
        points=points@np.array([[cos(a),sin(a)],[-sin(a),cos(a)]])*r
        d.polygon(list(map(tuple,points+[x,y])),fill=tone)

def damask():
    img=Image.new("RGB",(512,512),"#8797a6")
    d=ImageDraw.Draw(img)
    def spray(x,y,off,col):
        for sign in [-1,1]:
            def path(pts,w=5):
                line(d, [(x+px*sign,y+py+off) for px,py in pts],w,col)
            path([(0,74),(12,52),(9,42),(8,31)],8)
            path([(0,83),(14,28),(42,-13),(78,-32),(93,-17),(83,-9),(75,-14)],5)
            path([(0,82),(18,54),(37,27),(74,10),(90,16),(89,27),(82,26)],6)
            path([(0,85),(27,65),(54,65),(64,52),(53,48),(50,56)],6)
            path([(0,-5),(15,-33),(45,-53),(60,-73),(52,-81),(44,-76)],6)
            path([(6,-53),(23,-84),(19,-103),(10,-97)],6)
            for cx,cy,tilt,r in [(14,30,-.3,19),(26,3,-.47,20),(48,-20,-.58,13),(28,39,-.9,13),
                                 (42,25,-.6,17),(63,16,-.6,14),(31,62,-1.3,17),(15,-30,-.22,18),
                                 (30,-42,-.31,20),(45,-55,-.37,14),(15,-67,-.3,11),(30,-90,-1.0,12)]:
                pts=np.array([(0,0),(.48,.45),(.91,.42),(1.56,-.04),(.99,-.28),(.73,-.45),(.44,-.42)])
                pts=pts@np.array([[sin(tilt),-cos(tilt)],[cos(tilt),sin(tilt)]])*r
                d.polygon(list(map(tuple, (pts+[cx,cy])*[sign,1]+[x,y+off])),fill=col)
            path([(0,89),(29,89),(85,63),(107,29),(111,-10)],2)
            path([(0,114),(27,108),(83,80),(119,41),(126,9)],2)
        path([(0,100),(0,-106)],4)
        for yy,rad in [(-108,12),(-51,10),(-18,12),(11,8),(83,12),(112,7)]:
            flower(d,x,y+yy+off,rad,col,6)
    for y in range(-1,5):
        for x in range(-1,4):
            cx=x*256+(y%2)*128
            cy=y*256
            spray(cx,cy,4,"#75818b")
            spray(cx,cy,0,"#ded4bc")
    arr=np.asarray(img.filter(ImageFilter.GaussianBlur(.65)),float)
    arr+=np.random.default_rng(879).normal(0,5,(512,512,1))
    arr+=np.sin(np.arange(512)*1.5)[None,:,None]*3
    texture("Lyon silk",np.tile(arr,(3,3,1)))

def rococo():
    img=Image.new('RGB',(800,200),'#7e5037')
    d=ImageDraw.Draw(img)
    for off,color in [(6,'#462a22'),(0,'#c18c5f'),(2,'#95613f')]:
        for s in [-1,1]:
            def scroll(points,width):
                line(d,[(400+x*s,y+off) for x,y in points],width,color)
            scroll([(0,144),(42,158),(96,132),(159,76),(217,67),(240,89),(226,110),(206,101),(210,89)],12)
            scroll([(18,157),(39,138),(35,119),(20,115),(16,128),(24,130)],9)
            scroll([(71,148),(125,143),(190,123),(233,140),(256,137),(283,117),(310,113),(330,128)],9)
            scroll([(93,135),(115,106),(117,73),(105,66),(99,77),(106,79)],12)
            scroll([(129,93),(144,59),(171,48)],9)
            scroll([(239,117),(278,77),(303,67),(334,78),(337,95),(321,100),(316,91)],11)
            scroll([(285,92),(308,51),(333,47)],7)
            scroll([(336,124),(355,110),(376,112)],7)
        for k in range(-4,5):
            a=k*.265
            x,y=400+sin(a)*92,119-cos(a)*85+off
            line(d,[(400,130+off),((400+x)/2,55+off), (x,y)],13,color)
            d.ellipse((x-10,y-8,x+10,y+8),fill=color)
        flower(d,400,151+off,18,color)
    a=np.array(img.filter(ImageFilter.GaussianBlur(.85)),float)
    texture('Regency carving',a)
    texture('Limestone carving',a*[.77,1.08,1.28]+[112,98,88])

def landscape():
    r=random.Random(831)
    pic=Image.new('RGB',(480,600))
    d=ImageDraw.Draw(pic)
    for y in range(600):
        d.line((0,y,480,y),tuple(int(np.interp(y,[0,205,322,438,599],c)) for c in
               [[122,217,197,126,60],[147,195,171,121,55],[156,152,117,70,41]]))
    def dab(x,y,a,b,c,v=12):
        col=tuple(np.clip(rgb(c)+r.gauss(0,v),0,255).astype(int))
        d.ellipse((x-a,y-b,x+a,y+b),col)
    for i in range(130):
        dab(r.randint(0,480),r.randint(125,219),r.randint(14,55),r.randint(1,7),'d3be93',6)
    d.polygon([(195,485),(236,361),(306,353),(378,513),(480,568),(480,600),(100,600)],'#a58258')
    for k in range(3):
        for x in range(0,480,17):
            y=320-abs(x-260)*(.54+.31*k)+20*k+r.uniform(-26,26)
            for _ in range(83):
                dab(r.gauss(x,16),r.gauss(y,17)+r.random()*110,r.uniform(3,17),r.uniform(4,15),
                    ['9c9667','787344','4b5135'][k],17)
    for i in range(1500):
        x=r.randint(0,480)
        y=r.randint(379,600)
        dab(x,y,r.uniform(6,22),r.uniform(1,3),'ab8458' if abs(x-273)<(y-339)*.65 else '56502c',17)
    for x0 in [0,468]:
        s=1 if x0==0 else -1
        for k in range(22):
            tx=r.randint(80,220)*s+x0
            ty=r.randint(-12,240)
            line(d,[(x0+s*34,459),(x0+s*65,190),(tx*.6+x0*.4,ty+31),(tx,ty)],r.randint(3,13),'#453729')
            for i in range(141):
                x,y=r.gauss(tx,32),r.gauss(ty-17,22)
                dab(x,y,r.uniform(2,12),r.uniform(2,9),'636135' if y<ty else '393b26',16)
        for k in range(6):
            x=x0+s*(k*26+25)
            d.rectangle((x,429-k*5,x+15,533-k*10),'#98825f')
            d.rectangle((x,429-k*5,x+4,533-k*10),'#c2a373')
        line(d,[(x0,429),(x0+s*195,393)],15,'#ad936c')
        for k in range(16):
            tx=x0+s*r.uniform(4,148)
            ty=r.uniform(329,404)
            for i in range(80):
                x,y=r.gauss(tx,12),r.gauss(ty,12)
                dab(x,y,r.uniform(2,9),r.uniform(2,7),'8c95a4' if y<ty else '536274',19)
    y,x=np.indices((600,480))
    v=1-.29*((x/480-.5)**2+(y/600-.5)**2)
    a=np.array(pic.filter(ImageFilter.GaussianBlur(1.8)),float)
    a=a*v[...,None]*.81+np.random.default_rng(42).normal(0,4,(600,480,1))+[13,5,9]
    texture('Afternoon in the garden',a)

def hearth():
    rng=np.random.default_rng(6874)
    y,x=np.indices((512,512))
    a=np.exp(-((x-248)/233)**2-((y-397)/121)**2)
    q=np.exp(-((x-255)/304)**2-((y-265)/341)**2)
    brick=((x+(y//38)*56)%114<2)|(y%38<2)
    val=np.broadcast_to(rgb('201b1e'),(512,512,3)).copy()
    val+=a[...,None]**2*rgb('251b17')+q[...,None]*rgb('180d07')
    val-=brick[...,None]*(3+11*a[...,None])
    val+=rng.normal(0,2.3,(512,512,1))
    texture('Hearth bricks',val)

def paint():
    hearth()
    damask()
    rococo()
    landscape()
