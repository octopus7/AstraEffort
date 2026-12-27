import bpy as b
s=b.context.scene
o=b.data.objects['Silhouette']
bottom=[]
for i in range(1,34):
 s.frame_set(i)
 ob=o.evaluated_get(b.context.evaluated_depsgraph_get())
 bottom.append(min(v.co.z for v in ob.data.vertices))
 if i==1: start=[v.co.copy() for v in ob.data.vertices]
print("Surface clearance mm",min(bottom)*1000,max(bottom)*1000)
print("Seam error",max((a-v.co).length for a,v in zip(start,ob.data.vertices)))
print("Materials",list(o.data.materials.keys()))
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.fbx(filepath=b.path.abspath("Walk.fbx"))
for ob in b.context.scene.objects:
 if ob.type=='MESH':print(ob.name,ob.data.materials.keys())
 if ob.type=='ARMATURE':print(ob.name,len(ob.data.bones),ob.animation_data.action.frame_range)
