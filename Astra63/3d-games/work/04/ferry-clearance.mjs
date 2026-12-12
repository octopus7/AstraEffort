import {Scene,MeshBasicMaterial,Box3} from 'three'
import {ferryAt} from './rail.js'
import {nightBoat} from './ferry.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

// Conservative outer bounds of the sailing mesh. Repeat the lamp centre formula from world.glsl.
const boat=nightBoat(new Scene(),new MeshBasicMaterial())
boat.geometry.computeBoundingBox()
const box=new Box3(),bounds=boat.geometry.boundingBox
const smooth=(a,b,x)=>{let f=Math.max(0,Math.min(1,(x-a)/(b-a)));return f*f*(3-2*f)}
const clear={floats:99,pillars:99,ceiling:99,backWall:99,frontWall:99,floatToPier:99}
let n=0
for(let step=0;step<=88*30;step++){
  const t=step/30,h=ferryAt(t)
  if(Math.abs(h.x)>54.9)continue
  boat.position.set(h.x,.035*Math.sin(t*2.71),h.z)
  boat.rotation.set(.023*Math.sin(t*1.79),0,.011*Math.sin(t*2))
  boat.scale.x=h.dir
  boat.updateMatrix()
  box.copy(bounds).applyMatrix4(boat.matrix)
  n++
  clear.pillars=Math.min(clear.pillars,box.min.z-(-38.9+3.799/2))
  if(Math.max(Math.abs(box.max.x),Math.abs(box.min.x))>41.25){
    clear.ceiling=Math.min(clear.ceiling,2.664-box.max.y)
    clear.backWall=Math.min(clear.backWall,box.min.z-(-35.5-1.395+.171/2))
    clear.frontWall=Math.min(clear.frontWall,(-35.5+1.51-.185/2)-box.max.z)
  }
  for(let i=-24;i<=24;i++){
    const x=i*3.55+Math.sin(i*1.59)*.91
    const center=(x+.186*t+82.48+174)%174-87
    const dock=smooth(34,41,Math.abs(center)),phase=Math.cos(i*2.6+.157)
    const f=Math.max(dock,1-smooth(6,23,Math.abs(h.x-center)))
    const z=-33.58+1.585*phase+f*Math.max(0,.122+.39*dock-1.585*phase)+.093*Math.cos(.81*t+3.7*x)
    if(center+.66>box.min.x&&center-.66<box.max.x)clear.floats=Math.min(clear.floats,z-.466-box.max.z)
    if(Math.abs(center)>40.69&&Math.abs(center)<55.6)clear.floatToPier=Math.min(clear.floatToPier,z-.466-(-35.5+1.51+.185/2))
  }
}
console.log(clear,n)
assert(Object.values(clear).every(x=>x>0))
await writeFile('survey/'+process.argv[2]+'/bounds.json',JSON.stringify({fps:30,seconds:88,active:n,clear,geometry:bounds},null,2),{flag:'wx'})
