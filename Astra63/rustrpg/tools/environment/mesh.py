"""Small right-handed Y-up construction primitives. Colors are display-space RGB."""
from math import sin, cos, sqrt, tau
from struct import Struct

HEADER = Struct("<24s3fII")
VERTEX = Struct("<6f4B")
UP = (0, 1, 0)
FRONT = (0, 0, 1)


def add(a, b):
    return a[0]+b[0], a[1]+b[1], a[2]+b[2]


def sub(a, b):
    return a[0]-b[0], a[1]-b[1], a[2]-b[2]


def scale(a, s):
    return a[0]*s, a[1]*s, a[2]*s


def dot(a, b):
    return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]


def cross(a, b):
    return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])


def unit(v):
    return scale(v, 1/sqrt(dot(v, v)))


def mix(a, b, s):
    return add(a, scale(sub(b, a), s))


def clamp(x):
    return max(0., min(1., x))


def ring(theta, r=1., y=0.):
    return sin(theta)*r, y, cos(theta)*r


def rgb(value):
    return value >> 16, (value >> 8) & 255, value & 255


def smooth(v, n, weight):
    return unit(mix(v, n, weight))


def palette(colors, value):
    value = clamp(value)*(len(colors)-1)
    i = min(int(value), len(colors)-2)
    return mix(colors[i], colors[i+1], value-i)


class Mesh:
    def __init__(self, name):
        self.name = name
        self.vertices = {}
        self.indices = []

    def vertex(self, p, n, c):
        color = (max(0, min(255, round(k))) for k in c)
        v = VERTEX.pack(*p, *n, *color, 255)
        return self.vertices.setdefault(v, len(self.vertices))

    def face(self, pts, color, out=None, normals=None, colors=None):
        """Convex polygon with flat shading unless explicit normals are supplied."""
        n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
        flip = out is not None and dot(out, n) < 0
        if flip:
            n = scale(n, -1)
        ids = [self.vertex(p, normals[i] if normals else n, colors[i] if colors else color)
               for i, p in enumerate(pts)]
        if flip:
            ids.reverse()
        for i in range(2, len(ids)):
            self.indices.extend((ids[0], ids[i-1], ids[i]))

    def write(self, file):
        file.write(HEADER.pack(self.name.encode('ascii'), 0, 0, 0,
                               len(self.vertices), len(self.indices)))
        file.writelines(self.vertices.keys())
        file.write(Struct(f"<{len(self.indices)}I").pack(*self.indices))


def tube(m, path, radii, colors, sides=6, hard=.2, cap=False):
    """Tapered tube with transported section axes and bark-like side facets."""
    prev = None
    tangent = None
    for i, c in enumerate(path):
        axis = unit(sub(path[min(i+1, len(path)-1)], path[max(i-1, 0)]))
        if tangent is None:
            tangent = FRONT if abs(axis[2]) < .85 else UP
        tangent = unit(sub(tangent, scale(axis, dot(tangent, axis))))
        right = cross(axis, tangent)
        vectors = [add(scale(tangent, cos(j*tau/sides)), scale(right, sin(j*tau/sides)))
                   for j in range(sides)]
        points = [add(c, scale(n, radii[i])) for n in vectors]
        if prev:
            p0, v0, c0 = prev
            for j in range(sides):
                k = (j+1) % sides
                n = unit(add(vectors[j], vectors[k]))
                ns = [smooth(v, n, hard) for v in (v0[j], v0[k], vectors[k], vectors[j])]
                shade = (1, .94, .985, 1.035, .98)[j % 5]
                m.face([p0[j], p0[k], points[k], points[j]], None, n, ns,
                       [scale(c0, shade)]*2+[scale(colors[i], shade)]*2)
        prev = points, vectors, colors[i]
    if cap:
        m.face(points, colors[-1], axis)


def box(m, p, size, color, underside=True):
    x, y, z = p
    w, h, d = scale(size, .5)
    corners = [(x+i*w, y+j*h, z+k*d)
               for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    for face in [(1, 5, 7, 3), (0, 2, 6, 4), (0, 1, 3, 2), (4, 6, 7, 5),
                 (2, 3, 7, 6), (0, 4, 5, 1)][:6 if underside else 5]:
        m.face([corners[i] for i in face], color)
