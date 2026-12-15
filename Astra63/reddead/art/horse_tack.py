"""Hand-shaped western stock saddle. All dimensions in metres, Y up, front toward -Z."""
from math import cos, sin, pi


def build(ell, tube, loft, box):
    hide, bark, wax, oil = '#713c24', '#4c291b', '#a56a42', '#321c17'
    edge, brass, glint = '#cd995e', '#b58848', '#dfba78'
    vermilion, wool, stripe, felt = '#89332a', '#c7ae83', '#283639', '#6c3027'
    canvas, rope = '#5f6655', '#b39a73'

    # Bake oil stains and edge wear into vertex colours so every rider can share one draw.
    def weather(hex_color, contrast):
        rgb = [(int(hex_color[k:k+2],16)/255)**2.2 for k in (1,3,5)]
        def sample(p):
            x,y,z = p
            grain = .41*sin(33*x + 21*y - 14*z) + .25*cos(19*y + 81*z)
            grain += .28*cos(83*x - 9*y + 327*z) + .15*sin(520*y + 28*z)
            wear = max(0., min(1., (abs(x)-.41)*11))
            light = .83 + .24*wear + contrast*grain
            return [v*light for v in rgb]
        return sample

    hide, bark, wax, canvas = [weather(c,k) for c,k in [
        (hide,.31), (bark,.36), (wax,.23), (canvas,.25)]]
    canvas.wool=True

    def braid(pts, r, c):
        tube(pts, r, c, n=5)

    def disc(x, y, z, r=.015, c=brass):
        ell((x, y, z), (r*.41, r, r), c, n=8, rings=4)

    def ring(x, y, z, ry, rz, cord, c):
        braid([(x, y+ry*cos(i*pi/8), z+rz*sin(i*pi/8)) for i in range(17)], cord, c)

    # Saddle pad, bending over the ribs, with a piping lip around each end.
    curve = [(0, 1.599, .026), (.12, 1.581, .028), (.22, 1.544, .032),
             (.289, 1.491, .036), (.339, 1.412, .049), (.362, 1.323, .065),
             (.373, 1.210, .077), (.377, 1.157, .046)]
    bow = [(-x, y, r) for x, y, r in curve[:0:-1]] + curve
    loft([(x, y, .013, r, .468) for x, y, r in bow], felt, axis='x', n=16, power=.21)
    for z in [-.454, .48]:
        braid([(x, y, z) for x, y, r in bow], .011, wool)
    for s in [-1, 1]:
        # Hand-woven rug border in ochre, bone and charcoal.
        box((s*.368, 1.234, .01), (.036, .186, .935), vermilion)
        for y, r, c in [(1.151, .011, stripe), (1.17, .005, wool), (1.238, .006, wool),
                        (1.259, .01, stripe), (1.315, .006, edge)]:
            braid([(s*.387, y, -.452), (s*.387, y, .471)], r, c)
        for i in range(10):
            z = -.402+.0911*i
            braid([(s*.387, 1.204, z-.042), (s*.387, 1.231, z),
                   (s*.387, 1.204, z+.042), (s*.387, 1.177, z),
                   (s*.387, 1.204, z-.042)], .0058, wool if i%2 == 0 else stripe)
        # Saddle skirt and hanging fender.
        loft([(s*x,y,-.006,r,rz) for x,y,r,rz in [
            (.372,1.312,.018,.305),(.361,1.367,.021,.362),
            (.325,1.471,.034,.372),(.235,1.571,.053,.329),
            (.134,1.616,.068,.308),(.101,1.638,.037,.264)]],
            hide, axis='y', power=.35, n=12)
        braid([(s*.385,1.327,-.299),(s*.389,1.328,.279),(s*.367,1.39,.336),
               (s*.344,1.457,.341),(s*.292,1.538,.313),(s*.235,1.59,.261)],.005,wax)
        # Front cinch, ring, brass rivets and turned-back latigo.
        loft([(s*x,y,-.265,rx,.052) for x,y,rx in [
            (.063,.815,.016),(.19,.848,.014),(.297,.945,.014),(.337,1.0,.017),(.373,1.126,.028),
            (.393,1.222,.012),(.393,1.308,.011)]], bark, axis='y', power=.28, n=8)
        ring(s*.399,1.305,-.265,.042,.053,.007,brass)
        box((s*.406,1.369,-.265),(.017,.108,.058),wax)
        disc(s*.417,1.384,-.265,.009)
        loft([(s*x,y,z,r,rw) for x,y,z,r,rw in [
            (.419,1.124,-.14,.012,.034),(.42,1.185,-.146,.016,.045),
            (.415,1.212,-.151,.017,.085),(.411,1.3,-.125,.013,.094),
            (.381,1.395,-.099,.021,.076),(.322,1.524,-.079,.018,.047)]],
            hide, n=10, axis='y', power=.41)
        braid([(s*.425,1.184,-.10),(s*.424,1.225,-.076),(s*.419,1.29,-.042),
               (s*.39,1.389,-.037),(s*.333,1.506,-.04)],.004,wax)
        # Stirrups, tread and reinforcing foot strap.
        braid([(s*x,y,-.158) for x,y in [
            (.425,1.154),(.485,1.145),(.507,1.107),(.51,1.022),
            (.492,1.007),(.369,1.007),(.349,1.024),(.35,1.11),
            (.371,1.146),(.425,1.154)]],.013,'#877057')
        box((s*.429,1.007,-.158),(.155,.026,.103),bark,bevel=.006)
        box((s*.428,1.162,-.155),(.052,.049,.087),bark)
        disc(s*.455,1.163,-.155,.01)
        # Portmanteau with shaped leather lid and welt.
        loft([(s*.392,y,.323,rx,rz) for y,rx,rz in [
            (1.095,.058,.136),(1.108,.079,.173),(1.148,.091,.197),
            (1.307,.092,.203),(1.421,.077,.195),(1.458,.052,.164)]],
            bark, n=16, axis='y', power=.35)
        loft([(s*x,y,.323,rx,rz) for x,y,rx,rz in [
            (.49,1.25,.011,.117),(.489,1.272,.016,.169),(.487,1.299,.017,.192),
            (.471,1.424,.025,.201),(.438,1.461,.045,.196),(.381,1.487,.063,.183),
            (.351,1.496,.025,.177)]], hide, n=16, axis='y', power=.28)
        braid([(s*x,y,z) for x,y,z in [
            (.463,1.453,.136),(.492,1.41,.131),(.501,1.294,.145),(.504,1.268,.224),
            (.503,1.258,.323),(.504,1.268,.422),(.501,1.294,.501),(.492,1.41,.514),
            (.463,1.453,.51)]],.0045,wax)
        for z in [.212,.434]:
            loft([(s*x,y,z,.007,w) for x,y,w in [
                (.494,1.14,.008),(.496,1.157,.019),(.509,1.308,.021),(.503,1.375,.022),
                (.486,1.448,.021),(.436,1.483,.022),(.338,1.499,.024)]],
                oil,n=8,axis='y',power=.3)
            braid([(s*.516,y,z+dz) for y,dz in [(1.232,-.027),(1.19,-.027),
                (1.19,.027),(1.232,.027),(1.232,-.027)]],.0044,brass)
            disc(s*.517,1.326,z,.007,brass)
        disc(s*.504,1.356,.323,.038,bark)
        ring(s*.519,1.356,.323,.026,.026,.003,edge)
        disc(s*.52,1.356,.323,.016,brass)
        for z in [-.276,.251]:
            disc(s*.358,1.468,z,.029,brass)
            disc(s*.37,1.468,z,.016,glint)
            for k in [-1,1]:
                braid([(s*.369,1.463,z),(s*.392,1.397,z+.012*k),
                       (s*.402,1.29,z+.036*k),(s*.401,1.18,z+.048*k)],.005,oil)

    box((0,.815,-.265),(.134,.032,.102),bark)
    # Raised cantle, padded seat, fork and saddle horn.
    loft([(0,y,z,rx,ry) for y,z,rx,ry in [
        (1.652,-.288,.09,.03),(1.658,-.249,.204,.093),(1.636,-.194,.189,.075),
        (1.629,-.095,.124,.041),(1.627,.035,.176,.037),(1.638,.133,.225,.049),
        (1.676,.193,.242,.091),(1.69,.23,.223,.083),(1.68,.257,.14,.043)]],
        bark,n=16,axis='z')
    braid([(.232*sin(i*pi/16),1.65+.12*cos(i*pi/16),.212) for i in range(-8,9)],.011,wax)
    loft([(0,y,-.247,r,r*.86) for y,r in [(1.713,.055),(1.735,.032),
        (1.788,.024),(1.807,.05),(1.827,.049),(1.836,.036)]],hide,axis='y',n=12)
    # Rolled olive wool duster. Irregular radii where it is tied down.
    loft([(x,1.704-.14*x*x,.438+.08*x*x,r*.95,r) for x,r in [
        (-.417,.072),(-.409,.102),(-.384,.114),(-.307,.115),(-.256,.106),(-.233,.107),
        (-.193,.122),(-.118,.128),(.079,.127),(.199,.122),(.233,.107),(.256,.106),
        (.319,.118),(.387,.115),(.41,.106),(.417,.074)]],canvas,axis='x',n=16)
    braid([(x,1.732-.2*x*x,.566-.15*x*x) for x in [-.395,-.317,-.233,-.15,.10,.233,.317,.39]],.007,'#444c41')
    for s in [-1,1]:
        braid([(s*.417,1.68+(.015+.00165*i)*cos(i*pi/6),
                .451+(.015+.00165*i)*sin(i*pi/6)) for i in range(42)],.005,'#383e34')
        loft([(s*.244+u,1.696,.445,r*.95,r) for u,r in [
            (-.023,.114),(-.021,.12),(.021,.12),(.023,.114)]],bark,n=16,axis='x')
        for x in [.226,.262]:
            ring(s*x,1.696,.445,.115,.121,.0028,wax)
        box((s*.244,1.695,.568),(.053,.04,.009),brass,bevel=.003)
        box((s*.244,1.695,.574),(.042,.028,.006),oil,bevel=.002)
        braid([(s*.244,1.625,.53),(s*.254,1.574,.488),(s*.351,1.479,.383)],.013,bark)

    # A braided reserve line is lashed behind the off-side pocket.
    for j in range(5):
        line=[]
        for i in range(25):
            a = 2*pi*i/24
            r = .091 + j*.006 + .003*sin(a*3+j)
            line.append((.406+r*cos(a)*.86 + .023*sin(a),
                         1.261+r*sin(a)*1.25, .549+j*.005+.015*cos(a) + .003*sin(a*4+j)))
        braid(line,.0065,rope if j%2==0 else '#927553')
    for x in [.437,.451]:
        braid([(x,1.456,.487),(x,1.43,.544),(x,1.398,.586),
               (x,1.363,.586),(x,1.353,.517)],.007,oil)
    braid([(.448,1.402,.584),(.451,1.346,.583),(.478,1.252,.592),
           (.472,1.193,.594),(.446,1.161,.583),(.443,1.129,.562)],.0065,rope)

    # Paper seizure notice hangs on the port-side saddlebag with its wax seal out.
    tube([(-.395,1.434,.506),(-.371,1.393,.556),(-.39,1.328,.56)],.004,rope,'tag',n=5)
    box((-.39,1.28,.56),(.092,.124,.004),'#ddc193','tag',bevel=.001)
    for i,w in enumerate([.067,.045,.063,.055]):
        box((-.39,1.315-.012*i,.563),(w,.005 if i==0 else .0025,.002),bark,'tag',bevel=.0005)
    ell((-.401,1.247,.565),(.017,.017,.006),'#9e241a','tag',n=10,rings=4)
