import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'

type Side = 'L' | 'R'
type Pair = (t:number) => [Pose,Pose]
const sides = ['L','R'] as const
const sign = (side:Side) => side==='L' ? 1 : -1
const vector = (p:V) => new Vector3(...p)
const rotation = ([x,y,z]:V=[0,0,0]) =>
  new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const ease = (t:number, a:number, b:number) => {
  const u = clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}

/** Arm anchors live on the other actor. Compose the torso chain directly
 * so the same function can be sampled in either order at arbitrary times. */
function torso(p:Pose) {
  const q = rotation(p.root)
  const pos = vector(p.move!)
  pos.y += .96
  pos.add(new Vector3(0,.12,0).applyQuaternion(q))
  q.multiply(rotation(p.spine))
  pos.add(new Vector3(0,.18,0).applyQuaternion(q))
  q.multiply(rotation(p.chest))
  const world = (x:number,y:number,z:number) => new Vector3(x,y,z).applyQuaternion(q).add(pos)
  const inverse = q.clone().invert()
  function reach(side:Side, target:Vector3, elbow:V) {
    const axis = target.clone().sub(world(.205*sign(side),.2,0)).applyQuaternion(inverse)
    const d = Math.min(.639, Math.max(.075,axis.length()))
    axis.normalize()
    const x = axis.clone().cross(vector(elbow).applyQuaternion(inverse)).normalize()
    const bend = x.clone().cross(axis)
    const c = (.3**2+d*d-.34**2)/(.6*d)
    const y = axis.multiplyScalar(-c).addScaledVector(bend,-Math.sqrt(1-c*c))
    const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y)),'YXZ')
    p[`upperArm${side}`] = [e.x/rad(1),e.y/rad(1),e.z/rad(1)]
    p[`forearm${side}`] = [-Math.acos((d*d-.3**2-.34**2)/(.6*.34))/rad(1),0,0]
  }
  return {world,reach}
}

// One shared floor speed, separate toe-offs. The support interval is linear
// and the recovery changes direction without a velocity discontinuity.
function stride(p:Pose,t:number,x:number,z:number,period:number,limp=false) {
  for(const side of sides) {
    const s = sign(side)
    const u = (t+(s>0 ? 0 : .5))%1
    const injured = limp && s<0
    const stance = injured ? .45 : limp ? .68 : .61
    const v = clamp((u-stance)/(1-stance))
    const swing = Math.sin(Math.PI*v)**2
    const pitch = (17-26*v)*swing + (injured ? 15+4*wave(t,.11) : 0)
    const lift = (injured ? .027 : .092)*swing
    const pivot = pitch<0 ? -.072 : .156
    const yaw = s*(injured ? 19 : 8)
    const y = .08*Math.cos(rad(pitch))+pivot*Math.sin(rad(pitch))
    const roll = pivot*(1-Math.cos(rad(pitch)))+.08*Math.sin(rad(pitch))
    const depth = (stance/2-u+v*v*(3-2*v))*period
    p[`ankle${side}`] = [x+s*(.145+.012*swing)+roll*Math.sin(rad(yaw)),y+lift,
      z+depth+roll*Math.cos(rad(yaw))]
    p[`foot${side}`] = [pitch,yaw,0]
    p[`pole${side}`] = [x+s*.31,.5,z+.9]
  }
}

// The carrier wraps the inside arm around the belt. The casualty leans
// into the carrier, one elbow hooked across the far shoulder.
const escort:Pair = t => {
  const sway=wave(t,-.05), load=wave(2*t,-.31), drag=wave(t,.16)
  const a:Pose = {
    move:[-.258+.036*sway,-.183+.017*load,.017+.011*drag],
    root:[2,4*drag,-1], spine:[6,3-3*drag,-5], chest:[9,5-4*drag,-7],
    neck:[16,6+5*sway,-1], head:[-16+3*load,7+12*sway,-4],
    upperArmR:[3-19*drag,4,-24-3*sway], forearmR:[-34-11*drag,0,0], handR:[3,18,0],
  }
  const b:Pose = {
    move:[.26+.035*sway,-.079+.015*load+.018*sway,-.098+.014*drag],
    root:[3,3*drag,-2], spine:[6,-3*drag,4], chest:[10,-2*drag,6],
    neck:[8,-7,4], head:[12+5*drag,-6-6*sway,2],
    handL:[2,-12,-4],
  }
  stride(a,t,-.258,.017,.625)
  stride(b,t,.26,-.098,.625,true)
  const lead=torso(a), ally=torso(b)
  lead.reach('L',ally.world(.037,-.106,-.133),[-.45,-.17,-1])
  ally.reach('R',lead.world(-.233,.295,.055),[-.43,.48,-1])
  ally.reach('L',ally.world(.017,-.042+.01*load,.177),[1,-1,.17])
  return [a,b]
}

// Hand-up. Keep the two footprints on either side of the centre line while
// the seated actor rocks over their own feet before straightening the knees.
const puller = track([
  [0,{move:[-.215,-.073,-.413],root:[0,4,0],chest:[12,-7,0],head:[10,12,-4],
    upperArmR:[-2,-10,-14],forearmR:[-28,0,0]}],
  [.115,{move:[-.202,-.174,-.346],chest:[23,-9,-5],head:[8,14,3],upperArmR:[9,-7,-21]}],
  [.25,{move:[-.188,-.329,-.307],chest:[38,-19,-8],head:[-9,24,8],
    upperArmR:[21,-9,-28],forearmR:[-14,0,0]}],
  [.36,{move:[-.155,-.411,-.289],chest:[42,-22,-7],head:[-17,34,4],
    upperArmR:[39,-21,-33],forearmR:[-16,0,0]}],
  [.46,{move:[-.187,-.355,-.35],chest:[34,-17,-3],head:[-13,25,4]}],
  [.59,{move:[-.245,-.25,-.492],chest:[11,5,5],head:[3,13,-2],
    upperArmR:[-13,-9,-35],forearmR:[-39,0,0]}],
  [.725,{move:[-.267,-.131,-.54],chest:[-5,18,4],head:[11,1,-3],
    upperArmR:[-23,8,-17],forearmR:[-57,0,0]}],
  [.84,{move:[-.229,-.104,-.437],chest:[9,8,1],head:[-7,8,0]}],
  [1,{move:[-.213,-.084,-.419],chest:[5,4,0],head:[-7,17,0],
    upperArmR:[-4,4,-11],forearmR:[-28,0,0]}],
])
const rising = track([
  [0,{move:[.247,-.830,.801],root:[-21,180,0],chest:[9,0,0],head:[8,14,7]}],
  [.14,{move:[.236,-.832,.784],root:[-17,180,0],chest:[14,3,0],head:[-21,17,8]}],
  [.252,{move:[.221,-.835,.766],root:[-12,180,0],chest:[27,-6,-6],head:[-31,20,5]}],
  [.35,{move:[.226,-.832,.773],root:[-16,180,0],chest:[23,-8,-6],head:[-21,23,4]}],
  [.47,{move:[.211,-.704,.63],root:[-3,180,0],chest:[43,-7,-5],head:[-12,19,0]}],
  [.56,{move:[.208,-.536,.439],root:[8,180,0],chest:[39,-13,-3],head:[-18,18,0]}],
  [.678,{move:[.219,-.284,.304],root:[6,180,0],chest:[25,-6,2],head:[-17,12,2]}],
  [.79,{move:[.232,-.106,.272],root:[1,180,0],chest:[7,4,1],head:[-7,13,-3]}],
  [.887,{move:[.243,-.141,.314],chest:[19,8,1],head:[9,8,5]}],
  [1,{move:[.234,-.095,.332],chest:[10,7,4],head:[-8,19,3]}],
])
function distribute(p:Pose) {
  const [x,y,z]=p.chest!
  p.spine=[.4*x,.4*y,.4*z]
  p.chest=[.6*x,.6*y,.6*z]
}
const helpUp:Pair = t => {
  const a=puller(t), b=rising(t)
  distribute(a)
  distribute(b)
  a.ankleL=[-.106,.08,-.195]; a.ankleR=[-.393,.08,-.647]
  a.footL=[0,6,0]; a.footR=[0,-23,0]
  a.poleL=[-.018,.41,.83]; a.poleR=[-.74,.45,.62]
  b.ankleL=[.112,.08,.379]; b.ankleR=[.431,.08,.154]
  b.footL=[0,194,0]; b.footR=[0,158,0]
  b.poleL=[-.138,.7,-.27]; b.poleR=[.697,.75,-.48]
  const lead=torso(a), ally=torso(b)
  const lock=ease(t,.015,.238)*(1-ease(t,.80,.982))
  const bridge=lead.world(.205,.2,0).lerp(ally.world(.205,.2,0),.5)
  bridge.y -= .135+.129*ease(t,.47,.763)
  // The gloves touch along a diagonal, avoiding coincident wrists.
  const gap=new Vector3(.014,.026,-.02)
  lead.reach('L',lead.world(.27,-.294,.254).lerp(bridge.clone().add(gap),lock),[.9,-1,-.44])
  ally.reach('L',ally.world(.267,-.186,.332).lerp(bridge.sub(gap),lock),[-.92,-1,.42])
  const lift=ease(t,.323,.604)
  const hand=ally.world(-.373,-.255,.201)
  hand.x += .147*wave(lift*.5)
  hand.y += .104*wave(lift*.5)
  ally.reach('R',new Vector3(.512,.0426,.912).lerp(hand,lift),[1,-.3,.76])
  return [a,b]
}

// The rider's bent legs hang outside the carrier's hips. Anchor each
// supporting hand 46% down the thigh so the lower leg can swing freely.
const piggyback:Pair = t => {
  const sway=wave(t,-.043), load=wave(2*t,-.28), stridePhase=wave(t,.21)
  const a:Pose={
    move:[.052*sway,-.136+.027*load,-.036+.014*wave(2*t,.03)],
    root:[12,5*stridePhase,2*sway],spine:[10+2*load,-3*stridePhase,-3*sway],
    chest:[9+2*load,-5*stridePhase,-3*sway], neck:[0,2*stridePhase,1],
    head:[-21+3*wave(2*t,.13),11*sway,-3*sway],
  }
  stride(a,t,0,-.04,.814)
  const b:Pose={
    move:[.049*sway,.105+.021*load+.008*wave(2*t,-.43),-.276+.011*wave(2*t,.03)],
    root:[18,2*stridePhase,2*sway], spine:[9+load,-2*stridePhase,-3*sway],
    chest:[7+2*load,-4*stridePhase,-4*sway],neck:[-11,7,-9],
    head:[8+4*wave(2*t,-.44),17+7*sway,-9+3*sway],
  }
  const lead=torso(a), ally=torso(b)
  for(const side of sides) {
    const s=sign(side)
    const hip=vector(b.move!).add(new Vector3(.103*s,0,0).applyQuaternion(rotation(b.root)))
    hip.y+=.96
    const direction=new Vector3(s*.70,.07+.04*s*stridePhase,.71).normalize()
    const knee=hip.clone().addScaledVector(direction,.44)
    const ankle=knee.clone().addScaledVector(new Vector3(.082*s,-.87,-.48+.12*s*sway).normalize(),.44)
    b[`ankle${side}`]=ankle.toArray()
    b[`pole${side}`]=knee.toArray()
    b[`foot${side}`]=[36+9*s*sway,11*s,4*s]
    lead.reach(side,hip.lerp(knee,.46).add(new Vector3(.005*s,-.137,-.032)),[s*.18,-1,.5])
    ally.reach(side,lead.world(s*.133,.184,.168),[s*.95,1.25,.44])
  }
  return [a,b]
}

// Lower the partner from behind. The rescuer steps back and sinks onto the
// rear knee as one heel, then the other, slides forward into the sitting pose.
const lowering=track([
  [0,{move:[-.048,-.086,-.471],root:[0,5,0],chest:[11,-2,2],head:[5,12,0],
    ankleR:[-.22,.08,-.602],footR:[0,-16,0],poleR:[-.38,.4,.28]}],
  [.117,{move:[-.075,-.128,-.452],chest:[18,-6,5],head:[8,21,-6]}],
  [.223,{move:[-.016,-.21,-.421],chest:[14,2,-4],head:[6,11,1],
    ankleR:[-.22,.08,-.602],footR:[0,-16,0]}],
  [.337,{move:[.033,-.264,-.438],chest:[22,8,-5],head:[-2,-7,1],
    ankleR:[-.204,.244,-.722],footR:[41,-9,0]}],
  [.479,{move:[-.018,-.332,-.453],root:[0,0,0],chest:[26,7,-2],head:[-6,4,4],
    ankleR:[-.15,.156,-.8052],footR:[90,0,0],poleR:[-.15,.091,-.37]}],
  [.644,{move:[-.047,-.411,-.454],chest:[31,3,0],head:[1,7,2]}],
  [.787,{move:[-.047,-.435,-.44],chest:[37,2,1],head:[-4,9,5]}],
  [.89,{move:[-.047,-.435,-.44],chest:[35,-4,0],head:[-12,18,-2]}],
  [1,{move:[-.047,-.435,-.44],chest:[31,1,0],head:[-7,-6,1]}],
])
const seated=track([
  [0,{move:[.04,-.072,.103],root:[4,-2,0],chest:[11,-4,3],head:[3,1,7]}],
  [.125,{move:[.068,-.162,.131],root:[-2,4,0],chest:[21,5,-9],head:[14,8,-5]}],
  [.225,{move:[.029,-.234,.102],chest:[9,7,3],head:[26,-8,4]}],
  [.326,{move:[.041,-.313,.113],root:[-13,6,-3],chest:[17,2,2],head:[11,-17,1]}],
  [.487,{move:[.046,-.447,.132],root:[-18,2,-4],chest:[16,7,-2],head:[17,-11,-3]}],
  [.646,{move:[.033,-.642,.159],root:[-26,1,0],chest:[18,3,3],head:[16,-18,-6]}],
  [.791,{move:[.033,-.829,.164],root:[-24,0,0],chest:[21,0,0],head:[23,-17,-5]}],
  [.89,{move:[.033,-.829,.164],chest:[33,-4,-2],head:[15,3,3]}],
  [1,{move:[.033,-.829,.164],chest:[24,5,1],head:[-3,-21,8]}],
])
const sit:Pair = t => {
  const a=lowering(t), b=seated(t)
  distribute(a)
  distribute(b)
  a.ankleL=[.206,.08,-.213]; a.footL=[0,15,0]; a.poleL=[.628,.361,.388]
  // The front of the boot drives the final centimetres of the kneel.
  const angle=rad(a.footR![0])
  a.ankleR![1]=Math.max(a.ankleR![1],.08*Math.cos(angle)+.156*Math.sin(angle))
  const lead=torso(a), ally=torso(b)
  for(const side of sides) {
    const s=sign(side)
    const u=side==='L'?ease(t,.35,.747):ease(t,.496,.879)
    const pitch=side==='L' ? -64*u : -44*u
    const height=.08*Math.cos(rad(pitch))-.072*Math.sin(rad(pitch))
    b[`ankle${side}`]=[.043+s*(.156+.051*u),height,.24+.08*s+(side==='L' ? .657 : .704)*u]
    b[`foot${side}`]=[pitch,s*(11+9*u),0]
    b[`pole${side}`]=[s*.438,.53+.28*u,.934]
    lead.reach(side,ally.world(s*.138,.198,-.141),[s*.88,-1,-.24])
  }
  b.upperArmL=[-5-11*ease(t,.21,.75),-8,13+9*wave(t,.02)]
  b.forearmL=[-19-35*ease(t,.35,.68),0,0]
  b.handL=[10,-13,0]
  const brace=ease(t,.524,.784)
  const palm=new Vector3(-.291,.041+.075*wave(brace*.5),.059)
  ally.reach('R',ally.world(-.312,-.315,.206).lerp(palm,brace),[-1,-.12,-.65])
  return [a,b]
}

function pair(slug:string,title:string,en:string,duration:number,loop:boolean,solve:Pair,
  markers:[number,string][],tags:string[],yaw:number,pitch:number,focus:V):Motion {
  return clip('rescue','none','rescue-'+slug,title,en,duration,loop,t=>solve(t)[0],markers,tags,
    { partner:{role:'부상자',sample:t=>solve(t)[1]}, yaw,pitch,focus })
}

const carry:Motion[]=[
  pair('escort','어깨 부축 걷기','Shoulder Assist',1.58,true,escort,
    [[0,'왼발 착지'],[.29,'체중 지지'],[.5,'오른발 착지'],[.76,'부축']],['동행','부축','보행'],-25,9,[0,.9,0]),
  pair('hand-up','손잡고 일으키기','Pull to Standing',2.86,false,helpUp,
    [[.08,'손 내밀기'],[.238,'손 맞잡기'],[.36,'무게 싣기'],[.59,'당기기'],[.8,'기립']],['구조','기립','도움'],-69,12,[0,.83,.094]),
  pair('piggyback','업고 후송','Piggyback Evacuation',1.26,true,piggyback,
    [[0,'왼발 딛기'],[.27,'들어 올리기'],[.5,'오른발 딛기'],[.78,'균형 잡기']],['구조','운반','보행'],56,9,[0,.92,-.06]),
  pair('lower','받쳐 앉히기','Supported Sit Down',3.05,false,sit,
    [[.125,'휘청임'],[.223,'등 받치기'],[.479,'무릎 굽히기'],[.791,'착석'],[.94,'안정']],['구조','착석','부축'],-62,13,[0,.82,.075]),
]
export default carry
