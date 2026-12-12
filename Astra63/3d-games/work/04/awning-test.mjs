// Match the six outlets to the shade edge, walking surface and real bench pose.
import {town} from './town.js'
import {Group,MeshBasicMaterial} from 'three'
import {sounds,walls} from './mesh.js'
import {clothAt,coverAt,lip,half} from './weather.js'
import {seats} from './rest.js'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
town(new Group(),new MeshBasicMaterial())
const outlets=sounds.filter(([t])=>t==='drip').map(([,x,y,z])=>{
  const distance=Math.min(...walls.map(([l,t,r,b])=>Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b))))
  assert(distance>.14&&Math.abs(Math.abs(x)-lip+.038)<.00001&&Math.abs(z-10)<half)
  return {x,y,z,distance,fallTime:Math.sqrt(2*y/9.81)}
})
assert.equal(outlets.length,6)
const bench=seats.find(s=>s.x<0&&Math.abs(s.z-8.32)<.1&&s.x>-4)
const x=bench.x+bench.fx*.078,z=bench.z+bench.fz*.078
const cover=clothAt(x,z)
assert.equal(cover,1)
let probes=0
for(const side of [-1,1])for(let j=-10;j<=10;j++){
  const z=10+j*.25
  assert.equal(clothAt(2.08*side,z),1)
  assert.equal(clothAt(1.59*side,z),0)
  assert.equal(coverAt(0,z),0)
  probes+=3
}
const data={outlets,bench:{x,z,cover},probes}
console.log(data)
await writeFile('awning-017.json',JSON.stringify(data,null,2),{flag:'wx'})
