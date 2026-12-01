"""Run on the saved .blend. Audits actual mesh triangles, material wiring and posed drives."""

import hashlib
import json
import math
import random
from collections import Counter, defaultdict
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


N=4096
EPS=.001    # pixels: tolerate shared triangle edges and UV float rounding


def triangle_area(a,b,c):
    return abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*.5


def interiors_intersect(a,b):
    # A common vertex or edge has zero intersection area.
    for tri in (a,b):
        for i in range(3):
            p,q=tri[i],tri[(i+1)%3]
            nx,ny=q[1]-p[1],p[0]-q[0]
            pa=[(v[0]-p[0])*nx+(v[1]-p[1])*ny for v in a]
            pb=[(v[0]-p[0])*nx+(v[1]-p[1])*ny for v in b]
            if min(max(pa),max(pb))-max(min(pa),min(pb))<=EPS*math.hypot(nx,ny):
                return False
    return True


def check_geometry(parts):
    chart_tris=defaultdict(list)
    chart_names={}
    tile_charts=defaultdict(list)
    areas=defaultdict(lambda:[0.,0.])
    topology=[]
    zero_uv=[]
    broken_winding=[]
    for ob in parts:
        m=ob.data
        assert m.uv_layers.active.name=="Projection",ob.name
        assigned=ob["projection_tile"]
        tile_u,tile_v=(assigned-1001)%10,(assigned-1001)//10
        chart=m.attributes["Projection island"].data
        uv=m.uv_layers.active.data
        edge_use=Counter()
        directions=Counter()
        for p in m.polygons:
            verts=list(p.vertices)
            for i,j in zip(verts,verts[1:]+verts[:1]):
                key=(min(i,j),max(i,j))
                edge_use[key]+=1
                directions[key]+=1 if i<j else -1
        if any(u!=2 for u in edge_use.values()):
            topology.append((ob.name,sum(u!=2 for u in edge_use.values())))
        if any(d!=0 for d in directions.values()):
            broken_winding.append(ob.name)
        m.calc_loop_triangles()
        for tri in m.loop_triangles:
            cid=chart[tri.polygon_index].value
            chart_names[cid]=ob.name
            xyz=[((uv[i].uv.x-tile_u)*N,(uv[i].uv.y-tile_v)*N) for i in tri.loops]
            xs,ys=zip(*xyz)
            bounds=(min(xs),max(xs),min(ys),max(ys))
            area=triangle_area(*xyz)
            if area<.000001:
                zero_uv.append((ob.name,cid,area))
            chart_tris[cid].append((bounds,xyz))
            areas[cid][0]+=area
            areas[cid][1]+=tri.area
    assert not topology,("Non-manifold geometry",topology[:12])
    assert not broken_winding,("Inconsistent face winding",broken_winding[:12])
    assert not zero_uv,("Collapsed UV triangles",zero_uv[:12])
    density=defaultdict(list)
    packed_area=defaultdict(float)
    for cid,faces in chart_tris.items():
        owner=bpy.data.objects[chart_names[cid]]
        tile=owner["projection_tile"]
        faces.sort(key=lambda f:f[0][0])
        x0=min(f[0][0] for f in faces)
        x1=max(f[0][1] for f in faces)
        y0=min(f[0][2] for f in faces)
        y1=max(f[0][3] for f in faces)
        assert min(x0,y0,N-x1,N-y1)>=7.99,(owner.name,"UV border",x0,x1,y0,y1)
        tile_charts[tile].append((x0,x1,y0,y1,cid))
        for i,(a,points) in enumerate(faces):
            for j in range(i+1,len(faces)):
                b,other=faces[j]
                if b[0]>=a[1]-EPS:
                    break
                if min(a[3],b[3])-max(a[2],b[2])<=EPS:
                    continue
                assert not interiors_intersect(points,other),(owner.name,"overlapping UV triangles",cid,i,j)
        au,aw=areas[cid]
        density[tile].append(math.sqrt(au/aw))
        packed_area[tile]+=au
    for tile,rects in tile_charts.items():
        rects.sort()
        for i,(x0,x1,y0,y1,cid) in enumerate(rects):
            for ox0,ox1,oy0,oy1,other in rects[i+1:]:
                if ox0-x1>=15.99:
                    break
                assert max(oy0-y1,y0-oy1)>=15.99,("island gutter",tile,cid,other)
    return {tile:dict(islands=len(vals),px_per_m=[round(min(vals)),round(max(vals))],
                      occupied_pct=round(100*packed_area[tile]/N**2,1))
            for tile,vals in sorted(density.items())}


def check_drives(scene):
    drives=json.loads(scene["tracked_cylinders"])
    assert len(drives)==10
    angles={"L axis | shoulder pitch":-7,"R axis | elbow pitch":11,
            "L axis | wrist pitch":8,"L axis | hip pitch":8,"R axis | hip pitch":-6,
            "L axis | knee pitch":-11,"R axis | knee pitch":9,"L axis | ankle pitch":7,
            "R axis | ankle pitch":-5,"Axis | waist slew":6,"Axis | canopy top hinge":-12}
    z=Vector((0,0,1))
    max_miss=0.
    min_overlap=100.
    min_clearance=100.
    try:
        for scale in (0,1,-1):
            for name,val in angles.items():
                ob=bpy.data.objects[name]
                ob.rotation_euler["XYZ".index(ob["hinge_axis"])]=math.radians(val*scale)
            bpy.context.view_layer.update()
            for barrel,rod,base,tip,_ in drives:
                barrel,rod,base,tip=[bpy.data.objects[n] for n in (barrel,rod,base,tip)]
                a,b=base.matrix_world.translation,tip.matrix_world.translation
                direction=(b-a).normalized()
                for driver,tar in [(barrel,direction),(rod,-direction)]:
                    axis=driver.matrix_world.to_quaternion()@z
                    assert axis.dot(tar)>.999995,(driver.name,"axis reversed")
                    miss=axis.cross(tar).length*(a-b).length
                    max_miss=max(max_miss,miss)
                    assert miss<.0001,(driver.name,"off axis",miss)
                name=barrel.name.split(" / ")[0]
                body=bpy.data.objects[name+" | bored barrel"]
                chrome=bpy.data.objects[name+" | polished sliding rod"]
                bv=[body.matrix_world@p.co-a for p in body.data.vertices]
                rv=[chrome.matrix_world@p.co-b for p in chrome.data.vertices]
                clearance=min(v.cross(direction).length for v in bv)-max(v.cross(direction).length for v in rv)
                min_clearance=min(min_clearance,clearance)
                assert clearance>.005,(name,"rod/bore clearance",clearance)
                penetration=barrel["bore_depth_m"]+max(v.dot(-direction) for v in rv)-(a-b).length
                min_overlap=min(min_overlap,penetration)
                assert .010<penetration<barrel["bore_depth_m"]-.030,(name,"stroke",penetration)
    finally:
        for name in angles:
            bpy.data.objects[name].rotation_euler=(0,0,0)
        bpy.context.view_layer.update()
    return dict(drives=len(drives),poses=3,max_axial_error_mm=round(max_miss*1000,5),
                minimum_engagement_mm=round(min_overlap*1000,1),
                minimum_barrel_clearance_mm=round(min_clearance*1000,2))


def sample_coating(material, parts, rng):
    t=material.node_tree
    cover=t.nodes["Enamel coverage"]
    sub=t.nodes["Exposed substrate • polished steel / oxide"]
    assert cover.inputs[0].links[0].from_node==t.nodes["COVERAGE"]
    assert cover.inputs[1].links[0].from_node==sub
    assert cover.inputs[2].links[0].from_node.inputs["Metallic"].default_value==0.
    assert sub.inputs["Oxide coverage"].links[0].from_node==t.nodes["OXIDE"]
    metal=sub.node_tree.nodes["Bare steel • metallic"]
    oxide=sub.node_tree.nodes["Iron oxide • dielectric"]
    assert metal.inputs["Metallic"].default_value==1. and oxide.inputs["Metallic"].default_value==0.
    assert oxide.inputs["Roughness"].default_value>.8 and sub.inputs["Steel roughness"].default_value<.3
    for key in ("COVERAGE","OXIDE"):
        im=t.nodes[key].image
        assert list(im.size)==[4096,4096] and im.colorspace_settings.name=="Non-Color"
        assert im.packed_file and im.filepath.replace(chr(92),"/").startswith("//Textures/")
        assert all(p.filepath.startswith("//") for p in im.packed_files)
        assert hashlib.sha256(im.packed_file.data).digest()==hashlib.sha256(Path(bpy.path.abspath(im.filepath)).read_bytes()).digest()
    images=[t.nodes[key].image for key in ("COVERAGE","OXIDE")]
    triangles=[]
    weights=[]
    for ob in parts:
        mesh=ob.data
        mesh.calc_loop_triangles()
        tile=ob["projection_tile"]-1001
        triangles.extend((mesh, tri.index, tile%10, tile//10) for tri in mesh.loop_triangles)
        weights.extend(tri.area for tri in mesh.loop_triangles)
    indices=[]
    for mesh,index,tile_u,tile_v in rng.choices(triangles,weights=weights,k=12000):
        uv=mesh.uv_layers.active.data
        a,b,c=[uv[li].uv for li in mesh.loop_triangles[index].loops]
        u,v=rng.random(),rng.random()
        if u+v>1:
            u,v=1-u,1-v
        pt=a+(b-a)*u+(c-a)*v
        indices.append(int((pt.y-tile_v)*N)*N+int((pt.x-tile_u)*N))
    samples=[]
    for im in images:
        raw=np.empty(len(im.pixels),dtype=np.float32)
        im.pixels.foreach_get(raw)
        stride=len(raw)//(N*N)
        samples.append(raw[np.asarray(indices)*stride])
        del raw
    paint,oxide_value=samples
    totals={"enamel":int(np.count_nonzero(paint>=.5)),
            "exposed_oxide":int(np.count_nonzero((paint<.5)&(oxide_value>=.5))),
            "exposed_metal":int(np.count_nonzero((paint<.5)&(oxide_value<.5)))}
    assert min(totals[k] for k in ("enamel","exposed_oxide","exposed_metal"))>25,totals
    return dict(totals)


def check_materials():
    glass=next(m for m in bpy.data.materials if m.name.startswith("15 |")).node_tree.nodes.get("Principled BSDF")
    assert glass.inputs["Transmission Weight"].default_value==1
    rod=next(m for m in bpy.data.materials if m.name.startswith("06 |")).node_tree.nodes.get("Principled BSDF")
    assert rod.inputs["Metallic"].default_value==1 and rod.inputs["Roughness"].default_value<.2
    painted=defaultdict(list)
    for ob in bpy.context.scene.objects:
        if not ob.get("projection_tile"):
            continue
        m=ob.active_material
        if m and m.use_nodes and m.node_tree.nodes.get("COVERAGE"):
            painted[m].append(ob)
    assert painted,"No masked enamel surfaces"
    rng=random.Random(429)
    return {mat.name:sample_coating(mat,obs,rng) for mat,obs in painted.items()}


if __name__=="__main__":
    scene=bpy.context.scene
    parts=[o for o in scene.objects if "projection_tile" in o]
    assert len(parts)>0 and all(o.parent for o in parts)
    bounds=[o.matrix_world@v.co for o in parts for v in o.data.vertices]
    assert abs(min(p.z for p in bounds))<.0001
    result=dict(meshes=len(parts),height_m=round(max(p.z for p in bounds),3))
    result["UV"]=check_geometry(parts)
    result["triangles"]=sum(len(o.data.loop_triangles) for o in parts)
    result["kinematics"]=check_drives(scene)
    result["armor_surface_samples"]=check_materials()
    print("VALIDATED",json.dumps(result),flush=True)
