"""The port's street life. All motion is baked on ordinary object transforms."""

from math import acos, atan2, cos, floor, hypot, pi, sin, sqrt, tau

from mathutils import Euler, Matrix, Vector

import citizen_gulls
from citizen_models import PEOPLE, Wardrobe
from studio import Mesh, animate, empty, timeline

HALF = pi/2
LEG, ANKLE, TRACK = .355, .10, .103
SIDES = (-1, 1)


class Walk:
    """A narrow racetrack with rounded turns and a 24 second round trip."""

    def __init__(self, x, y, length, yaw=0, arch=False):
        self.x, self.y, self.length, self.yaw = x, y, length, yaw
        self.arch = arch

    def sample(self, t, offset=0):
        # Approach each bend at its tangential speed. The same travel law
        # also places individual foot contacts before or after the turn.
        radius, ramp = .184, .57
        way = floor(t / 12)
        q = t - 12*way
        if q < 11:
            end = pi*radius
            speed = (self.length-ramp*end)/(11-ramp)
            r = min(q,11-q)
            d = speed*r + (end-speed)*(min(r,ramp)-min(r,ramp)**2/(2*ramp))
            x = (d-self.length/2) * (1 if q < 5.5 else -1)
            y, turn = -radius+offset, 0
        else:
            turn = (q-11)*pi
            x = self.length/2+(radius-offset)*sin(turn)
            y = -(radius-offset)*cos(turn)
        a = self.yaw+way*pi
        return (self.x+x*cos(a)-y*sin(a), self.y+x*sin(a)+y*cos(a), a+turn)

    def deck(self, y):
        if not self.arch or abs(y+39) >= 8.2:
            return 0., 0.
        q = (y+39)*pi/16.4
        return 1.95*cos(q)**2, -1.95*pi/16.4*sin(2*q)

    def ankle(self, side, t, pivot, size):
        # Stance occupies half a stride. Hold the entire foot in world space
        # until toe-off, then advance it along its own arc to the next plant.
        q = (t - (.5 if side == -1 else 0)) % 1
        u = max(0.,min(1.,2*(q-.25)))
        step = t-q+u*u*(3-2*u)
        lift = .123*sin(pi*u)**2
        px,py,heading = self.sample(step,side*TRACK*size)
        pz, grade = self.deck(py)
        distance = ANKLE*size/hypot(grade,1)
        py -= grade*distance
        pz += distance
        x,y,z,a = pivot
        dx = ((px-x)*cos(a)+(py-y)*sin(a))/size
        dy = ((py-y)*cos(a)-(px-x)*sin(a))/size
        roll = atan2(grade*cos(heading),hypot(1,grade*sin(heading)))
        pitch = -atan2(grade*sin(heading),1) + .225*sin(2*pi*u)*sin(pi*u)
        return dx,dy,(pz-z)/size+lift, Euler((roll,pitch,heading-a)).to_matrix()


def solve_knee(ankle, side, waist):
    """Resolve two equal links in a tilted sagittal plane, foot level to deck."""
    dx, dy, dz, foot = ankle
    dy -= side*TRACK + waist[1]
    dz -= waist[2]
    roll = atan2(dy,-dz)
    bend = acos(min(1.,sqrt(dx*dx+dy*dy+dz*dz)/(2*LEG)))
    pitch = atan2(-dx,hypot(dy,dz))-bend
    thigh = Matrix.Rotation(roll,3,'X') @ Matrix.Rotation(pitch,3,'Y')
    calf = thigh @ Matrix.Rotation(2*bend,3,'Y')
    return tuple(thigh.to_euler()), (0.,2*bend,0.), tuple((calf.transposed()@foot).to_euler())


def travel(route, t, size):
    x,y,yaw = route.sample(t)
    z,_ = route.deck(y)
    ankles = {s:route.ankle(s,t,(x,y,z,yaw),size) for s in SIDES}
    sway = .024*cos(tau*t)
    height = .759+.024*cos(2*tau*t)
    for s,(dx,dy,dz,_) in ankles.items():
        reach = sqrt(max(0.,(2*LEG-.005)**2 - dx**2 - (dy-s*TRACK-sway)**2))
        height = min(height, dz+reach)
    waist = (0.,sway,height)
    return (x,y,z), (0.,0.,yaw), waist, {s:solve_knee(ankles[s],s,waist) for s in SIDES}


def relax(bench, t):
    legs = {}
    for s in SIDES:
        if bench:
            swing = .19+.126*sin(tau*t/3+s)
            legs[s] = ((0,-HALF,s*.108), (0,HALF-swing,0), (0,swing*.5,0))
        else:
            # Contrapposto with one shoe slightly in front of the other.
            hip = -.133-s*.088
            legs[s] = ((0,hip,0), (0,.266,0), (0,-hip-.266,0))
    return (0.,0.,.568 if bench else .801), legs


def upper_pose(t, walking, bench, accessory, expressive):
    stride = sin(tau*t) if walking else 0
    breath = sin(tau*t/4)
    look = sin(tau*t/8)+.28*sin(tau*t/3)
    hello = max(0.,sin(tau*t/12))**4 if expressive else 0.
    jacket = (.026*stride, (.077 if walking else .015)+.015*breath,
              -.086*stride+.049*look)
    head = (-.041*look, -.046+.077*sin(tau*t/6)-.016*stride, .246*look+.064*stride)
    arms = {}
    for s in SIDES:
        abduction = s*(.14+.021*breath)
        swing = .081-.48*stride*s
        elbow = -.201-.085*stride*s
        if bench:
            swing,elbow = -.319,-.568
        if s == -1 and accessory == "coffee":
            swing = -.116-.103*breath
            elbow = -HALF-swing
            abduction = -.154
        elif s == -1 and accessory == "tote":
            swing,elbow,abduction = .069+.114*stride,-.07,-.19
        elif s == 1 and expressive:
            swing -= .84*hello
            abduction += .56*hello
            elbow -= (1.29+.219*sin(2*tau*t))*hello
        arms[s] = ((abduction,swing,0.), (0.,elbow,0.))
    return jacket,head,arms


def resident(index, job, place, prop="", size=1., expressive=False, bench=False):
    walking = isinstance(place,Walk)
    look = Wardrobe(index,job,prop)
    if walking:
        root = empty(look.prefix+"Walk",PEOPLE)
    else:
        x,y,a = place
        root = empty(look.prefix+"Seat" if bench else look.prefix+"Stand", PEOPLE,
                     (x,y,.48+.088*size-.568*size if bench else 0.),(0,0,a))
    root.scale = (size,)*3
    waist = empty(look.prefix+"Hips",PEOPLE,parent=root)
    jacket = look.jacket(waist)
    head = look.head(jacket)
    arms = {s:look.arm(jacket,s) for s in SIDES}
    legs = {s:look.leg(waist,s,LEG,ANKLE) for s in SIDES}
    phase = (index*43%288)/12
    times = timeline(12 if walking else (8 if expressive else 4))
    poses = [upper_pose(t+phase,walking,bench,prop,expressive) for t in times]
    animate(jacket,times,rotations=[p[0] for p in poses])
    animate(head,times,rotations=[p[1] for p in poses])
    for s in SIDES:
        for k,part in enumerate(arms[s]):
            animate(part,times,rotations=[p[2][s][k] for p in poses])
    if walking:
        if place.arch:
            times = timeline(24)
        samples = [travel(place,t+phase,size) for t in times]
        animate(root,times,[p[0] for p in samples],[p[1] for p in samples])
        motions = [p[2:] for p in samples]
    else:
        motions = [relax(bench,t+phase) for t in times]
    animate(waist,times,locations=[p[0] for p in motions])
    for s in SIDES:
        for k,part in enumerate(legs[s]):
            animate(part,times,rotations=[p[1][s][k] for p in motions])
    return root


def companion(owner):
    """A seated spaniel watches passing boats beside its owner."""
    group = "Life/Residents"
    fur, white, ear, ink = "#C5692F", "#FFEFCE", "#783C2F", "#241E2C"
    yaw = -.78
    m = Mesh("Pip / Haunches and lead",group)
    m.ellipsoid((-.069,0,.227),(.193,.142,.213),fur,9,5)
    m.ellipsoid((.067,0,.304),(.132,.128,.191),white,9,5)
    for s in SIDES:
        m.ellipsoid((-.117,.105*s,.122),(.144,.076,.123),fur,7,4)
        m.beam((.136,.076*s,.044),(.092,.072*s,.279),.046,white,7,.064)
        m.ellipsoid((.162,.076*s,.042),(.079,.058,.042),white,7,4)
    m.cylinder((.061,0,.394),.137,.049,"#E53934",10)
    m.ellipsoid((.197,0,.369),(.015,.031,.036),"#FFBD3E",7,4)
    # Place the slack lead in the dog's coordinates, from owner hand to collar.
    a = Matrix.Rotation(-yaw,3,'Z') @ Vector((-.956,.115,.768))
    b = Vector((.02,-.10,.412))
    prev = a
    for j in range(1,7):
        u = j/6
        p = a.lerp(b,u) - Vector((0.,0.,.171*sin(pi*u)))
        m.beam(prev,p,.012,"#B82D33",6)
        prev = p
    dog = m.finish((.966,-.389,0),(0,0,yaw),parent=owner)
    m = Mesh("Pip / Ears and whiskers",group)
    m.ellipsoid((.003,0,.132),(.173,.182,.173),fur,10,6)
    m.ellipsoid((.125,0,.131),(.077,.061,.149),white,8,5)
    m.ellipsoid((.166,0,.073),(.104,.112,.072),white,8,4)
    m.ellipsoid((.25,0,.109),(.042,.057,.037),ink,7,4)
    m.ellipsoid((.225,0,.019),(.037,.045,.04),"#F46E71",7,4)
    for s in SIDES:
        m.ellipsoid((.146,.091*s,.161),(.029,.026,.031),ink,7,4)
        m.ellipsoid((-.024,.153*s,.082),(.101,.071,.176),ear,8,5)
    head = m.finish((.069,0,.398),parent=dog)
    m = Mesh("Pip / Tail",group)
    m.beam((0,0,0),(-.179,0,.102),.047,fur,7,.053)
    m.beam((-.179,0,.102),(-.254,0,.211),.052,white,7,.032)
    tail = m.finish((-.192,0,.157),parent=dog)
    times = timeline(12)
    animate(head,times,rotations=[(.126*sin(tau*t/4),-.127+.122*sin(tau*t/3),
                                  -.218+.41*sin(tau*t/6)) for t in times])
    animate(tail,times,rotations=[(0,.156*sin(tau*t),.561*sin(4*tau*t/3)) for t in times])


def build():
    """Independent promenades keep walkers away from the roads and street furniture."""
    index = 0

    def add(*args,**kwargs):
        nonlocal index
        index += 1
        return resident(index,*args,**kwargs)

    # Southern and eastern facades are the most visible from the southeast.
    for row,y in enumerate((-13,11,35)):
        for col,x in enumerate((-45,-15,15,45)):
            i = 4*row+col
            add("Window shopper", Walk(x,y-7.30,11.35+.45*(i%4)),
                ("tote","pack","coffee","")[i%4], (.97,1.04,.94,1.01)[i%4])
            if i not in (4,9):
                add("Neighbour",Walk(x+10.30,y,10.2+.39*(i%3),HALF),
                    ("pack","","tote")[i%3], (.94,.99,1.03)[i%3])
            if i in (0,1,2,3,7):
                a,b = x-10.30,y-3.15+.84*(i%4)
                add("Catching up",(a+.08,b-.63,1.39),"coffee",.98)
                add("Catching up",(a-.08,b+.63,-1.22),"",1.03,expressive=True)

    for x in (-30,30):
        add("Bridge crossing",Walk(x,-39,12.16,HALF,True),
            "pack" if x<0 else "tote",1.02)
    for i,(x,y) in enumerate(((-46.5,-30.2),(-4.5,-30.2),(19.1,-30.2),(46,-30.2),
                              (-48,-47.8),(-18,-47.8),(-1,-47.8),(44,-47.8))):
        add("On the quay",Walk(x,y,11.68+.41*(i%3)),("","coffee","pack","tote")[i%4])
    for x in (-40.,39.8):
        add("Waiting for the tram",(x,-27.66,HALF),"pack",.965)
    for x,y,a in ((-17,-29.08,-HALF),(7.5,-29.08,-HALF),(15,-49.1,HALF)):
        add("Waterside break",(x-.36,y+.033*sin(a),a),"coffee",.985,bench=True)
        if x != 7.5:
            add("Watching boats",(x+.413,y+.033*sin(a),a),"",.875,True,True)
    companion(add("Walking Pip",(8.1,-47.66,.18)))
    citizen_gulls.build()
