"""Scenery primitives. Right-handed metres, +Z up and camera facing +Y."""
import numpy as np

from mesh import grid, rgb, unit

SUN = unit(np.array([.38, .29, .88]))


def surface(name, points, color, *, uv=None, paint='Ink', flip=False, twoside=False):
    xyz = np.asarray(points, dtype=float)
    p = xyz[..., [0,2,1]] * [1/.000418,-1/.000418,-1/.000418]
    c = rgb(color)
    if uv is not None:
        uv = np.asarray(uv, dtype=float)
    grid(name, p, c, uv, paint, flip=not flip)
    if twoside:
        # Separate surfaces by 0.4 mm so Cycles rays do not hit coincident polygons.
        n = unit(np.cross(np.gradient(p,axis=1), np.gradient(p,axis=0)))
        inner = p + n * (-.96 if flip else .96)
        grid(name, inner, c, uv, paint, flip=flip)


def shade(color, n):
    f = (np.clip(n @ SUN, -1,1) + 1)*.5
    return np.clip(rgb(color) * (.73+.38*f[...,None]) + np.array([1,0,0])*f[...,None],0,255)


def box(name, center, size, color, yaw=0):
    c,s = np.cos(yaw),np.sin(yaw)
    basis = np.array([[c,s,0],[-s,c,0],[0,0,1.]])
    axes = basis * (np.asarray(size)/2).reshape(3,1)
    for i in range(3):
        for k in [-1,1]:
            origin = np.asarray(center)+k*axes[i]
            u,v = axes[(i+1)%3]*k,axes[(i+2)%3]
            surface(name,[[origin-u-v,origin+u-v],[origin-u+v,origin+u+v]],
                    shade(color,k*basis[i]))


def revolve(name, base, axis, profile, color, sides, close=True):
    w = unit(np.asarray(axis,float))
    u = unit(np.cross([0.,1,0] if abs(w[1])<.9 else [0.,0,1],w))
    v = np.cross(w,u)
    curve = np.array(profile,float)
    if close:
        curve = np.vstack(([curve[0,0],0],curve,[curve[-1,0],0]))
    z,r = curve.T
    r = np.maximum(.000001,r)
    phi = np.linspace(0,np.pi*2,sides+1)[:,None]
    radial = u*np.cos(phi) + v*np.sin(phi)
    pos = np.asarray(base)+z[:,None,None]*w+r[:,None,None]*radial
    normals = unit(np.gradient(z)[:,None,None]*radial-np.gradient(r)[:,None,None]*w)
    surface(name,pos,shade(color,normals))


def rod(name,start,end,radius,color,sides=10,top=None):
    d = np.subtract(end,start)
    height = np.linalg.norm(d)
    if height>1e-8:
        revolve(name,start,d,[(0,radius),(height,radius if top is None else top)],color,sides)


def lathe(name,base,profile,color,sides=16):
    revolve(name,base,[0,0,1],profile,color,sides)


def ball(name,center,radii,color,segments=12,rings=8):
    phi,theta = np.meshgrid(np.linspace(0,np.pi*2,segments+1),
                            np.linspace(-1.5705,1.5705,rings+1))
    n = np.stack([np.cos(phi)*np.cos(theta),np.sin(phi)*np.cos(theta),np.sin(theta)],-1)
    surface(name,np.asarray(center)+radii*n,shade(color,n))
