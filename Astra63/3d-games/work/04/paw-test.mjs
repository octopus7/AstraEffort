import {Group,MeshBasicMaterial,Vector3,Vector4} from 'three'
import {tabby,path} from './tabby.js'
import {surfaceAt} from './street.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const from=path(0),root=new Group(),feet=Array.from({length:4},()=>new Vector3())
const paws=feet.map(()=>new Vector3(0,0,-1)),shade=new Vector4()
const animate=tabby(root,new MeshBasicMaterial(),shade,paws,feet)
const zone={},audio={ctx:{currentTime:0},zones:[zone]}
let t=0
const tick=(x,z,y,yaw,pitch)=>{t+=1/60;audio.ctx.currentTime=t;animate(x,z,t,audio,y,yaw,pitch)}
for(let n=0;n<240;n++)tick(from.x,from.z+1.68,.624,0,0)
assert(zone.calm===1&&zone.walk===0)
const before={...zone}
for(let n=0;n<87;n++)tick(from.x,from.z+1.68,.624,0,1.36)
assert(zone.calm===0&&zone.walk>.6)
const after={...zone}
const prints=[0,0,0,0],high=[0,0,0,0]
const last=paws.map(v=>v.z)
for(let i=0;i<7200;i++){
  tick(-8,6,1.61,0,0)
  for(let j=0;j<4;j++){
    const p=paws[j],foot=feet[j]
    high[j]=Math.max(high[j],foot.z)
    if(last[j]===p.z)continue
    assert.equal(surfaceAt(p.x,p.y),'puddle')
    assert.equal(foot.z,0)
    assert.equal(foot.x,p.x)
    assert.equal(foot.y,p.y)
    last[j]=p.z;prints[j]++
  }
}
assert(prints.every(n=>n>5)&&high.every(v=>v>.06&&v<.07))
const report={before,after,frames:7200,prints,high}
console.log(report)
await writeFile('survey/alley014/feet.json',JSON.stringify(report,null,2),{flag:'wx'})
