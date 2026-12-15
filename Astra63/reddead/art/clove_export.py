"""Build the editable, rigged Clove head and the embedded web asset.

Run after clove_bake.py:
  blender -b --factory-startup -t 6 -P art/clove_export.py
Optionally pass -- 1024 to preview the matching smaller test bake.
"""
import sys
from pathlib import Path
import numpy as np
import bpy

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'art'))
from clove_bake import read, FIT, ORIGIN, CACHE
from portrait import surface, export
from equine import smooth, bell


def rig_head(obj):
    # The two main pivots match the original skeleton; the pinnae, eyes and
    # nostril wings have their own centres in this retopology.
    points={'neck':((0,1.36,-.56),None),'head':((0,1.907,-1.116),'neck')}
    arm=bpy.data.armatures.new('CloveHeadRig')
    rig=bpy.data.objects.new('CloveHeadRig',arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for sign,side in [(-1,'L'),(1,'R')]:
        points['ear'+side]=((sign*.100,2.013,-1.176),'head')
        points['lid'+side]=((sign*.113,1.859,-1.308),'head')
        points['nose'+side]=((sign*.056,1.531,-1.541),'head')
    for name,((x,y,z),parent) in points.items():
        b=arm.edit_bones.new(name)
        b.head=(x,-z,y)
        b.tail=(x,-z,y+.068)
        if parent: b.parent=arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.parent=rig
    mod=obj.modifiers.new('Clove head motion','ARMATURE')
    mod.object=rig
    groups={k:obj.vertex_groups.new(name=k) for k in points}
    native=(read(obj.data.vertices,'co',3)-ORIGIN)@np.linalg.inv(FIT.T)
    for v,(x,y,z) in zip(obj.data.vertices,native):
        a=abs(x)
        side='L' if x>0 else 'R'
        back=-v.co.y
        h=v.co.z
        ear=smooth(.807,.914,z)*smooth(.06,.102,a)*(1.-smooth(.196,.279,y))
        # Lids follow a shallow arc rising toward the outside of the eye.
        eyelid=(1.-smooth(1.,2.8,((z-.634-.12*(y+.011))/.033)**2+
                           ((y+.003)/.070)**2))*smooth(.089,.131,a)
        # The eyeball backs are hidden in the socket. Their lower and upper
        # surfaces must not bulge through the lids during a full blink.
        nose=bell((z-.182)/.086,(y+.341)/.084)*smooth(.011,.058,a)
        neck=1.-smooth(.954,1.16,-back+.12*(h-1.845))
        weights={'neck':neck,'ear'+side:ear,'nose'+side:nose,'lid'+side:eyelid}
        weights={k:v for k,v in weights.items() if v>.0001}
        s=sum(weights.values())
        if s<1.: weights['head']=1.-s
        for key,f in weights.items():
            groups[key].add([v.index],f/max(1.,s),'REPLACE')
    bpy.context.view_layer.objects.active=obj


def run():
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    size=int(args[0]) if args else 4096
    bake=CACHE/str(size)
    bpy.ops.wm.open_mainfile(filepath=str(bake/'head.blend'))
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    obj=bpy.data.objects['CloveHead']
    # Discard the GLB's empty 'world' wrapper before parenting the mesh.
    assert obj.matrix_world.is_identity
    obj.parent=None
    for other in list(bpy.data.objects):
        if other!=obj:
            bpy.data.objects.remove(other,do_unlink=True)
    bpy.data.orphans_purge(do_recursive=True)
    surface(obj,bake,size,'Clove',{k:'clove-'+k+'.png' for k in ('base','normal','orm')})
    obj.active_material.name='Clove coat'
    rig_head(obj)
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            space=a.spaces.active
            space.shading.color_type='TEXTURE'
            space.region_3d.view_distance=1.08
            space.region_3d.view_location=(0,1.295,1.77)
    folder=ROOT/'source-art' if size==4096 else bake
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/'clove-head.blend'),compress=True)
    web=ROOT/'public'/'models' if size==4096 else bake
    export(web/'clove-head.glb',bake/'Clove.glb')


if __name__=='__main__':
    run()
