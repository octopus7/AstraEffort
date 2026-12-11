"""Import the game file into a clean Blender scene. Render with Cycles on CPU.
blender -b --factory-startup -t 6 -P tools/studio.py -- OUTPUT_DIR front turn profile back
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
outdir, *views = sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root / 'PrincessHead.glb'))

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8 if 'final' in views else 2
scene.cycles.use_denoising = False
scene.cycles.transparent_max_bounces = 32
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_percentage = 100
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'CENTIMETERS'
scene.world = bpy.data.worlds.new('Studio')
scene.world.color = (.76,.81,.86)
for mat in bpy.data.materials:
    # Cycles needs an explicit shader for glTF's single-sided surfaces.
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    geo = nodes.new('ShaderNodeNewGeometry')
    geo.location = (-350,-440)
    mix = nodes.new('ShaderNodeMixShader')
    mix.location = (270,210)
    output = next(n for n in nodes if n.type == 'OUTPUT_MATERIAL')
    output.location = (500,210)
    links.new(geo.outputs['Backfacing'],mix.inputs[0])
    links.new(next(n for n in nodes if n.type=='EMISSION').outputs[0],mix.inputs[1])
    links.new(next(n for n in nodes if n.type=='BSDF_TRANSPARENT').outputs[0],mix.inputs[2])
    links.new(mix.outputs[0],output.inputs['Surface'])
    for node in list(nodes):
        if (node.type=='MIX_SHADER' and node!=mix) or node.type=='LIGHT_PATH':
            nodes.remove(node)
    mat.use_backface_culling = True

bpy.ops.object.camera_add()
cam = scene.camera = bpy.context.object
cam.data.type = 'ORTHO'
cam.data.clip_start = .01
cam.data.clip_end = 10
shots = dict(front=(0,0,161,1180,960,1080), close=(0,0,-60,697,780,780),
             turn=(39,4,131,1120,900,1080), profile=(90,0,131,1120,900,1080),
             left=(-50,2,131,1120,900,1080), back=(180,0,131,1120,900,1080),
             high=(25,50,20,1120,900,1080), low=(-30,-28,75,1120,900,1080))
for label in views:
    if label not in shots:
        continue
    yaw, pitch, level, span, width, height = shots[label]
    yaw,pitch = math.radians(yaw),math.radians(pitch)
    target = Vector((0,0,-.000418*level))
    offset = Vector((math.sin(yaw)*math.cos(pitch),-math.cos(yaw)*math.cos(pitch),math.sin(pitch)))
    cam.location = target + offset
    cam.rotation_euler = (-offset).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale = span*.000418
    size = 2 if 'final' in views else 1
    scene.render.resolution_x = width*size
    scene.render.resolution_y = height*size
    scene.render.filepath = str(Path(outdir) / (label+'.png'))
    bpy.ops.render.render(write_still=True)
if 'blend' in views:
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = bpy.data.objects['01 • Face']
    scene.render.filepath = '//render/'
    scene.render.resolution_x = 960
    scene.render.resolution_y = 1080
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space = area.spaces.active
            space.overlay.show_overlays = False
            space.region_3d.view_distance = .59
            space.region_3d.view_location = (0,0,-.054)
            space.region_3d.view_rotation = (2**-.5,2**-.5,0,0)
            space.region_3d.view_perspective = 'ORTHO'
            space.shading.type = 'MATERIAL'
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(root / 'PrincessHead.blend'),compress=True)

if 'sheet' in views:
    # Render the same imported meshes three times with linked data, only in the preview.
    from mathutils import Matrix
    scene.render.film_transparent = False
    world = scene.world
    if not world.node_tree:
        world.use_nodes = True
    tree = world.node_tree
    tex = tree.nodes.new('ShaderNodeTexCoord')
    dist = tree.nodes.new('ShaderNodeVectorMath')
    dist.operation = 'DISTANCE'
    dist.inputs[1].default_value = (.40,.82,0.)
    tree.links.new(tex.outputs['Window'],dist.inputs[0])
    grad = tree.nodes.new('ShaderNodeValToRGB')
    grad.color_ramp.elements[0].color = (.49,.659,.641,1)
    grad.color_ramp.elements[1].color = (.113,.198,.26,1)
    tree.links.new(dist.outputs['Value'],grad.inputs[0])
    tree.links.new(grad.outputs[0],tree.nodes.get('Background').inputs[0])
    scene.render.resolution_x = 2700 if 'final' in views else 1500
    scene.render.resolution_y = 1080 if 'final' in views else 600
    cam.data.ortho_scale = 2970*.000418
    cam.location = (0,-1,-.000418*161)
    cam.rotation_euler = (math.pi/2,0,0)
    meshes = [o for o in scene.objects if o.type=='MESH']
    for o in meshes:
        base = o.matrix_world.copy()
        for angle,spacing in [(40,0),(180,.408)]:
            dup = o.copy()
            scene.collection.objects.link(dup)
            dup.matrix_world = Matrix.Translation((spacing,0,0)) @ Matrix.Rotation(math.radians(-angle),4,'Z') @ base
        o.matrix_world = Matrix.Translation((-.408,0,0)) @ base
    scene.render.filepath = str(Path(outdir) / 'PrincessHead.png')
    bpy.ops.render.render(write_still=True)
