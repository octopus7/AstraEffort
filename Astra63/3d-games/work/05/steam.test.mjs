import {strict as assert} from 'node:assert'
import * as T from 'three'
import {makeTrain} from './src/train.js'
import {exhaust} from './src/steam.js'
import {length} from './src/line.js'

const scene=new T.Scene(),train=makeTrain(),engine=train.cars[0]
scene.add(engine)
train.place(0,0)
const {cloud,step}=exhaust(scene,train)
const mist=cloud.geometry.attributes.mist,xyz=new T.Vector3(),tip=new T.Vector3()
let s=0,frames=0,worst=0
function run(seconds,speed,rate=1,blow=false){
  const dt=rate/60
  for(let k=0;k<Math.ceil(seconds/dt);k++){
    train.place(0,s+=speed*dt)
    step(dt,speed,s,blow)
    train.stack.getWorldPosition(tip)
    let gap=Infinity
    for(let i=0;i<78;i++){
      xyz.fromArray(cloud.instanceMatrix.array,i*16+12)
      gap=Math.min(gap,xyz.distanceTo(tip))
    }
    assert(gap<.26,'The stack has separated from the plume '+gap)
    worst=Math.max(worst,gap)
    frames++
  }
  assert(cloud.count<=mist.count)
  assert(cloud.instanceMatrix.array.every(Number.isFinite))
  assert(mist.array.every(Number.isFinite))
  assert(cloud.boundingSphere.radius>0&&cloud.boundingSphere.radius<65)
}
step(0,0,0,false)
assert.equal(cloud.count,78)
run(2.4,0)
assert.equal(cloud.count,78)
run(1,3)
assert.equal(cloud.count,78+32)
let left=0,right=0
for(let i=78;i<cloud.count;i++){
  xyz.fromArray(cloud.instanceMatrix.array,i*16+12)
  engine.worldToLocal(xyz)
  assert(xyz.y>0&&xyz.y<.67)
  if(xyz.z<0)left++
  else right++
}
assert.equal(left,16)
assert.equal(right,16)
run(.8,3,1,true)
assert.equal(cloud.count,138)
const before=cloud.instanceMatrix.array.slice(),frozen=mist.array.slice()
step(0,3,s,true)
assert.deepEqual(cloud.instanceMatrix.array,before)
assert.deepEqual(mist.array,frozen)
for(const rate of [1,4]){
  run(length/18.75,18.75,rate)
  assert.equal(cloud.count,78)
  run(.8,18.75,rate,true)
  assert.equal(cloud.count,106)
  run(1,0,rate)
  assert.equal(cloud.count,78)
}
console.log({frames,worst,atRest:78,left,right,peak:mist.count,rates:[1,4],paused:true})
