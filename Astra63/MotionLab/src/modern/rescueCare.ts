import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import { createRig, type Rig } from '../rig'
import type { Joint, Motion, Pose, V } from '../types'
import { clip } from './common'

type Side = 'L' | 'R'
const degree = 180 / Math.PI
const ease = (t:number, start:number, end:number) => {
  const x = clamp((t-start)/(end-start))
  return x*x*(3-2*x)
}
const hit = (t:number, a:number, b:number, c:number) => ease(t,a,b)*(1-ease(t,b,c))
const vector = (x:number,y:number,z:number) => new Vector3(x,y,z)
const angles = (e:Euler):V => [e.x*degree,e.y*degree,e.z*degree]

// The second performance drives the first. Use two local FK probes so even
// a backward seek recomputes contact from the current pair of poses alone.
let helper: Rig | undefined
let buddy: Rig | undefined
function contact(p:Pose, other:Pose) {
  const a = helper ??= createRig()
  const b = buddy ??= createRig()
  a.apply(p)
  b.apply(other)
  const inverse = a.bones.chest.matrixWorld.clone().invert()
  function at(joint:Joint,x=0,y=0,z=0) {
    return vector(x,y,z).applyMatrix4(b.bones[joint].matrixWorld)
  }

  // The distal link includes the glove. Poles are world-space directions
  // so the elbows stay out of the other actor as the rescuer folds forward.
  function hand(side:Side, target:Vector3, pole:V, twist=0) {
    const goal = target.applyMatrix4(inverse).sub(vector(side==='L'?.205:-.205,.2,0))
    const d = Math.max(.045,Math.min(.639,goal.length()))
    const axis = goal.normalize()
    const right = axis.clone().cross(new Vector3(...pole).transformDirection(inverse)).normalize()
    const out = right.clone().cross(axis)
    const bend = (.3*.3+d*d-.34*.34)/(.6*d)
    const up = axis.multiplyScalar(-bend).addScaledVector(out,-Math.sqrt(1-bend*bend))
    const basis = new Matrix4().makeBasis(right,up,right.clone().cross(up))
    p[`upperArm${side}`] = angles(new Euler().setFromRotationMatrix(basis,'YXZ'))
    p[`forearm${side}`] = [-degree*Math.acos((d*d-.3*.3-.34*.34)/(.6*.34)),0,0]
    p[`hand${side}`] = [0,twist,0]
  }
  return {at,hand}
}

// Rock at the hips about two fixed knee pads. The vertical boots rest on
// their toes and the two ankle goals are exactly one shin behind the knees.
function kneel(x:number, z:number, lean:number, advance:number, gaze:V):Pose {
  const hip = .090 + Math.sqrt(.44**2-.067**2-advance**2)
  const boot = z-Math.sqrt(.44**2-.066**2)
  const half = lean*.59
  return {
    move:[x,hip-.96,z+advance],root:[lean*.32,0,0],
    spine:[half-lean*.32,0,0],chest:[lean-half,0,0],
    neck:[gaze[0]*.38,gaze[1]*.32,0],head:[gaze[0]*.62,gaze[1]*.68,gaze[2]],
    ankleL:[x+.17,.156,boot],ankleR:[x-.17,.156,boot],
    footL:[90,0,0],footR:[90,0,0],
    poleL:[x+.17,.09,z],poleR:[x-.17,.09,z],
  }
}

// Two taps. The first moves only the sleeve, the second draws a delayed
// turn of the head and a small lift of the casualty's free hand.
function startled(t:number):Pose {
  const bump = hit(t,.29,.344,.412)+hit(t,.473,.527,.62)
  const turn = ease(t,.543,.732)
  const stir = hit(t,.586,.756,.96)
  return {
    move:[.36,.1251-.96,.37],root:[-90,90,0],
    neck:[8*stir+4*turn,7*turn,0],head:[11*stir,22*turn+4*wave(t)*stir,-3*turn],
    upperArmL:[-4+4*bump,0,11+3*bump],forearmL:[-4-9*stir,7,0],
    upperArmR:[1-5*stir,0,-22+6*stir],forearmR:[-9-58*stir,10,0],handR:[0,-40,0],
    thighL:[-5,0,5],shinL:[16.6,0,0],footL:[-11.6,0,0],
    thighR:[-8,0,-12],shinR:[22.5,0,0],footR:[-14.5,0,0],
  }
}

function tap(t:number):Pose {
  const lean = ease(t,.025,.254)*(1-ease(t,.765,.993))
  const brace = ease(t,.036,.25)*(1-ease(t,.808,.993))
  const reach = ease(t,.092,.257)*(1-ease(t,.693,.927))
  const first = hit(t,.225,.327,.419), second = hit(t,.42,.51,.63)
  const dip = first+second
  const listen = hit(t,.516,.716,.916)
  const p = kneel(0,-.209,31+39*lean+6*dip+5*listen,-.1+.096*lean+.034*listen,
    [18-9*lean,-14-32*listen,4+16*listen])
  const {at,hand} = contact(p,startled(t))
  const support = at('forearmL',.006,-.092,.099)
  hand('L',vector(.245,.53,.078).lerp(support,brace),[.74,-.35,-1],37)
  const shoulder = at('upperArmL',0,-.034,.121)
  shoulder.y += .172*(1-dip)
  shoulder.z -= .022*(1-dip)
  hand('R',vector(-.26,.65,.126).lerp(shoulder,reach),[-.66,-.25,-1],-28)
  return p
}

// The injured operator turns their wrist into the light. Support is taken
// first at the wrist, then just below the elbow, before the weight shifts.
function injured(t:number):Pose {
  const offer = ease(t,0,.245)
  const raise = ease(t,.27,.55)*(1-ease(t,.681,.927))
  const flinch = hit(t,.498,.579,.676)
  const breathe = wave(t,-.09)
  return {
    move:[-.071+.028*flinch,-.093+.015*breathe-.037*flinch,.407+.045*flinch],
    root:[0,176,0],spine:[6-4*raise,0,0],chest:[6-8*flinch,6*offer,-6+4*raise],
    head:[26+11*offer-25*flinch-13*raise,-16-12*raise,3+8*flinch],
    ankleL:[-.269,.08,.505],ankleR:[.092,.08,.281],
    footL:[0,164,0],footR:[0,198,0],poleL:[-.51,.4,-.4],poleR:[.226,.4,-.4],
    upperArmR:[-4-25*offer-9*raise,16+17*raise,-14+4*offer],
    forearmR:[-32-14*offer-46*raise+12*flinch,0,0],handR:[0,-15+65*raise,0],
    upperArmL:[5-16*flinch,-8,13+7*flinch],
    forearmL:[-25-40*flinch-16*offer,18,0],handL:[0,13,0],
  }
}

function cradle(t:number):Pose {
  const reach = ease(t,.03,.26)*(1-ease(t,.833,1))
  const lift = ease(t,.27,.55)*(1-ease(t,.681,.927))
  const flinch = hit(t,.525,.621,.742)
  const look = ease(t,.706,.891)
  const p:Pose = {
    move:[.08-.03*reach,-.104-.042*reach+.016*lift,-.448+.11*reach+.004*lift],
    root:[0,-8,0],spine:[4+3*reach,4,0],chest:[3+9*reach-11*lift,2+6*flinch,-4*lift],
    head:[7+19*reach-21*look-8*lift,11-23*look+8*flinch,3+9*lift],
    ankleL:[.26,.08,-.322],ankleR:[-.097,.08,-.552],
    footL:[0,16,0],footR:[0,-21,0],poleL:[.49,.4,.39],poleR:[-.39,.4,.39],
  }
  const {at,hand} = contact(p,injured(t))
  const axis = at('forearmR',0,-.1).sub(at('forearmR')).normalize()
  function below(distance:number, lateral:number, radius:number) {
    const offset = vector(lateral,-1,0)
    offset.addScaledVector(axis,-offset.dot(axis)).setLength(radius)
    return at('forearmR',0,-distance).add(offset)
  }
  const elbow = below(.045,.38,.12-.01*lift)
  const wrist = below(.222,-.56,.105-.004*lift)
  const brace = ease(t,.093,.298)*(1-ease(t,.779,.943))
  hand('L',vector(.354,.949,-.154).lerp(elbow,brace),[.86,-1,-.34],-72+16*lift)
  hand('R',vector(-.191,.967,-.204).lerp(wrist,reach),[-.77,-1,-.26],74-16*lift)
  return p
}

// Roll about the long axis of the body. The far knee comes up first, the
// shoulder leads the pelvis and the helmet settles last on the extended arm.
const rollKeys = track([
  [0,{ root:[0,0,0], move:[.125,0,0], head:[0,0,0] }],
  [.206,{ root:[0,0,0], move:[.125,0,0], head:[2,12,0] }],
  [.268,{ move:[.135,.01,1.3] }],
  [.333,{ root:[8,9,0], move:[.148,.02,3], head:[5,22,0] }],
  [.488,{ root:[31,11,0], move:[.194,.061,7], head:[4,13,-4] }],
  [.697,{ root:[67,4,0], move:[.229,.124,8], head:[2,6,-10] }],
  [.793,{ root:[73,1,0], move:[.234,.132,8], head:[0,2,-16] }],
  [1,{ root:[70,1,0], move:[.232,.128,8], head:[1,4,-18] }],
])

function tilted(t:number):Pose {
  const key = rollKeys(t)
  const [theta,twist] = key.root!, [h,travel,bank] = key.move!
  const fold = ease(t,.016,.291), turn = ease(t,.273,.791)
  const sideAngle = (angle:number) => angles(new Euler().setFromQuaternion(
    new Quaternion().setFromEuler(new Euler(-Math.PI/2,Math.PI/2,0,'YXZ'))
      .multiply(new Quaternion().setFromAxisAngle(vector(0,1,0),rad(angle))),'YXZ'))
  // Roll the boots on their heel corners as the body turns.
  const heel = (angle:number) => {
    const a = Math.sin(rad(angle)), b = Math.cos(rad(angle))
    return Math.max(.072*b,.041*a+.064*b,.055*a+.041*b,.062*a-.068*b)+.002
  }
  const near = theta*.95, far = theta*.72
  const p:Pose = {
    root:sideAngle(theta),
    move:[.316,h-.96,.371-travel],
    spine:[0,twist*.55,bank],chest:[0,twist*.45,0],
    neck:[1.2*hit(t,0,.146,.31),0,-23*turn],head:key.head,
    upperArmR:[-7,16,-20],forearmR:[-18,0,0],
    poleL:[.69,.45-.29*turn,.17-.54*turn],poleR:[.71,.76,.29-.62*turn],
    ankleL:[1.18,heel(near),.226-.122*turn],ankleR:[1.172-.19*fold,heel(far),.531-.229*turn],
    footL:sideAngle(near),footR:sideAngle(far),
  }
  const {at,hand} = contact(p,p)
  const elbow = at('chest',-.76,-1,.2).sub(at('chest'))
  hand('R',at('gripR').lerp(at('chest',.049,.053,.173),fold),elbow.toArray(),-38)
  hand('L',at('upperArmL').add(vector(-.24-.32*fold,0,-.53+.25*fold)).setY(.059),
    [-.4,.12,.6],29)
  return p
}

function roll(t:number):Pose {
  const reach = ease(t,.013,.226)*(1-ease(t,.75,.995))
  const draw = ease(t,.314,.747)*reach
  const p = kneel(.029,-.213,37+44*reach-28*draw,-.11+.19*reach-.137*draw,
    [23-16*reach+13*draw,-5-16*draw+17*hit(t,.108,.203,.31),5*draw])
  const {at,hand} = contact(p,tilted(t))
  const shoulder = at('chest',-.105,.178,.17)
  const belt = at('root',-.087,.064,.152)
  const brace = ease(t,.077,.291)*(1-ease(t,.741,.938))
  hand('R',vector(-.217,.546,.115).lerp(shoulder,reach),[-.91,-.22,-.68],-47+32*draw)
  hand('L',vector(.335,.489,.05).lerp(belt,brace),[.91,-.21,-.67],43-32*draw)
  return p
}

// A seated operator follows the gloved hand. Its horizontal sweep and its
// dip use different curves. Eyes lead the final nod by a short beat.
const signalPath = track([
  [0,{head:[0,0,0]}],[.151,{head:[0,3,0]}],[.296,{head:[-8,-29,0]}],
  [.374,{head:[-8,-29,0]}],[.575,{head:[5,27,0]}],[.65,{head:[5,27,0]}],
  [.764,{head:[0,1,0]}],[1,{head:[0,1,0]}],
])
function seated(t:number):Pose {
  const [v,h] = signalPath(t-.046).head!
  const alert = ease(t,.05,.262)
  const nod = hit(t,.799,.871,.942)
  const p:Pose = {
    move:[-.14,.12-.96,.44],root:[-6,113,0],spine:[9-5*alert,0,0],
    chest:[12-7*alert+3*nod,5,0],
    neck:[3-6*alert+6*nod,h*.29,0],head:[18-22*alert+v+13*nod,h*.71,-9+7*alert],
    ankleL:[.53,.0923,-.07],ankleR:[.735,.0923,.32],
    poleL:[.24,.91,.013],poleR:[.31,.97,.65],footL:[-73,119,0],footR:[-73,96,0],
  }
  const {at,hand} = contact(p,p)
  hand('L',at('thighL',.026,-.299-.036*alert,.126),[-.5,-.8,-1],45)
  hand('R',at('root',-.269,0,-.144).setY(.049),[-.12,.07,.87],-30)
  return p
}

function follow(t:number):Pose {
  const [v,h] = signalPath(t).head!
  const present = ease(t,.035,.202)*(1-ease(t,.755,.949))
  const hold = ease(t,.014,.166)*(1-ease(t,.895,1))
  const nod = hit(t,.89,.949,1)
  const forward = hit(t,.113,.328,.524)
  const p = kneel(.124,-.327,16+14*hold-3*present+4*nod+9*forward,-.081+.075*hold+.046*forward,
    [3-8*hold+12*nod-9*forward,-17-15*hold+7*wave(t),-5*present])
  const {at,hand} = contact(p,seated(t))
  const shoulder = at('chest',.211,.201,.132)
  const signal = at('head',0,.025,0).add(vector(0,0,.356)
    .applyEuler(new Euler(rad(v),rad(118+h),0,'YXZ')))
  hand('R',vector(-.16,.522,-.058).lerp(shoulder,hold),[-.74,-1,-.31],-42)
  hand('L',vector(.372,.541,-.075).lerp(signal,present),[.94,-1,-.18],-12+68*present)
  return p
}

const rescueCare: Motion[] = [
  clip('rescue','none','rescue-tap','어깨 두드리기','Shoulder Tap',3.08,false,tap,
    [[.25,'팔 지지'],[.327,'첫 접촉'],[.51,'재확인'],[.711,'반응 확인']],['구조','반응','어깨'],
    {yaw:31,pitch:31,focus:[.18,.45,.284],height:1.57,partner:{role:'부상자',sample:startled}}),
  clip('rescue','none','rescue-forearm','팔 받쳐 살피기','Forearm Support',3.62,false,cradle,
    [[.26,'손목 받기'],[.298,'팔꿈치 지지'],[.55,'들어 보기'],[.78,'내리기']],['구조','부축','팔'],
    {yaw:74,pitch:17,focus:[0,.91,0],height:2.07,partner:{role:'부상자',sample:injured}}),
  clip('rescue','none','rescue-roll','옆으로 돌리기','Side Roll',3.75,false,roll,
    [[.226,'어깨 잡기'],[.291,'허리 지지'],[.488,'돌리기'],[.793,'안착']],['구조','자세 전환','옆눕기'],
    {yaw:-37,pitch:32,focus:[.19,.404,.214],height:1.74,partner:{role:'부상자',sample:tilted}}),
  clip('rescue','none','rescue-gaze','시선 확인','Follow My Hand',3.42,false,follow,
    [[.166,'어깨 지지'],[.296,'첫 방향'],[.575,'반대 방향'],[.871,'응답']],['구조','수신호','시선'],
    {yaw:19,pitch:30,focus:[.09,.524,.036],height:1.57,partner:{role:'부상자',sample:seated}}),
]

export default rescueCare
