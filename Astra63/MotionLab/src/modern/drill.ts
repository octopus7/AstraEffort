import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'

type Side = 'L' | 'R'
type Position = Pose & { gloveL?: V; gloveR?: V; bendL?: V; bendR?: V }
type Beat = [number, Position]
const sides = ['L','R'] as const
const sgn = (side: Side) => side==='L' ? 1 : -1
const times = ([x,y,z]: V, k: number): V => [x*k,y*k,z*k]
const rotation = ([x,y,z]: V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const smooth = (t: number,a: number,b: number) => {
  const x = clamp((t-a)/(b-a))
  return x*x*(3-2*x)
}

// All stationary figures share this aligned stance. Boot targets use sole
// clearance, not joint height. The arms allow space for the thigh pouches.
const aligned: Position = {
  move:[0,-.0025,0], root:[0,0,0], chest:[-1,0,0], head:[0,0,0],
  ankleL:[.095,0,0], ankleR:[-.095,0,0], footL:[0,19,0], footR:[0,-19,0],
  poleL:[.32,.55,.92], poleR:[-.32,.55,.92],
  gloveL:[.294,-.631,.041], gloveR:[-.294,-.631,.041],
  bendL:[.25,0,-1], bendR:[-.25,0,-1], handL:[0,8,0], handR:[0,-8,0],
}

// Constrain the centre of the glove in the shoulder frame. Keep twist on
// the wrist, leaving the elbow rotation as a single flexion channel.
function sleeve(p: Pose, side: Side) {
  const target = new Vector3(...p[`upperArm${side}`]!)
  target.x -= sgn(side)*.205
  const distance = Math.max(.17,Math.min(.6398,target.length()))
  const direction = target.normalize()
  const across = direction.clone().cross(new Vector3(...p[`forearm${side}`]!)).normalize()
  const bend = across.clone().cross(direction)
  const a = .3, b = .265+.075
  const extension = (a*a+distance*distance-b*b)/(2*a*distance)
  const up = direction.multiplyScalar(-extension).addScaledVector(bend,-Math.sqrt(1-extension*extension))
  const e = new Euler().setFromRotationMatrix(
    new Matrix4().makeBasis(across,up,across.clone().cross(up)),'YXZ')
  p[`upperArm${side}`] = times([e.x,e.y,e.z],180/Math.PI)
  p[`forearm${side}`] = [-Math.acos((distance*distance-a*a-b*b)/(2*a*b))*180/Math.PI,0,0]
}

// Lock the heel on negative pitches and the toe on positive ones. A supplied
// contact point permits yaw around that same pivot during an about-face.
function boot(p: Pose, side: Side, contact?: [number,number]) {
  const [pitch,yaw] = p[`foot${side}`]!
  const a = rad(pitch), y = rad(yaw)
  const ankle = p[`ankle${side}`]!
  const pivot = pitch>0 ? .156 : -.072
  const arm = pivot*Math.cos(a)-.08*Math.sin(a)
  ankle[1] += .08*Math.cos(a)+pivot*Math.sin(a)
  ankle[0] = contact ? contact[0]-arm*Math.sin(y) : ankle[0]+(pivot-arm)*Math.sin(y)
  ankle[2] = contact ? contact[1]-arm*Math.cos(y) : ankle[2]+(pivot-arm)*Math.cos(y)
}

function sequence(beats: Beat[], adjust?: (p: Pose,t: number)=>void) {
  // Interpolate sparse control channels before solving either limb. No
  // dependence on previous frames, including for the heel/toe pivot change.
  const sample = track(beats.map(([t,key]) => {
    const {gloveL,gloveR,bendL,bendR,...body} = t===0 || t===1 ? {...aligned,...key} : key
    return [t,{...body, upperArmL:gloveL, upperArmR:gloveR, forearmL:bendL, forearmR:bendR}]
  }))
  return (t: number) => {
    const p = sample(t)
    p.spine = times(p.chest!,.42)
    p.chest = times(p.chest!,.58)
    p.neck = times(p.head!,.38)
    p.head = times(p.head!,.62)
    for(const side of sides) boot(p,side)
    adjust?.(p,t)
    for(const side of sides) sleeve(p,side)
    return p
  }
}

// From an informal waiting position to a heel stamp and stillness.
const attention = sequence([
  [0,{ move:[.048,-.067,.019], root:[0,-9,0], chest:[8,18,-5], head:[11,23,-1],
       ankleL:[.308,0,.128], footL:[0,11,0], gloveL:[.166,-.195,.287],
       gloveR:[-.063,-.248,.266], bendL:[.54,-.88,-.18], bendR:[-.57,-.88,-.04],
       handL:[0,54,0], handR:[0,-47,0] }],
  [.102,{ head:[-4,-6,2], chest:[7,14,-4], gloveL:[.155,-.201,.272] }],
  [.212,{ move:[-.037,-.092,-.019], root:[0,-4,0], chest:[3,2,4],
          head:[-4,1,-2], gloveL:[.29,-.319,.252], gloveR:[-.315,-.38,.184],
          ankleL:[.308,0,.128], footL:[13,11,0], bendL:[.62,-.46,-.73], bendR:[-.61,-.46,-.78] }],
  [.316,{ ankleL:[.232,.128,.187], footL:[5,10,0], move:[-.068,-.024,-.014],
          root:[0,0,0], chest:[-3,-5,3], head:[1,5,-3],
          gloveL:[.373,-.551,.161], gloveR:[-.354,-.593,-.041] }],
  [.413,{ ankleL:[.116,.103,.064], footL:[-5,17,0], move:[-.047,-.018,-.008],
          gloveL:[.313,-.626,.015], gloveR:[-.305,-.625,.062], chest:[-3,-2,1] }],
  [.48,{ ankleL:[.095,0,0], footL:[0,19,0], move:[-.006,-.041,.002],
         gloveL:[.288,-.631,.027], gloveR:[-.291,-.63,.052], head:[2,1,-1], chest:[2,0,-1] }],
  [.553,{ move:[0,-.006,0], chest:[-3,0,0], head:[-2,0,0],
          gloveL:[.299,-.628,.057], gloveR:[-.298,-.629,.033] }],
  [.69,{ move:[0,-.003,0], chest:[-.5,0,0], head:[.5,0,0] }],
  [.853,{ chest:[-1.6,0,0], head:[.4,0,0] }],
  [1,{}],
])

// The clasp sits below the pack with the left glove above the right.
const atEase: Position = {
  ankleL:[.321,0,.012], footL:[0,14,0], move:[.113,-.034,.004],
  chest:[-2,0,0], head:[1,0,0], gloveL:[.015,-.362,-.242], gloveR:[-.017,-.447,-.227],
  bendL:[.75,-.18,-1], bendR:[-.77,-.22,-1], handL:[0,72,0], handR:[0,-58,0],
}
const rest = sequence([
  [0,{}],
  [.116,{ move:[-.04,-.042,0], chest:[2,-2,3], head:[-1,2,-2],
          ankleL:[.095,0,0], footL:[7,19,0],
          gloveL:[.325,-.601,-.09], gloveR:[-.33,-.6,-.1] }],
  [.219,{ move:[-.014,-.025,.006], root:[0,-4,0], ankleL:[.22,.101,.05], footL:[-5,14,0],
          gloveL:[.281,-.479,-.306], gloveR:[-.258,-.504,-.286], chest:[-1,3,2],
          bendL:[.83,-.06,-.95], bendR:[-.86,-.09,-.93] }],
  [.323,{ ...atEase, move:[.076,-.064,.017], chest:[4,1,-3], head:[-2,0,2],
          gloveL:[.063,-.337,-.284], gloveR:[-.067,-.419,-.261] }],
  [.408,{ ...atEase, move:[.12,-.029,.007], chest:[-3,0,-.5], head:[2,0,0] }],
  [.553,{ move:[.116,-.036,.002], chest:[-.5,0,0], head:[2,-3,0] }],
  [.718,{ move:[.11,-.03,-.003], chest:[-2.5,-3,1], head:[-2,-27,-2] }],
  [.825,{ head:[1,-22,0], chest:[-2,-2,0] }],
  [1,atEase],
])

// Offset the helmet landmark in head space so the glove stays at the brow
// through the head turn, including the smaller bend at the neck.
const salute = sequence([
  [0,{}],
  [.082,{ chest:[-2,-2,0], head:[-4,8,1], gloveR:[-.337,-.595,.113] }],
  [.161,{ gloveR:[-.381,-.192,.383], bendR:[-.97,-.51,-.26], handR:[0,26,0],
          chest:[-2,-4,1], move:[-.009,-.014,0] }],
  [.234,{ gloveR:[-.194,.146,.286], bendR:[-1,-.52,.22], handR:[0,68,0],
          chest:[-3,-1,1], head:[-1,1,-1] }],
  [.289,{ gloveR:[-.137,.216,.139], bendR:[-1,-.47,.37], handR:[0,76,0],
          move:[0,-.0025,0], chest:[-2,0,0], head:[-1,0,0] }],
  [.394,{ head:[-2,0,0], chest:[-1,0,0] }],
  [.541,{ head:[-5,-19,-1], chest:[-2,-3,0] }],
  [.646,{ head:[-5,-17,0], chest:[-2,-2,0] }],
  [.724,{ head:[-1,0,0], chest:[-1,0,0], gloveR:[-.137,.216,.139], bendR:[-1,-.47,.37], handR:[0,76,0] }],
  [.787,{ gloveR:[-.212,.109,.277], bendR:[-1,-.49,.28], handR:[0,52,0] }],
  [.868,{ gloveR:[-.326,-.426,.272], bendR:[-.78,-.45,-.56], chest:[1,1,-1], head:[0,-1,0] }],
  [.937,{ gloveR:[-.301,-.626,.004], chest:[-1.5,0,0] }],
  [1,{}],
],(p,t)=>{
  const contact = smooth(t,.217,.286)*(1-smooth(t,.728,.803))
  if(!contact) return
  const brow = new Vector3(-.123,.071,.127-.0003*p.head![1]).applyQuaternion(rotation(p.head!))
  brow.y += .09
  brow.applyQuaternion(rotation(p.neck!))
  brow.y += .06
  new Vector3(...p.upperArmR!).lerp(brow,contact).toArray(p.upperArmR!)
})


// In-place cycle. The correction to the constant ground speed stays at zero
// for 52% of the cycle, then returns the foot in one high, deliberate arc.
// Entries are forward displacement, boot clearance and pitch in degrees.
const stride = 1.22
const swing = track([
  [0,{move:[0,0,-13]}], [.093,{move:[0,0,0]}],
  [.394,{move:[0,0,0]}], [.52,{move:[0,0,28]}],
  [.58,{move:[.024,.068,35]}], [.641,{move:[.254,.149,23]}],
  [.714,{move:[.832,.246,6]}], [.8,{move:[1.362,.279,-9]}],
  [.847,{move:[1.394,.236,-12]}], [.921,{move:[1.305,.078,-15]}],
  [.983,{move:[stride,.005,-13]}], [1,{move:[stride,0,-13]}],
])

// Author the last part of the knee extension in degrees. A hard reach
// limit here would make the shin suddenly stop rotating at the crest.
const extension = track([
  [.671,{shinL:[90,0,0]}], [.705,{shinL:[84,0,0]}], [.754,{shinL:[52,0,0]}],
  [.805,{shinL:[15,0,0]}], [.843,{shinL:[13,0,0]}], [.92,{shinL:[18,0,0]}],
  [.969,{shinL:[25,0,0]}],
])

function march(t: number): Pose {
  const beat = wave(t,.36), sway = wave(t,.012)
  const p: Pose = {
    move:[.028*sway,-.037-.024*Math.cos(t*4*Math.PI),0],
    root:[0,-5.4*beat,0], spine:[-1,5.7*beat,-.9*sway],
    chest:[.8,6.8*beat,.2*sway], neck:[0,-2*beat,0], head:[-2,-5*beat,.6*sway],
  }
  for (const side of sides) {
    const s = sgn(side)
    const u = (t+(s===1 ? 0 : .5))%1
    const [correction,lift,pitch] = swing(u).move!
    const ankle: V = [.102*s,lift,(.26-u)*stride+correction]
    p[`ankle${side}`] = ankle
    p[`foot${side}`] = [pitch,3*s,0]
    boot(p,side)
    if(u>.675 && u<.966) {
      const hip = new Vector3(.103*s,0,0).applyQuaternion(rotation(p.root!))
      hip.add(new Vector3(...p.move!))
      hip.y += .96
      const reach = .88*Math.cos(.5*rad(extension(u).shinL![0]))
      const rise = hip.y-Math.sqrt(reach**2-(hip.x-ankle[0])**2-(hip.z-ankle[2])**2)
      ankle[1] += (rise-ankle[1])*smooth(u,.675,.735)*(1-smooth(u,.9,.966))
    }
    p[`pole${side}`] = [.147*s,.56,1.05]
    p[`upperArm${side}`] = [46*beat*s-6,-2*s,8.5*s]
    p[`forearm${side}`] = [-8.5-2*beat*s,0,0]
    p[`hand${side}`] = [0,7*s,0]
  }
  return p
}

// Define the final pair of boot placements by reflecting the original stance
// about the fixed left heel. The right toe moves once, then both contacts
// are immobile for the full half-turn, even between sparse rotation keys.
const heel: [number,number] = [.095-.072*Math.sin(rad(19)),-.072*Math.cos(rad(19))]
const centreX = 2*heel[0], centreZ = 2*heel[1]
const toe: [number,number] = [centreX+.095+.156*Math.sin(rad(19)),centreZ-.156*Math.cos(rad(19))]
const behind: V = [toe[0]-.156*Math.sin(rad(-24)),0,toe[1]-.156*Math.cos(rad(-24))]
const reversed: Position = {
  move:[centreX,-.0025,centreZ], root:[0,-180,0], ankleL:[centreX-.095,0,centreZ],
  ankleR:[centreX+.095,0,centreZ], footL:[0,-161,0], footR:[0,-199,0],
}
const about = sequence([
  [0,{}],
  [.087,{ move:[.047,-.037,.001], head:[0,-6,0], chest:[1,-2,-2],
          ankleR:[-.095,0,0], footR:[11,-19,0] }],
  [.17,{ move:[.083,-.033,-.018], root:[0,-7,0], ankleR:[.013,.135,-.248],
         footR:[31,-26,0], chest:[-1,-5,-2], head:[-1,-13,2] }],
  [.268,{ move:[.104,-.092,-.073], root:[0,-21,0], ankleR:behind, footR:[35,-24,0],
          chest:[1,-6,-2], head:[-1,-16,2], ankleL:[.095,0,0], footL:[0,19,0],
          poleR:[-.75,.41,.59], poleL:[.36,.5,.85] }],
  [.356,{ move:[.102,-.084,-.088], root:[0,-26,0], footL:[-13,19,0],
          footR:[37,-24,0], head:[-2,-31,1], chest:[-1,-12,-1] }],
  [.47,{ move:[.117,-.065,-.131], root:[0,-65,0], footL:[-12,-29,0],
         footR:[35,-76,0], head:[-1,-42,0], chest:[-2,-16,1],
         poleR:[-.56,.44,.9], poleL:[.29,.51,.98] }],
  [.569,{ move:[.133,-.052,-.159], root:[0,-107,0], footL:[-11,-81,0],
          footR:[29,-131,0], head:[-2,-34,0], chest:[1,-12,1] }],
  [.689,{ move:[.139,-.046,-.142], root:[0,-164,0], footL:[-8,-146,0],
          footR:[19,-183,0], head:[0,-6,0], chest:[-1,-7,0], poleR:[-.32,.55,.92] }],
  [.774,{ move:[centreX,-.026,centreZ], root:[0,-181,0], footL:[-3,-161,0],
          footR:[10,-199,0], head:[1,2,0], chest:[0,1,0] }],
  [.841,{ ...reversed, move:[centreX,-.05,centreZ], head:[2,0,0], chest:[2,1,0] }],
  [.924,{ move:[centreX,-.006,centreZ], chest:[-2,0,0], head:[-.6,0,0] }],
  [1,reversed],
],(p,t)=>{
  if(t>=.268 && t<.841) {
    for(const side of sides) p[`ankle${side}`]![1] = 0
    boot(p,'L',heel)
    boot(p,'R',toe)
  }
  const pelvis = rotation(p.root!)
  for(const side of sides) {
    const pole = p[`pole${side}`]!
    new Vector3(...pole).applyQuaternion(pelvis).add(new Vector3(...p.move!)).toArray(pole)
  }
})


// Measure a lateral interval with a straight arm. The gaze stays directed
// down the rank as the trailing boot closes the gap to the new station.
const dress = sequence([
  [0,{}],
  [.084,{ head:[0,-31,0], chest:[-1,-4,0], gloveL:[.376,-.607,.042] }],
  [.178,{ head:[1,-61,0], chest:[-1,-6,-1], gloveL:[.707,-.386,.061],
          handL:[0,-58,0], bendL:[.38,-.71,-.64] }],
  [.24,{ head:[1,-64,0], gloveL:[.839,.047,.026], bendL:[.35,-.92,-.12],
         move:[0,-.015,0], handL:[0,-76,0] }],
  [.307,{ gloveL:[.84,.013,.024], ankleL:[.095,0,0], footL:[4,19,0],
          move:[-.043,-.046,.004], chest:[.5,-4,1], head:[0,-63,-1] }],
  [.405,{ gloveL:[.838,.023,.024], ankleL:[.205,.076,.003], footL:[-4,14,0],
          move:[.037,-.035,0], chest:[0,-3,-2], head:[0,-59,2] }],
  [.486,{ ankleL:[.317,0,0], footL:[0,19,0], move:[.136,-.072,0],
          chest:[2,-3,-2], gloveL:[.839,.034,.024] }],
  [.53,{ ankleR:[-.095,0,0], footR:[7,-19,0], move:[.189,-.066,0] }],
  [.617,{ ankleR:[.029,.082,.014], footR:[0,-18,0], move:[.258,-.026,0],
          head:[0,-62,-2], chest:[-.5,-5,1], gloveL:[.841,-.011,.023] }],
  [.696,{ ankleR:[.127,0,0], footR:[0,-19,0], move:[.222,-.033,0],
          chest:[1,-4,-1], head:[0,-61,1], gloveL:[.84,.021,.021] }],
  [.77,{ head:[0,-60,0], move:[.222,-.008,0], gloveL:[.841,.009,.024] }],
  [.852,{ head:[0,-17,0], gloveL:[.699,-.394,.053], bendL:[.48,-.46,-.73], handL:[0,-43,0] }],
  [.931,{ gloveL:[.298,-.631,.017], chest:[.7,0,0], head:[0,1,0] }],
  [1,{ move:[.222,-.0025,0], ankleL:[.317,0,0], ankleR:[.127,0,0] }],
],(p,t)=>{
  p.poleL![0] += p.move![0]
  p.poleR![0] += p.move![0]
  // Follow a shoulder-centred circular arc instead of shortening the arm
  // while crossing a chord between the low and high positions.
  const arm = new Vector3(...p.upperArmL!)
  arm.x -= .205
  const length = arm.length()
  arm.setLength(length+(.6397-length)*smooth(t,0,.078)*(1-smooth(t,.91,1)))
  arm.x += .205
  arm.toArray(p.upperArmL!)
})

// The glove crosses the carrier and rests on the left shoulder strap.
// Hold it in chest coordinates during the breath and final nod.
const pledge = sequence([
  [0,{}],
  [.108,{ chest:[-2,4,0], head:[-8,17,1], gloveR:[-.311,-.59,.141] }],
  [.195,{ chest:[-2,9,1], head:[-9,24,-1], gloveR:[-.169,-.292,.381],
          bendR:[-.69,-1,.05], handR:[0,-37,0], move:[.008,-.016,.004] }],
  [.264,{ gloveR:[.061,.004,.231], bendR:[-.68,-.76,.72], handR:[0,-66,0] }],
  [.313,{ gloveR:[.108,-.027,.181], bendR:[-.61,-.73,.83], chest:[-3,7,1],
          head:[-6,21,-1], move:[0,-.007,0] }],
  [.438,{ chest:[-.25,7,0], head:[-4,19,0] }],
  [.6,{ chest:[-3.1,6,0], head:[-7,20,0], move:[0,-.006,0] }],
  [.703,{ head:[6,21,0], chest:[-.5,7,0] }],
  [.774,{ head:[-5,20,0], chest:[-2,6,.5], gloveR:[.108,-.027,.181], bendR:[-.61,-.73,.83] }],
  [.841,{ gloveR:[.012,-.109,.293], handR:[0,-42,0], head:[-4,6,0],
          bendR:[-.76,-.95,.42] }],
  [.932,{ gloveR:[-.298,-.531,.21], bendR:[-.58,-.25,-.81], chest:[1,1,-1] }],
  [1,{}],
])

// The padded rear knee and vertical toe are the fixed contacts in the bow.
// Solve the pelvis and rear ankle from those points rather than squashing
// either link. The standing leg is left free to follow its forward pole.
const kneeY = .0888, kneeZ = .018, hipZ = -.044
const hipY = kneeY+Math.sqrt(.44**2-.064**2-(kneeZ-hipZ)**2)
const rear = kneeZ-Math.sqrt(.44**2-(.156-kneeY)**2)
const kneeling: Position = {
  move:[0,hipY-.96,hipZ], root:[0,0,0],
  ankleL:[.183,0,.389], footL:[0,3,0], poleL:[.234,.53,.946],
  ankleR:[-.167,0,rear-.236], footR:[90,0,0], poleR:[-.167,kneeY,kneeZ],
}

const tribute = sequence([
  [0,{}],
  [.06,{ move:[-.039,-.057,-.016], chest:[4,-2,3], head:[8,2,-2],
         ankleL:[.095,0,0], footL:[0,19,0] }],
  [.11,{ footR:[0,-19,0] }],
  [.139,{ move:[-.041,-.051,.004], ankleL:[.15,.122,.21], footL:[-11,9,0],
          chest:[4,-5,1], head:[6,3,-1], gloveL:[.321,-.473,.313], gloveR:[-.33,-.605,-.006] }],
  [.205,{ ankleL:[.183,0,.389], footL:[0,3,0], move:[.021,-.136,.092], ankleR:[-.095,0,0],
          footR:[19,-19,0], chest:[8,-6,-1], head:[2,6,0], gloveL:[.251,-.358,.391] }],
  [.282,{ move:[.041,-.28,.079], ankleR:[-.148,.077,-.437], footR:[58,-8,0],
          poleR:[-.251,.237,.435], gloveL:[.186,-.397,.282], gloveR:[-.324,-.578,.058],
          chest:[11,2,-2], head:[1,1,2] }],
  [.367,{ ...kneeling, chest:[10,0,0], head:[4,0,0], gloveL:[.191,-.39,.307],
          gloveR:[-.299,-.589,.068], bendL:[.79,-.87,-.2], handL:[0,-47,0] }],
  [.437,{ chest:[3,0,0], head:[1,0,0], gloveR:[-.267,-.623,.082] }],
  [.538,{ chest:[17,-2,-2], head:[27,2,2], gloveR:[-.275,-.584,.214],
          bendR:[-.41,-.47,-.8] }],
  [.637,{ chest:[16,-2,-2], head:[24,2,2], gloveR:[-.274,-.589,.207] }],
  [.704,{ ...kneeling, chest:[7,0,0], head:[4,0,0], gloveL:[.19,-.388,.307],
          gloveR:[-.28,-.599,.157], bendL:[.79,-.87,-.2] }],
  [.777,{ move:[.051,-.308,.069], ankleR:[-.143,.079,-.471], footR:[59,-6,0],
          poleR:[-.247,.263,.399], chest:[17,-4,-4], head:[-8,5,3],
          gloveL:[.243,-.346,.305], gloveR:[-.367,-.548,.002] }],
  [.852,{ move:[.016,-.124,.101], ankleR:[-.095,0,0], footR:[11,-19,0],
          ankleL:[.183,0,.389], footL:[0,3,0], chest:[8,-4,-1], head:[-3,3,0],
          gloveL:[.308,-.444,.325], gloveR:[-.327,-.595,.119] }],
  [.914,{ move:[-.032,-.048,.016], ankleL:[.147,.101,.169], footL:[11,8,0],
          footR:[0,-19,0], chest:[-1,1,2], head:[1,-1,-1],
          gloveL:[.313,-.588,.149], gloveR:[-.303,-.626,.029] }],
  [.971,{ move:[0,-.026,0], ankleL:[.095,0,0], footL:[0,19,0], chest:[1,0,0] }],
  [1,{}],
],(p,t)=>{
  const contact = smooth(t,.228,.304)*(1-smooth(t,.754,.816))
  if(!contact) return
  const lower = rotation(p.spine!)
  const upper = lower.clone().multiply(rotation(p.chest!))
  // The front knee moves through the descent and rise. Project its pole
  // onto the equal-link knee circle, then follow the top of the pad.
  const hip = new Vector3(.103,.96,0).add(new Vector3(...p.move!))
  const leg = new Vector3(...p.ankleL!).sub(hip)
  const pole = new Vector3(...p.poleL!).sub(hip)
  pole.addScaledVector(leg,-pole.dot(leg)/leg.lengthSq()).normalize()
  const target = hip.addScaledVector(leg,.5).addScaledVector(pole,Math.sqrt(.44**2-leg.lengthSq()/4))
  const clearance = .122-.004*smooth(t,.46,.532)+.018*(1-smooth(t,.29,.36))+.023*smooth(t,.71,.77)
  target.add(new Vector3(.019,clearance,-.031))
  target.sub(new Vector3(...p.move!))
  target.y -= .96+.12
  target.sub(new Vector3(0,.18,0).applyQuaternion(lower))
  target.applyQuaternion(upper.invert())
  target.y -= .2
  new Vector3(...p.upperArmL!).lerp(target,contact).toArray(p.upperArmL!)
})

const drill: Motion[] = [
  clip('drill','none','drill-attention','차렷','Snap to Attention',1.48,false,attention,
    [[.102,'정면 주시'],[.316,'발 모으기'],[.48,'착지'],[.69,'정렬']],['제식','차렷','정렬'],{yaw:27}),
  clip('drill','none','drill-rest','열중쉬어','Parade Rest',2.62,false,rest,
    [[.116,'체중 이동'],[.323,'발 벌리기'],[.408,'뒷짐'],[.718,'시선 이동']],['제식','열중쉬어','대기'],{yaw:138}),
  clip('drill','none','drill-salute','거수경례','Formal Salute',2.24,false,salute,
    [[.082,'준비'],[.289,'경례'],[.541,'시선 전환'],[.724,'정면'],[.937,'바로']],['제식','경례','의장'],{yaw:-8}),
  clip('drill','none','drill-march','열병 행진','Ceremonial March',1.13,true,march,
    [[0,'왼발 착지'],[.3,'오른발 전진'],[.5,'오른발 착지'],[.8,'왼발 전진']],['열병식','행진','이동'],{yaw:57}),
  clip('drill','none','drill-about','뒤로돌아','About Face',1.79,false,about,
    [[.17,'발 이동'],[.268,'발끝 지지'],[.569,'회전'],[.841,'차렷']],['제식','방향 전환','회전'],{yaw:-99}),
  clip('drill','none','drill-dress','대열 간격 맞추기','Dress the Line',2.26,false,dress,
    [[.084,'우측 확인'],[.24,'팔 펴기'],[.486,'간격 조정'],[.696,'정렬'],[.931,'바로']],['제식','대열','정렬'],{yaw:-19,focus:[.25,.94,0]}),
  clip('drill','none','drill-pledge','국기에 대한 경례','Hand over Heart',3.08,false,pledge,
    [[.108,'국기 주시'],[.313,'경례'],[.703,'목례'],[.932,'바로']],['의식','경례','선서'],{yaw:7}),
  clip('drill','none','drill-tribute','헌사와 묵념','Kneeling Tribute',3.68,false,tribute,
    [[.205,'한 걸음'],[.367,'무릎 꿇기'],[.538,'묵념'],[.704,'고개 들기'],[.852,'기립']],['의식','추모','묵념'],{yaw:52}),
]

export default drill
