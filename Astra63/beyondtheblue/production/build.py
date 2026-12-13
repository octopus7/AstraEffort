"""Rebuild the 60s scene assembly. No rendering is started by this script.
Blender 5.2 -b --factory-startup --python-exit-code 1 -P production/build.py -- /path/to/new.blend
"""
import bpy,sys,os,csv,json,time
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
TEX=HERE/'textures'
arg=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
file=Path(arg[0]).resolve() if arg else ROOT/'Beyond the Blue.blend'
parts=set(arg[1:])
if not arg and file.exists():
    raise FileExistsError('Supply a new file name after -- to keep the existing edit.')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.edit.use_global_undo=False
def use(name):
    src=HERE/(name+'.py')
    exec(compile(src.read_text(encoding='utf-8-sig'),str(src),'exec'),globals())
sets=[]
edit={}
for row in list(csv.reader((HERE/'edit60.csv').open(encoding='utf-8-sig')))[1:]:
    edit[int(row[1][2:])]=dict(name=row[2],frames=list(map(int,row[6:8])),direction=row[8])
use('lib')
master=bpy.context.scene
master.name='00  |  Beyond the Blue   •   60s'
settings(master)
standard()
use('finishes')
for name in ['people','mechanics','orbit','ship','lift','plaza','farm']:
    if name in ('people','mechanics') or not parts or name in parts:
        R.seed(34012)
        use(name)
        if name=='people':
            use('hands')
            use('wardrobe')
for m in bpy.data.materials:
    if m.node_tree:arrange(m.node_tree)
seq=master.sequence_editor_create()
master.frame_start=1;master.frame_end=1440
for i,sh in edit.items():
    if 'scene' not in sh:continue
    a,b=sh['frames'];sc=sh['scene']
    st=seq.strips.new_scene(sh['cam'].name,sc,2,sc.frame_start)
    st.scene_camera=sh['cam'];st.scene_input='CAMERA';st.use_float=True
    st.frame_final_start=a;st.frame_final_end=b+1
    st.color_tag='COLOR_%02d'%(sets.index(sc)%9+1)
    if st.frame_final_start!=a or st.frame_final_end!=b+1:raise RuntimeError(sh)
    master.timeline_markers.new(sh['cam'].name,frame=a)
    sh['cam']['Direction']=sh['direction']
if not parts:
    assert len(seq.strips)==21
    snd=seq.strips.new_sound('Temporary score & foley   /   48 kHz',str(HERE/'temp60.wav'),1,1)
    snd.volume=1.28
    assert snd.frame_final_duration==1440,snd.frame_final_duration
for s in sets:
    s.frame_set(s.frame_start)
    s.use_fake_user=True
master.frame_set(1)
# The edit lives in the master. Open the featured 3D set in camera view on load.
if sets:
    selected=next((s for s in sets if s.name.startswith('05 ')),sets[0])
    bpy.context.window.scene=selected
    selected.frame_set(782 if selected.name.startswith('05 ') else selected.frame_start)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.camera=selected.camera;space.use_local_camera=False
                space.region_3d.view_perspective='CAMERA'
                space.overlay.show_overlays=False
                space.shading.color_type='MATERIAL';space.clip_end=3500
guide=bpy.data.texts.new('START HERE | Beyond the Blue')
guide.write("BLENDER 5.2   /   24 fps   /   1280 x 544\n00 = complete 60 second edit (Sequencer) with camera overrides + temporary audio.\nChoose a numbered 3D set in the scene menu to inspect the animated shots.\n\n")
for n,v in edit.items():
    if 'cam' in v:guide.write(f"{v['frames'][0]:04d}   {v['cam'].name}   |   {v['scene'].name}\n")
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
print('SAVED',file,'sets:',len(sets),'objects:',len(bpy.data.objects),flush=True)
