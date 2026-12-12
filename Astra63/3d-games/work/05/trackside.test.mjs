import {strict as assert} from 'node:assert'
import * as T from 'three'
import {makeTrain} from './src/train.js'
import {at,length} from './src/line.js'
import {zone} from './src/patina.js'
import {sightline,zoomLimit} from './src/trackside.js'

const scene=new T.Scene(),renderer={},lamp=new T.Sprite(),tower=new T.Group()
const prop=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial())
tower.userData.keepWhole=true
scene.add(lamp,tower,prop)
const update=sightline(scene,renderer)
assert(renderer.localClippingEnabled&&prop.material.clipIntersection)
const [plane,deck]=prop.material.clippingPlanes
const clipped=v=>plane.distanceToPoint(v)<0&&deck.distanceToPoint(v)<0
const v=new T.Vector3()
let views=0
for(let i=0;i<512;i++){
  const p=at(i*length/512)
  for(const sign of [-1,1]){
    const point=(side,h)=>v.set(p.x-side*p.dz,h,p.z+side*p.dx)
    const eye={dist:15.01,yaw:p.yaw+(sign===1?.149:Math.PI-.149),tilt:.163}
    tower.position.copy(point(sign*5.41,5))
    lamp.position.copy(point(sign*3.17,4.65))
    update(eye,p,true)
    assert(!lamp.visible&&!tower.visible)
    assert(clipped(point(sign*4.85,6.55)))
    assert(clipped(point(sign*10.26,5)))
    assert(!clipped(point(-sign*3.17,4.65)))
    assert(!clipped(point(sign*1.5,3.1)))
    assert(!clipped(point(sign*4.85,.471)))
    update(eye,p,false)
    assert(!clipped(point(sign*4.85,6.55)))
    assert(tower.visible&&lamp.visible)
    update({...eye,dist:47},p,true)
    assert(!clipped(point(sign*12.86,5)))
    views++
  }
}
assert.equal(zoomLimit(16/9,true),10.65)
assert.equal(zoomLimit(390/844,true),13.65)
assert.equal(zoomLimit(16/9,false),15)

const train=makeTrain(),engine=train.cars[0]
const crossheads=engine.children.filter(x=>Math.abs(x.position.z)===1.042)
assert.equal(crossheads.length,2)
let rear=Infinity,front=-Infinity,gland=Infinity
for(const obj of engine.children){
  if(!obj.geometry)continue
  const {position:p,surface:s}=obj.geometry.attributes
  if(!s||s.itemSize!==4)continue
  for(let i=0;i<p.count;i++){
    if(s.getW(i)!==zone.CYLINDER)continue
    const d=Math.hypot(p.getY(i)-.965,Math.abs(p.getZ(i))-.975)
    if(Math.abs(d-.293)<1e-5){
      rear=Math.min(rear,p.getX(i));front=Math.max(front,p.getX(i))
    }
    if(Math.abs(d-.067)<1e-5)gland=Math.min(gland,p.getX(i))
  }
}
assert(Math.abs(rear-1.754)<1e-5&&Math.abs(front-2.606)<1e-5&&Math.abs(gland-1.653)<1e-5)
let clearance=Infinity,inside=Infinity,checks=0
for(const obj of crossheads){
  const {position:p}=obj.geometry.attributes
  let shoe=-Infinity,tip=-Infinity
  for(let i=0;i<p.count;i++){
    if(p.getX(i)<.4)shoe=Math.max(shoe,p.getX(i))
    tip=Math.max(tip,p.getX(i))
  }
  for(let i=0;i<1440;i++){
    train.update(0,i/1440*2*Math.PI*.756,'grain',12,7,1)
    assert.equal(obj.position.y,.965)
    clearance=Math.min(clearance,gland-obj.position.x-shoe)
    inside=Math.min(inside,obj.position.x+tip-rear,front-obj.position.x-tip)
    checks++
  }
}
assert(clearance>.034&&inside>.039)
console.log({views,checks,clearance,inside})
