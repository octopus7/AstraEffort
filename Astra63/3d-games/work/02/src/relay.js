import * as T from 'three'
import {Parts,group,v,gradientTexture} from './geometry.js'
import {clamp,waveDelay} from './combat.js'

const steel=0x394760,ivory=0xc3ccda,ink=0x172139,gold=0xef8d29
const point=(i,r)=>[Math.cos(i*Math.PI/12)*r,Math.sin(i*Math.PI/12)*r,.072*r*r]
function reflector(parent){
  const dish=group(parent,0,8.33,0),p=new Parts(dish)
  for(let i=0;i<24;i++){
    for(const r of [.48,1.76,3.04]){
      const face=[point(i,r),point(i,r+1.28),point(i+1,r+1.28),point(i+1,r)]
      p.face(i%2?ivory:0x8f9eb7,face)
      p.face(steel,face.reverse().map(([x,y,z])=>[x,y,z-.09]))
      if(!(i%3))p.pipe(steel,point(i,r),point(i,r+1.28),.086)
    }
    p.pipe(i%3?steel:gold,point(i,4.33),point(i+1,4.33),.271)
    if(!(i%8))p.pipe(ink,point(i,3.22),[0,0,3.1],.117)
  }
  p.put('rim',steel,0,0,.706,6.08,6.08,3.1)
  p.put('pipe',ink,0,0,2.89,.93,1.21,.93,Math.PI/2)
  p.put('pipe',gold,0,0,3.2,1.11,.28,1.11,Math.PI/2)
  p.finish(false)
  return dish
}
export function relay(scene){
  const root=group(scene,-22,0,-26),p=new Parts(root)
  p.put('pipe',steel,0,1.16,0,7.1,2.32,7.1)
  p.put('pipe',ivory,0,2.31,0,7.47,.43,7.47)
  p.put('pipe',ink,0,2.68,0,5.43,.55,5.43)
  p.put('pipe',ivory,0,5.04,0,1.86,5.22,1.86)
  for(const y of [3.17,4.41,6.6,7.63])p.put('pipe',y>5?steel:gold,0,y,0,2.1,.43,2.1)
  for(let i=0;i<6;i++){
    const x=Math.sin(Math.PI*i/3),z=Math.cos(Math.PI*i/3)
    p.link('box',steel,[x*2.17,2.8,z*2.17],[x*.8,6,z*.8],.46)
    p.box(ink,x*3.42,1.29,z*3.42,2.28,.88,.293,0,i*Math.PI/3)
  }
  p.finish()
  const dish=reflector(root)
  const glow=new T.MeshBasicMaterial({color:0xff244c,fog:false})
  const bright=new T.Mesh(new T.SphereGeometry(.49,12,8),glow)
  bright.position.z=3.55;dish.add(bright)
  const band=new T.Mesh(new T.TorusGeometry(4.13,.095,5,32),glow)
  band.position.z=1.33;dish.add(band)
  const beacon=new T.Mesh(new T.CylinderGeometry(3.67,3.67,.218,16),glow)
  beacon.position.y=1.37;root.add(beacon)
  const halo=new T.Sprite(new T.SpriteMaterial({map:gradientTexture([[0,'#fff'],[.24,'#ffffffb0'],[1,'#ffffff00']]),blending:T.AdditiveBlending,depthWrite:false}))
  halo.position.z=3.88;dish.add(halo)
  const tube=new T.CylinderGeometry(1,1,1,7,1,true)
  const beams=[0xff2457,0xfff7db].map(color=>{
    const beam=new T.Mesh(tube,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
    scene.add(beam);return beam
  })
  const origin=v(),delta=v(),up=v(0,1,0)
  let time=0,yaw=.42,tilt=-.31
  return (run,aspect)=>{
    // Move the dish to the rear ridge for narrower fields of view.
    const narrow=clamp((1.16-aspect)/.65,0,1)
    root.position.set(-22+10.4*narrow,0,-26-16*narrow)
    root.scale.setScalar(1+.28*narrow)
    const target=run.relayBurst||run.strikes[0],fired=run.relayBurst
    const recovered=run.kills===run.total
    const restore=recovered?clamp(1-run.wait/waveDelay,0,1):0
    const live=!!target&&!recovered
    const dx=live?target.x-root.position.x:0,dz=live?target.z-root.position.z:0
    const pitch=live?Math.atan2(8.33*root.scale.y-.09,Math.hypot(dx,dz)):recovered?-.31-.64*restore:-.31
    const aim=live?Math.atan2(dx,dz):.42+.28*Math.sin(run.time*.84)+1.33*restore
    const blend=1-Math.exp((time-run.time)*(live?11:5))
    time=run.time
    yaw+=(aim-yaw)*blend
    tilt+=(pitch-tilt)*blend
    dish.rotation.set(tilt,yaw,0,'YXZ')
    glow.color.set(recovered?0x37fffe:live?0xff3252:0xec338c)
    halo.material.color.copy(glow.color)
    halo.scale.setScalar(live?5.6+Math.sin(run.time*22):3.4+Math.sin(run.time*5)*.77)
    for(const beam of beams)beam.visible=live
    if(!live)return
    bright.getWorldPosition(origin)
    delta.set(target.x,.09,target.z).sub(origin)
    const len=delta.length(),strength=fired?fired.ttl/.36:1-target.t/1.65
    delta.normalize()
    for(const [j,beam] of beams.entries()){
      beam.position.copy(origin).addScaledVector(delta,len*.5)
      beam.quaternion.setFromUnitVectors(up,delta)
      const size=fired?(j?.14:.46)*(.4+.6*strength):j?.01:.029+.024*strength
      beam.scale.set(size,len,size)
      beam.material.opacity=fired?(j?1:.66)*strength:j?.21:.49
    }
  }
}
