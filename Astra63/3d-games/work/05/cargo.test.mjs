import {strict as assert} from 'node:assert'
import * as T from 'three'
import {makeTrain,freightModel,lotTones} from './src/train.js'
import {cargoFinish,goodsFinish} from './src/patina.js'

const train=makeTrain(),pose=new T.Matrix4(),hue=new T.Color()
let cases=0,parcels=0,groups=0
for(const [type,area] of Object.entries(goodsFinish)){
  const source=freightModel(type)
  assert.equal(source.material,cargoFinish)
  const g=source.geometry,{surface}=g.attributes,classes=new Set()
  g.computeBoundingBox()
  const {min,max}=g.boundingBox
  assert(min.x>-.67&&max.x<.67&&min.z>-.961&&max.z<.961,type)
  assert(Math.abs(min.y-1.23)<1e-5&&max.y<3.02)
  for(let i=0;i<surface.count;i++){
    assert.equal(surface.getW(i),area)
    classes.add(surface.getZ(i))
  }
  if(type==='grain'||type==='coal')assert.deepEqual([...classes],[0])
  else assert.deepEqual(classes,new Set(type==='mail'?[0,1,2,3,5]:[0,1,3,4]))
  console.log(type,{width:max.x-min.x,depth:max.z-min.z,top:max.y,triangles:g.index.count/3})
  for(const upgrades of [0,7])for(let n=0;n<=(upgrades?12:8);n++){
    train.update(0,0,type,n,upgrades,1)
    let total=0
    for(let i=0;i<3;i++){
      const car=train.cars[2+i],count=T.MathUtils.clamp(n-i*4,0,4)
      const batches=car.children.filter(c=>c.material===cargoFinish&&c.visible)
      assert.equal(batches.length,count?1:0)
      if(!count)continue
      const [mesh]=batches
      assert.equal(mesh.geometry,g);assert(mesh.isInstancedMesh&&car.visible)
      assert.equal(mesh.count,count);groups++
      for(let j=0;j<count;j++){
        mesh.getMatrixAt(j,pose)
        assert(Math.abs(pose.elements[12]-(1.34*j-2.01))<1e-5)
        mesh.getColorAt(j,hue)
        assert(hue.toArray().every((c,k)=>Math.abs(c-lotTones[i*4+j].toArray()[k])<1e-5))
        assert(mesh.boundingSphere.containsPoint(g.boundingSphere.center.clone().applyMatrix4(pose)))
        total++
      }
    }
    assert.equal(total,n);parcels+=total;cases++
  }
}
train.update(0,0,null,0,7,1)
assert(train.cars.every(car=>!car.children.some(c=>c.material===cargoFinish&&c.visible)))
console.log({cases,parcels,groups})
