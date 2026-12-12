import assert from 'node:assert/strict'
import * as T from 'three'
import {shadowRefresh} from './src/scene.js'
import {makeTrain} from './src/train.js'
import {Freight} from './src/freight.js'
import {yards} from './src/yard.js'
import {depots} from './src/line.js'

const sun=new T.DirectionalLight(),freight=new Freight(),train=makeTrain()
sun.shadow.camera.left=-43
sun.shadow.camera.right=43
sun.shadow.mapSize.set(2048,2048)
const scene=new T.Scene()
const sites=depots.map(d=>{
  const group=new T.Group()
  group.position.set(d.x,-.431,d.z)
  group.rotation.y=d.yaw
  scene.add(group)
  return {group,fan:new T.Object3D()}
})
const update=yards(scene,sites),camera=new T.PerspectiveCamera()
const world={camera,sun,freight,train,coupling:0,sites,yardChanged:false}
const texel=86/2048,blade=sites[0].fan.rotation
let worst=0
const cases=[]
for(const fps of [24,30,60,90,120,144])for(const rate of [0,1,2,4]){
  const dirty=shadowRefresh()
  let old=0,redraws=0
  for(let i=0;i<fps*4;i++){
    blade.z=.54*i*rate/fps
    if(dirty(world,false)){redraws++;old=blade.z}
    const drift=Math.abs(old-blade.z)*3.07/texel
    worst=Math.max(drift,worst)
    assert(drift<2)
  }
  if(!rate)assert.equal(redraws,1)
  if(rate===4&&fps<=60)assert.equal(redraws,4*fps)
  if(rate===1&&fps===60)assert.equal(redraws,60)
  cases.push([fps,rate,redraws])
}

const dirty=shadowRefresh()
assert(dirty(world))
assert(!dirty(world))
function verify(change){
  change()
  assert(dirty(world))
  assert(!dirty(world))
}
verify(()=>camera.position.z+=.01)
verify(()=>sun.position.x+=.01)
verify(()=>world.coupling=.21)
verify(()=>freight.upgrades=2)
verify(()=>freight.upgrades=0)
assert(dirty(world,train.wheelDetail(20)))
assert(!dirty(world,train.wheelDetail(27)))
assert(dirty(world,train.wheelDetail(33)))
world.yardChanged=update(freight)
assert(dirty(world))
world.yardChanged=update(freight)
assert(!dirty(world))
freight.stock[1]++
world.yardChanged=update(freight)
assert(world.yardChanged&&dirty(world))
world.yardChanged=update(freight)
assert(!dirty(world))
train.fittings.ring(true)
let bell=0
for(let i=0;i<180;i++){
  const previous=train.fittings.bell.rotation.z
  train.fittings.step(1/60)
  const moved=previous!==train.fittings.bell.rotation.z
  assert.equal(dirty(world),moved)
  if(moved)bell++
}
assert(bell>140)
const transitions={}
for(const phase of ['loading','rolling','unloading']){
  freight.order()
  transitions[phase]=0
  while(freight.phase===phase){
    freight.step(1/60)
    world.yardChanged=update(freight)
    if(phase!=='rolling')assert(world.yardChanged)
    assert(dirty(world),phase)
    transitions[phase]++
  }
  assert(transitions[phase]>50)
}
assert.equal(freight.cash,352)
console.log({settings:cases.length,at60:cases.filter(c=>c[0]===60),worstDriftTexels:worst,bell,transitions})
