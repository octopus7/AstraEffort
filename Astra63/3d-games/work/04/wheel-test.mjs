import {Scene,MeshBasicMaterial,Euler,Quaternion,Vector3} from 'three'
import {ferris} from './wheel.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const scene=new Scene()
const spin=ferris(scene,new MeshBasicMaterial()),root=scene.children[0],rotor=root.children[0]
const cabins=rotor.children.slice(1)
assert.equal(cabins.length,20)
let tiltMax=0,minBase=100,maxRadiusError=0,drift=0
const origins=[],p=new Vector3(),rotation=new Quaternion()
for(let i=0;i<=860;i++){
  spin(i/10)
  scene.updateMatrixWorld(true)
  for(let [j,c] of cabins.entries()){
    c.getWorldPosition(p)
    c.getWorldQuaternion(rotation)
    const u=new Vector3(0,1,0).applyQuaternion(rotation)
    tiltMax=Math.max(tiltMax,Math.acos(Math.min(1,u.y))*180/Math.PI)
    maxRadiusError=Math.max(maxRadiusError,Math.abs(Math.hypot(p.y-root.position.y,p.z-root.position.z)-9.58))
    minBase=Math.min(minBase,p.y-1.638)
    if(i===0)origins.push(p.clone())
    if(i===860)drift=Math.max(drift,origins[j].distanceTo(p))
  }
}
const report={cabins:cabins.length,frames:861,sampleInterval:.1,period:86,maxRadiusError,tiltMax,minBase,drift}
console.log(report)
assert(tiltMax<1.21&&maxRadiusError<1e-5&&drift<1e-5&&minBase>1.5)
await writeFile('wheel-009.json',JSON.stringify(report,null,2))
