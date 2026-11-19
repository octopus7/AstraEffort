"""Articulated walking, waterfront gestures and tidal-channel gull flight."""

import math

import bpy
from mathutils import Matrix, Vector

from citykit import Block
from motion import DURATION, animate, timeline


TAU = math.tau
RESIDENTS = "Props/Residents"
GULLS = "Canal/Harbor gulls"
FERRY = "MV Clementine • two-tone passenger launch"
THIGH, SHIN, HIP_Z, ANKLE_Z = 0.42, 0.40, 0.815, 0.106

# Endpoints lie inside the paved verges, clear of street furniture. Short
# sidewalks are walked twice per loop, longer ones once. +Y is forward.
ROUTES = {
    3: ((-21.22,-26.58),(-21.22,-21.92),2),
    4: ((-2.93,-25.75),(-2.93,-16.48),1),
    5: ((4.94,-27.16),(4.94,-19.55),1),
    6: ((7.70,-15.69),(16.80,-15.69),1),
    9: ((-39.30,-8.32),(-30.00,-8.32),1),
    10: ((-21.17,-5.93),(-21.17,1.92),1),
    13: ((-2.83,-2.36),(-2.83,6.58),1),
    14: ((4.97,-6.39),(4.97,3.82),1),
    15: ((8.00,9.30),(18.08,9.30),1),
    16: ((25.99,-3.00),(25.99,7.58),1),
    17: ((-44.91,16.60),(-36.76,16.60),1),
    18: ((-28.88,21.54),(-28.88,28.89),1),
    20: ((4.98,23.48),(4.98,28.47),2),
    21: ((30.56,-35.22),(30.56,-26.56),1),
    23: ((30.43,-22.78),(30.43,-15.20),1),
    25: ((30.63,-9.55),(30.63,0.35),1),
    28: ((30.48,16.20),(30.48,24.68),1),
    29: ((30.87,25.75),(30.87,35.93),1),
    30: ((47.56,-22.40),(47.56,-12.48),1),
    32: ((47.61,-1.78),(47.61,8.22),1),
    33: ((31.35,12.18),(43.80,12.18),1),
    34: ((34.52,13.34),(47.25,13.34),1),
    36: ((34.94,-6.92),(34.94,-1.48),2),
    39: ((-38.17,-15.68),(-31.10,-15.68),1),
}

IDLES = {
    1:"lookout", 2:"ticket", 7:"wave", 8:"lookout", 11:"conversation",
    12:"conversation", 19:"ticket", 22:"lookout", 24:"lookout", 26:"ticket",
    27:"conversation", 31:"lookout", 35:"lookout", 37:"crew wave", 38:"line check",
}


def ease(x):
    x = min(1.0,max(0.0,x))
    return x*x*(3.0-2.0*x)


def distance_profile(t, duration, ramp):
    """Integrated raised-cosine velocity. Both speed and acceleration join."""
    def launch(u):
        return 0.5*(u-ramp/math.pi*math.sin(math.pi*u/ramp))
    t=min(duration,max(0,t))
    if t<ramp:
        d,v=launch(t),0.5-0.5*math.cos(math.pi*t/ramp)
    elif t>duration-ramp:
        remaining=duration-t
        d,v=duration-ramp-launch(remaining),0.5-0.5*math.cos(math.pi*remaining/ramp)
    else:
        d,v=t-ramp*0.5,1.0
    return d/(duration-ramp),v


class Sidewalk:
    def __init__(self,number,start,angle,scale):
        a,b,laps=ROUTES[number]
        self.a,self.b=a,b
        dx,dy=b[0]-a[0],b[1]-a[1]
        self.length=math.hypot(dx,dy)
        self.yaw=math.atan2(-dx,dy)
        self.period=DURATION/laps
        self.half=self.period*0.5
        self.walk=self.half-(1.60 if laps==1 else 1.15)
        self.ramp=0.50 if laps==1 else 0.34
        target_stride=scale*(1.11+0.035*(number%4))
        self.strides=max(3,round(self.length/target_stride))
        self.local_stride=self.length/(self.strides*scale)
        projected=((start[0]-a[0])*dx+(start[1]-a[1])*dy)/(self.length*self.length)
        backward=math.cos(angle-self.yaw)<0
        target=min(0.997,max(0.003,1.0-projected if backward else projected))
        lo,hi=0,self.walk
        for _ in range(20):
            mid=(lo+hi)*0.5
            progress,_=distance_profile(mid,self.walk,self.ramp)
            if progress<target:
                lo=mid
            else:
                hi=mid
        self.offset=(lo+hi)*0.5+(self.half if backward else 0)

    def at(self,t):
        absolute=t+self.offset
        loop=math.floor(absolute/self.period)
        u=absolute-loop*self.period
        backward=u>=self.half
        u-=self.half if backward else 0
        progress,activity=distance_profile(u,self.walk,self.ramp)
        turn=min(1.0,max(0.0,(u-self.walk)/(self.half-self.walk)))
        yaw=self.yaw+TAU*loop+math.pi*(int(backward)+ease(turn))
        along=1.0-progress if backward else progress
        x=self.a[0]+(self.b[0]-self.a[0])*along
        y=self.a[1]+(self.b[1]-self.a[1])*along
        # Whole stride counts keep both directional changes in the same pose.
        stride=self.strides*progress+0.25
        return x,y,yaw,stride,activity,turn


def attach(block,parent,position):
    obj=block.finish()
    obj.parent=parent
    obj.matrix_parent_inverse=Matrix.Identity(4)
    obj.location=position
    return obj


def tapered_skirt(mesh,color):
    footprint=[(-0.40,-0.50),(0.40,-0.50),(0.50,-0.36),(0.50,0.36),
               (0.40,0.50),(-0.40,0.50),(-0.50,0.36),(-0.50,-0.36)]
    bottom=[(x*0.47,y*0.32,0.72) for x,y in footprint]
    waist=[(x*0.31,y*0.23,1.02) for x,y in footprint]
    mesh.face(list(reversed(bottom)),color)
    for i in range(8):
        j=(i+1)%8
        mesh.face([bottom[i],bottom[j],waist[j],waist[i]],color)
    mesh.face(waist,color)


def resident_mesh(number,height,colors):
    coat,pants,skin,hair=colors
    title=f"{number:02d} • {'ferry crew' if number==37 else 'waterfront resident'}"
    m=Block(title,RESIDENTS)
    m.ellipsoid((0,-0.004,0.83),(0.183,0.123,0.166),pants,segments=9,rings=5)
    if number%5 in (2,3):
        tapered_skirt(m,coat)
    m.ellipsoid((0,0,1.105),(0.20,0.139,0.283),coat,segments=10,rings=6)
    m.beam((0,0,1.30),(0,0.01,1.465),0.081,skin)
    if number%4==0:
        m.box((-0.205,0.045,0.78),(0.120,0.214,0.214),"#BC9867",bevel=0.033)
        m.beam((-0.158,-0.015,1.24),(-0.205,0.045,0.86),0.020,"#A88459")
    if number%6==1:
        m.cyl((0,0,1.323),0.124,0.067,"#D9AC6A",segments=10)
        m.box((0.055,0.108,1.222),(0.073,0.044,0.172),"#D9AC6A",bevel=0.012)
    body=m.finish()
    body.scale=(height/1.69,)*3
    prefix=f"Resident {number:02d}"
    # Local head and limb meshes retain their individually editable joint origins.
    head=Block(prefix+" • head",RESIDENTS)
    head.ellipsoid((0,0.014,0.105),(0.141,0.135,0.17),skin,segments=10,rings=6)
    head.ellipsoid((0,-0.035,0.202),(0.149,0.136,0.093),hair,segments=9,rings=5)
    head.ellipsoid((0,0.132,0.108),(0.043,0.053,0.045),skin,segments=8,rings=4)
    if number%5==0 or number==37:
        cap="cream" if number==37 else "#E6D5B1"
        head.ellipsoid((0,-0.005,0.242),(0.160,0.153,0.077),cap,segments=9,rings=5)
        head.ellipsoid((0,0.11,0.215),(0.140,0.115,0.034),cap,segments=9,rings=5)
    elif number%4==1:
        head.ellipsoid((0,-0.122,0.11),(0.095,0.075,0.110),hair,segments=9,rings=5)
    parts={"head":attach(head,body,(0,0,1.410))}
    for side in (-1,1):
        name=prefix+(" • left " if side==-1 else " • right ")
        thigh=Block(name+"thigh",RESIDENTS)
        thigh.beam((0,0,0),(0,0,-THIGH),0.081,pants)
        thigh.ellipsoid((0,0,-0.015),(0.087,0.083,0.092),pants,segments=8,rings=4)
        upper=attach(thigh,body,(side*0.092,0,HIP_Z))
        shin=Block(name+"shin",RESIDENTS)
        shin.beam((0,0,0),(0,0,-SHIN),0.065,pants)
        shin.ellipsoid((0,0,0),(0.079,0.077,0.077),pants,segments=8,rings=4)
        lower=attach(shin,upper,(0,0,-THIGH))
        shoe=Block(name+"shoe",RESIDENTS)
        shoe.ellipsoid((0,0.041,-0.031),(0.082,0.145,0.068),"#544F48",segments=9,rings=5)
        foot=attach(shoe,lower,(0,0,-SHIN))
        upper_arm=Block(name+"upper arm",RESIDENTS)
        upper_arm.beam((0,0,0),(side*0.061,0,-0.229),0.072,coat)
        upper_arm.ellipsoid((0,0,0),(0.072,0.074,0.079),coat,segments=8,rings=4)
        shoulder=attach(upper_arm,body,(side*0.159,0,1.267))
        lower_arm=Block(name+"forearm",RESIDENTS)
        lower_arm.beam((0,0,0),(side*0.018,0,-0.177),0.056,coat)
        lower_arm.ellipsoid((side*0.019,0.006,-0.201),(0.061,0.061,0.071),skin,segments=8,rings=4)
        lower_arm.ellipsoid((0,0,0),(0.065,0.061,0.064),coat,segments=8,rings=4)
        elbow=attach(lower_arm,shoulder,(side*0.061,0,-0.229))
        for key,value in (("hip",upper),("knee",lower),("ankle",foot),("shoulder",shoulder),("elbow",elbow)):
            parts[(side,key)]=value
    return body,parts


def step(stride,local_stride,activity,turn,side):
    u=(stride+(0.5 if side>0 else 0))%1.0
    stance=0.57
    reach=stance*local_stride*0.5
    if u<=stance:
        y=reach-local_stride*u
        lift=0.0
        toe=-0.08*ease((u-0.46)/0.11)
    else:
        s=(u-stance)/(1.0-stance)
        # Match the backward contact speed at toe-off and at heel strike.
        y=-reach+2*reach*ease(s)-(1-stance)*local_stride*s*(1-s)*(1-2*s)
        lift=0.139*math.sin(math.pi*s)**1.55
        toe=0.13*math.sin(TAU*s-0.4)-0.028
    pivot=math.sin(math.pi*turn)**2
    tap=max(0.0,side*math.sin(TAU*turn-0.5))
    y=side*0.029*(1-activity)+activity*y+0.041*pivot*side*math.sin(TAU*turn)
    return y,lift*activity+0.041*pivot*tap,toe*activity


def two_link(y,vertical):
    d=min(THIGH+SHIN-0.0001,max(abs(THIGH-SHIN)+0.0001, math.hypot(y,vertical)))
    hip=math.atan2(y,vertical)+math.acos(max(-1,min(1,(THIGH**2+d**2-SHIN**2)/(2*THIGH*d))))
    knee=-math.acos(max(-1,min(1,(d*d-THIGH**2-SHIN**2)/(2*THIGH*SHIN))))
    return hip,knee


def idle_arms(role,side,number,a):
    pulse=(0.5+0.5*math.cos((2+number%2)*a+number*0.61))**2
    second=math.sin(5*a+number*0.4)
    acting=side==(1 if number%3 else -1)
    upper,elbow,spread,wave=0.025+0.055*second,0.16+0.045*math.sin(3*a+side),0.035,0.0
    if acting:
        if role in ("wave","crew wave"):
            upper+=1.57*pulse
            elbow+=0.61*pulse
            spread+=0.37*pulse
            wave=pulse*(0.10+0.24*math.sin((20+number%4)*a))
        elif role=="conversation":
            upper+=0.55*pulse
            elbow+=0.86*pulse
            spread+=0.12*pulse
            wave=0.12*pulse*math.sin(8*a)
        elif role in ("ticket","line check"):
            upper+=0.30+0.28*pulse
            elbow+=0.56+0.65*pulse
            spread-=0.19*pulse
        else:
            upper+=0.27*pulse
            elbow+=0.35*pulse
    return (upper,-side*spread,0),(elbow,side*wave,0)


def animate_resident(number,start,angle,height,colors,bridge_height):
    body,joints=resident_mesh(number,height,colors)
    scale=height/1.69
    rest_angle=angle
    route=Sidewalk(number,start,angle,scale) if number in ROUTES else None
    role="walking" if route else IDLES[number]
    body["Movement"]=role
    ground=(lambda x:start[2]) if number not in (33,34,35) else (lambda x:bridge_height(x)+0.006)
    parent_inverse=None
    if number==37:
        boat=bpy.data.objects[FERRY]
        scene=bpy.context.scene
        frame,subframe=scene.frame_current,scene.frame_subframe
        scene.frame_set(1)
        parent_inverse=boat.matrix_world.inverted().copy()
        angle-=boat.matrix_world.to_euler().z
        body.parent=boat
        body.matrix_parent_inverse=Matrix.Identity(4)
        scene.frame_set(frame,subframe=subframe)
    times=timeline(12 if route else 6)
    positions,orientations=[],[]
    channels={k:[] for k in joints}
    for t in times:
        a=TAU*t/DURATION
        if route:
            x,y,yaw,stride,activity,turn=route.at(t)
            bob=0.026*activity*(-math.cos(2*TAU*stride))+0.009*math.sin(math.pi*turn)**2
            side_shift=0.025*activity*math.sin(TAU*stride)+0.008*math.sin(TAU*turn)
            x+=scale*side_shift*math.cos(yaw)
            y+=scale*side_shift*math.sin(yaw)
            head=(-0.018+activity*0.026*math.sin(2*TAU*stride),0.024*activity*math.cos(TAU*stride),
                  0.092*math.sin(3*a+number)+0.15*math.sin(TAU*turn))
        else:
            phase=a*(2+number%2)+number*0.77
            x,y,yaw=start[0],start[1],angle
            side_shift=0.022*math.sin(phase)
            bob=0.010*math.cos(phase*2)
            # Ferry positions are converted into the launch's rest space below.
            world_yaw=rest_angle
            x+=scale*side_shift*math.cos(world_yaw)
            y+=scale*side_shift*math.sin(world_yaw)
            glance=0.29 if role in ("lookout","line check") else 0.17
            pitch=-0.14-0.095*math.cos(phase) if role in ("ticket","line check") else -0.035+0.063*math.sin(phase)
            head=(pitch,0.055*math.sin(phase),glance*math.sin(phase+0.4))
        z=ground(x)+bob*scale
        location=(x,y,z)
        if parent_inverse is not None:
            location=tuple(parent_inverse @ Vector(location))
        positions.append(location)
        orientations.append((0,0,yaw))
        channels["head"].append(head)
        for side in (-1,1):
            if route:
                fore,lift,toe=step(stride,route.local_stride,activity,turn,side)
                swing=-0.48*fore/max(0.20,route.local_stride*0.285)
                shoulder=(swing-0.046,-side*(0.015+0.022*activity),side*0.033*activity)
                elbow=(0.23+0.28*max(0.0,swing)+0.045*activity,0,0)
                foot_x=x+scale*(side*0.092*math.cos(yaw)-fore*math.sin(yaw))
                slope=(ground(foot_x)-ground(x))/scale
            else:
                fore=side*(0.056+0.015*math.sin(phase))
                lift=0.004*(1+side*math.cos(phase))
                toe=0.015*math.sin(phase)
                slope=0.0
                shoulder,elbow=idle_arms(role,side,number,a)
            hip,knee=two_link(fore,HIP_Z+bob-(ANKLE_Z+lift+slope))
            for key,pose in (("hip",(hip,0,0)),("knee",(knee,0,0)),("ankle",(toe-hip-knee,0,0)),
                             ("shoulder",shoulder),("elbow",elbow)):
                channels[(side,key)].append(pose)
    animate(body,times,translations=positions,rotations=orientations)
    for key,obj in joints.items():
        animate(obj,times,rotations=channels[key])
    return body


# (center, horizontal radii, flight height, direction/laps, phase, wingbeats).
# Southern circuits overlap in plan at three altitude bands. Northern birds
# circle beyond the bridge, with the water and two banks framing every turn.
FLIGHTS=(
    ((39.50,-13.7),(3.00,5.56),3.50, 2,0.66,47),
    ((42.34,-18.4),(1.72,6.55),4.64,-2,1.81,52),
    ((39.55,-25.1),(3.02,7.35),2.72, 2,2.88,44),
    ((38.63,23.55),(2.88,5.35),3.31,-2,4.50,49),
    ((41.63,24.32),(2.24,6.72),4.60, 1,5.38,53),
)


def wing_panel(mesh,polygon,upper,lower):
    area=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(polygon,polygon[1:]+polygon[:1]))
    points=polygon if area>0 else list(reversed(polygon))
    bottom=[(x,y,z-0.020) for x,y,z in points]
    mesh.face(points,upper)
    mesh.face(list(reversed(bottom)),lower)
    for i in range(len(points)):
        j=(i+1)%len(points)
        mesh.face([bottom[i],bottom[j],points[j],points[i]],lower)


def gull_mesh(number):
    m=Block(f"{number:02d} • wheeling gull",GULLS)
    m.ellipsoid((0,0,0),(0.105,0.265,0.095),"#F3ECD4",segments=8,rings=4)
    m.ellipsoid((0,0.201,0.045),(0.080,0.093,0.077),"cream",segments=8,rings=4)
    m.beam((0,0.266,0.04),(0,0.36,0.034),0.027,"#E2AE69",segments=6)
    wing_panel(m,[(-0.042,-0.11,0.005),(0.043,-0.11,0.005),(0.103,-0.285,0.026),
                  (-0.103,-0.285,0.026)],"#D4D8C8","cream")
    for side in (-1,1):
        m.ellipsoid((side*0.064,0.239,0.071),(0.014,0.017,0.013),"#48585A",segments=6,rings=4)
    body=m.finish()
    body["Movement"]="circling, flapping and gliding"
    wings={}
    for side in (-1,1):
        name=f"Gull {number:02d}"+(" • left " if side==-1 else " • right ")
        inner=Block(name+"wing",GULLS)
        wing_panel(inner,[(side*0.0,0.118,0.0),(side*0.38,0.148,0.064),
                          (side*0.458,0.035,0.072),(side*0.370,-0.068,0.065),
                          (side*0.012,-0.146,0.0)],"#D2D7CB","cream")
        shoulder=attach(inner,body,(side*0.038,0.001,0.036))
        outer=Block(name+"wingtip",GULLS)
        wing_panel(outer,[(-side*0.015,0.134,0.0),(side*0.203,0.035,0.018),
                          (side*0.309,-0.109,0.012),(side*0.164,-0.094,0.012),
                          (-side*0.018,-0.061,0.0)],"#D5D9CC","cream")
        wing_panel(outer,[(side*0.179,0.038,0.019),(side*0.403,-0.185,-0.008),
                          (side*0.271,-0.138,0.007),(side*0.136,-0.071,0.013)],
                   "#52656B","#849491")
        tip=attach(outer,shoulder,(side*0.362,0.006,0.066))
        wings[side]=(shoulder,tip)
    return body,wings


def flight_pose(number,t):
    center,radii,base,laps,phase,beats=FLIGHTS[number-1]
    omega=TAU*laps/DURATION
    a=phase+omega*t
    eps=0.08
    noise=0.50-number*0.17
    rx,ry=radii
    x=center[0]+rx*(math.cos(a)+eps*math.sin(2*a+noise))
    y=center[1]+ry*(math.sin(a)+eps*math.sin(2*a-noise))
    dx=rx*omega*(-math.sin(a)+2*eps*math.cos(2*a+noise))
    dy=ry*omega*(math.cos(a)+2*eps*math.cos(2*a-noise))
    ddx=rx*omega*omega*(-math.cos(a)-4*eps*math.sin(2*a+noise))
    ddy=ry*omega*omega*(-math.sin(a)-4*eps*math.sin(2*a-noise))
    speed=math.hypot(dx,dy)
    z=base+0.27*math.sin(a+noise)+0.13*math.cos(2*a-noise)
    dz=omega*(0.27*math.cos(a+noise)-0.26*math.sin(2*a-noise))
    heading=math.atan2(-dx,dy)
    expected=a+(math.pi if laps<0 else 0)
    heading+=TAU*round((expected-heading)/TAU)
    accel_left=(dx*ddy-dy*ddx)/speed
    bank=max(-0.54,min(0.54,-math.atan2(accel_left,9.81)))
    pitch=math.atan2(dz,speed)
    # Wide, flat wings on the long downwind glide; powered beats resume upwind.
    envelope=ease((math.sin(1.0*a+0.69*number)+0.33)/0.92)
    stroke=TAU*beats*t/DURATION+phase*1.4
    return (x,y,z),(pitch,bank,heading),envelope,stroke,a


def build_gulls():
    for number in range(1,len(FLIGHTS)+1):
        body,wings=gull_mesh(number)
        times=timeline(24)
        positions,orientations=[],[]
        wing_channels={side:([],[]) for side in (-1,1)}
        for t in times:
            pos,rotation,envelope,stroke,orbit=flight_pose(number,t)
            positions.append(pos)
            orientations.append(rotation)
            wingbeat=math.sin(stroke)+0.105*math.sin(2*stroke+0.24)
            for side in (-1,1):
                span=0.13+0.055*math.sin(orbit-0.25)+envelope*0.74*wingbeat
                span+=side*0.024*math.cos(orbit)
                wrist=0.060+envelope*(0.27*math.sin(stroke-0.65)-0.07)
                shoulder,tip=wing_channels[side]
                shoulder.append((envelope*0.065*math.cos(stroke),-side*span,0.0))
                tip.append((envelope*0.12*math.cos(stroke-0.65),-side*wrist,
                            -side*envelope*0.09*(1+math.cos(stroke))*0.5))
        animate(body,times,translations=positions,rotations=orientations)
        for side,parts in wings.items():
            for obj,angles in zip(parts,wing_channels[side]):
                animate(obj,times,rotations=angles)
