"""Blender 5.2 background render for the independent bust comparison."""
import argparse
import sys
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("effort", choices=("low", "mid", "high", "xhigh", "max", "ultra"))
parser.add_argument("run", type=int, choices=range(1, 6))
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
directory = ROOT / "work" / args.effort / f"{args.run:02}"
bpy.ops.wm.open_mainfile(filepath=str(directory / "model.blend"), load_ui=False, use_scripts=False)
scene = bpy.context.scene
for obj in scene.objects:
    if obj.type in ("LIGHT", "CAMERA"):
        obj.hide_render = True
render = scene.render
render.engine = "CYCLES"
render.threads_mode = "FIXED"
render.threads = 3
render.resolution_percentage = 100
render.pixel_aspect_x = render.pixel_aspect_y = 1
render.use_border = render.use_compositing = render.use_sequencer = False
render.film_transparent = False
render.image_settings.file_format = "PNG"
render.image_settings.color_mode = "RGB"
scene.cycles.device = "CPU"
scene.cycles.samples = 12
scene.cycles.seed = 0
scene.cycles.use_adaptive_sampling = False
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.cycles.max_bounces = 5
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0
scene.view_settings.gamma = 1
scene.world = bpy.data.worlds.new("Soft rose")
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes.get("Background")
sky.inputs[0].default_value = (0.73, 0.58, 0.55, 1)
sky.inputs[1].default_value = 0.8


def place(data, xyz):
    obj = bpy.data.objects.new(data.name, data)
    scene.collection.objects.link(obj)
    obj.location = xyz
    obj.rotation_euler = (-Vector(xyz)).to_track_quat("-Z", "Y").to_euler()
    return obj


for name, xyz, power, size, color in [
    ("Key", (-0.52, -0.66, 0.73), 15, 0.76, (1, 0.93, 0.88)),
    ("Fill", (0.55, -0.64, 0.12), 8, 0.65, (0.84, 0.9, 1)),
    ("Rim", (0.32, 0.32, 0.59), 18, 0.55, (0.92, 0.95, 1)),
]:
    light = bpy.data.lights.new(name, "AREA")
    light.energy, light.size, light.color = power, size, color
    light.shape = "DISK"
    place(light, xyz)

camera = place(bpy.data.cameras.new("Front"), (0, -2, 0))
scene.camera = camera
camera.data.type = "ORTHO"
# 1 source pixel = 0.001 Blender units. Origin is front.webp pixel (432, 192).
for name, side, width, z in [("head", 896, 0.32, 0), ("check", 448, 0.66, -0.13)]:
    camera.location.z = z
    camera.data.ortho_scale = width
    render.resolution_x = render.resolution_y = side
    scene.render.filepath = str(directory / (name + ".png"))
    bpy.ops.render.render(write_still=True)
