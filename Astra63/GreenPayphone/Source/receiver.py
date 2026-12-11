"""Hanging receiver, gravity switch and flexible stainless cord on the service door."""

from bisect import bisect_right
from math import atan2, cos, radians, sin, tau

from mathutils import Vector as V


X = V((1, 0, 0))
UP = V((0, 0, 1))
FRONT = V((0, -1, 0))
EAR = V((-1.070, -.135, 3.945))
MIC = V((-1.128, -.135, 2.015))


def _fair(sections, steps):
    """Interpolate the measured sections, retaining their original parameterization."""
    for i, (a, b) in enumerate(zip(sections, sections[1:])):
        prev = sections[max(0, i - 1)]
        after = sections[min(i + 2, len(sections) - 1)]
        for j in range(steps):
            t = j / steps
            yield tuple(q + .5*t*(r-p + t*(2*p-5*q+4*r-s + t*(3*q-3*r+s-p)))
                        for p, q, r, s in zip(prev, a, b, after))
    yield sections[-1]


def _grille(g, label, center, axis, rows):
    # Polar patches share their radial edges. Each has a round bore, a chamfer,
    # a short throat and a back face, including the central aperture.
    vertical = axis.cross(X)
    verts, faces, shared = [], [], {}
    step = .067 if rows == 2 else .064
    bore = .018 if rows == 2 else .015
    divisions = 72

    def polar(rad, angle):
        return (rad*cos(angle), rad*sin(angle))

    def index(point, depth=0):
        x, z = point
        key = (round(x, 7), round(z, 7), depth)
        if key not in shared:
            h = .078 - .51*(x*x + z*z) + depth
            shared[key] = len(verts)
            verts.append(center + axis*h + X*x + vertical*z)
        return shared[key]

    def bridge(a, b):
        for i in range(len(a)):
            faces.append((a[i-1], b[i-1], b[i], a[i]))

    def perforate(boundary, origin):
        x, z = origin
        angles = [atan2(v-z, u-x) for u, v in boundary]
        ring = [index(pt) for pt in boundary]
        for r, depth in ((bore+.004, 0), (bore+.001, .001),
                         (bore, .0035), (bore, .022)):
            new = [index((x+r*cos(a), z+r*sin(a)), depth) for a in angles]
            bridge(ring, new)
            ring = new
        bridge(ring, [index(pt, .022) for pt in boundary])

    def circle(r):
        return [polar(r, tau*i/divisions) for i in range(divisions)]

    perforate(circle(.5*step), (0, 0))
    for row in range(1, rows+1):
        lo, hi = (row-.5)*step, (row+.5)*step
        count = 6*row
        arc = divisions // count
        for k in range(count):
            a, b = tau*k/count, tau*(k+1)/count
            edge = [polar(hi, a + i*(b-a)/arc) for i in range(arc)]
            edge += [polar(hi - i*step/4, b) for i in range(4)]
            edge += [polar(lo, b - i*(b-a)/arc) for i in range(arc)]
            edge += [polar(lo + i*step/4, a) for i in range(4)]
            perforate(edge, polar(step*row, (a+b)/2))
    radii = [hi, (hi+.34)*.5, .34]
    for a, b in zip(radii, radii[1:]):
        bridge([index(pt) for pt in circle(b)], [index(pt) for pt in circle(a)])
        bridge([index(pt, .022) for pt in circle(a)], [index(pt, .022) for pt in circle(b)])
    bridge([index(pt, .022) for pt in circle(.34)], [index(pt) for pt in circle(.34)])
    g.mesh("Handset • "+label+" perforated diaphragm", verts, faces, 'black', smooth=True)
    g.rod(label+" • felt backing", center+axis*.108, center+axis*.162, .348, 'ink', 72)


def _capsule(g, label, origin, sign):
    axis = FRONT*cos(radians(10)) + UP*(sign*sin(radians(10)))
    _grille(g, label, origin, axis, 2 if sign > 0 else 3)
    g.lathe("Handset • "+label+" dished cap", origin, axis, [
        (.331, .018), (.338, .012), (.351, .008), (.378, .002),
        (.408, 0), (.428, .002), (.447, .009), (.462, .021),
        (.472, .037), (.477, .053), (.479, .075), (.479, .116),
        (.476, .129), (.470, .137), (.46, .14), (.332, .14),
        (.328, .124), (.328, .029), (.331, .018)], 'black', 96)
    g.lathe(label+" • cap gasket", origin, axis, [
        (.452, .128), (.458, .134), (.461, .143), (.461, .152),
        (.456, .163), (.451, .167)], 'rubber', 96)
    profile = [(.423, .15), (.459, .15), (.469, .152), (.475, .158),
               (.478, .167), (.478, .177), (.472, .189), (.463, .194),
               (.441, .198), (.429, .205), (.420, .216), (.413, .233)]
    # This spherical seat is also the datum for the grip blends.
    profile += [(.410*cos(radians(t)), .202+.410*sin(radians(t))) for t in range(7, 91, 2)]
    g.lathe("Handset • "+label+" bell", origin, axis, profile, 'black', 96)
    return origin + axis*.202


def _grip(g, lower, upper):
    # Each oblique section is (x, y, z, rotation, half width, half depth,
    # superellipse exponent). The necks turn out from the spherical bells
    # and flatten into a bowed grip with clearance for the user's fingers.
    def neck(c, sign):
        out = []
        for radius, spread in ((.405, 38), (.410, 35), (.416, 30.5),
                               (.436, 26), (.472, 22.5)):
            run, r = radius*cos(radians(spread)), radius*sin(radians(spread))
            out.append((c.x, c.y-run*cos(radians(40)), c.z-sign*run*sin(radians(40)),
                        sign*50, r, r, 2.0))
        out.extend([
            (c.x-.004, -.715, c.z-sign*.337, sign*35, .174, .166, 2.12),
            (c.x-.009, -.749, c.z-sign*.417, sign*18, .173, .158, 2.42),
            (c.x-.017, -.774, c.z-sign*.534, sign*9, .178, .155, 2.86)])
        return out

    sections = neck(lower, -1) + [
        (-1.146, -.804, 2.765, -5, .193, .161, 3.04),
        (-1.136, -.816, 2.990, 0, .198, .164, 3.15),
        (-1.114, -.800, 3.226, 6, .192, .160, 3.04),
    ] + list(reversed(neck(upper, 1)))
    rings = []
    for x, y, z, angle, w, d, power in _fair(sections, 4):
        c = V((x, y, z))
        front = FRONT*cos(radians(angle)) + UP*sin(radians(angle))
        ring = []
        for i in range(56):
            a = -tau*i/56
            scale = (abs(cos(a))**power + abs(sin(a))**power)**(-1/power)
            ring.append(c + X*(w*cos(a)*scale) + front*(d*sin(a)*scale))
        rings.append(ring)
    g.loft("Handset • bowed phenolic grip", rings, 'black')


def _arm(g, name, x, width, outline):
    # Side silhouette of each die-cast fork. Coordinates are projection from
    # the door and height, so the face is normal to the pivot spindle.
    verts = [(xx, -reach, z) for xx in (x-width/2, x+width/2) for reach, z in outline]
    n = len(outline)
    faces = [tuple(range(n)), tuple(reversed(range(n, 2*n)))]
    for i in range(n):
        j = (i+1) % n
        faces.append((i, n+i, n+j, j))
    g.mesh(name, verts, faces, 'nickel', bevel=.016)


def _switchhook(g):
    x = EAR.x
    g.box("Switchhook • isolating pad", (x, -.019, 3.444), (.932, .052, .482), 'rubber', .024)
    g.box("Switchhook • die cast escutcheon", (x, -.055, 3.444), (.920, .089, .470), 'nickel', .042)
    g.box("Switchhook • contact aperture", (x, -.100, 3.359), (.255, .023, .151), 'darksteel')
    g.box("Switchhook • actuator", (x, -.147, 3.355), (.129, .153, .086), 'steel')
    g.rod("Switchhook • spindle", (x-.421, -.181, 3.362), (x+.421, -.181, 3.362), .057, 'steel')
    g.box("Switchhook • crossbar", (x, -.471, 3.403), (.717, .177, .194), 'nickel', .021)
    g.box("Switchhook • casting web", (x, -.360, 3.370), (.651, .244, .094), 'steel', .020)

    outline = [(.112, 3.299), (.161, 3.277), (.402, 3.272), (.534, 3.288),
               (.626, 3.315), (.651, 3.338), (.658, 3.384), (.658, 3.667),
               (.652, 3.694), (.635, 3.712), (.611, 3.719), (.585, 3.716),
               (.564, 3.702), (.553, 3.679), (.544, 3.597), (.532, 3.558),
               (.511, 3.534), (.483, 3.523), (.394, 3.517), (.225, 3.542),
               (.158, 3.538), (.112, 3.503)]
    for side in (-1, 1):
        label = "Switchhook • " + ("left " if side < 0 else "right ")
        for z in (3.265, 3.618):
            g.screw(label+"fixing", (x+side*.400, -.101, z), .031)
        g.box(label+"bearing", (x+side*.261, -.150, 3.367), (.100, .183, .184), 'nickel', .026)
        _arm(g, label+"fork", x+side*.357, .093, outline)
        g.lathe(label+"shoulder pin", (x+side*.401, -.181, 3.362), X*side, [
            (.068, 0), (.069, .007), (.064, .013), (.056, .015),
            (.053, .021), (.045, .025), (.024, .026)], 'nickel')
        g.lathe(label+"roller", (x+side*.258, -.254, 3.491), X*side, [
            (.037, -.053), (.045, -.048), (.057, -.023), (.091, .035),
            (.095, .047), (.094, .058), (.083, .061)], 'rubber')
        g.rod(label+"roller pin", (x+side*.210, -.254, 3.491),
              (x+side*.347, -.254, 3.491), .031, 'steel')
        g.box(label+"saddle", (x+side*.268, -.359, 3.416), (.158, .242, .161), 'nickel', .016)
        g.box(label+"return stop", (x+side*.246, -.326, 3.492), (.096, .093, .019), 'rubber', .009)


def _glands(g):
    root = V((-1.145, -.384, 1.578))
    direction = V((-.098, -.036, -1)).normalized()
    g.lathe("Handset • cable boss", root, direction, [
        (.111, -.046), (.140, -.018), (.143, .010), (.137, .028),
        (.128, .039), (.123, .050), (.122, .062), (.115, .070)], 'black', 64)
    g.lathe("Cord • shoulder washer", root, direction, [
        (.108, .057), (.122, .063), (.125, .069), (.125, .077), (.120, .083),
        (.109, .088)], 'nickel', 64)
    g.lathe("Cord • upper compression sleeve", root, direction, [
        (.100, .075), (.102, .084), (.111, .091), (.112, .100), (.111, .107),
        (.106, .110), (.106, .233), (.109, .237), (.109, .248), (.106, .255),
        (.096, .261), (.082, .261), (.078, .257), (.078, .231)], 'nickel', 64)
    g.lathe("Cord • upper ferrule liner", root, direction, [
        (.081, .225), (.079, .260), (.073, .271)], 'rubber')

    port = V((-.10, -.09, 0))
    g.box("Cord • return flange", (-.1, -.080, .024), (.415, .265, .077), 'enamel', .033)
    g.box("Cord • return anchor", (-.1, -.016, .059), (.389, .134, .134), 'enamel', .026)
    g.lathe("Cord • chassis washer", port, -UP, [
        (.136, .001), (.146, .012), (.146, .024), (.139, .031)], 'darksteel')
    g.lathe("Cord • hex locknut", port, -UP, [
        (.136, .023), (.147, .032), (.147, .109), (.139, .118),
        (.129, .121)], 'nickel', 6)
    g.lathe("Cord • strain relief bush", port, -UP, [
        (.118, .113), (.116, .127), (.109, .134), (.091, .135),
        (.085, .142), (.085, .157), (.079, .162)], 'steel')
    for side in (-1, 1):
        g.lathe("Cord • anchor rivet", (-.1+side*.164, -.087, -.010), -UP, [
            (.023, 0), (.025, .006), (.022, .012), (.012, .016)], 'nickel', 24)
    return root+direction*.207, direction, port-UP*.103


def _flex(g, start, direction, end):
    # Two hanging lengths joined by the return bend. Parameterizing by
    # physical arc length keeps the armor pitch uniform through the bend.
    left = V((-1.334, -.448, .022))
    bottom = V((-.716, -.345, -1.182))
    bend_tangent = V((1, .25, 0))
    curves = [
        (start, start+direction*.452, left+UP*.460, left),
        (left, left-UP*.764, bottom-bend_tangent*.436, bottom),
        (bottom, bottom+bend_tangent*.424, end-UP*.658, end)]
    points = []
    for a, b, c, d in curves:
        for i in range(96):
            t, u = i/96, 1-i/96
            points.append(a*(u**3) + b*(3*t*u*u) + c*(3*t*t*u) + d*(t**3))
    points.append(end)
    length = [0.0]
    for a, b in zip(points, points[1:]):
        length.append(length[-1]+(b-a).length)
    tangents = [(points[min(i+1, len(points)-1)]-points[max(i-1, 0)]).normalized()
                for i in range(len(points))]
    g.path("Cord • insulated core", points, .053, 'rubber', n=20)

    # One rolled strip winds along a parallel transported frame. Its rounded
    # overhanging lips hide the core and cast narrow shadows on adjacent turns.
    section = [(-.46, .048), (-.46, .057), (-.425, .062), (-.34, .066),
               (-.20, .0676), (.19, .0676), (.32, .067), (.393, .065),
               (.442, .061), (.455, .056), (.437, .048)]
    turns, resolution = round(length[-1]/.053), 24
    pitch = length[-1]/turns
    def station(distance):
        j = max(0, min(len(points)-2, bisect_right(length, distance)-1))
        a = (distance-length[j]) / (length[j+1]-length[j])
        return points[j].lerp(points[j+1], a), tangents[j].lerp(tangents[j+1], a).normalized()

    rings, normal = [], FRONT
    for i in range(turns*resolution+1):
        distance = length[-1] * i / (turns*resolution)
        _, t = station(distance)
        normal = (normal - t*normal.dot(t)).normalized()
        angle = tau*i/resolution
        radial = normal*cos(angle) + t.cross(normal)*sin(angle)
        ring = []
        # Sweep both edges over their own arc distance. A flat strip would
        # intersect the next turn on the inside of the tight return bend.
        for s, r in reversed(section):
            c, tangent = station(distance + s*pitch)
            ring.append(c+(radial - tangent*radial.dot(tangent)).normalized()*r)
        rings.append(ring)
    g.loft("Cord • interlocked helical armor", rings, 'nickel')


def build(g):
    upper = _capsule(g, "Earpiece", EAR, 1)
    lower = _capsule(g, "Mouthpiece", MIC, -1)
    _grip(g, lower, upper)
    _switchhook(g)
    _flex(g, *_glands(g))
