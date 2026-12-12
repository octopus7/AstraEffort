import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {walkTo} from './street.js'
import {walls} from './mesh.js'
import {town} from './town.js'
import {Scene,MeshBasicMaterial} from 'three'
town(new Scene(),new MeshBasicMaterial())
let clearance=Infinity,moves=0
function go(p,dx,dz){
  let x=p.x,z=p.z
  walkTo(p,x+dx,z+dz,walls)
  assert(Math.hypot(x-p.x,z-p.z)<=Math.hypot(dx,dz)+1e-6)
  moves++
  for(const [l,t,r,b] of walls){
    if(p.x<l-1||p.x>r+1||p.z<t-1||p.z>b+1)continue
    const v=Math.hypot(Math.max(l-p.x,p.x-r,0),Math.max(t-p.z,p.z-b,0))
    clearance=Math.min(clearance,v)
    assert(v>=.259999,'penetration at '+JSON.stringify(p))
  }
}
let trials=0
for(const frameTime of [.008,.01667,.032,.055,.09]){
  const speed=2.02*frameTime
  for(let i=-24;i<=24;i++){
    const p={x:-.62,z:10.775+i*.0052}
    for(let j=0;j<Math.ceil(3.81/speed);j++)go(p,speed,i*.0021*speed)
    assert(p.x<=2.35,'entered narrow gap')
    for(let j=0;j<Math.ceil(2/speed);j++)go(p,-speed,0)
    assert(p.x<.5)
    trials++
  }
}
const result={trials,moves,clearance,colliders:walls.length}
console.log(result)
await writeFile('collision-003.json',JSON.stringify(result,null,2))

