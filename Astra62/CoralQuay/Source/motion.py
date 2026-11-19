"""Author ordinary, editable Blender transform actions on a single city clock."""

import math

import bpy
import numpy as np
from mathutils import Euler


FPS = 24
DURATION = 24.0
LINEAR = bpy.types.Keyframe.bl_rna.properties["interpolation"].enum_items["LINEAR"].value


def timeline(hz):
    count = max(1, round(DURATION * hz))
    return [DURATION * i / count for i in range(count + 1)]


def breeze(t, x, y):
    """A prevailing sea breeze with spatially offset gusts along the quay."""
    phase = math.tau*t/DURATION
    delay = .029*x + .041*y
    return (.55*math.sin(3*phase-delay) + .27*math.sin(5*phase-1.7*delay+.6)
            + .18*math.sin(8*phase-2.3*delay))


def _quaternions(rotations):
    result = []
    for xyz in rotations:
        q = Euler(xyz, "XYZ").to_quaternion()
        if result and q.dot(result[-1]) < 0:
            q.negate()
        result.append(q)
    return np.array(result, dtype=np.float32)


def animate(obj, times, translations=None, rotations=None, scales=None):
    """Key absolute local transforms. Input rotations use Blender XYZ radians."""
    times = np.asarray(times, dtype=np.float64)
    if times.ndim != 1 or len(times) < 2 or not np.all(np.diff(times) > 0):
        raise ValueError(f"{obj.name} needs strictly increasing key times")
    frames = 1 + times * FPS
    for path, samples in (("location", translations), ("rotation_quaternion", rotations), ("scale", scales)):
        if samples is None:
            continue
        values = _quaternions(samples) if path == "rotation_quaternion" else np.asarray(samples, dtype=np.float32)
        width = 4 if path == "rotation_quaternion" else 3
        if values.shape != (len(times), width) or not np.isfinite(values).all():
            raise ValueError(f"{obj.name} has invalid {path} samples")
        if path == "rotation_quaternion":
            obj.rotation_mode = "QUATERNION"
        setattr(obj, path, values[0])
        if np.max(np.abs(values - values[0])) < 1.e-7:
            continue
        animation = obj.animation_data_create()
        if animation.action is None:
            animation.action = bpy.data.actions.new(obj.name + " · motion")
        for axis in range(width):
            curve = animation.action.fcurve_ensure_for_datablock(obj, path, index=axis)
            if curve.keyframe_points:
                raise ValueError(f"{obj.name} already has a {path} track on axis {axis}")
            # Constant axes need only the end keys, also when their siblings move.
            keep = [0, -1] if np.ptp(values[:, axis]) < 1.e-7 else slice(None)
            coordinates = np.column_stack((frames[keep], values[keep, axis])).astype(np.float32)
            points = curve.keyframe_points
            points.add(len(coordinates))
            points.foreach_set("co", coordinates.ravel())
            points.foreach_set("interpolation", np.full(len(points), LINEAR, dtype=np.int32))
            curve.update()


def configure(scene):
    scene.render.fps = FPS
    scene.render.fps_base = 1.0
    scene.frame_start = 1
    # The duplicate first pose lives at frame 577 for interpolation through the seam.
    scene.frame_end = round(DURATION * FPS)
    scene.sync_mode = "FRAME_DROP"
    scene.frame_set(1)
