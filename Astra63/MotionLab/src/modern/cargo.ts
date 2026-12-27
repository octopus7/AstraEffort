import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { arm } from './common'
import { createCargo } from './cargoProp'
import { crossing as withThreshold } from './threshold'
import { mission } from './mission'

type Side='L'|'R'
type Load={ position:V; rotation:V }
type Action=(t:number)=>Load & { actor:(s:number)=>Pose }
const sides=['L','R'] as const
const sign=(side:Side)=>side==='L'?1:-1
const ease=(t:number,a:number,b:number)=>{
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
const pulse=(t:number,a:number,b:number,c:number)=>ease(t,a,b)*(1-ease(t,b,c))
const mix=(a:number,b:number,k:number)=>a+(b-a)*k
const rotation=([x,y,z]:V=[0,0,0])=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const load=(position:V,angles:V=[0,0,0]):Load=>({position,rotation:angles})
const path=(...keys:[number,V][])=>{
  const curve=track(keys.map(([t,move])=>[t,{move}]))
  return (t:number)=>curve(t).move!
}

// s is the inward direction for the lead (+1) and partner (-1).
// Share one rigid transform between both ends even during a tilted catch.
function grasp(p:Pose,s:number,box:Load,both=false,weight=1,elbow=.115) {
  const q=rotation(p.root), c=new Vector3(...p.move!)
  c.y+=.96
  c.add(new Vector3(0,.12,0).applyQuaternion(q))
  q.multiply(rotation(p.spine))
  c.add(new Vector3(0,.18,0).applyQuaternion(q))
  q.multiply(rotation(p.chest)).invert()
  const r=rotation(box.rotation), wrist=q.clone().multiply(r)
  // Thread the forearms between the knees while squatting. As the hips
  // rise, widen the elbows so the load remains clear of the torso.
  const arc=weight<1?Math.sin(Math.PI*weight):0
  const flare=-.249+.915*ease(p.move![1],-.54,-.32)+.074*arc
  for(const side of sides){
    const h=sign(side)
    if(!both&&s!==h)continue
    const z=both?-.125*s*h:0
    const target=new Vector3(-s*.455,.06,z).applyQuaternion(r)
      .add(new Vector3(...box.position)).sub(c).applyQuaternion(q)
    const goal=new Vector3(.325*h,-.246,.261).lerp(target,weight)
    if(arc)goal.add(new Vector3(s*.135,.241,0).applyQuaternion(q).multiplyScalar(arc))
    arm(p,side,goal,wrist,both?[h*flare,-1,-.71]:[h*elbow,-.28,-1])
  }
  return p
}

function body(x:number,y:number,z:number,yaw:number,bend:number,bank:number,twist:number):Pose {
  return {
    move:[x,y-.96,z],root:[bend*.21,yaw,bank*.15],
    spine:[bend*.37,twist*.45,bank*.38],chest:[bend*.42,twist*.55,bank*.47],
    neck:[-bend*.25,-twist*.26,-bank*.23],head:[-bend*.46,0,-bank*.4],
  }
}

// Footprints are specified flat. Roll about the real toe/heel and then
// add swing clearance. The IK poles stay forward as the pair turns.
function step(p:Pose,side:Side,x:number,z:number,yaw:number,lift=0,pitch=0,spread=0) {
  const s=sign(side), f=rad(yaw)
  // Predict the shin's pitch from the equal-length leg triangle. On long
  // trailing steps let the heel come off the floor before the toe leaves.
  const hip=new Vector3(s*.103,0,0).applyQuaternion(rotation(p.root))
    .add(new Vector3(...p.move!)).sub(new Vector3(x,lift-.88,z))
  const forward=hip.x*Math.sin(f)+hip.z*Math.cos(f)
  const shin=Math.atan2(forward,hip.y)+Math.acos(clamp(hip.length()/.88))
  const excess=shin*180/Math.PI-pitch-33
  pitch+=1.19*Math.max(0,excess)*ease(excess,0,9)
  const a=rad(pitch)
  const pivot=pitch<0?-.072:.156
  const d=pivot*(1-Math.cos(a))+.08*Math.sin(a)
  p[`ankle${side}`]=[x+d*Math.sin(f),.08*Math.cos(a)+pivot*Math.sin(a)+lift,z+d*Math.cos(f)]
  p[`foot${side}`]=[pitch,yaw,0]
  p[`pole${side}`]=[x+.79*Math.sin(f)+spread*s*Math.cos(f),.44,z+.79*Math.cos(f)-spread*s*Math.sin(f)]
}

function balance(p:Pose,s:number,swing:number,spread:number,elbow:number) {
  const free=s>0?'R':'L'
  p[`upperArm${free}`]=[swing,-s*7,-s*spread]
  p[`forearm${free}`]=[-elbow,0,0]
  p[`hand${free}`]=[7,16*s,-6*s]
}

// Both operators face the case for the high-effort parts of a transfer.
// Opposing gloves grasp the near and far ends of each continuous rail.
const pickup:Action=t=>{
  const rise=ease(t,.385,.78), heave=pulse(t,.41,.645,.89)
  const settle=pulse(t,.704,.828,.986)
  const box=load([.014*heave,.235+.614*rise+.036*heave-.015*settle,.015*heave],
    [2.3*heave-1.4*settle,1.5*heave,2.1*heave-1.1*settle])
  return {...box,actor:s=>{
    const u=t-(s<0?.021:0)*(1-ease(t,.2,.36))
    const sink=ease(u,.023,.252), brace=pulse(u,.24,.343,.478)
    const crouch=sink*(1-rise)
    const p=body(-s*(.867+.089*crouch-.033*heave),.874-.483*crouch-.036*brace-.023*settle,
      -.027*s+.021*heave,s*90,9+40*crouch+5*brace-6*heave,3*s*crouch,3*s*heave)
    p.head=[13-26*crouch-15*rise+7*brace,s*(7-18*rise),-3*s]
    for(const side of sides) {
      const h=sign(side)
      step(p,side,-s*.902+.025*h,-s*h*.29,90*s+27*h,0,0,.425)
    }
    return grasp(p,s,box,true,ease(u,.024,.219))
  }}
}

const walking:Action=t=>{
  const sway=wave(t,-.049), bounce=wave(2*t,-.26), drive=wave(t,.18)
  const box=load([.044*sway,.786+.022*bounce,.041+.018*wave(2*t,.12)],
    [1.7*wave(2*t,-.41),2.5*drive,1.9*sway])
  return {...box,actor:s=>{
    const phase=t+(s<0?.025:0), stride=wave(phase,.21)
    const p=body(-s*.759+.046*wave(phase,-.045),.85+.025*wave(2*phase,-.28),
      -.052+.012*bounce,4*stride,12+1.8*bounce,-3*s-3*sway,-7*stride)
    p.head=[-7+3*wave(2*phase,.1),s*(9+9*wave(t,.1*s)),s*2]
    for(const side of sides){
      const h=sign(side),u=(phase+(h>0?0:.5))%1
      const v=clamp((u-.605)/.395), lift=Math.sin(Math.PI*v)**2
      step(p,side,-s*.759+h*(.141+.014*lift),-.054+.796*(.3025-u+v*v*(3-2*v)),
        h*7,.088*lift,(23-36*v)*lift,.045)
    }
    balance(p,s,-s*24*stride-3,21-4*stride,31+s*11*stride)
    return grasp(p,s,box)
  }}
}

const sidePath=path([0,[-.24,.773,0]],[.105,[-.274,.736,-.024]],[.284,[-.125,.757,.007]],
  [.429,[.014,.709,.021]],[.598,[.203,.764,.016]],[.762,[.282,.733,.01]],[.926,[.24,.773,0]])
const sidestep:Action=t=>{
  const [x,y,z]=sidePath(t)
  const push=pulse(t,.084,.336,.565),brake=pulse(t,.518,.728,.94)
  const box=load([x,y,z],[2*push,-4*push+2*brake,3*push-3.7*brake])
  return {...box,actor:s=>{
    const u=t+.014*s
    const p=body(x-s*.852+.016*s*push,y+.058,z-.081,5+8*push,14+7*brake,
      -3*s-9*push+8*brake,6*push-5*brake)
    p.head=[-8+6*brake,12+28*pulse(t,0,.166,.73),3*s]
    for(const side of sides){
      const h=sign(side), k=h>0?ease(u,.131,.415):ease(u,.449,.766)
      const arc=Math.sin(Math.PI*k)
      step(p,side,-s*.852+.128*h-.24+.48*k,.065*h+.052*arc,8*h+9*arc,.108*arc,-6*arc,.04)
    }
    balance(p,s,-8-14*push,18+31*(s>0?push:brake),27+19*brake)
    return grasp(p,s,box)
  }}
}

const duck:Action=t=>{
  const low=ease(t,.094,.384)*(1-ease(t,.614,.884))
  const sink=pulse(t,.279,.383,.503), rise=pulse(t,.704,.856,.958)
  const advance=ease(t,.312,.694)
  const box=load([.034*wave(t*2)*low,.785-.382*low-.038*sink+.03*rise,-.08+.265*advance],
    [4*low-3*sink,-2*low,1.6*wave(t*2)*low])
  return {...box,actor:s=>{
    const u=t+(s<0?-.024:0)
    const p=body(-s*.874+.033*wave(t*2)*low,.851-.355*low-.024*sink+.022*rise,
      -.149-.095*low+.265*advance,0,12+38*low-5*rise,-4*s,3*s*low)
    p.head=[-8+2*low-16*pulse(t,0,.094,.257),s*(4+19*low),-6*s*low]
    for(const side of sides){
      const h=sign(side)
      const k=h>0?ease(u,.298,.487):ease(u,.505,.715)
      const arc=Math.sin(Math.PI*k)
      step(p,side,-s*.874+h*.146,-.113+.041*h+.265*k,h*9,.057*arc,10*arc,.045)
    }
    balance(p,s,-4-30*low+9*s*wave(2*t)*low,21+17*low,31+41*low)
    return grasp(p,s,box)
  }}
}

// Operators walk in opposite directions on two arcs. Each boot has a
// discrete landing azimuth so the soles stay fixed through the pivot.
const cornerAngle=path([0,[0,.782,0]],[.075,[0,.743,0]],[.242,[11,.711,1]],
  [.425,[34,.718,-1]],[.606,[56,.72,1]],[.787,[79,.718,-1]],[.942,[90,.782,0]])
const corner:Action=t=>{
  const [yaw,y,sway]=cornerAngle(t), turn=ease(t,.025,.22)*(1-ease(t,.788,.979))
  const f=rad(yaw)
  const box=load([.039*Math.sin(f),y,.039*Math.cos(f)],[0,yaw,1.7*sway])
  return {...box,actor:s=>{
    const x=-s*.764-.031*sway
    const p=body(x*Math.cos(f)-.052*Math.sin(f),y+.053-.018*sway*sway,
      -x*Math.sin(f)-.052*Math.cos(f),yaw,12+4*turn,-4*s+4*sway,6*turn)
    p.head=[-6+4*turn,27*turn+5*s,0]
    for(const side of sides){
      const h=sign(side)
      let angle=0, lift=0
      for(let i=h>0?0:1;i<5;i+=2){
        const u=ease(t,.061+.18*i,.237+.18*i)
        angle=mix(angle,Math.min(90,(i+1)*22.5),u)
        lift+=Math.sin(Math.PI*u)
      }
      const a=rad(angle),r=-s*.764+.15*h+.016*lift*h
      step(p,side,r*Math.cos(a)-.052*Math.sin(a),-r*Math.sin(a)-.052*Math.cos(a),
        angle+h*8,.103*lift,7*s*lift,.04)
    }
    balance(p,s,-3-19*sway,19+14*turn,28+9*turn)
    return grasp(p,s,box)
  }}
}

const crossing=path([0,[-.391,.774,0]],[.13,[-.424,.725,-.067]],[.288,[-.273,.82,-.084]],
  [.442,[-.05,.758,-.034]],[.534,[.025,.713,.004]],[.682,[.206,.78,.061]],
  [.78,[.311,.807,.079]],[.91,[.365,.74,.028]],[1,[.361,.775,0]])
const obstacle:Action=t=>{
  const [z,y,x]=crossing(t)
  const box=load([x,y,z+.091])
  return {...box,actor:s=>{
    const u=t+.009*s
    const front=ease(u,.136,.515), back=ease(u,.553,.92)
    const a=Math.sin(Math.PI*front), b=Math.sin(Math.PI*back)
    const p=body(-s*.804+x,y+.053,z,5*(a-b),12+6*b,-3*s+5*(a-b),-9*a+10*b)
    p.head=[8+7*a-14*back,11*s+6*b,0]
    step(p,'L',-s*.804+.151+.032*a,mix(-.303,.413,front),8,.379*a,-12*a,.08)
    step(p,'R',-s*.804-.151-.032*b,mix(-.446,.284,back),-8,.353*b,15*b,.08)
    balance(p,s,-7+s*21*(a-b),19+35*(a+b),27+11*b)
    return grasp(p,s,box)
  }}
}

const lurch=path([0,[0,.781,-.123]],[.119,[.03,.798,-.047]],[.232,[.015,.752,.028]],
  [.314,[-.053,.62,.108]],[.426,[-.083,.516,.191]],[.495,[-.073,.557,.201]],
  [.609,[-.046,.617,.152]],[.757,[.025,.798,.166]],[.861,[.016,.749,.137]],[1,[0,.778,.145]])
const cant=path([0,[0,0,0]],[.214,[1,2,-1]],[.348,[-5,9,12]],[.421,[-8,12,16]],
  [.513,[-4,9,11]],[.695,[3,-1,2]],[.77,[-2,-3,-3]],[.918,[0,0,0]])
const stumble:Action=t=>{
  const [x,y,z]=lurch(t),angles=cant(t)
  const box=load([x,y,z],angles)
  return {...box,actor:s=>{
    const bad=s>0
    const shock=bad?pulse(t,.205,.401,.76):pulse(t,.261,.483,.78)
    const catchStep=bad?ease(t,.305,.473):ease(t,.332,.546)
    const gather=ease(t,.61,.851),trip=ease(t,.024,.222)
    const p=body(-s*.832+x*.65,y+.062-.084*s*shock,z-.103+(bad?.026:-.062)*shock,
      s*8*shock,12+(bad?34:16)*shock,-3*s-(bad?5:-6)*shock,s*13*shock)
    p.head=[-7+(bad?-6:14)*shock,s*(7+34*shock),5*shock]
    step(p,'L',-s*.832+.15-.093*trip+.093*gather,-.117+.085*trip+.322*gather,9,
      .089*Math.sin(trip*Math.PI)+.113*Math.sin(Math.PI*gather),-9*Math.sin(trip*Math.PI),.07)
    step(p,'R',-s*.832-.153-.085*catchStep,-.259+.581*catchStep, -8,
      .136*Math.sin(Math.PI*catchStep),14*Math.sin(Math.PI*catchStep),.085)
    balance(p,s,-11+(bad?-37:29)*shock,19+(bad?62:44)*shock,28-13*shock)
    return grasp(p,s,box,false,1,.115-.28*shock)
  }}
}

const putDown:Action=t=>{
  // Start at the exact final stance of pickup, before a small reset.
  const ready=ease(t,0,.197),brace=pulse(t,.018,.122,.26)
  const down=ease(t,.197,.646),release=ease(t,.74,.941)
  const box=load([-.025*brace,.235+.614*(1-down)+.034*brace,-.041*ready*(1-down)],
    [-2*brace,3*ready*(1-down),-1.4*brace])
  return {...box,actor:s=>{
    const rest=ease(t,s>0?.734:.743,s>0?.909:.933)
    const bend=down*(1-release),pause=pulse(t,.573,.657,.764)
    const p=body(-s*(.867+.006*ready+.071*bend+.135*release),.874-.005*ready-.462*bend-.022*pause+.025*brace,
      (-.027+.002*ready)*s-.042*ready*(1-down),90*s,9+2*ready+39*bend+6*pause,3*s*pause,-15*s*release)
    p.head=[-2+11*ready-17*bend-16*release,(-11+2*ready+32*release)*s,-3*s*(1-ready)+3*pause]
    for(const side of sides){
      const h=sign(side)
      const k=h*s>0?ease(t,.777,.975):0
      step(p,side,-s*(.902+.207*k)+h*.025,-s*h*.29,90*s+27*h-31*s*k,
        .108*Math.sin(Math.PI*k),9*Math.sin(Math.PI*k),.425)
    }
    return grasp(p,s,box,true,1-rest)
  }}
}

function cargo(index:number,duration:number,loop:boolean,solve:Action,yaw:number,pitch:number,focus:V):Motion{
  return mission('cargo',index,duration,loop,t=>solve(t).actor(1),{
    partner:{role:'동료',sample:t=>solve(t).actor(-1)},
    prop:{id:index===5?'cargo-step':'cargo',create:index===5?()=>withThreshold(createCargo(),'step'):createCargo,
      tracks:[{name:'CargoBox',
      position:t=>solve(t).position, rotation:t=>solve(t).rotation}]},
    yaw,pitch,height:2.12,focus,
  })
}

const clips:Motion[]=[
  cargo(0,2.36,false,pickup,-24,14,[0,.81,0]),
  cargo(1,1.34,true,walking,28,9,[0,.88,0]),
  cargo(2,1.98,false,sidestep,-15,12,[0,.86,0]),
  cargo(3,2.56,false,duck,35,8,[0,.8,0]),
  cargo(4,2.94,false,corner,41,24,[0,.86,0]),
  cargo(5,2.37,false,obstacle,-36,11,[0,.85,0]),
  cargo(6,2.16,false,stumble,-24,11,[0,.82,.05]),
  cargo(7,2.58,false,putDown,22,13,[0,.82,0]),
]
export default clips
