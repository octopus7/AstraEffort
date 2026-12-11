"""Texture-map the transparent production painting onto animated triangle meshes."""

import math

import numpy as np
from PIL import Image, ImageDraw


SIZE = 512
SUPERSAMPLE = 1.5


class PaintedPart:
    def __init__(self, atlas, outline, spacing, shadow=False):
        mask = Image.new('L', atlas.size)
        ImageDraw.Draw(mask).polygon(outline, fill=255)
        x0, y0, x1, y1 = mask.getbbox()
        self.origin = np.array([x0, y0])
        pixels = np.asarray(atlas.crop((x0, y0, x1, y1))).copy()
        a = np.asarray(mask.crop((x0, y0, x1, y1)))/255
        opacity = np.rint(np.clip((pixels[:, :, 3].astype(float)-4)/245, 0, 1)*255*a)
        pixels[:, :, 3] = opacity.astype(np.uint8)
        if shadow:
            pixels[:, :, :3] = np.rint(pixels[:, :, :3]*[.87, .87, .91]+[5, 5, 7]).clip(0, 255)
        self.image = Image.fromarray(pixels)
        self.texels = np.asarray(self.image.convert('RGBa')).astype(np.float32)
        height, width = opacity.shape
        u = np.linspace(0, width-1, max(2, 1+math.ceil(width/spacing)))
        v = np.linspace(0, height-1, max(2, 1+math.ceil(height/spacing)))
        self.uv = np.column_stack([a.ravel() for a in np.meshgrid(u, v)])
        self.source = self.uv+self.origin
        self.faces = []
        for j in range(len(v)-1):
            for i in range(len(u)-1):
                region = opacity[int(v[j]):math.ceil(v[j+1])+1, int(u[i]):math.ceil(u[i+1])+1]
                if region.any():
                    a = j*len(u)+i
                    b, c, d = a+1, a+len(u), a+len(u)+1
                    self.faces += [(a, b, c), (b, d, c)]

    def render(self, shape):
        dest = shape(self.source)*SUPERSAMPLE
        limits = np.ceil(dest.max(axis=0)).astype(int)+2
        origin = np.floor(dest.min(axis=0)).astype(int)-1
        target_side = round(SIZE*SUPERSAMPLE)
        origin = np.maximum(0, origin)
        limits = np.minimum(target_side, limits)
        w, h = limits-origin
        dest -= origin
        dst = np.zeros((h, w, 4), np.uint8)
        sh, sw = self.texels.shape[:2]
        for face in self.faces:
            triangle = list(face)
            p, q, r = dest[triangle]
            x0, y0 = np.maximum(0, np.floor(np.minimum(np.minimum(p, q), r)).astype(int))
            x1, y1 = np.minimum([w-1, h-1], np.ceil(np.maximum(np.maximum(p, q), r)).astype(int))
            if x0>x1 or y0>y1:
                continue
            a, b = q-p, r-p
            det = a[0]*b[1]-b[0]*a[1]
            if abs(det)<.00001:
                continue
            yy, xx = np.mgrid[y0:y1+1, x0:x1+1]
            dx, dy = xx+.5-p[0], yy+.5-p[1]
            s, t = (dx*b[1]-dy*b[0])/det, (dy*a[0]-dx*a[1])/det
            hit = (s>=-1e-6)&(t>=-1e-6)&(s+t<=1.000001)
            if not np.any(hit):
                continue
            na, nb, nc = self.uv[triangle]
            lookup = na + s[hit, None]*(nb-na) + t[hit, None]*(nc-na)
            u, v = lookup.T
            iu, iv = np.clip(u.astype(int), 0, sw-2), np.clip(v.astype(int), 0, sh-2)
            du, dv = (u-iu)[:, None], (v-iv)[:, None]
            top = self.texels[iv, iu]*(1-du)+self.texels[iv, iu+1]*du
            bottom = self.texels[iv+1, iu]*(1-du)+self.texels[iv+1, iu+1]*du
            dst[yy[hit], xx[hit]] = np.clip(top+(bottom-top)*dv+.5, 0, 255)
        # Downsample straight RGBA after premultiplied texture filtering.
        tile = Image.fromarray(dst, 'RGBa').convert('RGBA')
        canvas = Image.new('RGBA', (target_side, target_side))
        canvas.paste(tile, tuple(origin))
        return canvas.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def rect(x0,y0,x1,y1):
    return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
