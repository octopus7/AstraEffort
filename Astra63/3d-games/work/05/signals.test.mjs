import {strict as assert} from 'node:assert'
import {Freight,whistlePay} from './src/freight.js'

let cases=0
for(let stop=0;stop<4;stop++)for(const hops of [1,2])for(const upgrades of [0,7])for(let mask=0;mask<(1<<hops);mask++){
  let f=new Freight()
  Object.assign(f,{stop,hops,upgrades})
  const base=f.fee,cash=f.cash
  assert.equal(f.soundWhistle(),false)
  f.order();f.step(1.2);f.order()
  for(let i=0;i<hops;i++){
    const {start,end}=f.zone(i)
    const before=start/f.topSpeed+1.55-.01
    f.step(before-f.elapsed)
    assert.equal(f.soundWhistle(),false)
    f.step(.02)
    assert(f.signal.open);assert.equal(f.signal.bit,1<<i)
    if(mask&(1<<i)){
      assert(f.soundWhistle())
      const restored=new Freight()
      restored.restore(JSON.parse(JSON.stringify(f)))
      assert.equal(restored.signals,f.signals)
      f=restored
      assert.equal(f.soundWhistle(),false)
    }
    f.step(end/f.topSpeed+1.55+.01-f.elapsed)
    assert.equal(f.soundWhistle(),false)
    assert.equal(f.cash,cash)
  }
  f.step(f.duration)
  assert.equal(f.phase,'arrived')
  const expected=base+((mask&1)+(mask>>1))*whistlePay
  assert.equal(f.fee,expected);assert.equal(f.cash,cash)
  f.order();f.step(.5)
  const restored=new Freight()
  restored.restore(JSON.parse(JSON.stringify(f)))
  assert.equal(restored.cash,cash)
  assert.equal(restored.step(.71).income,expected)
  restored.step(2)
  assert.equal(restored.cash,cash+expected)
  assert.equal(restored.jobs,1);assert.equal(restored.signals,0)
  cases++
}
const legacy=new Freight()
legacy.cash=502
const old=JSON.parse(JSON.stringify(legacy))
delete old.signals
const loaded=new Freight()
loaded.restore(old);assert.equal(loaded.cash,502);assert.equal(loaded.signals,0)
for(const signals of [1,2,-1,1.5,10]){
  const f=new Freight()
  f.restore({...old,signals})
  assert.equal(f.cash,240)
}
console.log('Passed '+cases+' combinations of route, upgrades and whistle choices, old saves, invalid flags and settlement after reload.')
