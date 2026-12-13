"""Review only. One still per SH number. Use --half for 640x272."""
import bpy,sys,os,time,json
from pathlib import Path
samples={1:31,3:140,4:210,6:254,9:405,10:456,11:518,12:607,16:782,17:889,19:1006,21:1176,22:1230,23:1326}
args=sys.argv[sys.argv.index('--')+1:]
dest=Path(args[0]);dest.mkdir(parents=True,exist_ok=True)
quality=int(args[1])
half='--half' in args[2:]
ids=list(dict.fromkeys(int(a) for a in args[2:] if a!='--half'))
assert ids and all(n in samples for n in ids)
dev=bpy.context.preferences.addons['cycles'].preferences
dev.compute_device_type='OPTIX';dev.refresh_devices()
for d in dev.devices:d.use=d.type=='OPTIX' and '4060' in d.name
active=[d.name for d in dev.devices if d.use]
assert active, 'No RTX 4060 on OptiX'
print('DEVICES',active,flush=True)
master=next(s for s in bpy.data.scenes if s.name.startswith('00 '))
for n in ids:
    start=time.perf_counter()
    f=samples[n]
    st=next(st for st in master.sequence_editor.strips if st.type=='SCENE' and st.frame_final_start<=f<st.frame_final_end)
    sc=st.scene
    bpy.context.window.scene=sc
    sc.frame_set(f)
    assert sc.camera==st.scene_camera and sc.camera.name.startswith(f'SH{n:02d}'),sc.camera.name
    sc.render.resolution_percentage=50 if half else 100
    sc.render.use_motion_blur=quality==0 or quality>=32
    if quality:sc.cycles.samples=quality
    sc.cycles.adaptive_threshold=.012 if quality==0 or quality>=96 else .026
    sc.cycles.device='GPU'
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB';sc.render.image_settings.color_depth='8'
    sc.render.filepath=str(dest/f'SH{n:02d}_F{f:04d}.png')
    bpy.ops.render.render(write_still=True,scene=sc.name)
    rec=dict(scene=sc.name,frame=f,device=active,backend='OPTIX',camera=sc.camera.name,resolution=[sc.render.resolution_x*sc.render.resolution_percentage//100,sc.render.resolution_y*sc.render.resolution_percentage//100],max_samples=sc.cycles.samples,threshold=sc.cycles.adaptive_threshold,shutter_blur=sc.render.use_motion_blur,seconds=round(time.perf_counter()-start,3),file=Path(sc.render.filepath).name)
    print('STILL',json.dumps(rec,ensure_ascii=False),flush=True)
    with (dest/'timing.jsonl').open('a',encoding='utf8') as stream:stream.write(json.dumps(rec,ensure_ascii=False)+'\n')
