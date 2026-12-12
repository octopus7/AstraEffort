import {strict as assert} from 'node:assert'
import * as T from 'three'
import {makeTrain} from './src/train.js'
import {zone,rollingStock} from './src/patina.js'
import {Freight} from './src/freight.js'

const train=makeTrain(),engine=train.cars[0],{express,fittings,whistle}=train
const {bell,lever,clapper}=fittings
assert(!express.visible)
assert.equal(express.parent,engine)
assert.equal(bell.parent,engine)
assert.equal(clapper.parent,bell)
assert.equal(lever.parent,engine)
assert(whistle.position.y>4.3)
assert.equal(express.material,rollingStock)
for(let i=0;i<8;i++){
  train.update(0,0,'grain',0,i,0)
  assert.equal(express.visible,Boolean(i&1))
  assert.equal(train.cars[4].visible,Boolean(i&2))
}
const f=new Freight();f.cash=320
assert(f.buy('express'))
assert.equal(f.topSpeed,18.75);assert.equal(f.cash,0)
const {position:p,surface:s}=express.geometry.attributes
let head=0,tank=0
for(let i=0;i<p.count;i++){
  assert.equal(s.getW(i),zone.PRESS)
  if(p.getZ(i)>1.11&&p.getY(i)>2.7)head++
  if(p.getZ(i)<-1.14&&p.getY(i)<2.5)tank++
}
assert(head>100&&tank>100)
const trucks=engine.children.filter(m=>m.position.y===.427)
assert.deepEqual(trucks.map(o=>o.position.x),[1.831,2.777])
assert.equal(trucks[0].geometry,trucks[1].geometry)
train.update(1,.427*Math.PI,'grain',8,1,0)
for(const wheel of trucks)assert(Math.abs(wheel.rotation.z+Math.PI)<1e-7)

const box=new T.Box3(),vec=new T.Vector3()
const poses=()=>[bell.rotation.z,clapper.rotation.z,lever.rotation.z]
const idle=()=>poses().every(angle=>angle===0)
assert(idle())
let gap=Infinity,peak=0,second=0,checks=0
for(const arrival of [false,true]){
  fittings.ring(arrival);fittings.blow()
  for(let i=1;i<=400;i++){
    fittings.step(.01)
    const [swing,strike,valve]=poses()
    if(i===8)assert(valve>.21)
    if(i===120)assert.equal(valve,0)
    if(arrival&&i<=23)assert.equal(swing,0)
    if(!arrival&&i===12)assert(swing>.43&&strike<-.15)
    if(arrival&&i>=86&&i<=106)second=Math.max(second,swing)
    peak=Math.max(peak,Math.abs(swing))
    const prior=poses()
    fittings.step(0);assert.deepEqual(poses(),prior)
    engine.updateMatrixWorld(true)
    box.setFromObject(bell,true)
    gap=Math.min(gap,box.min.y-(2.37+.792))
    assert(box.min.x>.32&&box.max.x<1.42)
    vec.set(0,-.25,0).applyMatrix4(clapper.matrixWorld)
    bell.worldToLocal(vec)
    assert(Math.abs(vec.x)+.052<.192)
    checks++
  }
  assert(idle())
}
assert(gap>.046&&peak>.41&&second>.42)
console.log({upgradeMasks:8,checks,peak,second,gap,head,tank})
