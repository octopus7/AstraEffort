"""MERCY CREEK. All coordinates in meters in Blender's XYZ with the actor facing +Y.
Run with blender --background --factory-startup --python art/person.py"""
from pathlib import Path
from math import sin,cos,tau,pi,sqrt,exp
from mathutils import Vector
import sys, random
import bpy

home=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(home/'art'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(1894)
V=[]; F=[]; C=[]; W=[]; UV=[]; fabric=[]
slot=0
part=0

def clamp(f): return min(1,max(0,f))
def blend(a,b,f):
    f=clamp(f)
    return {a:1-f,b:f}
def vert(co,c,w):
    h,mul=c if type(c)==tuple else (c,1)
    m=mul*(rng.uniform(.985,1.015) if w in ('Head','Jaw') else rng.uniform(.94,1.06))
    C.append([clamp(int(h[2*k:2*k+2],16)/255*m) for k in range(3)]+[1])
    W.append({w:1} if type(w)==str else w)
    # 1 felt, 2 oilskin, 3 twill, 4 kerchief, 5 hem, 6 brass, 7 hair,
    # 8 skin, 9 eyes, 10 bridle leather, 11 shoulder cape, 12 sleeves.
    kind=part or slot or 10
    if h in ('d7a154','c2894a'):kind=6
    elif not slot and w in ('Braid','Beard'):kind=7
    elif not slot and ((w in ('Head','Jaw') and part==8) or h=='be7853'):
        kind=7 if h in ('44251a','4a291b','321d16','62321f','452418','523027') else 8
        if h in ('d6c7ae','323323','746744','231d16','fff4cb'):kind=9
    UV.append(slot/16)
    fabric.append(kind)
    V.append(tuple(co))
    return len(V)-1
def skin(fn,n,levels,col,bone='Head'):
    prev=None
    for j in range(levels+1):
        v=j/levels
        row=[]
        for i in range(n):
            a=i*tau/n
            row.append(vert(fn(a,v),col(a,v) if callable(col) else col,bone(a,v) if callable(bone) else bone))
        if prev:
            for i in range(n):
                F.append((prev[i-1],row[i-1],row[i],prev[i]))
        prev=row
def egg(center,radii,col,bone='Head',n=10,levels=6):
    x,y,z=center
    rx,ry,rz=radii
    def point(a,v):
        q=(v-.5)*(pi-.001)
        return x+rx*sin(a)*cos(q),y+ry*cos(a)*cos(q),z+rz*sin(q)
    skin(point,n,levels,col,bone)
def tube(points,radius,col,bone='Head',n=5):
    ps=[Vector(p) for p in points]
    X=[]; Y=[]
    for i,p in enumerate(ps):
        t=(ps[min(i+1,len(ps)-1)]-ps[max(0,i-1)]).normalized()
        if i==0:
            ax=Vector((1,0,0)) if abs(t.x)<.9 else Vector((0,1,0))
        else: ax=X[-1]
        x=(ax-t*t.dot(ax)).normalized()
        X.append(x)
        Y.append(t.cross(x))
    def point(a,v):
        i=round(v*(len(ps)-1))
        r=radius[i] if isinstance(radius,(list,tuple)) else radius
        return ps[i]+(X[i]*sin(a)+Y[i]*cos(a))*r
    skin(point,n,len(ps)-1,col,bone)

def pleat_rows(rows,spacing):
    # Keep each garment's original pattern while adding enough intermediate
    # rings to hold creases in the cloth under the rig.
    out=[rows[0]]
    for lo,hi in zip(rows,rows[1:]):
        n=1+int((hi[0]-lo[0])/spacing)
        for j in range(1,n+1):
            out.append(tuple(a+(b-a)*j/n for a,b in zip(lo,hi)))
    return out

def section(rows,col,bone,n=16,ripple=.0,sharp=1):
    # (height, x, y, radius x, radius y)
    garment,piece=slot,part
    def point(a,v):
        z,x,y,rx,ry=rows[round(v*(len(rows)-1))]
        def expo(t):return (1 if t>=0 else -1)*abs(t)**sharp
        m=1+ripple*(sin(7*a+v*3)+.6*cos(13*a-v*5.5)+.36*sin(19*a))
        if garment==2:
            # Gathered waxed cloth. Creases originate at the armpit,
            # bunch above the belt and gather on the inside of each elbow.
            if piece==12:
                bend=exp(-((z-1.09)/.124)**2)
                cuff=exp(-((z-.91)/.057)**2)
                flex=bend*(.77+.23*cos(a))
                m+=(.019+.092*flex+.056*cuff)*sin(83*z+2.1*sin(a*2+z*6)+cos(a*3))
                m+=.058*cos(135*z+sin(5*a))*flex
                m+=.042*exp(-((z-1.29)/.094)**2)*sin(35*z+3*sin(a*2))
                z+=.007*sin(3*a+z*13)*bend+.004*sin(a*5)*cuff
                shoulder=clamp((z-1.23)/.145)
                rx*=.92+.062*shoulder;ry*=.935+.13*shoulder
                x*=1.-.044*shoulder
            else:
                tension=exp(-((z-1.147)/.112)**2)
                m+=(.018+.04*tension)*sin(66*z+2*sin(a*4)+cos(a*3+z*6))
                m+=.023*cos(11*a+2*sin(z*13))*tension
                z+=.008*tension*sin(3*a+z*18)
        if garment==3:
            knee=exp(-((z-.54)/.14)**2)
            m+=.044*knee*sin(97*z+2.*cos(3*a))
            z+=.008*sin(a*3.0+z*21)*knee
        return x+rx*m*expo(sin(a)),y+ry*m*expo(cos(a)),z
    skin(point,n,len(rows)-1,col,bone)
    return point
def loop(fn,c,bone,r=.002,n=24):
    tube([fn(i*tau/n) for i in range(n+1)],r,c,bone,5)

# anchor positions and relationships in bind posture
bones={}
def bone(name,xyz,parent=None): bones[name]=(xyz,parent)
bone('Hips',(0,0,.945))
bone('Spine',(0,0,1.047),'Hips')
bone('Chest',(0,0,1.225),'Spine')
bone('Head',(0,.016,1.507),'Chest')
bone('Jaw',(0,.035,1.532),'Head')
bone('Braid',(0,-.065,1.565),'Head')
bone('Beard',(0,.035,1.532),'Head')
bone('Badge',(-.105,.117,1.326),'Chest')
bone('Bag',(0,-.114,1.07),'Spine')
bone('Sling',(-.168,0,1.416),'Chest')
bone('Tail',(0,-.065,1.435),'Chest')
bone('Paper',(0,.35,1.25),'Chest')
for s,id in [(-1,'L'),(1,'R')]:
    bone('Thigh'+id,(.093*s,0,.945),'Hips')
    bone('Shin'+id,(.093*s,0,.497),'Thigh'+id)
    bone('Foot'+id,(.093*s,0,.094),'Shin'+id)
    bone('Arm'+id,(.184*s,0,1.39),'Chest')
    bone('Fore'+id,(.23*s,0,1.095),'Arm'+id)
    bone('Hand'+id,(.23*s,0,.836),'Fore'+id)

# Cambric and buckskin
hide='653621'; dark='321c18'; trim='975533'; brass='d7a154'
egg((0,.013,1.464),(.056,.052,.102),'be7853','Chest',16,8)
# Broad western felt, turned up at both ears, dished at front
slot=1
def brim(a,v):
    r=.081+.115*v
    return (sin(a)*r,.018+cos(a)*r*1.13,1.66+.025*(v**1.2)*sin(a)**4-.027*cos(a)*v**1.7+.008*cos(3*a-.4)*v)
skin(brim,48,5,lambda a,v:('48312a',.68+v*.42))
loop(lambda a:brim(a,1),'674533','Head',.0032,48)
def crown(a,v):
    r=.103-.012*v
    k=max(0,(v-.81)/.19)
    r*=1-.96*k
    r-=.009*max(0,cos(3*a-1))*v
    return r*sin(a),.018+r*1.15*cos(a),1.65+.137*v-.021*k-.028*sin(k*pi*.8)**2*cos(a)**4
skin(crown,40,12,lambda a,v:('55392a',.88+.12*sin(a*3+1)+.095*v))
slot=0
section([(1.66,0,.018,.104,.12),(1.666,0,.018,.105,.12),(1.687,0,.018,.102,.117),(1.689,0,.018,.101,.116)],'291419','Head',36)
loop(lambda a:(.102*sin(a),.018+.117*cos(a),1.688),'ac7744','Head',.0015,36)
for a in [i*pi/4 for i in range(8)]:
    egg((.104*sin(a),.018+.12*cos(a),1.675),(.005,.005,.005),brass,'Head',8,4)

# Shirt, waistband, duster and twin split tails. Thigh-weighted vents open while mounted.
slot=3
egg((0,0,.955),(.169,.121,.12),'373237','Hips',20,8)
slot=2
def coatcol(a,v): return ('b4793e',.83+.088*sin(a*7+v*4)+.052*cos(15*a)+.10*v)
rows=[(.892,0,0,.187,.138),(.927,0,0,.185,.134),(.966,0,0,.175,.125),(1.001,0,0,.159,.118),
(1.019,0,.003,.152,.116),(1.04,0,-.004,.155,.114),(1.084,0,-.005,.145,.107),(1.123,0,0,.142,.108),
(1.154,0,0,.15,.108),(1.169,0,.001,.153,.117),(1.181,0,0,.149,.113),(1.234,0,.005,.161,.123),
(1.288,0,.013,.177,.137),(1.332,0,.012,.179,.135),(1.361,0,0,.19,.116),(1.396,0,-.008,.201,.104),
(1.416,0,-.005,.178,.096),(1.439,0,0,.09,.079),(1.457,0,0,.049,.041)]
rows=pleat_rows(rows,.015)
def core(a,v):
    z=rows[round(v*(len(rows)-1))][0]
    if z<1.15: return blend('Hips','Spine',(z-1)/.12)
    return blend('Spine','Chest',(z-1.15)/.125)
section(rows,coatcol,core,48,.031)
# storm cape with pronounced western swallowtail yoke
part=11
def yoke(a,v):
    r=(1-.54*v*v)*(1+.012*sin(9*a+v)+.014*sin(17*a-2*v))
    return (.219*r*sin(a),-.005+.15*r*cos(a),1.337+.098*v-.069*(1-v)*abs(cos(a))**3)
skin(yoke,64,8,lambda a,v: ('c1894f',.81+.18*v+.07*sin(9*a)),'Chest')
loop(lambda a:yoke(a,0),'714021','Chest',.0037,64)
loop(lambda a:(yoke(a,0)[0]*1.007,yoke(a,0)[1]*1.007,yoke(a,0)[2]+.007),'efbe86','Chest',.00135,64)
part=0
slot=0
for a in [2.17,4.11]:
    x,y,z=yoke(a,0)
    egg((x,y,z+.016),(.006,.006,.006),brass,'Chest',9,4)
for z,y in [(1.035,.116),(1.115,.111),(1.186,.123),(1.25,.138),(1.31,.155)]:
    egg((.012,y,z),(.009,.004,.009),brass,'Chest' if z>1.245 else 'Spine',8,4)
section([(1.006,0,0,.161,.123),(1.01,0,0,.164,.126),(1.055,0,0,.163,.124),(1.059,0,0,.158,.119)],dark,'Hips',24)
section([(1.009,0,.124,.049,.008),(1.013,0,.124,.049,.014),(1.051,0,.124,.049,.014),(1.055,0,.124,.049,.008)],brass,'Hips',12,sharp=.25)
egg((0,.138,1.03),(.036,.005,.018),hide,'Hips')
for s in (-1,1):
    # Rolled notched lapels cut from the coat, with a narrow topstitched edge.
    slot=2
    lapels=[(.012,.161,1.229,.002),(.061,.164,1.29,.023),(.082,.157,1.313,.033),
            (.102,.142,1.342,.034),(.086,.138,1.347,.018),(.104,.129,1.355,.031),
            (.102,.105,1.387,.032),(.078,.075,1.413,.024),(.056,.041,1.431,.01)]
    def lapel(a,v):
        x,y,z,w=lapels[round(v*(len(lapels)-1))]
        u=sin(a)
        return s*(x+w*u), y+.005*cos(a)-.29*w*u+.007*(1-u*u), z-.011*u
    skin(lapel,16,len(lapels)-1,lambda a,v: ('a36e3f',.77+.13*cos(a)+.07*v),'Chest')
    tube([lapel(1.17,i/(len(lapels)-1)) for i in range(len(lapels))],.00138,'d29b62','Chest',4)
    slot=0
# red foulard, fluttering ends
slot=4
def kerchief(a,v):
    fold=.006*sin(v*23+3*a)+.002*cos(v*38-5*a)
    return ((.057+.042*sin(v*pi)+fold)*sin(a),.012+(.057+.046*sin(v*pi)+fold)*cos(a),1.41+.083*v-(1-v)*.077*max(0,cos(a))**4+.005*sin(v*14+a*3))
skin(kerchief,42,17,lambda a,v: ('b32c20',.85+.14*sin(a*3+v*15)),'Chest')
egg((-.051,-.077,1.443),(.043,.037,.026),'b0251b','Chest',12,7)
for s in (-1,1):
    # Keep the loose ends over the satchel webbing across the shoulder.
    def knot(a,v):
        x=-.094+s*.043*(1-v)+.03*sin(a)*(.86+v*.3)
        y=-.086-(1-v)*.113-.043*sin(pi*v)+.005*cos(a)+.007*sin(v*12+3*s)
        z=1.211+(.04*s)*(1-v)+.23*v+.008*sin(a)
        return x,y,z
    skin(knot,12,16,('bc301e' if s>0 else 'a21d14'),'Tail')

slot=0
# hand-burnished travelling bag, brass postal insignia, webbing and rim
def strap(t,back):
    x=-.168+t*.324
    # The leather follows the shoulder then passes over the two lapels.
    # Drape it back towards the belt rather than through the raised collar.
    path=([.107,.131,.144,.158,.158,.149,.138,.131,.118,.1,.078] if back else
          [.107,.146,.185,.19,.187,.174,.154,.143,.127,.115,.096])
    i=min(9,int(t*10))
    y=path[i]+(path[i+1]-path[i])*(t*10-i)
    return x,(-y if back else y),1.416-.395*t
def sling(a,v):
    return blend('Sling','Bag',(v-.36)/.42)
def band(a,v,back=False):
    x,y,z=strap(v,back)
    tilt=.22*(.51-v)*sin(a)
    return x+.021*sin(a),y+.005*cos(a)+(-1 if back else 1)*.03*tilt,z+.016*sin(a)
for back in [True,False]:
    skin(lambda a,v:band(a,v,back),12,30,hide,sling)
    for r in [-1,1]:
        tube([band(pi*.5*r,i/30,back) for i in range(31)],.0019,'b27a46',sling,4)
def shoulder_loop(a,v):
    u=(v-.5)*pi
    w=sin(a)
    return (-.168+.021*w-.006*cos(u),(.107+.005*cos(a)+.0034*w)*sin(u),
            1.416+.016*w+(.023+.006*cos(a))*cos(u))
skin(shoulder_loop,12,16,hide,'Sling')
for r in [-1,1]:
    tube([shoulder_loop(pi*.5*r,i/16) for i in range(17)],.002,'b27a46','Sling',4)
for s in [-1,1]:
    v=.264+s*.045
    tube([(band(a,v)[0],band(a,v)[1]+.007,band(a,v)[2]) for a in [-pi/2,0,pi/2]],.0027,brass,'Sling')
    tube([(band(s*pi/2,t)[0],band(s*pi/2,t)[1]+.007,band(s*pi/2,t)[2]) for t in [.219,.264,.309]],.0027,brass,'Sling')
tube([(band(0,t)[0],band(0,t)[1]+.009,band(0,t)[2]) for t in [.219,.268,.316]],.0021,brass,'Sling')
for t in [.15,.357,.387,.417]:
    x,y,z=band(0,t)
    egg((x,y+.0007,z),(.0029,.0012,.0031),dark,sling(0,t),8,3)
section([(0.943,.081,-.141,.108,.031),(.952,.081,-.141,.149,.049),(1.135,.081,-.141,.145,.049),(1.15,.081,-.141,.133,.04),(1.154,.081,-.141,.003,.001)],hide,'Bag',20,sharp=.245)
section([(1.021,.081,-.183,.133,.014),(1.038,.081,-.183,.145,.016),(1.132,.081,-.183,.145,.014),(1.154,.081,-.164,.143,.028)],'814125','Bag',20,sharp=.23)
tube([(-.06,-.198,1.136),(-.061,-.198,1.04),(-.05,-.198,1.028),(.21,-.198,1.028),(.221,-.198,1.04),(.221,-.198,1.136)],.0028,trim,'Bag')
for x in [-.018,.182]:
    section([(.978,x,-.198,.012,.003),(.987,x,-.198,.015,.004),(1.11,x,-.198,.015,.004),(1.119,x,-.198,.006,.002)],dark,'Bag',8,sharp=.38)
    for z in [.999,1.095]:
        egg((x,-.203,z),(.007,.005,.007),brass,'Bag',7,4)
    # Buckles with independent bars and a tongue over the strap.
    for s in [-1,1]:
        tube([(x+.018*s,-.205,1.006),(x+.018*s,-.205,1.035),(x,-.205,1.035)],.0024,brass,'Bag')
    tube([(x-.018,-.205,1.006),(x+.018,-.205,1.006)],.0024,brass,'Bag')
    tube([(x,-.206,1.006),(x,-.207,1.025)],.0017,brass,'Bag')
egg((.081,-.20,1.083),(.035,.003,.035),'4f2817','Bag',16,6)
loop(lambda a:(.081+.03*sin(a),-.204,1.083+.03*cos(a)),brass,'Bag',.0018,20)
for s in [-1,1]:
    tube([(.081,-.204,1.078),(.081+s*.017,-.204,1.093),(.081+s*.017,-.204,1.071),(.081,-.204,1.071)],.0023,'c2894a','Bag',5)
# Sheriff star
for i in range(6):
    a=i*tau/6
    p=(-.106+sin(a)*.04,.158,1.33+.04*cos(a))
    tube([(-.106,.158,1.33),p],[.019,.003],brass,'Badge',6)
    egg(p,(.003,.003,.003),brass,'Badge',6,3)
egg((-.106,.159,1.33),(.016,.014,.016),brass,'Badge')

# Sleeves, cuffs, gloves and articulated legs
for s,id in [(-1,'L'),(1,'R')]:
    arm,fore,hand='Arm'+id,'Fore'+id,'Hand'+id
    thigh,shin,foot='Thigh'+id,'Shin'+id,'Foot'+id
    slot=2
    sleeve=[(.825,.23,0,.05),(.845,.23,0,.054),(.866,.23,0,.055),(.882,.23,0,.061),
        (.894,.23,0,.053),(.903,.23,.006,.057),(.924,.23,.002,.051),(.997,.23,0,.065),
        (1.048,.23,-.006,.062),(1.064,.23,-.012,.067),(1.081,.23,-.004,.061),
        (1.095,.23,0,.066),(1.121,.227,0,.071),(1.133,.225,-.004,.06),(1.159,.22,.002,.072),
        (1.199,.217,0,.069),(1.28,.208,0,.074),(1.333,.193,0,.082),(1.367,.189,0,.081),
        (1.393,.186,-.001,.074),(1.411,.179,-.003,.061),(1.427,.167,0,.044),
        (1.433,.151,0,.027),(1.436,.146,0,.001)]
    sleeve=pleat_rows(sleeve,.011)
    def sleevew(a,v):
        z=sleeve[round(v*(len(sleeve)-1))][0]
        return blend(fore,arm,(z-1.045)/.1) if z<1.29 else blend(arm,'Chest',(z-1.29)/.135)
    part=12
    material=section([(z,s*x,y,r,r*1.07) for z,x,y,r in sleeve],coatcol,sleevew,32,.033)
    part=0
    slot=0
    # A worn suede elbow follows exactly the same rings and arm weights
    # as the sleeve. Its two lines of binding bend with the elbow.
    first=next(i for i,r in enumerate(sleeve) if r[0]>=.991)
    last=next(i for i,r in enumerate(sleeve) if r[0]>=1.185)
    def cuff_v(t):return (first+round(t*(last-first)))/(len(sleeve)-1)
    def suede(a,t):
        q=cuff_v(t)
        fraction=(sleeve[round(q*(len(sleeve)-1))][0]-1.09)/.107
        arch=sqrt(max(.001,1.-fraction**2))
        u=s*(2.19+.78*sin(a)*arch)
        x,y,z=material(u,q)
        depth=.0045+.0016*cos(a)
        return (x+depth*sin(u), y+depth*cos(u), z)
    def patchw(a,t):return sleevew(a,cuff_v(t))
    skin(suede,24,last-first,lambda a,v:('885331',.89+.15*cos(a)+.08*sin(v*7)),patchw)
    for sign in [-1,1]:
        tube([suede(sign*pi/2,j/(last-first)) for j in range(last-first+1)],
             .00154,'b8844f',patchw,4)
    section([(.816,s*.23,0,.039,.043),(.821,s*.23,0,.055,.058),(.867,s*.23,0,.058,.061),(.875,s*.23,0,.053,.061)],hide,fore,24)
    for z in [.827,.861]:
        loop(lambda a:(s*.23+.056*sin(a),.061*cos(a),z),'ad6e39',fore,.0013,24)
    egg((s*.292,0,.851),(.004,.007,.007),brass,fore)
    # hands at rein grip
    egg((s*.23,.01,.794),(.036,.049,.069),'61361d',hand,12,7)
    for j in range(4):
        y=.042-j*.019
        tube([(s*.244,y,.784),(s*.243,y,.748),(s*.216,y,.724+j*.004),(s*.197,y,.735+j*.004),(s*.196,y,.751+j*.004)],
            [.012,.012,.011,.009,.005],'784826',hand,7)
    tube([(s*.225,.046,.807),(s*.207,.056,.774),(s*.19,.041,.768),(s*.189,.018,.76)],[.018,.018,.014,.008],trim,hand,8)
    # trousers
    slot=3
    legs=[(.238,.053),(.301,.069),(.341,.077),(.36,.063),(.386,.072),(.424,.065),
        (.439,.073),(.455,.068),(.486,.073),(.502,.078),(.526,.071),(.537,.076),
        (.553,.07),(.565,.076),(.594,.073),(.67,.082),(.81,.093),(.89,.091),(.946,.081),(.974,.075)]
    def legw(a,v):
        z=legs[round(v*(len(legs)-1))][0]
        return blend(shin,thigh,(z-.448)/.1) if z<.89 else blend(thigh,'Hips',(z-.89)/.14)
    section([(z,.093*s,0,r*.965,r*1.156) for z,r in legs],lambda a,v: ('3a4042',.9+.08*cos(a*6)),legw,16,.027)
    slot=0
    section([(.061,s*.093,0,.048,.065),(.119,s*.093,0,.054,.06),(.133,s*.093,0,.061,.07),(.146,s*.093,0,.056,.064),
        (.164,s*.093,0,.062,.069),(.183,s*.093,0,.057,.064),(.262,s*.093,-.008,.068,.082),(.32,s*.093,0,.073,.089),(.333,s*.093,0,.073,.088)],'3e231a',shin)
    loop(lambda a:(s*.093+.073*sin(a),.089*cos(a),.333),'a96937',shin,.005,16)
    section([(.008,.093*s,.064,.057,.145),(.026,.093*s,.064,.059,.146),(.048,.093*s,.064,.055,.142),
        (.061,.093*s,.057,.053,.132),(.078,.093*s,.025,.051,.091),(.101,.093*s,.005,.05,.067),(.137,.093*s,0,.047,.055)],
        '4e2b1b',foot,18,sharp=.82)
    section([(0,.093*s,-.032,.041,.041),(.03,.093*s,-.032,.05,.048)],'1f1616',foot,12,sharp=.4)
    section([(.002,.093*s,.085,.056,.129),(.021,.093*s,.085,.06,.13)],'22181a',foot,18,sharp=.8)
    # split coat skirts
    slot=5
    def skirt(a,v):
        arc=.27+(pi-.14)*(cos(a)+1)*.5
        thickness=.008*sin(a)
        r=(1+.036*sin(arc*14-v*3)+.061*cos(arc*7+.6*v)
           +.023*sin(arc*22+3*v)*(.6+.4*sin(8*v))+.031*exp(-((v-.81)/.22)**2)*sin(28*v+4*arc))
        return (s*(.179+.066*(1-v)+thickness)*sin(arc)*r,(.144+.055*(1-v)+thickness)*cos(arc)*r-.045*(1-v),
                1.043*v+(.502+.132*cos(arc)+.036*cos(arc*3))*(1-v))
    def skirtw(a,v):
        return blend(thigh,'Hips',(v-.628)/.372)
    skin(skirt,68,18,lambda a,v:('b4793e',.79+.088*sin(cos(a)*19+v*3)+.12*v),skirtw)
    def hem(a,v):
        p=skirt(a, .018*v)
        return p[0]*1.015,p[1]*1.015,p[2]
    skin(hem,68,1,'855631',thigh)
    tube([hem(a*pi/34,1) for a in range(35)],.0018,'daaa67',thigh,4)

# Folded news sheet, posed in the torso frame when reading the paper
slot=0
section([(1.142,0,.312,.154,.003),(1.147,0,.312,.174,.006),(1.365,0,.406,.174,.006),(1.372,0,.406,.16,.004)],'decda6','Paper',16,sharp=.19)
for j in range(12):
    z=1.177+.015*j
    y=.322+(z-1.142)*.43
    for s in [-1,1]:
        tube([(.009*s,y,z),(.135*s,y,z)],[.005 if j==11 else .0018]*2,'4d3527','Paper',4)
from person_face import build_face
part=8
build_face(skin,tube,egg)
# One vertex-coloured skinned draw for the complete actor. UV.x stores
# a paint-region number, preserving all sculpted shading in the variants.
mesh=bpy.data.meshes.new('Messenger')
mesh.from_pydata(V,[],F)
mesh.update()
for p in mesh.polygons: p.use_smooth=True
attr=mesh.color_attributes.new('Color','BYTE_COLOR','POINT')
for i,col in enumerate(C): attr.data[i].color_srgb=col
from bounce import cavity
ignore={i for i,w in enumerate(W) if any(b in w for b in ('Paper','Bag','Sling','Badge','Braid','Beard','Tail'))}
ambient=cavity(mesh,ignore,.094)
uv=mesh.uv_layers.new(name='DyeZones')
for l in mesh.loops:
    i=l.vertex_index
    uv.data[l.index].uv=(UV[i],1-(fabric[i]+.875*ambient[i])/16)
mat=bpy.data.materials.new('PaintedBuckskin')
mat.use_nodes=True
node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
node.layer_name='Color'
bsdf=mat.node_tree.nodes.get('Principled BSDF')
mat.node_tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value=.79
mat.use_backface_culling=False
mesh.materials.append(mat)
obj=bpy.data.objects.new(mesh.name,mesh)
bpy.context.scene.collection.objects.link(obj)
arm=bpy.data.armatures.new('MountedCourier')
rig=bpy.data.objects.new('CourierRig',arm)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.show_in_front=True
bpy.ops.object.mode_set(mode='EDIT')
for name,(co,parent) in bones.items():
    b=arm.edit_bones.new(name)
    b.head=co
    b.tail=(co[0],co[1]+.06,co[2])
    if parent:b.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
mod=obj.modifiers.new('Rider','ARMATURE')
mod.object=rig
obj.parent=rig
groups={name:obj.vertex_groups.new(name=name) for name in bones}
for i,weights in enumerate(W):
    for name,w in weights.items():
        if w>0: groups[name].add([i],w,'REPLACE')
print('Person',len(V),'verts',len(bones),'bones')
bpy.ops.wm.save_as_mainfile(filepath=str(home/'source-art/person.blend'),compress=True)
from packed import export_actor
export_actor(home,'person')
