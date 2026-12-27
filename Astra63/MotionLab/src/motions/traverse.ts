import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'

type Side = 'L' | 'R'
const sides = ['L', 'R'] as const
const sign = (side: Side) => side === 'L' ? 1 : -1
const smooth = (v: number) => clamp(v)**2 * (3 - 2*clamp(v))
const pi = Math.PI
const cycle = (t: number) => t - Math.floor(t)
const zero: V = [0,0,0]

// Arm targets are positions at the centre of the palm. Work back through the
// 75 mm grip, wrist and elbow so the hand can stay still under a moving torso.
const hip = new Vector3(), chest = new Vector3(), shoulder = new Vector3()
const euler = new Euler(0,0,0,'YXZ'), basis = new Matrix4()
const pelvis = new Quaternion(), torso = new Quaternion(), torsoInverse = new Quaternion(), rot = new Quaternion()
const axis = new Vector3(), pole = new Vector3()
const x = new Vector3(), y = new Vector3(), z = new Vector3()

function body(p: Pose) {
  const angles = ([a,b,c]: V = zero) => rot.setFromEuler(euler.set(rad(a),rad(b),rad(c)))
  hip.fromArray(p.move ?? zero)
  hip.y += .96
  pelvis.copy(angles(p.root))
  chest.set(0,.12,0).applyQuaternion(pelvis).add(hip)
  torso.copy(pelvis).multiply(angles(p.spine))
  chest.add(axis.set(0,.18,0).applyQuaternion(torso))
  torso.multiply(angles(p.chest))
  torsoInverse.copy(torso).invert()
}

function socket(side: Side) {
  return shoulder.set(.205*sign(side),.2,0).applyQuaternion(torso).add(chest)
}

function reach(p: Pose, side: Side, target: V, elbow: V, twist = 0) {
  axis.fromArray(target).sub(socket(side))
  const distance = Math.max(.06, Math.min(.639, axis.length()))
  axis.normalize()
  pole.fromArray(elbow)
  pole.addScaledVector(axis, -axis.dot(pole)).normalize()
  const c = (.30**2 + distance**2 - .34**2) / (.60 * distance)
  const s = Math.sqrt(1 - c*c)
  y.copy(axis).multiplyScalar(-c).addScaledVector(pole,-s)
  z.copy(axis).multiplyScalar(s).addScaledVector(pole,-c)
  x.crossVectors(y,z)
  rot.setFromRotationMatrix(basis.makeBasis(x,y,z))
  rot.premultiply(torsoInverse)
  euler.setFromQuaternion(rot,'YXZ')
  const deg = 180 / pi
  p[`upperArm${side}`] = [euler.x*deg,euler.y*deg,euler.z*deg]
  p[`forearm${side}`] = [-Math.acos((distance**2-.30**2-.34**2)/(.60*.34))*deg,0,0]
  p[`hand${side}`] = [0,twist,0]
}

// Track the palms with the same monotonic curves as the joints. The position
// channels are consumed here and never reach the skeleton as grip rotations.
function hands(p: Pose, hint: V, twist: number) {
  body(p)
  for (const side of sides) {
    const key = `grip${side}` as const, s = sign(side)
    reach(p, side, p[key]!, [s*hint[0],hint[1],hint[2]], s*twist)
    delete p[key]
  }
  return p
}

// The heel, sole and slightly upturned toe are three different pivot points.
function clearance(pitch: number) {
  const a = Math.cos(rad(pitch)), b = Math.sin(rad(pitch))
  return Math.max(.08*a-.072*b, .08*a+.156*b, .062*a+.19*b)
}

function ground(p: Pose) {
  for (const side of sides) {
    const ankle = p[`ankle${side}`]!
    ankle[1] = Math.max(ankle[1],clearance(p[`foot${side}`]![0]))
  }
}

// Mantle a low parapet. The palms take the load at y=.87 while the left knee
// clears the lip. The right boot passes over last, then absorbs the drop.
const palmL: V = [.437,.87,-.068], palmR: V = [-.269,.87,-.064]
const mantleKeys = track([
  [0,{move:[-.023,-.096,-.56],root:[8,-5,-2],spine:[4,0,0],chest:[5,6,2],
    neck:[-7,0,0],head:[-8,-2,0],
    ankleL:[.157,.08,-.391],ankleR:[-.143,.08,-.722],footL:[0,-9,0],footR:[0,-19,0],
    gripL:[.297,1.006,-.197],gripR:[-.292,.947,-.325]}],
  [.116,{move:[.017,-.242,-.477],root:[18,-7,-2],spine:[8,3,0],chest:[5,8,2],
    neck:[-12,0,0],head:[-11,2,0],gripL:palmL,gripR:[-.288,.93,-.075]}],
  [.17,{move:[.029,-.298,-.451],root:[23,-5,-2],spine:[9,2,1],chest:[7,4,0],
    gripL:palmL,gripR:palmR,ankleL:[.157,.08,-.391],ankleR:[-.143,.08,-.722],
    footL:[0,-9,0],footR:[0,-19,0]}],
  [.266,{move:[-.032,-.151,-.376],root:[25,2,5],spine:[10,-5,-2],chest:[6,1,-3],
    neck:[-18,3,0],head:[-15,-2,0],
    ankleL:[.218,.321,-.401],ankleR:[-.157,.123,-.682],footR:[14,-16,0]}],
  [.375,{move:[-.074,.035,-.287],root:[33,11,6],spine:[10,-5,-1],chest:[9,-8,-5],
    ankleL:[.333,.703,-.214],ankleR:[-.172,.266,-.659],footL:[-12,6,0],footR:[42,-17,0]}],
  [.404,{gripR:palmR}],
  [.458,{move:[-.029,.151,-.205],root:[42,17,4],spine:[12,-9,-3],chest:[8,-12,-2],
    neck:[-21,1,0],head:[-18,-4,0],
    ankleL:[.26,.937,-.064],ankleR:[-.216,.41,-.573],footL:[-8,8,0],footR:[62,-21,0],
    gripR:[-.341,1.026,.068]}],
  [.528,{move:[.039,.203,-.109],root:[48,18,2],spine:[10,-8,-1],chest:[9,-11,0],
    ankleL:[.17,.899,.089],ankleR:[-.29,.659,-.41],footL:[0,12,0],footR:[69,-19,0],
    gripL:palmL,gripR:[-.439,1.145,.187]}],
  [.609,{move:[.08,.248,.002],root:[40,17,-1],spine:[11,-9,0],chest:[9,-8,2],
    neck:[-17,2,2],head:[-14,4,0],
    ankleL:[.17,.899,.089],ankleR:[-.351,.957,-.167],footR:[44,-9,0],
    gripL:[.463,1.061,.114],gripR:[-.406,1.267,.282]}],
  [.684,{move:[.079,.212,.142],root:[26,12,0],spine:[7,-6,0],chest:[7,-11,0],
    ankleL:[.17,.907,.091],ankleR:[-.269,1.012,.068],footR:[17,0,0],
    gripL:[.475,1.383,.594],gripR:[-.365,1.328,.306]}],
  [.765,{move:[.026,.118,.31],root:[14,0,2],spine:[4,0,0],chest:[5,-2,-3],
    neck:[-7,1,0],head:[-4,-2,0],
    ankleL:[.147,.946,.106],ankleR:[-.185,.548,.516],footL:[21,7,0],footR:[-9,-7,0],
    gripL:[.473,1.397,.723],gripR:[-.458,1.46,.482]}],
  [.864,{move:[-.037,-.13,.503],root:[12,-10,-1],spine:[10,5,0],chest:[7,9,0],
    ankleL:[.159,.368,.387],ankleR:[-.17,.08,.613],footL:[24,2,0],footR:[0,-6,0],
    gripL:[.316,1.199,1.02],gripR:[-.442,1.089,.927]}],
  [.915,{move:[-.026,-.321,.52],root:[24,-12,-4],spine:[11,8,1],chest:[6,7,2],
    neck:[-12,3,0],head:[-14,-4,0],ankleL:[.148,.08,.367],footL:[0,9,0],
    gripL:[.317,.948,1.176],gripR:[-.377,.823,1.104]}],
  [1,{move:[-.019,-.128,.534],root:[9,-7,0],spine:[5,2,0],chest:[5,4,2],
    neck:[-8,0,0],head:[-9,1,0],gripL:[.308,.895,.873],gripR:[-.305,.868,.715]}],
])

function mantle(t: number) {
  const p = mantleKeys(t)
  const tuck = smooth((t-.38)/.15)*(1-smooth((t-.689)/.191))
  p.poleL = [.56,1.12,p.move![2]+.98]
  p.poleR = [-.60,.91+.54*tuck,p.move![2]+1.18]
  ground(p)
  return hands(p,[.63,-.23,-.94],24)
}

// Move one palm at a time, counter-swinging the hips beneath the loaded arm.
const traverseKeys = track([
  [0,{move:[-.411,.074,-.102],root:[-5,2,0],spine:[-2,0,0],chest:[1,-1,0],
    neck:[-9,10,-4],head:[-5,15,0],gripL:[-.192,2.077,.073],gripR:[-.645,2.077,.073],
    ankleL:[-.285,.388,.034],ankleR:[-.529,.319,-.079],footL:[-58,4,0],footR:[-27,-4,0]}],
  [.108,{move:[-.452,.143,-.061],root:[-8,7,-4],spine:[-3,3,-2],chest:[2,3,4],
    neck:[-12,22,-3],head:[-12,12,-2],gripL:[-.192,2.077,.073],gripR:[-.645,2.077,.073],
    ankleL:[-.317,.448,.043],ankleR:[-.562,.386,.069],footR:[-63,-7,0]}],
  [.184,{move:[-.383,.186,-.063],root:[-12,-2,7],spine:[-1,0,-3],chest:[7,-8,-1],
    gripL:[.036,2.012,-.025],ankleL:[-.147,.574,.074],ankleR:[-.562,.386,.069]}],
  [.249,{move:[-.266,.171,-.069],root:[-10,-7,9],spine:[-2,-4,-2],chest:[3,-3,-3],
    gripL:[.184,2.077,.073],gripR:[-.645,2.077,.073],ankleL:[-.002,.529,.067]}],
  [.327,{move:[-.137,.105,-.116],root:[-6,5,-2],spine:[-1,0,0],chest:[2,1,2],
    neck:[-9,15,1],head:[-6,12,1],gripL:[.184,2.077,.073],gripR:[-.42,2.018,-.03],
    ankleL:[-.002,.529,.067],ankleR:[-.413,.444,-.089],footR:[-16,-17,0]}],
  [.424,{move:[-.011,.077,-.154],root:[-6,9,-5],spine:[0,4,1],chest:[3,1,5],
    gripR:[-.247,2.077,.073],ankleL:[.082,.339,.052],ankleR:[-.18,.351,-.163]}],
  [.525,{move:[-.045,.128,-.089],root:[-7,5,-3],spine:[-3,-2,0],chest:[3,1,3],
    neck:[-10,22,-3],head:[-8,13,0],gripL:[.184,2.077,.073],gripR:[-.247,2.077,.073],
    ankleL:[.076,.425,.04],ankleR:[-.16,.365,.07],footR:[-58,-7,0]}],
  [.62,{move:[.025,.185,-.062],root:[-13,-6,8],spine:[-2,1,0],chest:[5,-4,-2],
    gripL:[.428,2.016,-.036],ankleL:[.29,.632,.081],ankleR:[-.16,.365,.07]}],
  [.68,{move:[.171,.184,-.064],root:[-9,-10,9],spine:[-4,2,-2],chest:[4,-4,0],
    gripL:[.608,2.077,.073],gripR:[-.247,2.077,.073],ankleL:[.484,.484,.05]}],
  [.773,{move:[.299,.112,-.106],root:[-8,4,-3],spine:[-2,3,0],chest:[4,4,2],
    gripR:[.007,1.987,-.034],ankleL:[.484,.484,.05],ankleR:[.107,.413,-.126],footR:[-9,-15,0]}],
  [.861,{move:[.43,.103,-.109],root:[-6,8,-4],spine:[1,1,0],chest:[3,2,3],
    neck:[-10,14,2],head:[-7,11,0],gripR:[.18,2.077,.073],
    ankleL:[.567,.402,.065],ankleR:[.305,.375,-.158]}],
  [1,{move:[.396,.062,-.088],root:[-6,1,0],spine:[-1,0,0],chest:[1,-1,0],
    neck:[-12,3,0],head:[-12,2,0],ankleL:[.519,.35,.037],ankleR:[.283,.319,-.054],footR:[-37,0,0]}],
])

function shimmy(t: number) {
  return hands(traverseKeys(t),[.82,-.3,-.62],-31)
}

// Crawl with the planted knee almost brushing the ground. Solve the ankle
// from this knee, instead of asking a planted toe to determine knee height.
function crawl(t: number): Pose {
  const sway = wave(t), pull = wave(t,.25), lift = wave(t*2,-.07)
  const p: Pose = {
    move:[.049*sway,-.65+.013*lift,-.05+.024*wave(t*2,.11)],
    root:[79+2*lift,5*pull,4*sway],spine:[4-1.4*lift,-4*pull,-6*sway],
    chest:[-8,-6*pull,3*sway],neck:[-31,4*pull,-3*sway],head:[-24,5*pull,2*sway],
  }
  body(p)
  for (const side of sides) {
    const s = sign(side), phase = t + (s < 0 ? .5 : 0)
    const recovery = Math.max(0, -wave(phase))**2
    const gather = .5 + .5*wave(phase,.17)
    const leg = x.set(s*.103,0,0).applyQuaternion(pelvis).add(hip)
    const dx = s*(.125+.221*gather), dy = .101+.044*recovery-leg.y
    const knee: V = [leg.x+dx,leg.y+dy,leg.z-Math.sqrt(.44**2-dx*dx-dy*dy)]
    const pitch = 69+12*gather, ankleY = clearance(pitch)+.056*recovery
    const inward = s*(.076+.141*gather)
    const dz = Math.sqrt(.44**2-(ankleY-knee[1])**2-inward*inward)
    p[`pole${side}`] = knee
    p[`ankle${side}`] = [knee[0]-inward,ankleY,knee[2]-dz]
    p[`foot${side}`] = [pitch,s*(12+19*gather),0]
    const a = socket(side)
    const ex = s*(.103+.051*recovery), ez = -.044+.145*wave(phase,.22)
    const ey = -Math.sqrt(.30**2-ex*ex-ez*ez)
    const hx = -s*(.119+.055*wave(phase)), hy = .078+.081*recovery-a.y-ey
    const hz = Math.sqrt(.34**2-hx*hx-hy*hy)
    reach(p,side,[a.x+ex+hx,a.y+ey+hy,a.z+ez+hz],[ex,ey,ez],s*42)
  }
  return p
}

// The stance foot travels backwards at a fixed rate. Match that velocity at
// both ends of the swing, including a small heel lead just before landing.
function stride(phase: number, stance: number, half: number) {
  const u = clamp((phase-stance)/(1-stance))
  const z = half - 2*half*phase/stance + 2*half*smooth(u)/stance
  return { z, u, lift: Math.sin(pi*u)**2 }
}

function wade(t: number): Pose {
  const shift = wave(t,-.01), turn = wave(t,.17), bob = wave(t*2,-.31)
  const p: Pose = {
    move:[.086*shift,-.151+.031*bob,.019*wave(t*2,-.12)],
    root:[7+2*bob,7*turn,3*shift],spine:[5-bob,-10*turn,-6*shift],
    chest:[4-2*bob,-9*turn,2*shift],neck:[-6,6*turn,2*shift],
    head:[-7+3*wave(t*2,.2),5*turn,0],
  }
  body(p)
  for (const side of sides) {
    const s = sign(side), phase = cycle(t + (s < 0 ? .5 : 0))
    const step = stride(phase,.618,.27)
    const pitch = -11+39*smooth((phase-.43)/.26)-39*smooth((step.u-.2)/.72)
      +11*smooth(phase/.12)-11*smooth((step.u-.66)/.34)
    p[`ankle${side}`] = [
      s*(.145+.103*step.lift),clearance(pitch)+.223*step.lift,step.z+.121*step.lift,
    ]
    p[`foot${side}`] = [pitch,s*(12+11*step.lift),0]
    // Scoop out to the side on the loaded leg. The recovering hand rides
    // above the surface while the opposite knee pushes through the water.
    const stroke = wave(phase,.22), sweep = wave(phase)
    const a = socket(side)
    const hand: V = [a.x+s*(.22+.117*sweep),a.y-.314+.068*stroke,a.z+.211-.224*stroke]
    reach(p,side,hand,[.95,-.04,-.8],s*(26+12*sweep))
  }
  return p
}

// A full breaststroke starts and ends in a streamline. The hands turn in
// before the heels recover, then the feet snap together for a long glide.
const glide: Pose = {
  move:[0,-.318,.016],root:[88,0,0],spine:[-2,0,0],chest:[-4,0,0],
  neck:[-11,0,0],head:[-8,0,0],
  gripL:[-.137,-.025,.612],thighL:[-8,3,1],shinL:[13,0,0],footL:[72,0,0],
}
const swimKeys = track([
  [0,glide],
  [.138,{move:[0,-.35,-.022],root:[92,0,0],spine:[-4,0,0],chest:[-8,0,0],
    neck:[-15,0,0],head:[-10,0,0],gripL:[.087,-.128,.598],
    thighL:[-6,4,2],shinL:[10,0,0],footL:[74,0,0]}],
  [.296,{move:[0,-.364,-.066],root:[89,0,0],spine:[-9,0,0],chest:[-15,0,0],
    neck:[-23,0,0],head:[-17,0,0],gripL:[.366,-.238,.298],
    thighL:[-11,5,5],shinL:[18,0,0]}],
  [.437,{move:[0,-.293,-.039],root:[83,0,0],spine:[-14,0,0],chest:[-18,0,0],
    neck:[-28,0,0],head:[-16,0,0],gripL:[.248,-.34,-.031],
    thighL:[-26,11,13],shinL:[47,0,0],footL:[48,9,0]}],
  [.536,{move:[0,-.26,.007],root:[83,0,0],spine:[-13,0,0],chest:[-16,0,0],
    neck:[-23,0,0],head:[-13,0,0],gripL:[-.074,-.344,.084],
    thighL:[-44,19,19],shinL:[91,0,0],footL:[17,23,3]}],
  [.619,{move:[0,-.252,.043],root:[87,0,0],spine:[-7,0,0],chest:[-9,0,0],
    neck:[-14,0,0],head:[-8,0,0],gripL:[-.136,-.217,.274],
    thighL:[-55,31,26],shinL:[111,0,0],footL:[9,29,4]}],
  [.707,{move:[0,-.265,.06],root:[94,0,0],spine:[-1,0,0],chest:[-3,0,0],
    neck:[-9,0,0],head:[-6,0,0],gripL:[-.127,-.106,.507],
    thighL:[-34,20,33],shinL:[77,0,0],footL:[21,15,0]}],
  [.824,{move:[0,-.283,.087],root:[97,0,0],spine:[0,0,0],chest:[-1,0,0],
    neck:[-8,0,0],head:[-5,0,0],gripL:[-.137,-.012,.607],
    thighL:[-12,9,12],shinL:[24,0,0],footL:[55,5,0]}],
  [.918,{move:[0,-.302,.042],root:[92,0,0],spine:[-1,0,0],chest:[-2,0,0],
    neck:[-10,0,0],head:[-7,0,0],gripL:[-.137,-.018,.614],
    thighL:[-6,3,1],shinL:[9,0,0],footL:[74,0,0]}],
  [1,glide],
])

function swim(t: number) {
  const p = swimKeys(t)
  body(p)
  const [out, down, ahead] = p.gripL!
  delete p.gripL
  for (const side of sides) {
    const s = sign(side)
    const a = socket(side)
    reach(p,side,[a.x+s*out,a.y+down,a.z+ahead],[s*.92,.135,-.51],s*(48+17*wave(t)))
  }
  for (const key of ['thigh','shin','foot'] as const) {
    const [rx,ry,rz] = p[`${key}L`]!
    p[`${key}R`] = [rx,-ry,-rz]
  }
  return p
}

function balance(t: number): Pose {
  // A gust from the left first deflects the shoulders, then the pelvis. The
  // free foot describes a wider arc to recover without crossing the rope.
  const gust = Math.exp(-59*(1-Math.cos(2*pi*(t-.701))))
  const catchHip = Math.exp(-23*(1-Math.cos(2*pi*(t-.755))))
  const sway = wave(t,-.041), shoulders = wave(t,.05), pitch = wave(2*t,-.25)
  const p: Pose = {
    move:[.033*sway-.047*catchHip,-.073+.019*pitch-.051*catchHip,.012*wave(2*t,.06)],
    root:[3+1.5*pitch,4*wave(t,.28),-3*sway+4*catchHip],
    spine:[1,-6*wave(t,.23),6*shoulders+9*gust],
    chest:[2,-4*wave(t,.16),3*shoulders+6*gust-8*catchHip],
    neck:[1,4*wave(t,.16),-4*shoulders-6*gust],head:[12+2*pitch,0,-3*shoulders-5*gust],
  }
  for (const side of sides) {
    const s = sign(side), phase = cycle(t+(s < 0 ? .5 : 0))
    const step = stride(phase,.635,.209)
    const roll = wave(phase,.14), counter = wave(phase,-.068)
    const flex = -9 + 9*smooth(phase/.12) + 17*smooth((phase-.51)/.17)
      -26*smooth((step.u-.14)/.775)
    p[`ankle${side}`] = [
      s*(.013+.139*step.lift) + (s > 0 ? .104*catchHip : 0),
      clearance(flex)+.079*step.lift+(s > 0 ? .043*catchHip : 0), step.z,
    ]
    p[`foot${side}`] = [flex,s*(1+9*step.lift),0]
    p[`upperArm${side}`] = [4+7*counter,s*(3+7*roll),s*(81+12*roll)+15*gust-19*catchHip]
    p[`forearm${side}`] = [-14-8*counter-19*gust,s*7,s*(3+4*roll)]
    p[`hand${side}`] = [5+9*roll,s*49,s*(9*counter+17*gust)]
  }
  return p
}

const wallDuration = 1.93
const wallPlant: V = [.179,1.018,.532]
const wallKeys = track([
  [0,{move:[-.018,-.105,-.56],root:[13,-6,0],spine:[6,3,-2],chest:[4,-11,0],
    neck:[-10,4,0],head:[-12,5,0],
    ankleL:[.12,.08,-.414],footL:[0,3,0],ankleR:[-.139,.176,-.831],footR:[27,-5,0],
    upperArmL:[37,-8,19],forearmL:[-38,0,0],upperArmR:[-24,8,-24],forearmR:[-65,0,0]}],
  [.113,{move:[.047,-.179,-.366],root:[17,9,3],spine:[8,-6,-3],chest:[5,9,2],
    neck:[-14,-5,0],head:[-14,-3,0],ankleL:[.12,.08,-.414],footL:[0,3,0],
    ankleR:[-.114,.142,-.191],footR:[-8,0,0],
    upperArmL:[-21,-4,24],forearmL:[-75,0,0],upperArmR:[29,10,-17],forearmR:[-39,0,0]}],
  [.166,{move:[-.019,-.287,-.268],root:[17,12,0],spine:[7,-8,-3],chest:[3,7,4],
    ankleL:[.122,.14,-.417],footL:[19,3,0],ankleR:[-.112,.08,-.161],footR:[0,0,0],
    upperArmL:[-36,-11,32],forearmL:[-77,-10,0],upperArmR:[30,11,-25],forearmR:[-46,-6,0]}],
  [.232,{move:[-.034,-.082,-.167],root:[8,5,-3],spine:[4,-3,1],chest:[4,2,1],
    neck:[-12,0,1],head:[-9,-9,0],
    ankleL:[.156,.418,-.051],footL:[-14,7,0],ankleR:[-.116,.141,-.178],footR:[20,0,0],
    upperArmL:[-13,9,41],forearmL:[-55,0,0],upperArmR:[-29,18,-35],forearmR:[-55,-9,0]}],
  [.297,{move:[-.006,.084,-.053],root:[-3,-6,0],spine:[0,-3,2],chest:[-3,-8,-2],
    ankleL:[.183,.812,.329],footL:[-65,2,0],ankleR:[-.149,.378,-.311],footR:[43,-6,0],
    upperArmL:[21,13,41],forearmL:[-57,0,0],upperArmR:[-77,6,-23],forearmR:[-49,-12,0]}],
  [.341,{move:[.014,.17,.053],root:[-11,-9,-4],spine:[-4,-8,2],chest:[-3,-12,0],
    neck:[8,-12,1],head:[2,-17,2],ankleL:wallPlant,footL:[-90,0,0],
    ankleR:[-.183,.552,-.256],footR:[67,-18,0],
    upperArmL:[27,9,38],forearmL:[-45,0,0],upperArmR:[-84,14,-25],forearmR:[-35,-3,0]}],
  [.393,{move:[.004,.129,.097],root:[-17,-19,-9],spine:[-2,-10,-2],chest:[1,-14,2],
    neck:[10,-18,1],head:[3,-27,-3],ankleL:wallPlant,footL:[-90,0,0],
    ankleR:[-.276,.672,-.247],footR:[49,-38,4],
    upperArmL:[39,15,49],forearmL:[-71,0,0],upperArmR:[-53,10,-53],forearmR:[-57,5,0]}],
  [.459,{move:[-.082,.222,-.037],root:[-11,-42,-11],spine:[2,-14,-5],chest:[7,-20,1],
    neck:[8,-16,0],head:[-1,-19,3],ankleL:wallPlant,footL:[-90,0,0],
    ankleR:[-.393,.888,-.141],footR:[27,-64,4],
    upperArmL:[-12,14,84],forearmL:[-44,3,0],upperArmR:[-62,-19,-66],forearmR:[-39,6,0]}],
  [.551,{move:[-.172,.466,-.197],root:[-3,-91,-12],spine:[12,-14,0],chest:[8,-11,6],
    neck:[-3,-19,0],head:[-4,-14,4],
    ankleL:[-.051,.946,.261],footL:[-17,-66,2],ankleR:[-.294,1.005,-.341],footR:[39,-124,2],
    upperArmL:[-21,-8,57],forearmL:[-65,6,0],upperArmR:[-15,4,-48],forearmR:[-86,9,0]}],
  [.638,{move:[-.255,.415,-.367],root:[9,-133,-9],spine:[13,-10,4],chest:[8,-7,6],
    neck:[-13,-6,0],head:[-7,-3,3],
    ankleL:[-.286,.953,-.126],footL:[18,-121,2],ankleR:[-.217,.804,-.536],footR:[11,-149,0],
    upperArmL:[-12,-6,48],forearmL:[-65,0,0],upperArmR:[11,8,-63],forearmR:[-62,0,0]}],
  [.717,{move:[-.324,.123,-.509],root:[7,-153,-4],spine:[7,-7,3],chest:[3,-3,5],
    neck:[-5,2,0],head:[-4,4,0],
    ankleL:[-.427,.443,-.274],footL:[27,-143,0],ankleR:[-.251,.365,-.681],footR:[-9,-161,0],
    upperArmL:[-9,-13,76],forearmL:[-46,0,0],upperArmR:[10,11,-79],forearmR:[-32,0,0]}],
  [.773,{move:[-.356,-.093,-.593],root:[11,-159,1],spine:[6,-5,1],chest:[5,3,1],
    ankleL:[-.451,.223,-.393],footL:[21,-151,0],ankleR:[-.265,.08,-.711],footR:[0,-166,0],
    upperArmL:[-24,-13,58],forearmL:[-32,0,0],upperArmR:[-16,11,-52],forearmR:[-36,0,0]}],
  [.844,{move:[-.374,-.325,-.641],root:[25,-163,4],spine:[12,-1,-1],chest:[9,4,-3],
    neck:[-17,2,0],head:[-14,0,-3],
    ankleL:[-.498,.08,-.487],footL:[0,-138,0],
    upperArmL:[-34,-16,38],forearmL:[-38,0,0],upperArmR:[-27,12,-34],forearmR:[-34,0,0]}],
  [1,{move:[-.377,-.11,-.633],root:[7,-161,0],spine:[4,0,0],chest:[4,4,0],
    neck:[-7,1,0],head:[-9,3,0],upperArmL:[9,-8,19],forearmL:[-35,0,0],
    upperArmR:[14,7,-19],forearmR:[-33,0,0]}],
])

function wall(t: number) {
  const p = wallKeys(t)
  // Interpolate the two flights with gravity, preserving both contact heights.
  for (const [a,b,from,to] of [[.232,.341,-.082,.17],[.459,.773,.222,-.093]]) {
    if (t <= a || t >= b) continue
    const u = (t-a)/(b-a)
    p.move![1] = from + u*(to-from) + 4.905*((b-a)*wallDuration)**2*u*(1-u)
  }
  const yaw = rad(p.root![1])
  const load = smooth((t-.184)/.114)*(1-smooth((t-.462)/.162))
  for (const side of sides) {
    const s = sign(side), lead = s > 0
    const heading = yaw + s*.203 + load*(lead ? .46 : -.31)
    p[`pole${side}`] = [p.move![0]+Math.sin(heading),.86+(lead ? 1.5 : .65)*load,
      p.move![2]+Math.cos(heading)]
  }
  ground(p)
  // Blend the free arm into a braced palm on the wall during the rebound.
  const brace = smooth((t-.264)/.117)*(1-smooth((t-.439)/.142))
  if (brace > 0) {
    body(p)
    const a = socket('L')
    rot.copy(torso).multiply(new Quaternion().setFromEuler(
      euler.set(rad(p.upperArmL![0]),rad(p.upperArmL![1]),rad(p.upperArmL![2]))))
    const elbow = x.set(0,-.3,0).applyQuaternion(rot)
    rot.multiply(new Quaternion().setFromEuler(euler.set(rad(p.forearmL![0]),0,0)))
    const hand = y.set(0,-.34,0).applyQuaternion(rot).add(elbow).add(a)
    hand.lerp(z.set(.264,1.498,.538),brace)
    hand.z = Math.min(.538, hand.z)
    elbow.lerp(z.set(.286,-.306,-.033),brace)
    reach(p,'L',hand.toArray(),elbow.toArray(),24*brace)
  }
  return p
}

// A 2.16 m pendulum. Both grips remain on the line through a common overhead
// anchor. Pulling up on the downswing lets the knees lead the next arc.
function swing(t: number): Pose {
  const theta = rad(32)*wave(t,.25), push = wave(t,.044), pull = wave(2*t,-.15)
  const along = Math.sin(theta), rise = Math.cos(theta)
  const length = 2.107 - .053*pull
  const p: Pose = {
    move:[.028*wave(t,-.09),3.263-length*rise+.254*along-.96,-length*along-.254*rise],
    root:[theta*180/pi+3*push,5*wave(t,.28),-4*push],
    spine:[-5+5*wave(t,-.06),-4*push,3*push],
    chest:[4-4*push,5*wave(t,-.11),3],
    neck:[-7-8*wave(t,.21),-4*wave(t,.28),-3],head:[-6-6*wave(t,.18),3*push,0],
    gripL:[.021,3.263-1.33*rise,-1.33*along],
    gripR:[-.021,3.263-1.144*rise,-1.144*along],
  }
  for (const side of sides) {
    const s = sign(side), lag = wave(t,-.06+s*.04)
    p[`thigh${side}`] = [-29-29*push+s*11*wave(t,.18),s*4,s*(8+3*lag)]
    p[`shin${side}`] = [51-27*lag+10*pull+s*8*push,0,0]
    p[`foot${side}`] = [12+14*wave(t,-.161+s*.026),s*3,0]
  }
  return hands(p,[.89,-.09,-.71],-25)
}

const common = { group:'traverse', weapon:'none' } as const
const motions: Motion[] = [
  {
    ...common,id:'rampart-mantle',title:'성벽 턱 넘기',en:'Rampart Mantle',
    duration:2.48,loop:false,sample:mantle,yaw:-63,height:2.39,
    markers:[{at:.17,label:'양손 짚기'},{at:.458,label:'무릎 넘기기'},{at:.609,label:'밀어내기'},{at:.864,label:'착지'}],
    tags:['장애물','파쿠르','담장','vault','climb'],
    cues:[{at:.864,end:.982,kind:'dust',anchor:'footR',scale:.46}],
  },
  {
    ...common,id:'eaves-shimmy',title:'처마 아래 옆이동',en:'Eaves Shimmy',
    duration:2.38,loop:false,sample:shimmy,yaw:-24,height:2.37,
    markers:[{at:.108,label:'당기기'},{at:.249,label:'왼손 걸기'},{at:.424,label:'오른손 옮기기'},{at:.68,label:'다시 뻗기'},{at:.861,label:'고정'}],
    tags:['매달리기','난간','절벽','ledge','hang'],
  },
  {
    ...common,id:'badger-crawl',title:'바위틈 낮은 포복',en:'Badger Crawl',
    duration:1.96,loop:true,sample:crawl,yaw:-52,focus:[0,.424,0],height:2.15,
    markers:[{at:0,label:'왼팔 뻗기'},{at:.25,label:'당기기'},{at:.5,label:'오른팔 뻗기'},{at:.75,label:'밀기'}],
    tags:['기어가기','은신','낮은 자세','prone'],
  },
  {
    ...common,id:'reedwater-wade',title:'깊은 여울 헤치기',en:'Reedwater Wade',
    duration:2.17,loop:true,sample:wade,yaw:-43,height:2.29,
    markers:[{at:0,label:'왼발 디디기'},{at:.29,label:'물 가르기'},{at:.5,label:'오른발 디디기'},{at:.8,label:'무릎 들기'}],
    tags:['물속','도하','강','water','ford'],
  },
  {
    ...common,id:'tidepool-breaststroke',title:'잔물결 평영',en:'Tidepool Breaststroke',
    duration:2.36,loop:true,sample:swim,yaw:-56,focus:[0,.68,.055],height:2.19,
    markers:[{at:.138,label:'물 잡기'},{at:.437,label:'호흡'},{at:.619,label:'발 당기기'},{at:.824,label:'차고 뻗기'}],
    tags:['수영','헤엄','swim','water'],
  },
  {
    ...common,id:'spire-tightrope',title:'첨탑 외줄 걷기',en:'Spire Tightrope',
    duration:2.54,loop:true,sample:balance,yaw:-22,height:2.39,
    markers:[{at:0,label:'발끝 맞추기'},{at:.5,label:'체중 이동'},{at:.701,label:'돌풍'},{at:.833,label:'중심 잡기'}],
    tags:['균형','줄타기','좁은 길','balance'],
  },
  {
    ...common,id:'windwall-rebound',title:'벽 차고 돌아뛰기',en:'Windwall Rebound',
    duration:wallDuration,loop:false,sample:wall,yaw:-71,height:2.66,
    markers:[{at:.232,label:'도약'},{at:.341,label:'벽 딛기'},{at:.459,label:'반동'},{at:.638,label:'반회전'},{at:.773,label:'착지'}],
    tags:['월킥','파쿠르','벽점프','wall kick','parkour'],
    cues:[{at:.341,end:.494,kind:'spark',anchor:'footL',scale:.33},{at:.773,end:.924,kind:'dust',anchor:'footR',scale:.55}],
  },
  {
    ...common,id:'belfry-swing',title:'종루 밧줄 그네',en:'Belfry Rope Swing',
    duration:3.04,loop:true,sample:swing,yaw:-53,focus:[0,1.32,0],height:2.57,
    markers:[{at:0,label:'뒤로 젖히기'},{at:.25,label:'힘 싣기'},{at:.5,label:'앞으로 뻗기'},{at:.75,label:'다리 접기'}],
    tags:['로프','매달리기','진자','pendulum'],
  },
]

export default motions
