import {strict as assert} from 'node:assert'
import {Freight} from './src/freight.js'
import {depots, length} from './src/line.js'
function advance(f,phase){
  for(let i=0;i<3000&&f.phase!==phase;i++)f.step(.05)
  assert.equal(f.phase,phase)
}
const first=new Freight()
assert.equal(first.choose(2),true)
assert.equal(first.units,7)
assert.equal(first.fee,245)
assert.equal(first.destination.name,'Blackridge')
const history=JSON.parse(JSON.stringify(first))
delete history.hops; delete history.extra
const legacy=new Freight()
legacy.restore({...history,stop:3,cash:632,jobs:3})
assert.equal(legacy.stop,3);assert.equal(legacy.cash,632);assert.equal(legacy.hops,1)
assert.equal(legacy.destination.name,'Sweetwater')
const original=new Freight()
original.order();advance(original,'ready');original.order();original.step(6)
const oldSave=JSON.parse(JSON.stringify(original))
delete oldSave.hops;delete oldSave.extra
legacy.restore(oldSave)
assert.equal(legacy.s,original.s)
assert.equal(legacy.phase,'rolling')
assert.equal(legacy.hops,1)
for(let i=0;i<4;i++)for(const hops of [1,2]) {
  const f=new Freight();f.stop=i
  const buyer=(i+hops)%4
  assert(f.choose(hops));assert.equal(f.destination,depots[buyer])
  const units=f.units,fee=f.fee
  const initial={...f,stock:f.stock.slice()}
  assert.equal(f.order(),'load');assert.equal(f.choose(3-hops),false)
  advance(f,'ready');assert.equal(f.amount,units)
  assert.equal(f.fee,fee);assert.equal(f.order(),'whistle')
  f.step(f.duration*.52);assert.equal(f.phase,'rolling')
  assert.equal(f.order(),undefined);assert.equal(f.stop,i)
  assert.equal(f.cash,initial.cash);assert.equal(f.amount,units)
  const save=JSON.stringify(f),continued=new Freight()
  continued.restore(JSON.parse(save))
  assert.equal(continued.hops,hops);assert.equal(continued.s,f.s)
  advance(continued,'arrived');assert.equal(continued.cash,initial.cash)
  assert(Math.abs(continued.miles-(depots[buyer].s-depots[i].s+length)%length)<1e-6)
  const demand=hops===1?continued.want:continued.extra
  const pending=demand[buyer]
  continued.order();advance(continued,'empty')
  assert(demand[buyer]<=pending+.17-units)
  assert.equal(continued.cash,initial.cash+fee);assert.equal(continued.jobs,1)
  assert.equal(continued.stop,buyer);assert.equal(continued.hops,1)
}
console.log('Passed 8 local/long-haul journeys, demand, route lock, wraparound, settlement and legacy saves.')
