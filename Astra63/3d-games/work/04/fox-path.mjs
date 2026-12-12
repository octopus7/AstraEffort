// A deterministic route stress test, separate from the real browser walks.
import {crossing} from './crossing.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const result={runs:0,frames:0,minDistance:100,minZ:100,maxZ:-100,maxX:0,peak:0,jumps:0}
function run(name,path,seconds,fps=60){
  const f=crossing(),dt=1/fps
  let last
  for(let frame=0;frame<=seconds*fps;frame++){
    const [x,z]=path(frame*dt)
    const p=f(frame?dt:0,x,z)
    result.minDistance=Math.min(result.minDistance,Math.hypot(p.x-x,p.z-z))
    result.minZ=Math.min(result.minZ,p.z)
    result.maxZ=Math.max(result.maxZ,p.z)
    result.maxX=Math.max(result.maxX,Math.abs(p.x))
    if(last){
      const speed=fps*Math.hypot(p.x-last.x,p.z-last.z)
      if(speed>5)result.jumps++
      if(speed>result.peak){
        result.peak=speed
        result.peakCase={name,frame,fps,x,z,from:[last.x,last.z],to:[p.x,p.z]}
      }
    }
    last=p
    result.frames++
  }
  if(seconds>100&&last.d<92)result.stuck={name,d:last.d,x:last.x,z:last.z}
  result.runs++
}
for(let i=0;i<60;i++){
  run('idle'+i,t=>[[22.82,-23.47,-4.39][i%3],-6+i/15],112)
}
for(const fps of [30,60])for(let i=0;i<160;i++){
  run('north'+i,t=>[0,Math.max(-27,16.07-2.02*(t+i/30))],18,fps)
  run('south'+i,t=>[0,Math.min(15,-23.07+2.02*(t+i/30))],18,fps)
  run('west'+i,t=>[18-2.02*Math.min(19,Math.max(0,t-i%3-1)),-6+(i%60)/15],34,fps)
  run('east'+i,t=>[-20+2.02*Math.min(19,Math.max(0,t-i%3-1)),-6+(i%60)/15],34,fps)
}
console.log(result)
assert(result.minDistance>1.08999&&!result.stuck&&!result.jumps&&result.maxX<=24.93&&result.minZ>=-5.291&&result.maxZ<=-2.709)
if(process.argv[2])writeFileSync('survey/'+process.argv[2]+'/path.json',JSON.stringify(result,null,2),{flag:'wx'})
