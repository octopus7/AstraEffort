import {strict as assert} from 'node:assert'
import {Freight} from './src/freight.js'
import {makeTrain} from './src/train.js'
import {cargoFinish} from './src/patina.js'
const old=new Freight()
const legacy={...old,cash:808,jobs:4}
delete legacy.upgrades
const f=new Freight()
assert.equal(f.buy('wagon'),false)
f.restore(legacy)
assert.equal(f.value,808);assert.equal(f.stars,0)
const local=f.duration
assert.equal(f.buy('express'),true)
assert(f.duration<local)
assert.equal(f.buy('express'),false);assert.equal(f.cash,488)
assert.equal(f.buy('wagon'),true)
assert.equal(f.capacity,12);assert.equal(f.cash,68);assert.equal(f.value,808)
assert.equal(f.buy('unknown'),false)
f.step(70)
assert.equal(f.offer(1).units,12);assert.equal(f.offer(1).fee,168)
assert.equal(f.offer(1).seconds,Math.ceil(f.duration))
f.order();f.step(2)
assert.equal(f.amount,12)
assert.equal(f.buy('supply'),false)
f.order();f.step(5)
const distance=f.s
const copy=new Freight();copy.restore(JSON.parse(JSON.stringify(f)))
assert.equal(copy.s,distance);assert.equal(copy.capacity,12)
copy.step(50);assert.equal(copy.phase,'arrived');copy.order()
const result=copy.step(2)
assert.equal(copy.cash,236);assert.equal(copy.value,976);assert.equal(result.star,false)
copy.step(70);copy.order();copy.step(2);copy.order();copy.step(80);copy.order()
assert.equal(copy.step(2).star,true);assert.equal(copy.stars,1)
const supply=new Freight();supply.cash=1100
assert.equal(supply.buy('supply'),true);assert.equal(supply.stars,1)
supply.stock.fill(0);supply.want.fill(0);supply.extra.fill(0)
supply.step(10)
assert(Math.abs(supply.stock[0]-16/9.2)<.001)
assert(Math.abs(supply.want[2]-16/8.86)<.001)
assert(Math.abs(supply.extra[2]-16/18.8)<.001)
assert.equal(supply.buy('supply'),false)
const t=makeTrain()
const aboard=car=>car.children.filter(m=>m.visible&&m.material===cargoFinish).reduce((sum,m)=>sum+m.count,0)
t.update(0,0,null,0,0)
assert.equal(t.cars[4].visible,false)
for(const cargo of ['grain','coal','mail','tools']) {
  t.update(0,5,cargo,12,7)
  assert.equal(t.cars[4].visible,true)
  assert.deepEqual(t.cars.slice(2,5).map(aboard),[4,4,4])
  t.update(0,8,cargo,8,7)
  assert.deepEqual(t.cars.slice(2,5).map(aboard),[4,4,0])
}
console.log('Passed purchasing, speed, value, capacity, 12-unit save, ranks, production boost and third-wagon visibility.')
