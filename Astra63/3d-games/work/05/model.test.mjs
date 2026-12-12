import {makeTrain} from './src/train.js'
import {strict as assert} from 'node:assert'
const train=makeTrain(),engine=train.cars[0],seen=new Set()
let vertices=0,triangles=0,min=1,max=1
for(const product of ['grain','mail','coal','tools']){
  train.update(1,12,product,12,7,1)
  for(const car of [...train.cars,train.gear.group])car.traverse(obj=>{
    const g=obj.geometry
    if(!g||seen.has(g))return
    seen.add(g)
    const {position,normal,surface}=g.attributes
    assert.equal(position.count,normal.count)
    assert.equal(position.count,surface.count)
    assert.equal(g.index.count%3,0)
    for(const a of [position,normal,surface])assert(a.array.every(Number.isFinite))
    for(const i of g.index.array)assert(i<position.count)
    for(let i=0;i<normal.count;i++){
      const len=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))
      min=Math.min(min,len);max=Math.max(max,len)
      assert(Math.abs(len-1)<.0001)
    }
    vertices+=position.count;triangles+=g.index.count/3
  })
}
const drivers=engine.children.filter(x=>x.position.y===.756)
assert.equal(drivers.length,3)
assert.equal(new Set(drivers.map(m=>m.geometry)).size,1)
const rods=engine.children.filter(m=>Math.abs(m.position.z)===1.004)
assert.equal(rods.length,2)
for(let i=0;i<360;i++){
  const mileage=i/360*2*Math.PI*.756
  train.update(2,mileage,'tools',12,7,1)
  for(const arm of rods){
    const s=Math.sign(arm.position.z),a=drivers[1].rotation.z+s*Math.PI/4
    const pinX=drivers[1].position.x+Math.cos(a)*.348,pinY=.756+Math.sin(a)*.348
    const shoe=engine.children.find(mesh=>mesh.position.z===s*1.042)
    assert(Math.abs(pinX-arm.position.x)<.00001&&Math.abs(pinY-arm.position.y)<.00001)
    assert(Math.abs(shoe.position.x-pinX-2.068*Math.cos(arm.rotation.z))<.00001)
    assert(Math.abs(shoe.position.y-pinY-2.068*Math.sin(arm.rotation.z))<.00001)
  }
}
console.log({geometries:seen.size,vertices,triangles,min,max,connections:720})
