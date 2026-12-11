"""Removable mechanical selector, two-way escrow and collection box.

Model coordinates are in decimetres. The face of the exchangeable module
points toward -Y. All components here are stationary visual details.
"""

from math import cos, sin, hypot, pi


def build(g):
    box, rod, path = g.box, g.rod, g.path

    def plate(name, outline, y, thickness, mat, bevel=.006):
        # XZ blank for a stamped part. Keep the show side normal towards -Y.
        if sum(x * b - z * a for (x, z), (a, b) in
               zip(outline, outline[1:] + outline[:1])) < 0:
            outline = outline[::-1]
        n = len(outline)
        verts = [(x, w, z) for w in (y, y + thickness) for x, z in outline]
        faces = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
        for i in range(n):
            j = (i + 1) % n
            faces.append((i, i + n, j + n, j))
        return g.mesh(name, verts, faces, mat, bevel=bevel)

    def disc(name, x, y, z, r, depth, mat, n=28):
        return rod(name, (x, y, z), (x, y + depth, z), r, mat, n=n)

    def bolt(x, y, z, size=.031, metal='nickel'):
        disc('Punch washer', x, y - .009, z, size * 1.36, .011, 'darksteel', 20)
        g.screw('Selector fastener', (x, y - .010, z), size, metal)

    def rivet(x, y, z, size=.022, metal='brass'):
        disc('Upset rivet', x, y - .012, z, size, .014, metal, 16)

    def link(name, a, b, width, y, depth, mat):
        dx, dz = b[0] - a[0], b[1] - a[1]
        length = hypot(dx, dz)
        u, v = -.5 * width * dz / length, .5 * width * dx / length
        plate(name, [(a[0] + u, a[1] + v), (b[0] + u, b[1] + v),
                     (b[0] - u, b[1] - v), (a[0] - u, a[1] - v)],
              y, depth, mat, min(depth * .24, .007))
        for x, z in (a, b):
            disc(name + ' eye', x, y, z, width * .5, depth, mat, 24)

    def spring(name, a, b, radius, wire, turns, mat):
        x, y, z = a
        dx, dz = b[0] - x, b[2] - z
        length = hypot(dx, dz)
        trace = []
        for k in range(12 * turns + 1):
            t = k / (12 * turns)
            side = radius * sin(2 * pi * turns * t) / length
            trace.append((x + dx * t - dz * side, y - radius * cos(2 * pi * turns * t),
                          z + dz * t + dx * side))
        path(name, trace, wire, mat, n=7)

    def slide(name, route, half=.157):
        # Cross sections follow an XZ route. Front and rear depths at
        # every station let the return bend forward past the box lid.
        frames = []
        for i, (x, z, front, rear) in enumerate(route):
            p, q = route[max(i - 1, 0)], route[min(i + 1, len(route) - 1)]
            a = hypot(x - p[0], z - p[1]) or 1
            b = hypot(q[0] - x, q[1] - z) or 1
            dx = (q[0] - x) / b + (x - p[0]) / a
            dz = (q[1] - z) / b + (z - p[1]) / a
            length = hypot(dx, dz)
            frames.append((x, z, -dz/length, dx/length, front, rear))

        def fold(part, lo, hi, layer, mat):
            verts, faces = [], [(0, 1, 2, 3)]
            for x, z, ux, uz, front, rear in frames:
                a, b = {'floor': (rear - .022, rear),
                        'wall': (front, rear),
                        'hem': (front - .012, front + .009)}[layer]
                for s, y in ((lo, a), (hi, a), (hi, b), (lo, b)):
                    verts.append((x + s * ux, y, z + s * uz))
                k = len(verts) - 4
                if k:
                    for i in range(4):
                        j = (i + 1) % 4
                        faces.append((k + i - 4, k + i, k + j, k + j - 4))
            faces.append((k + 3, k + 2, k + 1, k))
            g.mesh(name + ' ' + part, verts, faces, mat, bevel=.004)

        fold('bed', -half, half, 'floor', 'darksteel')
        for s in (-1, 1):
            fold('side rail', s * (half - .010) - .010, s * (half - .010) + .010,
                 'wall', 'steel')
            fold('rolled lip', s * (half - .025) - .025, s * (half - .025) + .025,
                 'hem', 'nickel')

    # Side runners, standoff feet, and clipped-corner rear stamping.
    for x in (.151, 1.613):
        for z in (1.682, 3.03, 4.675):
            box('Chassis foot', (x, 1.316, z), (.179, .168, .19), 'darksteel', .019)
            disc('Mounting bush', x, 1.077, z, .065, .137, 'steel')
            bolt(x, 1.077, z, .039)
    plate('Selector chassis', [(.081, 1.654), (.17, 1.57), (1.582, 1.57),
          (1.69, 1.69), (1.69, 4.709), (1.584, 4.825), (.191, 4.825),
          (.081, 4.717)], 1.184, .055, 'darksteel', .015)
    for x in (.089, 1.681):
        box('Folded chassis cheek', (x, 1.034, 3.177), (.039, .36, 2.952), 'steel', .009)
        box('Rolled edge', (x, .854, 3.177), (.062, .045, 2.952), 'nickel', .012)
    for z in (1.631, 4.747):
        box('Mounting flange', (.882, 1.03, z), (1.344, .32, .047), 'steel', .009)
    for z in (2.305, 3.219, 3.87, 4.525):
        box('Rear channel support', (.88, 1.045, z), (1.555, .269, .096), 'steel', .012)

    # Upper bridge, maker's legend and spring-loaded release linkage.
    plate('Upper service bridge', [(.118, 4.239), (.23, 4.152), (1.114, 4.152),
          (1.213, 4.065), (1.56, 4.065), (1.657, 4.161), (1.657, 4.621),
          (1.553, 4.74), (.204, 4.74), (.118, 4.657)], .847, .077, 'steel', .014)
    box('Selector legend rim', (.626, .829, 4.554), (.858, .04, .232), 'brass', .016)
    box('Selector legend', (.626, .806, 4.554), (.819, .017, .192), 'ink', .008)
    g.text('Selector mark', '동전선별기', (.626, .794, 4.554), .098, 'ivory')
    for x in (.258, .994):
        rivet(x, .795, 4.554, .019, 'nickel')
    for x, z in ((.191, 4.31), (1.559, 4.61), (1.565, 4.179)):
        bolt(x, .846, z)
    for x in (1.199, 1.286, 1.373):
        box('Inspection slit', (x, .843, 4.584), (.042, .015, .143), 'darksteel', .007)
    disc('Release cross shaft', 1.092, .623, 4.273, .093, .248, 'brass')
    link('Return rocker', (.493, 4.205), (1.363, 4.361), .092, .577, .05, 'steel')
    link('Return dog', (1.363, 4.361), (1.25, 3.87), .083, .586, .058, 'brass')
    disc('Return dog pin', 1.363, .556, 4.361, .033, .093, 'darksteel')
    disc('Bronze axle collar', 1.092, .552, 4.273, .069, .04, 'brass')
    bolt(1.092, .552, 4.273, .036)
    link('Trip arm', (.493, 4.205), (.374, 3.919), .055, .603, .039, 'darksteel')
    rivet(.493, .574, 4.205, .029)
    disc('Spring perch', .273, .64, 4.351, .025, .221, 'brass')
    disc('Moving perch', .919, .60, 4.288, .025, .106, 'brass')
    spring('Reset tension spring', (.323, .658, 4.346), (.871, .658, 4.293),
           .033, .0075, 21, 'nickel')
    for x, z in ((.271, 4.351), (.869, 4.293)):
        rod('Spring hook', (x, .625, z), (x + .055, .625, z - .005), .008, 'nickel', n=8)

    # Entrance funnel with a flared lip and a recessed, open-looking slit.
    box('Throat shadow', (.835, .627, 3.89), (.143, .032, .403), 'black', .008)
    for s in (-1, 1):
        x = .835 + s * .082
        box('Slot channel', (x, .532, 3.89), (.038, .235, .416), 'steel', .009)
        box('Slot rolled edge', (x, .392, 3.89), (.067, .043, .428), 'nickel', .012)
        box('Slot end wall', (.835, .516, 3.89 + s * .209), (.208, .283, .03),
            'nickel', .009)
        box('Funnel ear', (.835 + s * .132, .629, 3.89), (.099, .058, .344), 'steel', .012)
        for z in (3.769, 4.009):
            rivet(.835 + s * .135, .6, z, .021)
    box('Feed shoe', (.835, .774, 3.897), (.249, .27, .408), 'darksteel', .03)
    box('Release yoke', (1.294, .887, 3.86), (.485, .267, .205), 'steel', .02)
    disc('Plunger gland', 1.25, .635, 3.87, .143, .251, 'darksteel')
    disc('Plunger bearing', 1.25, .545, 3.87, .105, .097, 'brass')
    disc('Push rod', 1.25, .41, 3.87, .048, .187, 'steel')
    disc('Button stop', 1.25, .374, 3.87, .089, .044, 'nickel')
    disc('Buffer pad', 1.25, .37, 3.87, .062, .008, 'rubber')
    for x in (1.114, 1.467):
        bolt(x, .75, 3.86, .023)

    # Formed gravity race and the gauge wheel over its turn.
    race = [(.835, 3.855), (.82, 3.775), (.777, 3.71), (.713, 3.664),
            (.635, 3.644), (.577, 3.644), (.487, 3.626), (.41, 3.575),
            (.359, 3.498), (.341, 3.408), (.359, 3.318), (.41, 3.241),
            (.487, 3.19), (.56, 3.167), (1.014, 3.032), (1.091, 2.996),
            (1.149, 2.941), (1.185, 2.877), (1.198, 2.802), (1.198, 2.651)]
    slide('Gauge race', [(x, z, .676, .916) for x, z in race])
    cx, cz = .403, 3.888
    disc('Gauge bearing block', cx, .742, cz, .167, .413, 'darksteel')
    disc('Gauge wheel', cx, .642, cz, .224, .12, 'brass', 56)
    disc('Recessed face', cx, .628, cz, .19, .018, 'darksteel', 48)
    disc('Gauge diaphragm', cx, .603, cz, .17, .032, 'steel', 48)
    disc('Cam boss', cx, .57, cz, .081, .045, 'brass')
    bolt(cx, .57, cz, .037)
    for i in range(8):
        angle = i * pi / 4 + .12
        dx, dz = cos(angle), sin(angle)
        disc('Wheel recess', cx + .128 * dx, .6, cz + .128 * dz, .029, .008,
             'darksteel', 16)
        if i % 2 == 0:
            rivet(cx + .128 * dx, .6, cz + .128 * dz, .015)
    link('Balance weight', (.254, 3.739), (.195, 3.406), .064, .594, .049, 'brass')
    disc('Gauge lever pin', .254, .57, 3.739, .032, .11, 'nickel')
    link('Gauge feeler', (.195, 3.406), (.44, 3.357), .046, .601, .041, 'nickel')
    disc('Gauge pivot', .195, .562, 3.406, .044, .629, 'darksteel')
    bolt(.195, .562, 3.406, .026)

    # Spring contact package above the descending run.
    plate('Switch subframe', [(.764, 3.394), (.886, 3.28), (1.387, 3.107),
          (1.536, 3.107), (1.606, 3.195), (1.606, 3.616), (.932, 3.616)],
          .818, .118, 'steel', .014)
    box('Contact stack', (1.425, .712, 3.421), (.22, .215, .304), 'brown', .018)
    for i in range(3):
        z = 3.337 + i * .083
        box('Phenolic separator', (1.426, .658, z), (.245, .171, .045), 'black', .008)
        x = .803 + i * .081
        link('Leaf spring', (x, z - .114), (1.427, z), .025, .623, .088, 'brass')
        disc('Silver contact', x + .024, .609, z - .11, .022, .075, 'nickel', 16)
        rivet(1.428, .572, z, .018)
    link('Contact whisker', (.807, 3.23), (.703, 3.102), .032, .61, .038, 'nickel')
    for x, z in ((1.552, 3.562), (1.552, 3.177), (.908, 3.532)):
        bolt(x, .818, z, .024)
    link('Gauge race stay', (.51, 3.381), (.61, 2.983), .061, .637, .034, 'steel')
    link('Gauge race stay', (.924, 3.226), (1.024, 2.87), .061, .637, .034, 'steel')
    for x, z in ((.521, 3.34), (.597, 3.03), (.933, 3.193), (1.011, 2.908)):
        rivet(x, .637, z, .019)

    # Two destinations branch under the escrow pivot. The left race
    # steps toward the viewer before crossing the collection-box seam.
    plate('Escrow stamping', [(.741, 2.309), (.961, 2.766), (1.412, 2.766),
          (1.528, 2.441), (1.528, 2.128), (.741, 2.128)], .889, .085, 'darksteel')
    slide('Collect', [(1.337, 2.223, .675, .915), (1.337, 1.825, .687, .931),
          (1.337, 1.575, .754, 1.017), (1.337, 1.429, .756, 1.02)])
    slide('Refund', [(.967, 2.247, .675, .915), (.81, 2.035, .663, .889),
          (.755, 1.938, .629, .823), (.74, 1.85, .566, .754),
          (.74, 1.665, .423, .566), (.74, 1.558, .386, .478),
          (.74, 1.443, .376, .461), (.74, 1.123, .373, .461)])
    for z, y in ((1.805, .523), (1.215, .352)):
        box('Refund retaining strap', (.74, y, z), (.332, .032, .061), 'steel', .008)
        for x in (.606, .874):
            rivet(x, y - .016, z, .014, 'nickel')
    box('Refund mouth rear', (.74, .46, 1.175), (.313, .039, .122), 'nickel', .008)
    for x in (1.135, 1.539):
        box('Collect rail mount', (x, .938, 1.767), (.091, .499, .182), 'steel', .012)
        bolt(x, .687, 1.767, .026)
    box('Collect saddle', (1.337, .675, 1.768), (.394, .03, .058), 'steel', .008)
    plate('Escrow left cheek', [(.738, 2.227), (.87, 2.499), (.993, 2.707),
          (1.056, 2.707), (1.056, 2.47), (.863, 2.187)], .663, .231, 'steel')
    plate('Escrow right cheek', [(1.335, 2.72), (1.413, 2.72), (1.514, 2.425),
          (1.514, 2.198), (1.468, 2.198), (1.468, 2.388), (1.335, 2.522)],
          .663, .231, 'steel')
    for x, z in ((.882, 2.406), (1.378, 2.591), (1.484, 2.245)):
        rivet(x, .663, z, .021, 'nickel')
    plate('Escrow divider', [(1.08, 2.146), (1.154, 2.312), (1.216, 2.148)],
          .641, .261, 'steel')
    for i, (x, z, x2, z2) in enumerate(((1.314, 2.625, 1.072, 2.568),
                                          (1.155, 2.275, 1.286, 2.52))):
        link('Escrow shutter', (x, z), (x2, z2), .048, .639, .23, 'brass')
        disc('Gate journal', x, .543, z, .077, .121, 'darksteel')
        disc('Gate thrust bearing', x, .515, z, .054, .035, 'brass')
        bolt(x, .515, z, .027)
        link('Gate crank', (x, z), (x - .084, z - .11), .049, .552, .05, 'steel')
        link('Plunger connecting link', (x - .084, z - .11),
             (.856, 2.645) if i == 0 else (.856, 2.228), .041, .506, .05, 'brass')
        rivet(x - .084, .506, z - .11, .02, 'nickel')

    # Stacked linear actuators on a common insulating base. The copper
    # traces are continuous helical windings on dark spool cores.
    box('Relay mounting bracket', (.46, 1.04, 2.436), (.688, .315, .878),
        'darksteel', .022)
    for i, z in enumerate((2.645, 2.228)):
        y = .732
        for x in (.207, .681):
            box('Solenoid yoke', (x, .843, z), (.061, .462, .349), 'steel', .014)
            for level in (-.127, .127):
                rivet(x, .612, z + level, .021, 'nickel')
        for x in (.268, .621):
            rod('Bakelite bobbin', (x - .025, y, z), (x + .025, y, z),
                .168, 'brown', n=36)
        rod('Wound core', (.28, y, z), (.605, y, z), .133, 'copper')
        spring('Enamelled winding', (.299, y, z), (.59, y, z),
               .132, .0095, 16, 'copper')
        rod('Armature', (.69, y, z), (.872, y, z), .052, 'nickel')
        spring('Armature return', (.716, y, z), (.822, y, z),
               .069, .008, 5, 'darksteel')
        disc('Plunger clevis', .856, .533, z, .042, .243, 'darksteel')
        rivet(.856, .506, z, .024, 'nickel')
        for j, color in enumerate(('red' if i == 0 else 'ochre', 'black')):
            x = .154 + .034 * j + .069 * i
            path('Coil lead', [(.287, .77, z - .083), (.257, .909, z - .14),
                 (x, .925, z - .19), (x, .851, 1.911 + i * .03),
                 (.224 + .085 * (j + i * 2), .739, 1.816)], .012, color, smooth=True)
    box('Terminal block foot', (.351, .973, 1.779), (.46, .436, .197), 'steel', .017)
    box('Ceramic terminal strip', (.351, .752, 1.779), (.427, .093, .164), 'ivory', .012)
    for i in range(4):
        x = .224 + .085 * i
        disc('Terminal ferrule', x, .67, 1.777, .031, .044, 'brass', 20)
        g.screw('Terminal stud', (x, .667, 1.777), .023, 'nickel')
        if i < 3:
            box('Insulating rib', (x + .0425, .697, 1.777), (.016, .075, .158),
                'ivory', .004)

    # A removable drawn-steel collection box on a separate tray. Build
    # the top lip around the opening so the collect track enters the lid.
    box('Safe tray', (.54, .996, .177), (2.256, .768, .054), 'darksteel', .016)
    box('Tray back flange', (.54, 1.347, .32), (2.186, .062, .312), 'steel', .014)
    for x in (-.558, 1.638):
        box('Tray guide', (x, .99, .29), (.063, .743, .21), 'steel', .013)
    box('Collection cassette', (.54, .996, .766), (2.102, .679, 1.125),
        'darksteel', .052)
    box('Box lower ferrule', (.54, .989, .266), (2.128, .71, .097), 'steel', .021)
    box('Box lid flange', (.54, .989, 1.339), (2.153, .73, .12), 'steel', .021)
    box('Lid seal', (.54, .989, 1.28), (2.136, .715, .028), 'rubber', .008)
    for left, right, front, back in ((-.532, 1.141, .627, 1.351),
                                      (1.533, 1.612, .627, 1.351),
                                      (1.141, 1.533, .627, .706),
                                      (1.141, 1.533, 1.073, 1.351)):
        box('Lid stamping', ((left + right) * .5, (front + back) * .5, 1.425),
            (right - left, back - front, .063), 'steel', .009)
    box('Collector throat', (1.337, .889, 1.403), (.391, .368, .013), 'black', .005)
    for x in (-.421, .411, 1.025, 1.532):
        bolt(x, .624, 1.343, .025)
    for z in (.407, 1.168):
        box('Pressed strengthening bead', (1.234, .655, z), (.482, .038, .054),
            'darksteel', .016)
    box('Pressed strengthening bead', (.014, .655, .407), (.856, .038, .054),
        'darksteel', .016)
    g.text('Stencilled cassette number', '82-0417', (.034, .65, 1.131), .143, 'white')

    # Folding grip, clear of the projecting return chute at the right.
    for s in (-1, 1):
        x = .034 + s * .346
        box('Handle escutcheon', (x, .635, .859), (.168, .051, .272), 'steel', .018)
        for z in (.769, .953):
            rivet(x, .609, z, .023, 'nickel')
        disc('Bail socket', x, .569, .858, .063, .06, 'brass')
        disc('Bail pivot', x, .547, .858, .034, .065, 'nickel')
        path('Folding bail', [(x, .565, .863), (x, .565, .68),
              (x - s * .008, .565, .641), (x - s * .029, .565, .615),
              (x - s * .069, .565, .602), (x - s * .149, .565, .602)],
             .027, 'nickel', n=12)
    rod('Bail sleeve', (-.198, .577, .602), (.266, .577, .602), .05, 'black')
    for i in range(9):
        x = -.169 + .051 * i
        rod('Grip rib', (x, .577, .602), (x + .011, .577, .602),
            .054, 'rubber', n=20)

    # Over-centre clasp with captive wire loop and keeper.
    box('Clasp base', (1.264, .635, .877), (.257, .065, .409), 'steel', .02)
    box('Keeper', (1.264, .608, 1.326), (.24, .089, .09), 'darksteel', .014)
    for x in (1.189, 1.339):
        rivet(x, .564, 1.329, .02, 'nickel')
        rivet(x, .602, .727, .019)
    path('Clasp loop', [(1.167, .569, .994), (1.167, .569, 1.219),
         (1.187, .569, 1.275), (1.341, .569, 1.275), (1.361, .569, 1.219),
         (1.361, .569, .994)], .018, 'brass', n=12)
    rod('Clasp pin', (1.131, .569, .994), (1.397, .569, .994), .037, 'nickel')
    plate('Draw latch', [(1.171, .999), (1.357, .999), (1.33, .842),
          (1.36, .793), (1.168, .793), (1.198, .842)], .534, .049, 'brass', .01)
    box('Latch emboss', (1.264, .533, .907), (.074, .021, .09), 'darksteel', .009)
