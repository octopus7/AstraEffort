import * as T from 'three'
import {Craft} from './craft.js'
import {freightModel,lotTones} from './train.js'
import {at,depots,clamp} from './line.js'

const wood=0x96502a,brass=0xf3ad3c,iron=0x3a3735,rope=0x71553a,oak=0xc78341
const {smoothstep,lerp}=T.MathUtils
const bays=[-2.92,-9.08,-15.24]
const front=-3.09,back=-5.07
function hoist(base,group,x){
  const b=new Craft()
  base.box(x,3.78,-6.19,.31,6.28,.32,wood)
  base.box(x,1.45,-6.19,.5,1.52,.49,iron)
  base.box(x,6.87,-2.92,.29,.32,7.09,wood)
  base.box(x,6.64,-2.92,.23,.15,7.16,iron)
  base.beam(x,4.22,-6.19,x,6.77,-4.45,.22,oak)
  base.box(x,7.45,-6.19,.23,1.21,.23,wood)
  base.box(x,8.02,-6.19,.27,.12,.27,brass)
  base.beam(x,7.96,-6.19,x,7.01,.34,.055,iron)
  base.tube(x,6.9,.36,.25,.25,.38,iron,10,0,Math.PI/2)
  base.tube(x,6.9,.36,.14,.14,.44,brass,10,0,Math.PI/2)
  for(const d of [-1,1]){
    base.beam(x,2.77,-6.19,x+d*1.32,.97,-6.19,.15,wood)
    base.box(x,6.89,-2.98+3.38*d,.36,.38,.21,brass)
  }
  base.tube(x,2.58,-5.93,.35,.35,.46,iron,10,0,Math.PI/2)
  base.tube(x,2.58,-5.93,.21,.21,.51,brass,10,0,Math.PI/2)
  b.box(0,0,0,.49,.32,.56,brass)
  b.tube(0,-.19,0,.19,.19,.31,iron,10,0,Math.PI/2)
  const trolley=b.finish(group)
  b.box(0,.5,0,.063,1,.063,rope)
  const line=b.finish(group,false)
  b.tube(0,0,0,.14,.14,.31,brass,7)
  b.box(0,-.16,0,.14,.12,.19,iron)
  const hook=b.finish(group)
  for(let j=-2;j<=2;j++)b.box(j*1.2,.02,0,.29,.09,1.93,oak)
  for(const d of [-1,1]){
    b.box(0,0,d*.87,5.31,.086,.14,wood)
    for(const e of [-1,1]){
      b.beam(d*2.43,.06,e*.88,d*2.43,1.89,e*.88,.059,rope)
      b.beam(d*2.43,1.89,e*.88,0,2.46,0,.057,rope)
    }
  }
  const sling=b.finish(group)
  return {x,trolley,line,hook,sling}
}

// Each dock has three hoists. The far row holds current stock. The near
// row belongs to the receiver until the shipment is picked up.
export function yards(scene,sites){
  const pools=depots.map(d=>{
    const m=freightModel(d.goods.toLowerCase())
    const batches=new T.InstancedMesh(m.geometry,m.material,48)
    batches.castShadow=batches.receiveShadow=true
    scene.add(batches)
    return batches
  })
  const frames=sites.map(({group},i)=>{
    const b=new Craft(),d=depots[i]
    const lifts=bays.map(x=>{
      const p=at(d.s+x),dx=p.x-d.x,dz=p.z-d.z,delta=p.yaw-d.yaw
      return {...hoist(b,group,x),rx:dx*d.dx+dz*d.dz,rz:dz*d.dx-dx*d.dz,angle:Math.atan2(Math.sin(delta),Math.cos(delta))}
    })
    b.finish(group)
    group.updateMatrixWorld(true)
    return lifts
  })
  const matrix=new T.Matrix4(),base=new T.Matrix4()
  function row(product,bay,start,count,x,y,z,yaw){
    const m=pools[product]
    base.makeRotationY(yaw).setPosition(x,y-1.23,z)
    for(let j=start;j<count;j++){
      matrix.makeTranslation(j*1.34-2.01,0,0).premultiply(base).premultiply(current)
      m.setColorAt(m.count,lotTones[bay*4+j])
      m.setMatrixAt(m.count++,matrix)
    }
  }
  let current,previous
  return f=>{
    const load=f.phase==='loading',unload=f.phase==='unloading',active=load?f.stop:unload?f.buyer:-1
    const id=[...f.stock.map(Math.floor),...f.received.map(Math.ceil)].join('.')
    if(active<0&&previous===id)return false
    previous=active<0?id:''
    for(const pool of pools)pool.count=0
    for(let i=0;i<4;i++){
      current=sites[i].group.matrixWorld
      const reserving=load&&i===active?f.batch:0
      const stock=Math.floor(f.stock[i])+reserving
      for(let j=0;j<3;j++){
        const {x,rx,rz,angle,trolley,line,hook,sling}=frames[i][j]
        const units=clamp(f.batch-j*4,0,4),moving=active===i&&units>0
        const available=clamp(stock-j*4,0,4)
        row(i,j,load&&moving?units:0,available,x,.91,back,0)
        if(!(unload&&moving))row(f.sentBy[i],j,0,clamp(Math.ceil(f.received[i])-j*4,0,4),x,.91,front,0)
        let tx=x,tz=back,hy=5.88
        sling.visible=moving
        if(moving){
          const order=load?j:Math.ceil(f.batch/4)-1-j
          const t=clamp((f.progress-order*.104)/(1-(Math.ceil(f.batch/4)-1)*.104),0,1)
          const engage=smoothstep(t,0,.105)*(1-smoothstep(t,.895,1))
          const shift=smoothstep(t,.29,.71),q=load?shift:1-shift
          const lift=smoothstep(t,.09,.34)*(1-smoothstep(t,.66,.91))
          const bx=lerp(x,rx,q),bz=lerp(load?back:front,rz,q),yaw=angle*q
          const floor=lerp(.91,1.706,q)+2.11*lift
          row(f.stop,j,0,units,bx,floor,bz,yaw)
          const offset=(units-4)*.67,cx=bx+offset*Math.cos(yaw),cz=bz-offset*Math.sin(yaw)
          tx=lerp(x,cx,engage);tz=lerp(back,cz,engage)
          sling.position.set(cx,floor,cz);sling.rotation.y=yaw;sling.scale.set(units/4,engage,1)
          sling.visible=engage>.01
          hy=lerp(5.88,floor+2.48,engage)
        }
        hook.position.set(tx,hy,tz);line.position.copy(hook.position)
        line.scale.y=6.38-hy;trolley.position.set(x,6.46,tz)
        if(tx!==x){
          line.position.x=tx
          line.rotation.z=Math.atan2(tx-x,line.scale.y)
          line.scale.y=Math.hypot(tx-x,line.scale.y)
        }else line.rotation.z=0
      }
    }
    for(const pool of pools){
      pool.visible=pool.count>0
      if(pool.visible){
        pool.instanceMatrix.needsUpdate=true
        pool.instanceColor.needsUpdate=true
        pool.computeBoundingSphere()
      }
    }
    return true
  }
}
