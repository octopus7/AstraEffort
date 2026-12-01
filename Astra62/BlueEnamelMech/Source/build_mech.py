"""Run with Blender 4.5+ in background. Pass -- --render to render the review cameras."""

import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(HERE))
import mech_assemblies as mech
from mech_geometry import PARTS, TARGETS, collection, pivot
from mech_materials import basic, materials, attach_masks
from projection_uv import make_masks, pack


def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()


def camera(col,label,loc,target,scale):
    data=bpy.data.cameras.new(label)
    obj=bpy.data.objects.new(label,data)
    col.objects.link(obj)
    obj.location=loc
    aim(obj,target)
    data.type="ORTHO"
    data.ortho_scale=scale
    data.clip_end=250
    return obj


def light(col,label,loc,target,power,size,color,ratio=1.0):
    data=bpy.data.lights.new(label,"AREA")
    obj=bpy.data.objects.new(label,data)
    col.objects.link(obj)
    obj.location=loc
    aim(obj,target)
    data.energy=power
    data.shape="RECTANGLE"
    data.size=size
    data.size_y=size*ratio
    data.color=color
    return obj


def studio(scene):
    col=collection("90 • Studio / review cameras",scene.collection)
    # The stage is deliberately separate from the mechanical asset and its UV sets.
    ground=bpy.data.meshes.new("Studio sweep")
    ground.from_pydata([(-120,-120,-.002),(120,-120,-.002),(120,120,-.002),(-120,120,-.002)],
                       [],[(0,1,2,3)])
    floor=bpy.data.objects.new("Studio | ground",ground)
    col.objects.link(floor)
    ground.materials.append(basic("Studio | warm grey",(.30,.288,.269),0,.83)[0])
    floor.hide_select=True
    floor.hide_set(True)
    for args in [
        ("Key • high softbox",(-4,-5.5,8),(0,0,2.65),940,5.1,(1,.925,.835),.78),
        ("Fill • silver card",(4.6,-3.0,5.5),(0,0,2.8),685,3.2,(.83,.90,1),1.55),
        ("Rim • rear strip",(2.3,3.5,7.2),(0,.1,3.0),1150,3.3,(1,.85,.70),1.5),
        ("Edge • left strip",(-3.5,1.2,4.3),(0,0,2.4),470,1.3,(.75,.86,1),3.1),
        ("Cabin • instrument bounce",(0,-.409,4.263),(0,.16,3.73),5.0,.37,(1,.82,.62),.51)
    ]:
        obj=light(col,*args)
        obj.hide_set(True)
    front=camera(col,"01 | Frontal assembly",(5.65,-16.8,5.90),(0,0,2.46),5.62)
    rear=camera(col,"02 | Rear drivetrain",(-8.5,14.2,6.46),(0,.06,2.45),5.64)
    detail=camera(col,"03 | Canopy and shoulder",(3.3,-8.0,4.96),(.29,-.08,4.03),2.67)
    for obj in (front,rear,detail):
        obj.hide_set(True)
    scene.camera=front
    return front,rear,detail


def setup_render(scene):
    scene.render.engine="CYCLES"
    scene.cycles.samples=40
    scene.cycles.use_denoising=True
    scene.cycles.adaptive_threshold=.045
    scene.cycles.max_bounces=9
    scene.cycles.transmission_bounces=6
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.color_mode="RGB"
    scene.render.resolution_x,scene.render.resolution_y=1180,1280
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform="AgX"
    world=scene.world or bpy.data.worlds.new("Soft studio environment")
    scene.world=world
    world.use_nodes=True
    bg=world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value=(.68,.73,.78,1)
    bg.inputs[1].default_value=.34


def render_views(scene,cams,quick=False):
    out=ROOT/"Renders"
    out.mkdir(exist_ok=True)
    # Device choice is local to the render invocation; the saved file opens on CPU or GPU.
    prefs=bpy.context.preferences.addons["cycles"].preferences
    for mode in ("OPTIX","CUDA"):
        try:
            prefs.compute_device_type=mode
            prefs.refresh_devices()
            enabled=False
            for dev in prefs.devices:
                dev.use=dev.type==mode
                enabled=enabled or dev.use
            if enabled:
                scene.cycles.device="GPU"
                print("Render device:",mode,flush=True)
                break
        except (TypeError,RuntimeError):
            continue
    for cam,name in zip(cams,("Blockout_Front","Blockout_Rear","Cockpit_and_Drive")):
        scene.camera=cam
        if name=="Cockpit_and_Drive":
            scene.render.resolution_x,scene.render.resolution_y=1350,1000
        if quick:
            scene.render.resolution_percentage=44
            scene.cycles.samples=9
        scene.render.filepath=str(out/(name+".png"))
        bpy.ops.render.render(write_still=True)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.unit_settings.system="METRIC"
    scene.unit_settings.length_unit="METERS"
    bpy.context.preferences.filepaths.save_version=0
    group=collection("BLUE ENAMEL MECH",scene.collection)
    ch=collection("01 • Chassis / power cassette",group)
    cb=collection("02 • Cockpit / sensor turret",group)
    la=collection("03 • L arm / enamel shoulder",group)
    ra=collection("04 • R arm / open shoulder",group)
    ll=collection("05 • L leg / open shank",group)
    rl=collection("06 • R leg / enamel shank",group)
    mats=materials()
    root=pivot("MECH | chassis root",(0,0,0),None,ch)
    base=mech.Bench(ch,1003,mats)
    torso=mech.spine_and_power(base,root)
    mech.frame_and_power(base,torso)
    cabin=mech.Bench(cb,1002,mats)
    mech.cockpit(cabin,torso)
    mech.sensor(cabin,torso)
    for sign,arm,leg in [(1,la,ll),(-1,ra,rl)]:
        mech.arms(mech.Bench(arm,1004,mats),torso,sign)
        mech.legs(mech.Bench(leg,1005,mats),root,sign)
    print(f"Built {len(PARTS)} mechanical meshes; packing UVs.",flush=True)
    uv=pack()
    print("UV:",json.dumps(uv),flush=True)
    paths=make_masks(ROOT/"Textures")
    attach_masks(mats["paint"],paths)
    scene["projection_layout"]=json.dumps(uv)
    scene["tracked_cylinders"]=json.dumps(TARGETS)
    txt=bpy.data.texts.new("START HERE | Assembly and projection")
    txt.write("BLUE ENAMEL MECH  /  MECHANICAL BLOCKOUT\n\n"
              "Front = -Y, up = Z. Dimensions in metres. Select the named axis empties in the Outliner. "
              "Pitch hinges rotate around local X, yaw around Z, and the jaw pins around Y. "
              "The ten telescopic drives aim between separate link-mounted eyes. "
              "This is a neutral mechanical blocking pose, without gait or collision solving.\n\n"
              "PROJECTION UV  |  Five unique 4K UDIM tiles. No mirrored or stacked surfaces. "
              "Each island has an 8 px bounding-box border per side. "
              "All material image inputs use the Projection UV. Tile layout and base density:\n")
    for tile,info in uv.items():
        txt.write(f"  {tile}  {info['name']}  —  {info['base_px_per_m']} px/m before part weighting\n")
    txt.write("\nCOATING  |  In material 01, COVERAGE white = cobalt enamel, black = exposed substrate. "
              "OXIDE white = rough dielectric rust on exposed substrate, black = bare metallic steel. "
              "Both 4K grayscale PNGs are packed and supplied in Textures. "
              "Open either in the Image Editor for painting; save edited images when finished. "
              "The unpainted castings use procedural oxide thresholds. "
              "Sliding piston rods use a separate polished metal finish.\n")
    cams=studio(scene)
    setup_render(scene)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=="VIEW_3D":
                sp=area.spaces.active
                sp.region_3d.view_rotation=cams[0].rotation_euler.to_quaternion()
                sp.region_3d.view_distance=7.7
                sp.region_3d.view_location=(0,0,2.48)
                sp.region_3d.view_perspective="ORTHO"
                sp.overlay.show_extras=False
                sp.overlay.show_relationship_lines=False
                sp.overlay.show_floor=False
                sp.shading.type="MATERIAL"
                sp.shading.color_type="MATERIAL"
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.update()
    scene.render.filepath="//Renders/Blockout_Front.png"
    dest=ROOT/"BlueEnamelMech_Blockout.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
    print("Saved",dest,flush=True)
    if "--render" in sys.argv or "--quick" in sys.argv:
        render_views(scene,cams,"--quick" in sys.argv)


if __name__=="__main__":
    main()
