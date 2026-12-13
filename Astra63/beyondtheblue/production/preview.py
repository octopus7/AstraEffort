"""Build a camera-bound, single-scene Solid playback copy for Spacebar review.
Run from the 60-second project using Blender 5.2 -b and -P production/preview.py.
No render operation or external playback handler is needed.
"""
import sys
from pathlib import Path
import bpy as b
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
dst=(Path(args[0]).resolve() if args else Path(__file__).resolve().parents[1]/'output/preview/Beyond the Blue - Motion Preview.blend')
if dst==Path(b.data.filepath) or dst.exists():
    raise FileExistsError('Supply a fresh preview .blend path after --')
dst.parent.mkdir(exist_ok=True,parents=True)
b.context.preferences.filepaths.save_version=0
b.context.preferences.edit.use_global_undo=False
m=next(s for s in b.data.scenes if s.name.startswith('00 '))
b.context.window.scene=m
m.name='Play   |   Beyond the Blue    •    60s'
seq=m.sequence_editor
seq.use_prefetch=False
cuts=sorted([s for s in seq.strips if s.type=='SCENE'],key=lambda st:st.frame_final_start)
ranges=[]
for st in cuts:
    a,z=st.frame_final_start,st.frame_final_end-1
    mark=next(x for x in m.timeline_markers if x.frame==a)
    mark.camera=st.scene_camera
    mark.camera.data.passepartout_alpha=1
    mark.camera.data.show_passepartout=True
    ranges.append((a,z,mark.camera,st.scene.name))
    seq.strips.remove(st)
assert len(ranges)==21 and len(seq.strips)==1 and seq.strips[0].sound.packed_file
m.camera=ranges[0][2]
m.sync_mode='AUDIO_SYNC'
m.render.engine='BLENDER_WORKBENCH'
m.render.use_motion_blur=False
m.render.use_compositing=False
m.render.use_sequencer=True
m.render.filepath='//PreviewOnly/'
m.render.image_settings.file_format='PNG'
m.display.viewport_aa='FXAA'
m.view_settings.view_transform='Standard'
m.view_settings.look='None'
m.use_audio=True
m.audio_volume=.78
m.frame_start=1
m.frame_end=1440
srcs=[s for s in b.data.scenes if s!=m]
# Leave the original project and original VSE completely untouched on disk.
def visible_keys(o,first,last):
    if o.type in {'EMPTY','CAMERA'}:return
    fixed_hidden=o.hide_viewport and not (o.animation_data and o.animation_data.action)
    if o.type=='LIGHT' or fixed_hidden or o.display_type=='WIRE' or (o.active_material and o.active_material.name.startswith(('Ozone ','Borosilicate','Structural laminated'))):
        o.hide_viewport=True
        return
    events={1:True,first:False,last+1:True}
    if o.animation_data and o.animation_data.action:
        act=o.animation_data.action
        for layer in act.layers:
            for strip in layer.strips:
                for group in strip.channelbags:
                    for curve in group.fcurves:
                        if curve.data_path=='hide_render':
                            for k in curve.keyframe_points:
                                f=int(k.co[0])
                                if first<=f<=last:events[f]=bool(k.co[1])
    for f,hidden in sorted(events.items()):
        o.hide_viewport=hidden
        o.keyframe_insert(data_path='hide_viewport',frame=f)
for s in srcs:
    root=b.data.collections.new(s.name)
    m.collection.children.link(root)
    for c in list(s.collection.children):root.children.link(c)
    for o in list(s.objects):
        if o.type=='MESH':
            for mod in o.modifiers:
                if mod.type=='SUBSURF':mod.show_viewport=False
            if o.name.startswith('Earth  |  terrain'):
                mat=o.active_material
                n=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE')
                if n.image.name=='pacific.png':
                    layer=o.data.uv_layers.active
                    ox,oy=(.448,.94) if s.name.startswith('04B') else (.48,.72)
                    for loop in o.data.loops:
                        x,y,_=o.data.vertices[loop.vertex_index].co
                        layer.data[loop.index].uv=(x*.0056+ox,y*.0056+oy)
        if o.type=='CURVE' and o.name.startswith('Groom'):
            o.data.bevel_resolution=0
        visible_keys(o,s.frame_start,s.frame_end)
for mat in b.data.materials:
    if not mat.node_tree:continue
    for n in mat.node_tree.nodes:
        if n.type=='TEX_IMAGE' and n.image:
            if n.image.name!='surfaces.png':mat.node_tree.nodes.active=n
            else:mat.node_tree.nodes.active=next(k for k in mat.node_tree.nodes if k.type=='BSDF_PRINCIPLED')
    for k,c in [('Enamel',(.85,.42,.047)),('Cladding',(.61,.63,.64)),('General store',(.38,.19,.08)),('Dressed cedar',(.16,.065,.02)),('Bentonite',(.58,.33,.18))]:
        if mat.name.startswith(k):mat.diffuse_color=(*c,1)
print('LINKED',len(m.objects),len(ranges),flush=True)
for s in srcs:b.data.scenes.remove(s)
guide=b.data.texts.get('START HERE | Beyond the Blue')
if guide:
    guide.clear()
    guide.write('VIEWPORT PLAYBACK   |   Space to play, Shift + Left to restart.\nSolid colors, simplified glass and skies. Use the main file for Cycles and editing.\n')
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.use_local_camera=False
        sp.camera=m.camera
        sp.region_3d.view_perspective='CAMERA'
        sp.region_3d.view_camera_zoom=22
        sp.region_3d.view_camera_offset=(0,0)
        sp.overlay.show_overlays=False
        sp.show_gizmo=False
        sp.show_region_toolbar=False
        sp.show_region_ui=False
        sp.clip_end=3500
        sh=sp.shading
        sh.type='SOLID'
        sh.light='STUDIO'
        sh.color_type='TEXTURE'
        sh.background_type='VIEWPORT'
        sh.background_color=(.002,.005,.012)
        sh.show_object_outline=False
        sh.show_cavity=True
        sh.cavity_type='SCREEN'
        sh.curvature_ridge_factor=.37
        sh.curvature_valley_factor=.68
        sh.show_specular_highlight=True
    elif area.type=='DOPESHEET_EDITOR':
        region=next((r for r in area.regions if r.type=='WINDOW'),None)
        if region:
            with b.context.temp_override(area=area,region=region):
                if b.ops.action.view_all.poll():b.ops.action.view_all()
b.context.workspace.name='Preview   |   Space'
m.frame_set(1)
print('AUDIO',seq.strips[0].sound.name,'FRAME',m.frame_current,'CAMERA',m.camera.name,flush=True)
assert all(cam.name in m.objects for a,z,cam,sc in ranges)
assert b.context.scene==m and m.camera==ranges[0][2]
b.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
print('PREVIEW',str(dst),flush=True)
