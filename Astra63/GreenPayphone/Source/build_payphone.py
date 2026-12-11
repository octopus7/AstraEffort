"""Build the complete working model in a clean Blender 4.5 background session."""
from pathlib import Path
import math
import sys
import time

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parent
OUT = ROOT/'Renders'
sys.path.insert(0,str(SOURCE))
import workshop
import finishes
import housing
import receiver
import door
import electrics
import coin

START = time.monotonic()


def note(*args):
    print('PAYPHONE',round(time.monotonic()-START,2),*args,flush=True)


def point_at(obj, xyz):
    obj.rotation_euler = (Vector(xyz)-obj.location).to_track_quat('-Z','Y').to_euler()


def add_camera(collection,name,loc,target,lens):
    cam = bpy.data.cameras.new(name)
    obj = bpy.data.objects.new(name,cam)
    collection.objects.link(obj)
    obj.location = loc
    point_at(obj,target)
    cam.sensor_fit = 'VERTICAL'
    cam.sensor_height = 36
    cam.lens = lens
    cam.clip_start = .02
    cam.clip_end = 200
    cam.passepartout_alpha = 1
    return obj


def stage(scene,mats):
    studio = workshop.group('90  |  Stone wall and lights',scene.collection)
    wall = workshop.Workshop(studio,None,mats)
    wall.box('Limestone • station wall',(0,1.795,2.4),(38,.28,27),'stone')
    def lamp(name,loc,target,energy,size,color,height=None):
        data = bpy.data.lights.new(name,'AREA')
        data.energy = energy
        data.color = color
        data.size = size
        if height:
            data.shape = 'RECTANGLE'
            data.size_y = height
        ob = bpy.data.objects.new(name,data)
        studio.objects.link(ob)
        ob.location = loc
        point_at(ob,target)
    lamp('Window • high left',(-5.8,-5.5,8.1),(-.57,.2,2.3),940,2.15,(1,.859,.697),3.7)
    lamp('Fill • platform',(5.8,-4.7,4.85),(.19,.08,2.35),300,2.6,(.787,.884,1),5.8)
    lamp('Reflection • jamb',(-7.1,-4.1,3.8),(-.7,-.3,3.1),132,.38,(1,.98,.95),3.7)
    lamp('Door bounce',(-2,-6.5,.64),(-1.4,.18,1.75),143,3.65,(1,.916,.819),2.75)
    lamp('Skylight • edge',(-2,.34,8.85),(-.6,-.22,2.7),248,3.15,(.92,.98,1),1.35)
    scene.world = bpy.data.worlds.new('Arcade')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes['Background']
    bg.inputs[0].default_value = (.63,.68,.79,1)
    bg.inputs[1].default_value = .28
    cams = workshop.group('91  |  Cameras',scene.collection)
    return {
        'Exterior':add_camera(cams,'01   Exterior   /   4 x 5',(5.05,-26,7.43),(-.04,.05,2.041),135),
        'Service':add_camera(cams,'02   Service   /   1 x 1',(.1,-22.4,5.22),(-1.535,-.51,2.365),91),
        'Mechanism':add_camera(cams,'03   Mechanism   /   4 x 5',(-.69,-19,3.79),(-.008,.763,2.499),135),
        'Film':add_camera(cams,'04   Hood and service door   /   1 x 1',(-.40,-23.42,5.3),(-1.49,-.51,2.32),93),
    }


def key_hinge(obj,axis,a,b,deg):
    for f,d in ((a,0),(b,deg)):
        obj.rotation_euler[axis] = math.radians(d)
        obj.keyframe_insert('rotation_euler',index=axis,frame=f,group='Hinge')
    for curve in obj.animation_data.action.fcurves:
        for key in curve.keyframe_points:
            key.interpolation = 'BEZIER'
            key.handle_left_type = key.handle_right_type = 'AUTO_CLAMPED'


def configure(scene):
    scene.name = '관리번호 82-0417  |  Green payphone'
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = .1
    scene.unit_settings.length_unit = 'CENTIMETERS'
    scene.render.engine = 'CYCLES'
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 3
    scene.cycles.sample_clamp_indirect = 3
    scene.cycles.use_denoising = True
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = .022
    scene.cycles.adaptive_min_samples = 4
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'OPTIX'
        prefs.refresh_devices()
        for d in prefs.devices:
            d.use = d.type == 'OPTIX'
        if any(d.use for d in prefs.devices):
            scene.cycles.device = 'GPU'
            scene.cycles.denoiser = 'OPTIX'
            note('OptiX enabled')
    except Exception as exc:
        note('CPU renderer',exc)
    scene.render.use_persistent_data = True
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 96
    scene.render.film_transparent = False
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = -.06
    for f,title in ((1,'Closed'),(4,'Canopy lift'),(28,'Door release'),(89,'Inspection')):
        scene.timeline_markers.new(title,frame=f)
    bpy.context.preferences.filepaths.save_version = 0


def assembly(scene,mats):
    main = workshop.group('00  |  공중전화   •   82-0417',scene.collection)
    root = workshop.pivot('PAYPHONE   |   Wall mount',(0,0,0),main)
    root['Inventory'] = '82-0417'
    root['Motion'] = 'Wall mounted. Only the hood hinge and the left door hinge rotate.'
    cabinet = workshop.group('01  |  Wall cabinet',main)
    lid = workshop.group('02  |  Lifting hood',main)
    panel = workshop.group('03  |  Service door',main)
    hinge = workshop.pivot('Door   |   Left hinge',(-1.84,.055,1.91),panel,root)
    cap = workshop.pivot('Canopy   |   Rear hinge',(0,1.402,5.057),lid,root)
    case = workshop.Workshop(cabinet,root,mats)
    hood = workshop.Workshop(lid,cap,mats)
    sheet = workshop.Workshop(workshop.group('03a   Casting and coin return',panel),hinge,mats)
    buttons = workshop.Workshop(workshop.group('03b   Placards and keys',panel),hinge,mats)
    hook = workshop.Workshop(workshop.group('03c   Receiver and steel cord',panel),hinge,mats)
    back = workshop.Workshop(workshop.group('03d   Contacts and switchgear',panel),hinge,mats)
    housing.case(case,sheet)
    housing.canopy(hood,case)
    housing.placards(buttons)
    housing.keypad(buttons)
    housing.fixings(sheet)
    receiver.build(hook)
    door.build(back)
    note('Case assembled')
    coin.build(workshop.Workshop(workshop.group('04  |  Selector and cash box',main),root,mats))
    note('Selector assembled')
    electrics.build(workshop.Workshop(workshop.group('05  |  Ringer and circuitry',main),root,mats))
    note('Circuitry assembled')
    key_hinge(cap,0,4,28,-34)
    key_hinge(hinge,2,28,89,-149)
    scene.frame_set(1)
    return main,root,cap,hinge


SHOTS = [('Exterior',1,1600,2000),('Service',96,2048,2048),('Mechanism',96,1600,2000)]


def render_stills(scene,cams,draft):
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.compression = 22
    scene.render.resolution_percentage = 39 if draft else 100
    scene.cycles.samples = 8 if draft else 48
    if not draft and scene.cycles.device=='GPU':
        scene.cycles.denoiser = 'OPENIMAGEDENOISE'
        scene.cycles.denoising_use_gpu = True
    for shot,f,w,h in SHOTS+([('Film',56,1824,1824)] if draft else []):
        scene.render.resolution_x,scene.render.resolution_y = w,h
        scene.camera = cams[shot]
        scene.frame_set(f)
        file = ('.test_' if draft else 'GreenPayphone_') + shot + '.png'
        scene.render.filepath = str(OUT/file)
        note('Rendering',file)
        bpy.ops.render.render(write_still=True)
        note('Saved',file)


def film_setup(scene,cams):
    scene.camera = cams['Film']
    scene.frame_set(1)
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = scene.render.resolution_y = 1200
    scene.cycles.samples = 14
    scene.render.image_settings.file_format='FFMPEG'
    scene.render.ffmpeg.format='MPEG4'
    scene.render.ffmpeg.codec='H264'
    scene.render.ffmpeg.constant_rate_factor='HIGH'
    scene.render.ffmpeg.ffmpeg_preset='GOOD'
    scene.render.filepath = '//Renders/GreenPayphone_RoofAndDoorOpening_4s.mp4'
    scene.render.use_file_extension = True
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.overlay.show_overlays = False
                space.shading.type = 'SOLID'
                space.shading.color_type='MATERIAL'
                space.shading.show_cavity=True
                space.region_3d.view_perspective = 'CAMERA'
                space.region_3d.view_camera_zoom = 12
                space.clip_end=200
    bpy.context.view_layer.update()


def main():
    args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    draft = '--draft' in args
    OUT.mkdir(exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    configure(scene)
    mats = finishes.palette(ROOT)
    note('Textures packed')
    model,root,cap,hinge = assembly(scene,mats)
    cams = stage(scene,mats)
    film_setup(scene,cams)
    note('Model',len(model.all_objects),'parts')
    if not draft:
        import projection
        projection.bake(ROOT,scene,mats,note)
        film_setup(scene,cams)
        bpy.ops.outliner.orphans_purge(do_recursive=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'GreenPayphone.blend'),compress=True,relative_remap=False)
        note('Blend saved')
    if '--model-only' not in args:
        render_stills(scene,cams,draft)
    note('Complete')


if __name__=='__main__':
    main()
