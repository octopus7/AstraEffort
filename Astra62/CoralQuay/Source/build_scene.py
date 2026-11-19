"""Build Coral Quay with Blender 4.5 LTS in background mode. See README.md."""

import base64
import gzip
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from citykit import Block, ROOT, collection
import district
import landmarks
import motion
import streets
import web_export


ASSETS=ROOT / "StaticWeb" / "coral-quay" / "assets"
CAMERAS={
    "overview":((2.1,-.4,2.15),(76,-108,86),126.5),
    "market":((-11.0,-6.8,5.25),(48,-77,48),54.0),
    "harbor":((22.5,-4.1,4.70),(82,-62,46),65.0),
}


def y_up(v):
    return [v[0],v[2],-v[1]]


def frame_city(objects,target,offset):
    look=(-Vector(offset)).to_track_quat("-Z","Y")
    right=look @ Vector((1,0,0))
    up=look @ Vector((0,1,0))
    axes=np.array([list(right),list(up)])
    extents=[]
    bpy.context.view_layer.update()
    for obj in objects:
        p=np.empty(len(obj.data.vertices)*3,"f4")
        obj.data.vertices.foreach_get("co",p)
        matrix=np.array(obj.matrix_world)
        xy=(p.reshape(-1,3) @ matrix[:3,:3].T+matrix[:3,3]) @ axes.T
        extents.extend((xy.min(axis=0),xy.max(axis=0)))
    low=np.min(extents,axis=0)
    high=np.max(extents,axis=0)
    width=max((high[0]-low[0])/.94,1.60*(high[1]-low[1])/.925)
    shift=(high+low)*.5-axes @ np.array(target)
    focus=Vector(target)+right*float(shift[0])+up*float(shift[1])
    return tuple(focus),float(width)


def setup(scene,objects):
    studio=collection("Studio/Cameras and lights")
    world=bpy.data.worlds.new("Clear maritime sky")
    scene.world=world
    world.use_nodes=True
    bg=world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value=(.72,.84,1.0,1)
    bg.inputs["Strength"].default_value=.59
    floor=Block("Matte sea-glass backdrop","Studio/Backdrop")
    floor.box((0,0,-3.00),(1600,1600,.60),"#bacfc7")
    floor.finish()
    sun_data=bpy.data.lights.new("Afternoon sun","SUN")
    sun_data.energy=2.7
    sun_data.color=(1.0,.897,.754)
    sun_data.angle=math.radians(8)
    sun=bpy.data.objects.new("Afternoon sun",sun_data)
    studio.objects.link(sun)
    sun.location=(-41,-64,79)
    sun.rotation_euler=(-sun.location).to_track_quat("-Z","Y").to_euler()
    area_data=bpy.data.lights.new("Harbor skylight","AREA")
    area_data.energy=5500
    area_data.shape="DISK"
    area_data.size=54
    area_data.color=(.71,.84,1)
    area=bpy.data.objects.new("Harbor skylight",area_data)
    studio.objects.link(area)
    area.location=(62,31,64)
    area.rotation_euler=(-area.location).to_track_quat("-Z","Y").to_euler()
    camera_file={}
    for key,(target,offset,width) in CAMERAS.items():
        if key=="overview":
            target,width=frame_city(objects,target,offset)
        data=bpy.data.cameras.new(key.title())
        data.type="ORTHO"
        data.ortho_scale=width
        data.sensor_fit="HORIZONTAL"
        data.clip_start=.1
        data.clip_end=650
        cam=bpy.data.objects.new("View · "+key, data)
        studio.objects.link(cam)
        cam.location=Vector(target)+Vector(offset)
        cam.rotation_euler=(-Vector(offset)).to_track_quat("-Z","Y").to_euler()
        camera_file[key]={"target":y_up(target),"offset":y_up(offset),"width":width}
        if key=="overview":
            scene.camera=cam
    scene.render.engine="CYCLES"
    scene.cycles.samples=28
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=5
    scene.cycles.diffuse_bounces=3
    scene.cycles.glossy_bounces=2
    scene.cycles.transparent_max_bounces=2
    scene.render.resolution_x=1920
    scene.render.resolution_y=1200
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.color_mode="RGB"
    scene.render.image_settings.color_depth="8"
    scene.render.film_transparent=False
    scene.view_settings.view_transform="AgX"
    scene.view_settings.look="AgX - Medium High Contrast"
    scene.view_settings.exposure=.08
    scene.unit_settings.system="METRIC"
    scene.render.filepath="//../Renders/Overview.png"
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=="VIEW_3D":
                space=area.spaces.active
                space.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
                space.region_3d.view_distance=101
                space.region_3d.view_location=Vector(scene.camera.location)-Vector(CAMERAS["overview"][1])
                space.region_3d.view_perspective="CAMERA"
                space.region_3d.view_camera_zoom=3
                space.shading.type="SOLID"
                space.shading.color_type="TEXTURE"
                space.overlay.show_overlays=False
    return camera_file


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.name="Coral Quay"
    scene["Architecture"]="22 buildings in nine blocks. One Blender unit is one metre."
    scene["Artwork"]="ImageGen surfaces and purpose-scaled UVs. See ArtSource/uv-report.json."
    bpy.context.preferences.filepaths.save_version=0
    print("BUILDING THE SHOPPING STREETS",flush=True)
    district.build()
    print("BUILDING THE FOUR LANDMARKS",flush=True)
    landmarks.build()
    print("BUILDING THE CITY AND HARBOR",flush=True)
    streets.build()
    motion.configure(scene)
    objects=[obj for obj in scene.objects if obj.type=="MESH"]
    camera_file=setup(scene,objects)
    ASSETS.mkdir(parents=True,exist_ok=True)
    (ROOT/"Scene").mkdir(exist_ok=True)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"Scene"/"CoralQuay.blend"),compress=True)
    (ASSETS/"cameras.json").write_text(json.dumps(camera_file,indent=2)+"\n",encoding="utf-8")
    print("EXPORTING ANIMATED GLB",flush=True)
    report=web_export.export(ASSETS/"coral-quay.glb",objects)
    # Classic scripts are readable by browsers on file://. Hosted pages fetch
    # the GLB directly, so the offline copy costs no transferred bytes on HTTP.
    compressed=gzip.compress((ASSETS/"coral-quay.glb").read_bytes(),compresslevel=8,mtime=0)
    offline={"gzip":base64.b64encode(compressed).decode("ascii"),"cameras":camera_file}
    (ASSETS/"local-scene.js").write_text("window.CoralQuayLocal="+json.dumps(offline,separators=(",",":"))+";\n",encoding="ascii")
    report["buildings"]=len(district.ADDRESSES)+1+4
    report["imagegen_originals"]=len(list((ROOT/"ArtSource"/"Generated").glob("*.png")))
    (ROOT/"ArtSource"/"uv-report.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print("EXPORTED",report["triangles"],"triangles,",report["web_bytes"],"bytes",flush=True)


if __name__=="__main__":
    main()
