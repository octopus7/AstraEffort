"""Check all bundled clips in a clean Blender background process, without saving."""
import json
import math
import pathlib
import re
import sys
import zipfile
from collections import defaultdict
from contextlib import nullcontext

import bpy

if not bpy.app.background:
    raise RuntimeError("Use Blender --background --factory-startup only")

base = pathlib.Path(__file__).resolve().parents[1]
version = json.loads((base / "package.json").read_text(encoding="utf-8-sig"))["version"]
archive = base / f"MotionLab-v{version}-animations.zip"
version_id = ".".join(str(n) for n in bpy.app.version)
out = base / ".qa" / "blender" / version / version_id
qa = "--qa" in sys.argv
if qa:
    archive = base / ".qa" / "modern" / "animation-check"
    out = base / ".qa" / "modern" / "blender-check" / version / version_id
out.mkdir(exist_ok=True, parents=True)
report = []


def select_take(owner, name, duration):
    """Activate the same glTF animation on each armature and any prop slots."""
    anim = owner.animation_data
    anim.action = None
    anim.use_nla = True
    for track in anim.nla_tracks:
        track.mute = track.name != name
    selected = anim.nla_tracks.get(name)
    if selected is None:
        return None
    assert len(selected.strips) >= 1, (owner.name, name)
    strip = selected.strips[0]
    span = strip.frame_end - strip.frame_start
    assert abs(span - duration * scene.render.fps) < .01, (owner.name, name, span)
    return strip.frame_start, span


with (nullcontext() if qa else zipfile.ZipFile(archive)) as bundle:
    read = (lambda name: (archive / name).read_bytes()) if qa else bundle.read
    data = json.loads(read("motions.json"))
    by_file = defaultdict(list)
    for clip in data["clips"]:
        by_file[clip["path"]].append(clip)
    for filename, clips in by_file.items():
        assert re.fullmatch(r"(Fantasy|Modern|Apocalypse|Life|Romance|Shared)/[a-z0-9-]+\.glb", filename), filename
        target = out / filename
        target.parent.mkdir(exist_ok=True)
        target.write_bytes(read(filename))
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.render.fps = data["baseSampleRate"]
        result = bpy.ops.import_scene.gltf(filepath=str(target))
        assert result == {"FINISHED"}, (filename, result)
        rigs = [o for o in scene.objects if o.type == "ARMATURE"]
        actors = clips[0]["actors"]
        assert len(rigs) == actors, (filename, len(rigs))
        if actors == 2:
            assert {r.name for r in rigs} == {"RangerRig", "PartnerRig"}, filename
        meshes = []
        expected = [clip["id"] for clip in clips]
        for rig in rigs:
            assert len(rig.pose.bones) == 19, (filename, len(rig.pose.bones))
            assert ("partner_root" if rig.name == "PartnerRig" else "root") in rig.pose.bones
            skins = [o for o in scene.objects if o.type == "MESH" and any(
                m.type == "ARMATURE" and m.object == rig for m in o.modifiers)]
            assert len(skins) == 1, (filename, rig.name, len(skins))
            meshes.append(skins[0])
            tracks = [track.name for track in rig.animation_data.nla_tracks]
            assert sorted(tracks) == sorted(expected), (filename, rig.name, tracks)
        # Blender creates distinct slots for a shape key or a moving accessory.
        # Play those slots alongside their armatures for the same named take.
        extras = [o for o in scene.objects if o.animation_data and o not in rigs]
        shapes = [o.data.shape_keys for o in meshes if o.data.shape_keys and o.data.shape_keys.animation_data]
        takes = {}
        for clip in clips:
            name = clip["id"]
            ranges = [select_take(r, name, clip["duration"]) for r in rigs]
            assert ranges[0] and all(pair == ranges[0] for pair in ranges), (filename, name, ranges)
            origin, span = ranges[0]
            if clip.get("propRoot"):
                assert scene.objects.get(clip["propRoot"]), (name, clip["propRoot"])
            for node in clip.get("propNodes", []):
                obj = scene.objects.get(node)
                assert obj in extras and obj.animation_data.nla_tracks.get(name), (name, node)
            for slot in extras + shapes:
                extent = select_take(slot, name, clip["duration"])
                if extent:
                    assert extent == ranges[0], (name, slot.name, extent)
            poses = [set() for r in rigs]
            weights, prop = [], []
            for pct in (0, .19, .49, .72, .9):
                frame = origin + span * pct
                scene.frame_set(math.floor(frame), subframe=frame % 1)
                deps = bpy.context.evaluated_depsgraph_get()
                for node in clip.get("propNodes", []):
                    pose = scene.objects[node].evaluated_get(deps).matrix_world
                    assert all(math.isfinite(x) for row in pose for x in row), (name, node)
                for rig, skin, keysets in zip(rigs, meshes, poses):
                    evaluated = rig.evaluated_get(deps)
                    values = [x for bone in evaluated.pose.bones for row in bone.matrix for x in row]
                    assert all(math.isfinite(x) for x in values), name
                    keysets.add(tuple(round(x, 5) for x in values))
                    mesh = skin.evaluated_get(deps)
                    assert all(math.isfinite(x) for corner in mesh.bound_box for x in corner), name
                if name == "modern-field-cpr":
                    weights.append(shapes[0].key_blocks[1].value)
                if clip.get("sharedProp"):
                    obj = scene.objects[clip["sharedProp"]]
                    prop.append(obj.evaluated_get(deps).matrix_world.translation.copy())
            assert all(len(keys) > 1 for keys in poses), (filename, "static take", name)
            if weights:
                assert max(weights) - min(weights) > .8, (name, weights)
            if prop:
                assert (prop[-1] - prop[0]).length > .5, (name, prop)
            takes[name] = [len(keys) for keys in poses]
        report.append(dict(file=filename, clips=expected, armatures=[r.name for r in rigs],
                           vertices=[len(s.data.vertices) for s in meshes], poses=takes))
        print("BLENDER_OK", filename, len(clips), flush=True)

(out / "result.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print("MOTIONLAB_BLENDER_PASS", bpy.app.version_string, len(report),
      sum(len(e["clips"]) for e in report), flush=True)
