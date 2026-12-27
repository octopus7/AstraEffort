import { Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import { createRig } from '../rig'
import type { Joint, Motion, Pose, V } from '../types'

type Key = [number, Pose]
type Sampler = (t: number) => Pose
type Jump = [load: number, off: number, land: number, settle: number]
const { sin, cos, sqrt, min, max } = Math

// Angles are local. Keep the gaze independent of torso counter-rotation.
export function body(move: V, root: V, spine: V, chest: V, look: V): Pose {
  return {
    move, root, spine, chest,
    neck: [look[0]*.46, look[1]*.46, look[2]*.46],
    head: [look[0]*.54, look[1]*.54, look[2]*.54],
  }
}
export function arms(l: V, bendL: number, r: V, bendR: number, draw = 4): Pose {
  return {
    upperArmL: l, forearmL: [-bendL, 0, -draw],
    upperArmR: r, forearmR: [-bendR, 0, draw],
  }
}
const guard = arms([-26, -12, 19], 74, [-6, 21, -21], 94, 9)
const ready = (x = 0, z = 0): Pose => ({
  ...body([x, -.061, z], [3, -11, 0], [5, -6, 0], [-2, 1, 0], [-6, 16, 0]),
  ...guard,
  ankleL: [x+.186, 0, z+.175], ankleR: [x-.186, 0, z-.175],
  footL: [0, 4, 0], footR: [0, -23, 0],
})

// Ground keys specify the height of the sole. Rotate around the heel, ball,
// then upturned toe of the boot without translating the contact patch.
const tip = Math.atan2(.080-.062, .190-.156)
function pivot(ankle: V, foot: V) {
  const a = rad(foot[0]), yaw = rad(foot[1])
  const edge = a < 0 ? -.072 : .156
  const u = min(a, tip)
  let advance = .08*sin(u) + edge*(1-cos(u))
  if (a > tip) advance += .062*(sin(a)-sin(tip)) + .19*(cos(tip)-cos(a))
  ankle[0] += advance*sin(yaw)
  ankle[1] += a > tip ? .062*cos(a)+.19*sin(a) : .08*cos(a)+edge*sin(a)
  ankle[2] += advance*cos(yaw)
}

// Use the tangent of the free-flight parabola for both the push and the
// landing compression. The pelvis should not pause on leaving the floor.
function flightAxis([load,off,land,settle]: Jump, a: number, b: number, c: number, d: number, rise: number) {
  const launch = (c-b+4*rise)/(land-off)
  const impact = (c-b-4*rise)/(land-off)
  return (t: number) => {
    if (t < off) {
      const u = (t-load)/(off-load)
      return a+u*u*((3-2*u)*(b-a)-(1-u)*(off-load)*launch)
    }
    if (t > land) {
      const u = (settle-t)/(settle-land)
      return d+u*u*((3-2*u)*(c-d)+(1-u)*(settle-land)*impact)
    }
    const u = (t-off)/(land-off)
    return b*(1-u)+c*u+4*rise*u*(1-u)
  }
}

export function grounded(keys: Key[], jump?: Jump, rise = 0): Sampler {
  const sample = track(keys)
  const plant = (t: number) => {
    const p = sample(t)
    const m = p.move!, l = p.ankleL!, r = p.ankleR!
    pivot(l, p.footL!)
    pivot(r, p.footR!)
    const [pitch, yaw, roll] = p.root!.map(rad)
    const hx = .103*(cos(yaw)*cos(roll) + sin(yaw)*sin(pitch)*sin(roll))
    const hy = .103*cos(pitch)*sin(roll)
    const hz = .103*(cos(yaw)*sin(pitch)*sin(roll) - sin(yaw)*cos(roll))
    // Lower the pelvis to keep the farther leg within reach in a wide plant.
    for (const s of [1, -1]) {
      const a = s === 1 ? l : r
      const d2 = (m[0]+s*hx-a[0])**2 + (m[2]+s*hz-a[2])**2
      const ceiling = a[1] - .96 - s*hy + sqrt(max(0, .877**2-d2))
      const blend = max(0, .018-Math.abs(ceiling-m[1]))
      m[1] = min(m[1], ceiling) - blend*blend/.072
    }
    return p
  }
  if (!jump) return plant
  const [load,off,land,settle] = jump
  const y = (t: number) => plant(t).move![1]
  const height = flightAxis(jump,y(load),y(off),y(land),y(settle),rise)
  return t => {
    const p = plant(t)
    if (t < load || t > settle) return p
    const h = height(t)-p.move![1]
    if (t > off && t < land) {
      p.ankleL![1] += h
      p.ankleR![1] += h
      p.move![1] += h
    } else p.move![1] += min(0,h)
    return p
  }
}

const leap = grounded([
  [0, ready(0, -.64)],
  [.09, {
    ...body([-.028,-.15,-.67], [8,-15,1], [12,-3,1], [4,9,0], [-21,9,-1]),
    ...arms([10,-8,26],52, [17,12,-26],63),
  }],
  [.155, {
    ...body([-.06,-.32,-.705], [17,-14,0], [15,5,3], [6,8,0], [-36,3,-2]),
    ...arms([35,0,38],18, [22,3,-32],32),
    footR:[0,-23,0],
  }],
  [.2, {
    ...body([-.018,-.19,-.625], [10,-13,-2], [11,9,0], [3,14,-3], [-29,-7,1]),
    ...arms([32,7,30],33, [-23,3,-19],55),
    ankleR:[-.186,0,-.815], footR:[24,-23,0], footL:[0,4,0],
  }],
  [.25, {
    ...body([.046,.014,-.51], [5,-10,-4], [4,12,0], [1,14,-4], [-16,-12,3]),
    ...arms([29,2,22],47, [-81,14,-16],57),
    ankleR:[-.191,.078,-.835], footR:[40,-13,0], ankleL:[.186,0,-.465], footL:[23,4,0],
  }],
  [.38, {
    ...body([.013,.005,-.226], [6,-21,0], [5,16,4], [-2,19,-5], [-13,-11,2]),
    ...arms([43,-5,40],26, [-128,6,-28],39),
    ankleL:[.195,.24,.045], footL:[15,8,0],
    ankleR:[-.218,.204,-.716], footR:[62,-25,0],
  }],
  [.485, {
    ...body([0,-.05,-.002], [10,-22,0], [9,22,0], [1,16,-6], [-12,-16,4]),
    ...arms([28,-4,62],15, [-99,3,-42],33),
    ankleL:[.221,.345,.193], footL:[14,4,0],
    ankleR:[-.231,.245,-.502], footR:[61,-16,0],
  }],
  [.61, {
    ...body([-.016,-.046,.265], [2,-14,3], [3,11,0], [0,14,-4], [4,-8,1]),
    ...arms([-11,4,60],26, [-51,16,-51],40),
    ankleL:[.196,.15,.587], footL:[-6,5,0],
    ankleR:[-.197,.191,-.194], footR:[46,-18,0],
  }],
  [.715, {
    ...body([.027,-.077,.494], [1,-11,3], [6,6,0], [-1,11,2], [2,-6,-3]),
    ...arms([-34,-6,45],43, [-27,14,-43],52),
    ankleL:[.186,0,.815], footL:[-12,4,0],
    ankleR:[-.186,.072,.299], footR:[30,-23,0],
  }],
  [.755, {
    move:[.051,-.17,.587], footL:[0,4,0],
    ankleR:[-.186,0,.465], footR:[14,-23,0],
  }],
  [.807, {
    ...body([.035,-.354,.678], [17,-14,-2], [18,-6,0], [9,4,1], [-33,14,2]),
    ...arms([-20,-14,28],52, [12,20,-33],33), footR:[0,-23,0],
  }],
  [.887, {
    ...body([-.006,-.153,.659], [6,-12,1], [9,-6,2], [2,2,0], [-16,15,0]),
    ...arms([-29,-9,24],61, [4,22,-25],72),
  }],
  [1, ready(0,.64)],
], [.155,.25,.715,.807], .623)

// A cross-body feint, a short bound, then a delayed closing step. The
// outside boot takes the weight while the other foot is still airborne.
const sideStep = grounded([
  [0, ready(.545)],
  [.135, {
    ...body([.634,-.176,.033], [7,-19,-5], [9,-8,-9], [5,4,-6], [-18,25,14]),
    ...arms([-36,1,26],67, [-15,29,-17],97,12),
    ankleR:[.359,0,-.175], footR:[5,-23,0],
  }],
  [.22, {
    ...body([.461,-.273,.016], [10,-6,7], [14,-9,10], [3,-3,11], [-24,21,-19]),
    ...arms([-24,-32,22],81, [6,8,-37],68),
    ankleR:[.118,.082,-.176], footR:[17,-32,0], footL:[0,4,0],
  }],
  [.314, {
    ...body([.23,-.171,-.016], [7,-1,5], [11,-4,15], [2,4,15], [-18,10,-21]),
    ...arms([-21,-28,23],74, [17,0,-50],54),
    ankleR:[-.227,.115,-.164], footR:[1,-34,0], ankleL:[.731,0,.175], footL:[21,4,0],
  }],
  [.406, {
    ...body([-.085,-.151,-.041], [7,2,5], [8,3,8], [1,6,8], [-14,-9,-15]),
    ...arms([2,-9,47],47, [-13,9,-57],51),
    ankleL:[.372,.079,.15], footL:[30,12,0],
    ankleR:[-.57,.077,-.16], footR:[-7,-32,0],
  }],
  [.494, {
    ...body([-.348,-.14,-.024], [4,6,-2], [9,2,1], [4,1,6], [-14,-4,-5]),
    ...arms([20,-7,59],30, [-25,16,-44],66),
    ankleL:[.081,.096,.169], footL:[30,13,0],
    ankleR:[-.731,0,-.175], footR:[-5,-23,0],
  }],
  [.586, {
    ...body([-.604,-.32,.014], [10,-1,-6], [15,-7,-13], [6,-11,-6], [-27,19,16]),
    ...arms([-12,6,51],51, [-29,30,-24],85),
    ankleL:[-.076,0,.175], footL:[6,9,0], footR:[0,-23,0],
  }],
  [.68, {
    ...body([-.558,-.209,.043], [6,-9,-2], [10,-12,-6], [4,-2,-3], [-17,24,8]),
    ankleL:[-.076,0,.175], footL:[0,9,0],
  }],
  [.788, {
    ...body([-.579,-.109,.013], [5,-12,4], [6,-9,4], [1,0,2], [-10,21,-8]),
    ...arms([-39,-9,22],66, [-4,28,-21],84),
    ankleL:[-.223,.076,.188], footL:[7,7,0],
  }],
  [.882, { ankleL:[-.359,0,.175], footL:[0,4,0], move:[-.535,-.097,.005] }],
  [1, ready(-.545)],
], [.22,.314,.494,.586], .047)

const backdash = grounded([
  [0, ready(0,.628)],
  [.125, {
    ...body([.04,-.188,.733], [10,-13,2], [11,-6,0], [5,0,0], [-25,19,-2]),
    ...arms([-39,-21,21],76, [-26,28,-18],92,12),
    ankleR:[-.186,0,.453], footR:[0,-23,0],
  }],
  [.20, {
    ...body([.025,-.265,.651], [2,-16,3], [4,-6,1], [-3,3,0], [-3,19,-3]),
    ...arms([-59,-12,24],54, [-49,17,-26],68),
    ankleR:[-.189,.056,.391], footR:[10,-23,0], footL:[0,4,0],
  }],
  [.286, {
    ...body([.002,-.063,.443], [-10,-15,5], [-2,-3,3], [-6,2,0], [20,15,-5]),
    ...arms([-46,-6,38],40, [-38,11,-41],54),
    ankleL:[.186,0,.803], footL:[17,4,0], ankleR:[-.205,.124,.196], footR:[25,-23,0],
  }],
  [.334,{ankleL:[.185,.058,.674]}],
  [.424, {
    ...body([-.032,-.055,.005], [-13,-15,3], [0,-2,1], [-2,3,-2], [17,15,-1]),
    ...arms([-44,-10,49],29, [-29,17,-51],45),
    ankleL:[.179,.113,.307], footL:[32,6,0],
    ankleR:[-.217,.124,-.317], footR:[42,-19,0],
  }],
  [.552, {
    ...body([-.064,-.05,-.447], [-3,-10,0], [6,1,0], [2,4,1], [-3,7,0]),
    ...arms([-53,-12,31],44, [-15,17,-35],56),
    ankleR:[-.186,0,-.803], footR:[28,-23,0],
    ankleL:[.187,.047,-.143], footL:[21,6,0],
  }],
  [.636, {
    ...body([-.038,-.268,-.655], [11,-11,-4], [14,-5,0], [5,4,2], [-27,12,5]),
    ...arms([-19,-3,40],68, [24,14,-44],38),
    ankleL:[.186,0,-.453], footL:[4,4,0], footR:[0,-23,0],
  }],
  [.735, {
    ...body([.017,-.175,-.671], [7,-16,0], [9,-6,0], [4,1,-3], [-19,22,1]),
    ...arms([-28,-19,23],75, [17,10,-24],64), footL:[0,4,0],
  }],
  [.9, { move:[.006,-.055,-.62], ...guard }],
  [1, ready(0,-.628)],
], [.20,.286,.552,.636], .133)

const weave = grounded([
  [0, ready()],
  [.108, {
    ...body([.06,-.096,.038], [4,-13,-3], [3,-14,-8], [1,-6,-6], [-9,33,11]),
    ...arms([-39,-21,24],81, [-23,27,-22],106,12),
  }],
  [.242, {
    ...body([.138,-.256,.076], [9,-10,-5], [10,-18,-17], [7,-14,-12], [-22,42,25]),
    ...arms([-38,-9,36],99, [-27,30,-24],109,9), footR:[14,-23,0],
  }],
  [.407, {
    ...body([.024,-.405,.015], [17,-6,0], [18,-11,-4], [7,-13,-6], [-27,27,8]),
    ...arms([-28,-2,42],107, [-17,26,-29],109,12),
    footL:[6,4,0], footR:[5,-23,0],
  }],
  [.523, {
    ...body([-.108,-.379,-.056], [14,1,5], [16,11,10], [8,13,15], [-33,-25,-24]),
    ...arms([-15,-34,26],110, [-26,2,-38],101,10),
    footL:[16,4,0], footR:[0,-23,0],
  }],
  [.68, {
    ...body([-.151,-.209,-.106], [4,2,7], [6,16,12], [4,13,13], [-14,-31,-27]),
    ...arms([-12,-31,22],98, [-37,10,-30],90), footL:[9,4,0],
  }],
  [.826, {
    ...body([-.039,-.079,-.035], [4,-8,2], [5,0,3], [-1,0,2], [-8,8,-5]),
    ...arms([-25,-18,21],83, [-16,26,-23],97), footL:[0,4,0],
  }],
  [1, ready()],
])

// During inversions the knees must rotate with the body. These are local
// hip, knee and ankle pitches, with optional splay for a mid-air scissor.
export function fold(l: V, r: V = l, spread = 0): Pose {
  return {
    thighL: [l[0], spread, spread], shinL: [l[1],0,0], footL: [l[2],0,0],
    thighR: [r[0],-spread,-spread], shinR: [r[1],0,0], footR: [r[2],0,0],
  }
}
function tuck(root: number, spine: number, chest: number, chin: number, leg: V): Pose {
  return {
    ...body([0,0,0], [root,0,0], [spine,0,0], [chest,0,0], [chin,0,0]),
    ...fold(leg),
  }
}
function poised(pitch = 0): Pose {
  return { ...tuck(4+pitch, 4, -2, -6, [-26,44,-22]), ...guard }
}

// In double support both legs have the same sagittal bend. Solve pelvis
// translation from the exact boot contact, including through a full turn.
function plantedCenter(p: Pose, z: number): V {
  const a = p.root![0]+p.thighL![0], b = a+p.shinL![0]
  const angle = (b+p.footL![0]+900)%360 - 180
  const sole: V = [0,0,z]
  pivot(sole, [angle,0,0])
  return [0, sole[1]+.44*(cos(rad(a))+cos(rad(b)))-.96,
    sole[2]+.44*(sin(rad(a))+sin(rad(b)))]
}

// Independent airborne keys give the left and right channels different
// tangents even where their key values match. Lock them in double support.
function pairLegs(p: Pose) {
  p.thighR = p.thighL
  p.shinR = p.shinL
  p.footR = p.footL
}

// Solve the two-link legs from the new pelvis and the original boot tilt.
// Keeping the accumulated pitch avoids a turn discontinuity after a flip.
function settleLegs(p: Pose, z: number, sole: number) {
  const pitch = p.root![0]+p.thighL![0]
  const ankle: V = [0,0,z]
  pivot(ankle,[(sole+900)%360-180,0,0])
  const dz = p.move![2]-ankle[2]
  const dy = min(p.move![1]+.96-ankle[1],sqrt(max(0,.88**2-dz*dz)))
  p.move![1] = ankle[1]+dy-.96
  const mid = Math.atan2(dz,dy)/rad(1)
  const angle = mid + 360*Math.round((pitch+.5*p.shinL![0]-mid)/360)
  const bend = Math.acos(min(1,Math.hypot(dy,dz)/.88))/rad(1)
  p.thighL![0] = angle-bend-p.root![0]
  p.shinL![0] = 2*bend
  p.footL![0] = sole-angle-bend
}

export function aerial(keys: Key[], jump: Jump, rise: number, z0 = 0, z1 = 0): Sampler {
  const sample = track(keys)
  const [load,off,land,settle] = jump
  const a = plantedCenter(sample(off),z0), b = plantedCenter(sample(land),z1)
  const start = plantedCenter(sample(load),z0), end = plantedCenter(sample(settle),z1)
  const height = flightAxis(jump,start[1],a[1],b[1],end[1],rise)
  const advance = flightAxis(jump,start[2],a[2],b[2],end[2],0)
  const bootPitch = (p: Pose) => p.root![0]+p.thighL![0]+p.shinL![0]+p.footL![0]
  const lift = bootPitch(sample(off)), touch = bootPitch(sample(land))
  return t => {
    const p = sample(t)
    const anchor = t <= off ? z0 : z1
    if (t <= off || t >= land) pairLegs(p)
    if (t < load || t > settle) p.move = plantedCenter(p,anchor)
    else {
      p.move = [0,height(t),advance(t)]
      if (t <= off || t >= land) {
        // The ankle drives the final push once the knee has opened.
        const u = t <= off ? (t-load)/(off-load) : (settle-t)/(settle-land)
        const tilt = t <= off ? lift : touch
        const turn = 360*Math.round(tilt/360)
        settleLegs(p,anchor,turn+(tilt-turn)*u**5)
      }
    }
    return p
  }
}

const backflip = aerial([
  [0, poised()],
  [.093, { ...tuck(7, 11, 4, -19, [-42,63,-28]), ...arms([27,0,26],34,[29,0,-25],39) }],
  [.13, arms([37,-3,29],17,[38,5,-33],21)],
  [.154, { ...tuck(14, 19, 7, -36, [-69,98,-43]), ...arms([18,-3,29],28,[21,5,-33],29) }],
  [.198, { ...tuck(2, 7, 1, -16, [-40,58,-9]), ...arms([-39,0,26],44,[-42,3,-22],45) }],
  [.236, { ...tuck(-15,-3,-2,-8, [-10,30,23]), ...arms([-96,0,19],34,[-100,3,-22],33) }],
  [.253, fold([-3,13,35])],
  [.298, { ...tuck(-38,-8,-4,-12, [-3,27,31]), ...arms([-156,0,12],14,[-152,1,-17],18) }],
  [.364, {
    ...tuck(-77,3,5,16, [-45,74,22]),
    ...fold([-45,74,22],[-50,79,21],3), ...arms([-96,-3,22],26,[-105,4,-21],23),
  }],
  [.444, {
    ...tuck(-148,12,16,26, [-107,129,-2]),
    ...fold([-107,129,-2],[-114,134,-8],7), ...arms([-20,-5,33],72,[-25,4,-35],74),
  }],
  [.523, {
    ...tuck(-225,15,14,25, [-119,135,-12]),
    ...fold([-119,135,-12],[-114,130,-8],8), ...arms([-13,-7,34],70,[-16,7,-34],71),
  }],
  [.605, {
    ...tuck(-290,9,7,17, [-76,102,6]),
    ...fold([-76,102,6],[-69,89,10],4), ...arms([-35,0,51],38,[-26,0,-48],43),
  }],
  [.672, { ...tuck(-325,4,1,-8, [-36,53,4]), ...arms([-42,0,62],26,[-37,0,-59],28) }],
  [.704, fold([-18,20,-2])],
  [.725, { ...tuck(-345,5,0,-12, [-24,34,-12]), ...arms([-47,-8,43],44,[-43,7,-40],43) }],
  [.779, { ...tuck(-340,9,6,-21, [-61,89,-48]), ...arms([-22,-11,41],53,[-16,8,-40],51) }],
  [.822, { ...tuck(-344,17,9,-29, [-73,105,-48]), ...arms([4,-5,44],49,[13,10,-47],43) }],
  [.921, { ...tuck(-355,7,1,-11, [-34,53,-24]), ...arms([-21,-18,25],66,[-2,19,-20],82) }],
  [1, poised(-360)],
], [.154,.236,.725,.822],.892,.42,-.48)

// A suspended pirouette. The shoulder line winds up first and the elbows
// close to accelerate the turn. The head spots the landing before the hips.
const spin = aerial([
  [0, poised()],
  [.088, {
    ...body([0,0,0], [7,0,0], [6,-19,-4], [2,-20,-4], [-14,29,7]),
    ...fold([-45,70,-32]), ...arms([-45,-6,51],42, [11,3,-49],53),
  }],
  [.151, {
    ...body([0,0,0], [11,0,0], [13,-24,-6], [5,-24,-9], [-25,45,12]),
    ...fold([-67,102,-46]), ...arms([-65,-12,63],31, [38,3,-56],25),
  }],
  [.199, {
    ...body([0,0,0], [8,0,0], [7,-8,2], [2,-15,1], [-15,39,-4]),
    ...fold([-48,74,-34]), ...arms([-50,-6,51],41, [-9,8,-54],44),
  }],
  [.249, {
    ...body([0,0,0], [-1,0,0], [0,17,7], [1,24,11], [2,23,-16]),
    ...fold([-17,32,8]), ...arms([-12,-17,65],42, [-69,14,-49],32),
  }],
  [.266, fold([-13,22,18],[-6,19,16],1)],
  [.348, {
    ...body([0,0,0], [-4,53,5], [-5,23,6], [-1,27,3], [6,29,-7]),
    ...fold([-78,108,23], [11,38,27],5), ...arms([-6,-18,31],77, [-81,21,-33],54),
  }],
  [.461, {
    ...body([0,0,0], [0,173,5], [1,14,1], [6,14,1], [-7,26,-5]),
    ...fold([-113,134,14], [9,56,26],8), ...arms([-22,-24,22],102, [-32,23,-25],95,8),
  }],
  [.553, {
    ...body([0,0,0], [7,276,-3], [2,9,-7], [1,12,-6], [-7,47,12]),
    ...fold([-91,109,24], [-5,56,26],6), ...arms([-68,-3,44],42, [-34,28,-30],66),
  }],
  [.619, {
    ...body([0,0,0], [3,331,-3], [1,-3,-6], [-1,4,-7], [1,27,15]),
    ...fold([-45,65,13], [-18,49,11],3), ...arms([-92,1,68],14, [4,6,-75],21),
  }],
  [.671, fold([-18,21,15],[-17,20,16],1)],
  [.692, {
    ...body([0,0,0], [6,360,0], [5,-15,-7], [1,-8,-4], [-7,23,9]),
    ...fold([-21,29,3]), ...arms([-51,0,74],18, [21,3,-72],18),
  }],
  [.774, {
    ...body([0,0,0], [13,360,0], [11,8,9], [8,13,9], [-27,-16,-14]),
    ...fold([-67,99,-45]), ...arms([16,-5,51],28, [-11,12,-51],42),
  }],
  [.861, {
    ...body([0,0,0], [8,360,0], [6,9,4], [1,12,4], [-14,-20,-6]),
    ...fold([-44,67,-31]), ...arms([-15,-6,32],53, [-13,24,-32],62),
  }],
  [1, { ...poised(), root:[4,360,0] }],
], [.151,.249,.692,.774],.565)

// A low dive over the leading shoulder. Author the dive and tuck in joint
// space, then bake the clearance of the armour into a small translation
// curve once. Playback and random seeks only evaluate the two curves.
function rollCurve(keys: Key[]): Sampler {
  const curve = track(keys), rig = createRig(), point = new Vector3()
  const sample = (t: number) => {
    const p = curve(t)
    if (t <= .31) pairLegs(p)
    return p
  }
  // Local support points in mm from the skinned Warden. The cowl blends
  // into the chest at the same weight as the corresponding cloth seam.
  const pads: [Joint, number, number, number, number?][] = [
    ['gripL',-24,-47,-43], ['gripR',24,-47,-43], ['gripR',-4,-47,-47],
    ['gripR',-32,-48,-45], ['gripR',-35,-49,-43], ['gripR',-49,-29,-22],
    ['head',-144,92,-111], ['head',0,-47,-116],
    ['upperArmR',-136,14,0], ['upperArmR',-112,11,-54],
    ['neck',0,-6,-117,.313], ['neck',0,-17,-117,.424], ['neck',0,-39,-120,.646],
    ['chest',0,149,-138], ['spine',0,143,-115], ['spine',0,138,-115],
    ['root',0,72,-135], ['root',0,-64,-104],
  ]
  for (const s of ['L','R'] as const) {
    pads.push([`foot${s}`,0,-80,156], [`foot${s}`,0,-62,190], [`foot${s}`,0,-80,-72])
  }
  const positions: Key[] = []
  const entry = .295, exit = .642
  const start = plantedCenter(sample(.31),-1)
  const end = plantedCenter(sample(exit),1)
  const drift = track([
    [.29, {move:[0,0,-.798]}], [.31, {move:start}], [.352, {move:[0,0,-.475]}],
    [.389, {move:[0,0,-.285]}], [.436, {move:[0,0,-.054]}], [.523, {move:[0,0,.346]}],
    [.594, {move:[0,0,.592]}], [exit,{move:end}], [.73,{move:[0,0,.93]}],
  ])
  // One extra sample on either side preserves the entry and exit velocity.
  for (let i=-1; i<=145; i++) {
    const t = entry+(exit-entry)*i/144
    const p = sample(t)
    if (i < 0 || i > 144) {
      positions.push([t,{move:plantedCenter(p,i < 0 ? -1 : 1)}])
      continue
    }
    p.move = [0,-.96,0]
    rig.apply(p)
    let y = 0
    for (const [joint,x,h,z,blend] of pads) {
      let floor = -point.set(x,h,z).multiplyScalar(.001).applyMatrix4(rig.bones[joint].matrixWorld).y
      if (blend) {
        point.set(x,h+260,z).multiplyScalar(.001).applyMatrix4(rig.bones.chest.matrixWorld)
        floor = floor*(1-blend) - point.y*blend
      }
      if (joint.startsWith('foot')) y = max(y,floor)
      else {
        floor += .0012
        const d = max(0,.007-Math.abs(y-floor))
        y = max(y,floor)+d*d/.028
      }
    }
    let z = t <= .31 ? plantedCenter(p,-1)[2] : drift(t).move![2]
    const w = clamp((t-.58)/.031)
    z += (plantedCenter(p,1)[2]-z)*w*w*(3-2*w)
    positions.push([t,{move:[0,y-.96,z]}])
  }
  const contact = track(positions)
  return t => {
    const p = sample(t)
    if (t <= entry || t >= exit) p.move = plantedCenter(p,t <= entry ? -1 : 1)
    else {
      p.move = contact(t).move!
      // A boot can take the weight between two baked contact samples.
      if (t <= .31 || t >= .60) p.move[1] = max(p.move[1],plantedCenter(p,0)[1])
    }
    return p
  }
}
const roll = rollCurve([
  [0, poised()],
  [.105, { ...tuck(15,15,8,-31, [-65,90,-40]), ...arms([9,-5,26],45,[21,4,-22],47) }],
  [.175, { ...tuck(24,17,12,-33, [-91,113,-46]), ...arms([-37,-9,23],40,[-46,4,-21],42) }],
  [.264, { ...tuck(44,19,18,-18, [-106,125,-24]), ...arms([-86,0,18],21,[-95,4,-13],22) }],
  [.31, { ...tuck(60,21,26,16, [-94,118,-33]), ...arms([-109,0,18],28,[-115,0,-15],24) }],
  [.32, arms([-100,0,19],47,[-107,0,-19],42)],
  [.33, arms([-95,0,21],59,[-99,0,-21],58)],
  [.348, {
    ...tuck(88,18,23,51, [-90,100,-22]), ...fold([-90,100,-22],[-78,88,-21],3),
    ...arms([-88,0,23],81,[-88,0,-23],85), chest:[23,0,-3],
  }],
  [.37, arms([-93,0,26],101,[-90,0,-26],112)],
  [.388, {
    ...tuck(113,26,29,65, [-91,106,-16]), ...fold([-91,106,-16],[-86,99,-14],6),
    ...arms([-105,0,29],113,[-95,-3,-33],135), chest:[29,0,-9],
  }],
  [.401, arms([-113,0,31],120,[-83,0,-40],137)],
  [.431, {
    ...tuck(145,29,34,72, [-101,114,-9]), ...fold([-101,114,-9],[-103,115,-9],8),
    ...arms([-90,0,44],143,[-63,-7,-45],124), chest:[34,0,-24],
  }],
  [.475, {
    ...tuck(183,25,33,65, [-111,127,-11]), ...fold([-111,127,-11],[-109,123,-12],7),
    ...arms([-49,6,42],106,[-39,-9,-47],104), chest:[33,0,-17],
  }],
  [.518, {
    ...tuck(221,17,25,55, [-107,128,-16]), ...fold([-107,128,-16],[-101,124,-17],5),
    ...arms([-34,4,36],88,[-32,-3,-37],83), chest:[25,0,-8],
  }],
  [.554, { ...tuck(255,20,26,48, [-93,117,-22]), ...arms([-42,-7,23],71,[-40,13,-25],66) }],
  [.594, { ...tuck(290,19,20,34, [-93,127,16]), ...arms([-59,-3,22],40,[-64,9,-23],40) }],
  [.642, { ...tuck(325,20,19,25, [-95,139,-9]), ...arms([-67,0,25],26,[-72,3,-24],22) }],
  [.705, { ...tuck(360,18,18,10, [-88,139,-51]), ...arms([-58,0,30],29,[-57,6,-27],24) }],
  [.776, { ...tuck(375,15,11,-27, [-79,121,-57]), ...arms([-32,-7,43],33,[-14,8,-38],38) }],
  [.88, { ...tuck(370,8,5,-20, [-53,79,-36]), ...arms([-24,-9,28],63,[7,14,-27],51) }],
  [1, poised(360)],
])

const style = { group: 'agility', weapon: 'none', loop: false } as const
const cyan = '#73edff', azure = '#739dff', gold = '#ffcf77'

const motions: Motion[] = [
  {
    ...style, id:'moonwheel-backflip', title:'월륜 공중제비', en:'Moonwheel Backflip',
    sample:backflip, duration:1.75, yaw:-66, focus:[0,1.21,0], height:2.85,
    tags:['백플립','뒤공중돌기','후방','flip'],
    markers:[{at:.154,label:'반동'},{at:.236,label:'도약'},{at:.478,label:'반전'},{at:.725,label:'착지'}],
    cues:[
      {at:.218,end:.431,kind:'dust',anchor:'floor',scale:.81},
      {at:.278,end:.676,kind:'slash',anchor:'footR',color:cyan,scale:.72},
      {at:.725,end:.955,kind:'dust',anchor:'floor',scale:1.07},
    ],
  },
  {
    ...style, id:'windward-leap', title:'바람결 도약', en:'Windward Leap',
    sample:leap, duration:1.53, yaw:53, focus:[0,1.22,0], height:2.99,
    tags:['전방','멀리뛰기','점프','jump'],
    markers:[{at:.155,label:'웅크리기'},{at:.25,label:'발돋움'},{at:.48,label:'정점'},{at:.715,label:'착지'}],
    cues:[
      {at:.233,end:.43,kind:'dust',anchor:'footL',scale:.83},
      {at:.252,end:.626,kind:'slash',anchor:'footR',color:cyan,scale:.50},
      {at:.715,end:.952,kind:'dust',anchor:'footL',scale:1.12},
    ],
  },
  {
    ...style, id:'wisp-sidestep', title:'잔상 옆걸음', en:'Wisp Sidestep',
    sample:sideStep, duration:1.17, yaw:-12, focus:[0,.91,0], height:2.42,
    tags:['측면','오른쪽','사이드 스텝','dash'],
    markers:[{at:.135,label:'유인'},{at:.314,label:'박차기'},{at:.494,label:'디딤'},{at:.788,label:'발 회수'}],
    cues:[
      {at:.294,end:.508,kind:'dust',anchor:'footL',scale:.68},
      {at:.226,end:.615,kind:'shadow',anchor:'chest',color:azure,scale:.68},
      {at:.494,end:.769,kind:'dust',anchor:'footR',scale:.86},
    ],
  },
  {
    ...style, id:'swallow-roll', title:'제비 구르기', en:'Swallow Roll',
    sample:roll, duration:1.46, yaw:-57, focus:[0,.85,0], height:2.43,
    tags:['앞구르기','전방','낙법','tumble'],
    markers:[{at:.175,label:'압축'},{at:.31,label:'손 짚기'},{at:.475,label:'구르기'},{at:.642,label:'발 디딤'},{at:.88,label:'일어서기'}],
    cues:[
      {at:.253,end:.462,kind:'dust',anchor:'footR',scale:.66},
      {at:.351,end:.558,kind:'slash',anchor:'footL',color:cyan,scale:.41},
      {at:.635,end:.862,kind:'dust',anchor:'footL',scale:.81},
    ],
  },
  {
    ...style, id:'starlit-backdash', title:'별빛 이탈', en:'Starlit Backdash',
    sample:backdash, duration:1.2, yaw:-60, focus:[0,.94,0], height:2.5,
    tags:['백스텝','대시','후방','후퇴','retreat'],
    markers:[{at:.125,label:'전진'},{at:.286,label:'후퇴'},{at:.552,label:'제동'},{at:.735,label:'균형'}],
    cues:[
      {at:.269,end:.502,kind:'dust',anchor:'footL',scale:.72},
      {at:.224,end:.672,kind:'shadow',anchor:'chest',color:azure,scale:.74},
      {at:.552,end:.871,kind:'dust',anchor:'footR',scale:1.02},
    ],
  },
  {
    ...style, id:'skyward-spiral', title:'창공 나선', en:'Skyward Spiral',
    sample:spin, duration:1.54, yaw:-29, focus:[0,1.17,0], height:2.86,
    tags:['회전 점프','제자리','스핀','pirouette'],
    markers:[{at:.151,label:'비틀기'},{at:.249,label:'이륙'},{at:.461,label:'반 바퀴'},{at:.692,label:'착지'}],
    cues:[
      {at:.172,end:.467,kind:'rune',anchor:'floor',color:gold,scale:.77},
      {at:.28,end:.702,kind:'slash',anchor:'gripR',color:cyan,scale:.68},
      {at:.41,end:.738,kind:'slash',anchor:'gripL',color:gold,scale:.46},
      {at:.692,end:.928,kind:'dust',anchor:'floor',scale:.92},
    ],
  },
  {
    ...style, id:'crescent-weave', title:'초승달 회피', en:'Crescent Weave',
    sample:weave, duration:1.31, yaw:-14, focus:[0,.93,0], height:2.42, loop:true,
    tags:['숙이기','위빙','더킹','상체','duck'],
    markers:[{at:.108,label:'방어'},{at:.242,label:'기울이기'},{at:.407,label:'숙이기'},{at:.68,label:'빠져나오기'}],
    cues:[{at:.265,end:.668,kind:'shadow',anchor:'chest',color:azure,scale:.45}],
  },
]

export default motions
