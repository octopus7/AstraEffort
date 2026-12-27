import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, wave } from '../pose'
import type { Motion, Pose, PropTrack, V } from '../types'
import { mission } from './mission'
import { createStretcher } from './stretcherProp'
import { crossing } from './threshold'

type Side = 'L' | 'R'
const sides = ['L','R'] as const
const sideSign = (side: Side) => side === 'L' ? 1 : -1
const degree = 180 / Math.PI
const radius = .095, axle = .785, halfTrack = .265
const circumference = Math.PI * 2 * radius
const bendRadius = .84
const bed = .83
const vec = (x:number,y:number,z:number) => new Vector3(x,y,z)
const spin = ([x,y,z]: V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const angles = (q:Quaternion): V => {
  const a=new Euler().setFromQuaternion(q,'YXZ')
  return [a.x*degree,a.y*degree,a.z*degree]
}
const smooth = (x:number) => x*x*(3-2*x)
const ramp = (t:number,a:number,b:number) => smooth(clamp((t-a)/(b-a)))
const pulse = (t:number,a:number,b:number,c:number) => ramp(t,a,b)*(1-ramp(t,b,c))
const fraction = (t:number) => t-Math.floor(t)
const mix = (a:number,b:number,t:number) => a+(b-a)*t

// Uniform cruising section with short constant-acceleration ramps at each
// end. The same travelled distance drives wheel spin and foot placements.
function travel(t:number) {
  const x=clamp(t), edge=.147
  if(x<edge) return .5*x*x/edge/(1-edge)
  if(x>1-edge) return 1-.5*(1-x)**2/edge/(1-edge)
  return (x-edge*.5)/(1-edge)
}

interface Take {
  id:number; duration:number; start:number; end:number; steps:number
  length:number; stern:number; width:number; first:Side
  yaw:number; pitch:number; focus:V; height:number
}

// The two treadmill cycles each travel an integer number of revolutions.
// Non-looping takes carry both actors in world space.
const takes:Take[]=[
  {id:0,duration:3.42,start:.548,end:1,steps:3,length:.758,stern:-1.59,width:.139,first:'L',
    yaw:-66,pitch:15,focus:[0,.837,-.027],height:2.45},
  {id:1,duration:1.09,start:0,end:1,steps:2,length:2*circumference,stern:-1.624,width:.119,first:'L',
    yaw:66,pitch:14,focus:[0,.848,.008],height:2.4},
  {id:2,duration:.706,start:0,end:1,steps:2,length:3*circumference,stern:-1.681,width:.094,first:'L',
    yaw:-72,pitch:12,focus:[0,.84,.008],height:2.42},
  {id:3,duration:3.58,start:.136,end:.856,steps:6,length:rad(48)*bendRadius,stern:-1.599,width:.222,first:'R',
    yaw:-54,pitch:28,focus:[.033,.821,0],height:2.53},
  {id:4,duration:3.25,start:.164,end:.821,steps:4,length:.927,stern:-1.561,width:.244,first:'L',
    yaw:41,pitch:23,focus:[0,.82,.022],height:2.5},
  {id:5,duration:2.59,start:0,end:1,steps:5,length:1.31,stern:-1.611,width:.132,first:'R',
    yaw:-68,pitch:11,focus:[0,.852,.022],height:2.42},
  {id:6,duration:2.72,start:.134,end:.757,steps:3,length:-.889,stern:-1.564,width:.154,first:'R',
    yaw:61,pitch:18,focus:[0,.821,-.038],height:2.47},
  {id:7,duration:3.92,start:0,end:.239,steps:2,length:.443,stern:-1.535,width:.169,first:'L',
    yaw:62,pitch:22,focus:[0,.788,-.058],height:2.45},
]
const looped = (m:Take)=>m.id===1||m.id===2
const beat = (m:Take,t:number) => clamp((t-m.start)/(m.end-m.start))

interface Path { x:number; z:number; yaw:number }
function course(m:Take,u:number):Path {
  const f=travel(u), d=(f-.5)*m.length
  if(m.id===3) {
    const heading=d/bendRadius
    return {x:bendRadius*(1-Math.cos(heading)),z:.27+bendRadius*Math.sin(heading),yaw:heading*degree}
  }
  if(m.id===4) return {x:d,z:.279,yaw:0}
  return {x:0,z:.284+(looped(m)?0:d),yaw:0}
}

function onCourse(c:Path,x:number,y:number,z:number):V {
  const a=rad(c.yaw),si=Math.sin(a),co=Math.cos(a)
  return [c.x+x*co+z*si,y,c.z+z*co-x*si]
}

// The threshold lifts only the leading axle: rotate the chassis about the
// rear wheel centres and compensate its origin to keep the rear tires down.
function bump(m:Take,t:number) {
  return m.id===5 ? -5.2*pulse(t,.274,.342,.437)-1.12*pulse(t,.442,.487,.567) : 0
}

function frame(m:Take,t:number) {
  const c=course(m,beat(m,t)),pitch=bump(m,t),a=rad(pitch)
  const position=onCourse(c,0,radius*(1-Math.cos(a))-axle*Math.sin(a),
    axle*(Math.cos(a)-1)-radius*Math.sin(a))
  const rotation:V=[pitch,c.yaw,0]
  return {position,rotation}
}
function transform(m:Take,t:number) {
  const {position,rotation}=frame(m,t)
  const q=spin(rotation), offset=new Vector3(...position)
  return {
    point:(p:V)=>new Vector3(...p).applyQuaternion(q).add(offset),
    orient:(v:V)=>angles(q.clone().multiply(spin(v))),
  }
}

function brake(m:Take,t:number) {
  if(m.id===0) return mix(-16,28,ramp(t,.342,.492))
  if(m.id===6) return mix(28,-16,ramp(t,.674,.808))
  if(m.id===7) return mix(28,-16,ramp(t,.303,.419))
  return 28
}
function tracks(m:Take):PropTrack[] {
  const list:PropTrack[]=[
    {name:'stretcher',position:t=>frame(m,t).position,rotation:t=>frame(m,t).rotation},
    {name:'stretcherBrake',rotation:t=>[brake(m,t),0,0]},
  ]
  for(const end of ['F','R'] as const) for(const side of sides) {
    const x=sideSign(side)*halfTrack,z=end==='F'?axle:-axle
    // About the turn centre, each wheel has its own tangent and radius.
    const heading=m.id===3 ? degree*Math.atan2(z,bendRadius-x) : m.id===4 ? 90 : 0
    const distance=m.id===3 ? m.length*Math.hypot(bendRadius-x,z)/bendRadius : m.length
    list.push({
      name:'stretcherCaster'+end+side,
      rotation:t=>[0,heading*ramp(t,.019,m.start)*(1-ramp(t,m.end,.983)),0],
    },{
      name:'stretcherWheel'+end+side,
      rotation:t=>[degree*distance*(looped(m)?t:travel(beat(m,t)))/radius-bump(m,t),0,0],
    })
  }
  return list
}

// Forward kinematics just through the shoulder line. The head and both
// handles are sampled at this instant, so reverse scrubbing needs no history.
function upper(p:Pose) {
  const q=spin(p.root!)
  const origin=new Vector3(...p.move!).add(vec(0,.96,0))
  origin.add(vec(0,.12,0).applyQuaternion(q))
  q.multiply(spin(p.spine!))
  origin.add(vec(0,.18,0).applyQuaternion(q))
  q.multiply(spin(p.chest!))
  return {origin,q}
}
function hand(p:Pose,side:Side,target:Vector3,pole:V,twist:number) {
  const {origin,q}=upper(p)
  const axis=target.clone().sub(origin).applyQuaternion(q.invert())
    .sub(vec(.205*sideSign(side),.20,0))
  const d=Math.min(.638,Math.max(.053,axis.length()))
  axis.normalize()
  const x=axis.clone().cross(new Vector3(...pole)).normalize()
  const elbow=x.clone().cross(axis)
  const c=(.30**2+d*d-.34**2)/(.60*d)
  const up=axis.multiplyScalar(-c).addScaledVector(elbow,-Math.sqrt(1-c*c))
  p[`upperArm${side}`]=angles(new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(x,up,x.clone().cross(up))))
  p[`forearm${side}`]=[-degree*Math.acos((d*d-.3**2-.34**2)/(.6*.34)),0,0]
  p[`hand${side}`]=[0,twist,0]
}

function patient(m:Take,t:number):Pose {
  const cart=transform(m,t)
  const breath=wave(t,.096)
  const tremor=m.id===2 ? .6*wave(2*t,-.145) : m.id===1 ? .18*wave(2*t,-.127) : 0
  const jolt=m.id===5 ? pulse(t,.304,.378,.448)-.45*pulse(t,.444,.501,.59) : 0
  const answer=m.id===7 ? pulse(t,.625,.809,.986) : 0
  const sway=m.id===3 ? pulse(t,.136,.54,.91) : m.id===4 ? pulse(t,.23,.59,.886) : 0
  const look=m.id===6 ? pulse(t,.637,.835,1) : m.id===0 ? ramp(t,.27,.68) : 0
  const settle=m.id===6 ? pulse(t,.69,.781,.938) : m.id===7 ? pulse(t,.144,.245,.337) : 0
  const lift=1.28+.91*breath+.29*tremor+1.2*Math.abs(jolt)+.37*settle
  // A shallow pelvic tilt lets the belt and vest share the mattress load.
  const hips=cart.point([0,bed+.118,-.024])
  const p:Pose={
    move:[hips.x,hips.y-.96,hips.z], root:cart.orient([-88,0,0]),
    spine:[lift*.43-.74,0,0], chest:[lift*.57-1.26,.7*sway,0],
    neck:[.85+breath*.65+2*tremor+7*jolt+4*answer,2*breath-5*sway,0],
    head:[1.6+1.3*breath+2*tremor+5*jolt+9*answer+6*settle,
      -9+4*breath-8*sway+22*answer+11*look+4*jolt,2*wave(t,.28)+2*sway],
  }
  for(const side of sides) {
    const s=sideSign(side)
    const motion=wave(t,s*.176)
    const pitch=-71+s*4+1.7*motion+3*jolt+s*tremor
    const height=.08*Math.cos(rad(pitch))-.072*Math.sin(rad(pitch))
    const reflex=side==='L' ? .013*Math.max(0,jolt) : .008*answer
    p[`ankle${side}`]=cart.point([s*.126,bed+height+reflex,.837-.005*motion-.012*answer]).toArray()
    p[`foot${side}`]=cart.orient([pitch,5*s,0])
    p[`pole${side}`]=cart.point([s*.252,bed+.76,.435]).toArray()
    // Fold the hands at different positions along the vest. The lower hand
    // tightens after a bump and lifts in delayed response to the rescuer.
    const target:V=side==='L'
      ? [-.027,bed+.305+.009*breath+.019*answer+.021*jolt,-.178+.013*motion]
      : [.038,bed+.311+.009*breath+.016*settle+.023*Math.abs(jolt),-.322-.008*motion]
    hand(p,side,cart.point(target),[s*.36,-1,-.36],-23*s)
  }
  return p
}

// The helper reaches the left side of the helmet, not a static marker at
// the head end. This contact follows the patient's delayed nod.
function helmet(m:Take,t:number) {
  const p=patient(m,t),{origin,q}=upper(p)
  origin.add(vec(0,.26,0).applyQuaternion(q))
  q.multiply(spin(p.neck!))
  origin.add(vec(0,.09,0).applyQuaternion(q))
  return origin.add(vec(.132,.126,.03).applyQuaternion(q.multiply(spin(p.head!))))
}

// x and z describe a boot at zero pitch. Rotate about the point of the
// actual sole that remains in contact (heel strike or toe push-off).
function foot(p:Pose,side:Side,x:number,z:number,yaw:number,pitch:number,lift:number) {
  const h=rad(yaw),a=rad(pitch),edge=pitch<0 ? -.072 : .156
  const roll=.08*Math.sin(a)+edge*(1-Math.cos(a))
  p[`ankle${side}`]=[x+roll*Math.sin(h),.08*Math.cos(a)+edge*Math.sin(a)+lift,z+roll*Math.cos(h)]
  p[`foot${side}`]=[pitch,yaw,0]
}

function continuousStep(m:Take,p:Pose,side:Side,t:number,c:Path) {
  const s=sideSign(side), f=fraction(t+(s>0?0:.5))
  const run=m.id===2, duty=run ? .344 : .61
  const swing=clamp((f-duty)/(1-duty)), arc=Math.sin(Math.PI*swing)**2
  const advance=(smooth(swing)-f)*m.length
  const x=s*(m.width+(run ? .026 : .018)*arc)
  const z=m.stern+(run ? .231 : .307)+advance
  // The jog has a short double flight and a high, trailing heel. Walking
  // has a longer double support and a distinct heel-to-toe transfer.
  const pitch=run
    ? 42*ramp(f,.199,.344)+28*ramp(f,.344,.472)-77*ramp(f,.487,.836)+7*ramp(f,.853,1)
    : -10+10*ramp(f,0,.107)+35*ramp(f,.414,.61)+9*ramp(f,.61,.675)-54*ramp(f,.675,.953)
  const lift=run ? .196*arc+.089*pulse(f,.344,.501,.759) : .069*arc
  foot(p,side,c.x+x,c.z+z,s*(run?4:7),pitch,lift)
}

// A plant on the turning take stores its own world yaw as well as position.
// The chassis follows the shorter inside arc while the rescuer circles it.
function placedStep(m:Take,p:Pose,side:Side,b:number) {
  const s=sideSign(side), lateral=m.id===3||m.id===4
  const point=(phase:number)=>{
    const c=course(m,phase)
    const [x,,z]=onCourse(c,s*m.width,0,m.stern+s*(lateral ? .065 : .047))
    return {x,z,yaw:c.yaw+s*(lateral ? 13 : 9)}
  }
  let from=point(0)
  for(let n=side===m.first?0:1;n<m.steps;n+=2) {
    const to=point(n>=m.steps-2 ? 1 : (n+1.46)/m.steps)
    if(b>=n+.962) { from=to; continue }
    const k=clamp((b-n-.038)/.924), u=smooth(k), lift=Math.sin(Math.PI*k)**2
    const h=m.id===6 ? -1 : 1
    const tip=lateral ? 4*lift : h*23*wave(k)*Math.sin(Math.PI*k)
    const sweep=s*(lateral ? .015 : .02)*lift
    foot(p,side,mix(from.x,to.x,u)+sweep,mix(from.z,to.z,u),
      mix(from.yaw,to.yaw,u),tip,(lateral ? .091 : .111)*lift)
    return
  }
  foot(p,side,from.x,from.z,from.yaw,0,0)
}

function rescuer(m:Take,t:number):Pose {
  const id=m.id, u=beat(m,t), c=course(m,u)
  const b=u*m.steps
  const load=looped(m)?1:ramp(u,0,.093)*(1-ramp(u,.914,1))
  const sway=sideSign(m.first)*wave(b*.5)*load, bounce=wave(b,.065)*load
  const twist=sideSign(m.first)*wave(b*.5,.22)*load
  let x=-.04*sway,y=.854-.018*bounce,z=m.stern
  let lean=11+1.3*bounce,turn=-2*twist,bank=2*sway
  let gaze=7+wave(b,.15),look=3*twist
  let checking=0
  switch(id) {
    case 0: {
      const approach=ramp(t,.012,.256), release=pulse(t,.238,.407,.561), push=pulse(t,.46,.621,.898)
      z-=.137*(1-approach)
      y+=.035*(1-approach)-.063*release-.044*push
      x-=.061*release
      lean=4+12*approach+9*release+11*push-5*ramp(t,.695,.986)
      turn-=8*release
      bank+=6*release
      gaze=22+11*release-28*ramp(t,.41,.586)
      look=-16*release
      break
    }
    case 1:
      x=.037*wave(t,-.04)
      y=.875+.018*wave(2*t,-.346)
      z+=.011*wave(2*t,.34)
      lean=12+1.62*wave(2*t,.028)
      turn=4*wave(t,.175)
      bank=-1.5*wave(t)
      gaze=5+6*wave(t,.114)
      look=7*wave(t,.275)
      break
    case 2:
      x=.032*wave(t,.019)
      y=.844-.038*wave(2*t,-.092)
      z+=.02*wave(2*t,-.132)
      lean=26+3.2*wave(2*t,.211)
      turn=7*wave(t,.205)
      bank=-4*wave(t,.051)
      gaze=-1.4+2*wave(2*t,-.056)
      look=3.5*wave(t,.285)
      break
    case 3: {
      const steer=ramp(t,.063,.25)*(1-ramp(t,.744,.956))
      x-=.051*steer
      y-=.067*steer
      lean+=7*steer
      turn+=9*steer
      bank-=6*steer
      look=35*pulse(t,0,.238,.831)-9*pulse(t,.67,.878,1)
      gaze=9+11*pulse(t,.578,.813,.97)
      break
    }
    case 4: {
      const drive=pulse(t,.091,.292,.475)+pulse(t,.447,.621,.804)
      x+=.052*drive-.031*pulse(t,.745,.844,.984)
      y-=.048*load+.032*drive
      turn+=11*drive
      bank-=9*drive
      lean+=4*load
      look=41*ramp(t,.031,.218)*(1-ramp(t,.682,.902))
      gaze=15+5*wave(t,.31)
      break
    }
    case 5: {
      const strike=pulse(t,.27,.343,.432), recoil=pulse(t,.387,.477,.596), brace=pulse(t,.52,.635,.859)
      y-=.113*strike+.053*brace
      z+=.058*strike-.029*recoil
      x-=.043*strike
      lean+=16*strike-8*recoil+12*brace
      turn-=8*strike-6*recoil
      bank+=6*strike-5*recoil
      gaze=9+19*strike+15*brace
      look=-11*recoil
      break
    }
    case 6: {
      const pull=ramp(t,.032,.206)*(1-ramp(t,.647,.787)), stop=pulse(t,.642,.776,.943)
      y-=.051*pull+.06*stop
      z+=.051*pull
      lean=12-14*pull+12*stop
      turn-=11*pull
      bank+=5*stop
      look=-52*pulse(t,.052,.324,.613)-12*stop
      gaze=7+16*stop
      break
    }
    case 7: {
      const lock=pulse(t,.214,.356,.482)
      checking=ramp(t,.442,.636)*(1-ramp(t,.843,.996))
      const nod=pulse(t,.632,.714,.81)
      y-=.044*lock+.071*checking+.017*nod
      z+=.085*checking
      x+=.074*checking-.04*lock
      lean+=11*lock+43*checking+4*nod
      turn-=6*checking+8*lock
      bank+=4*lock-6*checking
      gaze=10+15*lock+28*checking+6*nod
      look=-21*lock-6*checking
      break
    }
  }
  const hips=onCourse(c,x,y,z)
  const p:Pose={
    move:[hips[0],hips[1]-.96,hips[2]],
    root:[lean*.29,c.yaw-5*twist,-2*sway],
    spine:[lean*.31,turn*.42+3*twist,bank*.44+2*sway],
    chest:[lean*.4,turn*.58+2*twist,bank*.56],
    neck:[(gaze-lean)*.45,(look-turn)*.42,-bank*.31],
    head:[(gaze-lean)*.55,(look-turn)*.58,-bank*.54],
  }
  const cart=transform(m,t)
  for(const side of sides) {
    const s=sideSign(side)
    if(looped(m)) continuousStep(m,p,side,t,c)
    else placedStep(m,p,side,b)
    p[`pole${side}`]=onCourse(c,x+s*(m.width+.092),.46,z+.83)
    const grip=cart.point([.27*s,.95,-1.155])
    if(id===0) {
      const take=side==='L'?ramp(t,.021,.211):ramp(t,.059,.246)
      const free=new Vector3(...onCourse(c,x+.266*s,y-.035,z+.145))
      grip.lerp(free,1-take)
      grip.y+=.106*Math.sin(Math.PI*take)
    }
    if(id===7&&side==='L') {
      const reach=ramp(t,.49,.667)*(1-ramp(t,.859,.979))
      grip.lerp(helmet(m,t),reach)
      grip.y+=.137*Math.sin(Math.PI*reach)
    }
    const squeeze=side==='R' ? (brake(m,t)+16)/44 : 0
    hand(p,side,grip,[.62*s,-.71,-1],s*(27+16*squeeze+13*checking))
  }
  return p
}

const stretcher:Motion[]=takes.map(m=>mission('stretcher',m.id,m.duration,looped(m),t=>rescuer(m,t),{
  partner:{role:'부상자',sample:t=>patient(m,t)},
  prop:{id:m.id===5?'stretcher-bump':'stretcher',
    create:m.id===5?()=>crossing(createStretcher(),'bump'):createStretcher,tracks:tracks(m)},
  yaw:m.yaw,pitch:m.pitch,focus:m.focus,height:m.height,
}))
export default stretcher
