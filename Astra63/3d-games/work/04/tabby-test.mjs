import {Group,MeshBasicMaterial,Vector4} from 'three'
import {town} from './town.js'
import {walls,sounds} from './mesh.js'
import {tabby,path} from './tabby.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const mat=new MeshBasicMaterial(),scene=new Group()
town(scene,mat)
const nearby=walls.filter(([l,t,r,b])=>r>-3.5&&l<3.5&&b>-2&&t<14)
const root=new Group(),shade=new Vector4(),render=tabby(root,mat,shade)
const a={zones:sounds.map(()=>({})),ctx:{currentTime:0}}
const start=path(0),zone=a.zones.at(-1)
for(let i=0;i<360;i++){
  a.ctx.currentTime=i/60
  render(start.x+Math.sin(start.yaw),start.z+Math.cos(start.yaw),i/60,a)
}
const yielded=zone.walk===0
assert(yielded)
let gap=Infinity,minPaw=Infinity,maxPaw=-Infinity,maxStep=0
const contacts=Array(4).fill(0),lifts=contacts.slice()
const frames=7200,legs=root.children[0].children
for(let i=0;i<frames;i++){
  const t=6+i/60,px=shade.x,pz=shade.y
  a.ctx.currentTime=t
  render(-8,6,t,a)
  const x=shade.x,z=shade.y
  maxStep=Math.max(maxStep,Math.hypot(x-px,z-pz))
  for(const [l,f,r,b] of nearby){
    const d=Math.hypot(Math.max(l-x,0,x-r),Math.max(f-z,0,z-b))
    gap=Math.min(gap,d)
  }
  for(let j=0;j<4;j++){
    const h=legs[3+3*j].position.y-.035
    if(h<.00001)contacts[j]++
    if(h>.025)lifts[j]++
    minPaw=Math.min(h,minPaw);maxPaw=Math.max(h,maxPaw)
  }
}
const report={yielded,frames,seconds:120,travel:zone.walk,minimumCenterClearance:gap,maxStep,minPaw,maxPaw,contacts,lifts}
console.log(report)
assert(zone.walk>53&&gap>.5&&maxStep<.014)
assert(minPaw>=0&&maxPaw<.07&&lifts.every(n=>n>500)&&contacts.every(n=>n>2200))
await writeFile('tabby-013.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})

