"""Build the Port Azure miniature and its web package in a fresh Blender process."""
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import ROOT, WEB, PERIOD, FPS, PAINTS, TRACKS, Mesh, collection
import boulevards
import citizens
import districts


VIEWS = {
    "overview": ((0, 0, 3.1), (84, -133, 104), 184),
    "market": ((1, -4.4, 4.72), (77, -114, 89), 83),
    "canal": ((-6, -29, 3.5), (-63, -123, 66), 71),
    "square": ((13, -11.6, 7.55), (61, -115, 74), 49),
}


def y_up(p):
    return [p[0], p[2], -p[1]]


def cameras(scene):
    presets = {}
    for label, (target, offset, width) in VIEWS.items():
        name = "Azure · " + label
        lens = bpy.data.cameras.new(name)
        lens.type = "ORTHO"
        lens.ortho_scale = width
        lens.sensor_fit = "HORIZONTAL"
        lens.clip_end = 700
        camera = bpy.data.objects.new(name, lens)
        collection("Light and film/Cameras").objects.link(camera)
        camera.location = Vector(target)+Vector(offset)
        camera.rotation_euler = (-Vector(offset)).to_track_quat("-Z","Y").to_euler()
        if label == "market":
            scene.camera = camera
        presets[label] = {"target":y_up(target),"offset":y_up(offset),"width":width}
    return presets


def studio(scene):
    scene.name = "Port Azure"
    scene.world = bpy.data.worlds.new("Pale noon")
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes.get("Background")
    sky.inputs["Color"].default_value = (.73,.858,1,1)
    sky.inputs["Strength"].default_value = .68
    for name,kind,pos,energy,rgb in (
        ("Riviera sun","SUN",(-46,-65,96),3.0,(1,.908,.811)),
        ("Sea bounce","AREA",(49,-55,53),17000,(.80,.93,1)),
    ):
        lamp = bpy.data.lights.new(name,kind)
        lamp.energy = energy
        lamp.color = rgb
        if kind == "SUN":
            lamp.angle = math.radians(7)
        else:
            lamp.shape = "DISK"
            lamp.size = 62
        node = bpy.data.objects.new(name,lamp)
        node.location = pos
        node.rotation_euler = (-Vector(pos)).to_track_quat("-Z","Y").to_euler()
        collection("Light and film/Lights").objects.link(node)
    floor = Mesh("Studio cyclorama","Light and film/Backdrop")
    floor.quad((-550,-550,-2.57),(550,-550,-2.57),(550,550,-2.57),(-550,550,-2.57),"#C0DAE4")
    floor.finish()
    scene.frame_start = 1
    scene.frame_end = PERIOD*FPS
    scene.render.fps = FPS
    scene.render.fps_base = 1
    scene.sync_mode = "FRAME_DROP"
    scene.unit_settings.system = "METRIC"
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 2
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = .08
    scene.render.resolution_x = 2160
    scene.render.resolution_y = 1350
    scene.render.resolution_percentage = 100
    scene.render.image_settings.color_mode = "RGB"
    scene.render.filepath = "//../Renders/Market.png"
    scene.frame_set(1)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type != "VIEW_3D":
                continue
            space = area.spaces.active
            space.overlay.show_overlays = False
            space.shading.type = "SOLID"
            space.shading.color_type = "TEXTURE"
            region = space.region_3d
            region.view_perspective = "CAMERA"
            region.view_rotation = scene.camera.rotation_euler.to_quaternion()
            region.view_distance = 76
            region.view_location = Vector(VIEWS["market"][0])
            region.view_camera_zoom = 9


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    for section in (districts,boulevards,citizens):
        print("Building",section.__name__,flush=True)
        section.build()
    missing = [name for name,mat in PAINTS.items() if "missing_map" in mat]
    if missing:
        raise ValueError(f"Missing image maps {missing}")
    scene.frame_set(1)
    bpy.context.view_layer.update()
    objects = list(scene.objects)
    print(f"{len(objects)} city objects · {len(TRACKS)} animation channels", flush=True)
    presets = cameras(scene)
    studio(scene)
    scene["Time"] = "24 seconds, 24 frames per second. Pose at 577 closes the loop."
    scene["Art"] = "Port Azure · Mediterranean tramways and canals"
    scene["Surface library"] = "See Materials/Originals and Materials/uv-report.json"
    bpy.ops.file.pack_all()
    (ROOT/"Scene").mkdir(exist_ok=True)
    WEB.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"Scene"/"PortAzure.blend"),compress=True)
    (WEB/"views.json").write_text(json.dumps(presets,indent=2)+"\n",encoding="utf-8")
    if "--draft" not in sys.argv:
        import publish
        publish.write(objects,presets)


if __name__ == "__main__":
    build()
