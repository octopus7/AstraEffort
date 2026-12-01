"""Reopen the delivered assembly and check geometry, edited materials and rig motion."""

import argparse
import hashlib
import json
import math
import sys
from collections import Counter
from pathlib import Path

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True

from check_mech import check_drives, check_geometry
from mech_assemblies import CAB_N
from verify_refinement import canopy_sweep, closed_window_sightlines, foot_support, shoulder_signature, world_bvh


def original_masks(scene):
    result = {}
    for obj in scene.objects:
        if obj.get("projection_tile") not in {1006,1017,1018} or not obj.active_material:
            continue
        nodes = obj.active_material.node_tree.nodes
        if nodes.get("Fired cobalt enamel • dielectric"):
            result[obj.name] = [hashlib.sha256(nodes[key].image.packed_file.data).hexdigest()
                                for key in ("COVERAGE", "OXIDE")]
    return result


def normal_checks(scene):
    records = json.loads(scene["armor_detail_normal_bakes"])
    assert {r["tile"] for r in records} == {1006,1017,1018,1022}
    for row in records:
        mat = bpy.data.objects[row["objects"][0]].active_material
        nodes = mat.node_tree.nodes
        normal, texture = nodes["ARMOR_STEP_NORMAL"], nodes["ARMOR_STEP_MAP"]
        assert normal.space == 'TANGENT' and normal.uv_map == "Projection"
        assert normal.inputs["Color"].links[0].from_node == texture
        assert texture.inputs[0].links[0].from_node == nodes["COVERAGE"].inputs[0].links[0].from_node
        sub = nodes["Exposed substrate • polished steel / oxide"]
        assert sub.inputs["Pressed normal"].links[0].from_node == normal
        assert sub.inputs["Oxide coverage"].links[0].from_node == nodes["OXIDE"]
        assert nodes["Enamel coverage"].inputs[0].links[0].from_node == nodes["COVERAGE"]
        for shader, expected in [(nodes["Fired cobalt enamel • dielectric"], normal),
                                 *[(n, sub.node_tree.nodes["Finish controls"]) for n in sub.node_tree.nodes
                                   if n.type == 'BSDF_PRINCIPLED']]:
            link = shader.inputs["Normal"].links[0]
            while link.from_node.type == 'BUMP':
                link = link.from_node.inputs["Normal"].links[0]
            assert link.from_node == expected, (mat.name, shader.name, link.from_node.name)
        im = texture.image
        assert tuple(im.size) == (4096,4096) and im.colorspace_settings.name == "Non-Color"
        assert im.packed_file and row["press_texels"] > 0 and row["step_texels_over_5deg"] > 0
        assert 5 < row["maximum_tilt_deg"] < 65
    return records


def packed_files():
    result = {}
    for im in bpy.data.images:
        relative = im.filepath.replace("\\", "/")
        if not relative.startswith("//Textures/ArmorDetail/"):
            continue
        path = ROOT / relative[2:]
        if not im.users:
            continue
        assert path.is_file() and im.packed_file, im.name
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        assert digest == hashlib.sha256(im.packed_file.data).hexdigest(), im.name
        assert all(p.filepath.replace("\\", "/") == relative for p in im.packed_files), im.name
        result[path.name] = dict(size_px=list(im.size), colorspace=im.colorspace_settings.name, sha256=digest)
    expected = {f"Armor_Steps_{tile}.png" for tile in (1006,1017,1018,1022)}
    expected.update(("Enamel_Coverage_1022.png", "Exposed_Oxide_1022.png"))
    assert expected <= result.keys(), expected - result.keys()
    return result


def points(obj):
    ev = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return np.asarray([tuple(ev.matrix_world @ v.co) for v in ev.data.vertices], dtype=np.float64)


def live_bends(parts):
    rows = {}
    for obj in parts:
        for mod in obj.modifiers:
            if mod.type != 'SIMPLE_DEFORM' or mod.deform_method != 'BEND':
                continue
            assert mod.show_viewport and mod.show_render
            on = points(obj)
            try:
                mod.show_viewport = False
                bpy.context.view_layer.update()
                off = points(obj)
            finally:
                mod.show_viewport = True
                bpy.context.view_layer.update()
            delta = float(np.linalg.norm(on-off, axis=1).max() * 1000)
            assert delta > .01
            rows[obj.name] = dict(modifier=mod.name, axis=mod.deform_axis,
                                  angle_degrees=round(math.degrees(mod.angle),3),
                                  maximum_displacement_mm=round(delta,3))
    assert len(rows) >= 3
    return rows


def toe_motion(parts):
    toe = bpy.data.objects["Armor toe | R outboard cobalt wear strip"]
    ankle = bpy.data.objects["R axis | ankle pitch"]
    assert toe.parent == ankle
    assert any("nickel" in m.name.lower() or m.name.startswith("05 |") for m in toe.data.materials)
    # The sheet is seated in its shoe. Check its exposed side against every neighbouring moving part.
    neighbours = [o for o in parts if o != toe and o.name != toe["seat"] and
                  o.name.startswith(("Foot detail | R ", "R ankle ram", "Shin detail | R ", "R shin armor | "))]
    graph = bpy.context.evaluated_depsgraph_get()
    rest_z = float(points(toe)[:,2].min())
    assert rest_z > .05
    try:
        for angle in (-15,-7,0,7,15):
            ankle.rotation_euler.x = math.radians(angle)
            bpy.context.view_layer.update()
            sheet = world_bvh(toe, graph)
            for obj in neighbours:
                assert not sheet.overlap(world_bvh(obj, graph)), ("Toe clearance", angle, obj.name)
    finally:
        ankle.rotation_euler.x = 0
        bpy.context.view_layer.update()
    return dict(minimum_rest_height_mm=round(rest_z*1000,2), tested_neighbours=len(neighbours),
                ankle_pitch_degrees=[-15,-7,0,7,15], intersections=0)


def verify(model, output):
    bpy.ops.wm.open_mainfile(filepath=str(ROOT / "BlueEnamelMech_Refined.blend"))
    original = shoulder_signature()
    baseline_masks = original_masks(bpy.data.scenes["Scene"])
    bpy.ops.wm.open_mainfile(filepath=str(model.resolve()))
    scene = bpy.context.window.scene = bpy.data.scenes["Scene"]
    bpy.context.view_layer.update()
    parts = [o for o in scene.objects if o.get("projection_tile")]
    assert all(o.parent for o in parts)
    assert original == shoulder_signature()
    assert original_masks(scene) == baseline_masks
    result = dict(model=model.name, blender=bpy.app.version_string, projection_meshes=len(parts),
                  new_meshes_by_assembly=dict(Counter(o["armor_detail_pass"] for o in parts if o.get("armor_detail_pass"))),
                  original_shoulder_geometry_matches=True, original_cobalt_and_oxide_masks_match=True)
    result["metric_udims"] = check_geometry(parts)
    result["triangles"] = sum(len(o.data.loop_triangles) for o in parts)
    result["armor_normals"] = normal_checks(scene)
    result["packed_detail_images"] = packed_files()
    result["editable_bends"] = live_bends(parts)
    result["hydraulic_drives"] = check_drives(scene)
    result["feet"] = foot_support(parts)
    result["toe_fit"] = toe_motion(parts)
    pane, = [o for o in parts if o.get("optical_thickness_m")]
    depths = [(pane.matrix_world @ v.co).dot(CAB_N) for v in pane.data.vertices]
    result["tempered_canopy_mm"] = round(1000*(max(depths)-min(depths)),3)
    assert abs(result["tempered_canopy_mm"]-14)<.02
    result["cabin_sightlines"] = closed_window_sightlines(scene, parts)
    result["canopy_sweep"] = canopy_sweep(scene, parts)
    if "camera_optics" in result["new_meshes_by_assembly"]:
        from Parts import camera_optics
        result["camera_optics"] = camera_optics.verify()
    visor = bpy.data.objects["Head detail | faceted overhanging visor"]
    if model.name == "BlueEnamelMech_ArmorDetail.blend" or "head_edge" in result["new_meshes_by_assembly"]:
        from Parts import head_edge
        assert visor.active_material
        result["head_edge_projection"] = head_edge.verify()
        assert set(head_edge.CHANNELS.values()) | {head_edge.SOURCE} <= result["packed_detail_images"].keys()
    output.write_text(json.dumps(result, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
    print("VERIFIED", result["projection_meshes"], result["triangles"], len(result["metric_udims"]),
          result["tempered_canopy_mm"], len(result["cabin_sightlines"]), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", type=Path, default=ROOT/"BlueEnamelMech_ArmorDetail.blend")
    parser.add_argument("--output", type=Path, default=ROOT/"ArmorDetail_Validation.json")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    verify(args.model, args.output)
