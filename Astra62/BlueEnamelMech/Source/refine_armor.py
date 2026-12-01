"""Build the editable armor and optical pass from the preserved Refined assembly."""

import argparse
import importlib
import json
import sys
from pathlib import Path

import bpy

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True

from armor_normals import bake, image_file, install, substrate_group
from mech_assemblies import Bench
from mech_geometry import CHARTS, PARTS, REST, TARGETS, collection
from projection_uv import TILES, make_masks, pack, tile_origin
from refine_parts import MAT_KEYS, PartContext, update_layout


MODULES = {
    "armor_toe": (1022, "Rolled shoe wear strip", 2600),
    "armor_shin": (1023, "Shin return and fasteners", 2250),
    "armor_upper": (1024, "Shoulder and canopy fittings", 2180),
    "camera_optics": (1025, "Camera objectives", 3500),
    "head_edge": (1026, "Sensor head casing", 2700),
}
TEXTURES = ROOT / "Textures" / "ArmorDetail"
MODEL = ROOT / "BlueEnamelMech_ArmorDetail.blend"


def build_module(name, scene, mats, first_id):
    tile, title, density = MODULES[name]
    CHARTS.clear()
    PARTS.clear()
    TARGETS.clear()
    TILES[tile] = (title, density)
    col = collection(title + " • detail", bpy.data.collections["BLUE ENAMEL MECH"])
    local_mats = dict(mats)
    paint = local_mats["paint"] = mats["paint"].copy()
    paint.name = "Cobalt | " + title
    offset = paint.node_tree.nodes["COVERAGE"].inputs["Vector"].links[0].from_node
    assert offset.operation == 'SUBTRACT'
    offset.inputs[1].default_value = (*tile_origin(tile), 0)
    offset.label = f"Mask coordinates · UDIM {tile}"
    ctx = PartContext(Bench(col, tile, local_mats), set())
    ctx.root, ctx.texture_dir = ROOT, TEXTURES
    module = importlib.import_module("Parts." + name)
    module.apply(ctx)
    bpy.context.view_layer.update()
    for obj in PARTS:
        obj["armor_detail_pass"] = name
        for face in obj.data.attributes["Projection island"].data:
            face.value += first_id
        if name == "camera_optics" or name == "head_edge":
            obj["refined_region"] = "head"
        elif name == "armor_upper" and ("canopy" in obj.name.lower() or "header" in obj.name.lower()):
            obj["refined_region"] = "canopy"
    layout = pack() if CHARTS else {}
    if any(paint in obj.data.materials[:] for obj in PARTS):
        paths = make_masks(TEXTURES, tile, paint)
        for key, path in zip(("COVERAGE", "OXIDE"), paths):
            paint.node_tree.nodes[key].image = image_file(path, ROOT)
    else:
        bpy.data.materials.remove(paint)
    if hasattr(module, "finish"):
        module.finish(ctx)
    print("ASSEMBLED", name, len(PARTS), flush=True)
    return first_id + len(CHARTS), layout


def build(parts, output):
    bpy.ops.wm.open_mainfile(filepath=str(ROOT / "BlueEnamelMech_Refined.blend"))
    scene = bpy.context.window.scene = bpy.data.scenes["Scene"]
    bpy.context.view_layer.update()
    for obj in scene.objects:
        if obj.type == 'EMPTY':
            REST[obj.name] = obj.matrix_world.translation.copy()
    template = bpy.data.objects["L shoulder | pressed cobalt guard"].active_material
    materials = {k: next(m for m in bpy.data.materials if m.name.startswith(f"{i:02d} |"))
                 for i, k in enumerate(MAT_KEYS[1:], 2)}
    materials["paint"] = template
    index = 1 + max(f.value for o in scene.objects if o.get("projection_tile")
                    for f in o.data.attributes["Projection island"].data)
    TEXTURES.mkdir(parents=True, exist_ok=True)
    layouts = {}
    for name in parts:
        index, result = build_module(name, scene, materials, index)
        layouts.update(result)
    update_layout(scene, layouts)
    group = substrate_group(template.node_tree.nodes["Exposed substrate • polished steel / oxide"].node_tree)
    groups = {}
    for obj in scene.objects:
        if obj.get("projection_tile") and obj.active_material.node_tree.nodes.get("Fired cobalt enamel • dielectric"):
            groups.setdefault((obj["projection_tile"], obj.active_material), []).append(obj)
    stats = []
    for (tile, mat), objects in sorted(groups.items(), key=lambda pair: pair[0][0]):
        path = TEXTURES / f"Armor_Steps_{tile}.png"
        stats.append(bake(tile, objects, mat, path))
        print("BAKED", json.dumps(stats[-1]), flush=True)
        install(mat, image_file(path, ROOT), group)
    scene["armor_detail_normal_bakes"] = json.dumps(stats)
    note = bpy.data.texts.new("Armor detail | paint, optics and editable bends")
    note.write("The cobalt panels have individual 4K tangent-space (+Y) normal maps. "
               "ARMOR_STEP_NORMAL controls shallow tooling and coating thickness on steel, oxide and enamel. "
               "The coverage and oxide maps remain independently paintable on the Projection UV layer. "
               "The folded hardware keeps its live forming modifiers. The head uses its own generated, "
               "non-repeating photographic edge projection.\n")
    from render_armor import VIEWS, study_camera
    for view in VIEWS:
        study_camera(scene, view)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(output.resolve()), compress=True, relative_remap=False)
    return stats


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--parts", nargs="*", choices=MODULES, default=list(MODULES))
    parser.add_argument("--output", type=Path, default=MODEL)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    build(args.parts, args.output)
