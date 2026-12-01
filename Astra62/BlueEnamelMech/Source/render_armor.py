"""Render matching camera studies of the saved reference-stage and revised assemblies."""

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from contextlib import contextmanager, nullcontext
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True

from build_mech import aim, camera, light
from refine_parts import enable_gpu
from refine_shoulder import guard_normal, guard_point


VIEWS = {
    # name, target, camera direction, orthographic width, resolution
    "head": ("Study | Head and cameras", (.02, -.075, 4.822), (.27,-1,.155), 1.04, (1100,710)),
    "optics": ("Study | Optical cluster", (-.069,-.255,4.838), (.11,-1,.048), .655, (1100,660)),
    "edge": ("Study | Visor lip projection", (-.252,-.285,4.900), (-.52,-1,.60), .389, (1000,645)),
    "shin": ("Study | Shin return", (-.825,-.400,.975), (.60,-1,.185), 1.36, (740,880)),
    "toe": ("Study | Outboard toe", (-1.01,-.72,.215), (.43,-1,.45), 1.38, (880,660)),
}


def study_camera(scene, key):
    name, target, look, scale, _ = VIEWS[key]
    existing = bpy.data.objects.get(name)
    position = Vector(target) + 9 * Vector(look).normalized()
    if existing:
        existing.location = position
        aim(existing, target)
        existing.data.ortho_scale = scale
        return existing
    col = bpy.data.collections["90 • Studio / review cameras"]
    cam = camera(col, name, position, target, scale)
    cam.hide_set(True)
    return cam


def capture(scene, cam, output, size, samples):
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.color_depth = '8'
    scene.render.filepath = str(output)
    scene.cycles.samples = samples
    scene.cycles.seed = 21
    scene.cycles.adaptive_threshold = .017
    scene.cycles.use_denoising = True
    bpy.ops.render.render(write_still=True, scene=scene.name)
    print("RENDERED", output.name, flush=True)


def normal_study(scene, output_dir):
    guard = bpy.data.objects["L shoulder | pressed cobalt guard"]
    tree = guard.active_material.node_tree
    finish = tree.nodes.new("ShaderNodeBsdfPrincipled")
    finish.inputs["Base Color"].default_value = (.19,.205,.22,1)
    finish.inputs["Metallic"].default_value = .62
    finish.inputs["Roughness"].default_value = .295
    normal = tree.nodes["ARMOR_STEP_NORMAL"]
    tree.links.new(normal.outputs["Normal"], finish.inputs["Normal"])
    tree.links.new(finish.outputs[0], tree.nodes.get("Material Output").inputs["Surface"])
    p = guard_point(.80,.237)
    n = guard_normal(.80,.237)
    col = bpy.data.collections["90 • Studio / review cameras"]
    cam = camera(col, "Study | Grazing light on shoulder", p + n*4 + Vector((1.8,-1.1,.35)), p, .385)
    for setting in (0,1):
        normal.inputs["Strength"].default_value = setting
        capture(scene, cam, output_dir / f"normal_{setting}.png", (820,580), 64)


@contextmanager
def optical_lights():
    # A small reflection shows the crown curvature. The larger cards retain
    # enough diffuse fill to expose the dark shoulders of the lens barrels.
    overrides = [("Key • high softbox", 'DISK', 1.80, 1.80, .16),
                 ("Fill • silver card", 'ELLIPSE', 2.5, 4.0, .34)]
    old = []
    for name, shape, width, height, gloss in overrides:
        data = bpy.data.objects[name].data
        old.append((data, data.shape, data.size, data.size_y, data.specular_factor))
        data.shape, data.size, data.size_y, data.specular_factor = shape, width, height, gloss
    glint = light(bpy.data.collections["90 • Studio / review cameras"],
                  "Study | Optical reflection", (-.66,-2.73,5.75), (-.10,-.30,4.83),
                  38, .214, (1.,.955,.89))
    glint.data.shape, glint.data.diffuse_factor = 'DISK', .30
    try:
        yield
    finally:
        bpy.data.objects.remove(glint, do_unlink=True)
        for data, shape, width, height, gloss in old:
            data.shape, data.size, data.size_y, data.specular_factor = shape, width, height, gloss


def render(model, output_dir, views, samples):
    output_dir.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=str(model.resolve()))
    scene = bpy.context.window.scene = bpy.data.scenes["Scene"]
    enable_gpu(scene)
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = 12
    for key in views:
        if key == "normal":
            continue
        if key in VIEWS:
            cam = study_camera(scene, key)
            size = VIEWS[key][-1]
        elif key == "front":
            cam, size = bpy.data.objects["01 | Frontal assembly"], (1050,1210)
        else:
            cam = bpy.data.objects["04 | Shoulder reference match"]
            if cam.name not in scene.objects:
                bpy.data.collections["90 • Studio / review cameras"].objects.link(cam)
            size = (672,1024)
        view_samples = samples if samples is not None else (64 if key in {"head","optics","edge","front"} else 48)
        with optical_lights() if key in {"head","optics","edge"} else nullcontext():
            capture(scene, cam, output_dir / (key+".png"), size, view_samples)
    if "normal" in views:
        normal_study(scene, output_dir)


def comparison_boards(before, after, destination):
    """Image-only panels. Captions live in the three languages' Markdown documents."""
    magick = shutil.which("magick")
    if not magick:
        raise RuntimeError("ImageMagick is required to lay out the comparison prints")
    destination.mkdir(parents=True, exist_ok=True)
    ref = ROOT / "References" / "BlueEnamelMech_GlassCockpit.png"

    def cell(image, crop, width, height):
        command = ["(", str(image), "+repage", "-gravity", "northwest"]
        if crop:
            command += ["-crop", crop, "+repage"]
        return command + ["-filter", "Lanczos", "-resize", f"{width}x{height}^",
                          "-gravity", "center", "-extent", f"{width}x{height}",
                          "-bordercolor", "#e6e2dc", "-border", "3x3", ")"]

    def row(view, ref_crop, render_crop, width, height):
        return (["("] + cell(ref, ref_crop, width, height)
                + cell(before/(view+".png"), render_crop, width, height)
                + cell(after/(view+".png"), render_crop, width, height) + ["+append", ")"])

    def write(name, args):
        subprocess.run([magick, "-regard-warnings", "-respect-parentheses", *args,
                        "-strip", str(destination/name)], check=True)

    write("Head_Comparison.png", row("head", "235x152+316+0", None, 640, 412))
    panels = row("shoulder", "672x552+864+0", "672x552+0+0", 510, 420)
    panels += row("shin", "223x258+172+535", None, 510, 568)
    panels += row("toe", "342x228+49+763", None, 510, 359)
    write("Armor_Comparison.png", panels + ["-append"])
    normal = cell(after/"normal_0.png", None, 820, 580) + cell(after/"normal_1.png", None, 820, 580)
    write("Normal_Comparison.png", normal + ["+append"])
    for key, name in (("head","Head_and_Camera.png"), ("optics","Camera_Optics.png"),
                      ("edge","Head_Edge.png"), ("front","Front.png")):
        shutil.copyfile(after/(key+".png"), destination/name)

    qa_path = ROOT/"ArmorDetail_Validation.json"
    if destination == (ROOT/"Renders"/"ArmorDetail").resolve():
        evidence = {}
        pairs = [(key, before/(key+".png"), after/(key+".png"))
                 for key in ("head","optics","shin","toe","shoulder")]
        pairs.append(("normal_strength_0_and_1", after/"normal_0.png", after/"normal_1.png"))
        for key, left, right in pairs:
            compare = subprocess.run([magick, "compare", "-metric", "RMSE", str(left), str(right), "null:"],
                                     capture_output=True, text=True)
            score = re.search(r"\(([-+.\deE]+)\)", compare.stderr)
            if compare.returncode != 1 or not score or float(score[1]) <= .0001:
                raise ValueError(f"Comparison {key} failed: {compare.stderr}")
            item = dict(normalized_rmse=float(score[1]),
                        sha256=[hashlib.sha256(path.read_bytes()).hexdigest() for path in (left,right)])
            if key in VIEWS:
                name, target, look, scale, dims = VIEWS[key]
                item.update(camera=name, target_m=target, view_from=look, ortho_scale_m=scale, resolution=dims)
            elif key == "shoulder":
                item.update(camera="04 | Shoulder reference match", resolution=[672,1024])
            else:
                item.update(resolution=[820,580], surface="Single neutral finish, unchanged mesh and lights")
            evidence[key] = item
        qa = json.loads(qa_path.read_text(encoding="utf-8"))
        qa["render_comparisons"] = evidence
        qa_path.write_text(json.dumps(qa, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")


if __name__ == "__main__":
    cli = sys.argv[sys.argv.index("--")+1:]
    if cli and cli[0] == "--boards":
        before, after, dest = (Path(p).resolve() for p in cli[1:])
        comparison_boards(before, after, dest)
    else:
        parser = argparse.ArgumentParser()
        parser.add_argument("model", type=Path)
        parser.add_argument("output_dir", type=Path)
        parser.add_argument("views", nargs="+", choices=[*VIEWS, "front", "shoulder", "normal"])
        parser.add_argument("--samples", type=int)
        args = parser.parse_args(cli)
        render(args.model, args.output_dir.resolve(), args.views, args.samples)
