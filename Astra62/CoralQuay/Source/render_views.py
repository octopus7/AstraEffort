"""Render gallery stills, draft stills (--draft DIR), or an eight-second film (--motion)."""

import sys
from pathlib import Path

import bpy
from mathutils import Vector


def render_motion(scene, out):
    """Two closer views of the actual scene, cut on the same animation clock."""
    market = bpy.data.objects["View · market"]
    harbor = bpy.data.objects["View · harbor"]
    market.location += Vector((2, -3, -2))
    market.data.ortho_scale = 37
    harbor.location += Vector((14, 1, -2.3))
    harbor.data.ortho_scale = 35
    scene.camera = market
    scene.timeline_markers.new("Market street", frame=1).camera = market
    scene.timeline_markers.new("Ferry landing", frame=73).camera = harbor
    scene.frame_end = 192
    scene.render.resolution_percentage = 55
    scene.render.use_persistent_data = True
    scene.cycles.samples = 16
    prefs = bpy.context.preferences.addons["cycles"].preferences
    devices = prefs.get_devices_for_type("OPTIX")
    if any(device.type == "OPTIX" for device in devices):
        prefs.compute_device_type = "OPTIX"
        for device in devices:
            device.use = device.type == "OPTIX"
        scene.cycles.device = "GPU"
        scene.cycles.denoiser = "OPTIX"
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
    scene.render.filepath = str(out / "CoralQuay-Motion.mp4")
    bpy.ops.render.render(animation=True)


def main():
    args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    scene=bpy.context.scene
    root=Path(__file__).resolve().parents[1]
    if "--motion" in args:
        out = root / "Renders"
        out.mkdir(parents=True, exist_ok=True)
        render_motion(scene, out)
        return
    draft="--draft" in args
    if draft:
        i=args.index("--draft")
        out=Path(args[i+1])
        del args[i:i+2]
        scene.cycles.samples=5
        scene.render.resolution_percentage=55
    else:
        out=root/"Renders"
    out.mkdir(parents=True,exist_ok=True)
    for name in (args or ["overview","market","harbor"]):
        scene.camera=bpy.data.objects["View · "+name]
        scene.render.filepath=str(out/(name.title()+".png"))
        bpy.ops.render.render(write_still=True)
        if not draft:
            target=root/"StaticWeb"/"coral-quay"/"assets"/(name+".webp")
            scene.render.image_settings.file_format="WEBP"
            scene.render.image_settings.quality=90
            bpy.data.images["Render Result"].save_render(str(target),scene=scene)
            scene.render.image_settings.file_format="PNG"
        print("RENDERED",name,flush=True)


if __name__=="__main__":
    main()
