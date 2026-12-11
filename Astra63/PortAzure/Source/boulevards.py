"""Port Azure | the embankments, tramway, street life and harbour.

Authored in metres.  All traffic uses continuous local paths over the same
24 second period.  The pedestrian artist shares the bridge deck equation.
"""
from math import atan2, cos, floor, pi, sin, sqrt
from random import Random
from studio import Mesh, animate, empty, timeline


STREET = 'City/Boulevards'
GARDENS = 'City/Shade trees'
TRAM = 'Transit/Harbour line'
CARS = 'Transit/Street traffic'
QUAY = 'Harbour/Promenade'
BOATS = 'Harbour/Launches'
SEA = 'Harbour/Water'

ROAD = -.14
WATER = -.68
TAU = 2*pi
Xs = (-60, -30, 0, 30, 60)
Ys = (-25, -1, 23, 47)
BLOCK_X = (-45, -15, 15, 45)
BLOCK_Y = (-13, 11, 35)

# A single marine palette ties the trains, cast iron, bridge rails and boats together.
NAVY = '#203D52'
INK = '#2B4854'
DEEP = '#184366'
TEAL = '#087F88'
PETROL = '#12616D'
SKY = '#CCE2D8'
SEAFOAM = '#6ECFC1'
GLASS = '#24516A'
GLINT = '#5C91A5'
MIDNIGHT = '#142F46'
CREAM = '#FFF0CC'
IVORY = '#FFF9EB'
CURB = '#EDDDC2'
GRANITE = '#ACBABB'
CITRUS = '#FFB625'
BRICK = '#EA5E40'
VERMILION = '#E24737'
ZINC = '#A5C6C5'
RUBBER = '#223845'
WOOD = '#AE603D'
CEDAR = '#D69152'
LANE = '#FFF6D5'


def _line(m, a, b, width, mat):
    """Thin raised paint and horizontal reflections."""
    x, y, z = a
    u, v, w = b
    dx, dy = u-x, v-y
    fac = width*.5 / max(.000001, sqrt(dx*dx+dy*dy))
    nx, ny = -dy*fac, dx*fac
    m.quad((x-nx, y-ny, z), (u-nx, v-ny, w),
           (u+nx, v+ny, w), (x+nx, y+ny, z), mat)


def _paint(m, x, y, lx, ly, mat, z=ROAD+.009):
    a, b = lx*.5, ly*.5
    m.quad((x-a,y-b,z),(x+a,y-b,z),(x+a,y+b,z),(x-a,y+b,z),mat)


def _rim(length, width, z, dx=0, dy=0, corner=.16):
    a, b = .5*length, .5*width
    c = min(corner, a*.82, b*.82)
    return [(dx+x, dy+y, z) for x,y in
            ((a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c),
             (-a,-b+c),(-a+c,-b),(a-c,-b))]


def _loft(m, levels, faces, cap=None, bottom=None):
    """Connect closed CCW profile rings, with one colour per strake."""
    if bottom:
        m.face(levels[0][::-1], bottom)
    for lo, hi, mat in zip(levels, levels[1:], faces):
        for j in range(len(lo)):
            k = (j+1)%len(lo)
            m.quad(lo[j],lo[k],hi[k],hi[j],mat)
    if cap:
        m.face(levels[-1],cap)


def _u_edge(w,outer,r,start):
    points=[(w,start)]
    for sign in (1,-1):
        for j in range(9):
            u=(j/8+(sign<0))*pi*.5
            points.append((sign*(w-r)+r*cos(u),outer-r+r*sin(u)))
    return points+[(-w,start)]


def _bank(m,shore,outer,z,thick,w,r,mat):
    """The two outer corners follow the plinth. Canal ends are flush and square."""
    s=1 if outer>shore else -1
    edge=_u_edge(w,outer*s,r,shore*s)[::s]
    rings=[[(x,y*s,h) for x,y in edge] for h in (z-thick*.5,z+thick*.5)]
    _loft(m,rings,(mat,),mat,mat)


def _outer_footway(m):
    # One U-shaped sidewalk follows all three sides of the perimeter road.
    def curb(depth,z):
        return [(x,y,z) for x,y in _u_edge(65-depth,52-depth,3.05-depth,-28.4)]
    profiles=[curb(0,-.149),curb(0,0),curb(.154,0),curb(1.414,0),
              curb(1.6,0),curb(1.6,-.149)]
    for a,b,mat in zip(profiles,profiles[1:],('stone',CURB,'paving',CURB,GRANITE)):
        for i in range(len(a)-1):
            m.quad(a[i],a[i+1],b[i+1],b[i],mat)
    for s in (-1,1):
        points=[profile[0 if s>0 else -1] for profile in profiles]
        m.face(points[::-1] if s<0 else points,CURB)


def _base():
    m = Mesh('Display plinth | enamel, coral and brass',STREET)
    for z, h, sx, sy, radius, color in (
            (-2.365,.39,128.2,101.2,3.3,NAVY),
            (-2.185,.19,129.2,102.2,3.1,TEAL),
            (-2.075,.13,129.75,102.75,3.05,CREAM),
            (-1.96,.14,129.95,102.95,3.05,BRICK),
            (-1.655,.5,130,103,3.05,DEEP),
            (-1.385,.08,130,103,3.05,'#367D8D')):
        m.roundbox((0,.5,z),(sx,sy,h),radius,color,steps=8)
    # The road is one continuous surface under the twelve curb islands.
    _bank(m,-33,52,-.85,1.01,65,3.05,'stone')
    _bank(m,-28.4,51.98,-.25,.22,64.98,3.03,'asphalt')
    _bank(m,-45,-51,-.78,1.15,65,3.05,'stone')
    m.box((0,-30.7,-.18),(129.98,4.6,.34),CURB)
    m.box((0,-30.70,-.011),(129.75,4.23,.022),'paving')
    _bank(m,-45,-50.99,-.13,.24,64.99,3.04,CURB)
    _bank(m,-45.16,-50.84,-.011,.022,64.85,2.90,'paving')
    _outer_footway(m)
    m.finish()

    for y in BLOCK_Y:
        m = Mesh('Sidewalks | %+.0f m' % y, STREET)
        for x in BLOCK_X:
            m.roundbox((x,y,-.138),(23.58,17.58,.032),1.43,'#637884')
            m.roundbox((x,y,-.0765),(23.2,17.2,.145),1.2,CURB,steps=5)
            m.roundbox((x,y,-.0065),(22.77,16.77,.013),1.0,'paving',steps=5)
            # Saw cuts in the narrow curb, paired storm drains and brass utility caps.
            for s in (-1,1):
                for i in range(-7,8):
                    _paint(m,x+i*1.42,y+s*8.493,.022,.18,'#B5AFA2',-.001)
                for i in range(-5,6):
                    _paint(m,x+s*11.492,y+i*1.43,.18,.022,'#B5AFA2',-.001)
                for t in (-1,1):
                    dx,dy = x+t*7.7,y+s*8.76
                    _paint(m,dx,dy,.73,.28,'#384F5B',-.116)
                    for i in range(-2,3):
                        _paint(m,dx+i*.125,dy,.036,.21,'#7E8B8E',-.114)
                m.cylinder((x+4.0*s,y+s*8.03,.013),.22,.016,'#A9A398',10)
        m.finish()


def _arrow(m,x,y,angle):
    def pt(u,v):
        return (x+u*cos(angle)-v*sin(angle),y+v*cos(angle)+u*sin(angle),ROAD+.013)
    m.quad(pt(-.93,-.087),pt(.14,-.087),pt(.14,.087),pt(-.93,.087),LANE)
    m.face([pt(.09,-.41),pt(1.02,0),pt(.09,.41)],LANE)


def _road_marks():
    m = Mesh('Traffic paint | lane lines and crossings', STREET)
    # Centre lines with short end marks, inset edge lines and turning arrows.
    for x in Xs:
        for j,y in enumerate(BLOCK_Y):
            for i in range(-2,3):
                _paint(m,x,y+i*2.53,.11,1.25,'#FFE29C')
            for s in (-1,1):
                _paint(m,x+s*3.031,y,.076,13.6,'#E3E7DA')
                _paint(m,x+s*1.56,y+s*5.89,2.64,.16,LANE)
                if j and (x!=0 or j==2):
                    _arrow(m,x+s*1.53,y+s*3.89,s*pi/2)
    for y in Ys[1:]:
        for x in BLOCK_X:
            for i in range(-3,4):
                _paint(m,x+i*2.53,y,1.25,.11,'#FFE29C')
            for s in (-1,1):
                _paint(m,x,y+s*3.031,19.62,.076,'#E3E7DA')
                _paint(m,x+s*8.89,y-s*1.56,.16,2.66,LANE)
                _arrow(m,x+s*6.82,y-s*1.54,0 if s==1 else pi)
    # Short blocks allow pairs of crossings at all inner junctions.
    for x in Xs:
        for y in Ys:
            for s in (-1,1):
                if -60 < x+4.55*s < 60:
                    for i in range(8):
                        _paint(m,x+4.61*s,y+.782*(i-3.5),1.96,.425,
                               IVORY, -.066 if y==-25 else -.127)
                if -25 < y+4.55*s < 47:
                    for i in range(8):
                        _paint(m,x+.782*(i-3.5),y+4.61*s,.425,1.96,IVORY,-.127)
    # Painted corner brackets for the foreground parking pockets.
    for x in Xs:
        for s in (-1,1):
            for d in (-1,1):
                bx, by = x+s*.83, -13+5.12*d
                _paint(m,bx,by,.082,1.15,LANE)
                _paint(m,bx+s*.94,by+d*.53,1.95,.09,LANE)
            _paint(m,x+s*1.3,-13,1.02,.083,LANE)
    m.finish()


def _route(u, bounds, r, bend_share=None):
    """Clockwise curb lane. Return an unwrapped heading through the seam."""
    x0,y0,x1,y1=bounds
    a,b=x1-x0-2*r,y1-y0-2*r
    bend=.5*pi*r
    if bend_share is not None:
        bend=(a+b)*bend_share/(2*(1-bend_share))
    laps=floor(u)
    d=(u-laps)*(2*(a+b)+4*bend)
    for i,(length,x,y) in enumerate(((a,x1-r,y1-r),(b,x1-r,y0+r),
                                     (a,x0+r,y0+r),(b,x0+r,y1-r))):
        start=pi*.5-i*pi*.5
        if d<=length:
            h=-i*pi*.5
            if bend_share and length>1e-5:
                # Match the speed at both ends of the canal bends. The first
                # and last few metres of open water are acceleration ramps.
                u=d/length
                slope=.5*pi*r/bend
                ease=.1
                cruise=(1-ease*slope)/(1-ease)
                f=min(u,1-u)
                if f<ease:
                    v=slope*f+(cruise-slope)*f*f/(2*ease)
                else:
                    v=cruise*f-(cruise-slope)*ease*.5
                d=length*(v if u<=.5 else 1-v)
            t=d-length
            return (x+r*cos(start)+t*cos(h),y+r*sin(start)+t*sin(h),h-laps*TAU)
        d-=length
        if d<=bend or i==3:
            h=-i*pi*.5-pi*.5*min(1,d/bend)
            return (x-r*sin(h), y+r*cos(h),h-laps*TAU)
        d-=bend


def _follow(obj, bounds, radius, phase, z, water=False):
    times=timeline(16 if water else 12)
    poses=[_route(t/24+phase,bounds,radius,.105 if water else None) for t in times]
    positions=[(x,y,z+(.032*sin(TAU*(t/3+phase)) if water else 0))
               for t,(x,y,h) in zip(times,poses)]
    rotations=[(.029*sin(TAU*(t/4+phase))+.088*min(1,max(0,(abs(x)-55.6)/1.81))
                if water else 0,
                .013*sin(TAU*(t/3+phase)) if water else 0,
                h) for t,(x,y,h) in zip(times,poses)]
    animate(obj,times,locations=positions,rotations=rotations)


def _motor(kind, body, name):
    """Different cabin profiles, a little chrome, and a contrasting glass band."""
    m=Mesh(name+' | '+kind,CARS)
    taxi,boxvan,bus,estate=(kind==q for q in ('Cab','Parcel van','Minibus','Tourer'))
    small=kind=='Mini'
    length=5.54 if bus else 4.48 if boxvan else 3.32 if small else 4.12 if estate else 3.96
    width=2.02 if bus else 1.88 if boxvan else 1.62 if small else 1.78
    a,b=length*.5,width*.5
    base=1.04 if bus or boxvan else .957 if estate else .895
    paint_top=IVORY if (small or estate or bus) else body
    _loft(m,(_rim(length-.21,width-.18,.285),
             _rim(length,width,.414,corner=.23),
             _rim(length,width,base-.112,corner=.226),
             _rim(length-.21,width-.09,base,corner=.18)),
             (RUBBER,body,body),body,RUBBER)
    # Each tyre is a separate ring with a pale hub and a dark inset.
    for s in (-1,1):
        for d in (-1,1):
            x=d*(a-(.86 if bus else .635))
            r=.356 if bus or boxvan else .303
            m.beam((x,s*(b-.269),r),(x,s*(b+.037),r),r,RUBBER,10)
            m.beam((x,s*(b+.039),r),(x,s*(b+.059),r),r*.56,ZINC,8)
            m.beam((x,s*(b+.058),r),(x,s*(b+.071),r),r*.27,NAVY,6)
        m.box((a-.003,s*(b-.384),base-.244),(.056,.307,.153),IVORY)
        m.box((-a+.005,s*(b-.345),base-.251),(.042,.225,.178),VERMILION)
        m.box((s*a,0,.47),(.085,width*.79,.088),GRANITE)
        m.box((s*(a+.045),0,.501),(.031,.372,.134),CREAM)
        m.box((.0,s*b,.506),(length*.43,.036,.064),IVORY if taxi else INK)
    m.box((a+.007,0,base-.257),(.054,width*.327,.162),MIDNIGHT)
    if bus:
        _loft(m,(_rim(length-.18,width-.061,base-.02,corner=.195),
                 _rim(length-.191,width-.082,2.005,corner=.194),
                 _rim(length-.36,width-.25,2.23,corner=.17)),
                 (GLASS,body),IVORY)
        for s in (-1,1):
            m.box((0,s*(b-.02),1.111),(length-.49,.064,.18),CREAM)
            for x in (-2.35,-1.3,-.26,.78,1.79,2.32):
                m.box((x,s*(b-.035),1.567),(.088,.061,.87),IVORY)
            m.box((1.43,s*b,1.135),(.59,.086,1.47),PETROL)
            m.box((1.43,s*(b+.05),1.518),(.455,.025,.675),GLASS)
        m.box((a-.078,0,1.869),(.081,1.27,.232),INK)
        m.box((a-.03,0,1.87),(.024,.76,.059),CITRUS)
        m.roundbox((-.62,0,2.294),(1.82,1.34,.165),.236,SKY,steps=2)
        for j in range(6):
            _paint(m,-1.20+j*.227,0,.082,.81,INK,2.381)
    else:
        cab_x=1.094 if boxvan else -.2
        cab_len=1.802 if boxvan else length*(.774 if small or estate else .703)
        roof_x=cab_x-(.147 if boxvan else .122 if estate else .048)
        roof_len=cab_len-(.462 if boxvan else .748 if estate or small else .953)
        roof_z=1.89 if boxvan else 1.616 if estate or small else 1.49
        _loft(m,(_rim(cab_len,width-.105,base-.019,cab_x,corner=.153),
                 _rim(roof_len,width-.335,roof_z-.10,roof_x,corner=.16),
                 _rim(roof_len-.132,width-.448,roof_z,roof_x,corner=.175)),
                 (GLASS,paint_top),paint_top)
        for s in (-1,1):
            for d in (-1,1):
                m.beam((cab_x+d*(cab_len*.5-.13),s*(b-.09),base),
                       (roof_x+d*(roof_len*.5-.14),s*(b-.194),roof_z-.072),
                       .045,body,5)
            if not boxvan:
                m.beam((-.246,s*(b-.043),base),(-.30,s*(b-.162),roof_z-.086),
                       .053,MIDNIGHT,5)
                m.box((-.684,s*b,base-.125),(.198,.04,.052),ZINC)
            m.box((cab_x+.37*cab_len,s*(b+.038),base+.092),(.21,.184,.103),body)
        if taxi:
            m.box((-.26,0,roof_z+.119),(.433,.783,.243),IVORY)
            m.box((-.26,0,roof_z+.139),(.445,.802,.115),NAVY)
            for s in (-1,1):
                for j in range(-4,5):
                    m.box((j*.153,s*(b+.017),base-.186+(j%2)*.084),
                          (.152,.023,.085),MIDNIGHT)
        elif boxvan:
            m.roundbox((-1.011,0,1.259),(2.35,1.916,1.686),.093,CREAM,steps=1)
            for s in (-1,1):
                m.box((-1.00,s*.963,.85),(2.154,.043,.269),body)
                m.beam((-1.058,s*.955,1.471),(-1.058,s*.994,1.471),.365,body,8)
                m.box((-1.046,s*.999,1.471),(.432,.018,.082),CREAM)
            m.box((-2.198,0,1.51),(.041,.044,1.076),INK)
        elif estate:
            for s in (-1,1):
                m.box((roof_x,s*.45,roof_z+.026),(roof_len*.81,.056,.066),INK)
            m.roundbox((roof_x,0,roof_z+.123),(1.274,.84,.213),.234,SKY,steps=2)
    return m


def _traffic():
    blue='#3A8ECD'
    lilac='#AA91C4'
    aqua='#46C4BB'
    apple='#9BBE43'
    berry='#C64253'
    # Right turns keep each line on the inside lane of its own rectangle.
    itineraries=(
        (-60,-1,-30,23,.15,(('Mini',BRICK),('Cab',CITRUS),('Tourer',aqua))),
        (-30,-1, 30,23,.29,(('Cab',CITRUS),('Minibus',TEAL),('Mini',berry),
                              ('Tourer',blue),('Parcel van',BRICK))),
        ( 30,-1, 60,23,.06,(('Sedan',IVORY),('Mini',lilac),('Cab',CITRUS))),
        (-60,23,  0,47,.20,(('Mini',apple),('Tourer',IVORY),('Parcel van',blue),
                              ('Cab',CITRUS))),
        (  0,23, 60,47,.09,(('Tourer',BRICK),('Cab',CITRUS),('Minibus',blue),
                              ('Mini',aqua))))
    for line,(a,b,c,d,offset,fleet) in enumerate(itineraries):
        inside=(a+1.59,b+1.59,c-1.59,d-1.59)
        for k,(style,col) in enumerate(fleet):
            car=_motor(style,col,'Traffic %d.%d'%(line+1,k+1)).finish()
            _follow(car,inside,3.62,offset+k/len(fleet),ROAD+.005)
    kerb=(
        (-62.14,-15.78,-1,'Tourer',blue),(-57.9,-10.28,1,'Mini',CITRUS),
        (-32.16,-15.71,-1,'Mini',aqua),(-32.14,-10.33,-1,'Cab',CITRUS),
        (-27.9,-10.27,1,'Parcel van',TEAL),(-2.05,-15.68,-1,'Sedan',berry),
        (2.05,-10.32,1,'Mini',blue),(27.91,-10.43,-1,'Cab',CITRUS),
        (32.1,-15.64,1,'Tourer',IVORY),(32.1,-10.28,1,'Mini',BRICK),
        (57.92,-15.66,-1,'Sedan',blue),(62.12,-10.42,1,'Mini',aqua),
        (-2.09,10.34,-1,'Mini',apple),(2.05,12.58,1,'Parcel van',BRICK))
    for i,(x,y,d,kind,col) in enumerate(kerb):
        _motor(kind,col,'Kerb %02d'%(i+1)).finish((x,y,ROAD+.004),(0,0,d*pi*.5))


def _tram():
    m=Mesh('Harbour Line | grass track, rails and catenary',TRAM)
    m.roundbox((0,-25,-.11),(127.45,6.78,.067),.29,'#BA8D78',steps=3)
    # The vegetated strip breaks at pedestrian crossings.
    for x in BLOCK_X:
        m.roundbox((x,-25,-.0705),(18.54,2.864,.014),.212,'lawn',steps=2)
    for i in range(-63,64):
        x=i*.931
        if all(abs(abs(x-a)-4.61)>1.25 for a in Xs):
            _paint(m,x,-25,.164,2.176,'#6F6254',-.057)
    for s in (-1,1):
        y=-25+s*.748
        m.box((0,y,-.049),(121.4,.232,.035),INK)
        m.box((0,y,-.023),(121.33,.091,.036),ZINC)
        for y0 in (-25.92,-24.08):
            m.box((s*60.58,y0,.372),(.31,.21,.81),PETROL)
        m.box((s*60.58,-25,.751),(.223,2.36,.308),IVORY)
        for i in range(-1,2):
            m.box((s*60.58,-25+.781*i,.753),(.245,.391,.317),BRICK)
        # A band of low kerbs keeps foot traffic clear of the tram.
        for x in BLOCK_X:
            m.box((x,-25+s*1.454,-.039),(18.45,.121,.084),CURB)
    for x in range(-60,61,20):
        side=1 if (x//20)%2==0 else -1
        base=-25+side*2.819
        m.cylinder((x,base,.231),.161,.635,PETROL,8,top=.137)
        m.cylinder((x,base,2.857),.093,4.944,NAVY,8,top=.065)
        m.beam((x,base,5.188),(x,-25-side*.509,5.188),.068,TEAL,6)
        m.beam((x,base,4.19),(x,-25+side*.54,5.186),.038,PETROL,5)
        m.cylinder((x,-25,4.998),.093,.396,CEDAR,7)
        m.cylinder((x,base,5.363),.115,.094,CITRUS,7)
    m.beam((-60,-25,4.798),(60,-25,4.798),.027,INK,5)
    m.finish()
    for x in (-45,45):
        m=Mesh(('Jasmine' if x<0 else 'Citrus')+' | platform and station canopy', TRAM)
        m.roundbox((x,-27.447,-.045),(18.633,1.972,.09),.23,CURB,steps=3)
        _paint(m,x,-27.44,18.18,1.704,'paving',.003)
        _paint(m,x,-26.655,18.17,.174,CITRUS,.009)
        for i in range(-19,20):
            _paint(m,x+.45*i,-26.652,.084,.113,IVORY,.012)
        # Timber slat seat and four advertising panels behind shelter.
        for j in range(-2,3):
            dx=x+j*1.167
            m.box((dx,-28.231,1.33),(1.14,.07,1.749),GLINT if j%2 else SKY)
            if not j%2:
                m.box((dx,-28.183,1.501),(.63,.044,.737),IVORY)
                m.box((dx,-28.151,1.616),(.468,.026,.316),BRICK if j else CITRUS)
        for s in (-1,1):
            m.box((x+1.981*s,-27.965,.241),(.126,.391,.458),INK)
            m.box((x+2.972*s,-28.211,1.192),(.122,.16,2.384),PETROL)
            m.beam((x+s*2.972,-28.21,1.686),(x+s*2.972,-27.127,2.385),
                   .058,PETROL,6)
        m.box((x,-27.957,.474),(4.651,.41,.084),CEDAR)
        m.roundbox((x,-27.719,2.397),(6.432,1.562,.144),.21,TEAL,steps=3)
        m.roundbox((x,-27.719,2.492),(6.507,1.625,.092),.242,CREAM,steps=3)
        for k in range(-4,5):
            m.box((x+k*.652,-27.72,2.555),(.066,1.507,.062),ZINC)
        # Platform roundel, information board and ticket vending machine.
        m.cylinder((x+3.742,-28.035,1.373),.064,2.745,PETROL,8)
        m.beam((x+3.742,-27.974,2.417),(x+3.742,-28.097,2.417),.364,IVORY,12)
        m.beam((x+3.742,-27.951,2.417),(x+3.742,-28.121,2.417),.309,BRICK,12)
        m.box((x+3.742,-28.034,2.537),(.375,.192,.081),IVORY)
        m.box((x+3.742,-28.034,2.39),(.095,.192,.256),IVORY)
        m.box((x-3.64,-28.04,.791),(.665,.489,1.58),TEAL,bevel=.05)
        m.box((x-3.64,-28.04,1.18),(.471,.499,.369),INK)
        m.box((x-3.64,-28.04,.774),(.361,.502,.091),CITRUS)
        m.finish()

    m=Mesh('Harbour Line 2 | articulated tram',TRAM)
    body='#E84634'
    for s in (-1,1):
        # Flat gangway end, swept windshield at the outer end.
        def profile(z,front,width,corner):
            half=(front-.391)*.5
            return _rim(2*half,width,z,s*(half+.391),corner=corner)
        _loft(m,(profile(.355,8.436,2.134,.284),
                 profile(.694,8.754,2.377,.386),
                 profile(1.279,8.758,2.412,.391),
                 profile(1.428,8.75,2.429,.394),
                 profile(2.751,8.306,2.331,.322),
                 profile(2.925,8.112,2.234,.292),
                 profile(3.081,7.966,2.074,.266)),
                 (PETROL,body,CREAM,GLASS,body,CREAM),CREAM,INK)
        for sy in (-1,1):
            for x in (1.982,2.694,6.105,6.818):
                m.beam((x*s,.609*sy,.321),(x*s,.967*sy,.321),.321,RUBBER,9)
            m.box((s*4.37,sy*1.193,1.988),(7.13,.072,.064),GLINT)
            for x in (1.143,2.513,3.893,5.273,6.653,7.753):
                m.beam((s*x,sy*1.219,1.42),(s*x,sy*1.167,2.751),.061,MIDNIGHT,5)
            for x in (1.819,5.971):
                m.box((x*s,sy*1.19,1.616),(1.337,.094,2.208),CREAM)
                for w in (-1,1):
                    m.box((x*s+w*.313,sy*1.243,1.789),(.534,.023,1.548),GLASS)
                    m.box((x*s+w*.313,sy*1.257,1.256),(.492,.019,.091),CITRUS)
                m.box((x*s,sy*1.26,1.623),(.052,.019,2.151),PETROL)
            m.box((8.754*s,sy*.605,1.037),(.066,.428,.163),IVORY)
            m.box((8.77*s,sy*.605,.845),(.048,.213,.093),CITRUS)
            m.box((s*7.695,sy*1.273,2.074),(.255,.175,.302),body)
        m.box((s*8.721,0,.657),(.11,1.522,.136),PETROL)
        m.box((s*8.427,0,2.475),(.151,1.503,.29),MIDNIGHT)
        for j in range(-4,5):
            m.box((s*8.513,j*.14,2.472),(.027,.096,.104 if j%2 else .139),CITRUS)
        m.roundbox((s*5.867,0,3.174),(2.29,1.386,.233),.204,ZINC,steps=2)
        for j in range(-3,4):
            m.box((s*5.867+j*.233,0,3.302),(.076,1.041,.034),INK)
        m.roundbox((s*2.162,0,3.158),(2.33,1.229,.167),.127,PETROL,steps=2)
    m.box((0,0,1.687),(1.479,1.989,2.355),INK)
    for j in range(-3,4):
        m.box((j*.134,0,1.728),(.064,2.113,2.392),'#61818B')
    # Roof collector makes contact just under the wire.
    m.box((2.29,0,3.286),(1.832,1.026,.148),ZINC)
    for s in (-1,1):
        m.beam((1.761,s*.386,3.322),(2.931,s*.221,4.012),.054,INK,6)
        m.beam((2.931,s*.221,4.012),(1.745,s*.378,4.716),.044,INK,6)
    m.box((1.744,0,4.733),(.13,1.423,.093),PETROL)
    tram=m.finish()
    def stop_position(t):
        # One second of dwell either side of each terminus, then a smooth pullaway.
        local=(t+6)%24
        u=max(0.,min(1.,((local%12)-1)/10))
        return (-45+90*u*u*(3-2*u))*(1 if local<12 else -1)
    keys=timeline(8)
    animate(tram,keys,locations=[(stop_position(t),-25,-.005) for t in keys])


def _deck_height(y):
    return 1.95*cos((y+39)*pi/16.4)**2


def _bridge(x, accent, label):
    m=Mesh(label+' | stone arch and bronze railing',QUAY)
    stations=[(-47.2+16.4*i/32) for i in range(33)]
    a=1.676
    for j,(y,v) in enumerate(zip(stations,stations[1:])):
        z,w=_deck_height(y),_deck_height(v)
        th=.346+.17*(abs(y+39)/8.2)**2
        th2=.346+.17*(abs(v+39)/8.2)**2
        m.quad((x-a,y,z),(x+a,y,z),(x+a,v,w),(x-a,v,w),'wood')
        m.quad((x-a,y,z-th),(x-a,v,w-th2),(x+a,v,w-th2),(x+a,y,z-th),CURB)
        for s in (-1,1):
            q=x+s*a
            def panel(low,high,mat):
                face=[(q,y,z-low[0]),(q,v,w-low[1]),
                      (q,v,w-high[1]),(q,y,z-high[0])]
                m.face(face if s>0 else face[::-1],mat)
            panel((th,th2),(.121,.121),'stone' if j not in (15,16) else CITRUS)
            panel((.121,.121),(.033,.033),accent)
            panel((.033,.033),(-.046,-.046),CREAM)
            # Stone edge coping and starboard/brass handrails.
            q0,q1=sorted((q,q-s*.245))
            m.quad((q0,y,z+.046),(q1,y,z+.046),
                   (q1,v,w+.046),(q0,v,w+.046),CREAM)
            rail=x+1.538*s
            for h,r,tint in ((.212,.037,accent),(.649,.029,accent),(1.036,.065,CEDAR)):
                m.beam((rail,y,z+h),(rail,v+.004,w+h),r,tint,6)
            if j%2:
                m.cylinder((rail,y,z+.513),.032,.978,accent,5)
    for j,y in enumerate(stations[::2]):
        z=_deck_height(y)
        for s in (-1,1):
            q=x+1.538*s
            m.cylinder((q,y,z+.557),.062,1.011,accent,7)
            m.cylinder((q,y,z+.142),.099,.211,accent,7,top=.076)
            if j%4==0:
                m.cylinder((q,y,z+1.055),.086,.14,accent,7)
                m.ellipsoid((q,y,z+1.141),(.118,.118,.127),CITRUS,7,4)
    for s in (-1,1):
        y=-39+s*5.69
        m.roundbox((x,y,-.536),(3.975,1.563,.526),.37,PETROL,steps=3)
        m.roundbox((x,y,-.343),(3.742,1.365,.594),.295,'stone',steps=3)
        m.roundbox((x,y,-.067),(3.611,1.29,.157),.21,CREAM,steps=3)
        for e in (-1,1):
            q=x+1.539*e
            y0=-39+s*7.803
            m.box((q,y0,.528),(.41,.519,1.09),'stone',bevel=.044)
            m.box((q,y0,1.092),(.509,.57,.135),CREAM,bevel=.049)
            m.cylinder((q,y0,1.325),.098,.348,PETROL,7)
            m.ellipsoid((q,y0,1.671),(.218,.218,.25),CREAM,9,5)
            m.cylinder((q,y0,1.884),.173,.093,accent,8,top=.071)
    m.finish()


def _quay_edges():
    for side in (-1,1):
        m=Mesh(('North' if side>0 else 'South')+' | limestone quay, railing and pier',QUAY)
        y=-39+6*side
        docks=(-48,14) if side>0 else (-13,48)
        # Raised cap over wall and a blue tidemark just above the water.
        m.box((0,y-.021*side,-.533),(128.8,.128,.144),PETROL)
        m.box((0,y+.019*side,-.191),(129.2,.236,.155),GRANITE)
        gaps=sorted([(x-1.939,x+1.939) for x in (-30,30)]
                    +[(x-5.84,x+5.84) for x in docks])
        for left,right in zip([-62.5]+[v for u,v in gaps],
                              [u for u,v in gaps]+[62.5]):
            length=right-left
            y0=y+.194*side
            m.box(((right+left)*.5,y0,.055),(length,.322,.132),CURB)
            for z,r,mat in ((.322,.026,PETROL),(.776,.046,TEAL)):
                m.beam((left,y0,z),(right,y0,z),r,mat,6)
            count=max(2,round(length/2.257))
            for i in range(count+1):
                x=left+i*length/count
                m.cylinder((x,y0,.468),.051,.748,PETROL,6)
                m.cylinder((x,y0,.852),.069,.076,CITRUS,6)
        for x in docks:
            y0=y-.497*side
            m.roundbox((x,y0,-.332),(11.517,1.041,.213),.135,'wood',steps=2)
            m.box((x,y+.04*side,-.095),(11.568,.413,.113),CEDAR)
            for j in (-2,-1,0,1,2):
                q=x+2.668*j
                u=y0-.53*side
                m.cylinder((q,u,-.343),.155,.915,WOOD,8)
                m.cylinder((q,u,.052),.17,.098,CREAM,8)
            for j in (-1,1):
                q=x+j*4.135
                m.cylinder((q,y+.33*side,.199),.11,.386,NAVY,8)
                m.cylinder((q,y+.33*side,.372),.154,.092,CITRUS,8)
                m.beam((q,y+.33*side,.339),(q-j*1.294,y-1.279*side,-.271),
                       .028,CREAM,5)
            # Two high-contrast life rings near the dock ends.
            if side>0:
                xx=x-5.122
                m.cylinder((xx,y+.226,.625),.042,1.234,PETROL,6)
                for j in range(12):
                    u=TAU*j/12
                    v=TAU*(j+1)/12
                    m.beam((xx+.281*cos(u),y+.133,.842+.281*sin(u)),
                           (xx+.281*cos(v),y+.133,.842+.281*sin(v)),.078,
                           IVORY if j%3==0 else BRICK,6)
        m.finish()
    _bridge(-30,PETROL,'Jasmine footbridge')
    _bridge(30,'#C75534','Citrus footbridge')


def _water():
    m=Mesh('Glass-blue channel | cutaway',SEA)
    m.quad((-65,-45,WATER),(65,-45,WATER),(65,-33,WATER),(-65,-33,WATER),
           'water',[(0,0),(130/12,0),(130/12,1),(0,1)])
    for s in (-1,1):
        x=s*65
        for a,b,col in ((-1.35,-1.049,'#08819A'),(-1.049,-.761,'#0BB3B4'),
                        (-.761,WATER,'#5AD7CA')):
            p=[(x,-45,a),(x,-33,a),(x,-33,b),(x,-45,b)]
            m.face(p if s>0 else p[::-1],col)
    m.finish()
    # Slivers of reflected sunlight drift at different frequencies over the tile.
    rng=Random(151)
    times=timeline(4)
    for j in range(12):
        m=Mesh('Ripples %02d'%(j+1),SEA)
        for k in range(14):
            x=rng.uniform(-62.7,62.7)
            y=rng.uniform(-5.29,5.29)
            col=rng.choice(('#B7FFF0','#BAF8E4','#87EADA','#DAFCE8'))
            width=rng.uniform(.028,.082)
            span=rng.uniform(.254,1.431)
            z=.009+.00061*j
            m.quad((x-span*.5,y,z),(x-.24*span,y-width*.59,z),
                   (x+span*.5,y,z),(x+.31*span,y+width*.5,z),col)
            if k%3==0:
                _line(m,(x+.11,y+.132,z),(x+.11+span*.448,y+.132,z),width*.668,col)
        glints=m.finish()
        phase=[TAU*(t*(3+j%4)/24+j*.281) for t in times]
        animate(glints,times,
                locations=[(.427*cos(u),-39+.09*sin(u*2),WATER-.007+.006*sin(u)) for u in phase],
                scales=[(1+.006*sin(u),1+.026*cos(u),1) for u in phase])
    for j,(x,s) in enumerate(((-55,-1),(-38,1),(-22,-1),(-4,1),(4,-1),(22,1),
                               (38,-1),(55,1))):
        m=Mesh('Channel buoy %d'%(j+1),SEA)
        color=BRICK if s>0 else TEAL
        m.cylinder((0,0,.098),.294,.297,color,10,top=.212)
        m.cylinder((0,0,.323),.21,.151,IVORY,10,top=.132)
        m.cylinder((0,0,.462),.13,.155,color,9,top=.095)
        m.cylinder((0,0,.593),.052,.146,NAVY,7)
        m.ellipsoid((0,0,.693),(.086,.086,.088),CITRUS,7,4)
        for k in range(4):
            u=k*1.59
            for n in range(3):
                a=u+n*.311
                b=a+.311
                _line(m,(.445*cos(a),.401*sin(a),.018),
                      (.445*cos(b),.401*sin(b),.018),.032,'#C0FDEF')
        buoy=m.finish()
        phases=[TAU*(t*(7+j%3)/24+j*.167) for t in times]
        animate(buoy,times,
                locations=[(x,-39+s*3.983,WATER+.039*sin(u)) for u in phases],
                rotations=[(.051*cos(u),.074*sin(u),0) for u in phases])


def _launch(name,style,colour,L,B,moving):
    m=Mesh(name+' | '+style,BOATS)
    a=L*.5
    b=B*.5
    def boat_rim(z,f):
        return [(x*a*f,y*b*f,z) for x,y in
                ((1,0),(.812,.542),(.579,.869),(.24,1),(-.665,.984),
                 (-.963,.836),(-.963,-.836),(-.665,-.984),(.24,-1),
                 (.579,-.869),(.812,-.542))]
    _loft(m,(boat_rim(-.181,.791),boat_rim(.107,.956),boat_rim(.338,1),
             boat_rim(.412,1.017),boat_rim(.463,.997),boat_rim(.474,.885)),
             (NAVY,colour,CREAM,colour,IVORY),'wood',NAVY)
    if style in ('Water taxi','Pilot boat'):
        _loft(m,(_rim(L*.682,B*.784,.474,-.153),
                 _rim(L*.678,B*.779,.632,-.153),
                 _rim(L*.528,B*.687,1.196,-.206),
                 _rim(L*.566,B*.737,1.299,-.206)),
                 (CREAM,GLASS,IVORY),colour)
        for s in (-1,1):
            for j in range(-2,3):
                m.beam((-.153+j*L*.142,s*B*.388,.632),
                       (-.206+j*L*.109,s*B*.342,1.199),.031,CREAM,5)
        if style=='Pilot boat':
            m.cylinder((-.47,0,1.392),.118,.192,IVORY,9)
            m.cylinder((-.47,0,1.492),.103,.081,CITRUS,9)
        else:
            m.roundbox((-.23,0,1.323),(1.469,.784,.058),.118,CREAM,steps=2)
            for s in (-1,1):
                _line(m,(-.824,.15*s,1.361),(.366,.15*s,1.361),.08,colour)
    else:
        m.roundbox((-.162,0,.482),(L*.625,B*.678,.073),.162,PETROL,steps=2)
        for j in (-1,1):
            m.box((-.273+L*.133*j,0,.551),(.302,1.144*b,.129),CREAM)
            if moving:
                m.box((-.389+L*.133*j,0,.689),(.122,1.131*b,.236),colour)
        if style=='Sloop':
            m.cylinder((.282,0,2.374),.041,3.855,INK,7,top=.029)
            m.beam((-1.862,0,1.126),(.342,0,1.126),.038,WOOD,6)
            def sheet(points,tint):
                m.face(points,tint)
                m.face([(x,y+.015,z) for x,y,z in points][::-1],tint)
            sheet([(-1.782,-.017,1.201),(.215,-.017,1.201),
                   (.215,-.017,3.906)],IVORY)
            sheet([(.402,-.017,1.079),(1.967,-.017,1.079),
                   (.402,-.017,3.794)],colour)
            sheet([(-1.537,-.032,1.434),(.215,-.032,1.434),
                   (.215,-.032,1.739),(-1.386,-.032,1.739)],colour)
            sheet([(-.472,-.009,4.062),(.275,-.009,3.943),(.275,-.009,4.236)],BRICK)
        elif style=='Runabout':
            _loft(m,(_rim(.512,B*.77,.519,L*.213,corner=.109),
                     _rim(.226,B*.675,.93,L*.163,corner=.071)),(GLINT,),IVORY)
            m.box((-a*.956,0,.441),(.351,.415,.617),INK,bevel=.063)
        elif style=='Sun launch':
            for s in (-1,1):
                for q in (-1,1):
                    m.cylinder((q*.946-.253,s*b*.691,.927),.034,.921,CREAM,6)
            m.roundbox((-.262,0,1.418),(2.467,B*.872,.114),.204,colour,steps=2)
            for j in range(-2,3):
                _paint(m,-.256+j*.431,0,.186,B*.867,IVORY,1.482)
        else:
            for s in (-1,1):
                m.beam((-.958,s*.427,.675),(1.331,s*.136,.673),.039,CEDAR,6)
    for s in (-1,1):
        m.cylinder((-.726*a,s*.708*b,.526),.064,.171,IVORY,7)
        m.cylinder((a*.612,s*.484*b,.531),.048,.139,ZINC,7)
        if moving:
            # The curved white vee hugs the bow and peels off the transom.
            for j in range(3):
                p=[(a*.84,s*.61*b,.057),(a*.401,s*(b+.103),.057),
                   (-a*.42,s*(b+.216),.053),(-a-.909,s*(b+.706),.056)]
                _line(m,p[j],p[j+1],(.077,.049,.106)[j],'#C9FFF0')
            _line(m,(-a-.177,s*.204,.052),(-a-1.42,s*.412,.052),.148,'#E6FFF4')
            _line(m,(-a-.332,s*(b-.027),.063),(-a-1.532,s*(b+.333),.061),
                  .061,'#9DECDD')
        else:
            _line(m,(-a*.56,s*(b+.113),.037),(a*.39,s*(b+.113),.037),
                  .047,'#C6F8EC')
    return m.finish()


def _shipping():
    fleet=(('Water taxi',CITRUS,4.96,1.807,.028),
           ('Runabout',BRICK,4.04,1.621,.213),
           ('Sun launch',TEAL,4.575,1.696,.418),
           ('Pilot boat','#3381C6',4.71,1.918,.598),
           ('Runabout','#F6AA2C',4.263,1.682,.851))
    for j,(style,tint,length,beam,phase) in enumerate(fleet):
        ob=_launch('Channel %d'%(j+1),style,tint,length,beam,True)
        _follow(ob,(-59.164,-40.85,59.164,-37.15),1.85,phase,WATER,True)
    times=timeline(5)
    berths=((-48,1,'Sloop',BRICK),(-13,-1,'Rowboat',TEAL),
            (14,1,'Rowboat',CITRUS),(48,-1,'Sloop','#2F96B9'))
    for j,(x,s,style,tint) in enumerate(berths):
        ob=_launch('Mooring %d'%(j+1),style,tint,4.634,1.338,False)
        phase=[TAU*((5+j%3)*t/24+j*.352) for t in times]
        animate(ob,times,
                locations=[(x,-39+4.036*s,WATER+.032*sin(u)) for u in phase],
                rotations=[(.042*cos(u),.019*sin(u),.014*cos(u)+pi*(j%2)) for u in phase])


# Shade and planting --------------------------------------------------------
FOLIAGE=(
    ('leaves','#72AD45','#B6D952'),
    ('#68AB53','#478F53','#9ECB51'),
    ('#93C940','#61A344','#C2DE52'),
    ('#4DB485','#2A955F','#8CD05C'),
    ('leaves','#4F9847','#8ED053'),
    ('#AAC943','#71AB39','#E3E060'))


def _sway(crown, parent, pivot, amplitude):
    # Move the pivot to the branching point. Each gust travels down the street
    # with a different phase, while the first and last key share the rest pose.
    x,y,z = pivot
    crown.points = [(a-x,b-y,c-z) for a,b,c in crown.points]
    obj = crown.finish(pivot, parent=parent)
    phase = x*.117+y*.151
    times = timeline(6)
    def pose(t):
        a = TAU*t/24
        w = .66*(sin(4*a-phase)+sin(phase))+.34*(sin(7*a+phase)-sin(phase))
        return (amplitude*.44*(cos(3*a+phase)-cos(phase)),amplitude*w,amplitude*.3*sin(a*5))
    animate(obj,times,rotations=[pose(t) for t in times])


def _palm(m,x,y,rng,wind):
    theta=rng.uniform(-pi,pi)
    h=rng.uniform(3.65,4.56)
    px=x+.28*cos(theta)
    py=y+.28*sin(theta)
    m.beam((x,y,.12),(px,py,h),.161,WOOD,9,top=.102)
    for idx in range(6):
        f=.27+.12*idx
        a=x+f*(px-x)
        b=y+f*(py-y)
        m.cylinder((a,b,h*f),.162-.026*f,.113,CEDAR,8,top=.143-.024*f)
    m.ellipsoid((px,py,h-.054),(.261,.261,.251),'#8B6C36',8,4)
    # Each frond has a high central ridge and a falling, tapered end.
    m=Mesh(f'Palm | {x:g}, {y:g}', GARDENS)
    for i in range(11):
        u=theta+i*2.3999632
        c,s=cos(u),sin(u)
        length=rng.uniform(1.42,1.936)*(1 if i<7 else .762)
        tip=rng.uniform(-.826,-.324) if i<7 else rng.uniform(.285,.718)
        dark,light=rng.choice((('#448F48','#78BC45'),('#279666','#5EBF63'),
                               ('#4B9E4E','#A2CF49')))
        def coord(t,dw,dz):
            return (px+c*length*t-s*dw,py+s*length*t+c*dw,
                    h+.541*sin(pi*t)+t*tip+dz)
        for side in (-1,1):
            for t0,t1,w0,w1 in ((0,.34,.016,.25),(.34,.70,.25,.19),(.70,1,.19,.009)):
                p=[coord(t0,0,.067),coord(t1,0,.067),coord(t1,w1*side,-.043),
                   coord(t0,w0*side,-.043)]
                m.face(p if side==1 else p[::-1],light if side==1 else dark)
    _sway(m,wind,(px,py,h),.102)


def _tree(m,x,y,rng,style='plane',quay=False,wind=None):
    r=.546 if quay else .374
    m.cylinder((x,y,.054),r,.133,CREAM,10,top=r*1.04)
    m.cylinder((x,y,.132),r*.875,.043,'lawn',10)
    if style=='palm':
        _palm(m,x,y,rng,wind)
        return
    main,low,tip=rng.choice(FOLIAGE)
    z=rng.uniform(3.12,3.493)
    r=rng.uniform(1.103,1.371)*(1.114 if quay else 1)
    theta=rng.random()*TAU
    dx,dy=cos(theta),sin(theta)
    # The plane trees are open beneath the crown to clear the footway.
    m.beam((x,y,.089),(x+.084*dx,y+.084*dy,z-.222),.142,WOOD,8,top=.087)
    if style=='spire':
        m.ellipsoid((x,y,z),(.718,.718,1.702),low,9,6)
        m.ellipsoid((x+.041,y+.041,z+.764),(.582,.582,1.422),main,9,5)
        return
    for s in (-1,1):
        m.beam((x,y,1.777),(x+s*dx*.562,y+s*dy*.562,z-.294),
               .081,WOOD,6,top=.049)
    if style=='lollipop':
        m.ellipsoid((x,y,z+.135),(r,r,.972*r),main,10,6)
        m.ellipsoid((x+r*.542*dx,y+r*.542*dy,z+.24*r),(.611*r,.591*r,.571*r),
                    low,8,5)
        return
    if quay:
        m=Mesh(f'Plane | {x:g}, {y:g}', GARDENS)
    m.ellipsoid((x,y,z+.127),(r,r*.963,r*.913),main,10,6)
    m.ellipsoid((x+dx*r*.597,y+dy*r*.597,z-.082),
                (.692*r,.692*r,.645*r),low,8,5)
    m.ellipsoid((x-.566*r*dx,y-.566*r*dy,z+.223),
                (.663*r,.643*r,.636*r),main,8,5)
    m.ellipsoid((x+.286*r*dy,y-.286*r*dx,z+.632*r),
                (.665*r,.597*r,.613*r),main,8,5)
    m.ellipsoid((x-.623*r*dy,y+.623*r*dx,z+.354*r),
                (.491*r,.479*r,.423*r),tip,8,4)
    if quay:
        _sway(m,wind,(x,y,z-.8),.067)


def _lamp(m,x,y,azimuth=None):
    m.cylinder((x,y,.133),.163,.278,PETROL,8,top=.139)
    m.cylinder((x,y,.319),.117,.137,CITRUS,8)
    h=3.427 if azimuth is not None else 2.931
    m.cylinder((x,y,h*.5+.139),.069,h-.267,NAVY,7,top=.047)
    if azimuth is None:
        m.cylinder((x,y,h),.107,.177,TEAL,8,top=.167)
        m.ellipsoid((x,y,h+.301),(.25,.25,.313),CREAM,8,5)
        m.cylinder((x,y,h+.556),.229,.171,PETROL,8,top=.039)
    else:
        c,s=cos(azimuth),sin(azimuth)
        m.beam((x,y,h-.041),(x+c*.424,y+s*.424,h+.397),.052,NAVY,6)
        m.beam((x+c*.417,y+s*.417,h+.397),(x+c*1.333,y+s*1.333,h+.397),
               .049,NAVY,6)
        m.roundbox((x+c*1.364,y+s*1.364,h+.382),(.639,.312,.15),.135,PETROL,
                   steps=2,yaw=azimuth)
        m.box((x+c*1.364,y+s*1.364,h+.282),(.451,.222,.073),CREAM,yaw=azimuth)


def _bench(m,x,y,front):
    # Seat centre and backrest are shared with the rigged seated citizens.
    for s in (-1,1):
        m.box((x+s*.786,y,.223),(.087,.476,.405),PETROL)
        m.box((x+s*.786,y-.241*front,.613),(.064,.074,.667),PETROL)
    for i in (-1,0,1):
        m.box((x,y+i*.179,.437),(2.3,.16,.086),CEDAR)
    for v in (.675,.873):
        m.box((x,y-.258*front,v),(2.302,.063,.156),WOOD if v<.70 else CEDAR)


def _flowers(m,x,y,rng,length=1.75):
    m.roundbox((x,y,.224),(length,.634,.435),.126,'stone',steps=2)
    m.roundbox((x,y,.436),(length+.072,.706,.107),.118,CURB,steps=2)
    for j in (-1,0,1):
        p=x+length*.294*j
        m.ellipsoid((p,y,.506),(.218*length,.28,rng.uniform(.213,.34)),
                    rng.choice(('#78B440','#529745','leaves')),7,4)
        if rng.random()<.77:
            col=rng.choice((CREAM,BRICK,'#FA6973',CITRUS))
            m.ellipsoid((p-.074,y-.08,.762),(.098,.089,.102),col,6,3)
            m.ellipsoid((p+.065,y+.087,.797),(.084,.093,.088),col,6,3)


def _bin(m,x,y):
    m.cylinder((x,y,.395),.223,.79,TEAL,8,top=.268)
    m.cylinder((x,y,.79),.279,.121,INK,8)
    m.cylinder((x,y,.884),.283,.092,CREAM,8,top=.21)
    m.cylinder((x,y,.933),.141,.017,INK,8)


def _street_trees():
    rng=Random(1701)
    for j,y in enumerate(BLOCK_Y):
        m=Mesh('Plane trees and cast iron | %+.0f m'%y,GARDENS)
        for i,x in enumerate(BLOCK_X):
            for s in (-1,1):
                # Street fixtures sit in the outermost 75 cm of pavement.
                u=6.33 if j else (7.014 if i in (1,2) else 6.071)
                _tree(m,x+s*u,y-8.146,rng,'plane' if j or i%2 else 'lollipop')
                _tree(m,x+s*(4.19 if (j+i)%2 else 5.49),y+8.146,
                      rng,'plane' if (i+j)%3 else 'spire')
                _tree(m,x+s*11.14,y+2.024*s,rng,'lollipop' if j else 'plane')
                _lamp(m,x+8.078*s,y+8.164*s,s*pi*.5)
                _lamp(m,x-11.219*s,y+s*4.735,pi if s==1 else 0)
            _flowers(m,x+1.593,y+8.146,rng)
            _bin(m,x-3.259,y-8.189)
        m.finish()
    m=Mesh('The outer walk | clipped laurels and cypress',GARDENS)
    for x in range(-60,61,8):
        _tree(m,x,51.137,rng,'spire' if x%3 else 'plane')
    for s in (-1,1):
        for i in range(9):
            _tree(m,s*64.084,-24.12+i*8.735,rng,'spire' if i%3==0 else 'lollipop')
    m.finish()


def _umbrella(m,x,y,tint):
    m.cylinder((x,y,.431),.084,.852,PETROL,8)
    m.cylinder((x,y,.823),.575,.099,CREAM,12)
    m.cylinder((x,y,1.642),.044,1.726,CEDAR,8)
    m.cylinder((x,y,2.678),.077,.233,CITRUS,8)
    for j in range(12):
        u=j*TAU/12
        v=(j+1)*TAU/12
        def sunshade(r,z,theta):
            return (x+r*cos(theta),y+r*sin(theta),z)
        mat=tint if j%2 else IVORY
        m.face([(x,y,2.71),sunshade(.933,2.447,u),sunshade(.933,2.447,v)],mat)
        m.quad(sunshade(.933,2.447,u),sunshade(1.173,2.274,u),
               sunshade(1.173,2.274,v),sunshade(.933,2.447,v),mat)
        m.quad(sunshade(1.173,2.149,u),sunshade(1.173,2.149,v),
               sunshade(1.173,2.274,v),sunshade(1.173,2.274,u),mat)
    for s in (-1,1):
        m.box((x+s*.866,y,.457),(.482,.473,.089),tint)
        m.box((x+s*1.076,y,.709),(.074,.473,.514),tint)
        for j in (-1,1):
            m.box((x+s*.866,y+j*.183,.223),(.374,.063,.413),INK)
        m.cylinder((x+.215*s,y,.969),.075,.189,tint,8,top=.09)


def _promenade():
    rng=Random(848)
    wind=empty("Sea breeze | promenade canopies",GARDENS)
    m=Mesh('North esplanade | shaded seats',QUAY)
    for x in (-61,-54,-40,-34,-25,-19,-11,-2,6,11,21,26,35,42,54,62):
        _tree(m,x,-31.958,rng,'palm' if x in (-54,-25,-11,11,26,42,62)
              else 'plane',True,wind)
    for x in (-57,-45,-22,-6,17,37,51,59):
        _lamp(m,x,-32.197)
    for x in (-17.,7.5,-54.5,55.7):
        _bench(m,x,-29.08,-1)
    for x in (-60,-23,-12,0,20,60):
        _flowers(m,x,-29.087,rng,2.412)
    for x in (-38,2,39):
        _bin(m,x,-31.964)
    m.finish()
    m=Mesh('South esplanade | terrace and palms',QUAY)
    for x in (-60,-45,-35,-25,-13,-6,10,19,34,45,52,61):
        _tree(m,x,-49.754,rng,'plane' if x in (-60,-35,-13,10,45,61)
              else 'palm',True,wind)
    for x in (-56,-41,-22,-9,1.6,21,37,55):
        _lamp(m,x,-49.131)
    for x in (-49,-38,-16,15,49):
        _bench(m,x,-49.1,1)
    for x,tint in ((-53,BRICK),(-19,TEAL),(-2,BRICK),(5,CITRUS),(24,TEAL),
                   (40,BRICK),(57.83,CITRUS)):
        _umbrella(m,x,-49.626,tint)
    for x in (-57.8,-42.6,-21.5,-9.9,13.76,27.,37.86,53.25):
        _flowers(m,x,-50.343,rng,1.942)
    m.finish()


def build():
    _base()
    _road_marks()
    _traffic()
    _tram()
    _water()
    _quay_edges()
    _shipping()
    _street_trees()
    _promenade()
