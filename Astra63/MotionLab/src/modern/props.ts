import { Mesh, Object3D, Vector3 } from 'three'
import { rad } from '../pose'
import type { SceneProp } from '../types'

/** One hierarchy per clip instance. Factories clone the pivots but share
 * immutable buffers and finishes between tiles, framing and the exporter. */
export function createProp(spec:SceneProp){
  const root=spec.create()
  const names=new Set<string>()
  const pivots=spec.tracks.map(track=>{
    const node=root.getObjectByName(track.name)
    if(!node || names.has(track.name) || !track.name.match(/^[A-Za-z][A-Za-z0-9_-]*$/))
      throw new Error('Missing, repeated or invalid pivot '+spec.id+'/'+track.name)
    if(!track.position&&!track.rotation)throw new Error('Empty prop channel '+track.name)
    names.add(track.name)
    node.matrixAutoUpdate=true
    return {node,track}
  })
  const meshes:Mesh[]=[]
  root.traverse(node=>{
    if(node instanceof Mesh) meshes.push(node)
    if(names.has(node.name)&&pivots.every(p=>p.node!==node))throw new Error('Ambiguous prop pivot '+node.name)
  })

  function apply(t:number){
    for(const {node,track} of pivots){
      if(track.position)node.position.fromArray(track.position(t))
      if(track.rotation){
        const [x,y,z]=track.rotation(t)
        node.rotation.set(rad(x),rad(y),rad(z),'YXZ')
      }
    }
    root.updateMatrixWorld(true)
  }
  return {root,meshes,pivots,apply}
}

// Bound animated geometry in its own local axes. Subdivide large meshes by
// occupied space so a vehicle's empty roof and bed do not dominate framing.
const cache=new WeakMap<Mesh['geometry'],Vector3[]>()
function corners(mesh:Mesh){
  const g=mesh.geometry
  const existing=cache.get(g)
  if(existing) return existing
  const p=g.getAttribute('position')
  const cells=new Map<string,[Vector3,Vector3]>()
  const point=new Vector3()
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i)
    const key=[point.x,point.y,point.z].map(n=>Math.floor(n/.55)).join(',')
    const cell=cells.get(key)
    if(cell){cell[0].min(point);cell[1].max(point)}
    else cells.set(key,[point.clone(),point.clone()])
  }
  const result:Vector3[]=[]
  for(const [lo,hi] of cells.values()){
    for(let mask=0;mask<8;mask++)result.push(new Vector3(mask&1?lo.x:hi.x,mask&2?lo.y:hi.y,mask&4?lo.z:hi.z))
  }
  cache.set(g,result)
  return result
}

export function propBounds(meshes:Mesh[]):{node:Object3D;points:Vector3[]}[]{
  return meshes.map(node=>({node,points:corners(node)}))
}

/** Local contact points for the gallery's single-pass stage shader. A point
 * under each wheel remains tied to its axle, not to the spinning tire. */
export function propFootprint(id:string,root:Object3D){
  const spots:{node:Object3D;offset:Vector3;radius:number;strength:number}[]=[]
  function spot(x:number,y:number,z:number,radius:number,strength:number,node=root){
    spots.push({node,offset:new Vector3(x,y,z),radius,strength})
  }
  const sides=[-1,1]
  if(id.startsWith('stretcher')){
    const cart=root.getObjectByName('stretcher')
    for(const s of sides)for(const e of sides)spot(s*.265,0,e*.785,.083,2.4,cart)
    for(const z of [-.79,-.26,.26,.79])spot(0,.24,z,.31,1.1,cart)
  }else if(id.startsWith('cargo')){
    const box=root.getObjectByName('CargoBox')
    for(const x of [-.29,0,.29])for(const s of sides)spot(x,-.235,s*.134,.168,1.2,box)
    if(id==='cargo-step')for(const s of sides)spot(s*.62,0,.01,.37,.71)
  }else if(id==='patrol-pickup'){
    for(const s of sides)for(const z of [-1.277,1.348])spot(s*.77,0,z,.215,3.1)
    for(const z of [-1.58,-.56,.49,1.47])spot(0,.225,z,.776,2.2)
  }else if(id==='hatch-floor'){
    for(const s of sides)for(const z of [.366,.761,1.155])spot(s*.45,0,z,.204,.96)
  }else if(id==='hatch-overhead'){
    for(const s of sides)spot(s*.605,0,1.32,.165,1.85)
  }else if(id.startsWith('hatch-')){
    const slide=id==='hatch-slider'
    const panel=root.getObjectByName(slide?'HatchSlide':id==='hatch-wheel'?'HatchBulkhead':'HatchDoor')
    spot(-.608,0,.66,.132,1.8)
    spot(.608,0,slide?.845:.66,.132,1.8)
    if(slide)spot(1.716,0,.66,.132,1.8)
    if(panel)for(const x of [-.432,-.216,0,.216,.432])
      spot(x-(id==='hatch-swing'?.54:0),.014,0,.145,1.1,panel)
  }
  return {spots,extent:id==='patrol-pickup'?5.9:id.startsWith('stretcher')?3.85:2.85}
}
