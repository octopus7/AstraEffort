"""Export an edited hero.blend with the original joint names and vertex colors.

Run in background Blender after loading the desired .blend file. The inspected
output is separate from the shipped mesh so a test cannot change the game.
"""
from pathlib import Path
import struct

import bpy

ROOT = Path(__file__).resolve().parents[2]
ELF = 'crescent' in bpy.context.scene.objects
OUTPUT = ROOT / 'target' / ('elf' if ELF else 'hero') / 'edited.mesh'
NAMES = ['body', 'head', 'hair', 'skirt', 'crescent' if ELF else 'shield'] + [
    f'{bone}_{side}' for bone in ['tail', 'thigh', 'shin', 'foot', 'arm', 'fore', 'hand']
    for side in 'lr'
]
VERTEX = struct.Struct('<6f4B')


def game(v):
    return v.x, v.z, -v.y


def mesh_data(obj):
    mesh = obj.data
    colors = mesh.color_attributes['Color']
    if colors.domain not in {'POINT', 'CORNER'}:
        raise ValueError(f'{obj.name} needs point or face-corner colors')
    world = obj.matrix_world.copy()
    if obj.name == 'crescent':
        world.identity()
    transform = world.to_3x3().inverted().transposed()
    reverse = world.to_3x3().determinant() < 0
    mesh.calc_loop_triangles()
    saved = {}
    indices = []
    for tri in mesh.loop_triangles:
        for li in reversed(tri.loops) if reverse else tri.loops:
            vi = mesh.loops[li].vertex_index
            normal = (transform @ mesh.corner_normals[li].vector).normalized()
            if normal.length < .99:
                raise ValueError(f'Zero normal at {obj.name}, vertex {vi}')
            rgb = colors.data[vi if colors.domain == 'POINT' else li].color_srgb
            color = [min(255, max(0, round(c * 255))) for c in rgb[:3]]
            tag = min(255, max(0, round(rgb[3] * 255)))
            vertex = VERTEX.pack(*game(world @ mesh.vertices[vi].co), *game(normal), *color, tag)
            indices.append(saved.setdefault(vertex, len(saved)))
    if not indices:
        raise ValueError(f'{obj.name} is empty')
    data = struct.pack('<24s3fII', obj.name.encode('ascii'), *game(world.translation),
                       len(saved), len(indices))
    return data + b''.join(saved) + struct.pack(f'<{len(indices)}I', *indices)


if __name__ == '__main__':
    if not bpy.data.filepath:
        raise RuntimeError('Open the edited Blender file before exporting')
    deps = bpy.context.evaluated_depsgraph_get()
    objects = bpy.context.scene.objects
    asset = bytearray(struct.pack('<4sI', b'RMG1', len(NAMES)))
    for name in NAMES:
        asset.extend(mesh_data(objects[name].evaluated_get(deps)))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes(asset)
    print('Exported', len(NAMES), 'animated parts to', OUTPUT)
