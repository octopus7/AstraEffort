"""Open the assembled project in Blender 5.2 in background mode to check the edit.
This is read-only. No frames are rendered.
"""
import bpy, csv, math
from pathlib import Path
m=next(s for s in bpy.data.scenes if s.name.startswith('00 '))
entries=sorted((s for s in m.sequence_editor.strips if s.type=='SCENE'),key=lambda s:s.frame_final_start)
audio=[s for s in m.sequence_editor.strips if s.type=='SOUND']
with (Path(__file__).resolve().parent/'edit60.csv').open(encoding='utf-8-sig') as src:
    cuts=list(csv.reader(src))[1:]
assert len(cuts)==len(entries)==len(m.timeline_markers)==21
assert len(bpy.data.scenes)==14
assert m.frame_start==1 and m.frame_end==1440
assert len(audio)==1 and audio[0].frame_final_start==1 and audio[0].frame_final_end==1441
assert audio[0].sound.packed_file
assert all(im.packed_file for im in bpy.data.images if im.source=='FILE')
print('OPEN',bpy.context.scene.name,bpy.context.scene.frame_current, 'PACKED', [i.name for i in bpy.data.images if i.packed_file], audio[0].sound.name,flush=True)
for sc in bpy.data.scenes:
    rr=sc.render
    assert (rr.fps,rr.fps_base,rr.resolution_x,rr.resolution_y,rr.resolution_percentage)==(24,1,1280,544,100)
    assert rr.use_motion_blur and sc.cycles.device=='GPU' and sc.cycles.use_denoising
    assert abs(sc.cycles.adaptive_threshold-.012)<1e-5 and sc.cycles.use_adaptive_sampling
expected=1
for row,st in zip(cuts,entries):
    name=row[1]
    a,b=map(int,row[6:8])
    sc=st.scene
    print(name,sc.name,a,b,'strip',st.frame_start,st.frame_offset_start,st.frame_final_start,st.frame_final_end,'cap',sc.cycles.samples,flush=True)
    assert st.scene_camera.name.startswith(name) and st.scene_input=='CAMERA'
    assert a==expected==st.frame_final_start and b+1==st.frame_final_end
    assert st.frame_start==sc.frame_start and st.frame_offset_start==a-sc.frame_start
    assert sc.frame_start<=a and sc.frame_end>=b and not st.mute
    bpy.context.window.scene=sc
    for frame in [a,(a+b)//2,b]:
        sc.frame_set(frame)
        assert sc.camera==st.scene_camera, (name,frame,sc.camera.name)
        assert all(math.isfinite(t) for row in sc.camera.matrix_world for t in row)
        assert not sc.camera.hide_render
        if name=='SH09':
            hinges=[o for o in sc.objects if o.name.startswith('Safety bar | hinge')]
            assert len(hinges)==3 and all(abs(o.rotation_euler.x)<.001 for o in hinges)
    expected=b+1
assert expected==1441
print('PASS | 21 consecutive camera strips, 13 sets, 63 camera checks, packed sound & images, 1440 frames @ 24 fps')


from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
def set_at(shot):
    sc=next(e.scene for e in entries if e.scene_camera.name.startswith(shot))
    bpy.context.window.scene=sc
    return sc
sc=set_at('SH11')
car=next(o for o in sc.objects if o.name.startswith('Climber  |  ribbon carriage'))
travel=[]
for f in range(481,577):
    sc.frame_set(f)
    c=sc.camera
    p=world_to_camera_view(sc,c,car.matrix_world.translation)
    assert .38<p.x<.62 and .28<p.y<.72 and p.z>5,(f,p)
    travel.append((c.matrix_world.to_quaternion()@Vector((0,0,-1))).z)
assert travel[0]<-.85 and travel[-1]>.83
assert all(a<=b+.001 for a,b in zip(travel,travel[1:]))
print('PASS | 96 ascent camera samples. Forward Z',travel[0],travel[-1])
sc=set_at('SH22')
heads=[o for o in sc.objects if o.name.startswith('Berth   /   sliding pressure lock')]
assert len(heads)==3
for f in range(1213,1257):
    sc.frame_set(f)
    for h in heads:
        arms=sorted([o for o in h.parent.children if o.name.startswith('Articulated passage')],key=lambda o:o.name)
        assert len(arms)==2
        for arm,target in zip(arms,[arms[1],h]):
            end=arm.matrix_world@Vector((0,0,2.86))
            assert (end-target.matrix_world.translation).length<.001,(f,arm.name)
        if f==1256:assert abs(h.location.z+4.113)<.01
print('PASS | docking links meet throughout 44 frames, all three berths folded')
sc=set_at('SH09')
for i in range(3):
    f=358+i*5
    m=bpy.data.materials['Car status | %02d'%(i+1)]
    sc.frame_set(f-1);assert m.diffuse_color[0]>m.diffuse_color[1]
    sc.frame_set(f);assert m.diffuse_color[0]<m.diffuse_color[1]
print('PASS | restraint indicator changes at frames 358, 363 and 368')

def shot_gesture(sc):
    hand=next(o for o in sc.objects if o.name.startswith('Noah   /   left hand'))
    slip=next(o for o in sc.objects if o.name.startswith('C03   /   perforated stub'))
    assert slip.parent.parent==hand.parent
    return hand,slip
a=set_at('SH03')
van_hand,van_stub=shot_gesture(a)
for frame in (109,140,168):
    a.frame_set(frame)
    for part in (van_hand,van_stub):
        assert not part.hide_render and not part.hide_viewport,(frame,part.name)
b=set_at('SH17')
insert,stub=shot_gesture(b)
assert insert.data==van_hand.data and stub.data==van_stub.data
assert len(insert.data.vertices)>100000
b.frame_set(840)
assert insert.hide_render and stub.hide_render
for frame in (841,860,889,912):
    b.frame_set(frame)
    assert not insert.hide_render and not stub.hide_render
    assert not insert.hide_viewport and not stub.hide_viewport
    for point in stub.bound_box:
        coord=world_to_camera_view(b,b.camera,stub.matrix_world@Vector(point))
        assert 0<coord.x<1 and 0<coord.y<1,(frame,coord)
# The paper is 230 microns thick, centred on local y=0.
tips=[v.co.y for v in insert.data.vertices if v.co.x*v.co.x+v.co.z*v.co.z<.004**2]
for sign in (-1,1):
    pad=min(y*sign for y in tips if y*sign>0)
    assert .00011<=pad<.00032,pad
print('PASS | SH03 and SH17 share hand and ticket. Both pads contact paper. Insert isolated from plaza.')
a=set_at('SH09')
for frame in (384,405,456,480):
    a.frame_set(frame)
    grips=[o for o in a.objects if o.name.startswith('Travellers  /  close grip')]
    assert len(grips)==6
    for grip in grips:
        q=grip.matrix_world.translation
        err=min((q-Vector((x+d,-.489,.781))).length for d in (-.19,.19) for x in (-.793,0,.793))
        assert err<.001,(grip.name,frame,err)
print('PASS | all six closed hands centred on the handles at four samples after lock-in')


