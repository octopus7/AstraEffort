import assert from 'node:assert/strict'
import * as T from 'three'
import {length,at} from './src/line.js'
import {makeTrain} from './src/train.js'
const train=makeTrain(),offsets=[0,2.39,-2.92,-9.08,-15.24,-21.4]
const samples=2048,metrics={samples,axles:0,maxAngle:0,maxSlide:0,lockedError:0,steeredError:0}
const frame=new T.Matrix4(),axle=new T.Matrix4(),v=new T.Vector3()
const parts=train.cars.slice(1).map(c=>c.children.filter(child=>child.isInstancedMesh))
const version=()=>parts.flat().map(m=>m.instanceMatrix.version)
assert.equal(new Set(parts.flat().map(m=>m.geometry)).size,2)
for(let i=0;i<samples;i++){
  const s=length*i/samples
  for(let j=1;j<=5;j++)train.place(j,s+offsets[j])
  train.update(2,s,'coal',12,7,1)
  for(let j=1;j<=5;j++){
    const car=train.cars[j],base=j===1?1.124:1.934
    const [bogies,wheels]=parts[j-1]
    assert.equal(bogies.count,2);assert.equal(wheels.count,4)
    const origin=at(s+offsets[j])
    assert.equal(car.position.x,origin.x);assert.equal(car.position.z,origin.z)
    assert.equal(car.rotation.y,origin.yaw)
    car.updateMatrix()
    for(let k=0;k<2;k++){
      bogies.getMatrixAt(k,frame)
      metrics.maxAngle=Math.max(metrics.maxAngle,Math.abs(T.MathUtils.radToDeg(Math.atan2(frame.elements[8],frame.elements[0]))))
      metrics.maxSlide=Math.max(metrics.maxSlide,Math.abs(frame.elements[14]))
      for(let m=0;m<2;m++){
        const local=(2*k-1)*base+(2*m-1)*.456
        const p=at(s+offsets[j]+local)
        const error=()=>Math.hypot(v.x-p.x,v.z-p.z)
        v.set(local,.427,0).applyMatrix4(car.matrix)
        metrics.lockedError=Math.max(metrics.lockedError,error())
        wheels.getMatrixAt(k*2+m,axle)
        assert(Math.abs(axle.determinant()-1)<1e-5)
        assert(Math.abs(frame.elements[8]-axle.elements[8])<1e-5)
        v.setFromMatrixPosition(axle).applyMatrix4(car.matrix)
        assert(Math.abs(v.y-.472)<1e-6)
        metrics.steeredError=Math.max(metrics.steeredError,error())
        metrics.axles++
      }
    }
  }
}
console.log(metrics)
assert(metrics.maxAngle>2&&metrics.maxSlide<.18)
assert(metrics.steeredError<.001&&metrics.steeredError<.02*metrics.lockedError)
const held=version(),s=length*(samples-1)/samples
for(let j=1;j<=5;j++)train.place(j,s+offsets[j])
train.update(10,s,'coal',12,7,1)
assert.deepEqual(version(),held)
