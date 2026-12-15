"""Write matching skinned glTFs from the live Blender scene.

The uncompressed reference only lives in the ignored validation directory.
An EXT_meshopt_compression decoder ships inside the post-gate game chunk.
"""
from pathlib import Path
from unittest.mock import patch
import bpy


def export_actor(root,name):
    models=Path(root)/'public'/'models'
    backup=Path(root)/'.cache'/'uncompressed'
    backup.mkdir(parents=True,exist_ok=True)
    shared=dict(export_format='GLB',export_animations=False,export_texcoords=True,
                export_yup=True,export_skins=True,export_vertex_color='ACTIVE')
    bpy.ops.export_scene.gltf(filepath=str(backup/(name+'.glb')),**shared)
    # Blender 5.2 uses a 12-bit exponent filter for POSITION and NORMAL by
    # default. That collapses strands thinner than a millimetre. Select the
    # encoder's unfiltered byte stream for this export, keeping the original
    # 32-bit floats. Only this local background process is affected.
    from io_scene_gltf2.io.exp.meshopt import MeshoptEncoder
    encode=MeshoptEncoder.encode_attribute
    def lossless(attribute_name,data,byteStride,export_settings):
        key='RAW' if attribute_name in ('POSITION','NORMAL') else attribute_name
        return encode(key,data,byteStride,export_settings)
    with patch.object(MeshoptEncoder,'encode_attribute',staticmethod(lossless)):
        bpy.ops.export_scene.gltf(filepath=str(models/(name+'.glb')),
                                 export_meshopt_compression_enable=True,
                                 export_meshopt_extension='EXT_meshopt_compression',**shared)
