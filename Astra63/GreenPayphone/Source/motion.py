"""Run after opening the saved blend. Check every sample before rendering frames."""
from pathlib import Path
import sys
import time

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree


def get(prefix):
    return next(obj for obj in bpy.context.scene.objects if obj.name.startswith(prefix))


def geometry(objects, graph):
    verts,polys = [],[]
    for obj in objects:
        ob = obj.evaluated_get(graph)
        me = ob.data
        i = len(verts)
        verts.extend(ob.matrix_world @ v.co for v in me.vertices)
        polys.extend([i+k for k in p.vertices] for p in me.polygons)
    return verts,polys


def tree(data,matrix):
    vertices,polygons = data
    return BVHTree.FromPolygons([matrix @ v for v in vertices],polygons,epsilon=1.e-5)


def verify(scene):
    scene.frame_set(1)
    dg = bpy.context.evaluated_depsgraph_get()
    lid = get('Canopy   |')
    hinge = get('Door   |')
    root = get('PAYPHONE   |')
    camera = scene.camera
    bodies = (root,lid,hinge)
    inv = {k:k.matrix_world.inverted() for k in bodies}
    geometry_bounds = {}
    for k in bodies:
        corners = [tuple(o.matrix_world @ type(o.location)(v))+(1.,) for o in k.children
                   if o.type=='MESH' for v in o.bound_box]
        geometry_bounds[k] = np.array(corners).T
    hood = geometry([get('Canopy • chipped')],dg)
    panel = geometry([get('Front casting'),get('Pressing • return'),get('Ivory vitreous')],dg)
    cabinet = geometry([get('Stove enamel'),get('Enclosure • back')],dg)
    wall = tree(cabinet,root.matrix_world @ inv[root])
    cam = camera.matrix_world.copy()
    view = camera.calc_matrix_camera(dg,x=1200,y=1200) @ cam.inverted()
    low,high=np.ones(2),np.zeros(2)
    hits,drift = {},[]
    def collision(key,a,b):
        ov=a.overlap(b)
        if ov:
            hits.setdefault(key,[]).append(scene.frame_current)
    for frame in range(1,97):
        scene.frame_set(frame)
        if root.matrix_world != inv[root].inverted() or camera.matrix_world != cam:
            drift.append(frame)
        tr = {k:k.matrix_world @ inv[k] for k in bodies}
        canopy = tree(hood,tr[lid])
        front = tree(panel,tr[hinge])
        collision('hood to service door',canopy,front)
        collision('hood to fixed cabinet',canopy,wall)
        collision('door to fixed cabinet',front,wall)
        for k in bodies:
            coords = np.array(view @ tr[k]) @ geometry_bounds[k]
            ndc = .5+.5*(coords[:2]/coords[3])
            low = np.minimum(low,ndc.min(axis=1))
            high = np.maximum(high,ndc.max(axis=1))
    scene.frame_set(1)
    packed = [i for i in bpy.data.images if i.source=='FILE' and i.packed_file]
    print('PAYPHONE verified frames 1 to 96 | camera and cabinet drift',drift,flush=True)
    print('PAYPHONE projected bounds',low,high,flush=True)
    print('PAYPHONE collision frames',hits,flush=True)
    print('PAYPHONE packed textures',[(i.name,tuple(i.size)) for i in packed],flush=True)
    print('PAYPHONE mesh parts',len([o for o in scene.objects if o.type=='MESH' and o.parent]),flush=True)
    if hits or drift or min(low)<0 or max(high)>1 or len(packed)!=7:
        raise ValueError('Opening check failed')


def sequence(scene):
    out = Path(bpy.data.filepath).parent/'Renders'/'.frames'
    out.mkdir(exist_ok=True)
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode='RGB'
    scene.render.image_settings.compression=10
    scene.render.filepath=str(out/'frame_')
    scene.render.use_overwrite=False
    scene.render.use_persistent_data=True
    scene.cycles.max_bounces=4
    scene.cycles.glossy_bounces=2
    scene.cycles.adaptive_threshold=.049
    scene.cycles.adaptive_min_samples=4
    scene.cycles.use_animated_seed=False
    prefs=bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for d in prefs.devices:
        d.use=d.type=='OPTIX'
    if any(d.use for d in prefs.devices):
        scene.cycles.device='GPU'
        scene.cycles.denoiser='OPTIX'
    else:
        scene.cycles.device='CPU'
        scene.cycles.denoiser='OPENIMAGEDENOISE'
    start=time.monotonic()
    def saved(scene,*args):
        print('PAYPHONE frame',scene.frame_current,'time',round(time.monotonic()-start,1),flush=True)
    bpy.app.handlers.render_write.append(saved)
    bpy.ops.render.render(animation=True)
    bpy.app.handlers.render_write.remove(saved)


if __name__=='__main__':
    verify(bpy.context.scene)
    if '--render' in sys.argv:
        sequence(bpy.context.scene)
