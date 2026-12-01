"""Build individual mechanical assemblies against the saved shoulder, or assemble all eight."""

import argparse
import importlib
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
from build_mech import aim, camera
from mech_assemblies import Bench
from mech_geometry import CHARTS, PARTS, REST, TARGETS, collection
from mech_materials import attach_masks, node
from projection_uv import TILES, make_masks, pack, tile_origin


# Every assembly owns a UV tile. Positions are in rest-space metres.
# Preview cameras look from the front unless the assembly is best seen from behind.
REGIONS = {
    "head": (1007, "Sensor head", 2350, (.10, -.02, 4.73), (3, -9, 2.6), 1.31),
    "arms": (1008, "Arms and grippers", 1550, (1.43, -.05, 2.97), (3.4, -10, 1.9), 2.65),
    "feet": (1009, "Ankle cradles and feet", 1700, (.91, -.12, .31), (4, -8, 3.3), 1.87),
    "shins": (1011, "Knees and lower legs", 1650, (-.85, -.015, 1.09), (-3.8, -9, 1.9), 1.95),
    "cabin": (1012, "Cabin interior", 2250, (0, -.025, 3.89), (.65, -7, -.82), 1.48),
    "core": (1013, "Core exterior", 1600, (0, .14, 3.65), (-4.6, 8, 2.35), 2.57),
    "canopy": (1014, "Tempered canopy", 2050, (0, -.30, 3.95), (3.5, -9, 1.8), 1.93),
    "thighs": (1015, "Upper legs", 1600, (.71, .02, 2.13), (3, -9, 1.8), 1.90),
}
MAT_KEYS = ("paint", "cast", "dark", "rim", "nickel", "chrome", "bronze",
            "rubber", "seat", "belt", "inside", "scope", "display", "lamp", "glass")
EXTRA_TILES = {
    1016: ("Unpainted shoulder, arm and gripper", 1600),
    1017: ("Cobalt shin guard • projection surface", 2100),
    1018: ("Cobalt canopy trim • projection surface", 2200),
    1019: ("Rear cooling cassette and pipework", 1450),
    1020: ("Differential and waist transmission", 1550),
    1021: ("Right hip and upper leg", 1550),
}


def production_tile(region, obj):
    paint = obj.active_material.node_tree.nodes.get("COVERAGE") is not None
    if region == "arms" and obj.name.startswith("Arm detail | R "):
        return 1016
    if region == "thighs" and obj.name.startswith("Thigh detail | R "):
        return 1021
    if region == "shins" and paint:
        return 1017
    if region == "canopy" and paint:
        return 1018
    if region == "core":
        center = obj.matrix_world.translation
        if center.y > .40:
            return 1019
        if center.z < 3.20:
            return 1020
    return REGIONS[region][0]


class PartContext:
    def __init__(self, bench, protected):
        self.bench = bench
        self.protected = protected

    @staticmethod
    def obj(name):
        return bpy.data.objects[name]

    def remove(self, *names):
        for name in names:
            obj = self.obj(name)
            if obj.type != 'MESH' or name in self.protected:
                raise ValueError("Cannot replace protected object " + name)
            bpy.data.objects.remove(obj, do_unlink=True)


def enable_gpu(scene):
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for mode in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = mode
            prefs.refresh_devices()
            for dev in prefs.devices:
                dev.use = dev.type == mode
            if any(dev.use for dev in prefs.devices):
                scene.cycles.device = 'GPU'
                return
        except (TypeError, RuntimeError):
            continue


def close_camera(scene, region):
    _, label, _, point, direction, size = REGIONS[region]
    studio = bpy.data.collections["90 • Studio / review cameras"]
    cam = camera(studio, "Detail | " + label, Vector(point) + Vector(direction), point, size)
    cam.hide_set(True)
    return cam


def local_masks(material, tile, preview):
    tree = material.node_tree
    uv = next(n for n in tree.nodes if n.type == 'UVMAP')
    offset = tree.nodes.new("ShaderNodeVectorMath")
    offset.operation = 'SUBTRACT'
    offset.label = f"Mask coordinates • UDIM {tile}"
    offset.location = (-825, 160)
    offset.inputs[1].default_value = (*tile_origin(tile), 0)
    uv.location.x -= 245
    tree.links.new(uv.outputs["UV"], offset.inputs[0])
    for key in ("COVERAGE", "OXIDE"):
        tree.links.new(offset.outputs[0], tree.nodes[key].inputs["Vector"])
    if preview:
        # A standalone shape review can use the intact coat without generating production masks.
        target = tree.nodes["Enamel coverage"].inputs[0]
        tree.links.remove(target.links[0])
        target.default_value = 1.
    else:
        attach_masks(material, make_masks(ROOT / "Textures", tile, material))


def build_region(scene, name, base_mats, index, preview):
    tile, label, density, *_ = REGIONS[name]
    CHARTS.clear()
    PARTS.clear()
    TARGETS.clear()
    TILES[tile] = (label, density)
    TILES.update(EXTRA_TILES)
    mods = importlib.import_module("Parts." + name)
    mats = base_mats.copy()
    mats["paint"] = mats["paint"].copy()
    mats["paint"].name = f"Cobalt | {label} • paint and oxide masks"
    col = collection(label + " • refinement", bpy.data.collections["BLUE ENAMEL MECH"])
    protected = {o.name for o in bpy.data.collections["L shoulder • reference refinement"].all_objects}
    protected.update(o.name for o in scene.objects if o.get("refined_region"))
    mods.build(PartContext(Bench(col, tile, mats), protected))
    if not PARTS:
        raise ValueError("No mesh was built for " + name)
    bpy.context.view_layer.update()
    for obj in PARTS:
        if obj["projection_tile"] != tile:
            raise ValueError(f"{obj.name} used another assembly's tile")
        if not preview:
            obj["projection_tile"] = production_tile(name, obj)
        obj["refined_region"] = name
        for face in obj.data.attributes["Projection island"].data:
            face.value += index
    for i, (obj, faces, _, priority) in enumerate(CHARTS):
        CHARTS[i] = (obj, faces, obj["projection_tile"], priority)
    result = pack()
    painted_tiles = {obj["projection_tile"] for obj in PARTS if obj.active_material == mats["paint"]}
    if painted_tiles:
        assert len(painted_tiles) == 1
        local_masks(mats["paint"], painted_tiles.pop(), preview)
    else:
        bpy.data.materials.remove(mats["paint"])
    if TARGETS:
        tracks = {row[0]: row for row in json.loads(scene["tracked_cylinders"])}
        tracks.update((row[0], row) for row in TARGETS)
        scene["tracked_cylinders"] = json.dumps(list(tracks.values()))
    bpy.context.view_layer.update()
    print("ASSEMBLY", name, len(PARTS), json.dumps(result), flush=True)
    return index + len(CHARTS), result


def update_layout(scene, built):
    layout = json.loads(scene["projection_layout"])
    layout.update({str(t): row for t, row in built.items()})
    for tile in list(layout):
        ids = {p.value for obj in scene.objects if obj.get("projection_tile") == int(tile)
               for p in obj.data.attributes["Projection island"].data}
        if ids:
            layout[tile]["islands"] = len(ids)
        else:
            del layout[tile]
    scene["projection_layout"] = json.dumps(layout)
    return layout


def presentation_stage():
    scene = bpy.context.scene
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = .235
    fill = bpy.data.objects["Fill • silver card"]
    fill.location = (5.6, -3.45, 3.68)
    fill.data.energy = 310
    aim(fill, (0, -.06, 3.32))
    rim = bpy.data.objects["Rim • rear strip"]
    rim.location = (1.35, 5.65, 6.65)
    rim.data.energy = 820
    aim(rim, (0, .05, 3.15))
    bpy.data.objects["Edge • left strip"].data.energy = 385
    tree = bpy.data.objects["Studio | ground"].active_material.node_tree
    floor = tree.nodes["Principled BSDF"]
    floor.inputs["Base Color"].default_value = (.285, .25, .22, 1)
    floor.inputs["Emission Color"].default_value = (.39, .323, .291, 1)
    ao = node(tree, "ShaderNodeAmbientOcclusion", "Contact of the foot pads", -570, -270)
    ao.inputs["Distance"].default_value = .40
    ao.samples = 12
    rays = node(tree, "ShaderNodeLightPath", "Studio backdrop rays", -560, -610)
    gate = node(tree, "ShaderNodeMath", "Soft cyclorama fill", -290, -290)
    gate.operation = 'MULTIPLY'
    tree.links.new(ao.outputs["AO"], gate.inputs[0])
    tree.links.new(rays.outputs["Is Camera Ray"], gate.inputs[1])
    tree.links.new(gate.outputs[0], floor.inputs["Emission Strength"])


def assembly_note(scene, layout):
    text = bpy.data.texts["START HERE | Assembly and projection"]
    text.clear()
    text.write("BLUE ENAMEL MECH  /  ARTICULATED ASSEMBLY\n\n"
               "Front is −Y and up is +Z. Dimensions are in metres. Move the named axis "
               "empties to pose the model. The ten telescopic drives use opposing tracked "
               "carriers. The hinged canopy opens about its top edge. The Shoulder clay "
               "comparison scene remains available in the scene selector.\n\n"
               "SURFACES\nOn each Cobalt material, paint the COVERAGE texture white to keep "
               "the cobalt coat, black to expose its substrate. On the OXIDE texture, white "
               "selects the porous oxide on exposed areas and black selects bright steel. "
               "Each pair is a separate 4K UV mask. The generated enamel, cast steel, iron oxide, "
               "ground steel, abrasion and flaking images are packed in the file and also supplied under "
               "Textures/Generated. Microtexture uses metre-scale local projection so it travels "
               "with each piece; polished shafts use axial mapping.\n\n"
               "PROJECTION\nUse the unique Projection UV layer for painting, baking and decals. "
               "All tiles use an eight-pixel border per island at 4096², including rotated "
               "islands. Base density is weighted by visibility and size for each part.\n")
    for tile, row in sorted(layout.items(), key=lambda item: int(item[0])):
        text.write(f"{tile}  {row['name']} — {row['base_px_per_m']} px/m before weighting\n")
    scene["surface_textures"] = "Textures/Generated/ • four colour images and two wear masks"


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--part", choices=REGIONS)
    cli.add_argument("--preview", type=Path)
    cli.add_argument("--check", action="store_true")
    args = cli.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    if bool(args.part) != bool(args.preview):
        cli.error("--part and --preview must be used together")
    bpy.ops.wm.open_mainfile(filepath=str(ROOT / "BlueEnamelMech_Shoulder.blend"))
    scene = bpy.context.window.scene = bpy.data.scenes["Scene"]
    bpy.context.view_layer.update()
    for obj in scene.objects:
        if obj.type == 'EMPTY':
            REST[obj.name] = obj.matrix_world.translation.copy()
    base_mats = {k: next(m for m in bpy.data.materials if m.name.startswith(f"{i:02d} |"))
                 for i, k in enumerate(MAT_KEYS, 1)}
    index = 1 + max(v.value for obj in scene.objects if obj.get("projection_tile")
                    for v in obj.data.attributes["Projection island"].data)
    layout = {}
    for name in ([args.part] if args.part else REGIONS):
        index, detail = build_region(scene, name, base_mats, index, args.part is not None)
        layout.update(detail)
        if args.check:
            from check_mech import check_geometry
            print("UV CHECK", name, check_geometry(PARTS), flush=True)
    if args.part:
        scene.camera = close_camera(scene, args.part)
        scene.render.resolution_x, scene.render.resolution_y = 700, 720
        scene.render.resolution_percentage = 100
        scene.cycles.samples = 12
        scene.render.threads_mode = 'FIXED'
        scene.render.threads = 4
        scene.render.filepath = str(args.preview.resolve())
        args.preview.parent.mkdir(exist_ok=True, parents=True)
        enable_gpu(scene)
        bpy.ops.render.render(write_still=True, scene=scene.name)
        return
    from scan_finishes import apply_finishes
    apply_finishes(ROOT)
    final_layout = update_layout(scene, layout)
    assembly_note(scene, final_layout)
    presentation_stage()
    for region in REGIONS:
        close_camera(scene, region)
    front = bpy.data.objects["01 | Frontal assembly"]
    point = Vector((0, -.05, 2.43))
    yaw,elevation = math.radians(25),math.radians(14)
    sight = Vector((math.sin(yaw)*math.cos(elevation),-math.cos(yaw)*math.cos(elevation),
                    math.sin(elevation)))
    front.location = point + sight*14
    aim(front, point)
    front.data.ortho_scale = 5.48
    scene.camera = front
    scene.render.resolution_x, scene.render.resolution_y = 1300, 1500
    scene.render.resolution_percentage = 100
    scene.cycles.samples = 64
    scene.render.filepath = "//Renders/Refined_Front.png"
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active.region_3d
                view.view_location = (0, 0, 2.48)
                view.view_distance = 7.7
                view.view_rotation = front.rotation_euler.to_quaternion()
                view.view_perspective = 'ORTHO'
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "BlueEnamelMech_Refined.blend"), compress=True)


if __name__ == "__main__":
    main()
