"""Interior of the green public telephone, in decimetres.

Original prop layout. A removable ringer cradle and a stand-off-mounted circuit
card share the top tray. The choke and incoming line strip fit beside the safe.
"""
from math import cos, sin, tau


FRONT = (0, -1, 0)
CARD_Y = .858


def _disc(g, name, x, y, z, r, length, material, n=24):
    """Specify a turned part by the world Y of its exposed end."""
    return g.rod(name, (x, y + length, z), (x, y, z), r, material, n=n)


def _winding(g, name, x, y, z0, z1, radius, turns):
    # One continuous layer of lacquered wire wound around a darker former.
    pitch = (z1 - z0) / turns
    g.rod(name + ' core', (x, y, z0), (x, y, z1),
          radius - pitch * .18, 'brown', n=40)
    t = [i / 32 for i in range(turns * 32 + 1)]
    points = [(x + cos(a * tau) * radius, y + sin(a * tau) * radius,
               z0 + a * pitch) for a in t]
    g.path(name + ' enamelled turns', points, pitch * .495, 'copper', n=7)


def _ringer(g):
    x0 = -.88
    g.box('Ringer mounting saddle', (x0, 1.341, 4.164),
          (1.573, .118, 1.265), 'darksteel', .04)
    for x in (-1.602, -.158):
        for z in (3.603, 4.725):
            g.screw('Saddle attachment', (x, 1.276, z), .035)
    g.box('Ringer crossbar', (x0, 1.238, 4.392),
          (1.327, .105, .166), 'steel', .024)

    # The lower lip is rolled back inside each gong. Both the outside and
    # inside of the dome are present for the oblique service-door views.
    bell = [(.045, .36), (.104, .36), (.135, .347), (.19, .32),
            (.249, .275), (.29, .221), (.314, .167), (.329, .11),
            (.334, .029), (.333, .012), (.338, .002), (.35, .00),
            (.359, .009), (.36, .028), (.355, .041), (.35, .105),
            (.338, .17), (.316, .224), (.285, .273), (.253, .308),
            (.205, .343), (.147, .371), (.121, .378), (.117, .382),
            (.111, .382), (.107, .38), (.095, .384), (.045, .384),
            (.045, .36)]
    for x, scale, suffix in ((-1.296, 1., 'low'), (-.464, .969, 'high')):
        z = 4.392
        origin = (x, 1.136, z)
        _disc(g, 'Gong pillar', x, .77, z, .058, .42, 'darksteel')
        g.lathe('Spun call bell ' + suffix, origin, FRONT,
                [(r * scale, h) for r, h in bell], 'brass', n=80)
        _disc(g, 'Fibre isolation pad', x, .739, z, .089, .017, 'brown', 40)
        _disc(g, 'Gong retaining washer', x, .717, z, .072, .024, 'nickel', 40)
        _disc(g, 'Six flat gong nut', x, .68, z, .055, .04, 'brass', 6)
        g.screw('Gong eccentric adjuster', (x, .678, z), .032, 'darksteel')

    # Polarised bell movement with opposed bobbins and a common iron bridge.
    g.box('Bell magnet heel', (x0, 1.205, 3.741),
          (.674, .184, .37), 'steel', .025)
    g.box('Bell return yoke', (x0, .987, 3.556),
          (.765, .437, .067), 'darksteel', .014)
    for dx in (-.214, .214):
        x = x0 + dx
        g.rod('Bell pole piece', (x, .958, 3.58), (x, .958, 3.967),
              .083, 'steel')
        for z in (3.611, 3.911):
            g.rod('Phenolic winding cheek', (x, .958, z - .022),
                  (x, .958, z + .022), .169, 'black')
            g.rod('Varnished insulating rim', (x, .958, z - .006),
                  (x, .958, z + .006), .171, 'brown')
        _winding(g, 'Ringer solenoid', x, .958, 3.637, 3.885, .141, 20)
        g.screw('Yoke retainer', (x, .765, 3.556), .024, 'brass')
    g.box('Armature bearing support', (x0, .948, 3.81),
          (.083, .44, .565), 'steel', .01)
    g.box('Moving armature', (x0, .925, 3.988),
          (.624, .251, .042), 'nickel', .01)
    g.rod('Striker stem', (x0, .939, 3.975), (x0 - .003, .939, 4.402),
          .015, 'brass', n=16)
    _disc(g, 'Striker bearing', x0, .714, 3.992, .061, .148, 'darksteel')
    g.screw('Armature pivot', (x0, .708, 3.992), .036, 'brass')
    _disc(g, 'Striker weight', x0 - .003, .862, 4.39, .055, .143, 'darksteel')
    _disc(g, 'Striker inset', x0 - .003, .856, 4.39, .034, .009, 'nickel')

    # Paired solder posts and the waxed paper condenser beside the magnets.
    g.box('Ringer terminal foot', (-1.481, 1.152, 3.78),
          (.241, .276, .378), 'brown', .022)
    for z, mat in ((3.692, 'ochre'), (3.868, 'red')):
        _disc(g, 'Vitreous post', -1.478, .908, z, .076, .121, 'ivory')
        _disc(g, 'Post ring terminal', -1.478, .894, z, .055, .021, 'brass')
        g.screw('Bell terminal screw', (-1.478, .893, z), .038)
        g.path('Ringer pigtail', [(-1.45, .904, z), (-1.388, .891, z),
                                 (-1.332, .91, z + .022),
                                 (-1.255, .93, z + .022),
                                 (-1.22, .934, z)], .012, mat, smooth=True)
    x = -.296
    g.box('Condenser base', (x, 1.175, 3.788),
          (.25, .235, .369), 'steel', .024)
    g.rod('Ringer condenser', (x, .968, 3.584), (x, .968, 3.975),
          .113, 'paper')
    for z in (3.579, 3.97):
        g.rod('Pitch potting', (x, .968, z - .013), (x, .968, z + .013),
              .114, 'brown')
    g.rod('Condenser mounting band', (x, .968, 3.675), (x, .968, 3.724),
          .12, 'nickel')
    g.box('Condenser flat label', (x, .861, 3.827),
          (.183, .023, .148), 'paper', .009)
    g.text('Condenser value', '0.47', (x, .847, 3.863), .034, 'ink')
    g.text('Condenser rating', '250V', (x, .847, 3.794), .028, 'ink')
    g.path('Condenser fly lead', [(x, .967, 3.575), (x, .94, 3.53),
           (-.376, .839, 3.486), (-.551, .807, 3.515),
           (-.662, .797, 3.56)], .012, 'ochre', smooth=True)
    g.path('Condenser return', [(x, .974, 3.981), (x, 1., 4.018),
           (-.188, 1.047, 4.027), (-.132, 1.07, 3.989),
           (-.132, 1.08, 3.544), (-.248, 1.088, 3.469),
           (-.683, 1.042, 3.458), (-.754, .962, 3.54)],
           .013, 'black', smooth=True)


def _solder(g, x, z):
    _disc(g, 'Tinned solder land', x, CARD_Y - .007, z, .009, .009, 'nickel', 10)


def _axial(g, x, z, body, stripes):
    # Stepped carbon-film resistors on a 6.8 mm pitch.
    for dx in (-.034, .034):
        _solder(g, x + dx, z)
    g.path('Through-hole lead', [(x - .034, .853, z), (x - .034, .833, z),
           (x - .031, .83, z), (x + .031, .83, z), (x + .034, .833, z),
           (x + .034, .853, z)], .0028, 'nickel', n=6)
    profile = [(.007, -.024), (.011, -.02), (.011, -.016), (.009, -.012),
               (.009, .012), (.011, .016), (.011, .02), (.007, .024)]
    g.lathe('Carbon film resistor', (x, .83, z), (1, 0, 0), profile, body, n=12)
    for d, mat in zip((-.016, -.006, .003, .016), stripes):
        g.rod('Resistance band', (x + d - .002, .83, z),
              (x + d + .002, .83, z), .0113 if abs(d) > .01 else .0093, mat, n=12)


def _electrolytic(g, x, z, radius, length, jacket):
    front = CARD_Y - length
    _disc(g, 'Electrolytic base', x, CARD_Y - .028, z, radius, .03, 'rubber')
    _disc(g, 'Electrolytic sleeve', x, front, z, radius, length - .023, jacket, 32)
    _disc(g, 'Electrolytic crimp', x, front - .006, z, radius * .95,
          .018, 'darksteel', 32)
    _disc(g, 'Electrolytic lid', x, front - .01, z, radius * .84, .008, 'nickel', 32)
    for sign in (-1, 1):
        a = radius * .48
        g.rod('Pressure relief crease', (x - a, front - .011, z - a * sign),
              (x + a, front - .011, z + a * sign), .0032, 'darksteel', n=6)
    g.box('Negative lead stripe', (x - radius, front + length * .48, z),
          (.004, length * .805, radius * .39), 'ivory', .001)


def _dip(g, x, z, pairs, mark):
    pitch = .03145
    width = pairs * pitch
    g.box('IC standoff', (x, .844, z), (width, .032, .082), 'brown', .004)
    g.box('Dual inline package', (x, .798, z), (width, .074, .082), 'black', .008)
    _disc(g, 'Pin one index', x - width / 2 + .02, .759, z - .018,
          .008, .005, 'darksteel', 12)
    g.text('Device marking', mark, (x + .006, .759, z + .013), .022, 'ivory')
    g.text('Device lot', 'K  8346', (x + .006, .759, z - .017), .014, 'sage')
    for i in range(pairs):
        px = x + (i - (pairs - 1) / 2) * pitch
        for s in (-1, 1):
            pz = z + s * .055
            _solder(g, px, pz)
            g.path('IC formed lead', [(px, .796, z + s * .036),
                   (px, .796, z + s * .051), (px, .802, pz), (px, .854, pz)],
                   .0055, 'nickel', n=6)


def _card(px, py):
    # Positions digitised on the original 1216 x 1293 printed circuit artwork.
    return -1.606 + 1.493 * px / 1216, 3.40 - 1.745 * py / 1293


def _door_header(g):
    x = -1.511
    g.box('Door socket skirt', (x, .804, 2.052), (.124, .111, .382), 'brown', .01)
    g.box('Door plug', (x, .691, 2.052), (.104, .142, .365), 'ivory', .008)
    for i in range(6):
        _disc(g, 'Door crimp', x, .595, 2.202 - .06*i, .02, .032, 'brass', 12)


def _header(g, z, count):
    first = -1.386
    pitch = .077
    x = first + pitch * (count - 1) * .5
    g.box('Wiring socket skirt', (x, .804, z),
          (count * pitch + .058, .111, .152), 'brown', .012)
    g.box('Keyed cable connector', (x, .691, z),
          (count * pitch + .029, .142, .122), 'ivory', .01)
    g.box('Connector lock tab', (x, .679, z + .071),
          (.118, .087, .038), 'ivory', .008)
    for i in range(count):
        px = first + i * pitch
        g.box('Crimp recess', (px, .619, z), (.055, .009, .064), 'brown', .003)
        _disc(g, 'Brass crimp', px, .592, z, .022, .028, 'brass', 10)


def _board(g):
    for x in (-1.555, -.166):
        g.box('Circuit card rail', (x, 1.331, 2.528),
              (.152, .138, 1.86), 'steel', .017)
        for z in (1.727, 3.338):
            _disc(g, 'Brass PCB spacer', x, .893, z, .048, .378, 'brass', 6)
            _disc(g, 'Insulating shoulder washer', x, .839, z, .056, .026, 'brown')
            _disc(g, 'Card washer', x, .832, z, .045, .011, 'nickel')
            g.screw('Card screw', (x, .831, z), .031, 'brass')
    g.box('Dial and line circuit card', (-.8595, CARD_Y + .02, 2.5275),
          (1.493, .04, 1.745), 'pcb', .009)
    _header(g, 3.282, 5)
    _door_header(g)
    _header(g, 1.759, 4)
    _electrolytic(g, *_card(657, 113), .087, .293, 'blue')
    _electrolytic(g, *_card(991, 131), .096, .309, 'black')
    _electrolytic(g, *_card(1112, 372), .077, .223, 'teal')
    _electrolytic(g, *_card(109, 828), .063, .198, 'black')
    _electrolytic(g, *_card(1122, 1091), .065, .208, 'blue')
    for px, py, count, mark in (
            (453, 200, 10, 'KTC 5102'), (725, 333, 10, 'HL 1458'),
            (475, 575, 11, 'KTC 2603'), (954, 706, 11, 'KTC 2603'),
            (549, 829, 10, 'MC 1496'), (589, 965, 10, 'KTC 5102'),
            (871, 1097, 10, 'KM 4512')):
        _dip(g, *_card(px, py), count, mark)
    for i, pos in enumerate(((168, 156), (168, 225), (128, 349), (489, 347),
            (890, 337), (90, 450), (297, 451), (655, 463), (881, 461),
            (300, 586), (690, 610), (804, 595), (1149, 573), (277, 716),
            (549, 716), (1141, 716), (375, 839), (841, 839), (400, 962),
            (877, 965), (1015, 964), (591, 1089), (541, 1212), (628, 1212))):
        x, z = _card(*pos)
        g.box('Polyester capacitor', (x, .793, z),
              (.062, .131, .059), ('red', 'ochre', 'teal')[i % 3], .009)
        for dx in (-.036, .036):
            _solder(g, x + dx, z)
    values = [('brown', 'black', 'red'), ('ochre', 'teal', 'brown'),
              ('red', 'red', 'red'), ('blue', 'ink', 'ochre')]
    for i, pos in enumerate(((260, 180), (260, 231), (723, 114), (876, 131),
            (64, 317), (286, 341), (350, 341), (428, 347), (554, 347),
            (955, 334), (169, 447), (235, 447), (460, 458), (524, 458),
            (584, 458), (821, 468), (943, 468), (249, 560), (655, 559),
            (716, 559), (934, 574), (997, 574), (154, 705), (218, 711),
            (423, 710), (488, 710), (693, 710), (749, 710), (258, 831),
            (315, 831), (729, 831), (788, 831), (981, 831), (1048, 831),
            (339, 945), (339, 996), (755, 957), (815, 957), (1078, 957),
            (1142, 957), (520, 1089), (677, 1097), (735, 1218), (932, 1221))):
        _axial(g, *_card(*pos), 'paper' if i % 3 else 'sage',
               (*values[i % 4], 'brass'))

    for pos in ((800, 130), (211, 344), (1035, 334), (733, 466), (865, 585),
                (347, 722), (619, 722), (911, 838), (942, 971), (433, 1107)):
        x, z = _card(*pos)
        for sign in (-1, 0, 1):
            px = x + sign * .028
            _solder(g, px, z)
            g.path('Transistor leg', [(px, .854, z), (px, .781, z),
                   (x + sign * .019, .744, z + .009),
                   (x + sign * .019, .744, z + .018)], .004, 'nickel', n=6)
        g.box('Small signal transistor', (x, .749, z + .044),
              (.071, .055, .067), 'black', .011)
        g.text('Transistor marking', 'C945', (x, .72, z + .043), .013, 'paper')
    x, z = _card(202, 960)
    g.box('Line relay body', (x, .737, z), (.185, .247, .153), 'black', .015)
    g.box('Stamped relay label', (x, .611, z), (.162, .011, .099), 'paper', .004)
    g.text('Relay series', 'KT RM-2', (x, .604, z + .019), .018, 'ink')
    g.text('Coil voltage', 'DC 12V', (x, .604, z - .02), .017, 'ink')
    x, z = _card(125, 572)
    g.box('Hybrid transformer', (x, .776, z), (.154, .166, .144), 'brown', .012)
    g.box('Hybrid mounting band', (x, .771, z), (.046, .174, .148), 'brass', .004)


def _transformer(g):
    # EI lamination stack. Small spacings at the margins reveal the leaves.
    x = -1.208
    g.box('Line assembly base', (x, 1.333, .856), (.906, .134, 1.36),
          'darksteel', .026)
    g.box('Choke seat', (x, 1.201, 1.222), (.854, .148, .579), 'steel', .021)
    g.box('Transformer core', (x, .991, 1.222), (.725, .311, .493),
          'darksteel', .009)
    for i in range(12):
        g.box('Laminated iron leaf', (x, 1.111 - i * .025, 1.222),
              (.774, .021, .539), 'steel' if i in (0, 5, 11) else 'darksteel',
              .003)
    for dx in (-.299, .299):
        g.box('Choke hold-down', (x + dx, .804, 1.222),
              (.156, .04, .554), 'steel', .008)
        for z in (1.026, 1.418):
            _disc(g, 'Choke nut', x + dx, .749, z, .044, .039, 'brass', 6)
            g.screw('Transformer fixing', (x + dx, .748, z), .026, 'darksteel')
    for z in (1.026, 1.418):
        g.rod('Transformer winding flange', (x, .808, z - .029),
              (x, .808, z + .029), .223, 'brown', n=36)
    _winding(g, 'Choke winding', x, .808, 1.058, 1.386, .192, 24)
    g.rod('Wax paper insulation', (x, .808, 1.11),
          (x, .808, 1.331), .203, 'ochre', n=40)
    g.box('Winding data tag', (x, .611, 1.219), (.284, .036, .142), 'paper', .009)
    g.text('Transformer code', 'T  83-6', (x, .591, 1.247), .031, 'ink')
    g.text('Winding code', '600 OHM', (x, .591, 1.19), .025, 'ink')


def _line_strip(g):
    x0 = -1.208
    g.box('Terminal stand', (x0, 1.107, .733),
          (.871, .338, .304), 'brown', .033)
    g.box('Moulded terminal strip', (x0, .902, .733),
          (.873, .174, .295), 'black', .017)
    g.box('Terminal designations', (x0, .81, .841),
          (.799, .016, .071), 'paper', .003)
    for i in range(7):
        x = x0 + .134 * (i - 3)
        g.box('Insulating fin', (x, .742, .696), (.021, .187, .206),
              'brown', .007)
        if i == 6:
            break
        x += .067
        g.box('Terminal foot', (x, .771, .689), (.102, .102, .171),
              'brass', .009)
        _disc(g, 'Crimp eyelet', x, .697, .7, .052, .036, 'copper', 16)
        g.screw('Terminal binder', (x, .694, .7), .04)
        g.text('Strip key', ('L1', 'L2', 'E', 'A', 'B', 'R')[i],
               (x, .8, .844), .033, 'ink')

    # A wall-entry gland and split fabric-insulated tails.
    x, z = -1.362, .337
    _disc(g, 'Wall entry washer', x, 1.22, z, .133, .05, 'nickel')
    _disc(g, 'Gland seat', x, 1.156, z, .111, .078, 'rubber')
    _disc(g, 'Gland compression nut', x, 1.08, z, .091, .096, 'brass', 6)
    _disc(g, 'Line cord jacket', x, .867, z, .068, .233, 'rubber')
    for i in range(4):
        _disc(g, 'Gland strain relief', x, 1.047 - .053 * i, z,
              .081 - i * .0025, .027, 'black')
    for i, color in enumerate(('red', 'ivory', 'teal')):
        tx = x0 + (i - 2.5) * .134
        g.path('Line conductor', [(x - .02 + .021 * i, .884, z + .014),
               (x - .025 + .022 * i, .776, z + .02), (tx, .703, .43 + .046 * i),
               (tx, .699, .561), (tx, .708, .65)], .017, color, smooth=True)
    for i, color in enumerate(('black', 'red', 'ochre')):
        tx = x0 + (i + .5) * .134
        g.path('Transformer return', [(tx, .706, .652), (tx, .714, .548),
               (tx + .036, .759, .494 - i * .053), (-.808, .91, .52 - i * .046),
               (-.78 - i * .021, 1.005, .917), (-1.057, .886, 1.026)],
               .015, color, smooth=True)
    for x in (-1.582, -.834):
        g.screw('Terminal base fixing', (x, 1.26, .268), .036)


def _harness(g):
    colors = ('red', 'ochre', 'black', 'ivory', 'teal', 'blue')
    for i, mat in enumerate(colors[:5]):
        x = -1.386 + i * .077
        start = [(x, .608, 3.282), (x, .533, 3.296),
                 (x + .018 * (i - 2), .515, 3.36 + .02 * i)]
        if i < 2:
            post = 3.868 - i * .176
            rest = [(-1.59 + .045 * i, .61, 3.536),
                    (-1.613 + .04 * i, .757, post - .04),
                    (-1.518, .891, post)]
        else:
            dx = (i - 2) * .207
            rest = [(x + .024 * (i - 1), .567, 3.494 - .019 * i),
                    (-1.126 + dx, .692, 3.479), (-1.104 + dx, .804, 3.543)]
        g.path('Ringer harness', start + rest, .014, mat, smooth=True)

    # The door loom has a common sleeved section at the hinge, followed by a
    # waxed-thread binding and a gentle fan-out into the six-way connector.
    hinge = (-1.84, .055, 1.91)
    g.path('Hinge loom braid', [hinge, (-1.757, .137, 1.925),
           (-1.666, .284, 1.958), (-1.594, .385, 2.004)],
           .057, 'rubber', smooth=True, n=18)
    for i in range(8):
        t = .029 * i
        g.rod('Hinge lashing', (-1.669 + .63*t, .28 + .824*t, 1.958 + .328*t),
              (-1.65 + .63*t, .303 + .824*t, 1.966 + .328*t),
              .06 if i % 2 else .061, 'brown' if i in (1, 6) else 'black', n=18)
    for i, mat in enumerate(colors):
        a = tau * i / 6
        z = 2.202 - .06 * i
        g.path('Door loom conductor', [
            (-1.61 + .023 * cos(a), .355 - .021 * cos(a), 1.99 + .034 * sin(a)),
            (-1.536 + .021 * cos(a), .454 - .023 * cos(a), 2.024 + .037 * sin(a)),
            (-1.473 + .021 * cos(a), .508, z + .01 * sin(a)),
            (-1.511, .567, z), (-1.511, .608, z)], .014, mat, smooth=True)

    # Stranded conductors run past the edge of the card to the choke.
    for i, mat in enumerate(('red', 'teal', 'ochre', 'black')):
        x = -1.386 + i * .077
        tx = -1.328 + .078 * i
        g.path('Choke harness', [(x, .604, 1.759), (x, .533, 1.753),
               (x - .01, .484 + .012 * i, 1.716),
               (x + .016, .512 + .009 * i, 1.648),
               (tx, .603, 1.536), (tx, .735, 1.438)],
               .016, mat, smooth=True)
        _disc(g, 'Winding tab', tx, .719, 1.492, .027, .135, 'brass', 12)
        g.rod('Winding terminal lug', (tx, .769, 1.414), (tx, .769, 1.494),
              .024, 'brass', n=12)


def build(g):
    _ringer(g)
    _board(g)
    _transformer(g)
    _line_strip(g)
    _harness(g)
