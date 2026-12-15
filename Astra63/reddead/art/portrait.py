"""Packed, editable Blender PBR material and web GLB export for both heads."""
from unittest.mock import patch
import bpy
import numpy as np
import OpenImageIO as oiio


def srgb(linear):
    return np.where(linear<=.0031308,linear*12.92,1.055*np.maximum(linear,0)**(1/2.4)-.055)


def unit(v):
    return v/np.maximum(1.e-12,np.linalg.norm(v,axis=-1,keepdims=True))


def write(path,buffer):
    image=oiio.ImageBuf(np.ascontiguousarray(buffer))
    if not image.write(str(path)):
        raise RuntimeError(image.geterror())


def mip(src,size,kind):
    # Filter colour in linear light and renormalise tangent directions.
    buf=oiio.ImageBuf(str(src)).get_pixels(oiio.FLOAT)
    h,w,c=buf.shape
    assert h==w and w%size==0 and c==3
    if kind=='base':
        buf=np.where(buf<=.04045,buf/12.92,((buf+.055)/1.055)**2.4)
    if w>size:
        buf=buf.reshape(size,w//size,size,w//size,3).mean(axis=(1,3))
    if kind=='normal':
        buf=unit(2*buf-1)*.5+.5
    if kind=='base':
        buf=srgb(buf)
    return np.rint(np.clip(buf,0.,1.)*255).astype(np.uint8)


def surface(obj,bake,size,name,files):
    mat=bpy.data.materials.new(name)
    mat.use_backface_culling=True
    tree=mat.node_tree
    nodes=tree.nodes
    wire=tree.links.new
    nodes.get('Material Output').location=(590,350)
    bsdf=nodes.get('Principled BSDF')
    bsdf.location=(210,350)
    inputs={}
    for kind,offset in [('base',550),('orm',200),('normal',-160)]:
        if kind=='orm':
            # Keep separate full-resolution greyscale maps for authoring.
            channels=oiio.ImageBuf(str(bake/files[kind])).get_pixels(oiio.UINT8)
            for k,key in enumerate(('Occlusion','Roughness','Metallic')):
                write(bake/(name+'_'+key+'.png'),channels[:,:,k:k+1])
            del channels
        width=min(size,1024 if kind=='orm' else 2048)
        rgba=mip(bake/files[kind],width,kind)
        file=bake/(name+'-'+kind+'-'+str(width)+'.png')
        write(file,rgba)
        img=bpy.data.images.load(str(file))
        img.colorspace_settings.name='sRGB' if kind=='base' else 'Non-Color'
        img.pack()
        img.filepath='//textures/'+file.name
        n=nodes.new('ShaderNodeTexImage')
        n.location=(-630,offset)
        n.image=img
        inputs[kind]=n.outputs['Color']
    wire(inputs['base'],bsdf.inputs['Base Color'])
    norm=nodes.new('ShaderNodeNormalMap')
    norm.location=(-280,-155)
    wire(inputs['normal'],norm.inputs['Color'])
    wire(norm.outputs['Normal'],bsdf.inputs['Normal'])
    sep=nodes.new('ShaderNodeSeparateColor')
    sep.location=(-285,211)
    wire(inputs['orm'],sep.inputs['Color'])
    wire(sep.outputs['Green'],bsdf.inputs['Roughness'])
    wire(sep.outputs['Blue'],bsdf.inputs['Metallic'])
    group=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree')
    group.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat')
    ao=nodes.new('ShaderNodeGroup')
    ao.node_tree=group
    ao.location=(-36,227)
    wire(sep.outputs['Red'],ao.inputs['Occlusion'])
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def export(out,portable,quality=93):
    # Ordinary PNG-based GLB for tools that don't decode Meshopt or WebP.
    bpy.ops.export_scene.gltf(filepath=str(portable),export_format='GLB',
                              export_tangents=True,export_animations=False)
    from io_scene_gltf2.io.exp.meshopt import MeshoptEncoder
    raw=MeshoptEncoder.encode_attribute
    def encode(attr,data,stride,settings):
        # Preserve the original normals, tangents and submillimetre edges.
        skip=attr in ('POSITION','NORMAL','TANGENT')
        return raw('RAW' if skip else attr,data,stride,settings)
    with patch.object(MeshoptEncoder,'encode_attribute',staticmethod(encode)):
        bpy.ops.export_scene.gltf(
            filepath=str(out),export_animations=False,export_format='GLB',
            export_texcoords=True,export_yup=True,export_skins=True,
            export_normals=True,export_tangents=True,export_morph=True,export_morph_normal=False,
            export_meshopt_compression_enable=True,
            export_meshopt_extension='EXT_meshopt_compression',
            export_image_format='WEBP',export_image_quality=quality)
    print(out.name,out.stat().st_size,flush=True)
