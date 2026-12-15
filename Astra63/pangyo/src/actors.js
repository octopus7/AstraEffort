import * as T from 'three'
import {group,box,ball,cyl,glow,shade,batch} from './kit.js'
import {dist} from './game.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const skin=0xb77e62,rubber=0x161d25,belt=0x3e4748,clip=0x899599
// Keep articulated joints separate, batch rigid accessories within each joint.
function weld(parent){
 for(const g of [...parent.children])if(g.isGroup)weld(g)
 const parts=parent.children.filter(o=>o.isMesh&&o.material.isMeshLambertMaterial)
 if(parts.length<2)return
 const geos=parts.map(part=>{
  part.updateMatrix()
  const geo=part.geometry.clone().applyMatrix4(part.matrix)
  const colors=new Float32Array(geo.attributes.position.count*3)
  for(let k=0;k<colors.length;k+=3)part.material.color.toArray(colors,k)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  parent.remove(part);return geo
 })
 const shape=mergeGeometries(geos)
 geos.forEach(g=>g.dispose())
 parent.add(new T.Mesh(shape,new T.MeshLambertMaterial({vertexColors:true})))
}
function walker(scene,type,cloth){
 const g=group(scene),body=group(g,0,.93,0),head=group(body,0,.62,0)
 const legs=[],arms=[],marine=type===0,pants=marine?0x465448:0x334357
 ball(body,cloth,0,.28,0,.49,.74,.325)
 ball(body,cloth,0,.41,0,.55,.32,.32)
 cyl(body,skin,0,.58,0,.139,.24,.14)
 ball(head,skin,0,.075,.017,.218,.294,.228)
 ball(head,0x201b1b,0,.136,-.015,.248,.252,.246)
 ball(head,skin,0,.05,.128,.039,.056,.038)
 for(const s of [-1,1]){
  ball(head,skin,.107*s,.058,0,.04,.083,.045)
  box(head,0x38312d,.046*s,.082,.122,.034,.009,.01)
  const leg=group(body,s*.119,-.014,0)
  const lower=group(leg,0,-.425,0)
  ball(leg,pants,0,-.21,0,.21,.57,.248)
  ball(lower,pants,0,-.184,0,.167,.52,.195)
  ball(lower,rubber,0,-.418,.043,.179,.151,.301)
  box(lower,rubber,0,-.462,.053,.175,.055,.3)
  if(marine){box(leg,belt,s*.082,-.164,0,.076,.19,.19);ball(lower,rubber,0,-.005,.084,.14,.17,.066)}
  legs.push({leg,lower,s})
  const shoulder=group(body,s*.27,.46,0)
  shoulder.rotation.z=s*.11
  ball(shoulder,cloth,0,-.12,0,.167,.402,.198)
  const elbow=group(shoulder,0,-.275,0)
  ball(elbow,cloth,0,-.12,0,.149,.35,.165)
  ball(elbow,marine?rubber:skin,0,-.285,.025,.105,.155,.145)
  arms.push({shoulder,elbow,s})
  box(body,marine?belt:rubber,s*.15,.347,.122,.049,.388,.071)
 }
 if(marine){
  ball(head,0x3b5046,0,.18,0,.305,.226,.317)
  box(head,rubber,0,.156,.125,.25,.045,.112)
  box(head,belt,0,.246,.135,.084,.072,.043)
  for(const s of [-1,1])ball(head,rubber,s*.132,.086,-.02,.072,.157,.128)
  box(body,0x485345,0,.299,.095,.406,.368,.189)
  box(body,belt,0,.29,-.175,.405,.56,.23)
  for(const x of [-.136,0,.136])box(body,0x34483e,x,.244,.213,.112,.174,.08)
  box(body,0xe9a049,0,.418,.205,.144,.028,.008)
 }else{
  box(body,type===1?0x8d4832:0x242735,0,.235,-.175,.34,.449,.204)
  if(type===1){ball(head,0x312323,0,.003,-.122,.252,.396,.171);cyl(body,0xefb566,0,.519,.016,.34,.121,.29)}
 }
 weld(g)
 shade(g,0,0,1.8,1.45)
 let phase=type*3
 return {g,pose(x,z,yaw,v,t,dt){
  g.position.set(x,0,z);g.rotation.y=yaw
  phase+=dt*(v>0?v*2.35:0)
  const k=Math.min(1,v/3.6)
  body.position.y=.931+Math.sin(t*2.8)*.009+Math.abs(Math.sin(phase))*.057*k
  body.rotation.x=.048+k*.127;body.rotation.y=Math.cos(phase)*k*.12
  head.rotation.y=Math.sin(t*1.05+type)*.23
  for(const {leg,lower,s} of legs){
   leg.rotation.x=Math.cos(phase)*s*k*.72-.06
   lower.rotation.x=.113+Math.max(0,Math.sin(phase)*s)*1.07*k
  }
  for(const {shoulder,elbow,s} of arms){
   shoulder.rotation.x=-Math.cos(phase)*s*k*.74+.15
   elbow.rotation.x=-.48-k*.57
   if(marine&&s===1){shoulder.rotation.x=-.3;elbow.rotation.x=-2}
  }
 }}
}
function drone(scene){
 const g=group(scene),rotors=[]
 ball(g,0x445363,0,0,0,1.21,.63,1.02)
 box(g,rubber,0,.02,.44,.69,.321,.3)
 box(g,0xff3921,0,0,.605,.46,.108,.035,false)
 box(g,0xffd794,0,0,.628,.21,.07,.032,false)
 const eye=glow(g,0,.012,.674,0xff3412,1.9,1)
 for(const s of [-1,1]){
  box(g,0x798691,s*.56,.081,0,.88,.124,.31).rotation.z=s*.18
  box(g,rubber,s*.43,-.212,.043,.09,.42,.103).rotation.z=s*.52
  cyl(g,belt,s*.91,.154,0,.348,.237,.349)
  cyl(g,0x151e29,s*.91,.235,0,.834,.083,.834)
  const blade=box(g,0x84969d,s*.91,.303,0,.936,.025,.081)
  rotors.push(blade)
  box(g,0xff6740,s*.91,.13,.24,.202,.065,.051,false)
 }
 // The blades keep their own transforms.
 rotors.forEach(o=>g.remove(o));weld(g);rotors.forEach(o=>g.add(o))
 const shadow=shade(scene,0,0,4.6,4.6)
 return (d,s)=>{
  shadow.visible=g.visible=!!d
  if(!d)return
  shadow.position.set(d.x,.035,d.z)
  g.position.set(d.x,d.y,d.z);g.rotation.set(.09,Math.atan2(s.x-d.x,s.z-d.z),Math.sin(s.time*4+d.id)*.09,'YXZ')
  eye.scale.setScalar(d.blink?4:d.cycle<.77?2.8:1.63)
  for(const b of rotors)b.rotation.y=s.time*49
 }
}
function glove(cam){
 const g=group(cam)
 g.scale.setScalar(.88)
 // Wrist display and five articulated silhouettes, in camera-local metres.
 const arm=cyl(g,0x475844,0,-.037,.16,.151,.33,.156)
 arm.rotation.x=1.38
 cyl(g,rubber,0,-.016,.062,.161,.14,.164).rotation.x=1.38
 ball(g,rubber,0,-.014,-.076,.145,.095,.186)
 for(let i=0;i<4;i++){
  const dx=(i-1.5)*.031
  ball(g,belt,dx,.003,-.115,.033,.031,.059)
  ball(g,rubber,dx,-.013,-.159+Math.abs(dx)*.32,.031,.04,.088)
  ball(g,0x10171b,dx,-.031,-.191+Math.abs(dx)*.4,.032,.038,.044)
 }
 ball(g,rubber,-.071,-.026,-.089,.052,.055,.121).rotation.y=.55
 box(g,0x26323d,0,.057,.061,.154,.06,.175)
 box(g,0x0d1922,0,.09,.061,.127,.013,.144)
 for(const k of [-1,1])box(g,clip,k*.07,.087,.06,.009,.009,.13)
 const led=box(g,0x70e4ee,0,.098,.081,.1,.004,.028,false)
 for(let j=0;j<3;j++)box(g,0xffbb65,0,.098,.039-j*.017,.068,.004,.005,false)
 const pulse=glow(g,0,.025,-.176,0x50e7ff,.29,.6)
 weld(g)
 return (s,k)=>{
  g.visible=s.stage!==5
  g.position.set(.242+Math.cos(s.stride)*k*.014,-.268+Math.sin(s.stride)*k*.016+s.flash*.365,-.466+s.flash*.73)
  g.rotation.set(.202-s.flash*2,.255,-.28,'YXZ')
  led.scale.x=.094*(1-s.heat)+.006
  pulse.material.opacity=s.flash*12
 }
}
export function actors(scene,cam){
 const marine=walker(scene,0,0x495f50),people=[walker(scene,1,0xcd7830),walker(scene,2,0x637da1)]
 const distant=[walker(scene,1,0x457e86),walker(scene,2,0x957f63)]
 const drones=Array.from({length:6},()=>drone(scene)),hand=glove(cam)
 const traces=new T.BufferGeometry()
 const points=new Float32Array(6)
 traces.setAttribute('position',new T.BufferAttribute(points,3))
 const beam=new T.Line(traces,new T.LineBasicMaterial({transparent:true,depthWrite:false}))
 beam.frustumCulled=false;scene.add(beam)
 const sparks=[],particles=new T.BufferGeometry(),pos=new Float32Array(3*145)
 particles.setAttribute('position',new T.BufferAttribute(pos,3))
 const glowDust=new T.Points(particles,new T.PointsMaterial({color:0xffb543,size:.092,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 glowDust.frustumCulled=false;scene.add(glowDust)
 return (s,dt,fx)=>{
  marine.pose(53,12,Math.atan2(s.x-53,s.z-12),0,s.time,dt)
  marine.g.visible=dist(s,53,12)<95
  people.forEach((o,i)=>{
   const p=s.convoy[i]
   const x=p?.x??(-121-i*1.2),z=p?.z??(-15+i)
   o.g.visible=s.stage<4&&dist(s,x,z)<110
   o.pose(x,z,p?.angle??Math.atan2(s.x-x,s.z-z),p?.speed||0,s.time,dt)
  })
  distant.forEach((o,i)=>{
   const x=-42+Math.sin(s.time*.117+i*.12)*22,z=14+i
   o.g.visible=dist(s,x,z)<80&&s.stage<4
   o.pose(x,z,Math.cos(s.time*.117+i*.12)>0?1.57:-1.57,2,s.time,dt)
  })
  drones.forEach((update,i)=>update(s.foes[i],s))
  hand(s,Math.min(s.speed/5,1))
  for(const e of fx){
   if(!['arc','shock','miss'].includes(e.kind))continue
   const a=cam.localToWorld(new T.Vector3(.186,-.176,-.65))
   const b=e.kind==='miss'?cam.localToWorld(new T.Vector3(0,0,-48)):new T.Vector3(e.x,e.y,e.z)
   a.toArray(points);b.toArray(points,3);traces.attributes.position.needsUpdate=true
   beam.material.color.set(e.kind==='shock'?0xff5534:0x64f4ff);beam.material.opacity=1.28
   if(e.kind==='arc')for(let i=0;i<(e.down?45:8);i++){
    sparks.push({p:b.clone(),v:new T.Vector3(Math.random()-.5,Math.random()-.2,Math.random()-.5).multiplyScalar(9),ttl:.45+Math.random()*.36})
   }
  }
  while(sparks.length>145)sparks.shift()
  for(let i=sparks.length-1;i>=0;i--){
   const q=sparks[i];q.ttl-=dt;q.v.y-=dt*15;q.p.addScaledVector(q.v,dt)
   if(q.ttl<=0)sparks.splice(i,1)
  }
  sparks.forEach((q,i)=>q.p.toArray(pos,i*3))
  particles.attributes.position.needsUpdate=true;particles.setDrawRange(0,sparks.length)
  beam.material.opacity=Math.max(0,beam.material.opacity-dt*12);beam.visible=beam.material.opacity>0
 }
}
