import * as T from 'three'
import assert from 'node:assert/strict'
import {waterTower} from './src/water-tower.js'
import {seed,depots,at} from './src/line.js'
import {makeTrain} from './src/train.js'

// Compare solid model bounds with the raised spout in station coordinates.
const train=makeTrain()
for(const freight of ['grain','coal','tools','mail'])train.update(0,0,freight,12,7,1)
const cars=train.cars.map(car=>new T.Box3().setFromObject(car,true))
const height=Math.max(...cars.map(box=>box.max.y))+.045
const halfWidth=Math.max(...cars.flatMap(box=>[box.max.z,-box.min.z]))
assert(halfWidth<1.5)
const station=new T.Group()
station.position.y=-.431
const tower=waterTower(station,16.16,-5.41,seed(505))
station.updateMatrixWorld(true)
const v=new T.Vector3(),n=new T.Vector3()
const rails=depots.map(d=>({name:d.name,low:Infinity,vertices:0,distances:new Map()}))
let vertices=0
tower.traverse(mesh=>{
  if(!mesh.isMesh)return
  const {position,normal}=mesh.geometry.attributes
  assert.equal(position.count,normal.count)
  assert(position.array.every(Number.isFinite))
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)
    n.fromBufferAttribute(normal,i)
    assert(Math.abs(n.length()-1)<1e-4)
    vertices++
    for(let j=0;j<rails.length;j++){
      const r=rails[j],d=depots[j]
      if(!r.distances.has(v.x)){
        const p=at(d.s+v.x)
        r.distances.set(v.x,(p.z-d.z)*d.dx-(p.x-d.x)*d.dz)
      }
      if(Math.abs(v.z-r.distances.get(v.x))<=1.5){
        r.low=Math.min(r.low,v.y)
        r.vertices++
      }
    }
  }
})
console.log({vertices,height,halfWidth})
for(const {name,low,vertices} of rails){
  console.log({name,low,gap:low-height,vertices})
  assert(vertices>0&&Number.isFinite(low))
  assert(low-height>.1)
}
