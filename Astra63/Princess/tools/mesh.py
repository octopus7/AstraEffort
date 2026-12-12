"""Small parametric surface builder and unlit glTF writer.
Design space: right, down, toward camera. glTF space: +Y up, +Z front, metres.
"""
import io
import json
import struct
from collections import defaultdict
from contextlib import contextmanager
from contextvars import ContextVar
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PARTS = defaultdict(lambda: defaultdict(list))
IMAGES = {}
SCALE = np.array([.000418, -.000418, .000418])
PI = np.pi
_group = ContextVar('mesh_group', default=None)


@contextmanager
def mesh_group(name):
    """Keep panels, seams and ornaments made by nested helpers on one joint."""
    token = _group.set(name)
    try:
        yield
    finally:
        _group.reset(token)


def unit(a):
    return a / np.maximum(1e-10, np.linalg.norm(a, axis=-1, keepdims=True))


def rgb(value):
    if isinstance(value, str):
        return np.array(list(bytes.fromhex(value.lstrip('#'))), float)
    return np.asarray(value, float)


def mix(a, b, amount):
    t = np.asarray(amount)[..., None]
    return rgb(a) * (1 - t) + rgb(b) * t


def smooth(lo, hi, v):
    t = np.clip((v-lo) / (hi-lo), 0, 1)
    return t*t*(3-2*t)


def g(x, width):
    return np.exp(-(x/width)**2)


def spline(knots, count, times=None, at=None):
    """Interpolating Hermite curve. Weighted tangent limits overshoot on tight turns."""
    a = np.array(knots, float)
    t = np.arange(len(a), dtype=float) if times is None else np.array(times, float)
    slopes = np.diff(a, axis=0)/np.diff(t)[:, None]
    tangents = np.vstack((slopes[0], (slopes[1:]+slopes[:-1])/2, slopes[-1]))
    if at is None:
        at = np.linspace(t[0], t[-1], count)
    i = np.clip(np.searchsorted(t, at)-1, 0, len(t)-2)
    dt = (t[i+1]-t[i])[...,None]
    f = (at-t[i])[...,None]/dt
    return a[i]+(a[i+1]-a[i])*f*f*(3-2*f)+dt*f*(1-f)*((1-f)*tangents[i]-f*tangents[i+1])


def texture(name, colors):
    buf = io.BytesIO()
    Image.fromarray(np.clip(colors+.5, 0, 255).astype('uint8')).save(buf, 'PNG')
    IMAGES[name] = buf.getvalue()


def grid(name, p, color, uv=None, paint='Ink', seam=False, outline=None, flip=False):
    """Regular rows of vertices with optional wrap and a thin inverted-hull outline."""
    name = _group.get() or name
    h, w = p.shape[:2]
    dv = np.gradient(p, axis=0)
    du = np.gradient(p, axis=1)
    if seam:
        du[:, 0] = du[:, -1] = p[:, 1]-p[:, -2]
    normal = unit(np.cross(du, dv))
    indices = np.arange(w*h).reshape(h,w)[:-1,:-1].ravel()[:,None]
    tris = (indices + np.array([0, w, 1, 1, w, w+1])).reshape(-1,3)
    if flip:
        normal = -normal
        tris = tris[:, ::-1]
    if callable(color):
        color = color(normal)
    c = np.broadcast_to(rgb(color), p.shape).copy()
    if uv is None:
        uv = np.zeros((h,w,2))
    # Adjacent garment panels may be views of the same source array.
    PARTS[name][paint].append((p.copy(), normal, c, uv, tris))
    if outline:
        width, tint = outline
        offset = p + normal * np.asarray(width)[...,None]
        PARTS[name]['Contour'].append((offset, -normal, np.broadcast_to(rgb(tint), p.shape), uv, tris[:,::-1]))


def export(filename, morphs=None, transparent=()):
    blob = bytearray()
    root = dict(asset=dict(version='2.0', generator='Princess / silver hair study'),
                scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[],
                bufferViews=[], accessors=[], textures=[], images=[], samplers=[dict(
                    magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)],
                extensionsUsed=['KHR_materials_unlit'])

    def add(key, **obj):
        root[key].append(obj)
        return len(root[key])-1

    def buffer(data):
        while len(blob) % 4:
            blob.append(0)
        view = add('bufferViews', buffer=0, byteOffset=len(blob), byteLength=len(data))
        blob.extend(data)
        return view

    def acc(values, dtype, typ, **extra):
        a = np.asarray(values, dtype)
        return add('accessors', bufferView=buffer(a.tobytes()), count=len(a),
                   componentType={'f':5126,'B':5121,'H':5123,'I':5125}[dtype], type=typ, **extra)

    mats = {}
    # Each target shares the base vertex order, including linework.
    shapes = dict(morphs or {})
    for key in PARTS:
        if key.endswith(' (spread)'):
            base = key.removesuffix(' (spread)')
            shapes[base] = ('spread','fist') if base+' (fist)' in PARTS else ('spread',)
    variants = {name: [name+' ('+key+')' for key in keys] for name,keys in shapes.items()}
    hidden = {variant for group in variants.values() for variant in group}
    for name, groups in PARTS.items():
        if name in hidden:
            continue
        targets = variants.get(name,[])
        primitives = []
        for paint, surfaces in groups.items():
            if paint not in mats:
                pbr = dict(metallicFactor=0., roughnessFactor=1.)
                if paint in IMAGES:
                    mime = 'image/jpeg' if IMAGES[paint].startswith(b'\xff\xd8') else 'image/png'
                    img = add('images', name=paint, mimeType=mime, bufferView=buffer(IMAGES[paint]))
                    pbr['baseColorTexture'] = dict(index=add('textures', sampler=0, source=img))
                mats[paint] = add('materials', name=paint, pbrMetallicRoughness=pbr,
                                  extensions={'KHR_materials_unlit':{}})
                if paint in transparent:
                    root['materials'][mats[paint]]['alphaMode'] = 'BLEND'
            pts, normals, colors, uvs, faces = zip(*surfaces)
            def join(data, n=3):
                return np.concatenate([a.reshape(-1,n) for a in data])
            v = (join(pts)*SCALE).astype('f')
            n = join(normals)*np.sign(SCALE)
            c = np.clip(join(colors)/255, 0, 1)
            c = np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
            start = np.cumsum([0]+[p.shape[0]*p.shape[1] for p in pts])
            tri = np.concatenate([f+offset for f,offset in zip(faces,start)])
            assert np.isfinite(v).all() and np.isfinite(c).all()
            assert tri.min()>=0 and tri.max()<len(v) and np.allclose(np.linalg.norm(n,axis=1),1)
            attrs = dict(POSITION=acc(v,'f','VEC3',min=v.min(0).tolist(),max=v.max(0).tolist()),
                         NORMAL=acc(n,'f','VEC3'))
            if not np.all(c==1):
                # Byte RGBA keeps vertex attributes aligned.
                attrs['COLOR_0'] = acc(np.column_stack((c,np.ones(len(c))))*255+.5, 'B','VEC4',normalized=True)
            if paint in IMAGES:
                attrs['TEXCOORD_0'] = acc(join(uvs,2),'f','VEC2')
            primitives.append(dict(attributes=attrs,material=mats[paint],
                indices=acc(tri.ravel(),'H' if len(v)<65536 else 'I','SCALAR')))
            for target in targets:
                other = join([s[0] for s in PARTS[target][paint]])
                delta = (other*SCALE).astype('f') - v
                assert delta.shape==v.shape and np.isfinite(delta).all()
                primitives[-1].setdefault('targets',[]).append(dict(POSITION=acc(
                    delta,'f','VEC3',min=delta.min(0).tolist(),max=delta.max(0).tolist())))
            if targets and paint in IMAGES:
                # Vertical eye UV offsets let the lids slide over a stationary iris.
                base = join(uvs,2)
                offsets = [join([s[3] for s in PARTS[t][paint]],2)-base for t in targets]
                if any(np.any(d) for d in offsets):
                    assert len(offsets)==2 and all(np.allclose(d[:,0],0) for d in offsets)
                    attrs['TEXCOORD_1'] = acc(np.stack([d[:,1] for d in offsets],1),'f','VEC2')
        mesh = add('meshes', name=name,primitives=primitives)
        if targets:
            labels = ['Open palm' if k=='spread' else k for k in shapes[name]]
            root['meshes'][mesh].update(weights=[0.]*len(labels),extras=dict(targetNames=labels))
        root['scenes'][0]['nodes'].append(add('nodes',name=name,mesh=mesh))
    while len(blob)%4:
        blob.append(0)
    root['buffers'] = [dict(byteLength=len(blob))]
    if not root['textures']:
        for unused in ('textures','images','samplers'):
            del root[unused]
    desc = json.dumps(root,separators=(',',':')).encode()
    desc += b' '*(-len(desc)%4)
    with open(ROOT / filename, 'wb') as f:
        f.write(struct.pack('<4sIII4s', b'glTF',2,28+len(desc)+len(blob),len(desc),b'JSON'))
        f.write(desc)
        f.write(struct.pack('<I4s',len(blob),b'BIN\0'))
        f.write(blob)
    print(len(root['meshes']),'parts,',sum(len(s[-1]) for name,group in PARTS.items()
        if name not in hidden for surfaces in group.values() for s in surfaces),'triangles,', len(blob), 'bytes')
