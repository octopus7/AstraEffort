import { Euler, Matrix4, Vector3 } from 'three'
import { rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'
import dragged from './drag'
import { vestTravel } from '../partner'

type Side = 'L' | 'R'
type Key = Pose & { left?: V; right?: V; bendL?: V; bendR?: V }
type Frame = [number, Key]
const scale = ([x,y,z]: V, k: number): V => [x*k,y*k,z*k]
const rot = ([x,y,z]: V) => new Euler(rad(x),rad(y),rad(z),'YXZ')

// The palm targets are authored in chest coordinates relative to the shoulder line.
// Include the glove in the distal link so grips can remain against a moving headset.
function arm(p: Pose, side: Side, palm: V, pole: V) {
  const axis = new Vector3(...palm)
  axis.x -= side === 'L' ? .205 : -.205
  const d = Math.min(.638, Math.max(axis.length(), .14))
  axis.normalize()
  const across = axis.clone().cross(new Vector3(...pole)).normalize()
  const out = across.clone().cross(axis)
  const a = .30, b = .265+.075
  const cos = (a*a + d*d - b*b)/(2*a*d)
  const up = axis.multiplyScalar(-cos).addScaledVector(out,-Math.sqrt(1-cos*cos))
  const angles = new Euler().setFromRotationMatrix(
    new Matrix4().makeBasis(across,up,across.clone().cross(up)), 'YXZ')
  p[`upperArm${side}`] = scale([angles.x,angles.y,angles.z],180/Math.PI)
  p[`forearm${side}`] = [-Math.acos((d*d-a*a-b*b)/(2*a*b))*180/Math.PI,0,0]
}

const ready: Key = {
  move: [0,-.062,0], root: [0,-5,0], chest: [9,2,-2], head: [-7,3,1],
  left: [.235,-.475,.227], right: [-.265,-.515,.159],
  bendL: [.48,-1,-.65], bendR: [-.48,-1,-.65],
  handL: [0,12,0], handR: [0,-12,0],
}
const stance: Pose = {
  ankleL: [.179,.08,.126], ankleR: [-.186,.08,-.129],
  footL: [0,8,0], footR: [0,-22,0],
  poleL: [.359,.4,.87], poleR: [-.46,.4,.8],
}

// Reuse the monotone channel interpolator for four private IK controls.
// They are solved into the standard 19 joints before a sample leaves this module.
function fieldTrack(keys: Frame[], adjust?: (p: Pose,t: number)=>void) {
  const sample = track(keys.map(([t,{left,right,bendL,bendR,...pose}]) =>
    [t,{ ...(t===0||t===1 ? stance : {}), ...pose, upperArmL:left, upperArmR:right, forearmL:bendL, forearmR:bendR }]))
  return (t: number): Pose => {
    const p = sample(t)
    p.spine = scale(p.chest!, .43)
    p.chest = scale(p.chest!, .57)
    p.neck = scale(p.head!, .4)
    p.head = scale(p.head!, .6)
    adjust?.(p,t)
    arm(p,'L',p.upperArmL!,p.forearmL!)
    arm(p,'R',p.upperArmR!,p.forearmR!)
    return p
  }
}

function headset(p: Pose, side: Side, weight: number) {
  const ear = new Vector3(side==='L' ? .184 : -.184,.029,-.007).applyEuler(rot(p.head!))
  ear.y += .09
  ear.applyEuler(rot(p.neck!))
  ear.y += .06
  const target = p[`upperArm${side}`]!
  new Vector3(...target).lerp(ear,weight).toArray(target)
}

// Snap to a closed fist. The squad leader looks back only after the signal is up.
const halt = fieldTrack([
  [0,ready],
  [.105,{ move:[-.024,-.092,-.018], chest:[13,-9,3], left:[.318,-.354,.222], head:[-4,23,0] }],
  [.212,{ left:[.518,.118,.225], bendL:[.86,-1,-.28], handL:[0,-37,0],
          right:[-.123,-.23,.285], move:[.008,-.051,.006], root:[0,2,0] }],
  [.29,{ left:[.493,.508,.102], chest:[4,8,-7], head:[-5,1,1], move:[.042,-.044,.042] }],
  [.355,{ left:[.491,.459,.116], right:[-.128,-.24,.271], chest:[7,6,-5] }],
  [.475,{ head:[-5,-12,4] }],
  [.58,{ root:[0,8,0], head:[2,63,4], chest:[8,26,-5], left:[.507,.457,.104] }],
  [.665,{ head:[4,56,2], move:[.021,-.066,.018] }],
  [.741,{ left:[.507,.466,.103], head:[-7,-7,4], chest:[8,10,-4] }],
  [.838,{ left:[.448,.037,.291], right:[-.168,-.319,.311], chest:[12,-4,2], move:[-.013,-.079,-.015] }],
  [.929,{ left:[.306,-.407,.21] }],
  [1,ready],
])

// Two strokes, with a shorter second recovery and a delayed shift over the left boot.
const advance = fieldTrack([
  [0,ready],
  [.105,{ root:[0,-12,0], chest:[15,-21,1], head:[0,-56,0], move:[-.02,-.089,-.015],
          left:[.153,-.274,.258], right:[-.391,-.25,.21] }],
  [.208,{ right:[-.57,.263,.177], bendR:[-.92,-1,-.33], head:[-13,21,-3],
          chest:[9,-24,9], move:[-.044,-.071,-.032] }],
  [.282,{ right:[-.387,.539,.061], handR:[0,-56,0], head:[-12,9,-4], root:[0,1,0] }],
  [.344,{ right:[-.297,.383,.469], chest:[16,11,8], left:[.295,-.421,.066] }],
  [.419,{ right:[-.178,.031,.627], move:[.059,-.094,.078], head:[-16,-27,-4],
          chest:[22,21,2], bendR:[-.5,-1,-.21] }],
  [.469,{ right:[-.151,-.091,.55], chest:[19,18,0] }],
  [.559,{ right:[-.507,.19,.34], move:[.008,-.072,.009], head:[-13,16,0],
          left:[.14,-.251,.263], root:[0,-6,0] }],
  [.634,{ right:[-.396,.496,.071], chest:[11,-13,8], bendR:[-.97,-1,-.41] }],
  [.703,{ right:[-.321,.329,.475], chest:[14,14,7], handR:[0,-68,0] }],
  [.761,{ right:[-.138,-.021,.624], chest:[23,24,3], left:[.289,-.511,.041],
          head:[-17,-31,-4], root:[0,6,0], move:[.073,-.101,.089] }],
  [.82,{ right:[-.102,-.185,.549], bendR:[-.49,-1,-.32] }],
  [.917,{ right:[-.224,-.427,.318], chest:[13,5,-2], head:[-11,-3,1], move:[.022,-.082,.025] }],
  [1,ready],
])

const listening: Key = {
  ...ready, move:[-.024,-.074,-.032], chest:[11,-11,-3], head:[5,-19,-10],
  left:[.18,.215,.01], bendL:[.94,-.2,.43], handL:[0,39,0],
  right:[.099,-.087,.206], bendR:[-.61,-.75,.79], handR:[0,-52,0],
}
const radio = fieldTrack([
  [0,listening],
  [.183,{ move:[-.012,-.061,-.021], head:[-11,28,-9], chest:[9,-4,-6] }],
  [.318,{ head:[-6,24,-14], right:[.106,-.085,.2] }],
  [.401,{ head:[13,11,-8], move:[.006,-.079,.016], chest:[14,1,-2] }],
  [.47,{ head:[-5,13,-9] }],
  [.524,{ head:[9,12,-8], right:[.106,-.084,.2] }],
  [.591,{ head:[-8,9,-9], move:[.008,-.071,.011] }],
  [.727,{ head:[-7,-39,-5], chest:[11,-16,-4], right:[.035,-.126,.239] }],
  [.816,{ head:[-5,-32,-7], move:[-.014,-.067,-.019] }],
  [1,listening],
], p => headset(p,'L',1))


// Step, load, lead with the elbow, then unwind through the opposite hip.
const throwing = fieldTrack([
  [0,ready],
  [.084,{ right:[-.217,-.432,.188], head:[13,18,0], chest:[13,-7,2], move:[-.019,-.094,-.017] }],
  [.179,{ left:[.053,-.127,.32], right:[-.057,-.111,.321], bendL:[.69,-.9,.04], bendR:[-.63,-1,.023], move:[-.045,-.081,-.036],
          root:[0,-10,0], chest:[9,-14,1], head:[21,25,-3] }],
  [.244,{ left:[.152,-.076,.336], right:[-.136,-.057,.282], head:[-17,32,0] }],
  [.335,{ root:[0,-19,0], chest:[-2,-29,6], move:[-.103,-.136,-.087],
          left:[.146,.074,.548], right:[-.514,.109,.128], bendR:[-.46,-.91,.02],
          head:[-11,51,-4], ankleL:[.179,.08,.126], footL:[0,8,0] }],
  [.42,{ move:[-.071,-.109,-.036], ankleL:[.187,.184,.235], footL:[-11,3,0],
         left:[.064,.154,.59], right:[-.517,.269,-.294], chest:[-9,-31,10],
         bendR:[-.86,-.44,.44], handR:[0,34,0], root:[0,-22,0], head:[-11,48,-9] }],
  [.482,{ ankleL:[.184,.08,.393], footL:[0,0,0], move:[.021,-.136,.064],
          right:[-.416,.405,-.251], left:[.116,.124,.524], bendR:[-.77,-.23,.82],
          root:[0,-4,0], chest:[-9,-19,14], head:[-12,22,-11] }],
  [.533,{ right:[-.358,.52,-.029], left:[.174,-.125,.357], chest:[-8,-10,10], head:[-11,2,-9],
          move:[.081,-.095,.146], root:[0,10,0], handR:[0,3,0] }],
  [.56,{ right:[-.342,.547,.233], bendR:[-.93,-.22,.34], move:[.098,-.087,.187],
          left:[.229,-.203,.276], chest:[-3,-8,7], head:[-15,-6,-7] }],
  [.625,{ right:[-.194,.126,.603], left:[.295,-.341,.098],
         root:[0,21,0], move:[.128,-.141,.241], chest:[29,21,6], head:[-37,-38,-3] }],
  [.687,{ right:[.137,-.321,.371], bendR:[-.43,-.47,.86], left:[.362,-.512,-.088],
          chest:[36,33,-4], move:[.137,-.189,.247], head:[-35,-49,1] }],
  [.767,{ right:[-.082,-.437,.327], bendR:[-.74,-.62,.57], left:[.278,-.516,.066],
          root:[0,4,0], chest:[25,15,-3], move:[.071,-.137,.153], head:[-23,-19,0] }],
  [.816,{ ankleL:[.184,.08,.393], footL:[0,0,0], move:[-.011,-.127,.068] }],
  [.89,{ ankleL:[.181,.143,.247], footL:[6,4,0], left:[.184,-.388,.221],
         chest:[11,2,1], move:[-.064,-.092,.004], head:[-16,3,1] }],
  [.948,{ ankleL:[.179,.08,.126], footL:[0,8,0], move:[-.031,-.079,-.018] }],
  [1,ready],
],(p,t) => {
  // Rise on the trailing toe as the weight travels across the stance.
  if(t<=.42 || t>=.82) return
  const pitch = 25*Math.sin(Math.PI*(t-.42)/.4)**2
  const a = rad(pitch), yaw = rad(-22)
  const travel = .156*(1-Math.cos(a))+.08*Math.sin(a)
  p.ankleR = [-.186+travel*Math.sin(yaw),.08*Math.cos(a)+.156*Math.sin(a),-.129+travel*Math.cos(yaw)]
  p.footR = [pitch,-22,0]
})

// Both gloves close over the ears for the impact and release asynchronously.
const duck = fieldTrack([
  [0,ready],
  [.104,{ head:[-17,31,2], chest:[4,12,-5], move:[.018,-.047,.011] }],
  [.184,{ left:[.385,-.061,.347], right:[-.428,-.162,.297], head:[17,-13,8],
          chest:[21,-9,3], move:[-.044,-.174,-.049] }],
  [.237,{ left:[.284,.142,.202], right:[-.307,.126,.261], chest:[39,-18,13],
          root:[0,-11,0], move:[-.079,-.316,-.121], head:[27,-27,7],
          bendL:[.62,-.43,.87], bendR:[-.62,-.43,.87] }],
  [.308,{ left:[.208,.206,.094], right:[-.206,.202,.089],
          chest:[52,-22,12], move:[-.066,-.398,-.137], head:[32,-16,8] }],
  [.398,{ chest:[40,-17,11], move:[-.061,-.338,-.121], head:[19,-22,4] }],
  [.46,{ move:[-.078,-.376,-.124], head:[27,-26,5], chest:[46,-20,14] }],
  [.593,{ move:[-.039,-.342,-.104], head:[23,-17,2], root:[0,-6,0] }],
  [.694,{ chest:[35,-6,7], head:[-12,31,-7], left:[.351,.154,.199],
          right:[-.245,.174,.173], move:[-.015,-.283,-.078] }],
  [.774,{ left:[.389,-.02,.353], right:[-.311,.117,.222], head:[-22,54,-3],
          chest:[21,7,2], move:[.018,-.16,-.039] }],
  [.892,{ left:[.226,-.227,.284], right:[-.296,-.187,.369], chest:[7,14,-5],
          head:[-11,26,3], move:[.028,-.056,.006] }],
  [1,ready],
],(p,t) => {
  const fade = (start:number,end:number) => {
    const x = Math.min(1,Math.max(0,(t-start)/(end-start)))
    return x*x*(3-2*x)
  }
  headset(p,'L',fade(.224,.302)*(1-fade(.565,.692)))
  headset(p,'R',fade(.247,.319)*(1-fade(.639,.774)))
})

const wound = fieldTrack([
  [0,ready],
  [.083,{ chest:[11,6,-2], head:[-10,6,0], move:[.018,-.058,.016] }],
  [.141,{ root:[0,-17,0], chest:[-14,-28,-13], head:[16,34,8], move:[.048,-.079,-.063],
          right:[-.363,-.366,.334], left:[.423,-.372,.28] }],
  [.207,{ root:[0,-23,0], chest:[-18,-31,-17], head:[-14,19,-3], move:[.014,-.139,-.102],
          right:[-.496,-.396,.125], left:[.518,-.196,.326], ankleR:[-.186,.08,-.129], footR:[0,-22,0] }],
  [.295,{ ankleR:[-.254,.18,-.32], footR:[12,-19,0], chest:[1,-18,-9],
          head:[13,-7,2], move:[-.064,-.164,-.172], left:[.191,-.117,.331], bendL:[.73,-1,.07], right:[-.409,-.46,-.124] }],
  [.385,{ ankleR:[-.242,.08,-.507], footR:[0,-17,0], root:[0,-8,0], move:[-.084,-.219,-.251],
          left:[-.143,-.01,.177], bendL:[.44,-.68,.89], right:[-.244,-.563,.081], chest:[26,-11,-9], head:[34,-13,9] }],
  [.449,{ left:[-.142,-.023,.171], bendL:[.41,-.68,.96], chest:[32,-9,-3], head:[29,-11,-6],
          move:[-.099,-.237,-.265], right:[-.252,-.596,.113] }],
  [.58,{ move:[-.054,-.16,-.186], chest:[17,-3,4], head:[-4,9,-6],
         left:[-.149,-.018,.17], handL:[0,-35,0], right:[-.311,-.486,.166] }],
  [.669,{ head:[-14,28,0], chest:[20,-4,1], move:[.017,-.15,-.087],
          left:[-.142,-.022,.174], bendL:[.41,-.68,.96], ankleR:[-.242,.08,-.507], footR:[0,-17,0] }],
  [.746,{ ankleR:[-.226,.177,-.309], footR:[14,-18,0], move:[.061,-.111,-.031],
          left:[-.085,-.091,.255], bendL:[.6,-.82,.81], right:[-.25,-.45,.224] }],
  [.838,{ ankleR:[-.186,.08,-.129], footR:[0,-22,0], chest:[12,-7,-4],
          head:[18,-21,2], move:[.023,-.082,-.017], left:[.116,-.195,.314] }],
  [.923,{ left:[.246,-.323,.29], head:[1,-7,1], move:[.017,-.071,.006] }],
  [1,ready],
])


// In-place reverse haul. Each boot tracks the ground at constant speed on
// support, with an eased airborne return and a short double-support phase.
function dragging(t: number): Pose {
  const sway = wave(t,-.035)
  const load = wave(t*2,.15)
  const p: Pose = {
    move:[.064*sway,-.252+.023*load,-.085+.023*wave(t*2,.37)],
    root:[-6,-7*sway,2*sway], spine:[12+2*load,3*sway,-3*sway],
    chest:[13+4*load,6*sway,-3*sway], neck:[-5,-11*sway,0],
    head:[-4+9*wave(t,.34),-14-32*wave(t,.08),3*sway],
    poleL:[.302,.38,.87], poleR:[-.302,.38,.87],
  }
  for (const side of ['L','R'] as const) {
    const sign = side==='L' ? 1 : -1
    const u = (t+(sign>0 ? .055 : .555))%1
    const v = Math.max(0,(u-.61)/.39)
    const lift = Math.sin(Math.PI*v)**2
    const z = (u-.305-v*v*(3-2*v))*.51
    p[`ankle${side}`] = [sign*(.153+.016*lift),.08+.095*lift,z]
    p[`foot${side}`] = [lift*(v*36-13),sign*(13-3*lift),0]
    p[`hand${side}`] = [0,sign*48,0]
    arm(p,side,[sign*.138-.037*sway,-.382-.018*load,.473-.019*load],[.47*sign,-1,-.33])
  }
  return p
}

// Fixed knees and toes. Compute pelvis height from the planted knee and
// counter-transform the stacked fists to keep pressure on one world point.
const pressure = (t:number)=>.5-.5*Math.cos(4*Math.PI*t)
function compressions(t: number): Pose {
  const press = pressure(t)
  const z = .068+.024*press
  const knee = .09
  const y = knee + Math.sqrt(.44**2-.067**2-(.1-z)**2)
  const toe = .156
  const heel = .1-Math.sqrt(.44**2-(toe-knee)**2)
  // A ten-degree bank offsets the shoulders by the height of one glove.
  // Both elbows then stay nearly straight despite stacking the hands.
  const hip = 19+2*press, lower = 36+4*press, upper = 59+10*press
  const bank = rad(10)
  const spine = new Euler().setFromRotationMatrix(
    new Matrix4().makeRotationX(-rad(hip))
      .multiply(new Matrix4().makeRotationZ(bank))
      .multiply(new Matrix4().makeRotationX(rad(lower))), 'YXZ')
  const p: Pose = {
    move:[0,y-.96,z], root:[hip,0,0], spine:scale([spine.x,spine.y,spine.z],180/Math.PI),
    chest:[upper-lower,0,0],
    neck:[2-3*press,0,0], head:[5-3*press+1.9*wave(t*2,-.12),4*wave(t),1],
    handL:[0,-50,0], handR:[0,54,0],
  }
  const rise = .18*Math.cos(rad(lower))+.2*Math.cos(rad(upper))
  const shoulderX = -rise*Math.sin(bank)
  const shoulderY = y+.12*Math.cos(rad(hip))+rise*Math.cos(bank)
  const shoulderZ = z+.12*Math.sin(rad(hip))+.18*Math.sin(rad(lower))+.2*Math.sin(rad(upper))
  for (const side of ['L','R'] as const) {
    const s = side==='L' ? 1 : -1
    p[`ankle${side}`] = [s*.17,toe,heel]
    p[`foot${side}`] = [90,0,0]
    p[`pole${side}`] = [s*.17,knee,.1]
    const palm = new Vector3(-.024+.011*s-shoulderX, .337-vestTravel*press+.04*s-shoulderY, .513+.008*s-shoulderZ)
    palm.applyEuler(new Euler(-rad(upper),0,-bank,'XYZ'))
    arm(p,side,[palm.x,palm.y,palm.z],[.82*s,-1,-.16])
  }
  return p
}

function supine(t:number):Pose {
  const press=pressure(t), lag=pressure(t-.028)
  // With the face pointing up and head towards -X, the centre of the front
  // panel is at (-.035, .250, .513). The helmet and rear plate rest on Y=0.
  return {
    move:[.34,.125-.96,.513], root:[-90,90,0],
    neck:[.6*press,0,0],head:[-.55*press,0,.4*lag],
    upperArmL:[-2,0,4+lag],forearmL:[-9-2*lag,12,0],handL:[-11,45,0],
    upperArmR:[1,0,-17-2*lag],forearmR:[-13-lag,-12,0],handR:[1,-45,0],
    thighL:[-5,0,6],shinL:[16.6,0,0],footL:[-11.6,0,0],
    thighR:[-8,0,-9],shinR:[22.6,0,0],footR:[-14.6,0,0],
  }
}

const field: Motion[] = [
  clip('field','none','field-halt','정지 수신호','Halt Signal',2.24,false,halt,
    [[.105,'경계'],[.29,'주먹 들기'],[.58,'후방 확인'],[.838,'해제']],['분대','수신호','정지'],{yaw:28}),
  clip('field','none','field-advance','전진 수신호','Move Up Signal',2.04,false,advance,
    [[.105,'분대 확인'],[.282,'팔 들기'],[.419,'전진'],[.761,'재차 지시']],['분대','수신호','전진'],{yaw:-48}),
  clip('field','none','field-radio','무전 교신','Radio Check',3.24,true,radio,
    [[0,'수신'],[.318,'송신'],[.524,'응답'],[.727,'주변 확인']],['통신','헤드셋','대기'],{yaw:34}),
  clip('field','none','field-throw','수류탄 투척','Overhand Throw',1.84,false,throwing,
    [[.179,'준비'],[.42,'발 내딛기'],[.544,'투척'],[.687,'팔 회수'],[.948,'복귀']],['투척','수류탄','전투'],{yaw:-64}),
  clip('field','none','field-duck','폭발 방호','Blast Duck',1.72,false,duck,
    [[.104,'감지'],[.308,'머리 보호'],[.46,'충격'],[.694,'상황 확인']],['회피','폭발','반응'],{yaw:31}),
  clip('field','none','field-wound','어깨 피격','Shoulder Hit',1.63,false,wound,
    [[.083,'피격'],[.207,'휘청임'],[.385,'지지'],[.449,'상처 압박'],[.838,'균형 회복']],['피격','부상','반응'],{yaw:-33}),
  clip('field','none','field-drag','부상자 후송','Casualty Drag',1.42,true,dragging,
    [[.055,'왼발 지지'],[.305,'당기기'],[.555,'오른발 지지'],[.805,'후진']],['구조','후퇴','이동'],
    {yaw:-62,pitch:17,focus:[0,.76,.62],height:2.05,partner:{role:'부상자',sample:dragged}}),
  clip('field','none','field-cpr','흉부 압박','Chest Compressions',1.12,true,compressions,
    [[0,'자세 고정'],[.25,'압박'],[.5,'이완'],[.75,'재압박']],['응급 처치','구조','무릎'],
    {yaw:33,pitch:27,focus:[.17,.56,.38],height:1.6,partner:{role:'부상자',sample:supine,compression:pressure}}),
]

export default field
