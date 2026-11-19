"""Translate authored Blender object actions and their pivots to native glTF."""

import numpy as np
from mathutils import Matrix

from motion import FPS


def _root(obj):
    while obj.parent is not None:
        obj = obj.parent
    return obj


def rig_objects(meshes):
    included = set(meshes)
    for obj in meshes:
        parent = obj.parent
        while parent is not None and parent not in included:
            included.add(parent)
            parent = parent.parent
    roots = {_root(obj) for obj in included if obj.animation_data and obj.animation_data.action}
    return sorted((obj for obj in included if _root(obj) in roots), key=lambda obj: obj.name)


def rigid_skins(meshes, rigged):
    """Combine a figure's rigid parts into one skin. Each vertex follows one joint."""
    groups = {}
    for obj in meshes:
        if obj not in rigged:
            continue
        collection = obj.users_collection[0]
        if collection.name not in ("Residents","Harbor gulls","Motor traffic"):
            continue
        root = obj
        while root.parent is not None and collection in root.parent.users_collection:
            root = root.parent
        groups.setdefault(root, []).append(obj)
    families, bindings = {}, {}
    for root, parts in groups.items():
        if len(parts) < 2:
            continue
        joints = sorted(parts, key=lambda part: (part != root, part.name))
        families[root.name] = (root,joints)
        for joint,obj in enumerate(joints):
            bindings[obj] = (root.name,joint)
    return families, bindings


def _trs(matrix):
    loc, q, scale = matrix.decompose()
    return {"translation": [loc.x, loc.z, -loc.y], "rotation": [q.x, q.z, -q.y, q.w],
            "scale": [scale.x, scale.z, scale.y]}


def add_rigs(doc, actors):
    nodes = doc["nodes"]
    refs = {}
    for obj in actors:
        refs[obj] = len(nodes)
        nodes.append({"name": obj.name, **_trs(obj.matrix_basis)})
    for obj in actors:
        index = refs[obj]
        if obj.parent is None:
            doc["scenes"][0]["nodes"].append(index)
            continue
        parent = nodes[refs[obj.parent]]
        # A Blender "keep transform" parent inverse is separate from the keyed TRS.
        if obj.matrix_parent_inverse != Matrix.Identity(4):
            pivot = len(nodes)
            nodes.append({"name": obj.name + " · attachment", "children": [index],
                          **_trs(obj.matrix_parent_inverse)})
            index = pivot
        parent.setdefault("children", []).append(index)
    return refs


def add_skin(doc, family, refs, accessor):
    root, joints = family
    basis = Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
    inverse_bind = []
    for obj in joints:
        inverse = (basis @ obj.matrix_world @ basis.transposed()).inverted()
        # glTF matrices are column-major. Bind vertices use world-space metres.
        inverse_bind.append(np.asarray(inverse).T.reshape(16))
    index = accessor(np.array(inverse_bind,dtype="<f4"),5126,"MAT4",None)
    skins = doc.setdefault("skins", [])
    skins.append({"name":root.name,"skeleton":refs[root],"joints":[refs[obj] for obj in joints],
                  "inverseBindMatrices":index})
    return len(skins)-1


def _vector_keys(t, data, tolerance):
    """Keep all extrema, dropping straight segments to a sub-millimetre tolerance."""
    keep = {0, len(t)-1}
    spans = [(0, len(t)-1)]
    while spans:
        lo, hi = spans.pop()
        if hi-lo <= 1:
            continue
        weights = (t[lo+1:hi]-t[lo]) / (t[hi]-t[lo])
        interpolated = data[lo] + weights[:, None]*(data[hi]-data[lo])
        errors = np.max(np.abs(data[lo+1:hi]-interpolated), axis=1)
        farthest = int(errors.argmax())
        if errors[farthest] > tolerance:
            mid = lo+1+farthest
            keep.add(mid)
            spans.extend(((lo, mid), (mid, hi)))
    return sorted(keep)


def _samples(obj, curves, path):
    axes = []
    for axis in range(len(getattr(obj, path))):
        curve = curves.find(path, index=axis)
        if curve is None:
            axes.append(None)
            continue
        points = np.empty((len(curve.keyframe_points), 2), dtype=np.float32)
        curve.keyframe_points.foreach_get("co", points.ravel())
        axes.append(points)
    keyed = [points for points in axes if points is not None]
    if not keyed:
        return None
    frames = np.unique(np.concatenate([points[:, 0] for points in keyed]))
    data = np.column_stack([np.interp(frames, points[:, 0], points[:, 1]) if points is not None
                            else np.full(len(frames), getattr(obj, path)[axis])
                            for axis, points in enumerate(axes)])
    if path == "rotation_quaternion":
        # Blender interpolates quaternion components, whereas glTF uses a spherical
        # arc. Subdivide only fast turns (chiefly wheels) to match between keys.
        directions = data / np.linalg.norm(data, axis=1)[:, None]
        wide = np.einsum('ij,ij->i', directions[:-1], directions[1:]) < .965
        if wide.any():
            spans = np.diff(frames)[wide, None]
            fillers = frames[:-1][wide, None] + spans * np.array([.25, .5, .75])
            refined = np.unique(np.r_[frames, fillers.ravel()])
            data = np.column_stack([np.interp(refined, frames, component) for component in data.T])
            frames = refined
        data = data[:, [1, 3, 2, 0]].copy()
        data[:, 2] *= -1
        data /= np.linalg.norm(data, axis=1)[:, None]
        # Preserve quaternion arc direction through full turns. Only remove dwell keys.
        changing = np.any(np.abs(np.diff(data, axis=0)) > 1.e-7, axis=1)
        keep = np.flatnonzero(np.r_[True, changing] | np.r_[changing, True])
    else:
        data = data[:, [0, 2, 1]].copy()
        if path == "location":
            data[:, 2] *= -1
        keep = _vector_keys(frames, data, .0005 if path == "location" else .0001)
    times = (frames-1)/FPS
    return times[keep].astype("<f4"), data[keep].astype("<f4")


def add_clip(doc, node_ids, accessor):
    clip = {"name": "Coral Quay · A day on the waterfront", "channels": [], "samplers": []}
    time_refs = {}
    for obj, node in node_ids.items():
        anim = obj.animation_data
        if not anim or not anim.action:
            continue
        curves = anim.action.layers[0].strips[0].channelbag(anim.action_slot).fcurves
        for path, target in (("location","translation"), ("rotation_quaternion","rotation"), ("scale","scale")):
            samples = _samples(obj, curves, path)
            if samples is None:
                continue
            times, values = samples
            key = times.tobytes()
            if key not in time_refs:
                time_refs[key] = accessor(times[:, None], 5126, "SCALAR", None, bounds=True)
            output = accessor(values, 5126, "VEC4" if target == "rotation" else "VEC3", None)
            clip["channels"].append({"sampler": len(clip["samplers"]), "target": {"node": node, "path": target}})
            clip["samplers"].append({"input": time_refs[key], "output": output, "interpolation": "LINEAR"})
    if clip["channels"]:
        doc["animations"] = [clip]
    return len(clip["channels"])
