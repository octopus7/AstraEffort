"""Small model-building primitives. One unit = one percent of the actor's height.
Here +Z faces the viewer, +X is the actor's left. RMG1 is rotated 180° about Y.
"""
import math
from pathlib import Path
import struct
import numpy as np

BASE = Path(__file__).resolve().parents[2]
SIDES = ((1, '_l'), (-1, '_r'))
TAU = math.tau
V = np.asarray
X, Y, Z = np.eye(3)


def unit(x):
    return x / np.maximum(np.linalg.norm(x, axis=-1, keepdims=True), 1e-9)


def rgb(c):
    if isinstance(c, str):
        return np.array(list(bytes.fromhex(c)), dtype=float)
    return np.asarray(c, dtype=float)


def rotation(a=0, b=0, c=0):
    ca, cb, cc = np.cos(np.radians([a, b, c]))
    sa, sb, sc = np.sin(np.radians([a, b, c]))
    return (V([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]]) @
            V([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]) @
            V([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]))


def spow(x, p):
    return np.sign(x) * np.abs(x) ** p


class Model:
    def __init__(self, name, height):
        self.name = name
        self.scale = height / 100.0
        self.parts = {}
        self.s = 1

    def part(self, name, pivot, side=None):
        self.s = 1 if side is None else side
        if side is not None:
            name += '_l' if side > 0 else '_r'
        assert name not in self.parts
        self.partname = name
        self.parts[name] = (self.mirror(V(pivot)), [])

    def mirror(self, p):
        return p * [self.s, 1, 1]

    def emit(self, p, t, color, hard=0.0, gradient=0.0):
        p = self.mirror(V(p).reshape(-1, 3))
        t = V(t).reshape(-1, 3)
        if self.s < 0:
            t = t[:, [0, 2, 1]]
        c = np.broadcast_to(rgb(color), p.shape).copy()
        c *= 1 + gradient * ((p[:, 1:2] - p[:, 1:2].min()) / max(np.ptp(p[:, 1]), .001) - .5)
        a, b, d = p[t].transpose(1, 0, 2)
        n = np.cross(b - a, d - a)
        good = np.linalg.norm(n, axis=1) > 1e-9
        t, n = t[good], n[good]
        # Angle-neutral smooth normals at the termination of low-poly sweeps.
        smooth = np.zeros_like(p)
        for col in t.T:
            np.add.at(smooth, col, unit(n))
        smooth = unit(smooth)
        if hard:
            smooth = unit(smooth[t] * (1 - hard) + unit(n)[:, None] * hard).reshape(-1, 3)
            p, c = p[t].reshape(-1, 3), c[t].reshape(-1, 3)
            t = np.arange(len(p)).reshape(-1, 3)
        self.parts[self.partname][1].append((p, smooth, np.clip(c, 0, 255), t))

    def rings(self, points, color, hard=0., gradient=.1, cap=True, flip=False):
        pts = V(points)
        m, n, _ = pts.shape
        u = np.arange(n)
        a = (np.arange(m - 1)[:, None] * n + u).reshape(-1)
        b = a + 1 - (a % n == n - 1) * n
        t = np.concatenate([V([a, b, a + n]).T, V([a + n, b, b + n]).T])
        if cap:
            i = u[1:-1]
            cap0 = V([0 * i, i + 1, i]).T
            cap1 = (m-1) * n + cap0[:, ::-1]
            t = np.concatenate([t, cap0, cap1])
        if flip:
            t = t[:, ::-1]
        self.emit(pts, t, color, hard, gradient)

    def loft(self, color, profile, n=12, exp=1, **kwargs):
        """Stack of (y, radius-x, radius-z, center-z, optional center-x)."""
        t = np.arange(n) * (TAU / n)
        x = spow(np.sin(t), exp)
        z = spow(np.cos(t), exp)
        self.rings([V([x * row[1] + (row[4] if len(row) == 5 else 0),
                       0 * t + row[0], z * row[2] + row[3]]).T
                    for row in profile], color, **kwargs)

    def oval(self, color, center, size, rot=(0,0,0), n=10, v=6, exp=1, noise=0,
             seed=1, **kwargs):
        theta = np.arange(n) * (TAU / n)
        lat = np.linspace(-np.pi/2, np.pi/2, v+1)[:, None]
        lat[0] += .025
        lat[-1] -= .025
        p = np.stack([spow(np.cos(lat)*np.sin(theta),exp),
                      spow(np.sin(lat)+0*theta,exp),
                      spow(np.cos(lat)*np.cos(theta),exp)], 2)
        if noise:
            rand = np.random.default_rng(seed)
            p *= rand.uniform(1-noise, 1+noise, (*p.shape[:2],1))
            p[..., 0] += rand.uniform(-noise, noise, (v+1,1))
            p[..., 2] += rand.uniform(-noise, noise, (v+1,1))
            colors = rgb(color) * rand.uniform(0.92, 1.08, (*p.shape[:2],1))
            color = colors.reshape(-1,3)
        self.rings((p * size) @ rotation(*rot).T + center, color, **kwargs)

    def sweep(self, color, sections, n=8, axis=(0,0,1), **kwargs):
        """Tapered tube through (x,y,z, radius in transverse plane[, depth])."""
        p = V([row[:3] for row in sections])
        tangent = unit(np.gradient(p, axis=0))
        axis = V(axis)
        if abs(np.dot(axis, tangent[0])) > .96:
            axis = Y if abs(tangent[0,1]) < .95 else X
        u = []
        for t in tangent:
            axis = unit(axis - np.dot(t, axis) * t)
            u.append(np.cross(t, axis))
        u = V(u)
        w = np.cross(u, tangent)
        theta = np.arange(n) * (TAU / n)
        radius = V([row[3] for row in sections])
        depth = V([row[-1] for row in sections])
        a = np.sin(theta) * radius[:,None]
        b = np.cos(theta) * depth[:,None]
        self.rings(p[:,None,:] + u[:,None,:]*a[:,:,None] + w[:,None,:]*b[:,:,None], color, **kwargs)

    def strip(self, color, points, **kwargs):
        t = []
        for i in range(0,len(points)-2,2):
            t.extend([(i,i+2,i+1),(i+1,i+2,i+3)])
        self.emit(points,t,color,**kwargs)

    def shading(self):
        """Estimate short-range ambient occlusion in the neutral pose.

        Project deterministic area-weighted surface samples onto small depth maps.
        Only nearby surfaces contribute, so a raised arm can't leave a strong
        projected shadow on another animated segment. Store the result in sRGB.
        """
        pieces=[item for _,items in self.parts.values() for item in items]
        positions=np.concatenate([p for p,*_ in pieces])
        normals=np.concatenate([n for p,n,*_ in pieces])
        triangles=np.concatenate([p[tri] for p,n,c,tri in pieces])
        a,b,c=triangles.transpose(1,0,2)
        areas=np.linalg.norm(np.cross(b-a,c-a),axis=1)
        rng=np.random.default_rng(281)
        count=180000
        sel=rng.choice(len(a),count,p=areas/areas.sum())
        x,y=rng.random((2,count,1),dtype=np.float32)
        off=(x+y)>1.
        x[off]=1-x[off]
        y[off]=1-y[off]
        samples=np.asarray(a[sel]*(1-x-y)+b[sel]*x+c[sel]*y,dtype=np.float32)
        samples-=np.float32([0,50,0])
        positions-=V([0,50,0])
        accum=np.zeros(len(positions))
        weights=np.zeros(len(positions))
        for i in range(42):
            phi=TAU*i*.61803398875
            h=2*(i+.5)/42-1
            r=np.sqrt(1-h*h)
            w=V([r*np.cos(phi),h,r*np.sin(phi)])
            u=unit(np.cross(w,Y))
            v=np.cross(w,u)
            basis=np.asarray([u,v,w],dtype=np.float32).T
            def depth(p):
                projected=p@basis
                idx=np.int32(projected[:,0]*1.3+128)*256+np.int32(projected[:,1]*1.3+128)
                return idx,projected[:,2]
            j,z=depth(samples)
            surface=np.full(256*256,-1e3,dtype='f')
            np.maximum.at(surface,j,z)
            vi,vz=depth(positions)
            delta=surface[vi]-vz
            weight=np.maximum(normals@w,0)
            accum+=np.clip((delta-1)*.86,0,1)*np.clip((42-delta)*.05,0,1)*weight
            weights+=weight
        occlusion=accum/np.maximum(weights,.001)
        return np.split(occlusion,np.cumsum([len(p) for p,*_ in pieces])[:-1])

    def export(self):
        assert len(self.parts) == 14
        out = BASE / 'assets' / (self.name + '.mesh')
        out.parent.mkdir(exist_ok=True)
        data = bytearray(struct.pack('<4sI',b'RMG1', len(self.parts)))
        count = 0
        total = 0
        dtype = np.dtype([('p','<f4',3),('n','<f4',3),('c','u1',4)])
        transform = V([-1,1,-1])
        shading=iter(self.shading())
        for name,(pivot, items) in self.parts.items():
            start = 0
            vertices, indices = [], []
            for p, n, color, tri in items:
                assert np.isfinite(p).all() and np.isfinite(n).all() and np.isfinite(color).all()
                assert np.min(np.linalg.norm(n,axis=1)) > .99, name
                v = np.empty(len(p), dtype=dtype)
                v['p'] = p * transform * self.scale
                v['n'] = n * transform
                ao=next(shading)[:,None]
                strength=np.where(np.max(color,axis=1,keepdims=True)>211,.18,.53)
                shade=(1.-strength*ao*[1.05,1,.75])
                v['c'][:,:3] = np.rint(np.minimum(255,color*shade*1.045))
                v['c'][:,3] = 255
                vertices.append(v)
                indices.append(np.asarray(tri + start,dtype='<u4'))
                start += len(p)
            v = np.concatenate(vertices)
            tri = np.concatenate(indices)
            assert np.max(tri) < len(v)
            data += struct.pack('<24s3fII',name.encode('ascii'),*(pivot*transform*self.scale), len(v), tri.size)
            data += v.tobytes() + tri.tobytes()
            count += len(tri)
            total += len(v)
        tmp = out.with_suffix('.mesh.tmp')
        tmp.write_bytes(data)
        tmp.replace(out)
        print(f'{self.name}: {count:,} triangles, {total:,} vertices, {len(data):,} bytes')
