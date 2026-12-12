import {strict as assert} from 'node:assert'
import {Freight} from './src/freight.js'
import {length} from './src/line.js'
import {makeTrain} from './src/train.js'
let n=0
for(const hour of [5.99,6,12,18.99,19,22,23.99,0])for(const upgrades of [0,7])for(const cash of [2500,5000])for(const hops of [1,2])for(let mask=0;mask<1<<hops;mask++){
  let f=new Freight()
  Object.assign(f,{jobs:32,cash,upgrades,hops,stop:n%4,miles:(hour+14)*length/9.6})
  const eligible=cash>=5000&&(hour>=19||hour<6)
  assert.equal(f.moonlight,eligible)
  f.order();f.step(1.3);f.order()
  for(let i=0;i<hops;i++){
    const {start,end}=f.zone(i)
    f.step((start+end)/2/f.topSpeed+1.55-f.elapsed)
    if(mask&(1<<i))assert(f.soundWhistle())
    const restored=new Freight()
    restored.restore(JSON.parse(JSON.stringify(f)))
    assert.equal(restored.moonlight,eligible,JSON.stringify({hour,stop:f.stop,when:(10+9.6*(restored.miles-restored.fraction*restored.leg)/length)%24,upgrades,cash,hops,mask}));assert.equal(restored.signals,f.signals)
    f=restored
  }
  f.step(70);assert.equal(f.phase,'arrived')
  f.order();f.step(.6);assert.equal(f.caboose,0)
  const saved=new Freight()
  saved.restore(JSON.parse(JSON.stringify(f)))
  const event=saved.step(.7)
  assert.equal(event.award,eligible&&hops===2&&mask===3)
  assert.equal(saved.caboose,Number(event.award))
  assert.equal(saved.cash,cash+event.income)
  const after=new Freight()
  after.restore(JSON.parse(JSON.stringify(saved)))
  assert.equal(after.caboose,saved.caboose)
  if(event.award)assert.equal(after.moonlight,false)
  n++
}
const train=makeTrain()
for(const upgrades of [0,2]){
  train.update(0,0,null,0,upgrades,0);assert(!train.cars[5].visible)
  train.update(0,0,'grain',8,upgrades,1);assert(train.cars[5].visible)
  assert.equal(train.cars[4].visible,!!upgrades)
}
console.log('Passed '+n+' time, stars, route, signal and save combinations plus both caboose train lengths.')
