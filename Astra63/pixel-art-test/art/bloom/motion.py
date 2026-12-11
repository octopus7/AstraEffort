"""A one-second cyclic walk for the Bloom archer, in the 512-pixel stage."""

import math

import numpy as np


TURN = math.tau
FLOOR = 479.85
HIP = np.array([829., 353.])
KNEE = np.array([808., 600.])
ANKLE = np.array([795., 892.])
HEEL = np.array([779., 997.])
BALL = np.array([859., 1002.])
TOE = np.array([918., 999.])
NEAR = np.array([[1007, 554], [1016, 729], [1041, 877]], float)
FAR = np.array([[1215, 605], [1208, 766], [1376, 706]], float)
EMPTY_TIP = np.array([[1042., 1000.]])
GRIP = np.array([[1427., 686.]])


def vec(x,y):
    return np.array([x,y],dtype=float)


def ease(t):
    t = np.clip(t,0,1)
    return t*t*(3-2*t)


def rot(points, angle):
    x,y = np.asarray(points).T
    c,s = np.cos(angle),np.sin(angle)
    return np.stack([c*x-s*y,s*x+c*y],axis=-1)


def phase_value(table, phase):
    """Periodic, monotone cubic interpolation with horizontal extrema."""
    knots, values = np.asarray(table).T
    times = np.r_[knots[-1]-1,knots,knots[0]+1,knots[1]+1]
    vals = np.r_[values[-1],values,values[0],values[1]]
    i = np.searchsorted(times,phase%1,side='right')-1
    width = times[i+1]-times[i]
    t = (phase%1-times[i])/width
    slopes = np.diff(vals)/np.diff(times)
    def tangent(left,right):
        return 0. if left*right<=0 else 2*left*right/(left+right)
    left = tangent(slopes[i-1],slopes[i]); right = tangent(slopes[i],slopes[i+1])
    return ((1+2*t)*(1-t)**2*vals[i]+t*(1-t)**2*width*left+
            t*t*(3-2*t)*vals[i+1]+t*t*(t-1)*width*right)


# The ball travels backwards through stance, then catches up on swing.
# The two pitches describe the hindfoot and forefoot independently.
TRACK = [(0,321),(.14,293),(.29,263),(.43,235),(.55,212),(.62,205),
         (.68,212),(.755,242),(.84,282),(.93,316),(.977,324)]
HIND = [(0,-15),(.11,-1),(.22,0),(.33,4),(.435,23),(.51,43),
        (.566,50),(.625,45),(.70,26),(.78,3),(.87,-16),(.95,-19)]
FORE = [(0,-18),(.115,0),(.38,0),(.51,1),(.555,6),(.626,29),
        (.69,35),(.77,18),(.86,-6),(.94,-21)]
LIFT = [(0,0),(.557,0),(.60,4.5),(.666,23),(.742,42),(.79,39),
        (.86,25),(.92,11),(.976,2)]
LOAD = [(0,-.8),(.19,4.3),(.33,3.8),(.56,-1),(.73,-4.4),(.88,-3)]


def weight(phase):
    return phase_value(LOAD,2*phase)


def sway(phase):
    return 1.75*math.sin(2*TURN*phase-.29)


def body_layout(points):
    x,y = points.T
    scale = np.interp(y,[0,325,448,646,804,1018],[.34,.34,.306,.308,.282,.247])
    screen_y = np.interp(y,[0,235,327,448,635,738,864,1020],
                          [35,115,146.3,183.5,230.5,257.6,291.5,330.6])
    return np.column_stack([255+(x-500)*scale,screen_y])


def torso(points,phase):
    anchor = vec(255,267)
    turn = math.radians(.88)*math.sin(TURN*phase-.46)
    return rot(points-anchor,turn)+anchor+vec(sway(phase),weight(phase))


def core(points,phase):
    x,y = points.T
    stage = body_layout(points)
    result = torso(stage,phase)
    neck = body_layout(np.array([[487.,329.]]))[0]
    neck_pose = torso(neck[None,:],phase)[0]
    head = rot(stage-neck,math.radians(.27)*math.sin(TURN*phase-.62))+neck_pose
    # Long locks wave at the ends. Crown, eye, nose and ear all stay rigid.
    hair = ease((387-x)/184)*ease((628-y)/114)
    head_amount = np.maximum(1-ease((y-290)/98),hair)
    result += (head-result)*head_amount[:,None]
    hair *= ease((y-28)/173)
    theta = TURN*phase
    result[:,0] += hair*(5.7*np.sin(theta-.64)+1.5*np.cos(2*theta-.4))
    result[:,1] += hair*(7.8*np.sin(theta-.76)-1.25*np.cos(2*theta-.82))
    skirt = ease((y-655)/341)
    side = np.clip((x-492)/198,-1,1)
    result[:,0] += skirt*(3.2*np.sin(theta-.4)+.7*np.sin(2*theta-.8))
    result[:,1] += skirt*(2.1*np.sin(2*theta-.57)-2.8*side*np.cos(theta-.32))
    return result


def cape(points,phase):
    x,y = (points-vec(1225,66)).T
    shoulder = body_layout(np.array([[446.,401.]]))[0]
    stage = np.column_stack([.25*x+.013*y,.33*y-.091*x])+shoulder
    result = torso(stage,phase)
    free = ease(np.hypot(x*.94,y*.56)/510)
    a = TURN*phase-1.08
    result[:,0] += free*(5.8*math.sin(a)+1.35*np.sin(2*a-y*.003))
    result[:,1] += free*(8.25*np.sin(a-.17-y*.0007)+1.5*np.sin(2*a+.41))
    return result


def polar(points):
    return math.atan2(points[1],points[0])


def bend_chain(points,source,dest,elbow_region):
    """Continuously turn texture about the joint without pinching its width."""
    start,hinge,end = source
    d0,d1,d2 = dest
    first,second = hinge-start,end-hinge
    ref = second/np.linalg.norm(second)+first/np.linalg.norm(first)
    ref /= np.linalg.norm(ref)
    offset = points-hinge
    t = ease((offset@ref+elbow_region)/(2*elbow_region))
    a0 = polar(d1-d0)-polar(first)
    a1 = polar(d2-d1)-polar(second)
    difference = (a1-a0+math.pi)%TURN-math.pi
    scale_a = np.linalg.norm(d1-d0)/np.linalg.norm(first)
    scale_b = np.linalg.norm(d2-d1)/np.linalg.norm(second)
    return d1+rot(offset,a0+t*difference)*(scale_a+t*(scale_b-scale_a))[:,None]


def knee_for(hip,ankle):
    thigh,calf = 89.5,88.4
    axis = ankle-hip
    reach = np.linalg.norm(axis)
    along = (reach*reach+thigh*thigh-calf*calf)/(2*reach)
    leg_bend = math.sqrt(max(0,thigh*thigh-along*along))
    return hip+axis/reach*along+vec(axis[1],-axis[0])/reach*leg_bend


class Step:
    def __init__(self,phase,near,sole_contour):
        local = (phase+(0 if near else .5))%1
        self.heel_angle = math.radians(phase_value(HIND,local))
        self.toe_angle = math.radians(phase_value(FORE,local))
        self.clearance = phase_value(LIFT,local)
        self.ball_x = 256+1.11*(phase_value(TRACK,local)-256)+(1.2 if near else -1.2)
        self.ball_y = FLOOR-self.clearance-self.boot(sole_contour)[:,1].max()
        self.ankle = self.shoe_on_stage(ANKLE[None,:])[0]
        self.hip = vec(256+(1.6 if near else -1.6)+3.6*math.cos(TURN*local)+sway(phase),
                       277.7+weight(phase)+1.5*math.sin(TURN*local-.25))
        self.knee = knee_for(self.hip,self.ankle)

    def boot(self,points):
        # Source profile is already almost level. Keep both illustrated outsole
        # segments level in flat stance, then roll the vamp over the ball.
        dx,dy = (points-BALL).T
        hind = self.heel_angle-polar(BALL-HEEL)
        fore = self.toe_angle-polar(TOE-BALL)
        rise = np.maximum(0,-dy)
        hinge = ease((dx-0.14*np.minimum(rise,72)+24)/48)
        angle = hind+(fore-hind)*hinge
        compression = max(0,math.sin(self.heel_angle-self.toe_angle))*.16
        fold = compression*np.minimum(rise,84)*np.exp(-((dx-5)/39)**2)
        return rot(np.column_stack([dx,dy+fold])*.29,angle)

    def shoe_on_stage(self,points):
        return self.boot(points)+vec(self.ball_x,self.ball_y)

    def map(self,points):
        base = bend_chain(points,(HIP,KNEE,ANKLE),(self.hip,self.knee,self.ankle),37)
        x,y = points.T
        foot = ease((y-867)/65)
        # The toe box is completely in the shoe frame below the lacing.
        foot = np.maximum(foot,ease((x-827)/45)*ease((y-876)/24))
        return base+(self.shoe_on_stage(points)-base)*foot[:,None]

    def marks(self):
        heel,ball,toe = self.map(np.array([HEEL,BALL,TOE]))
        return {'hip':self.hip,'knee':self.knee,'ankle':self.ankle,
                'heel':heel,'ball':ball,'toe':toe}


class Arm:
    def __init__(self,phase,near):
        self.near = near
        self.source = NEAR if near else FAR
        q = (phase+(0 if near else .5))%1
        c,s = math.cos(TURN*q-.08),math.sin(TURN*q)
        arm_root = np.array([[431.,453.]] if near else [[559.,437.]])
        self.shoulder = core(arm_root,phase)[0]+vec(-1.9*c,-.6*s)
        if near:
            upper = -4-25*c+2*s
            lower = upper+23+6*c+3.5*math.sin(TURN*q-.58)
            upper_length,lower_length = 51.5,45.7
        else:
            upper = 2-17*c+2.3*s
            lower = 97-13*c+2*s
            upper_length,lower_length = 44.8,54.3
        def segment(length,angle):
            a = math.radians(angle)
            return vec(math.sin(a)*length,math.cos(a)*length)
        self.elbow = self.shoulder+segment(upper_length,upper)
        self.wrist = self.elbow+segment(lower_length,lower)
        self.joints = self.shoulder,self.elbow,self.wrist
        self.hand_pitch = math.radians(7.5)*math.sin(TURN*q-.91) if near else 0.

    def map(self,points):
        result = bend_chain(points,self.source,self.joints,26)
        if self.near:
            hand = ease((points[:,1]-self.source[2,1]+2)/42)
            result = self.wrist+rot(result-self.wrist,self.hand_pitch*hand)
        return result


def bow(points,phase,grip):
    angle = math.radians(13+2.8*math.cos(TURN*phase-.33))
    return grip+rot((points-vec(1463.,310.))*.334,angle)
