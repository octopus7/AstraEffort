import assert from 'node:assert/strict'
import * as T from 'three'
import {makeTrain} from './src/train.js'
import {crewLight,rollingStock,zone} from './src/patina.js'
import {number} from './src/numeral.js'

const train=makeTrain(),engine=train.cars[0],windows=engine.getObjectByName('Cab windows')
engine.updateMatrixWorld(true)
const body=engine.children.find(m=>m.material===rollingStock)
assert(windows.material.transparent&&!windows.material.depthWrite&&!windows.castShadow)
assert.equal(windows.material.uniforms.lit,crewLight)
assert.equal(windows.material.side,T.FrontSide)
assert.equal(windows.geometry.index.count,60)
const ray=(a,d)=>new T.Raycaster(new T.Vector3(...a),new T.Vector3(...d)).intersectObjects([body,windows],false)
const region=hit=>hit.object.geometry.attributes.surface.getW(hit.face.a)
let gauges=0,panes=0
for(const s of [-1,1]){
  const side=(x,y)=>ray([x,y,s*2],[0,0,-s])
  for(const [x,y] of [[-3.249,2.93],[-2.594,3.377],[-1.939,3.05]]){
    const hits=side(x,y)
    assert.equal(hits[0].object,windows)
    assert.equal(hits.filter(h=>h.object===windows).length,1)
    panes++
  }
  for(const [x,z,dir] of [[-4,.79,1],[-1,.84,-1]]){
    assert.equal(ray([x,3.021,z*s],[dir,0,0])[0].object,windows)
    panes++
  }
  const open=side(-2.564,2.914)[0]
  assert.equal(open.object,body)
  assert.equal(region(open),zone.CONTROLS)
  assert(Math.abs(open.point.z)<.84)
  // The face of the gauge is seen from behind the middle post at an oblique angle.
  const hit=ray([-2.846,3.034,2*s],[.618,0,-1.36*s])[0]
  assert.equal(region(hit),zone.CONTROLS)
  assert(Math.abs(hit.point.z)<.66)
  gauges++
  const digit=side(-2.594,2.369)[0]
  assert.equal(region(digit),zone.CAB)
  assert(Math.abs(digit.point.z)>1.132)
  assert.equal(body.geometry.attributes.surface.getZ(digit.face.a),3)
}
const nose=ray([4,2.37+.118,0],[-1,0,0])[0]
assert.equal(region(nose),zone.FRONT)
assert(nose.point.x>3.05)
const p=number.attributes.position,index=number.index.array,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
let fronts=0
for(let j=0;j<index.length;j+=3){
  a.fromBufferAttribute(p,index[j]);b.fromBufferAttribute(p,index[j+1]);c.fromBufferAttribute(p,index[j+2])
  const min=Math.min(a.z,b.z,c.z),normal=b.sub(a).cross(c.sub(a))
  assert(normal.lengthSq()>1e-18)
  if(min>0){assert(normal.z>0);fronts++}
}
console.log({panes,gauges,numberTriangles:index.length/3,fronts})
