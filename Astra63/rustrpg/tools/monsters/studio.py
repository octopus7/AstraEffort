"""Build an editable Blender scene from the three verified RMG1 assets.

Run in an isolated Blender process with --background --factory-startup.
"""
import sys
from pathlib import Path
import bpy
from mathutils import Vector

sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from preview import inspect
from shapes import BASE, np


def parent_part(name):
    if name=='body':
        return None
    if name=='head':
        return 'body'
    bone,side=name.split('_')
    parent={'arm':'body','fore':'arm','hand':'fore','thigh':None,'shin':'thigh','foot':'shin'}[bone]
    if parent in {None,'body'}:
        return parent
    return parent+'_'+side


def coords(vec):
    # +Y up and -Z forward in game, +Z up and -Y forward in Blender.
    return vec[..., [0,2,1]]*[-1,1,1]


def create_actor(name, x, shader):
    parts=inspect(name)
    coll=bpy.data.collections.new(name.title())
    bpy.context.scene.collection.children.link(coll)
    root=bpy.data.objects.new(name,None)
    root.location=(x,0,0)
    root.empty_display_type='PLAIN_AXES'
    root.empty_display_size=.16
    coll.objects.link(root)
    objects={None:root}
    offsets={None:np.zeros(3)}
    for key,pivot,vertices,triangles in parts:
        parent=parent_part(key)
        offsets[key]=coords(pivot)
        local=coords(vertices['p'])-offsets[key]
        smooth=coords(vertices['n'])
        mesh=bpy.data.meshes.new(f'{name}.{key}')
        mesh.from_pydata(local.tolist(),[],triangles.tolist())
        mesh.update()
        assert not mesh.validate(),mesh.name
        mesh.shade_smooth()
        mesh.normals_split_custom_set_from_vertices(smooth.tolist())
        attr=mesh.color_attributes.new('Paint','BYTE_COLOR','POINT')
        attr.data.foreach_set('color_srgb',(vertices['c'].astype('f')/255.).flatten())
        mesh.color_attributes.active_color=attr
        mesh.materials.append(shader)
        obj=bpy.data.objects.new(mesh.name,mesh)
        obj.parent=objects[parent]
        obj.location=offsets[key]-offsets[parent]
        obj['rmg_part']=key
        obj['rmg_pivot_m']=pivot.tolist()
        coll.objects.link(obj)
        objects[key]=obj
    assert len(objects)==15


def create_studio():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.name='Meadow | Monsters'
    scene.unit_settings.system='METRIC'
    scene.view_settings.view_transform='Standard'
    shader=bpy.data.materials.new('Paint | sRGB vertex colors')
    if not shader.node_tree:
        shader.use_nodes=True
    group=shader.node_tree
    principled=group.nodes.get('Principled BSDF')
    principled.inputs['Roughness'].default_value=.72
    colors=group.nodes.new('ShaderNodeVertexColor')
    colors.layer_name='Paint'
    colors.location=(-500,160)
    group.links.new(colors.outputs['Color'],principled.inputs['Base Color'])
    for name,x in [('goblin',-3.55),('ogre',-1.57),('golem',2.42)]:
        create_actor(name,x,shader)

    studio=bpy.data.collections.new('Studio')
    scene.collection.children.link(studio)
    scene.world=bpy.data.worlds.new('Light grey')
    if not scene.world.node_tree:
        scene.world.use_nodes=True
    sky=scene.world.node_tree.nodes.get('Background')
    sky.inputs['Color'].default_value=(.75,.81,.96,1.)
    sky.inputs['Strength'].default_value=.61
    floor=bpy.data.meshes.new('Studio floor')
    floor.from_pydata([(-200,-200,-.001),(200,-200,-.001),(200,200,-.001),(-200,200,-.001)],[],[(0,1,2,3)])
    ground=bpy.data.objects.new('Studio floor',floor)
    studio.objects.link(ground)
    ground.hide_set(True)
    ground_mat=bpy.data.materials.new('Studio paper')
    ground_mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.77,.77,.74,1.)
    floor.materials.append(ground_mat)
    center=Vector((.4,0,1.92))
    for i,(loc,energy) in enumerate([((-4,-5,8),670),((4,-2,4),170),((4,4,6),545)]):
        lamp=bpy.data.lights.new('Softbox','AREA')
        lamp.energy=energy
        lamp.shape='DISK'
        lamp.size=5
        obj=bpy.data.objects.new(f'Light.{i}',lamp)
        studio.objects.link(obj)
        obj.location=loc
        obj.rotation_euler=(center-obj.location).to_track_quat('-Z','Y').to_euler()
        obj.hide_set(True)
    cam=bpy.data.cameras.new('Orthographic')
    cam.type='ORTHO'
    cam.ortho_scale=10.05
    obj=bpy.data.objects.new('Lineup',cam)
    studio.objects.link(obj)
    obj.location=(.4,-25,4.42)
    obj.rotation_euler=(center-obj.location).to_track_quat('-Z','Y').to_euler()
    obj.hide_set(True)
    scene.camera=obj
    scene.render.resolution_x=1800
    scene.render.resolution_y=900
    scene.render.resolution_percentage=100
    scene.render.engine='CYCLES'
    scene.cycles.samples=12
    scene.cycles.use_denoising=True
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':
                continue
            sp=area.spaces.active
            sp.shading.type='SOLID'
            sp.shading.color_type='VERTEX'
            sp.shading.light='STUDIO'
            sp.shading.show_cavity=True
            sp.shading.cavity_type='BOTH'
            sp.region_3d.view_perspective='ORTHO'
            sp.region_3d.view_rotation=obj.rotation_euler.to_quaternion()
            sp.region_3d.view_distance=7.3
            sp.region_3d.view_location=center
            sp.overlay.show_overlays=False
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'assets'/'monsters.blend'),compress=True)
    if '--preview' in sys.argv:
        scene.render.filepath=str(BASE/'target'/'monsters'/'lineup.png')
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    create_studio()
