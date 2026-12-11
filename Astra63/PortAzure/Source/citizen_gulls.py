"""Articulated gulls wheel in two loose flights above the canal."""

from math import atan2, cos, pi, sin, tau

from studio import Mesh, animate, timeline

GROUP = "Life/Gulls"
WHITE, SILVER, TIP = "#FFFDF1", "#B6CDDA", "#2A384D"


def wing(side, distal, parent, name):
    """Loft a cambered wing with a swept leading edge and tapered pinions."""
    m = Mesh(name+(" / Primaries" if distal else " / Wing"), GROUP)
    # Span, leading edge, trailing edge, chord thickness and dihedral.
    if distal:
        sections = [(-.045,.167,-.133,.031,0.),(.06,.164,-.143,.036,.002),
                    (.22,.088,-.144,.027,-.021),(.35,-.021,-.163,.022,-.048),
                    (.488,-.173,-.198,.009,-.084)]
    else:
        sections = [(0.,.114,-.128,.037,0.),(.133,.135,-.152,.048,.021),
                    (.317,.176,-.147,.043,.053),(.415,.169,-.126,.031,.054)]
    rims = []
    for span,fore,aft,h,z in sections:
        ring = []
        for i in range(8):
            q = tau*i/8
            ring.append(((fore+aft)/2+(fore-aft)*cos(q)/2,
                         span*side,z-h*side*sin(q)-.015*abs(cos(q))))
        rims.append(ring)
    m.face(rims[0][::-1],WHITE)
    for j,(a,b) in enumerate(zip(rims,rims[1:])):
        for i in range(8):
            mat = SILVER if side*sin(tau*(i-.5)/8)<0 else WHITE
            if i in (4,5):
                mat = WHITE
            if distal and j>=2:
                mat = TIP
            m.quad(a[i-1],a[i],b[i],b[i-1],mat)
    m.face(rims[-1],TIP if distal else WHITE)
    pivot = (0.,side*.389,.054) if distal else (0.,side*.065,.024)
    return m.finish(pivot,parent=parent)


def gull(name):
    m = Mesh(name,GROUP)
    m.ellipsoid((-.041,0.,.003),(.293,.122,.114),WHITE,10,5)
    m.ellipsoid((-.067,0.,.054),(.261,.119,.077),SILVER,9,4)
    m.ellipsoid((.191,0.,.061),(.144,.101,.109),WHITE,9,5)
    m.beam((.283,0.,.047),(.441,0.,.024),.044,"#FFAE2C",6,.017)
    for side in (-1,1):
        m.ellipsoid((.24,side*.089,.084),(.017,.014,.017),TIP,6,3)
        m.beam((-.224,side*.026,-.021),(-.373,side*.042,-.019),.013,"#E47D27",5,.01)
    for i in (-1,0,1):
        m.ellipsoid((-.313,.071*i,.016),(.182,.078,.022),WHITE,7,3)
    body = m.finish()
    bones = []
    for s in (-1,1):
        upper = wing(s,False,body,name)
        bones.append((s,upper,wing(s,True,upper,name)))
    return body,bones


def flight(t, i, delay, spread, altitude):
    # Traversing both straights and both arcs at equal speed avoids a near stop
    # at the ends of the long, narrow orbit.
    length,r = 40.,4.21
    beat = tau*((51+i%4)*t/24+.186*i)
    power = .08+.92*max(0.,sin(tau*(t/6+.21*i)))**.66
    u = (t+delay)%24
    distance = (u%12)*(length+pi*r)/12
    shift = pi if u>=12 else 0.
    width = r+spread+.16*sin(tau*t/8+i)
    if distance < length:
        x,y,angle = distance-length/2, -width, 0.
    else:
        angle = (distance-length)/r
        x,y = length/2+width*sin(angle), -width*cos(angle)
    bank = min(1.,max(0.,(distance-length+2.4)/4.8,(2.4-distance)/4.8))
    if distance>length+pi*r-2.4:
        bank = (length+pi*r-distance+2.4)/4.8
    z = altitude+.41*sin(tau*u/12+.2*i)-.036*power*sin(beat)
    location = (cos(shift)*x, -39+cos(shift)*y, z)
    rotation = (-.408*bank+.024*sin(tau*t/4), -.052*cos(tau*u/12+.2*i), angle+shift)
    # A delayed wrist folds the primaries on recovery, then opens on the downstroke.
    shoulder = .129+power*(.534*sin(beat)+.061*sin(2*beat))
    elbow = -.204+power*(.323*sin(beat-1.27)-.099*cos(beat))
    return location,rotation,shoulder,elbow,.092*power*cos(beat)


def build():
    times = timeline(16)
    for i,(delay,spread,height) in enumerate(((2.34,0.,6.66),(1.65,.84,7.01),
                                             (1.11,-.98,6.43),(.49,.26,6.99),
                                             (14.73,.54,7.95),(14.06,-.77,7.62),
                                             (13.47,.15,8.53))):
        body,wings = gull(f"Gull {i+1:02d}")
        samples = [flight(t,i,delay,spread,height) for t in times]
        animate(body,times,[p[0] for p in samples],[p[1] for p in samples])
        for side,upper,tip in wings:
            animate(upper,times,rotations=[(side*p[2],p[4],0.) for p in samples])
            animate(tip,times,rotations=[(side*p[3],p[4],-side*abs(p[4])) for p in samples])
