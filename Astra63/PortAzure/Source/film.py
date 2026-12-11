"""Render the four saved views and an optional short film from PortAzure.blend."""
from pathlib import Path
from subprocess import run
import sys
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT/"StaticWeb"/"port-azure"/"assets"


def set_renderer(scene):
    scene.render.use_persistent_data = True
    if "--cpu" in sys.argv:
        scene.cycles.device = "CPU"
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        return
    prefs = bpy.context.preferences.addons["cycles"].preferences
    devices = prefs.get_devices_for_type("OPTIX")
    if any(device.type == "OPTIX" for device in devices):
        prefs.compute_device_type = "OPTIX"
        for device in devices:
            device.use = device.type == "OPTIX"
        scene.cycles.device = "GPU"
        scene.cycles.denoiser = "OPTIX"


def film(scene, out):
    shots = [
        ("Boulevard",1,72,(-10,-9,5),(7,-10,5),(71,-112,73),60),
        ("Tram",73,144,(34,-25,2),(43,-28,2),(-63,-115,51),36),
        ("Piazza",145,216,(13,-12,6.4),(19,-11,6.9),(65,-106,65),38),
    ]
    for name,start,end,at,to,direction,width in shots:
        data = bpy.data.cameras.new(name)
        data.type = "ORTHO"
        data.ortho_scale = width
        camera = bpy.data.objects.new(name,data)
        scene.collection.objects.link(camera)
        camera.rotation_euler = (-Vector(direction)).to_track_quat("-Z","Y").to_euler()
        for fr,point in [(start,at),(end,to)]:
            camera.location = Vector(point)+Vector(direction)
            camera.keyframe_insert(data_path="location",frame=fr)
        scene.timeline_markers.new(name,frame=start).camera = camera
        if start == 1:
            scene.camera = camera
    scene.frame_start = 1
    scene.frame_end = shots[-1][2]
    scene.render.resolution_x,scene.render.resolution_y = 1280,800
    scene.cycles.samples = 16
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
    scene.render.filepath = str(out/"PortAzure-Cycles.mp4")
    bpy.ops.render.render(animation=True)


def main():
    args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    scene = bpy.context.scene
    set_renderer(scene)
    draft = "--draft" in args
    out = Path(args[args.index("--draft")+1]) if draft else ROOT/"Renders"
    out.mkdir(exist_ok=True,parents=True)
    if draft:
        scene.cycles.samples = 6
        scene.render.resolution_x,scene.render.resolution_y = 1152,720
    if "--movie" in args:
        film(scene, out)
        return
    for name in ("market","canal","square","overview"):
        scene.camera = bpy.data.objects["Azure · "+name]
        scene.render.filepath = str(out/(name+".png"))
        scene.render.image_settings.file_format = "PNG"
        bpy.ops.render.render(write_still=True)
        if not draft:
            scene.render.image_settings.file_format = "WEBP"
            scene.render.image_settings.quality = 92
            bpy.data.images["Render Result"].save_render(str(WEB/(name+".webp")),scene=scene)
            run(["magick",scene.render.filepath,"-filter","Lanczos","-resize","192x120",
                 "-quality","89",str(WEB/f"mini-{name}.webp")],check=True)
        print("Rendered",name,flush=True)


if __name__ == "__main__":
    main()
