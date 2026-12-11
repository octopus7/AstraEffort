"""Create the 4K paint UV from the individually registered camera projections.

The auxiliary bake mesh contains only visible printed surfaces, and uses the
same per-corner source UVs as the corresponding parts. Everything else keeps
its directional sheet-stock material.
"""
import bpy
import numpy as np
from finishes import node,wire

NAME = 'Paint 4096'
CANOPY_STEPS = [0,.013,.045,.09,.158,.245,.36,.5,.65,.81,1.]


def island(obj):
    n = obj.name
    if n.startswith('Front casting'): return (32,1150,2176,4040)
    if n.startswith('Canopy'): return (32,28,2400,1060)
    if n.startswith('Safe • inset'): return (2298,3213,3976,3958)
    if n.startswith('Safe • abraded'): return (2220,3130,4064,4040)
    if n.startswith('Keypad'): return (2224,1510,3654,3046)
    if n.startswith('Ivory'): return (2224,1120,3280,1434)
    if n.startswith('관리번호'): return (3320,1095,4038,1471)
    if n.startswith('Key '):
        idx = '123456789*0#'.index(n[4])
        x,y = 2450+358*(idx%3),28+259*(3-idx//3)
        return (x,y,x+267,y+224)
    if n.startswith('Coin'): return (3714,2272,4050,2954)
    if n.startswith('Cylinder'): return (3714,1750,4050,2086)
    raise KeyError(n)


def canvas_coords(obj):
    x0,y0,x1,y1 = island(obj)
    xyz = np.array([v.co[:] for v in obj.data.vertices])
    q = (xyz-xyz.min(axis=0))/np.maximum(np.ptp(xyz,axis=0),1e-6)
    uv = np.array([q[:,0],q[:,2]]).T
    if obj.name.startswith('Canopy'):
        row = len(xyz)//(2*len(CANOPY_STEPS))
        u = np.cumsum([0]+list(np.linalg.norm(np.diff(xyz[:row],axis=0),axis=1)))
        uv[:,0] = np.tile(u/u[-1],2*len(CANOPY_STEPS))
        depth = [(.021+.979*t) for t in CANOPY_STEPS]
        uv[:,1] = np.repeat(depth+[0]*len(depth),row)
    return ((x0,y0)+uv*np.array([x1-x0,y1-y0]))/4096


def gather(painted):
    vertices,faces,src_uv,dest_uv,slots = [],[],[],[],[]
    for ob in list(bpy.context.scene.objects):
        if ob.type!='MESH' or not any(m in painted for m in ob.data.materials):
            continue
        me = ob.data
        uv_src = me.uv_layers['Film']
        uv_4k = me.uv_layers.new(name=NAME,do_init=False)
        uv_src = me.uv_layers['Film']
        corners = canvas_coords(ob)
        uv_4k.data.foreach_set('uv',np.array(corners[[loop.vertex_index for loop in me.loops]],dtype=np.float32).ravel())
        me.uv_layers.active = uv_4k
        start = len(vertices)
        vertices.extend([ob.matrix_world @ v.co for v in me.vertices])
        for p in me.polygons:
            mat = me.materials[p.material_index]
            if mat not in painted:
                continue
            faces.append(tuple(start+k for k in p.vertices))
            slots.append(painted.index(mat))
            for i in p.loop_indices:
                src_uv.extend(uv_src.data[i].uv[:])
                dest_uv.extend(uv_4k.data[i].uv[:])
    mesh = bpy.data.meshes.new('Temporary projection surface')
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    for m in painted:
        mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',slots)
    mesh.uv_layers.new(name='Film').data.foreach_set('uv',src_uv)
    layer = mesh.uv_layers.new(name=NAME)
    layer.data.foreach_set('uv',dest_uv)
    layer.active_render=True
    mesh.uv_layers.active=layer
    return mesh


def bake(root,scene,mats,note):
    printed = [mats[k] for k in ('body','stamp','letters','key','silver','hood','patina')]
    mesh = gather(printed)
    surface = bpy.data.objects.new('Projection surface',mesh)
    scene.collection.objects.link(surface)
    surface.select_set(True)
    bpy.context.view_layer.objects.active = surface
    path = 'Textures/GreenPayphone_ExteriorProjection.png'
    atlas = bpy.data.images.new('GreenPayphone_ExteriorProjection.png',width=4096,height=4096,alpha=False)
    atlas.colorspace_settings.name = 'sRGB'
    nodes = []
    for mat in printed:
        tree = mat.node_tree
        orig = tree.nodes.get('Principled BSDF')
        color = orig.inputs['Base Color'].links[0].from_socket
        out = tree.nodes.get('Material Output')
        emission = node(mat,'Emission',-35,-410)
        wire(mat,color,emission.inputs[0])
        wire(mat,emission.outputs[0],out.inputs[0])
        target = node(mat,'TexImage',-1040,830,'Exterior • 4096')
        target.image = atlas
        tree.nodes.active = target
        target.select = True
        nodes.append((mat,orig,color,out,emission,target))
    note('Baking projected faces',len(mesh.polygons))
    prev=(scene.cycles.samples,scene.cycles.use_denoising,scene.cycles.device)
    scene.cycles.samples=1
    scene.cycles.use_denoising=False
    scene.cycles.device='CPU'
    hidden = [c for c in scene.collection.children if not c.hide_render]
    for c in hidden:
        c.hide_render=True
    bpy.context.view_layer.update()
    bpy.ops.object.bake(type='EMIT',uv_layer=NAME,margin=12,margin_type='EXTEND',use_clear=True)
    scene.cycles.samples,scene.cycles.use_denoising,scene.cycles.device=prev
    for c in hidden:
        c.hide_render=False
    bpy.data.objects.remove(surface,do_unlink=True)
    bpy.data.meshes.remove(mesh)
    atlas.file_format='PNG'
    atlas.filepath_raw = str(root/path)
    atlas.save()
    atlas.pack()
    atlas.filepath='//'+path
    for mat,orig,color,out,emission,target in nodes:
        mat.node_tree.nodes.remove(emission)
        wire(mat,orig.outputs[0],out.inputs[0])
        channel = node(mat,'UVMap',-1300,833,NAME)
        channel.uv_map=NAME
        wire(mat,channel.outputs[0],target.inputs[0])
        switch = node(mat,'MixRGB',-306,540,'0  Projection    |    1  Baked')
        switch.inputs[0].default_value=1.
        wire(mat,color,switch.inputs[1])
        wire(mat,target.outputs[0],switch.inputs[2])
        wire(mat,switch.outputs[0],orig.inputs['Base Color'])
    note('Baked exterior saved',path)
