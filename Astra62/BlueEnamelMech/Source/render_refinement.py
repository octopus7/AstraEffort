"""Render the saved physical model, its eight assemblies and the matched shoulder camera."""

import argparse
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
from build_mech import aim
from refine_parts import REGIONS, enable_gpu


OUT = ROOT / "Renders"
DETAILS = OUT / "Refinements"
KOREAN = {"head": "헤드", "arms": "팔과 그리퍼", "feet": "발과 발목 포크", "shins": "하부 다리",
          "cabin": "콕핏 내부 · 덮개 개방", "core": "코어 외부 · 후면", "canopy": "강화유리 덮개",
          "thighs": "상부 다리"}


def render(scene, cam, path, size, samples):
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.cycles.samples = samples
    scene.cycles.adaptive_threshold = .029
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True, scene=scene.name)
    print("RENDERED", path, flush=True)


def review_images(scene, views):
    if "front" in views:
        render(scene, bpy.data.objects["01 | Frontal assembly"], OUT/"Refined_Front.png", (1300,1500), 72)
    if "rear" in views:
        render(scene, bpy.data.objects["02 | Rear drivetrain"], OUT/"Refined_Rear.png", (1110,1280), 54)
    if "finish" in views:
        cam = bpy.data.objects["04 | Shoulder reference match"]
        bpy.data.collections["90 • Studio / review cameras"].objects.link(cam)
        # The saved clay comparison defines the reference-matched portrait framing.
        clay = bpy.data.scenes["Shoulder • clay comparison"]
        size = (clay.render.resolution_x, clay.render.resolution_y)
        render(scene, cam, OUT/"Refined_Shoulder_PBR.png", size, 80)
    if "clay" in views:
        clay = bpy.data.scenes["Shoulder • clay comparison"]
        size = (clay.render.resolution_x, clay.render.resolution_y)
        render(clay, clay.camera, OUT/"Refined_Shoulder_Clay.png", size, 64)
    for region in REGIONS:
        if region not in views:
            continue
        label = REGIONS[region][1]
        cam = bpy.data.objects["Detail | " + label]
        if region == "arms":
            point = Vector((-1.35, -.04, 3.30))
            cam.location = point + Vector((-3.8,-10,1.8))
            aim(cam, point)
            cam.data.ortho_scale = 2.80
        hatch = bpy.data.objects["Axis | canopy top hinge"]
        if region == "cabin":
            hatch.rotation_euler.x = math.radians(-65)
            bpy.context.view_layer.update()
        try:
            render(scene, cam, DETAILS/(region+".png"), (810,810), 58)
        finally:
            if region == "cabin":
                hatch.rotation_euler.x = 0
                bpy.context.view_layer.update()


def sheet_images():
    magick = shutil.which("magick")
    if not magick:
        raise RuntimeError("ImageMagick is required to lay out the rendered PNGs.")
    font = Path(os.environ.get("WINDIR","C:/Windows")) / "Fonts" / "malgun.ttf"
    fill, bg = "#252b2c", "#eeebe6"
    def cell(image, caption, width, height, crop=None):
        opts = ["(", str(image)]
        if crop:
            opts += ["-crop", crop, "+repage"]
        return opts + ["-resize", f"{width}x{height}", "-background", bg,
                       "-gravity", "north", "-extent", f"{width}x{height+52}",
                       "-font", font.as_posix(), "-pointsize", "23", "-fill", fill,
                       "-gravity", "southwest", "-annotate", "+18+10", caption, ")"]

    ref = ROOT / "References" / "BlueEnamelMech_GlassCockpit.png"
    # Fit each image to the same display box while preserving its source aspect ratio.
    reference = cell(ref, "원본 레퍼런스", 756, 896, "864x1024+0+0")
    current = cell(OUT/"Refined_Front.png", "Blender 렌더 · 조립 상태", 776, 896)
    subprocess.run([magick, *reference, *current, "+append", str(OUT/"Refined_Comparison.png")], check=True)
    shoulder_ref = cell(ref, "원본 · 어깨 접사", 504, 768, "672x1024+864+0")
    clay = cell(OUT/"Refined_Shoulder_Clay.png", "Blender 렌더 · 무채색 형상", 504, 768)
    finish = cell(OUT/"Refined_Shoulder_PBR.png", "Blender 렌더 · 도장과 노출 금속", 504, 768)
    subprocess.run([magick, *shoulder_ref, *clay, *finish, "+append",
                    str(OUT/"Refined_Shoulder_Comparison.png")], check=True)
    rows = []
    for offset in (0,4):
        rows.append("(")
        for name in list(REGIONS)[offset:offset+4]:
            rows += cell(DETAILS/(name+".png"), KOREAN[name], 500, 500)
        rows += ["+append", ")"]
    subprocess.run([magick, *rows, "-append", str(OUT/"Refined_Details.png")], check=True)
    finishes = [("Blue_Enamel","청색 에나멜"),("Cast_Steel","주물강"),("Iron_Oxide","산화철"),
                ("Honed_Steel","연마강"),("Abrasion","긁힘 마스크"),("Enamel_Flakes","박리 마스크")]
    material_rows = []
    for offset in (0,3):
        material_rows.append("(")
        for name,label in finishes[offset:offset+3]:
            material_rows += cell(ROOT/"Textures"/"Generated"/(name+".png"),label,360,360)
        material_rows += ["+append",")"]
    subprocess.run([magick,*material_rows,"-append",str(OUT/"Material_Sources.png")],check=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--views", nargs="+", choices=["front","rear","finish","clay",*REGIONS],
                        default=["front","rear","finish","clay",*REGIONS])
    parser.add_argument("--sheets-only", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    if not args.sheets_only:
        bpy.ops.wm.open_mainfile(filepath=str(ROOT/"BlueEnamelMech_Refined.blend"))
        scene = bpy.context.window.scene = bpy.data.scenes["Scene"]
        DETAILS.mkdir(exist_ok=True)
        enable_gpu(scene)
        review_images(scene, args.views)
    complete = all((DETAILS/(name+".png")).exists() for name in REGIONS)
    if args.sheets_only or (complete and (OUT/"Refined_Shoulder_Clay.png").exists()):
        sheet_images()


if __name__ == "__main__":
    main()
