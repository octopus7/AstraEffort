"""Load the scene and wardrobe assets, then render or save the assembled scene.
blender -b --factory-startup -P tools/salon.py -- OUTDIR portrait turn room final blend
"""
from pathlib import Path
import json
import math
import sys

import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
outdir,*flags = sys.argv[sys.argv.index('--')+1:]
source = (root/'catalog.js').read_text(encoding='utf-8')
catalog = json.JSONDecoder().raw_decode(source,source.index('{'))[0]
looks = {item['key']:item for item in catalog['suits']}
seasons = {item['key']:item for item in catalog['seasons']}
options = dict(arg.split('=',1) for arg in flags if '=' in arg)
flags = [arg for arg in flags if '=' not in arg]
active = options.get('suit','Aqua')
garden = options.get('season','Garden')
prefix = options.get('prefix','')
if 'blend' in flags and (options or 'winter' in flags):
    raise ValueError('The salon source file is reserved for the original four looks.')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6 if 'final' in flags else 2
scene.cycles.use_denoising = False
scene.cycles.transparent_max_bounces = 70
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_percentage = 100
scene.world = bpy.data.worlds.new('Sky')
scene.world.color = (.69,.78,.82)
bpy.context.preferences.filepaths.save_version = 0


def load(label, folder=root):
    target = scene.collection.children.get(label) or bpy.data.collections.new(label)
    scene.collection.children.link(target)
    previous = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(folder / (label+'.glb')))
    for ob in set(scene.objects)-previous:
        for c in list(ob.users_collection):
            c.objects.unlink(ob)
        target.objects.link(ob)
    return target


actor = load('Princess')
aqua = bpy.data.collections.new('Aqua')
scene.collection.children.link(aqua)
for ob in list(actor.objects):
    if ob.name.startswith(('17 ','18 ','19 ')):
        actor.objects.unlink(ob)
        aqua.objects.link(ob)
if 'winter' in flags:
    outfits = [load(k,root/'outfits') for k,v in looks.items() if v.get('winter')]
elif active!='Aqua':
    outfits = [load(active,root/'outfits')]
else:
    outfits = [aqua]+[load(label,root / 'outfits') for label in ['Rose','Meadow','Midnight']]
if aqua not in outfits:
    aqua.hide_render = True
scenery = [load('Architecture'),load('Furniture'),load(garden,root if garden=='Garden' else root/'seasons')]
indoors = {mat for group in scenery[:2] for ob in group.objects for mat in ob.data.materials}
bow = next(ob for ob in actor.objects if ob.name.startswith('10 '))
colors = bow.data.color_attributes[0].data
original = [tuple(v.color) for v in colors]


def select_look(label):
    for obj in actor.objects:
        if obj.name.startswith(('15 ','16 ')):
            obj.hide_render = looks[label].get('winter',False)
    ribbon = looks[label].get('ribbon')
    for point,(r,g,b,a) in zip(colors,original):
        point.color = [r+max(0,g-r)*k for k in ribbon]+[a] if ribbon else (r,g,b,a)


select_look(active)
for mat in bpy.data.materials:
    # The GLBs use single-sided unlit surfaces. Respect culling in Cycles.
    tree = mat.node_tree
    if tree is None:
        continue
    nodes,links = tree.nodes, tree.links
    emit = next(n for n in nodes if n.type=='EMISSION')
    transparent = next(n for n in nodes if n.type=='BSDF_TRANSPARENT')
    mix = next(n for n in nodes if n.type=='MIX_SHADER')
    if mat in indoors and garden!='Garden':
        tint = nodes.new('ShaderNodeMixRGB')
        tint.blend_type = 'MULTIPLY'
        tint.inputs[0].default_value = 1
        tint.inputs[2].default_value = (*seasons[garden]['light'],1)
        src = emit.inputs[0]
        if src.is_linked:
            links.new(src.links[0].from_socket,tint.inputs[1])
        else:
            tint.inputs[1].default_value = src.default_value
        links.new(tint.outputs[0],src)
    geo = nodes.new('ShaderNodeNewGeometry')
    geo.location = (-280,-440)
    links.new(geo.outputs['Backfacing'],mix.inputs[0])
    links.new(emit.outputs[0],mix.inputs[1])
    links.new(transparent.outputs[0],mix.inputs[2])
    mat.use_backface_culling = True

bpy.ops.object.camera_add()
camera = scene.camera = bpy.context.object
camera.data.clip_start = .01
camera.data.clip_end = 100
camera.data.sensor_fit = 'HORIZONTAL'
camera.data.sensor_width = 36


def shot(view):
    room = view in ['room','empty','wide']
    for group in scenery:
        group.hide_render = not room
    actor.hide_render = view=='empty'
    for group in outfits:
        group.hide_render = view=='empty' or group.name!=active
    if room:
        camera.data.type = 'PERSP'
        camera.location = (0,-1.72,1.055)
        camera.rotation_euler = (math.pi/2,0,0)
        camera.data.lens = 36*1050/1360
        if view=='wide':
            camera.location = (0,-2.6,.86)
            camera.data.lens = 36*823/1360
        w,h = 1360,765
    else:
        angle = math.radians(dict(portrait=0,turn=45,back=180,side=90,other=-47)[view])
        camera.data.type = 'ORTHO'
        camera.data.ortho_scale = 1.66
        camera.location = (3*math.sin(angle),-3*math.cos(angle),.78)
        camera.rotation_euler = (math.pi/2,0,angle)
        camera.data.sensor_fit = 'AUTO'
        w,h = 660,1320
    if room:
        camera.data.sensor_fit = 'HORIZONTAL'
    scale = 2 if 'final' in flags else 1
    scene.render.resolution_x,scene.render.resolution_y = w*scale,h*scale
    scene.render.filepath = str(Path(outdir) / (prefix+view+'.png'))


def wardrobe_proofs():
    # Offline equivalents of the renderer's isolated clothing cards and the fitting pose.
    shot('portrait')
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    for group in outfits:
        select_look(group.name)
        for other in outfits:
            other.hide_render = other!=group
        actor.hide_render = True
        for ob in group.objects:
            ob.hide_render = '| Footwear' in ob.name or '| Accessory' in ob.name
        points = [ob.matrix_world @ Vector(p) for ob in group.objects if not ob.hide_render for p in ob.bound_box]
        xmin,xmax = min(p.x for p in points),max(p.x for p in points)
        zmin,zmax = min(p.z for p in points),max(p.z for p in points)
        camera.data.type = 'ORTHO'
        camera.location = ((xmin+xmax)/2,-3,(zmin+zmax)/2)
        camera.data.ortho_scale = max(xmax-xmin,zmax-zmin)/.95
        scene.render.resolution_x = scene.render.resolution_y = 384
        scene.render.filepath = str(Path(outdir)/(group.name+'Icon.png'))
        bpy.ops.render.render(write_still=True)
        for ob in group.objects:
            ob.hide_render = False
        actor.hide_render = False
        camera.location = (0,-2.55,.745)
        camera.data.type = 'PERSP'
        camera.data.sensor_fit = 'VERTICAL'
        camera.data.sensor_height = 24
        camera.data.lens = 24*2.55/1.83
        scene.render.resolution_x,scene.render.resolution_y = 880,1320
        scene.render.filepath = str(Path(outdir)/(group.name+'Model.png'))
        bpy.ops.render.render(write_still=True)
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = 'RGB'


for view in flags:
    if view=='wardrobe':
        wardrobe_proofs()
    elif view not in ['final','blend','winter']:
        shot(view)
        bpy.ops.render.render(write_still=True)
if 'blend' in flags:
    shot('room')
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = next(iter(actor.objects))
    scene.render.filepath = '//render/'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space = area.spaces.active
            space.overlay.show_overlays = False
            space.region_3d.view_perspective = 'CAMERA'
            space.region_3d.view_camera_zoom = 5.
            space.shading.type = 'MATERIAL'
    for group in outfits:
        group.hide_render = False
        bpy.context.view_layer.layer_collection.children[group.name].exclude = group!=aqua
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'PrincessSalon.blend'),compress=True)
