"""A sunlit terrace and formal garden for the two salon windows.

Metres in the common room frame. The texture functions generate paint directly in
memory. No reference pixels, external textures or scene renders are needed.
"""
import math
import random

import numpy as np

import garden_paint as paint
import mesh
from decor import box, lathe, rod, surface
from mesh import mix, unit

R = random.Random(1831)
LOAM = 'Garden | Croquet lawn'
STONE = 'Garden | Shell limestone terrace'
RAIL = 'Garden | Turned stone railing'
URN = 'Garden | Garland vases'
GROVE = 'Garden | Linden grove'
TRUNK = 'Garden | Branches'
HEDGE = 'Garden | Boxwood'
LEAF = 'Garden | Hydrangea leaves'
STEM = 'Garden | Flower stems'
BLOOM = 'Garden | French blue hydrangea'


def grounds(season):
    paint.sky(season)
    paint.paving()
    paint.lawn(season)
    paint.foliage()
    uv = np.array([[[0.,1.],[1.,1.]],[[0.,0.],[1.,0.]]])
    surface('Garden | Far wood and summer clouds',
            [[[-55.,60.,-8.8],[55.,60.,-8.8]],[[-55.,60.,38.1],[55.,60.,38.1]]],
            'ffffff',uv=uv,paint='Garden / Blue hour of morning')

    x,v = np.meshgrid(np.linspace(-4.5,4.5,5),[0.,1.])
    front = 5.4-.9*np.abs(x)+.015
    y = front*(1-v)+7.6*v
    uv = np.stack([(x+4.5)/9,(y-1.25)/6.35],axis=-1)
    surface(STONE,np.stack([x,y,x*0-.014],axis=-1),'ffffff',uv=uv,paint='Garden / Warm limestone')
    box(STONE,(0,7.58,-.069),(9,.04,.105),'d6c099')
    x,y = np.meshgrid([-14.,14.],[7.42,34.])
    uv = np.stack([(x+14)/28,(y-7.42)/(34-7.42)],axis=-1)
    surface(LOAM,np.stack([x,y,ground(y)],axis=-1),'ffffff',uv=uv,paint='Garden / Lemon grass and gravel')


def ground(y):
    return (y-7.6)*.0255-.048


def railing(near):
    # Short balustrade on the veranda. The right-hand French window leads directly
    # to the lawn; the stone gallery across it marks the far end of the garden.
    if near:
        x0,x1,y0,y1,z,top,n = (-4.4,.65,6.64,7.19,-.014,1.033,21)
        profile = [(.072,.09),(.117,.09),(.129,.072),(.145,.05),(.164,.051),
                   (.18,.037),(.212,.043),(.252,.069),(.304,.077),(.36,.071),
                   (.464,.046),(.52,.034),(.59,.033),(.646,.042),(.66,.054),
                   (.686,.055),(.698,.044),(.72,.044),(.746,.071),(.778,.077),(.802,.074)]
        stone = 'fcf3d9'
    else:
        x0,x1,y0,y1,n = (1.47,14.,28.,29.,56)
        z,top = ground(y0)-.008,.91
        profile = [(.072,.08),(.121,.074),(.155,.042),(.234,.066),(.296,.065),
                   (.415,.038),(.548,.043),(.584,.054),(.61,.047),(.654,.073),(.692,.079)]
        stone = 'f7f3d5'
    length = math.hypot(x1-x0,y1-y0)
    yaw = math.atan2(y1-y0,x1-x0)
    for l,h,w,t in [(0.,.092,.221,'dfd3b8'),(.079,.024,.236,'fef5df'),
                     (top-.237,.033,.185,'c7b89c'),(top-.214,.041,.198,'ffefd3'),
                     (top-.173,.037,.209,'d8c9b1'),(top-.136,.077,.239,stone),
                     (top-.059,.028,.257,'e4d4bb'),(top-.031,.031,.261,'fffbe6')]:
        box(RAIL,((x0+x1)/2,(y0+y1)/2,z+l+h*.5),(length,w,h),t,yaw)
    for i in range(n):
        f = (i+.5)/n
        lathe(RAIL,[x0+(x1-x0)*f,y0+(y1-y0)*f,z],profile,stone,10 if near else 6)
    for x in ([-4.34,-1.22,.6] if near else [1.63,6.43,10.74,13.85]):
        y = y0+(y1-y0)*(x-x0)/(x1-x0)
        d = .239 if near else .311
        for level,height,width,col in [(0,.12,d+.032,'fcf0d6'),(.09,top-.209,d,stone),
                                       (top-.129,.152,d+.043,'ecddc5'),
                                       (top+.023,.048,d+.057,'fffce3')]:
            box(RAIL,(x,y,z+level+height*.5),(width,width,height),col,yaw)
        if not near:
            vase((x,y,z+top+.064))


def vase(base):
    x,y,z = base
    profile = [(0,.211),(.042,.211),(.066,.165),(.084,.149),(.135,.119),(.16,.079),
               (.23,.077),(.254,.106),(.31,.139),(.35,.182),(.425,.201),(.51,.199),
               (.566,.227),(.586,.259),(.625,.254),(.647,.225)]
    lathe(URN,base,profile,'fff9d7',12)
    crown(URN,(x,y,z+.666),(.21,.21,.13),'476551','d8df87',7,4)
    for i in range(11):
        theta = 2*math.pi*i/11
        pos = (x+math.cos(theta)*.169,y+math.sin(theta)*.181,z+R.uniform(.69,.796))
        flower(pos,R.uniform(.026,.052),False)


def sphere_normals(around,rows):
    # Keep poles fractionally open so the surface tangents are well defined.
    u,v = np.meshgrid(np.linspace(0,1,around+1),np.linspace(0,1,rows+1))
    a,b = 2*math.pi*u, (v-.5)*3.132
    n = np.stack([np.cos(a)*np.cos(b),np.sin(a)*np.cos(b),np.sin(b)],axis=-1)
    return n,np.stack([u,1-v],axis=-1)


def crown(name,center,extent,shadow,light,around=9,rows=5,ragged=.11):
    n,uv = sphere_normals(around,rows)
    variation = np.array([R.uniform(-1.,1.) for i in range(n.shape[0]*n.shape[1])]).reshape(n.shape[:2])
    variation[:,-1] = variation[:,0]
    variation[0] = variation[-1] = 0.
    p = center+extent*n*(1+ragged*variation[...,None])
    sun = n @ unit(np.array([.49,-.05,.91]))
    weight = np.clip(.47+sun*.57+variation*.14,0.,1.)
    tint = mix(shadow,light,weight)
    # Light, desaturated washes allow the foreground furniture and figure to read clearly.
    surface(name,p,np.minimum(255,tint*1.196),uv=uv,paint='Garden / Leaf wash')


def flower(center,radius,large=True):
    n,uv = sphere_normals(11 if large else 7,7 if large else 4)
    d = np.array([R.uniform(-.075,.075) for i in range(n.shape[0]*n.shape[1])]).reshape(n.shape[:2])
    d[:,-1] = d[:,0]
    d[0] = d[-1] = 0.
    nscale = n*(1+d[...,None])
    p = center+radius*nscale*[1,.98,.945]
    sun = n @ unit(np.array([.53,-.14,.83]))
    weight = np.clip(.52+sun*.76+d*1.15,0.,1.)
    tint = mix('9cafd4','ffffff',weight)
    surface(BLOOM,p,tint,uv=uv,paint='Garden / Lacecap florets')


def leaf(start,direction,width,shade):
    # Each leaf folds along a central vein, with a glint on the upper half.
    direction = np.array(direction)
    lateral = unit(np.cross(direction,[.16,-1.,R.uniform(-.76,.72)]))*width
    root,tip = np.array(start),start+direction
    mid = root+direction*.49
    center = mid+np.array([.003,-width*.22,width*.26])
    p = [[root-.013*lateral,root,root+.013*lateral],[mid-lateral,center,mid+lateral],
         [tip-.01*lateral,tip,tip+.01*lateral]]
    low = mix('30543e','95ae47',shade)
    high = mix('618348','dce477',shade)
    colors = [[low,low,low],[low,high*.95,high*.82],[high,high*1.05,high*.88]]
    surface(LEAF,p,colors,twoside=True)


def shrub(center,width,height,detail):
    x,y,z = center
    crown(LEAF,(x,y,z+.385*height),(width*.83,width*.71,height*.49),'274431','9eaf49',11,6)
    for i in range(9 if detail else 5):
        a = 2*math.pi*i/(9 if detail else 5)
        q = (x+width*.57*math.cos(a),y+width*.51*math.sin(a),z+height*R.uniform(.22,.61))
        crown(LEAF,q,(width*.42,width*.38,height*.32),'284b3b','c2d361',7,4)
    for i in range(146 if detail else 36):
        a = R.uniform(-math.pi-.38,.38)
        b = R.uniform(-.21,1.44)
        k = R.uniform(.76,1)
        root = np.array([x+width*.86*math.cos(a)*math.cos(b)*k,
                         y+width*.84*math.sin(a)*math.cos(b)*k,z+height*(.35+.46*math.sin(b)*k)])
        size = R.uniform(.138,.251)
        tilt = a+R.uniform(-.91,.91)
        direction = [math.cos(tilt)*size,math.sin(tilt)*size,size*(R.uniform(-.64,.62)+.25*math.sin(b))]
        light = np.clip(.44+math.cos(a)*.17+math.sin(b)*.51+R.uniform(-.23,.18),0,1)
        leaf(root,direction,size*R.uniform(.194,.36),light)


def hydrangeas():
    # The central gap is a clear footpath, open all the way from the door.
    shrub((1.514,7.915,ground(7.915)),.728,.948,True)
    shrub((3.711,8.026,ground(8.026)),.775,.87,True)
    # The lower spray spreads along the stone edge beneath the larger bouquet.
    for i in range(49):
        z = R.uniform(.04,.57)
        x = R.uniform(1.82,2.136)
        root = np.array([x,7.481+R.uniform(-.01,.27),z])
        leaf(root,[R.uniform(.031,.169),-.141,R.uniform(-.085,.121)],
             R.uniform(.026,.063),R.uniform(.02,.51)+z*.65)
    front = [(1.865,7.842,.892,.107),(1.681,7.489,.743,.101),(2.006,7.673,.749,.104),
             (2.251,7.956,.592,.092),(1.801,7.475,.487,.105),(1.988,7.488,.519,.089),
             (1.824,7.457,.189,.078),(2.093,7.604,.284,.097),(2.239,7.731,.217,.072),
             (1.414,7.378,.618,.097),(1.261,7.442,.391,.105),(1.654,7.909,.854,.091),
             (1.339,7.967,.835,.093),(1.014,7.594,.292,.094),(1.011,7.766,.582,.088),
             (3.057,8.063,.505,.079),(3.266,8.028,.608,.095),(3.378,8.21,.776,.093),
             (3.484,7.917,.578,.096),(3.001,7.846,.435,.083),(3.197,7.493,.318,.096),
             (3.594,7.854,.339,.093),(3.82,7.698,.642,.1),(3.673,7.654,.267,.082)]
    for x,y,z,r in front:
        rootx = 1.514 if x<2.5 else 3.711
        stem = np.array([x*.74+rootx*.26,y+.087,z*.68])
        rod(STEM,stem,[x,y,z],.011,'6d853d',5,top=.006)
        for side in [-1,1]:
            leaf(stem,[side*R.uniform(.076,.154),-.085,R.uniform(-.027,.097)],R.uniform(.027,.068),
                 np.clip(.11+z*.81+R.uniform(-.26,.24),0,1))
        flower((x,y,z),r)
    for xc,yc,h in [(-3.29,9.21,1.32),(-2.5,8.91,1.46),(-1.69,9.623,1.28),(-1.04,8.92,1.39)]:
        shrub((xc,yc,ground(yc)),.697,h,False)
        for i in range(15):
            a = R.uniform(-math.pi,.19)
            b = R.uniform(-.54,1.28)
            p = (xc+.596*math.cos(a)*math.cos(b),yc+.551*math.sin(a)*math.cos(b),
                 (.392+.513*math.sin(b))*h+R.uniform(-.056,.044))
            flower(p,R.uniform(.045,.086),False)


def sprig(name,center,width,color):
    # Short marks at the boundary prevent a perfectly smooth topiary silhouette.
    ang = R.uniform(-math.pi,math.pi)
    axis = np.array([math.cos(ang),R.uniform(-.3,.3),math.sin(ang)])*width
    side = np.array([-math.sin(ang),0,math.cos(ang)])*width*.65
    p = center+np.array([[-axis,side],[-side,axis]])
    surface(name,p,color,flip=True)


def bough(center,extent,tone,name=GROVE,detail=True):
    # Large interlocking volumes carry the shadows; the scalloped outer edges
    # pick up smaller, paler strokes where light breaks through the canopy.
    low = mix('52745e','a7bb8b',tone)
    high = mix('a8bd6a','f3ec9d',tone)
    crown(name,center,extent,low,high,9,5,.17)
    for j in range(7 if detail else 4):
        a = j*2*math.pi/(7 if detail else 4)+R.uniform(-.25,.27)
        k = R.uniform(.67,.91)
        size = R.uniform(.22,.41)
        p = center+extent*np.array([math.cos(a)*k,R.uniform(-.62,-.02),math.sin(a)*k])
        light = np.clip(.38+math.sin(a)*.31+math.cos(a)*.2+R.uniform(-.17,.14),0,1)
        c1,c2 = mix(low,high,light*.58),mix(low,high,.49+light*.51)
        crown(name,p,np.array(extent)*size,c1,c2,6,3,.19)
        if detail:
            for k in range(15):
                bend = R.uniform(-math.pi,math.pi)
                offset = np.array([math.cos(bend),-.68,math.sin(bend)])
                p1 = p+size*offset*extent*R.uniform(.54,1.26)
                sprig(name,p1,R.uniform(.029,.081),mix(c1,c2,R.uniform(0,1)))


def linden(base,scale,sign,lean):
    def world(x,y,z):
        return np.array(base)+np.array([x*sign+z*lean,y,z])*scale
    branches = [
        [(.00,0,-.16,.176),(-.12,.05,1.14,.142),(.16,.02,2.03,.121),
         (.02,.014,2.72,.094),(.16,.021,3.416,.071),(.504,.08,3.82,.041),
         (.561,.034,4.59,.014)],
        [(.027,0,1.54,.086),(.78,-.097,1.93,.063),(1.052,-.124,2.24,.043),
         (1.419,-.04,2.353,.024),(1.682,.09,2.58,.011)],
        [(.78,-.097,1.93,.041),(1.327,-.21,1.954,.024),(1.629,-.279,2.157,.009)],
        [(.02,0,2.75,.087),(.468,.071,3.003,.056),(.946,.06,3.465,.04),
         (1.443,.138,3.754,.015)],
        [(.946,.06,3.465,.029),(1.014,-.032,3.951,.022),(.98,-.076,4.19,.009)],
        [(.16,.021,3.416,.042),(-.292,.105,3.98,.034),(-.27,.206,4.05,.01)],
        [(.025,.021,2.37,.07),(-.524,-.17,2.881,.045),(-.895,-.29,3.67,.011)],
        [(.026,.01,1.44,.056),(-.859,.01,1.85,.036),(-1.31,.08,2.43,.013)]]
    for branch in branches:
        for (x1,y1,z1,r1),(x2,y2,z2,r2) in zip(branch,branch[1:]):
            end = world(x2,y2,z2)
            start = world(x1,y1,z1)
            rod(TRUNK,start-(end-start)*.032,end+(end-start)*.072,r1*scale,
                mix('68795d','98a97f',z1/6),6,top=scale*r2)
            if z1>1.58 and r1>.035:
                mid = .7*start+.3*end
                tip = mid+scale*np.array([R.uniform(-.391,.471),-.131,R.uniform(.17,.494)])
                rod(TRUNK,mid,tip,r1*scale*.45,'7f906e',5,top=.009)
    limbs = [
        (-.62,.24,3.87,.799,.632,.73,.76),
        (.29,.06,4.498,.621,.686,.541,.96),
        (.806,.05,4.423,.489,.536,.312,1.),
        (.903,.01,3.796,.581,.69,.434,.679),
        (-.07,-.21,3.692,.36,.512,.301,.39),
        (1.441,.07,3.765,.402,.428,.315,.956),
        (1.18,-.15,3.541,.359,.441,.316,.523),
        (.16,.25,2.49,.92,.81,.707,.351),
        (.895,.17,2.652,.598,.605,.359,.593),
        (1.435,.021,2.573,.673,.521,.412,.768),
        (1.633,-.161,2.201,.342,.41,.238,.442),
        (-.695,.41,2.873,.67,.581,.475,.683),
        (-1.124,.23,2.217,.819,.617,.374,.74)]
    for x,y,z,w,d,h,tone in limbs:
        bough(world(x,y,z+R.uniform(-.131,.131)),np.array([w,d,h])*scale,tone)


def boxwood():
    for i in range(16):
        x = R.uniform(-12.3,12.3)
        y = R.uniform(31.,33.)
        h = R.uniform(1.56,2.27)
        crown(HEDGE,(x,y,ground(y)+h*.353),(2.,1.2,h*.54),
              '476d5a','9eb574',9,5)
    clusters = [
        (2.938,20.82,1.54,1.714,.48),(3.624,21.41,1.158,1.469,.47),
        (4.541,20.531,.67,.584,.48),(5.016,21.063,.412,.368,.51),
        (3.89,20.06,.741,.813,.71),(9.104,23.9,1.331,1.714,.744),
        (8.57,20.56,1.321,.918,.322),(7.91,20.543,.677,.664,.339),
        (-4.55,19.13,1.39,1.824,.264),(-6.313,19.12,1.344,1.121,.326),
        (-3.15,20.13,1.114,1.224,.561),(-2.15,19.77,1.11,1.411,.534)]
    for x,y,d,h,tone in clusters:
        center = np.array([x,y,ground(y)+h*.23])
        bough(center,np.array([d,d*.86,h*.79]),tone,HEDGE,False)
        if h>1.2:
            for i in range(19):
                a = R.uniform(-math.pi,math.pi)
                p = center+[d*math.cos(a)*.8,-d*.58,h*.671*math.sin(a)]
                sprig(HEDGE,p,R.uniform(.036,.098),mix('658055','dadd83',R.uniform(.14,.86)))
    for i in range(27):
        # Keep the flowers embedded in the hedge in small, loose drifts.
        p = np.array([R.uniform(3.564,4.156),R.uniform(19.367,19.571),R.uniform(1.138,1.613)])
        sprig(HEDGE,p+[.037,.037,-.029],.113,mix('789559','dae481',R.random()))
        if i%2:
            flower(p,R.uniform(.045,.065),False)
    bough(np.array([3.728,19.873,1.252]),np.array([.553,.48,.481]),.54,HEDGE,False)
    bough(np.array([7.645,20.573,.774]),np.array([.629,.618,.573]),.45,HEDGE,False)
    bough(np.array([-4.393,17.119,1.057]),np.array([.944,.736,.575]),.16,HEDGE,False)
    bough(np.array([-3.604,17.059,1.311]),np.array([.637,.717,.704]),.45,HEDGE,False)


def garden(season='Summer'):
    R.seed(1831)
    grounds(season)
    railing(True)
    railing(False)
    hydrangeas()
    linden((3.637,21.194,ground(21.194)),1,1,.006)
    linden((-5.679,22.986,ground(22.986)),1.035,-1,-.131)
    boxwood()


if __name__ == '__main__':
    garden()
    mesh.export('Garden.glb')
