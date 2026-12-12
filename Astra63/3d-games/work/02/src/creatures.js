import {Parts,group,v} from './geometry.js'
import {bodyOf,colors} from './brood.js'
import {clamp,biteTime} from './combat.js'
import {chargeTime} from './wisp.js'
import {coating} from './lighting.js'
const down=v(0,-1,0),from=v(),foot=v(),joint=v(),axis=v(),dir=v(),pole=v(),base=v()
function limb(root,kind,k,i,count){
  const [main,crest,shade,hot]=colors[kind]
  const upper=group(root),lower=group(root),u=new Parts(upper),l=new Parts(lower)
  const front=i===0,heavy=kind==='b'||kind==='x',swift=kind==='r'
  const armored=front&&heavy,claw=front&&(swift||kind==='x')
  const w=armored?.47:swift?.178:front?.26:.218
  const y=front?1-i:i===count-1?-1:0
  u.pipe(0x1b0e2e,[0,0,0],[0,-.99,0],w)
  u.rock(shade,0,-.26,0,w*1.59,.623,w*1.63)
  u.rock(main,0,-.647,0,w*1.7,.756,w*1.49)
  u.rock(crest,0,-.836,0,w*1.566,.077,w*1.433)
  u.finish()
  l.rock(shade,0,0,0,w*1.76,.363,w*1.87)
  l.rock(main,0,.041,0,w*1.56,.322,w*1.65)
  l.fang(main,[0,-.044,0],[0,-1,0],w*1.43)
  l.fang(shade,[0,-.374,0],[0,-.98,0],w*1.04)
  l.fang(0xffdcaf,[0,-.732,0],[0,-1,0],w*.628)
  if(front||i===1){
    l.fang(crest,[0,.043,0],[k*.228,.31,-.137],w*1.08)
    l.rock(front?crest:main,k*.023,-.292,.054,w*.885,.108,w*1.24)
  }
  if(armored){
    l.rock(main,0,-.288,0,.651,.926,.676)
    l.rock(crest,0,-.328,.223,.494,.196,.349)
    l.rock(shade,0,-.719,.035,.493,.446,.521)
    for(let j=-1;j<=1;j++)l.fang(0xffd6a4,[j*.134,-.714,.143],[j*.147,-.985,.377],.125)
  }
  if(claw){
    l.fang(main,[0,0,.084],[k*.327,-.195,.741],.289)
    l.fang(crest,[k*.302,-.167,.72],[k*.13,-.633,.994],.183)
  }
  l.finish()
  const lateral=armored?1.472:front?1.382:y===0?1.624:1.162
  return {upper,lower,k,i,bank:(i+(k>0?1:0))%2,
    hip:v(k*(heavy?.489:.399),-.086,y*.394),
    rest:v(k*lateral,0,y*(front?1.078:1.18)),
    planted:v(),takeoff:v(),landing:v(),phase:1,
    upperLen:armored?1.112:front?.925:.871,lowerLen:armored?1.19:front?1.132:1.087}
}
export function creature(scene,kind){
  const root=group(scene)
  const skin=coating(scene,root)
  const parts=bodyOf(root,kind)
  const limbs=[]
  const n=kind==='r'?2:kind==='h'?0:3
  for(const k of [-1,1])for(let i=0;i<n;i++)limbs.push(limb(root,kind,k,i,n))
  return {root,...parts,limbs,kind,bank:0,skin}
}
function segment(obj,begin,end){
  obj.position.copy(begin)
  dir.subVectors(end,begin)
  obj.scale.y=dir.length()
  obj.quaternion.setFromUnitVectors(down,dir.normalize())
}
function bend(leg,height){
  from.copy(leg.hip)
  from.y+=height
  axis.subVectors(foot,from)
  const len=axis.length()
  axis.normalize()
  const a=(leg.upperLen**2-leg.lowerLen**2+len**2)/(2*len)
  const h=Math.sqrt(Math.max(0,leg.upperLen**2-a*a))
  pole.set(leg.k*.62,1,leg.i===0?.33:-.23)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  joint.copy(from).addScaledVector(axis,a).addScaledVector(pole,h)
  segment(leg.upper,from,joint)
  segment(leg.lower,joint,foot)
}
function walk(a,e,yaw,height,dt,reset){
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  const scale=a.root.scale.x
  const flight=e.kind==='r'?.083:e.kind==='b'?.212:e.boss?.256:.148
  const predict=dt?flight*.46/dt:0
  const dx=reset?0:clamp((e.x-a.x)*predict,-.36*scale,.36*scale)
  const dz=reset?0:clamp((e.z-a.z)*predict,-.4*scale,.4*scale)
  // Feet are stored in world space while planted. Only one tripod moves
  // at a time, and the knee follows the changing distance to the hip.
  if(reset)a.bank=e.id%2
  const ready=!a.limbs.some(l=>l.phase<1)
  for(const l of a.limbs){
    base.set(e.x+(l.rest.x*cos+l.rest.z*sin)*scale,0,e.z+(l.rest.z*cos-l.rest.x*sin)*scale)
    if(reset){
      l.planted.copy(base);l.phase=1
    }else if(ready&&a.bank===l.bank&&base.distanceTo(l.planted)>.126*scale){
      l.takeoff.copy(l.planted)
      l.landing.copy(base)
      l.landing.x+=dx;l.landing.z+=dz
      l.phase=0
    }
    if(l.phase<1){
      l.phase=Math.min(1,l.phase+dt/flight)
      const q=l.phase
      l.planted.lerpVectors(l.takeoff,l.landing,q*q*(3-2*q))
      l.planted.y=q===1?0:Math.sin(q*Math.PI)*scale*(e.kind==='r'?.327:.24)
    }
    if(base.distanceTo(l.planted)>1.13*scale){
      l.planted.copy(base)
      l.phase=1
    }
    const x=(l.planted.x-e.x)/scale,z=(l.planted.z-e.z)/scale
    const tuck=(e.lift||0)/e.size
    foot.set(x*cos-z*sin,l.planted.y/scale+tuck*1.19,z*cos+x*sin+tuck*(l.i?-.17:.27))
    bend(l,height)
  }
  if(!a.limbs.some(l=>l.phase<1))a.bank=1-a.bank
}
export function poseCreature(a,e,p,dt,time){
  const reset=a.id!==e.id
  const facing=e.air&&e.lock||p
  const yaw=e.bite?0:Math.atan2(facing.x-e.x,facing.z-e.z)*(1-e.recovery/.32)
  const speed=reset||!dt?0:Math.min(1,Math.hypot(e.x-a.x,e.z-a.z)/dt/e.speed)
  const phase=time*(e.air?16:e.kind==='r'?21:e.kind==='b'?8:11)+e.id*2.1
  const pre=e.warn>0?1-e.warn/(e.boss?.72:e.air?chargeTime:biteTime):0
  const warning=Math.sin(pre*Math.PI*.92)
  const snap=e.recovery>0?e.recovery/.32:0
  const strike=Math.max(snap,clamp((pre-.74)/.26,0,1))
  const bob=Math.sin(phase)*(.02+.033*speed)
  const height=e.y/e.size+bob-(e.kind==='r'?.133:0)-warning*.206+strike*.09
  a.root.position.set(e.x,0,e.z)
  a.root.rotation.y=yaw
  a.root.scale.setScalar(e.size*Math.min(1,.63+e.age*2.47))
  a.trunk.position.set(0,height,0)
  const recoil=Math.sin((e.repel||0)*Math.PI/.34)
  a.trunk.rotation.x=(e.hit>0?-.146:0)-warning*.123+Math.sin(phase)*.031+(e.leap?(e.age-.29)*.93:0)-.44*recoil
  a.trunk.position.y+=recoil*.32
  a.trunk.rotation.z=e.stun>0?.237:Math.cos(phase*.5)*.053
  a.skull.position.set(0,.038+warning*.049-strike*.068,.492-.198*warning+.51*strike)
  a.skull.rotation.x=-.068+.047*Math.sin(phase*.6)-warning*.189+strike*.28
  a.jaw.rotation.x=.09+.061*Math.cos(phase)+warning*.73+strike*.314+(e.hit>0?.131:0)+(e.lift||0)*.38
  for(const {node,k,i} of a.wings){
    const fold=pre*(i?-.44:.78)
    node.rotation.z=k*(Math.sin(phase-i*.731)*(.537-.36*pre)+.15-i*.62+fold)
    node.rotation.y=k*.18*Math.cos(phase)
  }
  if(!e.air)walk(a,e,yaw,height,dt,reset)
  a.id=e.id;a.x=e.x;a.z=e.z
}
