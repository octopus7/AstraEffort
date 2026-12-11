"""Render front, three-quarter and reverse views of a modular outfit in Blender."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

root = Path(__file__).resolve().parents[1]
name, output, *flags = sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6 if 'final' in flags else 2
scene.cycles.use_denoising = False
scene.cycles.transparent_max_bounces = 48
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_percentage = 100
scene.world = bpy.data.worlds.new('Fitting room')
scene.world.color = (.22,.31,.34)
bpy.ops.import_scene.gltf(filepath=str(root / 'Princess.glb'))
if name!='Aqua':
    for obj in list(scene.objects):
        if obj.name.startswith(('17 ','18 ','19 ')):
            bpy.data.objects.remove(obj,do_unlink=True)
    bpy.ops.import_scene.gltf(filepath=str(root / 'outfits' / (name+'.glb')))
for mat in bpy.data.materials:
    if not mat.users:
        continue
    nodes,links = mat.node_tree.nodes,mat.node_tree.links
    shader = next(n for n in nodes if n.type=='MIX_SHADER')
    links.new(nodes.new('ShaderNodeNewGeometry').outputs['Backfacing'],shader.inputs[0])
    links.new(next(n for n in nodes if n.type=='EMISSION').outputs[0],shader.inputs[1])
    links.new(next(n for n in nodes if n.type=='BSDF_TRANSPARENT').outputs[0],shader.inputs[2])
    mat.use_backface_culling = True
for obj in list(scene.objects):
    base = obj.matrix_world.copy()
    for angle,dx in [(42,0),(180,1.04)]:
        other = obj.copy()
        scene.collection.objects.link(other)
        other.matrix_world = Matrix.Translation((dx,0,0)) @ Matrix.Rotation(math.radians(-angle),4,'Z') @ base
    obj.matrix_world = Matrix.Translation((-1.04,0,0)) @ base
bpy.ops.object.camera_add()
camera = scene.camera = bpy.context.object
camera.location = (0,-3,.76)
camera.rotation_euler = (math.pi/2,0,0)
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 3.12
scene.render.resolution_x = 3120 if 'final' in flags else 2080
scene.render.resolution_y = 1644 if 'final' in flags else 1096
scene.render.filepath = str(Path(output)/(name+'.png'))
bpy.ops.render.render(write_still=True)
