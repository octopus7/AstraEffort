from pathlib import Path
import bpy
import math

root = Path(__file__).resolve().parents[1]
blend = root / "GreenPayphone.blend"
bpy.ops.wm.open_mainfile(filepath=str(blend))
scene = bpy.data.scenes["01  Exterior"]
bpy.context.window.scene = scene
hinge = bpy.data.objects["Service door  |  hinge Z"]
hood = bpy.data.objects["Rain hood • double-sided rolled sheet"]

scene.render.engine = "CYCLES"
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.resolution_x = 900
scene.render.resolution_y = 1124
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 96

for frame, angle in ((1, 0), (96, -139)):
    hinge.rotation_euler.z = math.radians(angle)
    hinge.keyframe_insert(data_path="rotation_euler", index=2, frame=frame, group="Service door")

roof_hinge = bpy.data.objects.new("Rain hood  |  lift hinge X", None)
bpy.data.collections["01  Cabinet and rain hood"].objects.link(roof_hinge)
roof_hinge.location = (0, 1.39, 5.91)
bpy.context.view_layer.update()
hood.parent = roof_hinge
hood.matrix_parent_inverse = roof_hinge.matrix_world.inverted()
for frame, angle in ((1, 0), (26, 0), (96, -34)):
    roof_hinge.rotation_euler.x = math.radians(angle)
    roof_hinge.keyframe_insert(data_path="rotation_euler", index=0, frame=frame, group="Lift rain hood")

hinge.animation_data.action.name = "Open service door"
roof_hinge.animation_data.action.name = "Lift hood clear of service door"
for fc in list(hinge.animation_data.action.fcurves) + list(roof_hinge.animation_data.action.fcurves):
    for key in fc.keyframe_points:
        key.interpolation = "BEZIER"
        key.handle_left_type = "AUTO_CLAMPED"
        key.handle_right_type = "AUTO_CLAMPED"

video = root / "Renders" / "GreenPayphone_RoofAndDoorOpening_4s.mp4"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
scene.render.ffmpeg.ffmpeg_preset = "GOOD"
scene.render.filepath = str(video)
prefs = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = backend
        prefs.refresh_devices()
        if any(device.type == backend for device in prefs.devices):
            for device in prefs.devices:
                device.use = device.type == backend
            scene.cycles.device = "GPU"
            break
    except (RuntimeError, TypeError):
        pass
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(root / "GreenPayphone_RoofAndDoorOpening.blend"))
bpy.ops.render.render(animation=True)


