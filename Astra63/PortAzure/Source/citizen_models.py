"""Little port residents. Local forward is +X, the left hand is on +Y."""

from math import cos, pi, sin
from random import Random

from studio import Mesh

PEOPLE = "Life/Residents"
CREAM, INK, SOLE = "#FFF5DF", "#232840", "#EFDFCA"
BRASS = "#FFBF41"
SKIN = ("#FABC92", "#DE9066", "#92503B", "#B9694A", "#FFD1A9", "#874D38")
HAIR = ("#4B2831", "#272033", "#7B3A2C", "#DE863D", "#281E30", "#693B32", "#EFCA71")
# Coat, trousers, scarf or bag, shoe
LOOKS = (
    ("#E44838", "#263353", "#FFF1CD", "#522946"),
    ("#005F79", "#273A60", "#FFBD43", "#F2B85B"),
    ("#F1AA22", "#24495F", "#FAF4D0", "#B7433B"),
    ("#157982", "#FFF4D7", "#FF7657", "#413449"),
    ("#FF7652", "#683C66", "#A6E3CA", "#44324A"),
    ("#F2DAA6", "#314564", "#DB3C45", "#774134"),
    ("#233B63", "#E3A361", "#FF613F", "#3D222B"),
    ("#02775D", "#322F44", "#FCD054", "#DF6941"),
    ("#C23464", "#40274B", "#FFE480", "#3D2A44"),
    ("#6597DB", "#253E60", "#F6EEE0", "#AF4B31"),
    ("#FFF2D7", "#23546E", "#F96A44", "#8E382C"),
    ("#773E87", "#2F274C", "#FFAB54", "#F4C672"),
)


def profile(m, layers, paint, n=8):
    """Stack elliptical sections (height, x radius, y radius[, x offset])."""
    rings = []
    for z, rx, ry, *cx in layers:
        rings.append([((cx[0] if cx else 0) + rx*cos(i*2*pi/n),
                       ry*sin(i*2*pi/n), z) for i in range(n)])
    bands = [paint] * (len(rings)-1) if isinstance(paint, str) else paint
    m.face(rings[0][::-1], bands[0])
    for a, b, mat in zip(rings, rings[1:], bands):
        for i in range(n):
            m.quad(a[i-1], a[i], b[i], b[i-1], mat)
    m.face(rings[-1], bands[-1])


class Wardrobe:
    """One deterministic wardrobe and a set of rigid parts for each person."""
    def __init__(self, index, label, accessory=""):
        self.prefix = f"{index:02d} {label} / "
        self.accessory = accessory
        rng = Random(index*173)
        self.coat, self.pants, self.trim, self.shoes = LOOKS[index*7 % len(LOOKS)]
        self.skin = rng.choice(SKIN)
        self.hair = rng.choice(HAIR)
        self.style = ("sailor", "duffle", "parka", "summer", "raincoat")[index % 5]
        self.cut = ("visor", "bob", "beanie", "crop", "straw", "bun", "beret", "wave")[index % 8]

    def mesh(self, name):
        return Mesh(self.prefix + name, PEOPLE)

    def jacket(self, parent):
        m = self.mesh("Jacket")
        coat, scarf = self.coat, self.trim
        profile(m, [(-.083,.108,.17),(-.04,.13,.19),(.081,.116,.168)], self.pants)
        if self.style == "sailor":
            profile(m, [(.025,.14,.185),(.11,.143,.188),(.16,.142,.19),(.22,.141,.19),
                        (.27,.14,.191),(.32,.139,.19),(.37,.133,.19),(.46,.125,.184),
                        (.518,.085,.128)], [coat,CREAM,coat,CREAM,coat,CREAM,coat,coat], 10)
        elif self.style == "summer":
            profile(m, [(-.127,.179,.25),(-.073,.174,.24),(.18,.12,.16),
                        (.388,.141,.192),(.452,.126,.18),(.514,.071,.124)],
                    [scarf,coat,coat,coat,coat], 10)
        else:
            hem = -.072 if self.style == "raincoat" else -.021
            profile(m, [(hem,.14,.201),(hem+.037,.157,.213),(.19,.143,.193),
                        (.398,.155,.203),(.46,.141,.189),(.507,.101,.14)], coat, 10)
            if self.style == "duffle":
                for height in (.14, .255, .37):
                    m.beam((.151,-.045,height),(.151,.045,height),.013,BRASS,5)
            else:
                m.beam((.148,0,hem+.043),(.151,0,.454),.009,scarf,5)
                m.ellipsoid((-.126,0,.395),(.09,.179,.139),coat,8,4)
        m.cylinder((0,0,.518),.088,.139,self.skin,8)
        if self.style in ("parka", "duffle", "sailor"):
            m.cylinder((0,0,.49),.164,.073,scarf,10,.135)
            m.beam((.118,.08,.49),(.151,.095,.308),.033,scarf,5,.041)
        if self.accessory == "pack":
            for side in (-1, 1):
                y = side*.133
                m.beam((-.194,y,.361),(.022,y,.469),.027,INK,5)
                m.beam((.022,y,.469),(.121,y,.216),.025,INK,5)
            m.ellipsoid((-.224,0,.245),(.106,.165,.192),self.trim,8,5)
            m.ellipsoid((-.297,0,.203),(.058,.141,.088),self.shoes,7,4)
            m.box((-.349,0,.214),(.022,.054,.025),BRASS)
        return m.finish(parent=parent)

    def head(self, parent):
        m = self.mesh("Face and hair")
        hair, trim, skin, cut = self.hair, self.trim, self.skin, self.cut
        # Pivot just above the collar. The profile is deliberately fuller at the cheeks.
        profile(m, [(-.002,.081,.104,.028),(.049,.169,.189,.018),
                    (.131,.216,.237,.012),(.25,.218,.236),(.36,.163,.181),
                    (.413,.084,.089)], skin, 12)
        for side in (-1, 1):
            m.ellipsoid((.211,.083*side,.173),(.017,.022,.034),INK,6,4)
            m.ellipsoid((-.008,.224*side,.153),(.043,.035,.052),skin,6,3)
        m.ellipsoid((.225,0,.126),(.027,.026,.025),skin,6,3)
        # A curved hairline dips at the temples and rolls down the back.
        cap = []
        for radius, height, dip in ((.94,.174,.127),(1,.23,.093),(.89,.326,.046),
                                    (.6,.406,.021),(.24,.444,.006)):
            ring = []
            for j in range(12):
                a = 2*pi*j/12
                ring.append((-.021+.263*radius*cos(a), .261*radius*sin(a),
                             height+dip*cos(a)+.019*sin(2*a)))
            cap.append(ring)
        for a, b in zip(cap, cap[1:]):
            for j in range(12):
                m.quad(a[j-1],a[j],b[j],b[j-1],hair)
        m.face(cap[-1],hair)
        if cut == "bob":
            m.ellipsoid((-.145,0,.153),(.183,.252,.237),hair,9,5)
            for side in (-1, 1):
                m.ellipsoid((-.049,.211*side,.181),(.133,.064,.183),hair,7,4)
        elif cut == "bun":
            m.ellipsoid((-.198,.004,.392),(.139,.139,.13),hair,8,5)
            m.cylinder((-.18,0,.358),.142,.025,trim,10)
        elif cut == "beanie":
            profile(m,[(.244,.253,.267),(.295,.271,.274),(.376,.237,.247),
                       (.455,.163,.168),(.491,.071,.073)],trim,12)
            m.cylinder((0,0,.282),.28,.069,self.coat,12)
            m.ellipsoid((-.041,0,.518),(.074,.074,.064),self.coat,7,4)
        elif cut == "straw":
            m.cylinder((0,0,.301),.356,.029,"#F7D67A",14,.349)
            profile(m,[(.311,.258,.259),(.36,.252,.248),(.459,.222,.211),
                       (.487,.189,.18)],[self.coat,"#FFDD88","#FFE398"],12)
        elif cut in ("visor","beret"):
            if cut == "visor":
                m.ellipsoid((.195,0,.304),(.182,.218,.03),self.coat,9,3)
            profile(m,[(.291,.26,.266,-.01),(.344,.281,.277,-.02),
                       (.429,.228,.235,-.04),(.481,.128,.128,-.041)],
                    self.coat if cut=="visor" else trim,12)
            m.cylinder((-.041,0,.486),.036,.024,self.shoes,7)
        elif cut == "wave":
            for j in range(3):
                m.ellipsoid((.168-.015*j,.106*(j-1),.323+.024*j),
                            (.093,.111,.081),hair,7,4)
        return m.finish((0,0,.536),parent=parent)

    def arm(self, parent, side):
        short = self.style in ("summer","sailor")
        arm = self.mesh("Sleeve")
        profile(arm,[(-.251,.068,.068),(-.056,.084,.078),(.009,.077,.073),
                     (.049,.048,.048)],self.coat,7)
        upper = arm.finish((0,side*.207,.406),parent=parent)
        fore = self.mesh("Wrist")
        profile(fore,[(-.203,.053,.053),(-.152,.063,.063),(.015,.068,.069)],
                self.skin if short else [self.trim,self.coat],7)
        fore.ellipsoid((0,0,-.222),(.066,.063,.083),self.skin,7,4)
        if side == -1:
            self.prop(fore)
        return upper,fore.finish((0,0,-.226),parent=upper)

    def prop(self, m):
        if self.accessory == "tote":
            for s in (-1,1):
                m.beam((0,0,-.225),(.091*s,-.033,-.36),.012,self.trim,5)
            m.box((0,-.043,-.467),(.27,.157,.24),self.trim)
            m.box((0,-.043,-.397),(.274,.16,.039),self.shoes)
            m.cylinder((0,-.044,-.35),.056,.081,CREAM,6)
        if self.accessory == "coffee":
            # This forearm is raised to face forwards. A takeaway cup fits in the palm.
            m.beam((-.103,-.013,-.234),(.097,-.013,-.234),.047,CREAM,8,.063)
            m.beam((-.02,-.013,-.234),(.048,-.013,-.234),.057,"#AA6037",8,.061)
            m.beam((.096,-.013,-.234),(.12,-.013,-.234),.069,INK,8)

    def leg(self, parent, side, length, ankle):
        thigh = self.mesh("Thigh")
        profile(thigh,[(-length-.032,.076,.071),(-length+.005,.087,.08),
                       (-.047,.097,.092),(.041,.089,.084)],self.pants,7)
        upper = thigh.finish((0,side*.103,0),parent=parent)
        calf = self.mesh("Calf")
        profile(calf,[(-length,.059,.06),(-length+.074,.064,.065),
                      (.002,.085,.08),(.032,.07,.068)],[CREAM,self.pants,self.pants],7)
        lower = calf.finish((0,0,-length),parent=upper)
        boot = self.mesh("Sneaker")
        profile(boot,[(-ankle,.139,.077,.046),(-ankle+.033,.145,.082,.046),
                      (-.013,.132,.078,.04),(.035,.084,.071,.007)],
                [SOLE,self.shoes,self.shoes],8)
        return upper, lower, boot.finish((0,0,-length),parent=lower)
