"""Parametric head for Mercy Creek. All landmarks below are in millimetres."""
from math import sin, cos, pi, exp, tau


def build_face(skin, tube, egg):
    def xyz(p):
        return tuple(c * .001 for c in p)

    def bead(p, r, shade, bone='Head', n=8, levels=5):
        egg(xyz(p), xyz(r), shade, bone=bone, n=n, levels=levels)

    def line(p, r, shade, bone='Head', n=5):
        width = [w*.001 for w in r] if isinstance(r, list) else r*.001
        tube([xyz(q) for q in p], width, shade, bone=bone, n=n)

    # Horizontal sections: height, half-width, back, front. Close the jaw
    # under the chin and use a flatter curve across the maxilla than the skull.
    profile = [
        (1485,  2, 76, 80), (1487, 14, 56, 92), (1491, 23, 27, 98),
        (1496, 31,  7,100), (1504, 40, -5, 99), (1510, 46,-13, 97),
        (1515, 52,-18, 99), (1522, 59,-28,101), (1528, 62,-38,101),
        (1535, 64,-44,102), (1543, 66,-51,102), (1548, 68,-55,102),
        (1552, 69,-59,102), (1557, 70,-63,103), (1564, 72,-68,104),
        (1574, 74,-72,105), (1581, 75,-74,106), (1588, 75,-75,106),
        (1595, 75,-77,107), (1602, 75,-78,108), (1610, 75,-78,109),
        (1617, 75,-78,109), (1624, 76,-77,107), (1632, 77,-76,106),
        (1644, 78,-74,106), (1658, 78,-71,103), (1670, 76,-68,100),
        (1685, 70,-62, 95), (1698, 62,-53, 86), (1710, 51,-42, 74),
        (1720, 35,-22, 55), (1726, 18,  1, 35), (1728, .2, 17, 18)
    ]

    def section(v):
        t = min(len(profile)-1, max(0, v))
        i = min(int(t), len(profile)-2)
        return tuple(a+(b-a)*(t-i) for a,b in zip(profile[i], profile[i+1]))

    def at_height(z):
        for i in range(1, len(profile)):
            a, b = profile[i-1][0], profile[i][0]
            if z <= b:
                return section(i-1 + (z-a)/(b-a))
        return profile[-1]

    def gauss(x, z, w, h):
        return exp(-((x/w)**2 + (z/h)**2))

    def features(x, z):
        x = abs(x)
        # Nose tip, bridge and columella, eye sockets, brow ridge, cheek
        # prominence and lower cheek, fold at nostril, lips and philtrum.
        return (
            17*gauss(x,z-1558,10,9) + 13*gauss(x,z-1574,9,24)
            + 5*gauss(x,z-1551,4,6) + 7*gauss(x-11,z-1552,7,6)
            - 9*gauss(x-32,z-1596,19,10) + 3*gauss(x-29,z-1611,22,9)
            + 4.5*gauss(x-40,z-1574,18,12) - 4*gauss(x-44,z-1545,15,22)
            - 2*gauss(x-19-.35*(1548-z),z-1540,4,11)
            + 2*gauss(x-3,z-1540,2.3,7) - 2*gauss(x-23,z-1525,4,5)
            + 3*gauss(x,z-1526,17,8)
        )

    def cheek(x, row):
        z, width, back, front = row
        u = max(0, 1 - (x/width)**2)
        return (front+back)*.5 + (front-back)*.5*u**.37 + u*features(x,z)

    def face_y(x,z):
        return cheek(x, at_height(z))

    def facial_point(a, v):
        # Reserve more edge loops for the nose and nasolabial folds.
        a -= .43*sin(a)
        row = section(v*(len(profile)-1))
        z, w, b, f = row
        x = w*sin(a)
        y = cheek(x,row) if cos(a) >= 0 else (b+f + (f-b)*cos(a))*.5
        return (x, y, z)

    def skin_tone(a,v):
        x, y, z = facial_point(a,v)
        shadow = gauss(abs(x)-33, z-1596, 22, 11)
        # Keep the base tone continuous. Blood perfusion, pores and stubble
        # are evaluated per pixel on the rest surface in the character shader.
        edge = min(1,max(0,(y-24)/61))
        return ('c58b67', .858+.13*edge - .265*shadow - .115*gauss(x,z-1549,22,5) + .006*sin(7*x+13*z))

    skin(lambda a,v: xyz(facial_point(a,v)), 80, len(profile)-1, skin_tone)
    for s in (-1,1):
        # The outer helix curls around the ear, enclosing a darker concha.
        bead((s*73, 6,1570),(10,12,29),'c08162')
        bead((s*79, 8,1572),(5,9,18),'945036')
        line([(s*x,y,z) for x,y,z in [
            (77,16,1581),(80,17,1592),(83,8,1597),(84,-2,1591),
            (83,-4,1573),(81,1,1557),(77,7,1551)]],
            [1,2.6,3,3.2,2.9,2.2,1.5],'d5936a')
        line([(s*83,6,1559),(s*84,3,1570),(s*84,8,1584)],
             [1.6,2,1],'c08160')

        bead((s*10,111,1552),(6.5,4.8,4.4),'c27d5a')
        bead((s*9,114.5,1550),(3.9,1.7,1.55),'643727')
        # Shape the upper and lower lids over the brow socket.
        def eye(q, upper):
            x = s*(31+13.9*q)
            z = 1596 + 1.1*q + (1-q*q)*(4.27 if upper else -3.13)
            y = face_y(x,1596+q) + 3.4 + 2.3*(1-q*q)
            return (x,y,z)

        def sclera(a,v):
            q = sin(a)*s
            x,y,zu = eye(q,True)
            zl = eye(q,False)[2]
            return xyz((x,y+cos(a)*sin(pi*v)*2.3,(1-v)*zl+v*zu))

        skin(sclera, 16, 4, 'd6c7ae')
        ex = 31.4*s
        ey = eye(.4/13.9,True)[1]+2.2
        bead((ex,ey,1596.5),(5.83,1.35,4.7),'323323',n=14)
        bead((ex,ey+1,1596.2),(4.46,.85,3.52),'746744')
        bead((ex,ey+1.65,1596.6),(2.67,.65,2.73),'231d16')
        bead((ex+1.3,ey+2.1,1598.2),(.65,.52,.57),'fff4cb',n=5,levels=3)
        for upper in (False,True):
            points = [eye(i/4,upper) for i in range(-4,5)]
            line(points, [1,2,2.5,2.8,2.7,2.3,2,1.6,.6],
                 'b47152' if upper else 'c48566')
            if upper:
                line([(x,y+2,z-1.3) for x,y,z in points],
                     [.4,.75,1,1.05,1.15,1.3,1.5,1.3,.3],'42251f')
        line([(s*x,face_y(x,z)+1,z) for x,z in
             [(11,1610),(16,1611),(27,1613),(39,1615),(47,1614),(57,1610)]],
             [1,2.5,2.7,2.5,1.8,.42], '523027')
        for n in range(7):
            x=13+5.4*n
            z=1612+4*sin(n*.39)
            line([(s*(x+t*7),face_y(x+t*7,z)+3,z+2*sin(3*t)-2*t)
                  for t in (0,.47,1)], [.36,.59,.08], '44251a',n=3)

    def lip(q):
        return (q*23, 1525+.9*cos(pi*q)-1.1*cos(2*pi*q)+.75*q)

    seam = [lip(i/6) for i in range(-6,7)]
    for upper in (False,True):
        line([(x,face_y(x,z)+.35,z+(2.3 if upper else -2.65)*(1-(x/23)**2))
              for x,z in seam], [.2+(3.2 if upper else 3.7)*(1-(x/23)**2) for x,z in seam],
             'a55142' if upper else 'b7614f','Head' if upper else 'Jaw',n=7)
    line([(x,face_y(x,z)+2.5,z) for x,z in seam],
         [.22+.85*(1-(x/23)**2) for x,z in seam], '612f29')

    # Swept-back chestnut hair. Keep the crown inside the hat band.
    def hair_point(a,v):
        edge = 1533 + 128*max(0.,cos(a))**.54 + 37*exp(-(cos(a)/.24)**2)
        edge += 7*sin(5*a)+4*cos(9*a+.4)+2.8*sin(23*a)
        z = edge + (1728-edge)*v
        _,w,back,front = at_height(z)
        ridge = (1.8*sin(21*a+4*v)+.8*sin(43*a-5*v))
        volume = min(1, (1728-z)*.08)
        d = (7+ridge)*volume
        return ((w+d)*sin(a), (front+back)*.5+((front-back)*.5+d+4)*cos(a), z+4*v)

    skin(lambda a,v: xyz(hair_point(a,v)), 64, 13,
         lambda a,v: ('44251a', .9+.18*sin(18*a-5*v)+.16*cos(35*a+6*v)))
    for s in (-1,1):
        for j in range(10):
            a=s*(2.03+j*.094)
            x,y,z=hair_point(a,.043)
            length=16+9*sin(j*1.21)+j*.56
            line([(x,y,z),(x-3*s,y-3,z-9),(x-5*s,y-2,z-length),
                  (x-3*s,y+1,z-length-7)], [.74,1.04,.68,.07], '44251a',n=3)
        # Comb each side back into the braid. A few lifted filaments catch
        # the rim light above and behind the ears.
        for i in range(38):
            points=[]
            u=(i+.4)/38
            root=1.06+1.99*u
            for k in range(11):
                t=k/10
                a=root+(pi-.048-root)*(1-(1-t)**1.46)
                h=(.22+.61*u+.02*sin(i*3.1))*(1-t)**1.13+.09*t
                x,y,z=hair_point(s*a,h)
                lift=(1.1+.78*sin(4.3*i)+(.5 if i%7 else 3.9))*sin(t*pi)**.77
                points.append((x+s*lift*sin(a),y+lift*cos(a),z+sin(k*.86+i)))
            radius=1.19 if i%7 else .56
            line(points,[radius*factor for factor in [.2,.76,.89,1,1,1,.99,.94,.82,.66,.09]],
                ['4a291b','321d16','62321f','44251a'][i%4],n=3)
        for i in range(4):
            line([(s*(69+2*i),37,1629),(s*(75+2*i),39,1597),(s*(69+2*i),45,1566-i),
                  (s*(64+3*i),36,1554-i*3),(s*(68+3*i),32,1541-i*6)],
                 [.4,.93,.91,.58,.08], '44251a',n=3)
        line([(s*65,64,1650),(s*73,47,1625),(s*74,37,1607),(s*74,37,1585),
              (s*74,38,1578),(s*73,42,1573)],
             [6,7,6,3,1.5,.38], '452418')

    # Tapered three-strand plait, anchored at the nape. Crossings alternate
    # their depth so that each strand passes over, then under its neighbour.
    bead((0,-75,1565), (39,22,28),'472115','Braid')
    for j in range(3):
        strand, thread, thickness = [], [], []
        for k in range(53):
            t = k/52
            angle = 4.45*tau*t + j*tau/3
            base = 1-.42*t
            x = 16*base*sin(angle) + 11*sin(4.1*t)
            y = -86 - 73*(1-exp(-6*t)) + 10*base*sin(2*angle)
            z = 1566-259*t
            r = 13*base
            strand.append((x,y,z))
            thread.append((x+.28*r,y-.94*r,z))
            thickness.append(r)
        line(strand,thickness,['542917','5d301f','45251b'][j],'Braid',n=6)
        line(thread,1.25,['7b4127','84442b','6c3520'][j],'Braid',n=3)
    line([(-8,-156,1315),(-9,-157,1308),(-9,-157,1298)],
         [14,15,13],'a44a36','Braid',n=10)
    line([(-9,-157,1308),(-10,-158,1297),(-12,-162,1281),(-19,-163,1268)],
         [11,11,13,.9],'522b1d','Braid',n=9)

    # Separate whisker geometry for NPCs.
    for s in (-1,1):
        line([(s*x,face_y(x,z)+4,z) for x,z in
             [(1,1539),(6,1539),(15,1537),(24,1531),(31,1522),(34,1514)]],
             [2,6,7,7,5,.7], '452c22','Beard',n=7)
        line([(s*x,y,z) for x,y,z in [(73,35,1589),(70,36,1562),
               (64,41,1535),(52,54,1510),(33,77,1491),(15,86,1484),(0,87,1482)]],
             [4,6,8,12,16,20,21],'3d2a21','Beard',n=9)
    bead((0,91,1501),(27,13,15),'402c23','Beard')
