"""A one-second walk on a fixed ground plane, measured in native sprite pixels."""
from dataclasses import dataclass
from math import cos, hypot, pi, radians, sin, sqrt, tau


def shifted(p, x, y):
    return p[0] + x, p[1] + y


def rotate(x, y, theta):
    c, s = cos(theta), sin(theta)
    return x * c - y * s, x * s + y * c


def frame_on(p, q):
    dx, dy = q[0] - p[0], q[1] - p[1]
    length = max(.001, hypot(dx, dy))
    def at(part, width):
        return (p[0] + part * dx + width * dy / length,
                p[1] + part * dy - width * dx / length)
    return at


def knee_or_elbow(start, end, upper, lower, forward):
    dx, dy = end[0] - start[0], end[1] - start[1]
    r = max(.001, hypot(dx, dy))
    give = max(1, (r + .09) / (upper + lower))
    a, b = upper * give, lower * give
    u = (a*a - b*b + r*r) / (2*r)
    v = sqrt(max(0, a*a - u*u)) * forward
    return (start[0] + (dx*u + dy*v)/r, start[1] + (dy*u - dx*v)/r)


# Ground-path X of the ball, pitch of the heel, pitch of the toe, ground clearance.
# The rear and distal sole turn around the same ball. This holds the toe pad
# on a horizontal support while the hindfoot rises into the push.
STEPS = (
    (0,    45.0, -17, -21, 0),
    (.09,  42.4,  -4,  -7, 0),
    (.19,  39.1,   0,   0, 0),
    (.31,  35.4,   2,   0, 0),
    (.41,  32.2,  15,   0, 0),
    (.50,  29.0,  42,   0, 0),
    (.555, 27.1,  53,   4, 0),
    (.615, 26.0,  51,  29, 1.5),
    (.695, 27.8,  32,  36, 5.0),
    (.765, 32.3,  10,  22, 6.1),
    (.840, 37.8,  -5,   3, 5.1),
    (.925, 44.0, -17, -15, 2.0),
    (.975, 45.7, -20, -24, .45),
)


def step_values(phase):
    t = phase % 1
    i = max(k for k, pt in enumerate(STEPS) if t >= pt[0])
    rows = [STEPS[n % len(STEPS)] for n in (i-1, i, i+1, i+2)]
    prev, a, b, nxt = rows
    width = (b[0] - a[0]) % 1
    f = (t - a[0]) / width
    result = []
    for k in range(1,5):
        y0, y1 = a[k], b[k]
        slope = (y1 - y0) / width
        before = (y0 - prev[k]) / ((a[0] - prev[0]) % 1)
        after = (nxt[k] - y1) / ((nxt[0] - b[0]) % 1)
        def tangent(m, n):
            return 2*m*n/(m+n) if m*n > 0 else 0
        left, right = tangent(before, slope), tangent(slope, after)
        smooth = f*f*(3-2*f)
        result.append(y0 + (y1-y0)*smooth + width*f*(1-f)*((1-f)*left-f*right))
    return result


def body_y(phase):
    return .75 * sin(2*tau*phase + .22)


@dataclass(frozen=True)
class Boot:
    x: float
    y: float
    back_angle: float
    tip_angle: float
    lift: float

    def hind(self, x, y=0):
        rx, ry = rotate(x, y, self.back_angle)
        return self.x + rx, self.y + ry

    def fore(self, x, y=0):
        rx, ry = rotate(x, y, self.tip_angle)
        return self.x + rx, self.y + ry

    def outsole(self):
        return (self.hind(-5.35,.04), self.hind(-3.93,.04), self.hind(-3.46,-.63),
                self.hind(-2.45,-.66), self.hind(-1.19,-.23), self.fore(0),
                self.fore(2.05), self.fore(2.87,-.34), self.fore(3.25,-.80))

    @property
    def ankle(self):
        return self.hind(-3.5,-3.38)


def footwear(phase):
    x, heel, toe, lift = step_values(phase)
    provisional = Boot(x, 0, radians(heel), radians(toe), lift)
    bottom = max(p[1] for p in provisional.outsole())
    return Boot(x, 59 - lift - bottom, provisional.back_angle, provisional.tip_angle, lift)


@dataclass(frozen=True)
class Pose:
    hip: tuple
    knee: tuple
    boot: Boot
    shoulder: tuple
    elbow: tuple
    wrist: tuple
    phase: float


def limb_pose(cycle, near):
    phase = (cycle + (0 if near else .5)) % 1
    t = phase*tau
    shift = body_y(cycle)
    hip = (32.0 + (.47 if near else -.47) + 1.05*cos(t),
           38.65 + shift + .22*sin(t))
    shoe = footwear(phase)
    knee = knee_or_elbow(hip, shoe.ankle, 8.96, 9.4, 1)
    if near:
        sh = (30.95-.80*cos(t), 26.30+shift-.21*sin(t))
        wrist = (sh[0] - 5.12*cos(t-.09), sh[1]+8.40-.55*sin(t+.25))
        elbow = knee_or_elbow(sh,wrist,5.18,5.15,-1)
    else:
        sh = (35.35-.49*cos(t), 26.1+shift-.20*sin(t))
        wrist = (sh[0]+14.35-1.79*cos(t-.12),sh[1]+5.10+.52*sin(t+.55))
        elbow = knee_or_elbow(sh,wrist,6.87,7.90,-1)
    return Pose(hip,knee,shoe,sh,elbow,wrist,phase)
