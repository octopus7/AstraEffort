"""Batch this static Blender scene for glTF, keeping architectural selection groups.

The native scene retains named objects and editable materials. In the GLB, solid
paints share one nearest-filtered palette texture. The actual illustrated maps
keep their original UVs and mip filtering. All images are embedded.
"""

import json
import math
import struct
import zlib
from collections import defaultdict

import bpy
import numpy as np

from citykit import _collections


def _colors_png(colors):
    cols,cell=16,4
    rows=math.ceil(len(colors)/cols)
    pixels=np.zeros((rows*cell,cols*cell,3),dtype="u1")
    lookups={}
    for i,(name,linear) in enumerate(colors):
        rgb=np.array(linear[:3])
        srgb=np.where(rgb<=0.0031308,12.92*rgb,1.055*rgb**(1/2.4)-.055)
        x,y=i%cols,i//cols
        pixels[y*cell:(y+1)*cell,x*cell:(x+1)*cell]=np.rint(np.clip(srgb,0,1)*255)
        lookups[name]=((x+.5)/cols,(y+.5)/rows)
    def chunk(kind,data):
        return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
    header=struct.pack(">IIBBBBB",cols*cell,rows*cell,8,2,0,0,0)
    rows=b"".join(b"\0"+row.tobytes() for row in pixels)
    png=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",header)+chunk(b"IDAT",zlib.compress(rows,9))+chunk(b"IEND",b"")
    return png,lookups


def _array(seq, prop, width, dtype):
    arr=np.empty(len(seq)*width,dtype=dtype)
    seq.foreach_get(prop,arr)
    return arr.reshape(-1,width) if width>1 else arr


def _distribution(samples):
    output={}
    for name,pairs in sorted(samples.items()):
        d=np.concatenate([a for a,b in pairs])
        w=np.concatenate([b for a,b in pairs])
        order=np.argsort(d)
        moment=np.cumsum(w[order])
        q=np.interp(moment[-1]*np.array([.1,.5,.9]),moment,d[order])
        output[name]={"p10":round(float(q[0]),1),"median":round(float(q[1]),1),
                      "p90":round(float(q[2]),1),"surface_m2":round(float(moment[-1]),2)}
    return output


def export(path,objects):
    bpy.context.view_layer.update()
    layers={c:p for p,c in _collections.items()}
    materials={m.name:m for obj in objects for m in obj.data.materials}
    painted=[]
    imgs={}
    for name,mat in sorted(materials.items()):
        image=next((n.image for n in mat.node_tree.nodes if n.type=="TEX_IMAGE"),None)
        if image:
            imgs[name]=image
        else:
            painted.append((name,mat.diffuse_color[:]))
    palette,swatches=_colors_png(painted)
    palette_name="Architectural enamels"
    chunks=defaultdict(lambda:defaultdict(list))
    stats=defaultdict(list)
    density_groups=defaultdict(list)
    degenerate=defaultdict(int)
    total_triangles=0
    for obj in objects:
        col=layers[obj.users_collection[0]].split("/")
        group=col[2] if col[:2]==["Architecture","Shophouses"] else col[min(1,len(col)-1)]
        mesh=obj.data
        mesh.calc_loop_triangles()
        tri=_array(mesh.loop_triangles,"loops",3,np.int32)
        loops=_array(mesh.loops,"vertex_index",1,np.int32)
        tri_mat=_array(mesh.loop_triangles,"material_index",1,np.int32)
        coords=_array(mesh.vertices,"co",3,np.float32)
        normals=_array(mesh.corner_normals,"vector",3,np.float32)
        transform=np.array(obj.matrix_world,dtype=np.float32)
        coords=coords @ transform[:3,:3].T+transform[:3,3]
        normals=normals @ np.linalg.inv(transform[:3,:3])
        coords=coords[:,[0,2,1]].copy()
        normals=normals[:,[0,2,1]].copy()
        coords[:,2]*=-1
        normals[:,2]*=-1
        uv=_array(mesh.uv_layers.active.data,"uv",2,np.float32)
        uv[:,1]=1.0-uv[:,1]
        for i,mat in enumerate(mesh.materials):
            selected=tri[tri_mat==i]
            if not len(selected):
                continue
            name=mat.name
            idx=selected.reshape(-1)
            pos=coords[loops[idx]]
            ns=normals[idx]
            if name in imgs:
                tex=uv[idx]
                points=pos.reshape(-1,3,3)
                us=tex.reshape(-1,3,2)
                areas=.5*np.linalg.norm(np.cross(points[:,1]-points[:,0],points[:,2]-points[:,0]),axis=1)
                u=us[:,1]-us[:,0]
                v=us[:,2]-us[:,0]
                uv_area=.5*np.abs(u[:,0]*v[:,1]-u[:,1]*v[:,0])
                useful=areas>1.e-6
                degenerate[name]+=int(np.count_nonzero(useful & (uv_area<1.e-11)))
                good=useful & (uv_area>1.e-11)
                if np.any(good):
                    pixels=math.prod(imgs[name].size)
                    sample=(np.sqrt(uv_area[good]*pixels/areas[good]),areas[good])
                    stats[name].append(sample)
                    family=("storefront" if name.startswith("shop_") or name=="lobby" else
                            "upper window" if name.startswith("win_") else
                            "poster and clock" if name.startswith("poster_") or name=="clock" else
                            "enamel lettering" if name.startswith("sign_") else
                            "leaf canopy" if name in ("leaf_canopy","leaf_sun","leaf_shade") else
                            "ground and roofs" if name in ("asphalt","paving","roof","water","copper_roof","terrace","pantile","lawn","deck_wood") else name)
                    density_groups[family].append(sample)
            else:
                tex=np.broadcast_to(np.array(swatches[name],dtype=np.float32),(len(idx),2))
                name=palette_name
            chunks[group][name].append(np.concatenate((pos,ns,tex),axis=1))
            total_triangles+=len(selected)

    doc={"asset":{"version":"2.0","generator":"Coral Quay · Blender static export"},
         "scene":0,"scenes":[{"name":"Coral Quay","nodes":[]}],"nodes":[],"meshes":[],
         "materials":[],"images":[],"textures":[],"accessors":[],"bufferViews":[],
         "extensionsUsed":["KHR_mesh_quantization"],"extensionsRequired":["KHR_mesh_quantization"],
         "samplers":[{"magFilter":9729,"minFilter":9987,"wrapS":10497,"wrapT":10497},
                     {"magFilter":9728,"minFilter":9728,"wrapS":33071,"wrapT":33071}]}
    buf=bytearray()
    def view(data,**props):
        buf.extend(b"\0"*((-len(buf))%4))
        index=len(doc["bufferViews"])
        doc["bufferViews"].append({"buffer":0,"byteOffset":len(buf),"byteLength":len(data),**props})
        buf.extend(data)
        return index
    def accessor(values,component,type_name,target,normalized=False,bounds=False,stride=0):
        index=len(doc["accessors"])
        bv=view(values.tobytes(),target=target,**({"byteStride":stride} if stride else {}))
        row={"bufferView":bv,"componentType":component,"count":len(values),"type":type_name}
        if normalized:
            row["normalized"]=True
        if bounds:
            row["min"]=values.min(axis=0).tolist()
            row["max"]=values.max(axis=0).tolist()
        doc["accessors"].append(row)
        return index
    material_ids={}
    for name in [palette_name,*sorted(imgs)]:
        swatch=name==palette_name
        image=None if swatch else imgs[name]
        if swatch:
            data=palette
        elif image.packed_file:
            data=bytes(image.packed_file.data)
        else:
            with open(bpy.path.abspath(image.filepath),"rb") as stream:
                data=stream.read()
        image_id=len(doc["images"])
        doc["images"].append({"name":name,"bufferView":view(data),"mimeType":"image/png" if swatch else "image/jpeg"})
        doc["textures"].append({"sampler":int(swatch),"source":image_id})
        material_ids[name]=len(doc["materials"])
        doc["materials"].append({"name":name,"doubleSided":True,"pbrMetallicRoughness":{
            "baseColorTexture":{"index":image_id},"metallicFactor":0,
            "roughnessFactor":.38 if name in ("water","ribbon_glass") else .74}})
    vertices,primitive_count=0,0
    for group,parts in sorted(chunks.items()):
        primitives=[]
        lows=[a[:,:3].min(axis=0) for batch in parts.values() for a in batch]
        highs=[a[:,:3].max(axis=0) for batch in parts.values() for a in batch]
        origin=np.min(lows,axis=0)
        # A uniform node transform preserves surface normals. At the full
        # 102-metre base width, one position unit is less than 1.6 millimetres.
        scale=max(float((np.max(highs,axis=0)-origin).max())/65532,1.e-8)
        for mat,arrays in sorted(parts.items()):
            data=np.round(np.concatenate(arrays),5)
            unique,indices=np.unique(data,axis=0,return_inverse=True)
            vertices+=len(unique)
            primitive_count+=1
            xyz=np.zeros((len(unique),4),dtype="<u2")
            xyz[:,:3]=np.rint((unique[:,:3]-origin)/scale).clip(0,65535)
            pos=accessor(xyz,5123,"VEC3",34962,stride=8)
            doc["accessors"][pos]["min"]=xyz[:,:3].min(axis=0).tolist()
            doc["accessors"][pos]["max"]=xyz[:,:3].max(axis=0).tolist()
            normal=np.zeros((len(unique),4),dtype="i1")
            normal[:,:3]=np.rint(np.clip(unique[:,3:6],-1,1)*127)
            normal_id=accessor(normal,5120,"VEC3",34962,normalized=True,stride=4)
            uv=unique[:,6:8]
            if mat==palette_name or (uv.min()>=0 and uv.max()<=1):
                tc=np.rint(np.clip(uv,0,1)*65535).astype("<u2")
                tex=accessor(tc,5123,"VEC2",34962,normalized=True)
            else:
                tex=accessor(uv.astype("<f4"),5126,"VEC2",34962)
            small=len(unique)<=65535
            ix=accessor(indices.reshape(-1).astype("<u2" if small else "<u4"),5123 if small else 5125,"SCALAR",34963)
            primitives.append({"attributes":{"POSITION":pos,"NORMAL":normal_id,"TEXCOORD_0":tex},
                               "indices":ix,"material":material_ids[mat]})
        node=len(doc["nodes"])
        doc["scenes"][0]["nodes"].append(node)
        doc["nodes"].append({"name":group,"mesh":len(doc["meshes"]),
                             "translation":origin.tolist(),"scale":[scale]*3})
        doc["meshes"].append({"name":group,"primitives":primitives})
    buf.extend(b"\0"*((-len(buf))%4))
    doc["buffers"]=[{"byteLength":len(buf)}]
    header=json.dumps(doc,separators=(",",":"),ensure_ascii=True).encode()
    header+=b" "*((-len(header))%4)
    with path.open("wb") as out:
        out.write(struct.pack("<4sII",b"glTF",2,28+len(header)+len(buf)))
        out.write(struct.pack("<I4s",len(header),b"JSON")+header)
        out.write(struct.pack("<I4s",len(buf),b"BIN\0")+buf)
    return {"editable_scene_meshes":len(objects),"web_mesh_groups":len(chunks),"web_primitives":primitive_count,
            "triangles":total_triangles,"web_vertices":vertices,"embedded_images":len(doc["images"]),
            "web_bytes":path.stat().st_size,"method":"Surface-area-weighted triangle distribution, sqrt(UV area × source pixels / world area in square metres).",
            "density_px_per_m":_distribution(density_groups),"by_material":_distribution(stats),
            "nonzero_surface_triangles_with_collapsed_textured_uv":{k:v for k,v in degenerate.items() if v}}
