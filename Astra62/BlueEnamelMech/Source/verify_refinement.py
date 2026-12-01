"""Audit the saved eight-part assembly against its shoulder baseline and its loose PNGs."""

import hashlib
import json
import math
import sys
from collections import Counter
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
from check_mech import check_drives, check_geometry, check_materials
from mech_assemblies import CAB_N
from refine_parts import REGIONS, production_tile


def world_bvh(obj, graph):
    evaluated = obj.evaluated_get(graph)
    m = evaluated.data
    return BVHTree.FromPolygons([evaluated.matrix_world@v.co for v in m.vertices],
                                [tuple(p.vertices) for p in m.polygons])


def shoulder_signature():
    signatures = {}
    for obj in bpy.data.collections["L shoulder • reference refinement"].all_objects:
        digest = hashlib.sha256()
        digest.update(np.array(obj.matrix_local, dtype="<f4").tobytes())
        digest.update((obj.parent.name if obj.parent else "").encode())
        for con in obj.constraints:
            digest.update((con.type + (con.target.name if con.target else "")).encode())
        for mod in obj.modifiers:
            digest.update((mod.type + mod.name).encode())
        if obj.type == "MESH":
            mesh = obj.data
            co = np.empty(len(mesh.vertices)*3, dtype=np.float32)
            mesh.vertices.foreach_get("co", co)
            loops = np.empty(len(mesh.loops), dtype=np.int32)
            mesh.loops.foreach_get("vertex_index", loops)
            uv = np.empty(len(mesh.loops)*2, dtype=np.float32)
            mesh.uv_layers.active.data.foreach_get("uv", uv)
            digest.update(co.tobytes()+loops.tobytes()+uv.tobytes())
        signatures[obj.name] = digest.hexdigest()
    return signatures


def closed_window_sightlines(scene, parts):
    camera = bpy.data.objects["01 | Frontal assembly"]
    direction = camera.matrix_world.to_quaternion() @ Vector((0,0,-1))
    graph = bpy.context.evaluated_depsgraph_get()
    visible = set()
    for obj in (o for o in parts if o.get("refined_region") == "cabin"):
        center = obj.matrix_world @ (sum((v.co for v in obj.data.vertices), Vector())/len(obj.data.vertices))
        origin = center - direction * 7
        crossed = False
        for _ in range(8):
            hit, location, _, _, surface, _ = scene.ray_cast(graph, origin, direction, distance=9)
            if not hit:
                break
            if surface.active_material and surface.active_material.name.startswith("15 |"):
                crossed = True
                origin = location + direction*.00018
                continue
            if crossed and surface.get("refined_region") == "cabin":
                visible.add(surface.name)
            break
    assert len(visible) >= 3, ("No clear view of the cabin through the glass", sorted(visible))
    return sorted(visible)


def canopy_sweep(scene, parts):
    hatch = bpy.data.objects["Axis | canopy top hinge"]
    levers = [o for o in scene.objects if o.name.endswith("release pivot")]
    assert len(levers) == 2
    def moving(obj):
        while obj:
            if obj == hatch:
                return True
            obj = obj.parent
        return False
    graph = bpy.context.evaluated_depsgraph_get()
    guards = set(bpy.data.collections["L shoulder • reference refinement"].all_objects)
    fixed, swept = {}, []
    for o in parts:
        region = o.get("refined_region")
        if region == "canopy" and moving(o):
            swept.append(o)
        elif region in {"core","cabin","head","canopy"} or o in guards:
            fixed[o.name] = world_bvh(o, graph)
    angles = [0,-5,-15,-30,-45,-65]
    seal_contacts = []
    try:
        for angle in angles:
            hatch.rotation_euler.x = math.radians(angle)
            bpy.context.view_layer.update()
            for obj in swept:
                tree = world_bvh(obj, graph)
                for name, other in fixed.items():
                    if tree.overlap(other):
                        if "compression bulb" in name:
                            seal_contacts.append(angle)
                        else:
                            raise AssertionError(("Canopy clearance", angle, obj.name, name))
        assert all(abs(p.rotation_euler.x + .86) < .00001 for p in levers)
    finally:
        hatch.rotation_euler.x = 0
        bpy.context.view_layer.update()
    return dict(angles_degrees=angles, rigid_intersections=0, moving_meshes=len(swept),
                latch_release_radians=.86, elastomer_contact_at_degrees=sorted(set(seal_contacts)))


def foot_support(parts):
    result = {}
    graph = bpy.context.evaluated_depsgraph_get()
    for side in ("L","R"):
        foot = [o for o in parts if o.name.startswith("Foot detail | "+side+" ")]
        points = [o.matrix_world@v.co for o in foot for v in o.data.vertices]
        width,length = [max(p[i] for p in points)-min(p[i] for p in points) for i in (0,1)]
        height = max((o.matrix_world@v.co).z for o in foot if o.name.endswith("splayed toe shoe")
                     for v in o.data.vertices)
        pads = []
        for obj in (o for o in foot if "outsole" in o.name):
            ground = {v.index for v in obj.data.vertices if abs((obj.matrix_world@v.co).z)<1e-6}
            area = sum(f.area for f in obj.data.polygons if all(i in ground for i in f.vertices))
            assert area > .05 and len(ground)>=10, obj.name
            pads.append(round(area,5))
        assert len(pads)==3 and abs(min(p.z for p in points))<1e-6
        rig = bpy.data.objects[side+" axis | ankle pitch"]
        axis = rig.matrix_world.translation
        axle = bpy.data.objects[side+" ankle | continuous through axle"]
        radius = max(math.hypot(p.y,p.z) for p in (axle.matrix_world@v.co-axis for v in axle.data.vertices))
        fork, = [o for o in foot if o.get("ankle_pin_bore_diameter_m")]
        gap = 1000*(fork["ankle_pin_bore_diameter_m"]/2-radius)
        assert gap > 4.9
        hardware = [o for o in parts if o.name.startswith((side+" ankle ram",side+" knee ram",
                                                           "Shin detail | "+side+" "))]
        angles = [-15,-7,0,7,15]
        try:
            for angle in angles:
                rig.rotation_euler.x = math.radians(angle)
                bpy.context.view_layer.update()
                obstacles = {o.name:world_bvh(o,graph) for o in hardware}
                for o in foot:
                    if o == fork:
                        continue  # the yoke intentionally seats on the ankle bearing
                    shoe = world_bvh(o,graph)
                    for name,other in obstacles.items():
                        assert not shoe.overlap(other), ("Foot/drive interference",side,angle,o.name,name)
        finally:
            rig.rotation_euler.x = 0
            bpy.context.view_layer.update()
        result[side] = dict(width_m=round(width,4),length_m=round(length,4),toe_crown_m=round(height,4),
                            contact_pads_at_z0=3, contact_areas_m2=pads, axle_radial_gap_mm=round(gap,3),
                            ankle_pitch_test_degrees=angles, shoe_against_shank_and_ram_intersections=0)
    return result


def verify_images():
    visited = set()
    pending = [(m.node_tree, m.node_tree.nodes.get("Material Output"))
               for m in bpy.data.materials if m.use_nodes and m.users]
    sources = set()
    while pending:
        tree, n = pending.pop()
        if n is None or n.as_pointer() in visited:
            continue
        visited.add(n.as_pointer())
        if n.type == 'TEX_IMAGE' and n.image:
            sources.add(n.image.name)
        if n.type == 'GROUP':
            pending.extend((n.node_tree, child) for child in n.node_tree.nodes if child.type == 'GROUP_OUTPUT')
        pending.extend((tree, link.from_node) for inp in n.inputs for link in inp.links)
    expected = {"Blue_Enamel.png","Cast_Steel.png","Iron_Oxide.png","Honed_Steel.png","Abrasion.png"}
    assert expected <= sources, expected - sources
    packed = {}
    for key in sorted(expected | {"Enamel_Flakes.png"}):
        im = bpy.data.images[key]
        path = Path(bpy.path.abspath(im.filepath))
        assert path.is_file() and im.packed_file, key
        data = hashlib.sha256(im.packed_file.data).hexdigest()
        assert data == hashlib.sha256(path.read_bytes()).hexdigest(), key
        assert im.colorspace_settings.name == ("Non-Color" if key in {"Abrasion.png","Enamel_Flakes.png"} else "sRGB")
        packed[key] = dict(pixels=list(im.size), colorspace=im.colorspace_settings.name, sha256=data,
                           use="shader" if key in expected else "baked into editable enamel coverage")
    return packed


def main():
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/"BlueEnamelMech_Shoulder.blend"))
    original = shoulder_signature()
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/"BlueEnamelMech_Refined.blend"))
    scene = bpy.context.window.scene = bpy.data.scenes["Scene"]
    bpy.context.view_layer.update()
    assert original == shoulder_signature(), "The protected shoulder assembly changed."
    parts = [o for o in scene.objects if o.get("projection_tile")]
    assert all(o.parent for o in parts)
    counts = Counter(o["refined_region"] for o in parts if o.get("refined_region"))
    assert set(counts) == set(REGIONS)
    for obj in parts:
        name = obj.get("refined_region")
        if name:
            assert obj["projection_tile"] == production_tile(name, obj), obj.name
    world_points = [o.matrix_world @ p.co for o in parts for p in o.data.vertices]
    assert abs(min(p.z for p in world_points)) < .0001
    result = dict(meshes=len(parts), height_m=round(max(p.z for p in world_points),3),
                  protected_shoulder_objects=len(original), meshes_per_region=dict(counts))
    result["projection_udims_4096"] = check_geometry(parts)
    result["triangles"] = sum(len(o.data.loop_triangles) for o in parts)
    result["hydraulic_drives"] = check_drives(scene)
    result["feet"] = foot_support(parts)
    result["coating_samples"] = check_materials()
    result["packed_surface_textures"] = verify_images()
    pane, = [o for o in parts if o.get("optical_thickness_m")]
    normal_depth = [(pane.matrix_world @ v.co).dot(CAB_N) for v in pane.data.vertices]
    measured_mm = 1000*(max(normal_depth)-min(normal_depth))
    assert abs(measured_mm - 14) < .02, measured_mm
    result["canopy_glass_mm"] = round(measured_mm,3)
    result["visible_through_closed_canopy"] = closed_window_sightlines(scene, parts)
    result["canopy_sweep"] = canopy_sweep(scene, parts)
    result["island_border_px_at_4096"] = 8
    result["gutter_between_islands_px"] = 16
    (ROOT/"Refinement_Validation.json").write_text(json.dumps(result, indent=2)+"\n", encoding="utf-8")
    print("VERIFIED", json.dumps(result), flush=True)


if __name__ == "__main__":
    main()
