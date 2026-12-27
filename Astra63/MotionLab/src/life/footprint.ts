import { Matrix4, Mesh, Vector3, type Object3D } from 'three'

type Spot={node:Object3D,offset:Vector3,radius:number,strength:number}

/** The studio accepts eight contact shadows per set. Find feet and paws on
 * the bind frame once, then attach each shadow to its own moving part. */
export function lifeFootprint(root:Object3D) {
  const spots:Spot[]=[]
  const point=new Vector3(),inverse=new Matrix4()
  root.updateMatrixWorld(true)
  root.traverse(node=>{
    if(!(node instanceof Mesh))return
    // Scattered seeds, droplets and paper scraps don't carry large shadows.
    const box=node.geometry.boundingBox
    if(box&&box.getSize(point).length()<.12)return
    const pos=node.geometry.getAttribute('position')
    const clusters:{center:Vector3,count:number}[]=[]
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(node.matrixWorld)
      if(point.y>.025)continue
      const near=clusters.find(c=>c.center.distanceToSquared(point)<.0225)
      if(near)near.center.lerp(point,1/(++near.count))
      else clusters.push({center:point.clone(),count:1})
    }
    inverse.copy(node.matrixWorld).invert()
    for(const {center} of clusters) {
      spots.push({node,offset:center.applyMatrix4(inverse),radius:.095,strength:1.3})
    }
  })
  return {spots:spots.slice(0,8),extent:2.85}
}
