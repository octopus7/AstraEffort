"""Hand-plotted native-pixel materials for the articulated limbs and their accessories."""
from math import cos, hypot, sin, tau

from ink import Ink
from gait import frame_on, rotate


def leg(image, pose, near):
    u = frame_on(pose.hip, pose.knee)
    d = frame_on(pose.knee, pose.boot.ankle)
    p = Ink(image)
    outline = 'skin_line' if near else 'umber'
    p.plane('skin' if near else 'peach', u(0,-1.75), u(0,2.15), u(.38,2),
            u(.86,1.5), d(.03,1.45), d(.28,1.42), d(.65,1),
            d(.98,.95), d(1.03,-.85), d(.62,-1.25), d(.3,-1.3),
            d(.02,-1.23), u(.81,-1.3), u(.44,-1.82), rim=outline)
    p.line('cream' if near else 'skin', u(.15,1), u(.48,1), u(.79,.7), d(.04,.7))
    p.line('peach' if near else 'skin_line', u(.26,-1.13), u(.58,-1.1), u(.80,-.8))
    p.line('skin' if near else 'peach', d(.05,-.25), d(.21,.55), d(.4,.52))
    p.dots('cream' if near else 'skin', d(.04,.48))
    # Sculpted boot shaft gathers as the knee bends. The collar is drawn along the shin.
    shaft = Ink(image,d)
    shaft.plane('boot' if near else 'loam', (.40,-2.04),(.37,-.65),(.39,1.75),(.47,1.95),
                (.62,1.51),(.79,1.22),(.99,1.37),(1.10,1),(1.08,-1.62),
                (.84,-1.61),(.67,-1.60),(.52,-2),rim='cocoa')
    shaft.line('russet' if near else 'sienna', (.44,.72),(.60,.54),(.72,.21),(.85,.7),(.97,.74))
    shaft.line('umber', (.61,-1.15),(.70,-.6),(.82,-1.1))
    shaft.line('fawn' if near else 'copper', (.56,-.42),(.64,.65),(.72,-.50))
    shaft.dots('butter' if near else 'copper', (.59,.80),(.75,.64))
    shoe(image,pose.boot,near)
    # Fold-over rose cuff, golden seed button and two little ribbon tabs.
    phase=pose.phase*tau
    tip=.5*sin(phase-.52)
    shaft.plane('mulberry' if near else 'wine',(.46,-2.50),(.41,-2.63),(.31,-2.04),
                (.36,-.45),(.34,1.46),(.28,2.05),(.40,2.48),(.53,1.67),
                (.51,.40),(.53,-1.37),rim='wine' if near else 'cocoa')
    shaft.line('rose' if near else 'mulberry', (.35,-2),(.39,-1.45),(.40,.40),(.37,1.69))
    shaft.line('petal' if near else 'rose',(.36,-1.75),(.38,-.65))
    shaft.plane('rose' if near else 'mulberry',(.43,-1.42),(.44,-2.17),(.54,-2.65),
                (.64,-2.7+tip),(.57,-1.67))
    shaft.dots('gold' if near else 'bronze',(.47,-.95))


def shoe(image, fit, near):
    p=Ink(image)
    h,f=fit.hind,fit.fore
    fold=min(1,max(0,(fit.back_angle-fit.tip_angle)/.8))
    outline='cocoa' if near else 'heel'
    counter='boot' if near else 'loam'
    highlight='russet' if near else 'sienna'
    toepuff=-2.58+.52*fold
    p.plane(counter,h(-5.35,.04),h(-5.50,-1.7),h(-5.04,-3.23),
            h(-4.55,-3.97),h(-3.13,-4.06),h(-2.56,-3.14),h(-1.47,-2.53),
            f(-.30,toepuff+.24),f(.83,toepuff),f(1.74,toepuff-.23),
            f(2.65,toepuff+.11),f(3.4,-1.39),f(3.25,-.8),
            *reversed(fit.outsole()[:-1]),rim=outline)
    p.plane(highlight,h(-4.62,-3.13),h(-3.64,-3.16),h(-2.41,-2.38),
            h(-1.13,-1.66),f(.0,-1.14),f(-1.10,-.83),h(-2.40,-1.36),h(-4.32,-1.69))
    p.line('copper' if near else 'boot',h(-4.82,-2.86),h(-4.42,-1.67),h(-4.50,-.87))
    p.line('cocoa',h(-1.86,-2.44),f(-.27,-1.75),f(.25,-1.34))
    p.line('copper' if near else 'boot',f(.2,-1.82+.40*fold),f(1.19,toepuff+.51),
           f(2.12,toepuff+.62),f(2.65,-1.48))
    p.dots('apricot' if near else 'copper',f(1.27,toepuff+.52))
    p.line(outline,*fit.outsole())
    p.line('umber',h(-5.14,-.04),h(-4.21,-.04))
    p.line('ochre' if near else 'boot',f(.50,-.43),f(1.72,-.43))


def leaf_bow(image,grip,phase):
    angle=.23-.11*cos(phase*tau-.30)
    def bow_at(x,y):
        a,b=rotate(x,y,angle)
        return grip[0]+a,grip[1]+b
    p=Ink(image,bow_at)
    # The dark side of the gold recurves and the taut single-pixel string
    # turn around the same rigid grip with every arm pose.
    p.line('fawn',(-4.0,-14.25),(-5.6,11.4))
    shape=[(-4.0,-14.25),(-3.7,-15.10),(-2.1,-14.75),(-.1,-13.25),
           (1.52,-11.0),(2.66,-8.1),(2.48,-6.4),(1.42,-4.15),(.40,-2.19),
           (0,.30),(.58,2.65),(.73,5.02),(.11,7.12),(-1.55,9.65),
           (-3.72,11.87),(-5.36,12.59),(-6.09,12.20),(-5.60,11.40)]
    p.line('cocoa',*shape,width=2)
    p.line('gold',*shape)
    p.line('butter',(-3.7,-14.7),(-2.2,-14.47),(-.58,-13.2),(.63,-11.8))
    p.line('apricot',(2.44,-7.9),(2.17,-6.5),(1.15,-4.51))
    p.line('marigold',(.27,6.90),(-1.4,9.26),(-3.44,11.32),(-5.19,12.12))
    p.dots('butter',(-4.9,11.90),(2.41,-8.65))
    p.plane('moss',(1.70,-9.05),(2.57,-10.83),(4.60,-11.2),
            (3.86,-9.22),(2.41,-8.25),rim='ivy')
    p.dots('pistachio',(3.42,-10.3))
    p.plane('moss',(2.05,-8.05),(3.25,-8.55),(4.75,-8.06),(4.90,-7.13),(2.51,-7.13),rim='ivy')
    p.dots('pistachio',(3.41,-8.20))
    p.line('ivy',(-2.0,10.0),(-1.4,8.12),(-.83,8.03))
    p.dots('pistachio',(-1.15,8.61))
    for c,pt in [('fawn',(.61,-9.76)),('petal',(1.4,-10.16)),('daisy',(1.91,-10.08)),
                 ('porcelain',(.56,-8.96)),('gold',(1.65,-9.0)),('daisy',(2.51,-8.89)),
                 ('porcelain',(1.65,-7.76)),('rose',(.66,-7.93))]:
        p.dots(c,pt)
    p.line('wine',(-.03,-1.4),(-.56,2))
    p.dots('rose',(.15,-.35),(-.4,1.0))


def hand_frame(pose,near,cycle):
    fore=(pose.wrist[0]-pose.elbow[0],pose.wrist[1]-pose.elbow[1])
    length=max(.1,hypot(*fore))
    dx,dy=fore[0]/length,fore[1]/length
    dx,dy=rotate(dx,dy,(-.08+.23*sin(tau*cycle-.42)) if near else -.05)
    def hand(s,w):
        return pose.wrist[0]+s*dx+w*dy,pose.wrist[1]+s*dy-w*dx
    return hand


def arm(image,pose,near,cycle):
    p=Ink(image)
    u=frame_on(pose.shoulder,pose.elbow)
    d=frame_on(pose.elbow,pose.wrist)
    hand=hand_frame(pose,near,cycle)
    if not near:
        leaf_bow(image,hand(1.93,.03),cycle)
    # Pale puff gathered at the upper arm. The free arm sits over the quiver.
    p.plane('skin' if near else 'peach',u(.15,-1.15),u(.14,1.3),u(.64,1.15),
            u(.90,1.15),d(.09,1.16),d(.56,.94),d(.98,.89),d(1.0,-.77),
            d(.54,-.84),d(.12,-1.18),u(.87,-1.17),u(.50,-1.16),
            rim='skin_line' if near else 'umber')
    p.line('cream' if near else 'skin',u(.45,.61),u(.73,.58),d(.10,.56),d(.40,.50))
    p.line('peach' if near else 'skin_line',d(.23,-.65),d(.53,-.46))
    sleeve=Ink(image,u)
    sleeve.plane('fawn',(-.02,-1.30),(-.12,-.61),(-.10,.97),(.02,1.72),(.15,2.02),
                 (.39,1.71),(.55,.97),(.52,-1),(.36,-1.73),(.20,-1.95),rim='wine')
    sleeve.plane('porcelain' if near else 'fawn',(.02,-1.02),(-.02,.5),(.05,1.26),
                 (.19,1.61),(.31,1.26),(.43,.47),(.40,-.86),(.23,-1.39))
    sleeve.line('lilac',(.34,-1.27),(.40,-.8),(.43,.3),(.36,1.19))
    sleeve.dots('daisy' if near else 'porcelain',(.10,.59),(.19,.88))
    # Bronze wrist guard. A two-tone palm with a visible thumb makes the unarmed hand read.
    guard=Ink(image,d)
    guard.plane('russet' if near else 'boot',(.60,-1.18),(.59,1.08),(.73,1.22),
                (.97,1.04),(.99,-.85),(.91,-1.18),rim='umber')
    guard.line('copper' if near else 'loam',(.66,.45),(.82,.53),(.91,.42))
    guard.dots('gold' if near else 'bronze',(.64,-.38))
    if near:
        h=Ink(image,hand)
        h.plane('skin',(-.18,-.76),(-.08,.65),(.36,1.0),(.66,1.28),(.72,1.98),
                (1.25,2.08),(1.51,1.07),(2.21,1.1),(3.07,.5),(3.24,-.38),
                (2.51,-1.05),(1.62,-1.3),(.53,-1.12),rim='skin_line')
        h.line('cream',(.22,.23),(1.21,.83),(2.36,.34))
        h.dots('peach',(2.65,-.26),(.88,1.63))
    else:
        h=Ink(image,hand)
        h.plane('skin_line',(-.1,-.63),(.12,.7),(.95,1.35),(1.72,1.6),
                (2.7,1.15),(3.15,.17),(2.8,-1.12),(1.88,-1.38),
                (.9,-.96),rim='umber')
        h.line('skin',(.24,.06),(1.12,.55),(2.26,.64))
        h.dots('cream',(1.58,.77));h.dots('peach',(2.23,-.45))
