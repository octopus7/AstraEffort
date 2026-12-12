import assert from 'node:assert/strict'
import * as T from 'three'
import {yards} from './src/yard.js'
import {lotTones} from './src/train.js'
import {Freight} from './src/freight.js'
import {at,depots} from './src/line.js'

const scene=new T.Scene()
const sites=depots.map(d=>{
  const group=new T.Group()
  group.position.set(d.x,-.431,d.z)
  group.rotation.y=d.yaw
  scene.add(group)
  return {group}
})
const update=yards(scene,sites)
const pools=scene.children.filter(mesh=>mesh.isInstancedMesh)
assert.equal(pools.length,4)
const matrix=new T.Matrix4(),temp=new T.Vector3(),inverse=new T.Matrix4()
const tone=new T.Color()
const roundtrip=source=>{
  const dest=new Freight()
  dest.restore(JSON.parse(JSON.stringify(source)))
  assert.deepEqual(dest,source)
  return dest
}
let cases=0,positions=0,smallestCos=1
for(let from=0;from<4;from++)for(let hops=1;hops<=2;hops++)for(let units=1;units<=12;units++){
  let f=new Freight()
  f.stop=from;f.upgrades=units>8?2:0;f.choose(hops)
  f.stock.fill(0);f.stock[from]=units
  f.want.fill(12);f.extra.fill(12)
  const to=f.buyer,earn=f.fee
  const inspect=(station,t,loading)=>{
    f.elapsed=t*1.2
    update(f)
    inverse.copy(sites[station].group.matrixWorld).invert()
    const pool=pools[from],base=Math.floor(f.stock[from])
    assert.equal(pool.count,units+base)
    for(let i=0;i<units;i++){
      const slot=i+(!loading&&from<to?base:0)
      pool.getMatrixAt(slot,matrix)
      pool.getColorAt(slot,tone)
      assert(tone.toArray().every((c,k)=>Math.abs(c-lotTones[i].toArray()[k])<1e-5))
      assert(pool.visible&&pool.boundingSphere.containsPoint(temp.copy(pool.geometry.boundingSphere.center).applyMatrix4(matrix)))
      if(t===(loading?1:0)){
        const car=at(depots[station].s-2.92-6.16*Math.floor(i/4)),offset=1.34*(i%4)-2.01
        assert(Math.abs(matrix.elements[12]-car.x-offset*car.dx)<.0001)
        assert(Math.abs(matrix.elements[14]-car.z-offset*car.dz)<.0001)
        assert(Math.abs(matrix.elements[13]-.045)<.0001)
      }
      matrix.premultiply(inverse)
      const cos=temp.set(1,0,0).transformDirection(matrix).x
      smallestCos=Math.min(smallestCos,cos)
      assert(cos>.997,'long swing')
      if(t===.5)assert(matrix.elements[13]>1.6,'cargo should clear wagon wall')
      if(t===(loading?0:1))assert(Math.abs(matrix.elements[14]-(loading?-5.07:-3.09))<.0001)
      positions++
    }
  }
  f.order()
  for(const t of [0,.25,.4,.5,.6,.75,1])inspect(from,t,true)
  f.step(0)
  assert.equal(f.phase,'ready')
  f.order();f.step(f.duration)
  assert.equal(f.phase,'arrived')
  f.order()
  for(const t of [0,.25,.4,.5,.6,.75,1])inspect(to,t,false)
  assert.equal(f.cash,240)
  assert.equal(f.received[to],0)
  f.step(0);f=roundtrip(f)
  assert.equal(f.received[to],units)
  assert.equal(f.sentBy[to],from)
  assert.equal(f.cash,240+earn)
  update(f)
  assert.equal(pools[from].count,Math.floor(f.stock[from])+units)
  f.step(16);update(f)
  assert.equal(f.received[to],0)
  assert.equal(pools[from].count,Math.floor(f.stock[from]))
  cases++
}
const older=new Freight()
older.cash=600;delete older.received;delete older.sentBy
const restored=new Freight()
restored.restore(older)
assert.equal(restored.cash,600)
assert.deepEqual(restored.received,[0,0,0,0])
console.log({cases,positions,maxYawDegrees:Math.acos(smallestCos)*180/Math.PI,legacy:true})
