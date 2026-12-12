// Geometry and walking regression for the fountain and the three garden approaches.
import {pond} from './pond.js'
import {town} from './town.js'
import {walls} from './mesh.js'
import {walkTo,surfaceAt} from './street.js'
import {Scene,MeshBasicMaterial} from 'three'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const scene=new Scene(),mat=new MeshBasicMaterial()
town(scene,mat)
const wallCount=walls.length
pond(scene,mat)
assert.equal(walls.length,wallCount+1)
const report={traversals:0,moves:0,bounds:[Infinity,-Infinity],touches:0,minDistance:Infinity,solids:walls.length}
function stride(p,x,z){
  let prev={...p}
  walkTo(p,x,z,walls)
  report.moves++
  if(Math.hypot(x-p.x,z-p.z)>1e-7)report.touches++
  assert(Math.hypot(p.x-prev.x,p.z-prev.z)<=Math.hypot(x-prev.x,z-prev.z)+1e-6)
  for(const [l,t,r,b] of walls){
    if(p.x<l-1||p.x>r+1||p.z<t-1||p.z>b+1)continue
    const d=Math.hypot(Math.max(0,l-p.x,p.x-r),Math.max(0,t-p.z,p.z-b))
    assert(d>=.259999)
    report.minDistance=Math.min(report.minDistance,d)
  }
  report.bounds[0]=Math.min(report.bounds[0],p.z)
  report.bounds[1]=Math.max(report.bounds[1],p.z)
}
for(let dt of [1/120,1/60,1/30,.09]){
  const delta=2.02*dt
  for(let x of [-21,0,21])for(let j=-6;j<=6;j++){
    let p={x:x+j*.153,z:17.03}
    for(let i=0;i<Math.ceil(8.09/delta);i++)stride(p,p.x,p.z+delta)
    assert(p.z>=25)
    assert.equal(surfaceAt(p.x,p.z),'stone')
    for(let i=0;i<Math.ceil(8.132/delta);i++)stride(p,p.x,p.z-delta)
    assert(p.z<17.23)
    report.traversals++
  }
  for(let s of [-1,1]){
    for(let j=-4;j<=4;j++){
      let p={x:-s*21,z:25.16+j*.126}
      for(let i=0;i<Math.ceil(42/delta);i++)stride(p,p.x+s*delta,p.z)
      assert(Math.abs(p.x-21*s)<.19)
      report.traversals++
    }
    for(let x=-23.5;x<=23.5;x+=.26){
      let p={x,z:25.15}
      for(let i=0;i<Math.ceil(3.314/delta);i++)stride(p,p.x+delta*.083,p.z+delta*s)
    }
  }
}
const [l,t,r,b]=walls.at(-1)
for(let i=0;i<80;i++){
  const p={x:l+.02+(r-l-.04)*i/79,z:25}
  for(let j=0;j<20;j++)stride(p,p.x,p.z+.151)
  assert(Math.abs(p.z-t+.26)<.00001)
}
report.rim={l,t,r,b,approaches:80}
console.log(report)
if(process.argv.includes('--save'))await writeFile('collision-034.json',JSON.stringify(report,null,2),{flag:'wx'})


