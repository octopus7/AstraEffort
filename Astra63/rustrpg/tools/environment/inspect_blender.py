"""Inspect the shipped RMG1 kit in Blender 5.2 without invoking the generator.

Run in Blender's Text Editor for a new scene of editable models in world units.
For a headless check use blender -b --factory-startup -P inspect_blender.py -- --preview
and look in target/environment/kit.png. The normalized preview layout isn't saved.
"""
from math import radians
from pathlib import Path
from struct import Struct
import sys

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]


def models():
    header = Struct("<24s3fII")
    vertex = Struct("<6f4B")
    with (ROOT / "assets" / "environment.mesh").open("rb") as file:
        magic, count = Struct("<4sI").unpack(file.read(8))
        assert magic == b"RMG1"
        for _ in range(count):
            raw, _, _, _, nv, ni = header.unpack(file.read(header.size))
            key = raw.rstrip(b"\0").decode("ascii")
            data = list(vertex.iter_unpack(file.read(nv*vertex.size)))
            faces = list(Struct("<III").iter_unpack(file.read(ni*4)))
            yield key, data, faces
        assert not file.read()


def paint(preview):
    mat = bpy.data.materials.new("Meadow • Vertex colors")
    mat.use_backface_culling = False
    tree = mat.node_tree
    tree.nodes.clear()
    link = tree.links.new
    make = tree.nodes.new
    image = make("ShaderNodeVertexColor")
    image.layer_name = "Albedo"
    diffuse = make("ShaderNodeBsdfDiffuse")
    link(image.outputs[0], diffuse.inputs[0])
    color = diffuse.outputs[0]
    if preview:
        # Hide the underground part of each foundation while checking silhouettes.
        tex = make("ShaderNodeTexCoord")
        xyz = make("ShaderNodeSeparateXYZ")
        link(tex.outputs['Object'], xyz.inputs[0])
        less = make("ShaderNodeMath")
        less.operation = "LESS_THAN"
        link(xyz.outputs['Z'], less.inputs[0])
        less.inputs[1].default_value = 0
        layer = make("ShaderNodeMixShader")
        link(less.outputs[0], layer.inputs[0])
        link(color, layer.inputs[1])
        link(make("ShaderNodeBsdfTransparent").outputs[0], layer.inputs[2])
        color = layer.outputs[0]
    link(color, make("ShaderNodeOutputMaterial").inputs[0])
    return mat


def load(scene, preview):
    mat = paint(preview)
    objects = {}
    for name, verts, faces in models():
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([(p[0], -p[2], p[1]) for p in verts], [], faces)
        mesh.shade_smooth()
        mesh.normals_split_custom_set_from_vertices([(p[3], -p[5], p[4]) for p in verts])
        col = mesh.color_attributes.new(name="Albedo", type="BYTE_COLOR", domain="POINT")
        col.data.foreach_set("color_srgb", [k/255.0 for p in verts for k in p[6:]])
        mesh.materials.append(mat)
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        objects[name] = obj
    return objects


def preview_sheet(scene, objects):
    camera = bpy.data.cameras.new("Contact sheet")
    camera.type = 'ORTHO'
    camera.ortho_scale = 15
    cam = bpy.data.objects.new("Environment", camera)
    scene.camera = cam
    scene.collection.objects.link(cam)
    cam.location = (0, -84, 31)
    cam.rotation_euler = (-cam.location).to_track_quat('-Z', 'Y').to_euler()
    across = Vector((1, 0, 0))
    up = Vector((0, 31, 84)).normalized()
    for row, keys in enumerate((("tower", "wall", "gate", "cliff1", "cliff2"),
                                ("tree1", "tree2", "tree3", "bush"),
                                ("rock1", "rock2", "yellow", "white", "orange"))):
        width = 15/len(keys)
        for i, name in enumerate(keys):
            obj = objects[name]
            obj.rotation_euler.z = radians(-17 if name == "gate" else 15)
            r = obj.rotation_euler.to_matrix()
            points = [r @ Vector((v.co.x, v.co.y, max(v.co.z, 0))) for v in obj.data.vertices]
            bounds = []
            for axis in (across, up):
                points1d = [p.dot(axis) for p in points]
                bounds.append((min(points1d), max(points1d)))
            w, h = (hi-lo for lo, hi in bounds)
            size = min((width-.23)/w, 2.85/h)
            obj.scale = (size,)*3
            x = (i+.5)*width - 7.5 - .5*size*sum(bounds[0])
            y = 3.31*(1-row) - .5*size*sum(bounds[1])
            obj.location = across*x + up*y
    sun = bpy.data.lights.new("Noon", type="SUN")
    sun.energy = 1.92
    sun.angle = .16
    sun.color = (1, .94, .83)
    light = bpy.data.objects.new("Noon", sun)
    scene.collection.objects.link(light)
    light.rotation_euler = Vector((.52, .48, -.85)).to_track_quat('-Z', 'Y').to_euler()
    scene.world = bpy.data.worlds.new("Soft daylight")
    world = scene.world.node_tree
    bg = world.nodes["Background"]
    mix = world.nodes.new("ShaderNodeMixRGB")
    mix.inputs[1].default_value = (.46, .57, .76, 1)
    mix.inputs[2].default_value = (.86, .844, .825, 1)
    path = world.nodes.new("ShaderNodeLightPath")
    world.links.new(path.outputs["Is Camera Ray"], mix.inputs[0])
    world.links.new(mix.outputs[0], bg.inputs[0])
    scene.view_settings.view_transform = 'Standard'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 5
    scene.cycles.max_bounces = 1
    scene.cycles.transparent_max_bounces = 36
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 2250
    scene.render.resolution_y = 1500
    scene.render.resolution_percentage = 100
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 6
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(ROOT / "target" / "environment" / "kit.png")
    bpy.ops.render.render(write_still=True, scene=scene.name)


def main():
    save = "--save-kit" in sys.argv
    if save:
        if not bpy.app.background or "--factory-startup" not in sys.argv or bpy.data.filepath:
            raise RuntimeError("Run --save-kit in a fresh background Blender process")
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.name = "Meadow Kit"
    else:
        scene = bpy.data.scenes.new("Meadow Kit")
    preview = "--preview" in sys.argv
    objects = load(scene, preview)
    if preview:
        preview_sheet(scene, objects)
        return
    layout = {"gate": (0, 9), "tower": (14, 9), "wall": (-14, 9),
              "cliff1": (-11, 22), "cliff2": (11, 22), "tree1": (-9, -2),
              "tree2": (0, -2), "tree3": (8, -2), "bush": (1.5, -7),
              "rock1": (-1.3, -7), "rock2": (-3, -7), "yellow": (-.5, -9),
              "white": (0, -9), "orange": (.5, -9)}
    for name, obj in objects.items():
        obj.location = (*layout[name], 0)
    if bpy.context.window:
        bpy.context.window.scene = scene
    if save:
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type == "VIEW_3D":
                    view = area.spaces.active
                    view.shading.color_type = 'VERTEX'
                    view.overlay.show_floor = False
                    view.region_3d.view_location = (0, 6, 6)
                    view.region_3d.view_distance = 45
                    view.region_3d.view_rotation = Vector((0, 1, -.36)).to_track_quat('-Z', 'Y')
                    view.region_3d.view_perspective = 'ORTHO'
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "assets" / "environment.blend"), compress=True)


if __name__ == "__main__":
    main()
