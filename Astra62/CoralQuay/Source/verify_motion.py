"""Compare the saved Blender motion against the shipped glTF, including parent pivots."""

import base64
import gzip
import json
import math
import struct
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "StaticWeb" / "coral-quay" / "assets"
BASIS = Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))


def read_model():
    binary = (ASSETS / "coral-quay.glb").read_bytes()
    magic, version, length, json_length, chunk = struct.unpack_from("<4sIII4s", binary)
    assert (magic, version, length, chunk) == (b"glTF", 2, len(binary), b"JSON")
    doc = json.loads(binary[20:20+json_length])
    offline = (ASSETS / "local-scene.js").read_text("ascii").strip()
    data = json.loads(offline.removeprefix("window.CoralQuayLocal=").removesuffix(";"))
    assert gzip.decompress(base64.b64decode(data["gzip"])) == binary, "Offline GLB differs"
    assert data["cameras"] == json.loads((ASSETS / "cameras.json").read_text("utf-8"))
    return doc, memoryview(binary)[28+json_length:]


def values(doc, binary, index):
    a = doc["accessors"][index]
    view = doc["bufferViews"][a["bufferView"]]
    assert "byteStride" not in view
    size = {"SCALAR":1, "VEC3":3, "VEC4":4, "MAT4":16}[a["type"]]
    dtype = {5121:"u1",5126:"<f4"}[a["componentType"]]
    offset = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(binary, dtype, a["count"]*size, offset).reshape(-1,size)


def check_bindings(doc, binary):
    skin_nodes = {n["skin"]:n for n in doc["nodes"] if "skin" in n}
    assert skin_nodes and len(skin_nodes) == len(doc["skins"])
    for i, skin in enumerate(doc["skins"]):
        joints = [bpy.data.objects[doc["nodes"][j]["name"]] for j in skin["joints"]]
        inverses = values(doc,binary,skin["inverseBindMatrices"]).reshape(-1,4,4).transpose(0,2,1)
        assert len(inverses) == len(joints)
        for joint, inverse in zip(joints,inverses):
            bind = BASIS @ joint.matrix_world @ BASIS.transposed()
            assert np.allclose(np.asarray(bind) @ inverse, np.eye(4), atol=.00004), joint.name
        mesh = doc["meshes"][skin_nodes[i]["mesh"]]
        used = set()
        for primitive in mesh["primitives"]:
            a = primitive["attributes"]
            coords = values(doc,binary,a["POSITION"])
            indices = values(doc,binary,a["JOINTS_0"])
            weights = values(doc,binary,a["WEIGHTS_0"])
            assert len(coords) == len(indices) == len(weights)
            assert doc["accessors"][a["WEIGHTS_0"]]["normalized"] and np.all(weights == (255,0,0,0))
            for j in np.unique(indices[:,0]):
                used.add(int(j))
                joint = joints[j]
                # Rest geometry welded to this joint must still fit its Blender mesh.
                points = coords[indices[:,0] == j]
                local = points @ inverses[j,:3,:3].T + inverses[j,:3,3]
                local = local @ np.asarray(BASIS.to_3x3())
                bounds = np.asarray(joint.bound_box)
                assert np.all(local >= bounds.min(axis=0)-.0002), joint.name
                assert np.all(local <= bounds.max(axis=0)+.0002), joint.name
        assert used == set(range(len(joints))), skin["name"]


def motion_tracks(doc, binary):
    clips = doc["animations"]
    assert len(clips) == 1
    clip = clips[0]
    tracks = {}
    for channel in clip["channels"]:
        sampler = clip["samplers"][channel["sampler"]]
        t = values(doc,binary,sampler["input"]).ravel()
        poses = values(doc,binary,sampler["output"])
        kind = channel["target"]["path"]
        assert len(t) == len(poses) and np.all(np.diff(t)>0) and np.isfinite(poses).all()
        assert t[0] == 0 and t[-1] == 24 and sampler["interpolation"] == "LINEAR"
        diff = np.max(np.abs(poses[0]-poses[-1]))
        if kind == "rotation":
            diff = min(diff, np.max(np.abs(poses[0]+poses[-1])))
            assert np.max(np.abs(np.linalg.norm(poses,axis=1)-1)) < .0001
        assert diff < .00025, f"Open loop on {doc['nodes'][channel['target']['node']]['name']}, {kind}: {diff}"
        tracks[channel["target"]["node"], kind] = (t, poses)
    return tracks


def quat(v):
    return Quaternion((v[3],v[0],v[1],v[2]))


def local_at(i, node, tracks, t):
    sampled = {}
    for kind, default in (("translation",(0,0,0)), ("rotation",(0,0,0,1)), ("scale",(1,1,1))):
        if (i,kind) not in tracks:
            value = node.get(kind, default)
            sampled[kind] = quat(value) if kind == "rotation" else Vector(value)
            continue
        times, values = tracks[i,kind]
        a = max(0, min(len(times)-2, int(np.searchsorted(times,t))-1))
        weight = float(np.clip((t-times[a])/(times[a+1]-times[a]),0,1))
        if kind == "rotation":
            sampled[kind] = quat(values[a]).slerp(quat(values[a+1]), weight)
        else:
            sampled[kind] = Vector(values[a]).lerp(Vector(values[a+1]), weight)
    return Matrix.LocRotScale(sampled["translation"],sampled["rotation"],sampled["scale"])


def main():
    scene = bpy.context.scene
    assert scene.frame_start == 1 and scene.frame_end == 576 and scene.render.fps == 24
    scene.frame_set(1)
    doc, binary = read_model()
    check_bindings(doc,binary)
    tracks = motion_tracks(doc,binary)
    nodes = doc["nodes"]
    parents = {child:i for i,n in enumerate(nodes) for child in n.get("children",[])}
    keyed = {i for i,_ in tracks}
    assert {nodes[i]["name"] for i in keyed} == {o.name for o in scene.objects if o.animation_data and o.animation_data.action}
    native = {i:bpy.data.objects[nodes[i]["name"]] for i in keyed}
    for i,n in enumerate(nodes):
        # Include attached hands, wings and passengers even if their own transform is static.
        if i in parents and n["name"] in scene.objects and "mesh" not in n:
            native[i] = scene.objects[n["name"]]
    max_error = 0
    for t in (0,.39,1.125,3.73,6,8.18,11.99,15.4,19.83,23.875,24):
        frame = 1+t*scene.render.fps
        scene.frame_set(math.floor(frame), subframe=frame%1)
        cache = {}
        def world(i):
            if i not in cache:
                mat = local_at(i,nodes[i],tracks,t)
                cache[i] = world(parents[i]) @ mat if i in parents else mat
            return cache[i]
        for i, obj in native.items():
            expected = BASIS @ obj.matrix_world @ BASIS.transposed()
            err = float(np.abs(np.asarray(expected)-np.asarray(world(i))).max())
            max_error = max(err,max_error)
            assert err < .006, f"Transform mismatch: {obj.name}, {t}s, {err}"
    scene.frame_set(1)
    print(f"Verified {len(doc['skins'])} rigid skins, {len(native)} object transforms, {len(tracks)} closed animation channels; "
          f"largest matrix coefficient difference {max_error:.6f}. Offline assets match.")


if __name__ == "__main__":
    main()
