"""Render comparable full views, portraits and eye details of a saved figurine in Blender 5.2."""

import argparse
import math
from pathlib import Path
import shutil
import subprocess
import sys

import bpy
from mathutils import Matrix, Vector


ROOT = Path(__file__).resolve().parent
VIEWS = {"front": 0, "left": 90, "back": 180, "angle": 45}
TARGET = Vector((0, 0, 1))


def configure(scene):
    for obj in scene.objects:
        if obj.type in {"LIGHT", "CAMERA"}:
            obj.hide_render = True
    render = scene.render
    render.engine = "CYCLES"
    render.threads_mode = "FIXED"
    render.threads = 3
    render.resolution_x = 648
    render.resolution_y = 864
    render.resolution_percentage = 100
    render.pixel_aspect_x = render.pixel_aspect_y = 1
    render.use_border = False
    render.use_compositing = False
    render.use_sequencer = False
    render.use_freestyle = False
    render.use_stamp = False
    render.use_persistent_data = True
    render.film_transparent = False
    render.image_settings.file_format = "PNG"
    render.image_settings.color_mode = "RGB"
    render.image_settings.color_depth = "8"
    render.image_settings.compression = 20
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8
    scene.cycles.seed = 0
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 4
    scene.cycles.sample_clamp_indirect = 4
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    scene.view_settings.use_curve_mapping = False
    scene.world = bpy.data.worlds.new("Studio sky")
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes.get("Background")
    sky.inputs[0].default_value = (0.86, 0.9, 1.0, 1)
    sky.inputs[1].default_value = 0.65


def add_object(scene, data):
    obj = bpy.data.objects.new(data.name, data)
    scene.collection.objects.link(obj)
    return obj


def add_floor(scene):
    mesh = bpy.data.meshes.new("Studio floor")
    mesh.from_pydata([(-100, -100, 0), (100, -100, 0),
                      (100, 100, 0), (-100, 100, 0)], [], [(0, 1, 2, 3)])
    floor = add_object(scene, mesh)
    floor.location.z = -0.002
    material = bpy.data.materials.new("Warm matte")
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (0.48, 0.385, 0.37, 1)
    shader.inputs["Roughness"].default_value = 0.95
    shader.inputs["Emission Color"].default_value = (0.30, 0.225, 0.22, 1)
    shader.inputs["Emission Strength"].default_value = 0.85
    mesh.materials.append(material)


def add_light(scene, name, power, size, color, offset):
    light = bpy.data.lights.new(name, "AREA")
    light.energy = power
    light.shape = "DISK"
    light.size = size
    light.color = color
    return add_object(scene, light), Vector(offset)


def capture(directory, face_only=False, closeups=False):
    bpy.ops.wm.open_mainfile(filepath=str(directory / "model.blend"), load_ui=False,
                             use_scripts=False)
    scene = bpy.context.scene
    configure(scene)
    add_floor(scene)
    camera = add_object(scene, bpy.data.cameras.new("Comparison"))
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 2.24
    scene.camera = camera
    rig = [
        (camera, Vector((0, -8, 8 * math.tan(math.radians(8))))),
        add_light(scene, "Key", 195, 3.2, (1, 0.91, 0.84), (-2.1, -3.1, 3.0)),
        add_light(scene, "Fill", 100, 3.5, (0.8, 0.89, 1), (2.6, -2.0, 1.3)),
        add_light(scene, "Rim", 180, 2.4, (0.87, 0.91, 1), (1.0, 2.4, 2.8)),
    ]
    frames = []
    views = VIEWS
    if closeups:
        views = {"face": 0, "eyes": 0}
    elif face_only:
        views = {"face": 0}
    for view, degrees in views.items():
        rotation = Matrix.Rotation(math.radians(degrees), 3, "Z")
        for obj, offset in rig:
            obj.location = TARGET + rotation @ offset
            obj.rotation_euler = (TARGET - obj.location).to_track_quat("-Z", "Y").to_euler()
        if view == "face":
            # Translate the parallel camera, keeping the full-view orientation and lights.
            camera.location.z += 0.66
            camera.data.ortho_scale = 0.57
            scene.render.resolution_y = scene.render.resolution_x
        elif view == "eyes":
            camera.location.z += 0.639
            camera.data.ortho_scale = 0.35
            scene.render.resolution_x = 960
            scene.render.resolution_y = 432
        filename = directory / f"{view}.png"
        scene.render.filepath = str(filename)
        bpy.ops.render.render(write_still=True)
        frames.append(str(filename))
    if face_only or closeups:
        return
    subprocess.run([shutil.which("magick") or "magick", *frames, "-resize", "360x480",
                    "+append", "-quality", "93", str(directory / "sheet.jpg")], check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("label", choices=["low", "mid", "high", "xhigh", "max", "ultra"])
    parser.add_argument("iteration", type=int, choices=range(13))
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--face-only", action="store_true")
    mode.add_argument("--closeups", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    capture(ROOT / args.label / f"{args.iteration:02d}", args.face_only,
            args.closeups or (args.iteration >= 11 and not args.face_only))
