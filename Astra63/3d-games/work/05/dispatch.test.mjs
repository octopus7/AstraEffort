import {Freight} from './src/freight.js'
import assert from 'node:assert/strict'
let cases=0,quotes=0,plans=0
const resume=f=>{
  const g=new Freight()
  g.restore(JSON.parse(JSON.stringify(f)))
  assert.deepEqual(g,f)
  return g
}
for(let stop=0;stop<4;stop++)for(let upgrades=0;upgrades<8;upgrades++)for(const hops of [1,2])for(const plan of [0,1,2])for(const rate of [1,2,4]){
  let f=new Freight()
  f.stop=stop;f.upgrades=upgrades
  f.stock=[1.12,3.65,7.84,10.49]
  f.want=[5.65,1.29,9.57,4.67]
  f.extra=[1.32,7.38,8.49,3.33]
  assert(f.schedule(hops))
  for(const h of [1,2])assert.deepEqual(f.forecast(h,rate),f.offer(h,rate))
  const fare=f.fee,qty=f.units,buyer=f.buyer
  f.order();f.step(.4)
  const expected=[1,2].map(h=>f.forecast(h,rate))
  const visit=()=>{
    const before=JSON.stringify(f)
    assert(!f.schedule(3));assert(!f.schedule(0));assert(!f.schedule(-1))
    assert.equal(JSON.stringify(f),before)
    assert(f.schedule(2));assert(f.schedule(2))
    if(plan)assert(f.schedule(plan))
    assert.equal(f.plan,plan)
    f=resume(f)
    assert.equal(f.buyer,buyer);assert.equal(f.fee,fare);assert.equal(f.batch,qty)
    for(const h of [1,2]){assert.deepEqual(f.forecast(h,rate),expected[h-1]);quotes++}
    if(f.plan)assert(f.schedule(f.plan))
    assert.equal(f.plan,0);plans++
  }
  visit()
  f.step(1.2-f.elapsed);visit()
  f.order();f.step(f.duration*.63);visit()
  f.step(f.duration-f.elapsed);visit()
  f.order();f.step(.86);visit()
  if(plan)f.schedule(plan)
  f.step(1.2-f.elapsed)
  assert.equal(f.phase,'empty')
  assert.equal(f.stop,buyer);assert.equal(f.hops,plan||1);assert.equal(f.plan,0)
  assert.equal(f.amount,0);assert.equal(f.jobs,1);assert.equal(f.cash,240+fare)
  for(const h of [1,2])assert.deepEqual(f.offer(h,rate),expected[h-1])
  cases++
}
const legacy=new Freight()
delete legacy.plan;legacy.cash=600
const restored=new Freight()
restored.restore(legacy);assert.equal(restored.cash,600);assert.equal(restored.plan,0)
for(const plan of [-1,1,2,3,1.25,'1']){
  const fresh=new Freight()
  fresh.restore({...legacy,plan})
  assert.equal(fresh.cash,240)
}
console.log({cases,plans,quotes,legacy:true})
