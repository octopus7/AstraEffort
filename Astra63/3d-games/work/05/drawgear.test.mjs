import assert from 'node:assert/strict'
import * as T from 'three'
import {engineOffset,length,at,point} from './src/line.js'
import {makeTrain} from './src/train.js'

const train=makeTrain(),{joints,bar,hose,tail,update}=train.gear
const offsets=[engineOffset,2.39,-2.92,-9.08,-15.24,-21.4]
const half=[3.62,2.095,2.905,2.905,2.905,2.905],rings=20,sides=10
const pose=new T.Matrix4(),v=new T.Vector3(),q=new T.Vector3(),c=new T.Vector3()
const metrics={samples:4096,pins:0,ports:0,maxYaw:0,transverse:0,pinError:0,portError:0,roundError:0,railGap:10,wheelGap:10}
const p=hose.geometry.attributes.position
const error=(v,r,y)=>Math.hypot(v.x-r.x,v.z-r.z,v.y-.045-y)
for(let n=0;n<metrics.samples;n++){
  const s=length*n/metrics.samples
  const cars=offsets.map((offset,i)=>train.place(i,s+offset))
  train.update(0,s,'tools',12,7,1)
  assert.equal(joints.count,4);assert(!tail.visible)
  assert.equal(hose.geometry.drawRange.count,6*rings*sides*6)
  for(let k=0;k<5;k++){
    if(k===0)pose.copy(bar.matrix)
    else joints.getMatrixAt(k-1,pose)
    const l=cars[k],r=cars[k+1]
    const da=l.yaw-r.yaw
    metrics.maxYaw=Math.max(metrics.maxYaw,T.MathUtils.radToDeg(Math.abs(Math.atan2(Math.sin(da),Math.cos(da)))))
    const x=point(l,-half[k],0),z=point(r,half[k+1],0),a=Math.atan2(l.dz+r.dz,l.dx+r.dx)
    metrics.transverse=Math.max(metrics.transverse,Math.abs((x.z-z.z)*Math.cos(a)-(x.x-z.x)*Math.sin(a)))
    for(const d of [-1,1]){
      const i=d===1?k:k+1,A=point(cars[i],-d*(half[i]-.174),0)
      v.set(.5*d,.807,0).applyMatrix4(pose)
      metrics.pinError=Math.max(metrics.pinError,error(v,A,.807));metrics.pins++
    }
  }
  // Compare to port positions from the track frame, independently of the gear solver.
  const rearDrive=point(cars[0],-2.519,0),leadAxle=at(s+offsets[1]+1.124+.456)
  for(let line=0;line<6;line++){
    const water=line<2,k=water?0:line-1
    for(let j=0;j<=rings;j++){
      const idx=(line*(rings+1)+j)*sides
      v.fromBufferAttribute(p,idx);q.fromBufferAttribute(p,idx+sides/2)
      c.addVectors(v,q).multiplyScalar(.5)
      if(j===0||j===rings){
        const end=j===0?1:-1,i=end>0?k+1:k
        const port=point(cars[i],end*(half[i]-(water?.073:.047)),water?(line*2-1)*.894:-.369*end)
        metrics.portError=Math.max(metrics.portError,error(c,port,water?1.143:.787));metrics.ports++
      }
      const rad=(water?.054:.04)*(j===rings/2?1.48:Math.abs(j-rings/2)===1?1.26:1)
      for(let t=0;t<sides;t++){
        v.fromBufferAttribute(p,idx+t)
        metrics.roundError=Math.max(metrics.roundError,Math.abs(v.distanceTo(c)-rad))
        metrics.railGap=Math.min(metrics.railGap,v.y)
        if(water){
          const ux=(v.x-rearDrive.x)*cars[0].dx+(v.z-rearDrive.z)*cars[0].dz
          const vx=(v.x-leadAxle.x)*leadAxle.dx+(v.z-leadAxle.z)*leadAxle.dz
          metrics.wheelGap=Math.min(metrics.wheelGap,Math.hypot(ux,v.y-.801)-.756,Math.hypot(vx,v.y-.472)-.427)
        }
      }
    }
  }
}
console.log(metrics)
assert(metrics.pinError<.00005&&metrics.portError<.00005&&metrics.roundError<.00005)
assert(metrics.railGap>.24&&metrics.wheelGap>0)
const held=[joints.instanceMatrix.version,p.version]
update()
assert.deepEqual([joints.instanceMatrix.version,p.version],held)
for(const upgrades of [0,7]){
  const back=upgrades?4:3
  for(let i=0;i<5;i++)train.place(i,offsets[i])
  train.update(0,0,null,0,upgrades,0)
  assert(tail.visible);assert.equal(joints.count,back-1)
  for(let frame=0;frame<=120;frame++){
    const delta=6*(1-frame/120)**2
    train.place(5,offsets[back]-6.16-delta)
    train.update(0,0,null,0,upgrades,1)
    if(delta>.1)assert(tail.visible)
    if(!delta)assert(!tail.visible)
    assert.equal(joints.count,tail.visible?back-1:back)
    assert.equal(hose.geometry.drawRange.count,(2+joints.count)*rings*sides*6)
  }
}
console.log('Passed both caboose approaches and idle buffer checks.')
