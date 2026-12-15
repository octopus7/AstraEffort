"""Mercy Creek joinery, cooperage and utility structures.

Executed by the town generator in its primitive namespace. Distances are metres,
Y is up, the origin of each prop is the point on the ground below its centre.
"""
import math as _tp_math

_tp_oak = (0x946540, 0x895E3B, 0x775236, 0x9D724C, 0x845734, 0x9A6B46, 0x73503A)
_tp_sun = (0xB39369, 0xBA9166, 0xA98765, 0xAE845B, 0xC09A71)
_tp_iron = 0x413B36
_tp_rust = 0x714735


def _tp_circle(n):
    for i in range(n):
        angle = _tp_math.tau * i / n
        yield i, angle, _tp_math.cos(angle), _tp_math.sin(angle)


def _tp_rim(x, y, z, r, width, depth, c, count=16):
    """Flat iron stock rolled around an axle parallel to X."""
    for _, a, cosa, sina in _tp_circle(count):
        box(x, y + r*cosa, z + r*sina,
            width, depth, 2*r*_tp_math.tan(_tp_math.pi/count) + .009, c, a)


def barrel(x, y, z):
    """Iron-hooped oak cask with quarter bands over the stave joints."""
    for i, a, ca, sa in _tp_circle(14):
        c = _tp_oak[i % 7]
        for h, r, length in ((.113, .275, .193), (.48, .307, .54), (.847, .275, .193)):
            box(x + r*sa, y + h, z + r*ca, 2*r*.227, length, .042, c, 0, a)
        for h, r, t in ((.027, .298, .054), (.218, .33, .072), (.742, .33, .072),
                        (.933, .298, .054)):
            box(x+r*sa, y+h, z+r*ca, 2*r*.23, t, .022, _tp_iron, 0, a)
    rod((x, y+.88, z), (x, y+.92, z), .285, 0x815A3B, 14)
    for k in (-.16, -.05, .06, .17):
        box(x+k, y+.92, z, .005, .003, 2*_tp_math.sqrt(.073-k*k), 0x523A2B)
    rod((x+.12, y+.915, z+.09), (x+.12, y+.935, z+.09), .042, 0xA67D4D)


def crate(x, y, z):
    """Dry goods crate with inset pine boards and diagonally braced ends."""
    for i in range(5):
        box(x, y+.071 + i*.142, z, .694, .139, .64, _tp_sun[i])
        box(x + (i-2)*.138, y+.701, z, .134, .018, .63, _tp_sun[4-i])
    for s in (-1, 1):
        for d in (-1, 1):
            box(x+s*.344, y+.355, z+d*.32, .089, .706, .085, 0x876144)
        for h in (.048, .662):
            box(x, y+h, z+s*.343, .68, .092, .052, 0x956E49)
            box(x+s*.366, y+h, z, .057, .092, .612, 0x987453)
        beam((x-.29, y+.094, z+s*.334), (x+.29, y+.616, z+s*.334),
             .06, .06, 0xA87D53)
        box(x+s*.352, y+.49, z, .024, .063, .179, 0x594331)


def wagon(x, y, z):
    """Open freight wagon, small steering wheels at the front, rear tailgate."""
    for axle, r in ((-1.11, .466), (1.05, .644)):
        hub = y+r
        rod((x-.95, hub, z+axle), (x+.95, hub, z+axle), .056, _tp_iron)
        for s in (-1, 1):
            wx = x+.903*s
            _tp_rim(wx, hub, z+axle, r-.034, .093, .068, 0x493B2D, 16)
            for i, a, ca, sa in _tp_circle(10):
                beam((wx, hub+.062*ca, z+axle+.062*sa),
                     (wx, hub+(r-.052)*ca, z+axle+(r-.052)*sa),
                     .037, .045, _tp_oak[(i+2)%7])
            rod((wx-s*.083, hub, z+axle), (wx+s*.094, hub, z+axle),
                .097, 0x734129)
            rod((wx+s*.093, hub, z+axle), (wx+s*.117, hub, z+axle),
                .065, 0x3B3631)
            box(x+s*.427, (hub+y+.73)*.5, z+axle, .144, y+.76-hub, .183, _tp_iron)
    for s in (-1, 1):
        box(x+s*.426, y+.757, z, .135, .1, 3.6, 0x5D3924)
        for row in range(4):
            h = y+.957+.148*row
            box(x+s*(.614+.027*row), h, z, .067, .142, 3.54, _tp_oak[row])
            box(x, h, z+s*1.785, 1.267+.054*row, .14, .054, _tp_oak[3-row])
        for k in (-1.67, -.57, .57, 1.67):
            beam((x+s*.644, y+.797, z+k), (x+s*.788, y+1.54, z+k),
                 .065, .082, 0x65412E)
        box(x+s*.562, y+1.19, z-1.32, .072, .799, .119, 0x613E2F)
    box(x, y+.835, z, 1.38, .08, 3.655, 0x7F5438)
    box(x, y+1.552, z-1.344, 1.43, .079, .433, 0x9B714B)
    box(x, y+1.667, z-1.145, 1.43, .149, .064, 0x71472C)


def trough(x, y, z):
    """Stock trough with mineral-darkened walls and sun-bleached timber feet."""
    for s in (-1, 1):
        box(x+s*.811, y+.113, z, .148, .226, .811, 0x73604E)
        box(x+s*1.19, y+.463, z, .078, .487, .696, 0x85725D)
        for i in range(3):
            box(x, y+.307+i*.158, z+s*.324, 2.313, .154, .067, _tp_sun[2+i])
        for d in (-1, 1):
            box(x+s*1.107, y+.45, z+d*.364, .072, .511, .017, _tp_iron)
        box(x+s*1.107, y+.699, z, .072, .02, .742, _tp_iron)
    box(x, y+.229, z, 2.525, .081, .731, 0x5E5141)
    box(x, y+.588, z, 2.309, .035, .593, 0x465951)


def _tp_trestle(x, y, z, top, foot, crown, stories, size, color):
    def point(n, i, j):
        r = foot + n*(crown-foot)/stories
        return x+i*r, y+n*top/stories, z+j*r
    for a in (-1, 1):
        for b in (-1, 1):
            beam(point(0, a, b), point(stories, a, b), size, size, color)
            for n in range(stories):
                p = point(n, a, b)
                q = point(n+1, a, b)
                r = point(n+1, -a, b) if a == b else point(n+1, a, -b)
                t = point(n, -a, b) if a == b else point(n, a, -b)
                beam(q, r, size*.7, size*.72, color)
                beam(p, r, size*.315, size*.315, 0x73513B)
                beam(t, q, size*.315, size*.315, 0x674631)


def windmill(x, y, z):
    """Galvanized vanes with flaking oxblood tip paint and a sheet-metal tail."""
    _tp_trestle(x, y, z, 9.54, 1.475, .293, 5, .134, 0x8A684B)
    for i in (-1, 1):
        box(x+i*.149, y+4.842, z, .038, 9.652, .054, _tp_iron)
    for i in range(31):
        box(x, y+.25+i*.304, z, .351, .03, .035, 0x524538)
    box(x, y+9.59, z, 1.378, .126, 1.26, 0x695343)
    rod((x, y+9.596, z), (x, y+10.351, z), .153, _tp_iron)
    hub = y+10.332
    wx = x+1.083
    rod((x-.144, hub, z), (wx+.181, hub, z), .081, _tp_iron)
    rod((wx-.128, hub, z), (wx+.128, hub, z), .177, _tp_rust)
    for _, a, ca, sa in _tp_circle(18):
        for r, w, h, color in ((1.132, .219, .53, 0x897E70), (1.631, .303, .545, 0xAA9D87),
                               (1.96, .351, .146, 0x914535)):
            box(wx, hub+r*ca, z+r*sa, .026, h, w, color, a, .353)
    for _, _, ca, sa in _tp_circle(6):
        beam((wx-.08, hub, z), (wx-.08, hub+1.77*ca, z+1.77*sa), .046, .05, _tp_iron)
    _tp_rim(wx-.072, hub, z, 1.747, .048, .046, _tp_iron, 36)
    _tp_rim(wx-.072, hub, z, .939, .047, .046, _tp_iron, 18)
    for s in (-1, 1):
        beam((x, hub, z), (x-2.91, hub+.61*s, z), .046, .047, _tp_iron)
    for i in range(7):
        box(x-1.825-i*.18, hub, z, .182, .58+i*.129, .043, 0xAD9D84 if i < 6 else 0x924A31)


def waterTower(x, y, z):
    """Coopered railway tank with conical tin cap, ladder and swivel spout."""
    _tp_trestle(x, y, z, 5.281, 1.631, 1.266, 3, .218, 0x715239)
    for i in range(7):
        box(x, y+5.4, z+(i-3)*.6, 4.493, .22, .209, 0x694B33)
    for i, a, ca, sa in _tp_circle(42):
        box(x+2.046*sa, y+7.145, z+2.046*ca, .311, 3.28, .148,
            _tp_oak[(i*3)%7], 0, a)
    for h in (5.62, 5.94, 6.41, 7.054, 7.762, 8.561):
        rod((x, y+h, z), (x, y+h+.073, z), 2.156, _tp_iron, 28)
    for i in range(14):
        h = y+8.785+i*.092
        rod((x, h, z), (x, h+.093, z), 2.382-.153*i, 0x6A6053, 28)
    rod((x, y+10.072, z), (x, y+10.382, z), .275, 0x493D32)
    rod((x, y+10.381, z), (x, y+10.498, z), .391, 0x6B4435)
    for s in (-1, 1):
        box(x+.225*s, y+4.379, z+2.206, .059, 8.758, .064, _tp_iron)
    for i in range(27):
        box(x, y+.276+i*.315, z+2.206, .495, .04, .036, 0x504338)
    for i in range(3):
        beam((x+1.413, y+4.354+i*.367, z), (x+1.413, y+4.354+i*.367, z-.735),
             .074, .083, _tp_iron)
    rod((x+1.413, y+5.664, z), (x+1.413, y+4.037, z), .126, _tp_iron)
    rod((x+1.413, y+4.037, z), (x+2.169, y+3.751, z), .142, 0x665950)
    rod((x+2.169, y+3.841, z), (x+2.169, y+3.452, z), .169, _tp_iron)
