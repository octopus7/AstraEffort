"""Inspect and optionally save the model using background Blender 5.

blender -b --factory-startup -t 4 -P tools/hero/inspect_model.py -- --save
"""
from pathlib import Path
from struct import Struct
import sys
import bpy
import math
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
MODEL = 'elf' if '--elf' in sys.argv else 'hero'
OUT = ROOT/'target'/MODEL
OUT.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
if not bpy.app.background:
    raise RuntimeError("Use a blank background Blender process.")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Display the decoded runtime vertex colors as lit paint.
mat = bpy.data.materials.new("Summer enamel")
if bpy.app.version < (5, 0, 0):
    mat.use_nodes = True
tree = mat.node_tree
vcol = tree.nodes.new('ShaderNodeVertexColor')
vcol.layer_name = 'Color'
vcol.location = (-450, 50)
bsdf = tree.nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value = .83
bsdf.inputs['Specular IOR Level'].default_value = .12
tree.links.new(vcol.outputs['Color'], bsdf.inputs['Base Color'])


def z_up(p):
    return np.stack([p[..., 0], -p[..., 2], p[..., 1]], axis=-1)


def read_mesh():
    header = Struct('<4sI')
    part = Struct('<24s3fII')
    parts = {}
    with (ROOT/'assets'/f'{MODEL}.mesh').open('rb') as f:
        magic, count = header.unpack(f.read(header.size))
        assert magic == b'RMG1' and count == 19
        for _ in range(count):
            name, px, py, pz, nv, ni = part.unpack(f.read(part.size))
            name = name.rstrip(b'\0').decode()
            assert name not in parts
            pivot = z_up(np.array((px, py, pz)))
            v = np.frombuffer(f.read(nv*28), dtype=[('p', '<3f4'), ('n', '<3f4'), ('c', '4u1')])
            faces = np.frombuffer(f.read(ni*4), dtype='<u4').reshape(-1, 3)
            assert faces.max() < nv and np.allclose(np.linalg.norm(v['n'], axis=1), 1, atol=1e-5)
            mesh = bpy.data.meshes.new(name)
            mesh.from_pydata((z_up(v['p'])-pivot).tolist(), [], faces.tolist())
            mesh.update()
            assert not mesh.validate(verbose=True)
            mesh.shade_smooth()
            mesh.normals_split_custom_set_from_vertices(z_up(v['n']).tolist())
            col = mesh.color_attributes.new(name='Color', type='BYTE_COLOR', domain='POINT')
            col.data.foreach_set('color_srgb', (v['c']/255.).astype('f').ravel())
            mesh.materials.append(mat)
            obj = bpy.data.objects.new(name, mesh)
            scene.collection.objects.link(obj)
            obj.location = pivot
            parts[name] = obj
        assert not f.read()
    parent = {'hair': 'head', 'head': 'body'}
    if MODEL == 'elf':
        # Local-space attachment. The game supplies the animated grip.
        parent['crescent'] = 'hand_l'
        parts['crescent'].location = (-.313, .049, .60)
        parts['crescent'].rotation_euler.z = .96
    else:
        parent['shield'] = 'fore_l'
    for side in ('_l', '_r'):
        for child, par in [('hand', 'fore'), ('fore', 'arm'), ('shin', 'thigh'), ('foot', 'shin')]:
            parent[child+side] = par+side
        parent['arm'+side] = 'body'
    objs = {key: obj.location.copy() for key, obj in parts.items()}
    for name, par in parent.items():
        parts[name].parent = parts[par]
        parts[name].location = objs[name]-objs[par]
    return parts


def render(parts):
    source = bpy.data.collections.new('Apprentice')
    scene.collection.children.link(source)
    for obj in parts.values():
        source.objects.link(obj)
        scene.collection.objects.unlink(obj)
    # Games use +Y up, −Z forward. Blender looks from +Y for a frontal view.
    for i, angle in enumerate([0, math.radians(67), math.pi]):
        inst = bpy.data.objects.new("View", None)
        inst.instance_type = 'COLLECTION'
        inst.instance_collection = source
        inst.location.x = 1.02*(1-i)
        inst.rotation_euler.z = angle
        scene.collection.objects.link(inst)
    scene.collection.children.unlink(source)
    cam = bpy.data.cameras.new('Orthographic inspection')
    cam.type = 'ORTHO'
    cam.ortho_scale = 3.06
    obj = bpy.data.objects.new('Camera', cam)
    obj.location = (0, 5, .75)
    obj.rotation_euler = (math.pi/2, 0, math.pi)
    scene.collection.objects.link(obj)
    scene.camera = obj
    light = bpy.data.lights.new('Sun', type='SUN')
    light.energy = 1.72
    light.angle = .5
    sun = bpy.data.objects.new('Sun', light)
    sun.rotation_euler = Vector((-.5, -.68, -.87)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(sun)
    scene.world = bpy.data.worlds.new('Studio')
    if bpy.app.version < (5, 0, 0):
        scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (.76, .8, .9, 1)
    bg.inputs[1].default_value = .84
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 6
    scene.cycles.max_bounces = 2
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = 'Standard'
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1024
    scene.render.filepath = str(OUT/'turnaround.png')
    bpy.ops.render.render(write_still=True)


parts = read_mesh()
if '--save' in sys.argv:
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.shading.color_type = 'VERTEX'
                space.region_3d.view_location = (0, 0, .75)
                space.region_3d.view_distance = 2.35
                space.region_3d.view_rotation = Vector((.46, -1, -.08)).to_track_quat('-Z', 'Y')
                space.region_3d.view_perspective = 'ORTHO'
    bpy.context.preferences.filepaths.save_version = 0
    bpy.context.preferences.filepaths.file_preview_type = 'NONE'
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets'/f'{MODEL}.blend'), compress=True)
if '--skip-render' not in sys.argv:
    render(parts)
