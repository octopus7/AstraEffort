"""Check the saved native file, motion tracks, skin bindings and direct-file package."""
import base64
import gzip
import hashlib
import json
from pathlib import Path
import struct

import bpy
from mathutils import Matrix, Quaternion, Vector
import numpy as np


ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "StaticWeb" / "port-azure" / "assets"
AXES = Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))


def main():
    scene = bpy.context.scene
    assert (scene.frame_start,scene.frame_end,scene.render.fps) == (1,576,24)
    raw = (WEB/"port-azure.glb").read_bytes()
    length = struct.unpack_from("<I",raw,12)[0]
    assert raw[:4]==b"glTF" and struct.unpack_from("<I",raw,8)[0]==len(raw)
    doc = json.loads(raw[20:20+length])
    data = memoryview(raw)[28+length:]
    assert len(data)==doc["buffers"][0]["byteLength"]
    offline = (WEB/"offline.js").read_text("ascii").strip()
    pkg = json.loads(offline.removeprefix("window.PortAzureLocal=").removesuffix(";"))
    assert gzip.decompress(base64.b64decode(pkg["gzip"]))==raw
    assert pkg["views"]==json.loads((WEB/"views.json").read_bytes())
    report = json.loads((ROOT/"Materials"/"uv-report.json").read_bytes())
    assert hashlib.sha256(raw).hexdigest()==report["glb_sha256"]
    assert not any(stats["collapsed"] for stats in report["density_px_per_m"].values())
    embedded = {im.name for im in bpy.data.images if im.packed_file}
    assert len(embedded)==len(doc["images"])==len(report["density_px_per_m"])
    for image in doc["images"]:
        assert image["name"]+".jpg" in embedded
        view = doc["bufferViews"][image["bufferView"]]
        i = view["byteOffset"]
        assert data[i:i+view["byteLength"]] == (ROOT/"Materials"/"Maps"/(image["name"]+".jpg")).read_bytes()

    def array(index):
        a = doc["accessors"][index]
        view = doc["bufferViews"][a["bufferView"]]
        n = {"VEC3":3,"VEC4":4,"MAT4":16,"SCALAR":1,"VEC2":2}[a["type"]]
        dtype = np.dtype({5126:"<f4",5121:"u1",5120:"i1",5123:"<u2",5125:"<u4"}[a["componentType"]])
        return np.ndarray((a["count"],n),dtype,buffer=data,offset=view["byteOffset"],
                          strides=(view.get("byteStride",n*dtype.itemsize),dtype.itemsize))

    nodes = doc["nodes"]
    clip, = doc["animations"]
    tracks = {}
    for item in clip["channels"]:
        target = item["target"]
        sampler = clip["samplers"][item["sampler"]]
        times = array(sampler["input"]).ravel()
        poses = array(sampler["output"])
        assert len(times)==len(poses) and times[0]==0 and times[-1]==24
        assert np.all(np.diff(times)>0) and np.isfinite(poses).all()
        gap = np.max(abs(poses[0]-poses[-1]))
        if target["path"]=="rotation":
            assert np.max(abs(np.linalg.norm(poses,axis=1)-1))<.0001
            gap = min(gap,np.max(abs(poses[0]+poses[-1])))
        assert gap<.0001
        tracks[target["node"],target["path"]] = times,poses
    assert {nodes[i]["name"] for i,path in tracks}=={o.name for o in scene.objects
                                                     if o.animation_data and o.animation_data.action}
    scene.frame_set(1)
    for n in nodes:
        if "mesh" not in n:
            continue
        for primitive in doc["meshes"][n["mesh"]]["primitives"]:
            attrs = primitive["attributes"]
            points = array(attrs["POSITION"])
            assert np.isfinite(points).all()
            assert int(array(primitive["indices"]).max())<len(points)
            if "skin" in n:
                skin = doc["skins"][n["skin"]]
                joints = skin["joints"]
                index = array(attrs["JOINTS_0"])[:,0]
                assert index.max()<len(joints)
                assert np.all(array(attrs["WEIGHTS_0"])==(255,0,0,0))
                inverses = array(skin["inverseBindMatrices"]).reshape(-1,4,4).transpose(0,2,1)
                for j in np.unique(index):
                    joint = scene.objects[nodes[joints[j]]["name"]]
                    bind = AXES @ joint.matrix_world @ AXES.transposed()
                    assert np.allclose(np.asarray(bind)@inverses[j],np.eye(4),atol=.00005),joint.name
    parents = {child:i for i,n in enumerate(nodes) for child in n.get("children",[])}
    moving = {i for i,node in enumerate(nodes) if "mesh" not in node and node["name"] in scene.objects}
    peak = 0
    for t in (0,.625,2.24,4.5,7.12,9.85,12,16.25,20.64,23.875,24):
        frame = 1+24*t
        scene.frame_set(int(frame),subframe=frame%1)
        cache = {}
        def pose(i, path):
            conv = Vector
            if path=="rotation":
                def conv(v):
                    return Quaternion((v[3],*v[:3]))
            if (i,path) not in tracks:
                return conv(nodes[i][path])
            times,values = tracks[i,path]
            k = max(0,min(len(times)-2,int(np.searchsorted(times,t))-1))
            alpha = float((t-times[k])/(times[k+1]-times[k]))
            a,b = conv(values[k]),conv(values[k+1])
            return a.slerp(b,alpha) if path=="rotation" else a.lerp(b,alpha)
        def world(i):
            if i not in cache:
                local = Matrix.LocRotScale(pose(i,"translation"),pose(i,"rotation"),pose(i,"scale"))
                cache[i] = world(parents[i])@local if i in parents else local
            return cache[i]
        for i in moving:
            obj = scene.objects[nodes[i]["name"]]
            reference = AXES @ obj.matrix_world @ AXES.transposed()
            error = np.max(abs(np.asarray(reference)-np.asarray(world(i))))
            assert error<.007, (obj.name, t, error)
            peak = max(error,peak)
    scene.frame_set(1)
    print(f"PASS · {len(embedded)} packed maps · {len(tracks)} looping tracks · {len(doc['skins'])} skins")
    print(f"{len(moving)} transforms at 11 times, peak coefficient delta {peak:.6f} · offline GLB and cameras match")


if __name__=="__main__":
    main()
