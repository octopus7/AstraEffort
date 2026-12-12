import assert from 'node:assert/strict'
import * as T from 'three'
import {makeTrain,freightModel} from './src/train.js'
import {waterTower} from './src/water-tower.js'
import {seed} from './src/line.js'
import {zone,rollingStock,finishMap} from './src/patina.js'

const surfaceData=finishMap(),{width,height,data}=surfaceData.image
assert.equal(width,256);assert.equal(height,256);assert(surfaceData.generateMipmaps)
assert.deepEqual(data,finishMap().image.data)
const channels=Array.from({length:4},(_,c)=>{
  let u=0,v=0,sum=0
  for(let i=c;i<data.length;i+=4){
    u+=Math.abs(data[i]-data[(i+4)%data.length])
    v+=Math.abs(data[i]-data[(i+width*4)%data.length])
    sum+=data[i]
  }
  assert(sum/(width*height)>90&&sum/(width*height)<155)
  return +(u/v).toFixed(2)
})
assert(channels[1]>3&&channels[3]<.33)
const train=makeTrain(),regions=new Set(),materials=new Set(),sets=new Set()
train.update(0,0,'grain',12,7,1)
let count=0
for(const car of [...train.cars,train.gear.group])car.traverse(obj=>{
  if(obj.material!==rollingStock||sets.has(obj.geometry))return
  const {position,surface}=obj.geometry.attributes
  assert.equal(surface.itemSize,4)
  assert.equal(surface.count,position.count)
  for(let i=0;i<surface.count;i++){
    const rough=surface.getX(i),metal=surface.getY(i),kind=surface.getZ(i),part=surface.getW(i)
    assert(rough>.1&&rough<=1&&metal>=0&&metal<=1)
    if(kind===6)assert(part===zone.CABIN||part===zone.SERVICE)
    if(kind===7)assert.equal(part,zone.CABIN)
    if(kind===8)assert.equal(part,zone.LANTERN)
    materials.add(kind);regions.add(part)
  }
  const ids=obj.geometry.index.array
  for(let i=0;i<ids.length;i+=3){
    for(const j of [1,2]){
      assert.equal(surface.getZ(ids[i]),surface.getZ(ids[i+j]))
      assert.equal(surface.getW(ids[i]),surface.getW(ids[i+j]))
    }
  }
  count+=position.count;sets.add(obj.geometry)
})
assert.deepEqual(regions,new Set(Object.values(zone)))
assert.deepEqual(materials,new Set([0,1,2,3,4,5,6,7,8]))
for(const kind of ['coal','grain','mail','tools'])assert.notEqual(freightModel(kind).material,rollingStock)
waterTower(new T.Group(),0,0,seed(1)).traverse(m=>assert.notEqual(m.material,rollingStock))
console.log({zones:regions.size,materials:materials.size,stockShapes:sets.size,vertices:count,textureBytes:data.length,axisRatios:channels})
