"""Render real saved milestones using common review cameras and assemble the Markdown figures."""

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
OUT = ROOT / "Renders" / "Process"
FRAMES = OUT / "Frames"
sys.dont_write_bytecode = True
sys.path.insert(0,str(HERE))
from build_mech import camera, light, setup_render
from mech_geometry import collection
from mech_materials import basic
from render_refinement import render


def review_scene():
    scene = bpy.data.scenes.new("Process comparison")
    model = bpy.data.collections["BLUE ENAMEL MECH"]
    scene.collection.children.link(model)
    studio = collection("Process | studio",scene.collection)
    floor = bpy.data.objects["Studio | ground"]
    studio.objects.link(floor)
    m,p = basic("Process | neutral stage",(.25,.235,.22),0,.85)
    p.inputs["Emission Color"].default_value = (.23,.215,.20,1)
    p.inputs["Emission Strength"].default_value = .72
    floor.data.materials[0] = m
    for name,pos,target,power,size,color,ratio in [
        ("key",(-4,-5.9,8.4),(0,0,2.65),825,4.2,(1,.955,.89),1.0),
        ("fill",(5.5,-3.4,3.8),(0,0,3.2),320,3.0,(.88,.94,1),1.4),
        ("rim",(1.5,5.1,6.3),(0,.1,3.0),780,3.2,(1,.88,.77),1.5),
        ("cab",(.04,-.41,4.25),(0,.16,3.7),4,.34,(1,.84,.64),.50),
    ]:
        light(studio,"Process | "+name,pos,target,power,size,color,ratio)
    setup_render(scene)
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (.64,.67,.70,1)
    bg.inputs[1].default_value = .24
    scene.cycles.device = 'CPU'
    bpy.context.window.scene = scene
    bpy.context.view_layer.update()
    return scene, studio, model


def neutral_materials(model):
    finishes = {}
    for key,color,metal,rough in [
        ("casting",.245,.15,.48),("wear face",.39,.37,.33),("painted surface",.335,.08,.46),
        ("recess",.112,.10,.52),("seal or lining",.072,0,.57),("belt",.215,0,.66),
        ("clear pane",.985,0,.036),("dial",.145,.16,.28)
    ]:
        m,p = basic("Process | "+key,(color,color,color),metal,rough)
        if key == "clear pane":
            p.inputs["Transmission Weight"].default_value = 1
            p.inputs["IOR"].default_value = 1.51
        finishes[key] = m
    codes = {"02":"casting","03":"recess","04":"wear face","05":"wear face","06":"wear face",
             "07":"casting","08":"seal or lining","09":"seal or lining","10":"belt",
             "11":"recess","12":"dial","13":"dial","14":"belt","15":"clear pane"}
    for obj in model.all_objects:
        if obj.type != 'MESH':
            continue
        for i,mat in enumerate(obj.data.materials):
            if not mat or mat.name.startswith("Process |"):
                continue
            if mat.use_nodes and mat.node_tree.nodes.get("COVERAGE"):
                key = "painted surface"
            elif "glass" in mat.name.lower() or "laminate edge" in mat.name.lower():
                key = "clear pane"
            else:
                key = codes.get(mat.name[:2],"casting")
            obj.data.materials[i] = finishes[key]


def shape_frame(scene,studio,model,stage):
    target = Vector((0,-.05,2.43))
    a,e = math.radians(25), math.radians(14)
    sight = Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    cam = camera(studio,"Process | common assembly",target+14*sight,target,5.48)
    neutral_materials(model)
    scene.render.image_settings.color_mode = 'BW'
    render(scene,cam,FRAMES/(stage+"_shape.png"),(522,624),36)


def finish_frame(scene, studio, model, stage):
    shoulder = set(bpy.data.collections["L shoulder • reference refinement"].all_objects)
    hidden = [o for o in model.all_objects if o.type == 'MESH' and o not in shoulder and not o.hide_render]
    for obj in hidden:
        obj.hide_render = True
    guide = bpy.data.objects["04 | Shoulder reference match"]
    rot = guide.rotation_euler.to_quaternion()
    loc = guide.location.copy() + (rot@Vector((0,.18,0)))
    cam = camera(studio,"Process | shoulder surface",loc,loc+rot@Vector((0,0,-1)),1.11)
    render(scene,cam,FRAMES/(stage+"_finish.png"),(544,620),52)
    for obj in hidden:
        obj.hide_render = False


def cockpit_frames(scene, studio, stage):
    target = Vector((0,-.13,3.90))
    cam = camera(studio,"Process | common cockpit",target+Vector((.9,-8.2,-.50)),target,1.76)
    render(scene,cam,FRAMES/(stage+"_cabin.png"),(478,528),48)
    if stage == "final":
        hatch = bpy.data.objects["Axis | canopy top hinge"]
        hatch.rotation_euler.x = math.radians(-65)
        bpy.context.view_layer.update()
        render(scene,cam,FRAMES/"final_open_cabin.png",(478,528),48)
        hatch.rotation_euler.x = 0
        bpy.context.view_layer.update()


def render_stages():
    for stage,suffix in (("blockout","Blockout"),("shoulder","Shoulder"),("final","Refined")):
        bpy.ops.wm.open_mainfile(filepath=str(ROOT/("BlueEnamelMech_"+suffix+".blend")))
        scene,studio,model = review_scene()
        if stage in ("blockout","final"):
            cockpit_frames(scene,studio,stage)
        if stage in ("shoulder","final"):
            finish_frame(scene,studio,model,stage)
        shape_frame(scene,studio,model,stage)


def boards():
    magick = shutil.which("magick")
    if not magick:
        raise RuntimeError("ImageMagick is required to assemble stage figures.")
    font = (Path(os.environ.get("WINDIR","C:/Windows"))/"Fonts"/"malgun.ttf").as_posix()
    def strip(name,rows,width,height):
        cmd = [magick]
        for path,caption in rows:
            if not path.is_file():
                raise FileNotFoundError(path)
            cmd.extend(["(",str(path),"-resize",f"{width}x{height}","-background","#eeebe6",
                        "-gravity","north","-extent",f"{width}x{height+52}","-font",font,
                        "-pointsize","22","-fill","#252b2c","-gravity","southwest",
                        "-annotate","+15+11",caption,")"])
        subprocess.run([*cmd,"+append",str(OUT/name)],check=True)
    strip("Structure_Stages.png",[(FRAMES/"blockout_shape.png","초기 기계 블로킹"),
                                  (FRAMES/"shoulder_shape.png","파란 어깨 구조 수정"),
                                  (FRAMES/"final_shape.png","8개 부위 통합 후")],522,624)
    # These three PNGs are the retained production renders at the actual handoffs.
    strip("Assembly_Progression.png",[(FRAMES/"First_Four_Assemblies.png","헤드·팔·발·하부 다리"),
                                      (FRAMES/"Cabin_and_Core_Added.png","콕핏 내부·코어 외부 추가"),
                                      (FRAMES/"Eight_Before_Foot.png","콕핏 덮개·상부 다리 추가")],480,556)
    strip("Finish_Stages.png",[(FRAMES/"shoulder_finish.png","기존 도장·부식 재질"),
                               (FRAMES/"final_finish.png","생성 이미지와 박리 마스크 적용")],544,620)
    strip("Cockpit_Stages.png",[(FRAMES/"blockout_cabin.png","초기 콕핏 · 닫힘"),
                                (FRAMES/"final_cabin.png","개선된 콕핏 · 닫힘"),
                                (FRAMES/"final_open_cabin.png","개선된 콕핏 · 65° 개방")],478,528)
    strip("Foot_Stages.png",[(FRAMES/"Foot_Before.png","1차 발 · 폭 0.866 m"),
                             (ROOT/"Renders"/"Refinements"/"feet.png","비례 수정 후 · 폭 1.116 m")],660,660)


if __name__ == "__main__":
    FRAMES.mkdir(parents=True,exist_ok=True)
    if "--sheets-only" not in sys.argv:
        render_stages()
    boards()
