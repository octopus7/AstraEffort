import assert from 'node:assert/strict'
import {makeTrain} from './src/train.js'
import {zone,rollingStock} from './src/patina.js'
const train=makeTrain(),body=train.cars[0].children.find(m=>m.material===rollingStock)
const {position:p,surface}=body.geometry.attributes
const results=[]
for(const side of [-1,1]){
  const u=.37,v=Math.sqrt(1-u*u)
  let foot=0,buried=Infinity,oilEnd=0,shell=new Set(),screws=new Set(),pivot=new Set(),outlet=new Set(),clip=new Set()
  let minEnd=Infinity
  for(let i=0;i<p.count;i++){
    if(surface.getW(i)!==zone.CYLINDER||p.getZ(i)*side<=0)continue
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)*side,k=surface.getZ(i)
    const a=y-.965,b=z-.975,depth=a*u+b*v,r=Math.hypot(x-2.11,a*v-b*u)
    if(k===2&&Math.abs(Math.hypot(a,b)-.293)<1e-5)shell.add(Math.round(Math.atan2(a,b)*1000))
    if(k===1&&Math.abs(depth-.277)<1e-5&&Math.abs(r-.068)<1e-5){
      foot++;buried=Math.min(buried,.293-Math.hypot(a,b))
    }
    if(k===5&&Math.abs(Math.hypot(x-2.11,y-1.104,z-1.3)-.021)<1e-5){
      assert(r<.035&&depth>.327&&depth<.383)
      minEnd=Math.min(minEnd,.035-r)
      oilEnd++
    }
    for(const f of [1.935,2.098,2.262,2.425]){
      if(k===1&&Math.hypot(x-f,y-.916,z-1.287)<1e-5)screws.add(f)
    }
    for(const f of [1.927,2.431]){
      if(k===4&&Math.hypot(x-f-.04,y-.731,z-1.2725)<1e-5)pivot.add(f)
      if(k===5&&Math.hypot(x-f,y-.668,z-1.206)<1e-5)outlet.add(f)
      if(k===3&&Math.abs(Math.hypot(x-f,z-1.206)-.033)<1e-5&&Math.abs(y-.689)<.015)clip.add(f)
    }
  }
  assert.equal(foot,25)
  assert(buried>.007&&minEnd>.004)
  assert.equal(oilEnd,9)
  assert.equal(shell.size,52)
  assert.equal(screws.size,4)
  assert.equal(pivot.size,2);assert.equal(outlet.size,2);assert.equal(clip.size,2)
  results.push({side,foot,buried,oilEnd,minEnd,sectors:shell.size,screws:screws.size,linkPins:pivot.size,outlets:outlet.size,collars:clip.size})
}
console.log(results)
