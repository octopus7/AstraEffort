"""The three shopping streets and the north quay workshops, in metres."""

from dataclasses import dataclass
from math import cos, pi, sin

from citykit import Block, rounded_rect


@dataclass(frozen=True)
class Address:
    name: str
    plot: tuple
    size: tuple
    floors: int  # above the retail podium
    wall: str
    shop: str
    roof: str
    frontage: str = "cornice"


ADDRESSES = [
    Address("Miel corner",(-42.5,-31.6),(7.4,8.7),3,"coral","bakery","mansard","balcony"),
    Address("Papier bleu",(-33.6,-31.3),(7.5,8.8),4,"blue","books","plant","oriel"),
    Address("The Post arcade",(-37.75,-20.5),(15.6,7.2),2,"cream","cafe","hip","arcade"),
    Address("Casa delle rose",(-16.3,-31.8),(7.9,8.4),3,"rose","florist","garden","balcony"),
    Address("Luna chambers",(-16.25,-20.9),(8.45,7.6),4,"ochre","cafe","tank","oriel"),
    Address("The mint press",(-7.4,-20.4),(6.8,7.2),2,"mint","records","garden"),
    Address("Palma house",(-42.35,-3.6),(7.6,7.7),4,"mint","florist","tank","balcony"),
    Address("Canary exchange",(-33.45,-3.55),(7.55,7.65),3,"ochre","books","mansard","oriel"),
    Address("Tideway printworks",(-37.8,5.65),(15.6,5.65),1,"coral","records","saw","arcade"),
    Address("Casa Onda",(-42.6,21.8),(7.1,7.65),3,"rose","records","mansard","balcony"),
    Address("The saffron house",(-33.9,21.8),(8.2,7.55),4,"coral","bakery","plant"),
    Address("North lofts",(-38.1,32.0),(15.8,7.65),3,"blue","market","garden","arcade"),
    Address("La pagina",(-16.1,21.9),(8.2,7.7),3,"ochre","books","hip","balcony"),
    Address("Lemon & sage",(-7.35,22.15),(7.0,7.8),2,"mint","florist","tank"),
    Address("Paloma house",(9.8,22.0),(8.05,8.15),3,"coral","market","garden","balcony"),
    Address("Mariner rooms",(10.0,32.05),(8.15,7.55),4,"cream","cafe","mansard"),
    Address("Glass market",(20.9,29.0),(7.7,13.3),1,"mint","market","glasshouse","arcade"),
]

FACES = {
    "coral":("#de7654","#f0b88a","#a45444"), "mint":("#77b8aa","#d6dac1","#3a847c"),
    "ochre":("#e2a33c","#f9d89b","#ac7440"), "blue":("#639ac4","#dee0c9","#39728c"),
    "rose":("#d68b9f","#f6d6bd","#ab686f"), "cream":("#e8cfab","#f8e6c6","#ac8a6b"),
}


def front_panel(m,x,y,width,z0,z1,mat,repeats=1):
    m.panel((x-width/2,y),(x+width/2,y),z0,z1,mat,(repeats,1))


def rect_walls(m,w,d,z0,z1,mat,step=2.75,center=(0,0)):
    x,y=center
    coords=[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)]
    for i in range(4):
        edge = w if i % 2==0 else d
        m.panel(coords[i],coords[(i+1)%4],z0,z1,mat,(max(1,round(edge/step)),1))


def rect_roof(m,w,d,z,trim,depth=.16):
    m.box((0,0,z),(w+.22,d+.22,depth),trim,.04)
    m.prism(rounded_rect(0,0,w+.10,d+.10,.035,1),z+depth/2,z+depth/2+.025,"roof")
    for x in (-w/2,w/2):
        m.box((x,0,z+.20),(.17,d+.13,.29),trim,.018)
    for y in (-d/2,d/2):
        m.box((0,y,z+.20),(w-.10,.17,.29),trim,.018)


def rooftop_unit(m,x,y,z,k=1):
    w,d = 1.60*k,1.13*k
    m.box((x,y,z+.16*k),(w*.92,d*.88,.32*k),"dark_metal",.04)
    m.box((x,y,z+.42*k),(w,d,.49*k),"#bdc9c9",.06)
    top=z+.42*k+.245*k+.002
    m.face([(x-w*.45,y-d*.44,top),(x+w*.09,y-d*.44,top),
            (x+w*.09,y+d*.44,top),(x-w*.45,y+d*.44,top)],
           "roof_fan",[(0,0),(1,0),(1,1),(0,1)])
    m.box((x+w*.31,y,z+.70*k),(.38*k,d*.77,.055*k),"metal",.01)


def pot(m,x,y,z,scale=1, flowers=False):
    m.cyl((x,y,z+.27*scale),.38*scale,.53*scale,"#ba7554",9,.46*scale)
    m.cyl((x,y,z+.52*scale),.48*scale,.11*scale,"#df9d74",9)
    m.ellipsoid((x,y,z+.86*scale),(.46*scale,.44*scale,.52*scale),"leaf",8,4)
    if flowers:
        for i in range(4):
            a=i*1.59
            m.ellipsoid((x+.33*scale*cos(a),y+.33*scale*sin(a),z+1.12*scale),(.15*scale,)*3,"#f2a9a0",7,3)


def awning(m,x,y,w,z,mat="awning"):
    d=.90
    m.face([(x-w/2,y-d,z-.31),(x+w/2,y-d,z-.31),(x+w/2,y,z),(x-w/2,y,z)],mat,
           [(0,0),(w/1.35,0),(w/1.35,.70),(0,.70)])
    m.panel((x-w/2,y-d),(x+w/2,y-d),z-.53,z-.31,mat,(w/1.35,.17))
    for xx,sgn in ((x-w/2,-1),(x+w/2,1)):
        pts=[(xx,y,z),(xx,y-d,z-.31),(xx,y,z-.52)]
        m.face(pts if sgn<0 else pts[::-1],"cream")


def mansard(m,w,d,z,wall,trim):
    lower=[(-w/2-.1,-d/2-.1),(w/2+.1,-d/2-.1),(w/2+.1,d/2+.1),(-w/2-.1,d/2+.1)]
    upper=[(-w/2+1.0,-d/2+1.0),(w/2-1.0,-d/2+1.0),(w/2-1.0,d/2-1.0),(-w/2+1.0,d/2-1.0)]
    for i in range(4):
        j=(i+1)%4
        m.face([(*lower[i],z),(*lower[j],z),(*upper[j],z+1.59),(*upper[i],z+1.59)],"copper_roof")
    m.face([(*p,z+1.59) for p in upper],"roof")
    for x in (-w*.27,w*.27):
        m.box((x,-d/2+.27,z+.61),(1.50,.88,1.24),wall,.04)
        front_panel(m,x,-d/2-.18,1.38,z+.07,z+1.22,"win_cream")
        m.box((x,-d/2+.23,z+1.30),(1.74,1.14,.19),trim,.06)
    m.box((w*.29,d*.22,z+1.96),(.79,.95,1.01),"brick",.03)
    m.box((w*.29,d*.22,z+2.5),(.92,1.09,.14),"cream",.02)


def pitched(m,w,d,z,material,rise):
    w,d=w+.28,d+.28
    l,r=-w/2,w/2
    f,b=-d/2,d/2
    ridge=min(d*.28,w*.2)
    eave=[(l,f,z),(r,f,z),(r,b,z),(l,b,z)]
    left,right=(l+ridge,0,z+rise),(r-ridge,0,z+rise)
    for face in [[eave[0],eave[1],right,left],[eave[1],eave[2],right],
                 [eave[2],eave[3],left,right],[eave[3],eave[0],left]]:
        m.face(face,material)
    m.beam(left,right,.095,"cream",8)


def sawroof(m,w,d,z):
    count=max(2,round(w/3.7))
    for i in range(count):
        a=-w/2+w*i/count
        b=a+w/count
        peak=(a+.72*(b-a),z+1.35)
        profile=[(a,z),(b,z),peak]
        m.face([(x,-d/2,h) for x,h in profile],"#b88465")
        m.face([(x,d/2,h) for x,h in reversed(profile)],"#b88465")
        m.face([(a,-d/2,z),(peak[0],-d/2,peak[1]),(peak[0],d/2,peak[1]),(a,d/2,z)],"copper_roof")
        m.face([(peak[0],-d/2,peak[1]),(b,-d/2,z),(b,d/2,z),(peak[0],d/2,peak[1])],
               "ribbon_glass",[(0,1),(0,0),(2,0),(2,1)])


def market_roof(m,w,d,z):
    # A barrel-vaulted market roof with long skylight strips and arched steel ribs.
    span=w*.51
    ys=(-d*.515,d*.515)
    cross=[(span*cos(pi-pi*i/12),z+2.8*sin(pi-pi*i/12)) for i in range(13)]
    length=0
    for (x0,h0),(x1,h1) in zip(cross,cross[1:]):
        end=length+((x1-x0)**2+(h1-h0)**2)**.5/4.15
        uv=[(length,0),(end,0),(end,d/4.4),(length,d/4.4)]
        m.face([(x0,ys[0],h0),(x1,ys[0],h1),(x1,ys[1],h1),(x0,ys[1],h0)],"skylight",uv)
        length=end
    for i in range(6):
        y=ys[0]+(ys[1]-ys[0])*i/5
        for (x0,h0),(x1,h1) in zip(cross,cross[1:]):
            m.beam((x0,y,h0+.03),(x1,y,h1+.03),.075,"cream",6)
    uv=[((x+span)/(2*span),(h-z)/2.8) for x,h in cross]
    for y,reverse in ((ys[0],True),(ys[1],False)):
        pts=[(x,y,h) for x,h in cross]
        m.face(pts[::-1] if reverse else pts,"skylight",uv[::-1] if reverse else uv)


def make_address(address,index):
    x,y=address.plot
    w,d=address.size
    coll="Architecture/Shophouses/"+address.name
    wall,trim,dark=FACES[address.wall]
    upper="win_"+address.wall
    extent=(x,y,0)
    podium=2.88
    floor=2.55 if address.roof=="saw" else 2.70
    top=podium+floor*address.floors
    ground=Block(address.name+" · shopfront",coll,extent)
    ground.box((0,0,.10),(w+.23,d+.22,.20),"stone",.045)
    recess=.50 if address.frontage=="arcade" else .07
    wy=d/2
    ground.box((0,recess/2,podium*.5),(w-.05,d-recess,podium-.03),dark,.055)
    front=-wy+recess-.020
    primary="shop_"+address.shop
    if w>11:
        front_panel(ground,-w*.239,front,w*.49,.15,2.74,primary)
        front_panel(ground,w*.240,front,w*.45,.15,2.74,"lobby")
    else:
        front_panel(ground,0,front,w-.18,.15,2.74,primary)
    for sign in (1,-1):
        xx=(w/2-.025+.014)*sign
        a,b=front+.07,wy-.08
        if sign<0:
            a,b=b,a
        length=abs(b-a)
        # The return wall has a readable shop window and a separate service door.
        mix=.63 if sign>0 else .48
        middle=a+(b-a)*mix
        ground.panel((xx,a),(xx,middle),.15,2.74,primary if sign>0 else "ribbon_glass")
        ground.panel((xx,middle),(xx,b),.15,2.74,"lobby" if length>7 else "ribbon_glass")
    ground.panel((w/2-.08,wy+.004),(-w/2+.08,wy+.004),.15,2.74,"ribbon_glass",(max(2,round(w/3)),1))
    for cx in (-w/2+.10,w/2-.10):
        for cy in (-d/2+.09,d/2-.09):
            ground.box((cx,cy,podium/2),(.23,.23,podium),trim,.027)
    if address.frontage=="arcade":
        for j in (-1,0,1):
            cx=j*w*.40
            ground.box((cx,-wy-.16,1.46),(.37,.40,2.61),trim,.05)
            ground.box((cx,-wy-.16,.31),(.53,.57,.4),"stone",.04)
            ground.box((cx,-wy-.16,2.56),(.60,.63,.22),trim,.03)
    elif index%4!=1:
        awning(ground,-w*.03,-wy-.01,w*.76,2.85,"awning" if index%3!=1 else "teal")
    else:
        ground.box((0,-wy-.28,2.67),(w*.79,.67,.17),"mustard",.06)
    ground.finish()

    body=Block(address.name+" · upper floors",coll,extent)
    body.box((0,0,(podium+top)/2),(w-.025,d-.025,top-podium),wall,.035)
    body.box((0,0,podium),(w+.25,d+.26,.23),trim,.048)
    for k in range(address.floors):
        start=podium+k*floor
        rect_walls(body,w+.016,d+.016,start+.035,start+floor-.04,upper)
        if k and (address.frontage!="arcade" or k==address.floors-1):
            body.box((0,0,start),(w+.12,d+.12,.09),trim,.018)
    for cx in (-w/2+.04,w/2-.04):
        for cy in (-d/2+.04,d/2-.04):
            body.box((cx,cy,(podium+top)/2),(.18,.18,top-podium),trim,.02)
    if address.frontage=="balcony":
        for k in range(1,address.floors):
            xx=((-1)**k)*w*.18
            by=-d/2-.33
            zz=podium+k*floor+.11
            wide=w*.41
            body.box((xx,by,zz),(wide,.81,.15),trim,.055)
            body.box((xx,by-.32,zz+.34),(wide-.08,.09,.45),dark,.018)
            body.box((xx,by-.32,zz+.64),(wide,.09,.08),"cream",.018)
            for px in (xx-wide/2+.09,xx+wide/2-.09):
                body.beam((px,by-.32,zz+.23),(px,by-.32,zz+.66),.038,dark,6)
            pot(body,xx+wide*.28,by,zz+.09,.40,k%2==0)
    if address.frontage=="oriel":
        bw=min(w*.40,3.0)
        height=top-podium-.62
        bx,by=w*.16,-d/2-.17
        body.box((bx,by,podium+.25+height/2),(bw,.72,height),trim,.16)
        for k in range(address.floors):
            zz=podium+k*floor+.30
            front_panel(body,bx,by-.365,bw-.26,zz,zz+floor-.60,upper)
        body.box((bx,by,top-.23),(bw+.15,.84,.22),trim,.06)
    body.box((0,0,top-.10),(w+.24,d+.24,.25),trim,.04)
    body.finish()

    cap=Block(address.name+" · roofscape",coll,extent)
    roof=address.roof
    if roof=="mansard":
        mansard(cap,w,d,top,wall,trim)
    elif roof=="hip":
        pitched(cap,w,d,top,"pantile" if address.wall=="cream" else "copper_roof",2.15)
        cap.box((w*.29,d*.17,top+1.55),(.73,.77,1.65),"brick",.025)
    elif roof=="saw":
        sawroof(cap,w,d,top)
    elif roof=="glasshouse":
        market_roof(cap,w,d,top)
    else:
        rect_roof(cap,w,d,top,trim)
        base=top+.11
        rooftop_unit(cap,-w*.27,d*.23,base,.90)
        if roof=="tank":
            tx,ty=w*.16,d*.17
            for dx in (-.56,.56):
                for dy in (-.56,.56):
                    cap.box((tx+dx,ty+dy,base+.54),(.13,.13,1.08),"dark_metal")
            cap.cyl((tx,ty,base+1.65),1.02,1.60,"#a97656",16)
            for h in (.95,1.37,2.12,2.42):
                cap.cyl((tx,ty,base+h),1.043,.064,"dark_metal",16)
            cap.cyl((tx,ty,base+2.66),1.12,.51,"copper_roof",16,0)
        elif roof=="garden":
            cap.box((w*.12,-d*.14,base+.025),(w*.61,d*.54,.05),"terrace",.035)
            for k in (-1,0,1):
                pot(cap,k*w*.24,-d*.31,base+.05,.65,k==0)
            for bx in (-w*.20,w*.26):
                cap.box((bx,d*.03,base+.30),(.82,.73,.58),"cream",.04)
            cap.cyl((0,d*.02,base+.49),.57,.12,"ochre",12)
            cap.beam((0,d*.02,base),(0,d*.02,base+.44),.085,"dark_metal")
        elif roof=="plant":
            cap.box((w*.16,d*.16,base+.76),(w*.46,d*.41,1.5),wall,.08)
            cap.box((w*.16,d*.16,base+1.55),(w*.50,d*.46,.13),"cream",.05)
            rooftop_unit(cap,w*.15,d*.13,base+1.63,.70)
            cap.cyl((-w*.25,-d*.25,base+.48),.18,.90,"metal",9)
            cap.cyl((-w*.25,-d*.25,base+.96),.25,.10,"dark_metal",9)
    cap.finish()


def signal_house():
    """Setback office overlooking the north boulevards."""
    coll="Architecture/Signal House"
    org=(-11.95,32.0,0)
    m=Block("Signal House · glass and stone podium",coll,org)
    w,d=15.9,7.9
    m.box((0,0,1.61),(w,d,3.22),"navy",.24)
    for side in (-1,1):
        front_panel(m,side*4.88,-d/2-.015,5.25,.22,2.95,"ribbon_glass",2)
    front_panel(m,0,-d/2-.02,3.52,.11,3.0,"lobby")
    m.panel((w/2+.015,-d/2+.20),(w/2+.015,d/2-.20),.30,2.99,"ribbon_glass",(3,1))
    m.panel((-w/2-.015,d/2-.20),(-w/2-.015,-d/2+.20),.30,2.99,"ribbon_glass",(3,1))
    m.panel((w/2-.20,d/2+.015),(-w/2+.20,d/2+.015),.30,2.99,"ribbon_glass",(5,1))
    m.box((0,0,3.18),(w+.30,d+.30,.33),"cream",.17)
    m.finish()
    tower=Block("Signal House · stepped blue tower",coll,org)
    for k in range(5):
        rw=w-.6 if k<3 else w-3.4
        rd=d-.6 if k<3 else d-1.15
        zz=3.27+k*2.43
        loop=rounded_rect(0,.12,rw,rd,.87,5)
        tower.prism(loop,zz,zz+2.23,"#448495",top="roof",bevel=.025)
        lengths=[((b[0]-a[0])**2+(b[1]-a[1])**2)**.5 for a,b in zip(loop,loop[1:]+loop[:1])]
        perimeter=sum(lengths)
        n=max(1,round(perimeter/2.85))
        cursor=0
        larger=[(a*1.001,(b-.12)*1.003+.12) for a,b in loop]
        for a,b,length in zip(larger,larger[1:]+larger[:1],lengths):
            tower.face([(*a,zz+.27),(*b,zz+.27),(*b,zz+2.17),(*a,zz+2.17)],"ribbon_glass",
                       [(cursor/perimeter*n,0),((cursor+length)/perimeter*n,0),
                        ((cursor+length)/perimeter*n,1),(cursor/perimeter*n,1)])
            cursor+=length
        tower.prism(rounded_rect(0,.12,rw+.22,rd+.22,.91,5),zz+2.22,zz+2.43,"cream",top="roof",bevel=.035)
    z=3.27+5*2.43
    tower.box((0,.45,z+.72),(6.9,3.25,1.44),"teal",.22)
    tower.box((0,.45,z+1.50),(7.1,3.4,.20),"cream",.12)
    for k in (-1,0,1):
        tower.box((k*.58,-d/2+.03,8.13),(.24,.38,9.88),"#e9ba7a",.06)
    rooftop_unit(tower,-4.45,.8,z-.02,.7)
    tower.finish()


def market_forecourt():
    m=Block("Flower sellers · market forecourt","Architecture/Glass Market forecourt",(21,19.4,0))
    for xx,yy,canopy in ((-.9,-.45,"#e89b56"),(1.6,.9,"#67a68b")):
        m.box((xx,yy,.61),(2.0,1.12,1.02),"wood",.08)
        m.box((xx,yy,1.15),(2.13,1.21,.12),"cream",.04)
        for dx in (-.82,.82):
            m.beam((xx+dx,yy,.93),(xx+dx,yy,2.24),.048,"dark_metal")
        m.cyl((xx,yy,2.38),1.33,.42,canopy,8,.29)
        for i in range(3):
            pot(m,xx+(i-1)*.54,yy,1.23,.47,i%2==0)
    m.finish()


def build():
    for i,address in enumerate(ADDRESSES):
        make_address(address,i)
    signal_house()
    market_forecourt()
