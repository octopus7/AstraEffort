"""Looping street traffic and the response of moored craft to the canal swell."""

from math import atan2, cos, dist, hypot, pi, radians, sin, sqrt, tau

from citykit import Block
from motion import DURATION, FPS, animate, timeline


def _bend_heading(u):
    edge = .14
    if u > 1-edge:
        return pi/2-_bend_heading(1-u)
    if u < edge:
        return pi/2*(u/2-edge*sin(pi*u/edge)/(2*pi))/(1-edge)
    return pi/2*(u-edge/2)/(1-edge)


def _bend_table():
    points = [(0.,0.)]
    count = 128
    for k in range(count):
        a = _bend_heading((k+.5)/count)
        x,y = points[-1]
        points.append((x+cos(a)/count,y+sin(a)/count))
    return points


_BEND = _bend_table()


class Circuit:
    """A closed right-hand lane with continuous curvature at the four junctions."""
    def __init__(self, x0, x1, y0, y1, radius, direction, easing):
        self.radius = radius
        self.direction = direction
        self.easing = easing
        self.curve = radius/_BEND[-1][0]
        self.parts = []
        for start,angle,straight in (
            ((x0+radius,y0),0,x1-x0-2*radius),
            ((x1,y0+radius),pi/2,y1-y0-2*radius),
            ((x1-radius,y1),pi,x1-x0-2*radius),
            ((x0,y1-radius),3*pi/2,y1-y0-2*radius),
        ):
            self.parts.append((start,angle,straight,False))
            x,y = start
            end = x+straight*cos(angle),y+straight*sin(angle)
            self.parts.append((end,angle,self.curve,True))
        self.length = sum(part[2] for part in self.parts)
        self.steering = {}

    def distance_at(self,t,arrival):
        phase = (t+CLOCK_OFFSET-arrival)/DURATION
        # Four slow corners with a smooth acceleration along each straight.
        traveled = self.length*(phase-self.easing*sin(8*pi*phase)/(8*pi))
        return (self.length-self.curve/2+self.direction*traveled)%self.length

    def path(self,s):
        s %= self.length
        for (x,y),heading,span,bend in self.parts:
            if s > span:
                s -= span
                continue
            turn = 0.
            dx,dy = s,0.
            if bend:
                u = max(0.,min(s/span,1.))
                f = u*(len(_BEND)-1)
                i = min(int(f),len(_BEND)-2)
                t0,t1 = _BEND[i],_BEND[i+1]
                dx,dy = [(v0+(v1-v0)*(f-i))*self.curve for v0,v1 in zip(t0,t1)]
                turn = _bend_heading(u)
            point = (x+dx*cos(heading)-dy*sin(heading),y+dx*sin(heading)+dy*cos(heading))
            a = heading+turn+(pi if self.direction<0 else 0)
            return point, (cos(a),sin(a))
        return self.parts[0][0],(self.direction,0.)

    def front_guided_heading(self,s,wheelbase):
        """The rear axle follows without lateral slip behind a guided front axle."""
        count = 1024
        if wheelbase not in self.steering:
            step = self.length/count
            current = 0.
            samples = []
            for k in range(-count,count+1):
                if k>=0:
                    samples.append(current)
                _,(dx,dy) = self.path((k+.5)*step)
                tangent = atan2(dy,dx)
                middle = current+step*sin(tangent-current)/(2*wheelbase)
                current += step*sin(tangent-middle)/wheelbase
            self.steering[wheelbase] = samples
        f = (s%self.length)*count/self.length
        i = min(int(f),count-1)
        angles = self.steering[wheelbase]
        return angles[i]+(angles[i+1]-angles[i])*(f-i)


CLOCK_OFFSET = 2.5
INNER = Circuit(-23.50,-.50,-10.53,11.53,2.61,-1,.35)
OUTER = Circuit(-26.35,2.35,-13.35,14.35,5.22,1,.25)
# Seconds when each rear axle reaches the middle of the southwest turn.
DRIVERS = {2:(INNER,.12),7:(INNER,10.90),15:(INNER,13.35),
           5:(OUTER,4.82),10:(OUTER,6.87),14:(OUTER,18.13)}


def parking_place(x,y,deg):
    """Align cars on the outer street stubs with the kerb on their right."""
    if deg in (0,180):
        center = -25 if x < -12 else 1
        return center+(1.98 if deg==0 else -1.98),y
    center = -12 if y<0 else 13
    return x,center+(-1.84 if deg==-90 else 1.84)


def car_pose(number,length,t):
    lane,arrival = DRIVERS[number]
    s = lane.distance_at(t,arrival)
    (x,y),(dx,dy) = lane.path(s)
    if lane.direction>0:
        # Guide left turns by the front axle to clear the outside kerb. The
        # tight right-turn lane follows its rear axle past the inside kerb.
        a = lane.front_guided_heading(s,(.305+.286)*length)
        return (x-.286*length*cos(a),y-.286*length*sin(a)),a-pi/2
    return (x+dx*.305*length,y+dy*.305*length),atan2(-dx,dy)


def _wheel_position(center,angle,x,y):
    return (center[0]+x*cos(angle)-y*sin(angle),center[1]+x*sin(angle)+y*cos(angle))


def attach_drive(obj,wheels,number,length,road):
    times = timeline(12)
    poses = [car_pose(number,length,t) for t in times]
    animate(obj,times,translations=[(*center,road) for center,a in poses],
            rotations=[(0,0,a) for center,a in poses])
    for wheel,x,y in wheels:
        wheel.parent = obj
        wheel.location = (x,y,.316)
        positions = [_wheel_position(center,angle,x,y) for center,angle in poses]
        distance = [0.]
        for a,b in zip(positions,positions[1:]):
            distance.append(distance[-1]+dist(a,b))
        # An integral revolution count preserves the engraved hub at the seam.
        rotations = round(distance[-1]/(tau*.310))
        angles = []
        for i,((center,heading),s) in enumerate(zip(poses,distance)):
            steer = 0.
            if y>0:
                before,after = positions[(i-1)%(len(times)-1)],positions[(i+1)%(len(times)-1)]
                tangent = atan2(-(after[0]-before[0]),after[1]-before[1])
                steer = (tangent-heading+pi)%tau-pi
            angles.append((-tau*rotations*s/distance[-1],0,steer))
        animate(wheel,times,rotations=angles)


def signal_state(t,horizontal):
    p = (t+CLOCK_OFFSET)%(DURATION/2)
    if horizontal:
        return 0 if p<1.75 or p>=8.35 else (1 if p<2.42 else 2)
    return 0 if 2.73<=p<7.59 else (1 if 7.59<=p<8.01 else 2)


def signal_lights(post,number,horizontal):
    frames = {0,round(DURATION*FPS)}
    last = signal_state(0,horizontal)
    for i in range(1,round(DURATION*FPS)+1):
        current = signal_state(i/FPS,horizontal)
        if current!=last:
            frames.update((i-1,i))
            last = current
    times = [f/FPS for f in sorted(frames)]
    for j,(name,paint) in enumerate((("green","#5AD68B"),("amber","#FFCC51"),("red","#F56E55"))):
        lens = Block(f"{number:02d} • {name} traffic lens","Props/Street lighting")
        lens.beam((0,-.004,0),(0,.004,0),.084,paint,segments=12)
        obj = lens.finish()
        obj.parent = post
        z = 2.39+j*.256
        animate(obj,times,translations=[(0,-.156 if signal_state(t,horizontal)==j else -.121,z)
                                        for t in times])


BOATS = (
    (37.77,-2.0,-.023, .052,.017,.76,1.12,.24,4,.14),
    (39.33,-22.03,-.061, .077,.035,1.29,2.08,.59,5,.63),
    (42.65,-30.45,.047, .087,.037,1.55,2.80,.81,4,-.52),
    (42.74,25.43,-.045, .070,.031,1.20,2.01,.57,3,.78),
)
MOORINGS = (
    (0,(35.70,-7.2,-.12),(36.62,-5.92,-.09)),(0,(35.73,3.45,-.10),(37.27,2.17,-.08)),
    (1,(37.89,-24.94,-.12),(38.60,-23.98,-.30)),(1,(37.91,-20.05,-.12),(38.90,-20.02,-.30)),
    (2,(43.91,-32.47,-.13),(43.14,-31.81,-.41)),(3,(44.13,28.85,-.13),(43.03,27.57,-.31)),
)


def _wave(t,n,p=0.):
    return sin(tau*n*t/DURATION+p)-sin(p)


def boat_pose(index,t,water):
    x,y,a,heave,sway,pitch,roll,yaw,n,p = BOATS[index]
    pos = (x+sway*_wave(t,2,p),y+sway*.88*_wave(t,3,-p*.53),
           water+heave*(.78*_wave(t,n,p)+.22*_wave(t,n+2,-p)))
    angles = (radians(pitch)*_wave(t,n,-p*.65),radians(roll)*_wave(t,n+1,p*.43),
              a+radians(yaw)*_wave(t,2,-p))
    return pos,angles


def _turn_point(p,angles,pos):
    x,y,z = p
    a,b,c = angles
    y,z = y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)
    x,z = x*cos(b)+z*sin(b),-x*sin(b)+z*cos(b)
    return (pos[0]+x*cos(c)-y*sin(c),pos[1]+x*sin(c)+y*cos(c),pos[2]+z)


def _rope_path(anchor,end,rope_length):
    d = dist(anchor,end)
    vx,vy,vz = [(b-a)/d for a,b in zip(anchor,end)]
    down = (vx*vz,vy*vz,vz*vz-1.)
    n = sqrt(sum(k*k for k in down))
    sag = .5*sqrt(max(.0036,rope_length**2-d**2))
    mid = tuple((a+b)/2+sag*k/n for a,b,k in zip(anchor,end,down))
    return (anchor,mid,end)


def _mast_flag(parent,index,anchor,length,drop,color):
    m = Block(("Clementine" if index==0 else "Marigold")+" • mast pennant","Canal/Boats")
    ring = [(0,0),(-length,-drop*.53),(0,-drop)]
    for sign in (-1,1):
        q = [(sign*.007,y,z) for y,z in ring]
        m.face(q if sign>0 else list(reversed(q)),color)
    for i,(y,z) in enumerate(ring):
        yy,zz = ring[(i+1)%3]
        m.face([(-.007,y,z),(-.007,yy,zz),(.007,yy,zz),(.007,y,z)],color)
    obj = m.finish()
    obj.parent = parent
    obj.location = anchor
    times = timeline(8)
    animate(obj,times,rotations=[(0,0,radians(11*_wave(t,7,index*.3)+4*_wave(t,11,-index*.5)))
                                 for t in times])


def animate_flotilla(boats,water):
    times = timeline(8)
    for i,boat in enumerate(boats):
        poses = [boat_pose(i,t,water) for t in times]
        animate(boat,times,translations=[p for p,r in poses],rotations=[r for p,r in poses])
    _mast_flag(boats[0],0,(0,1.02,3.29),.72,.31,"coral")
    _mast_flag(boats[1],1,(0,5.63*.02,2.22),.57,.27,"mustard")
    for number,(boat,anchor,rest_end) in enumerate(MOORINGS,1):
        base,rest_angle = boat_pose(boat,0.,water)
        dx,dy,dz=(b-a for a,b in zip(base,rest_end))
        c,s=cos(rest_angle[2]),sin(rest_angle[2])
        fitting=(c*dx+s*dy,-s*dx+c*dy,dz)
        poses=[boat_pose(boat,t,water) for t in times]
        ends=[_turn_point(fitting,r,p) for p,r in poses]
        # A shallow hanging vee with fixed rope length between deck fittings.
        total=sqrt(max(dist(anchor,e) for e in ends)**2+.21**2)
        paths=[_rope_path(anchor,end,total) for end in ends]
        for half in range(2):
            m=Block(f"{number:02d} • breast line {'quayside' if half==0 else 'boatside'}",
                    "Canal/Pontoons and harbor fittings")
            m.cyl((0,0,.5),.029,1.,"#9B805E",segments=6)
            obj=m.finish()
            angles,scales=[],[]
            for path in paths:
                dx,dy,dz=(b-a for a,b in zip(path[half],path[half+1]))
                angles.append((0,atan2(hypot(dx,dy),dz),atan2(dy,dx)))
                scales.append((1.,1.,sqrt(dx*dx+dy*dy+dz*dz)))
            animate(obj,times,translations=[path[half] for path in paths],rotations=angles,scales=scales)
    for i,(x,y,col) in enumerate(((40.75,-11.90,"#D5A553"),(43.65,6.15,"#AC6557"),
                                  (39.12,33.05,"#4F9181"))):
        m=Block(f"{i+1:02d} • channel buoy","Canal/Pontoons and harbor fittings",(x,y,water))
        m.cyl((0,0,.13),.22,.28,col,segments=12,top_radius=.16)
        m.cyl((0,0,.37),.10,.23,"cream",segments=10,top_radius=.075)
        m.cyl((0,0,.52),.084,.10,col,segments=10,top_radius=.05)
        obj=m.finish()
        animate(obj,times,translations=[(x+.044*_wave(t,3,i*.4),y+.05*_wave(t,2,-i*.4),
                                         water+.082*_wave(t,4+i,.31*i)) for t in times],
                rotations=[(radians(4)*_wave(t,5,.26*i),radians(6)*_wave(t,4+i,-.23*i),0)
                           for t in times])


def animate_ripple(obj,center,phase,water,moored):
    times=timeline(8)
    x,y=center
    if not moored:
        animate(obj,times,translations=[(x+.105*_wave(t,2,phase),y+.25*_wave(t,3,-phase),water+.012)
                                        for t in times])
        return
    # Crests expand above the surface and contract beneath it between pulses.
    angles=[tau*5*t/DURATION+phase for t in times]
    animate(obj,times,translations=[(x,y,water-.004+.024*sin(a)) for a in angles],
            scales=[(1.-.22*cos(a),1.-.20*cos(a),1.) for a in angles])
