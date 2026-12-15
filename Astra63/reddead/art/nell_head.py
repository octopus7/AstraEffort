"""Blender 5.2 background build. In the reddead directory run:
blender -b --factory-startup --python-exit-code 1 -P art/nell_head.py -- low.glb high.glb
An optional --preview flag makes a quick bake in .cache/portrait only.
"""
import sys
import json
from pathlib import Path
from time import perf_counter
import bpy
from mathutils import Matrix, Quaternion
from math import pi

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'art'))
import nell_uv
from nell_bake import bake
from portrait import surface, export


def import_mesh(src):
    bpy.ops.import_scene.gltf(filepath=str(src),merge_vertices=False)
    obj,=[x for x in bpy.context.selected_objects if x.type=='MESH']
    assert obj.matrix_world.is_identity
    return obj


def smooth(lo,hi,t):
    t=min(1,max(0,(t-lo)/(hi-lo)))
    return t*t*(3-2*t)


def rig_head(obj):
    # Work in the same metre-scale bind pose as art/person.py. The neck is
    # attached to Chest just below the scarf. In the game these three bones
    # are resolved by name on the existing courier skeleton.
    mesh=obj.data
    groups={name:obj.vertex_groups.new(name=name) for name in ('Chest','Head','Jaw')}
    mesh.transform(Matrix(((-.23,0,0,-.000018),(0,-.23,0,.069),
                           (0,0,.23,1.484),(0,0,0,1))))
    mesh.update()
    obj.shape_key_add(name='Basis')
    blink=obj.shape_key_add(name='Blink')
    blink.value=0.0
    for v in mesh.vertices:
        x,y,z=v.co
        h=(z-1.484)/.23
        u=abs(x)/.23
        front=(y-.069)/.23
        chest=(1-smooth(1.458,1.511,z))*(1-smooth(.039,.083,y))
        jaw=(1-smooth(.197,.221,h)) * smooth(.019,.085,y)*(1-smooth(.13,.25,u))
        jaw*=1.-chest
        for name,w in [('Chest',chest),('Jaw',jaw),('Head',1-chest-jaw)]:
            if w>0:
                groups[name].add([v.index],w,'REPLACE')
        # Compress the exposed cornea while sliding each lid over its arc.
        # Bake this in the shape key so shadows move with the eyelashes.
        s=(u-.14)/.079
        if abs(s)<1.25 and .428<h<.56 and front>-.01:
            t=min(1.,max(-1.,s))
            arc=max(0.,1.-t*t)
            top=.489+.008*t+.036*arc
            lower=.487+.008*t-.012*arc
            close=.487+.008*t-.007*arc
            if h>=top:
                offset=(close-top)*(1-smooth(top,.56,h))
            elif h<=lower:
                offset=(close-lower)*smooth(.428,lower,h)
            else:
                offset=(close-h)*.994
            strength=(1-smooth(.87,1.22,abs(s)))*smooth(-.01,.022,front)
            blink.data[v.index].co.z+=.23*strength*offset
            blink.data[v.index].co.y+=.0018*strength*arc*(1.-smooth(.014,.049,abs(h-.5)))
    arm=bpy.data.armatures.new('NellPortraitRig')
    rig=bpy.data.objects.new('NellPortraitRig',arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    parent=None
    for name,y,z in [('Chest',0,1.225),('Head',.016,1.507),('Jaw',.035,1.532)]:
        bone=arm.edit_bones.new(name)
        bone.head=(0,y,z)
        bone.tail=(0,y+.06,z)
        if parent:
            bone.parent=parent
        parent=bone
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.parent=rig
    obj.modifiers.new('Courier','ARMATURE').object=rig
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.color_type='TEXTURE'
            space.region_3d.view_location=(0,.025,1.58)
            space.region_3d.view_distance=.48
            space.region_3d.view_rotation=Quaternion((0,0,1),pi-.34) @ Quaternion((1,0,0),1.53)


def deliver(obj,folder,res,preview):
    # Save a self-contained Blender source, excluding the imported GLBs.
    for other in list(bpy.data.objects):
        if other!=obj:
            bpy.data.objects.remove(other,do_unlink=True)
    bpy.data.orphans_purge(do_recursive=True)
    surface(obj,folder,res,'Nell',dict(base='Nell_BaseColor.png',normal='Nell_NormalGL.png',orm='Nell_ORM.png'))
    rig_head(obj)
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    blend=(folder if preview else ROOT/'source-art')/'nell-head.blend'
    bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
    web=folder if preview else ROOT/'public'/'models'
    export(web/'nell-head.glb',folder/'Nell.glb',95)


def build():
    start=perf_counter()
    args=sys.argv[sys.argv.index('--')+1:]
    preview='--preview' in args
    folder=ROOT/'.cache'/'portrait'/('draft' if preview else 'bake')
    folder.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    low,high=map(import_mesh,args[:2])
    report={'low':len(low.data.polygons),'high':len(high.data.polygons)}
    assert report==dict(low=22569,high=497548), 'Expected the low and high Nell models, in that order'
    report['highToLow']=nell_uv.register(low.data,high.data).tolist()
    bm=nell_uv.prepare(low.data,high.data)
    nell_uv.seams(bm)
    mesh=bpy.data.meshes.new('Nell • Portrait')
    bm.to_mesh(mesh)
    bm.free()
    low.data=mesh
    low.name='Nell'
    bpy.ops.object.select_all(action='DESELECT')
    low.select_set(True)
    bpy.context.view_layer.objects.active=low
    nell_uv.unwrap(low)
    report.update(triangles=len(mesh.polygons),points=len(mesh.vertices),
                  seamEdges=sum(e.use_seam for e in mesh.edges))
    if '--use-maps' not in args:
        opts=dict(resolution=768,aa=1,samples=4) if preview else {}
        report['bake']=bake(mesh,high.data,folder,**opts)
    else:
        report['bake']=json.loads((folder/'stats.json').read_text())['bake']
    report['seconds']=perf_counter()-start
    if '--use-maps' not in args:
        (folder/'stats.json').write_text(json.dumps(report,indent=2)+'\n')
    deliver(low,folder,report['bake']['size'],preview)

if __name__=='__main__':
    build()
