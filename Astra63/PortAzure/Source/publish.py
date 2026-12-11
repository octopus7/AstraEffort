"""Export the miniature from Blender to portable glTF 2 with a shared animation clock."""
import base64
from collections import defaultdict
import gzip
import hashlib
import json
import struct

import numpy as np
from mathutils import Matrix

from studio import PAINTS, PERIOD, ROOT, WEB, TRACKS

BASIS = Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
RGB = "Paint"
FLOAT, SHORT, BYTE, UBYTE, UINT = 5126, 5123, 5120, 5121, 5125
VERTEX, INDEX = 34962, 34963
SIZE = {1:"SCALAR",2:"VEC2",3:"VEC3",4:"VEC4",16:"MAT4"}


def prop(sequence, name, dtype, size=1):
    result = np.empty(len(sequence)*size, dtype=dtype)
    sequence.foreach_get(name,result)
    return result.reshape(-1,size) if size>1 else result


def to_web(points):
    return points[:,(0,2,1)] * np.array([1.,1.,-1.],dtype=np.float32)


def hierarchy_root(obj):
    while obj.parent:
        obj = obj.parent
    return obj


def serialize(data):
    return json.dumps(data,ensure_ascii=True,separators=(",",":")).encode("ascii")


class GLB:
    """Tightly packed, aligned glTF views, with no external URLs."""
    def __init__(self):
        self.data = bytearray()
        self.doc = {
            "asset":{"version":"2.0","generator":"Port Azure / Blender 4.5"},
            "scene":0, "scenes":[{"name":"Port Azure","nodes":[]}],
            "extensionsUsed":["KHR_mesh_quantization"],"extensionsRequired":["KHR_mesh_quantization"],
            "nodes":[],"meshes":[],"skins":[],"bufferViews":[],"accessors":[],
            "materials":[],"textures":[],"images":[],
            "samplers":[{"magFilter":9729,"minFilter":9987,"wrapS":10497,"wrapT":10497}],
        }
        self.materials = {}
        self.image_size = {}

    def add(self,table,entry):
        idx = len(self.doc[table])
        self.doc[table].append(entry)
        return idx

    def node(self,name,**props):
        idx = self.add("nodes",{"name":name,**props})
        self.doc["scenes"][0]["nodes"].append(idx)
        return idx

    def view(self,raw,target=None,stride=0):
        self.data.extend(bytes(-len(self.data)%4))
        info = {"buffer":0,"byteOffset":len(self.data),"byteLength":len(raw)}
        if target:
            info["target"] = target
        if stride:
            info["byteStride"] = stride
        self.data.extend(raw)
        return self.add("bufferViews",info)

    def accessor(self,array,component,target=None,norm=False,bounds=False):
        array = array.reshape(len(array),-1)
        width = array.shape[1]
        meta = {"componentType":component,"count":len(array),"type":SIZE[width]}
        if norm:
            meta["normalized"] = True
        if bounds:
            meta.update(min=array.min(axis=0).tolist(),max=array.max(axis=0).tolist())
        stride = 0
        if target==VERTEX and width*array.itemsize%4:
            array = np.pad(array,((0,0),(0,1)))
            stride = array.shape[1]*array.itemsize
        meta["bufferView"] = self.view(array.tobytes(),target,stride)
        return self.add("accessors",meta)

    def surface(self,name):
        if name in self.materials:
            return self.materials[name]
        pbr = {"metallicFactor":0,"roughnessFactor":.36 if name in ("glazing","water","pool") else .78}
        if name!=RGB:
            image = next(n.image for n in PAINTS[name].node_tree.nodes if n.type=="TEX_IMAGE")
            self.image_size[name] = tuple(image.size)
            bv = self.view(bytes(image.packed_file.data))
            im = self.add("images",{"name":name,"bufferView":bv,"mimeType":"image/jpeg"})
            texture = self.add("textures",{"sampler":0,"source":im})
            pbr["baseColorTexture"] = {"index":texture}
        m = self.add("materials",{"name":name,"pbrMetallicRoughness":pbr,"doubleSided":True})
        self.materials[name] = m
        return m

    def save(self):
        self.data.extend(bytes(-len(self.data)%4))
        self.doc["buffers"] = [{"byteLength":len(self.data)}]
        header = serialize(self.doc)
        header += b" "*(-len(header)%4)
        raw = struct.pack("<4sIII4s",b"glTF",2,28+len(header)+len(self.data),len(header),b"JSON")
        raw += header + struct.pack("<I4s",len(self.data),b"BIN\0") + self.data
        (WEB/"port-azure.glb").write_bytes(raw)
        return raw


def hierarchy(glb, actors):
    ids = {}
    for obj in actors:
        # Keep local coordinates independent of the base mesh's quantization.
        loc,q,scale = obj.matrix_basis.decompose()
        props = {"name":obj.name,"translation":[loc.x,loc.z,-loc.y],
                 "rotation":[q.x,q.z,-q.y,q.w],"scale":[scale.x,scale.z,scale.y]}
        ids[obj] = glb.add("nodes",props)
    for obj, index in ids.items():
        if obj.parent:
            assert obj.matrix_parent_inverse == Matrix.Identity(4)
            glb.doc["nodes"][ids[obj.parent]].setdefault("children",[]).append(index)
        else:
            glb.doc["scenes"][0]["nodes"].append(index)
    return ids


def rig(glb, root, joints, ids):
    inv = []
    for obj in joints:
        bind = BASIS @ obj.matrix_world @ BASIS.transposed()
        inv.append(np.asarray(bind.inverted()).T.reshape(-1))
    mats = glb.accessor(np.asarray(inv,dtype="<f4"),FLOAT)
    return glb.add("skins",{"name":root.name,"skeleton":ids[root],"inverseBindMatrices":mats,
                            "joints":[ids[obj] for obj in joints]})


def motion(glb, ids):
    times = {}
    clip = {"name":"A sunny day in Port Azure","samplers":[],"channels":[]}
    paths = {"rotation_quaternion":"rotation","location":"translation","scale":"scale"}
    for (obj,path),(seconds,poses) in TRACKS.items():
        if path == "rotation_quaternion":
            out = poses[:,(1,3,2,0)].copy()
            out[:,2] *= -1
            out /= np.linalg.norm(out,axis=1)[:,None]
        elif path == "scale":
            out = poses[:,(0,2,1)]
        else:
            out = to_web(poses)
        assert seconds[0]==0 and abs(seconds[-1]-PERIOD)<.0001
        error = np.max(abs(out[0]-out[-1]))
        if path == "rotation_quaternion":
            error = min(error,np.max(abs(out[0]+out[-1])))
        if error>.0001:
            raise ValueError(f"Open loop on {obj.name} {path} at {error:g}")
        t = np.asarray(seconds,dtype="<f4")
        if t.tobytes() not in times:
            times[t.tobytes()] = glb.accessor(t,FLOAT,bounds=True)
        sampler = {"input":times[t.tobytes()],"output":glb.accessor(out.astype("<f4"),FLOAT),
                   "interpolation":"LINEAR"}
        target = {"node":ids[obj],"path":paths[path]}
        clip["channels"].append({"sampler":len(clip["samplers"]),"target":target})
        clip["samplers"].append(sampler)
    glb.doc["animations"] = [clip]


def geometry(obj, joint, local, glb, parts, density):
    mesh = obj.data
    mesh.calc_loop_triangles()
    tris = prop(mesh.loop_triangles,"loops",np.int32,3)
    slots = prop(mesh.loop_triangles,"material_index",np.int32)
    vi = prop(mesh.loops,"vertex_index",np.int32)
    xyz = prop(mesh.vertices,"co",np.float32,3)
    norm = prop(mesh.corner_normals,"vector",np.float32,3)
    uv = prop(mesh.uv_layers.active.data,"uv",np.float32,2)
    uv[:,1] = 1-uv[:,1]
    if not local:
        transform = np.asarray(obj.matrix_world,dtype=np.float32)
        xyz = xyz @ transform[:3,:3].T + transform[:3,3]
        norm = norm @ np.linalg.inv(transform[:3,:3])
    xyz = to_web(xyz)
    norm = to_web(norm)
    norm /= np.maximum(np.linalg.norm(norm,axis=1)[:,None],1.e-8)
    # One linear vertex-colour surface for enamel, one sampler per illustrated material.
    solids = np.zeros((len(mesh.materials),3),dtype=np.float32)
    is_solid = np.zeros(len(solids),dtype=bool)
    for i, mat in enumerate(mesh.materials):
        if mat.name.startswith("#"):
            solids[i] = mat.diffuse_color[:3]
            is_solid[i] = True
            continue
        name = mat.name
        corners = tris[slots==i].ravel()
        if not len(corners):
            continue
        glb.surface(name)
        pos,tex = xyz[vi[corners]],uv[corners]
        parts[name].append(np.column_stack((pos,norm[corners],tex,np.full(len(corners),joint,"f4"))))
        triangles = pos.reshape(-1,3,3)
        texels = (tex*np.array(glb.image_size[name])).reshape(-1,3,2)
        a = triangles[:,1]-triangles[:,0]
        b = triangles[:,2]-triangles[:,0]
        sqm = np.linalg.norm(np.cross(a,b),axis=1)*.5
        da = texels[:,1]-texels[:,0]
        db = texels[:,2]-texels[:,0]
        sqpx = np.abs(da[:,0]*db[:,1]-da[:,1]*db[:,0])*.5
        valid = sqm>1.e-7
        density[name].append((sqm[valid],sqpx[valid]))
    painted = is_solid[slots]
    if np.any(painted):
        corners = tris[painted].ravel()
        colors = np.repeat(solids[slots[painted]],3,axis=0)
        parts[RGB].append(np.column_stack((xyz[vi[corners]],norm[corners],colors,
                                           np.full(len(corners),joint,"f4"))))

def primitive(glb, name, arrays, joint_count, base, unit):
    # Round only at the weld tolerance. Attribute discontinuities remain split.
    values = np.round(np.concatenate(arrays),6)
    unique, idx = np.unique(values,axis=0,return_inverse=True)
    points = unique[:,:3]
    attrs = {}
    if joint_count:
        attrs["POSITION"] = glb.accessor(points.astype("<f4"),FLOAT,VERTEX,bounds=True)
        if joint_count>255:
            raise ValueError("The compact joint palette exceeds 255 bones")
        joints = np.zeros((len(points),4),"u1")
        joints[:,0] = unique[:,-1].astype("u1")
        weights = np.zeros_like(joints)
        weights[:,0] = 255
        attrs["JOINTS_0"] = glb.accessor(joints,UBYTE,VERTEX)
        attrs["WEIGHTS_0"] = glb.accessor(weights,UBYTE,VERTEX,norm=True)
    else:
        coords = np.rint((points-base)/unit).clip(0,65535).astype("<u2")
        attrs["POSITION"] = glb.accessor(coords,SHORT,VERTEX,bounds=True)
    normals = np.rint(unique[:,3:6].clip(-1,1)*127).astype("i1")
    attrs["NORMAL"] = glb.accessor(normals,BYTE,VERTEX,norm=True)
    if name==RGB:
        colors = np.rint(255*unique[:,6:9].clip(0,1)).astype("u1")
        colors = np.column_stack((colors,np.full(len(colors),255,"u1")))
        attrs["COLOR_0"] = glb.accessor(colors,UBYTE,VERTEX,norm=True)
    else:
        uv = unique[:,6:8]
        if uv.min()>=0 and uv.max()<=1:
            attrs["TEXCOORD_0"] = glb.accessor(np.rint(uv*65535).astype("<u2"),SHORT,VERTEX,norm=True)
        else:
            attrs["TEXCOORD_0"] = glb.accessor(uv.astype("<f4"),FLOAT,VERTEX)
    small = len(points)<65536
    indices = idx.ravel().astype("<u2" if small else "<u4")
    return {"attributes":attrs,"material":glb.surface(name),
            "indices":glb.accessor(indices,SHORT if small else UINT,INDEX)}


def assemble_mesh(glb, name, parts, root=None, ids=None, bones=None):
    if not parts:
        return
    arrays = [a[:,:3] for group in parts.values() for a in group]
    low = np.min([a.min(axis=0) for a in arrays],axis=0)
    high = np.max([a.max(axis=0) for a in arrays],axis=0)
    unit = max(float((high-low).max()/65530),1.e-8)
    joint_count = len(bones) if bones else 0
    prims = [primitive(glb,mat,data,joint_count,low,unit) for mat,data in sorted(parts.items())]
    mesh = glb.add("meshes",{"name":name,"primitives":prims})
    if bones:
        glb.node(name+" · figure",mesh=mesh,skin=rig(glb,root,bones,ids))
    else:
        entry = {"name":name+" · shape","mesh":mesh,"translation":low.tolist(),"scale":[unit]*3}
        n = glb.add("nodes",entry)
        if root is None:
            glb.doc["scenes"][0]["nodes"].append(n)
        else:
            glb.doc["nodes"][ids[root]].setdefault("children",[]).append(n)


def measurements(samples):
    sqm = np.concatenate([m for m,p in samples])
    sqpx = np.concatenate([p for m,p in samples])
    valid = sqpx>1.e-8
    density = np.sqrt(sqpx[valid]/sqm[valid])
    order = np.argsort(density)
    weights = np.cumsum(sqm[valid][order],dtype=np.float64)
    p10,median,p90 = np.interp(weights[-1]*np.array([.1,.5,.9]),weights,density[order])
    return {"area_m2":round(float(sqm.sum()),2),"collapsed":int((~valid).sum()),
            "p10":round(float(p10),1),"median":round(float(median),1),"p90":round(float(p90),1)}


def write(objects, presets):
    glb = GLB()
    roots = {hierarchy_root(obj) for obj,path in TRACKS}
    actors = [obj for obj in objects if hierarchy_root(obj) in roots]
    ids = hierarchy(glb,actors)
    groups = defaultdict(list)
    surfaces = defaultdict(list)
    static = defaultdict(list)
    for obj in objects:
        if obj.type!="MESH":
            continue
        if obj in ids:
            groups[hierarchy_root(obj)].append(obj)
        else:
            geometry(obj,0,False,glb,static,surfaces)
    print("Packing architectural detail",flush=True)
    # Per-map bounds preserve better position precision on small insets.
    for material,arrays in sorted(static.items()):
        assemble_mesh(glb,"Town · "+material,{material:arrays})
    for root, group in groups.items():
        parts = defaultdict(list)
        bones = group if len(group)>1 or group[0] is not root else None
        for joint,obj in enumerate(group):
            geometry(obj,joint,bones is None,glb,parts,surfaces)
        assemble_mesh(glb,root.name,parts,root,ids,bones)
    motion(glb,ids)
    binary = glb.save()
    package = {"gzip":base64.b64encode(gzip.compress(binary,compresslevel=7,mtime=0)).decode("ascii"),
               "views":presets}
    (WEB/"offline.js").write_bytes(b"window.PortAzureLocal="+serialize(package)+b";\n")
    mesh_primitives = [p for m in glb.doc["meshes"] for p in m["primitives"]]
    report = {"format":"Port Azure · 24 s, 24 fps", "glb_bytes":len(binary),
              "glb_sha256":hashlib.sha256(binary).hexdigest(),
              "primitives":len(mesh_primitives),"materials":len(glb.materials),
              "triangles":sum(glb.doc["accessors"][p["indices"]]["count"]//3 for p in mesh_primitives),
              "skins":len(glb.doc["skins"]),"channels":len(TRACKS),"maps":len(glb.image_size)}
    print(json.dumps(report),flush=True)
    report["density_method"] = "Area-weighted quantiles of sqrt(texture pixel area / triangle area in square metres)"
    report["density_px_per_m"] = {k:measurements(v) for k,v in sorted(surfaces.items())}
    (ROOT/"Materials"/"uv-report.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
