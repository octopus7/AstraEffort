import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {trailStart,charge,drift,aim,springOff,crossingView} from './src/turtles.js'
import {newRun} from './src/game.js'
const s=newRun()
let types={},first=[],count=0
const ratios=[.46,.57,.93,1.01,1.14,1.21,1.27,1.33,1.78,2.17]
// Project the face centers in the actual camera. Find their mesh transforms
// using the traveler's skin and the hatchling's snout as local landmarks.
for(let j=0;j<8;j++)for(const aspect of ratios)for(let n=0;n<4;n++)for(const step of [0,1,2,3]){
  const r=trailStart(n,21.48+j*11.1+step*.7+n)
  charge(r,1)
  if(step===1||step===2){while(!aim(r).good)drift(r,.025);if(step===2)drift(r,.35)}
  else drift(r,step===0?.1:1.53)
  springOff(r,1)
  for(let j=0;j<82;j++){
    const actor=[],pebble=[]
    let now
    const m={frame(x,y,z,yaw,k){now={x,y,z,yaw,k}},box(x,y,z,w,h,d,color){
      if(color===0xffbb79)actor.push(now)
      if(color===0x81f5bc&&now.k<.6)pebble.push(now)
    }}
    const c=crossingView(m,s,r,aspect)
    assert.equal(actor.length,1);assert.equal(pebble.length,1)
    const a=actor[0],b=pebble[0]
    const face=c.project(a.x,a.y+1.35,a.z)
    const kid=c.project(b.x-Math.sin(b.yaw)*1.69*b.k,b.y-.68*b.k,b.z+Math.cos(b.yaw)*1.69*b.k)
    for(const [name,p] of [['hero',face],['turtle',kid]]){
      if(p.x<.066||p.x>.934||p.y<.077||p.y>.89||p.x<.27&&p.y<.18||p.x>.83&&p.y<.143){
        const key=name+' '+aspect;types[key]=(types[key]||0)+1
        if(first.length<5)first.push([aspect,n,step,j,name,+p.x.toFixed(3),+p.y.toFixed(3)])
      }
    }
    count++
    drift(r,.03)
  }
}
console.log(count,types,first)
assert.equal(count,104960)
assert.deepEqual(types,{})
writeFileSync('.cache/evidence/turtle-framing.json',JSON.stringify({verified:new Date().toISOString(),ratios,phases:8,shells:4,charges:4,samples:82,count,errors:first},null,2)+'\n')
