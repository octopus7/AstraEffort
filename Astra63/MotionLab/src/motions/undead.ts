import { rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'

// The revenant leads with a crooked left arm. Its head tracks the target
// even when the rib cage turns away to wind up the other claw.
function torso(move: V, root: V, spine: V, chest: V, gaze: V): Pose {
  const [x,y,z] = gaze
  return {
    move, root, spine, chest,
    neck: [.42*x,.42*y,.42*z], head: [.58*x,.58*y,.58*z],
  }
}

function claws(upperArmL: V, left: number, upperArmR: V, right: number, wristL = 23, wristR = 16): Pose {
  return {
    upperArmL, upperArmR, forearmL: [left,0,0], forearmR: [right,0,0],
    handL: [wristL,0,0], handR: [wristR,0,0],
  }
}

function stalk(z = 0): Pose {
  return {
    ...torso([.018,-.156,z-.036], [9,-9,3], [10,2,4], [11,-8,2], [-19,12,-14]),
    ...claws([-89,5,27], -29, [-40,11,-29], -27),
    ankleL: [.182,.08,z+.163], ankleR: [-.195,.08,z-.184],
    footL: [0,7,0], footR: [0,-16,0],
    poleL: [.344,.52,z+.95], poleR: [-.392,.5,z+.9],
  }
}

const hunt = stalk()
const sides = ['L','R'] as const

// Absolute IK pitch rotates the boot about its ankle. Roll the weight
// from heel to ball to toe without letting the sole go through the stage.
function soleHeight(angle: number) {
  const c = Math.cos(rad(angle)), s = Math.sin(rad(angle))
  return Math.max(.08*c-.072*s, .08*c+.156*s, .062*c+.19*s)
}

function grounded(keys: [number,Pose][]) {
  const sample = track(keys)
  return (t: number): Pose => {
    const p = sample(t)
    for (const side of sides) {
      const a = p[`ankle${side}`]!
      a[1] = Math.max(a[1], soleHeight(p[`foot${side}`]![0]))
    }
    return p
  }
}

// A 72 cm treadmill cycle. Each planted sole moves at the same constant
// speed. The right boot drags its toe for almost the entire passing step.
function step(p: Pose, side: 'L' | 'R', phase: number) {
  const lame = side === 'R'
  const support = lame ? .576 : .648
  const pass = Math.max(0, (phase - support) / (1 - support))
  const sweep = pass*pass*(3 - 2*pass)
  const arc = Math.sin(Math.PI*pass)**2
  const pitch = arc * (lame ? 34 - 17*pass : 38 - 59*pass)
  p[`ankle${side}`] = [
    lame ? -.166-.034*arc : .162+.026*arc,
    soleHeight(pitch) + arc*(lame ? .006 : .079),
    (lame ? .147 : .217) + .72*(sweep-phase),
  ]
  p[`foot${side}`] = [pitch, lame ? -21-9*arc : 8+4*arc, 0]
}

function shamble(t: number): Pose {
  if (t === 1) t = 0
  const weight = wave(t,-.027), sway = wave(t,-.118)
  const lift = wave(2*t,-.16), limp = wave(2*t,-.323)
  const p: Pose = {
    ...torso(
      [.082*weight,-.162+.035*lift+.016*weight,-.044+.022*limp],
      [8+2*lift,-3-10*wave(t,.25),3-4*weight],
      [11+5*limp,7*wave(t,.17),4-7*sway],
      [12-3*weight+4*limp,-6+8*wave(t,.18),3-5*sway],
      [-16-6*wave(2*t,-.39),6+10*sway,-13+8*wave(t,-.25)],
    ),
    ...claws(
      [-86+12*wave(t,.15),10+7*sway,32+7*weight], -25-10*lift,
      [-49-21*wave(t,.12),7-6*weight,-31-7*sway], -23+8*limp,
      32+8*limp,25+11*wave(t,.23),
    ),
    poleL: [.34,.56,1.03], poleR: [-.381,.49,.926],
  }
  step(p,'L',t)
  step(p,'R',(t+.492)%1)
  return p
}

// A heavy, two-step pursuit. The leading shoulder commits before the
// trailing foot leaves the ground. The second step brakes the grab.
const rush = grounded([
  [0, stalk(-.552)],
  [.101, {
    ...stalk(-.552),
    ...torso([-.038,-.181,-.62], [10,-11,0], [13,3,1], [14,-4,-1], [-29,7,8]),
    ...claws([-76,10,39], -42, [-33,14,-43], -44, 29, 22),
  }],
  [.223, {
    ...torso([-.062,-.297,-.68], [14,-18,1], [20,-6,4], [16,-11,5], [-38,21,-8]),
    ...claws([-41,2,61], -37, [13,5,-66], -33, 12, 18),
    ankleR: [-.195,.08,-.736], footR: [0,-16,0],
  }],
  [.288, {
    move: [.018,-.264,-.575], ankleR: [-.21,.138,-.687], footR: [21,-15,0],
  }],
  [.363, {
    ...torso([.047,-.187,-.361], [14,1,0], [18,5,-5], [16,8,-5], [-36,-5,7]),
    ...claws([-73,17,58], -48, [-88,-8,-46], -34, 18, 29),
    ankleL: [.182,.08,-.389], footL: [0,7,0],
    ankleR: [-.211,.286,-.21], footR: [18,-9,0],
  }],
  [.436, {
    move: [-.02,-.151,-.137],
    ankleL: [.203,.17,-.303], footL: [37,8,0],
    ankleR: [-.205,.176,.207], footR: [-15,-6,0],
    poleL: [.32,.49,.789], poleR: [-.384,.54,1.22],
  }],
  [.485, {
    ...torso([-.068,-.194,.021], [13,10,-2], [15,3,-6], [13,5,-2], [-35,-13,6]),
    ...claws([-115,4,27], -22, [-125,5,-21], -15, 15, 14),
    ankleL: [.224,.206,-.266], footL: [52,9,0],
    ankleR: [-.195,.08,.346], footR: [0,-16,0],
  }],
  [.542, {
    ...torso([-.087,-.227,.172], [14,9,-3], [17,-4,-5], [12,-6,-3], [-29,2,8]),
    ...claws([-122,-7,16], -16, [-119,8,-14], -19, 3, 5),
    ankleL: [.222,.241,-.103], footL: [39,8,0],
  }],
  [.614, {
    ...torso([-.065,-.19,.323], [12,3,-2], [16,-7,0], [15,-13,3], [-21,12,1]),
    ...claws([-106,-12,21], -43, [-91,21,-15], -56, 8, 6),
    ankleL: [.217,.234,.32], footL: [4,12,0],
  }],
  [.696, {
    ...torso([.029,-.259,.447], [14,-9,3], [20,-5,5], [17,-9,4], [-14,13,-6]),
    ...claws([-79,8,29], -32, [-48,15,-32], -26, 31, 26),
    ankleL: [.182,.08,.693], footL: [0,7,0],
  }],
  [.798, {
    ...torso([.042,-.218,.503], [11,-13,3], [13,1,6], [12,-7,5], [-21,17,-11]),
    ...claws([-69,12,33], -26, [-21,9,-34], -21, 38, 31),
  }],
  [1, stalk(.53)],
])

// Diagonal right claw, from outside the shoulder down across the target.
// The pelvis turns first. The extended wrist overtakes it at contact.
const rake = grounded([
  [0, hunt],
  [.124, {
    ...torso([.039,-.185,-.027], [12,-16,5], [12,-8,6], [12,-14,3], [-22,25,-10]),
    ...claws([-83,-5,29], -18, [-51,0,-47], -35),
  }],
  [.269, {
    ...torso([.048,-.129,-.085], [7,-23,4], [5,-16,2], [2,-18,-5], [-6,37,-3]),
    ...claws([-59,-12,31], -30, [-135,-23,-43], -52, 29, 31),
  }],
  [.344, {
    ...torso([.013,-.098,-.082], [6,-13,0], [5,-14,-3], [6,-15,-7], [-9,32,5]),
    ...claws([-52,-3,42], -29, [-151,-12,-31], -37, 24, 28),
  }],
  [.403, {
    ...torso([-.024,-.109,-.035], [9,4,-2], [7,6,-4], [8,-12,-6], [-16,2,5]),
    ...claws([-27,4,53], -41, [-137,-16,-24], -25, 21, 21),
  }],
  [.454, {
    ...torso([-.049,-.162,.033], [12,10,-3], [12,10,-6], [10,4,-4], [-21,-16,5]),
    ...claws([7,5,52], -33, [-112,-6,-15], -16, 28, 4),
    ankleR: [-.195,.08,-.184], footR: [0,-16,0],
  }],
  [.514, {
    ...torso([-.037,-.225,.067], [16,14,-1], [18,12,-4], [14,17,-3], [-24,-27,3]),
    ...claws([19,16,47], -25, [-84,29,-14], -15, 23, -6),
    ankleR: [-.206,.08,-.155], footR: [24,-8,0],
  }],
  [.591, {
    ...torso([-.013,-.241,.068], [16,12,0], [20,10,1], [18,20,1], [-21,-25,3]),
    ...claws([8,7,39], -28, [-69,47,-18], -19, 15, 12),
    ankleR: [-.206,.08,-.155], footR: [24,-8,0],
  }],
  [.704, {
    ...torso([.006,-.21,.018], [13,1,1], [15,5,4], [16,13,3], [-26,-11,-8]),
    ...claws([-21,11,32], -34, [-54,29,-27], -26, 18, 29),
    ankleR: [-.195,.08,-.184], footR: [0,-16,0],
  }],
  [.862, {
    ...torso([.032,-.141,-.039], [8,-11,4], [9,2,6], [10,-11,2], [-18,16,-17]),
    ...claws([-92,10,31], -35, [-32,8,-39], -29, 31, 23),
  }],
  [1, hunt],
])

// The low left sweep winds the right shoulder up for the rising cut.
// Opposite arcs and different impact heights distinguish the two beats.
const frenzy = grounded([
  [0, hunt],
  [.122, {
    ...torso([-.046,-.197,-.047], [13,4,1], [15,9,-5], [11,13,-7], [-21,-17,6]),
    ...claws([-71,17,55], -36, [-65,29,-21], -42, 32, 28),
  }],
  [.218, {
    ...torso([-.071,-.239,-.072], [13,14,-2], [15,14,-6], [11,21,-7], [-28,-31,8]),
    ...claws([-79,31,69], -17, [-76,27,-14], -47, 26, 27),
  }],
  [.282, {
    ...torso([-.04,-.196,-.017], [11,-3,0], [13,10,-3], [13,16,-3], [-25,-18,3]),
    ...claws([-101,18,42], -13, [-39,4,-39], -57, 14, 19),
  }],
  [.345, {
    ...torso([.031,-.178,.041], [12,-12,2], [11,-6,3], [11,-5,1], [-22,17,-4]),
    ...claws([-97,6,14], -17, [-9,4,-51], -58, 0, 18),
  }],
  [.408, {
    ...torso([.068,-.243,.038], [16,-19,3], [15,-15,4], [13,-18,3], [-25,31,-6]),
    ...claws([-83,-28,15], -21, [8,8,-54], -63, -7, 8),
  }],
  [.503, {
    ...torso([.054,-.294,-.042], [17,-21,3], [18,-12,5], [14,-16,2], [-29,28,-7]),
    ...claws([-62,-21,29], -28, [5,11,-34], -74, 12, -4),
    ankleR: [-.195,.08,-.184], footR: [0,-16,0],
  }],
  [.565, {
    ...torso([.009,-.246,.011], [12,-6,1], [13,-7,3], [12,-11,1], [-26,22,-3]),
    ...claws([-34,-4,44], -33, [-49,17,-31], -58, 23, 0),
    ankleR: [-.202,.08,-.159], footR: [18,-11,0],
  }],
  [.629, {
    ...torso([-.023,-.126,.046], [7,8,-1], [8,6,-3], [9,9,-3], [-21,-17,2]),
    ...claws([8,3,49], -23, [-96,1,-17], -47, 24, -5),
    ankleR: [-.21,.08,-.138], footR: [27,-6,0],
  }],
  [.707, {
    ...torso([-.044,-.082,.021], [3,12,-4], [-2,12,-3], [-6,16,2], [-11,-20,4]),
    ...claws([18,4,34], -24, [-143,12,-21], -43, 19, -16),
    ankleR: [-.215,.08,-.14], footR: [23,-6,0],
  }],
  [.791, {
    ...torso([-.023,-.116,.002], [4,7,-2], [4,8,-1], [5,8,0], [-14,-19,-2]),
    ...claws([-7,12,27], -39, [-108,8,-42], -61, 17, 19),
    ankleR: [-.195,.08,-.184], footR: [0,-16,0],
  }],
  [.889, {
    ...torso([.01,-.189,-.024], [12,-5,2], [13,1,4], [11,-4,4], [-19,9,-9]),
    ...claws([-71,11,33], -36, [-53,8,-42], -39, 24, 31),
  }],
  [1, hunt],
])

// Catch, draw in, bite, then wrench sideways. The helmet is rigid. The
// chin passes between the two gripping hands at the instant of the bite.
const bite = grounded([
  [0, hunt],
  [.113, {
    ...torso([.051,-.231,-.097], [12,-8,3], [15,7,6], [13,-3,5], [-27,6,-13]),
    ...claws([-64,17,47], -47, [-58,-9,-53], -46, 32, 30),
  }],
  [.206, {
    ...torso([.021,-.186,-.059], [10,-5,1], [10,5,2], [12,1,-1], [-31,1,-5]),
    ...claws([-108,4,44], -28, [-107,-4,-45], -26, 19, 18),
  }],
  [.281, {
    ...torso([0,-.206,-.016], [10,-4,0], [10,4,1], [11,0,-1], [-26,0,0]),
    ...claws([-96,-8,12], -32, [-98,9,-14], -31, 2, 1),
  }],
  [.342, {
    ...torso([.002,-.213,-.014], [11,-4,0], [11,4,1], [12,0,-1], [-35,0,-2]),
    ...claws([-91,-19,17], -42, [-93,19,-18], -41, -8, -9),
  }],
  [.45, {
    ...torso([0,-.158,-.017], [7,-5,0], [9,4,1], [8,1,0], [-37,-2,2]),
    ...claws([-60,-29,39], -70, [-60,29,-39], -70, -7, -9),
    ankleR: [-.195,.08,-.184], footR: [0,-16,0],
  }],
  [.512, {
    ...torso([.003,-.186,.038], [13,-4,0], [17,3,0], [16,1,0], [-44,2,3]),
    ...claws([-58,-18,40], -112, [-59,19,-40], -113, -5, -4),
  }],
  [.554, {
    ...torso([0,-.21,.083], [16,-3,0], [21,2,0], [20,1,0], [-37,-1,5]),
    ...claws([-54,-5,38], -136, [-54,5,-38], -136, -2, -3),
    ankleR: [-.2,.08,-.155], footR: [20,-11,0],
  }],
  [.607, {
    ...torso([0,-.219,.102], [17,-3,0], [23,1,0], [21,-3,0], [-32,1,-2]),
    ...claws([-48,7,32], -141, [-48,-4,-36], -138, -2, -5),
    ankleR: [-.2,.08,-.155], footR: [20,-11,0],
  }],
  [.666, {
    ...torso([.042,-.199,.038], [14,-11,3], [12,-7,5], [13,-12,6], [-24,-16,-4]),
    ...claws([-66,4,30], -90, [-78,19,-24], -89, -8, -7),
  }],
  [.753, {
    ...torso([.054,-.122,-.067], [6,-18,3], [3,-10,4], [-2,-9,8], [-14,-13,1]),
    ...claws([-29,13,54], -43, [-61,8,-47], -42, 16, 26),
    ankleR: [-.195,.08,-.184], footR: [0,-16,0],
  }],
  [.858, {
    ...torso([.031,-.187,-.036], [9,-12,5], [13,-3,7], [11,-5,4], [-14,14,-9]),
    ...claws([-63,15,39], -39, [-37,6,-33], -29, 29, 18),
  }],
  [1, hunt],
])

const howl = grounded([
  [0, hunt],
  [.144, {
    ...torso([-.012,-.197,-.077], [13,-6,-2], [14,7,-3], [14,8,-4], [-15,19,4]),
    ...claws([-63,-12,35], -58, [-43,19,-43], -61, 33, 27),
  }],
  [.26, {
    ...torso([-.037,-.277,-.109], [16,-4,-2], [21,8,-3], [19,5,-4], [9,6,3]),
    ...claws([-38,-36,35], -102, [-31,35,-41], -99, 15, 13),
  }],
  [.316, {
    ...torso([-.023,-.255,-.112], [12,-5,-1], [17,6,-1], [16,2,0], [17,-3,1]),
    ...claws([-26,-33,32], -111, [-27,32,-35], -111, 7, 9),
  }],
  [.412, {
    ...torso([.011,-.072,-.069], [1,-7,0], [-5,3,1], [-9,1,1], [-17,-7,-5]),
    ...claws([13,9,70], -48, [15,-6,-65], -43, 21, 24),
  }],
  [.474, {
    ...torso([.017,-.064,-.049], [-5,-8,0], [-11,1,3], [-13,-5,3], [-27,-8,-6]),
    ...claws([14,15,76], -27, [17,-11,-71], -25, 22, 25),
  }],
  [.551, {
    ...torso([.013,-.083,-.044], [-2,-8,0], [-8,1,1], [-10,-3,2], [-16,3,-4]),
    ...claws([10,12,65], -36, [14,-8,-64], -32, 18, 20),
  }],
  [.645, {
    ...torso([-.019,-.112,-.033], [1,-6,-1], [-3,6,-2], [-6,10,-2], [-8,15,2]),
    ...claws([-7,7,59], -47, [5,-4,-59], -43, 15, 16),
  }],
  [.706, {
    ...torso([-.031,-.085,-.029], [-1,-4,-2], [-7,10,-3], [-10,14,-3], [-15,17,4]),
    ...claws([6,13,71], -24, [9,-8,-68], -31, 21, 25),
  }],
  [.814, {
    ...torso([-.032,-.216,.007], [12,-4,1], [12,8,-3], [15,9,-2], [-8,14,8]),
    ...claws([-17,-2,42], -41, [-29,12,-43], -35, 33, 31),
  }],
  [.92, {
    ...torso([.014,-.184,-.021], [11,-8,2], [13,4,3], [13,-5,1], [-15,6,-10]),
    ...claws([-77,6,31], -36, [-43,9,-32], -23, 29, 23),
  }],
  [1, hunt],
])

function growl(t: number): Pose {
  const p = howl(t)
  if (t > .408 && t < .74) {
    const power = Math.sin(Math.PI*(t-.408)/.332)**2
    p.chest![0] += 1.4*power*wave(17*t)
    p.head![0] -= 3.2*power*wave(17*t,-.18)
    p.head![2] += 2.8*power*wave(13*t)
  }
  return p
}

// Kneecaps are 45 mm outboard of the hips. The projected thigh length
// keeps the body moving in an arc about the planted knees as it topples.
const thighRadius = Math.sqrt(.44**2 - .045**2)
function hinge(angle: number): V {
  return [0, .104 + thighRadius*Math.cos(rad(angle)) - .96, -.188 + thighRadius*Math.sin(rad(angle))]
}
const kneel: Pose = {
  ankleL: [.205,.1991,-.6138], ankleR: [-.205,.1991,-.6138],
  footL: [77,4,0], footR: [77,-4,0],
  poleL: [.148,.104,-.188], poleR: [-.148,.104,-.188],
}

// The first claw breaks free from a low crouch before the lead foot
// steps out of the summoning circle.
const buried: Pose = {
  ...kneel,
  ...torso(hinge(-48), [42,0,0], [28,0,0], [30,0,0], [17,-18,-7]),
  ...claws([-80,-44,71], -74.5, [-78,18,-46], -76.5, -11, -12),
}
const stand = grounded([
  [0, buried],
  [.072, {...buried, head: [4,-14,-8]}],
  [.137, {
    ...torso(hinge(-44), [40,0,0], [28,0,0], [28,0,0], [-21,-22,-10]),
    ...claws([-76,-44,69], -65, [-75,26,-52], -67, -12, -12),
  }],
  [.173, {
    ...torso(hinge(-40), [39,0,0], [27,0,0], [26,0,0], [-28,-19,-5]),
    ...claws([-74,-49,71], -54, [-73,33,-57], -55, -13, -14),
  }],
  [.2, {
    ...torso(hinge(-37), [38,0,0], [27,0,0], [25,0,0], [-31,-17,-3]),
    ...claws([-72,-52,72], -48, [-71,39,-61], -49, -14, -15),
  }],
  [.283, {
    ...torso(hinge(-26), [27,-1,0], [21,2,5], [20,-9,5], [-28,3,-1]),
    ...claws([-95,-19,59], -57, [-66,23,-46], -21, 29, 6),
  }],
  [.372, {
    ...kneel,
    ...torso(hinge(-12), [9,-3,1], [11,0,6], [8,-17,6], [-17,13,-5]),
    ...claws([-133,-2,31], -28, [-35,6,-52], -26, 31, 13),
  }],
  [.448, {
    ...torso([-.017,-.426,-.242], [11,-8,1], [9,-5,4], [11,-14,4], [-16,18,-9]),
    ...claws([-142,-6,21], -17, [-14,4,-63], -21, 27, 19),
    ankleL: [.381,.227,-.268], footL: [40,26,0], poleL: [.819,.364,.40],
  }],
  [.506, {
    move: [-.01,-.421,-.201],
    ankleL: [.274,.185,.085], footL: [-6,19,0], poleL: [.559,.508,.643],
  }],
  [.558, {
    ...torso([.002,-.406,-.154], [18,-9,-2], [17,-4,3], [14,-10,3], [-21,11,-4]),
    ...claws([-116,-7,26], -17, [-16,8,-50], -28, 34, 14),
    ankleL: [.182,.08,.163], footL: [0,7,0],
    ankleR: [-.205,.1991,-.6138], footR: [77,-4,0], poleR: [-.195,.26,.31],
  }],
  [.65, {
    ...torso([.084,-.315,-.063], [17,-12,-4], [19,-4,-3], [15,-12,2], [-15,17,-6]),
    ...claws([-93,-3,33], -34, [9,5,-38], -22, 38, 11),
    ankleR: [-.214,.2,-.556], footR: [61,-10,0],
  }],
  [.724, {
    move: [.096,-.225,.022], ankleR: [-.231,.24,-.345], footR: [39,-18,0],
  }],
  [.806, {
    ...hunt,
    ...torso([.037,-.137,.012], [6,-8,2], [8,4,4], [10,-4,4], [-21,11,-8]),
    ...claws([-74,1,31], -31, [-26,9,-24], -22),
  }],
  [.876, {
    ...torso([.009,-.103,-.026], [1,-6,2], [3,8,5], [6,1,5], [-9,1,-17]),
    ...claws([-71,9,28], -39, [-41,7,-31], -32),
  }],
  [1, hunt],
])

// The knee hinge stays fixed while the chest and helmet arrive at
// different times. The right arm goes limp and the left arm sprawls.
const fallen: Pose = {
  ...kneel,
  ...torso(hinge(81), [87,0,0], [4,0,0], [2,0,0], [20,53,-2]),
  ...claws([-87,37,44.75], -49, [47,82.4,-18], -15, 0, 0),
}
const crumple = grounded([
  [0, hunt],
  [.106, {...hunt, move: [.04,-.142,.004]}],
  [.165, {
    ...torso([.019,-.122,-.141], [-5,-11,3], [-6,9,4], [-12,21,7], [-11,21,-5]),
    ...claws([-71,8,55], -39, [-19,8,-64], -45, 14, 5),
    ankleR: [-.209,.121,-.229], footR: [12,-16,0],
  }],
  [.256, {
    ...torso([.027,-.29,-.265], [5,-7,0], [5,3,2], [12,14,4], [7,11,-5]),
    ...claws([-45,19,55], -52, [1,14,-48], -59, 29, 24),
    ankleL: [.182,.08,.163], footL: [0,7,0],
    ankleR: [-.221,.211,-.549], footR: [64,-12,0],
  }],
  [.352, {
    ...torso([.011,-.439,-.31], [11,-4,2], [13,1,4], [12,5,3], [13,2,-4]),
    ...claws([-37,16,37], -36, [-18,9,-38], -37, 36, 32),
    ankleL: [.228,.195,-.082], footL: [43,16,0],
    ankleR: [-.205,.1991,-.6138], footR: [77,-4,0], poleR: [-.148,.104,-.188],
  }],
  [.393, {move: [-.006,-.431,-.296]}],
  [.419, {
    move: [-.014,-.429,-.287], ankleL: [.262,.239,-.489],
    footL: [72,14,0], poleL: [.456,.29,.439],
  }],
  [.492, {
    ...kneel,
    ...torso(hinge(-12), [16,0,0], [18,2,3], [16,5,3], [16,7,2]),
    ...claws([-44,9,36], -32, [-37,4,-33], -21, 31, 27),
  }],
  [.563, {
    ...torso(hinge(-12), [13,0,0], [13,1,2], [12,4,3], [27,10,4]),
    ...claws([-34,8,32], -23, [-27,2,-29], -18, 36, 27),
  }],
  [.651, {
    ...torso(hinge(8), [26,0,0], [17,0,1], [15,2,1], [16,17,3]),
    ...claws([-56,5,37], -29, [-17,5,-39], -13, 23, 14),
  }],
  [.716, {
    ...torso(hinge(39), [49,0,0], [14,0,0], [12,1,1], [4,29,1]),
    ...claws([-83,18,45], -35, [11,31,-38], -15, 11, 6),
  }],
  [.757, {
    ...torso(hinge(66), [70,0,0], [10,0,0], [7,0,0], [-2,39,0]),
    ...claws([-87,28,38], -45, [33,58,-29], -17, 0, 0),
  }],
  [.768, {upperArmL: [-87,31.7,38.4]}],
  [.776, {upperArmL: [-87,34.6,41.6]}],
  [.783, {upperArmL: [-87,36.4,44.2]}],
  [.789, fallen],
  [.828, {
    ...torso(hinge(79), [83,0,0], [4,0,0], [1,0,0], [-7,50,-3]),
    ...claws([-80,32,44.8], -52, [50,76.5,-21], -17, 5, 2),
  }],
  [.902, fallen],
  [1, fallen],
])
const tipOver = track([
  [.563, {root: [-12,0,0]}], [.651, {root: [8,0,0]}],
  [.716, {root: [39,0,0]}], [.757, {root: [66,0,0]}],
  [.789, {root: [81,0,0]}], [.828, {root: [79,0,0]}], [.902, {root: [81,0,0]}],
])
function collapse(t: number): Pose {
  const p = crumple(t)
  if (t >= .563) p.move = hinge(tipOver(t).root![0])
  return p
}

// Reanimation starts in the exact final frame of the collapse. The claws
// scrape back under the shoulders. The pelvis follows a circular arc over
// the knees, keeping both greaves grounded through the push to a crouch.
function brace(pitch: V, gaze: V, arms: Pose): Pose {
  const [hips,waist,ribs] = pitch
  return {...torso([0,0,0], [hips,0,0], [waist,0,0], [ribs,0,0], gaze), ...arms}
}
const stirKeys: [number, number, Pose][] = [
  [0, 81, fallen],
  [.035, 81, {...fallen,head:[3,29,-6]}],
  [.063, 80, brace([86,3,-2], [-12,36,-8], claws([-60,41,45], -74, [44,68,-24], -30, 7, 9))],
  [.086, 77, brace([82,2,-6], [-19,26,-5], claws([-21,39.5,45], -112, [47,56,-26], -64, 10, 8))],
  [.12, 68, brace([78,2,-8], [-28,9,3], claws([8,12,57], -112, [37,25.5,-38], -80, 0, 0))],
  [.162, 43, brace([65,9,4], [-31,-11,7], claws([-20,-2.3,27], -66, [-5.5,26,-36], -51, 0, -5))],
  [.199, 6, brace([56,17,14], [-14,-19,3], claws([-49,-24.5,40], -34, [-47,27,-40], -34, -8, -12))],
  [.235, -25, brace([48,24,20], [7,-25,-6], claws([-63,-24,46], -56, [-59,20,-40], -59, -14, -12))],
  [.27, -48, buried],
]
const push = grounded(stirKeys.map(([t,,pose]) => [t,pose]))
const pushAngle = track(stirKeys.map(([t,pitch]) => [t,{root:[pitch,0,0]}]))
function emerge(t: number): Pose {
  if (t >= .27) return stand((t-.27)/.73)
  const p = push(t)
  p.move = hinge(pushAngle(t).root![0])
  return p
}

const base = {group:'undead',weapon:'none',loop:false} as const
const wisp = '#83efb1'
const rot = '#bb8bff'
const enemy: Motion[] = [
  {
    ...base, id:'undead-rake', title:'갈고리 발톱', en:'Hooked Rake',
    sample:rake, duration:1.51, yaw:-33,
    tags:['할퀴기','내려찍기','공격','오른손','claw','attack'],
    markers:[
      {at:.124,label:'탐색'}, {at:.344,label:'치켜들기'}, {at:.454,label:'타격'},
      {at:.591,label:'할퀴기'}, {at:.862,label:'회수'},
    ],
    cues:[
      {at:.168,end:.39,kind:'shadow',anchor:'gripR',scale:.34,color:rot},
      {at:.362,end:.57,kind:'slash',anchor:'gripR',scale:.95,color:wisp},
      {at:.454,end:.612,kind:'spark',anchor:'gripR',scale:.46,color:wisp},
    ],
  },
  {
    ...base, id:'undead-emerge', title:'무덤의 기상', en:'Grave Awakening',
    sample:emerge, duration:3.92, yaw:-46, focus:[0,.86,0],
    tags:['등장','소환','부활','일어서기','기상','spawn','emerge'],
    markers:[
      {at:.035,label:'각성'}, {at:.162,label:'몸 일으키기'}, {at:.416,label:'손 떼기'},
      {at:.677,label:'발 디딤'}, {at:.858,label:'기립'},
    ],
    cues:[
      {at:.035,end:.734,kind:'rune',anchor:'floor',scale:.87,color:wisp},
      {at:.034,end:.325,kind:'shadow',anchor:'chest',scale:.7,color:rot},
      {at:.416,end:.52,kind:'dust',anchor:'floor',scale:.6},
      {at:.677,end:.777,kind:'dust',anchor:'footL',scale:.48},
    ],
  },
  {
    ...base, id:'undead-shamble', title:'발을 끄는 추적자', en:'Dragging Shamble',
    sample:shamble, loop:true, duration:1.84, yaw:-48,
    tags:['걷기','걸음','이동','추적','절뚝임','walk','limp'],
    markers:[
      {at:0,label:'왼발 착지'}, {at:.197,label:'발 끌기'}, {at:.508,label:'오른발 착지'},
      {at:.648,label:'왼발 떼기'},
    ],
    cues:[
      {at:.131,end:.418,kind:'dust',anchor:'footR',scale:.3},
      {at:.513,end:.678,kind:'dust',anchor:'footR',scale:.22},
    ],
  },
  {
    ...base, id:'undead-rush', title:'굶주린 돌진', en:'Ravenous Lunge',
    sample:rush, duration:1.73, yaw:-63, focus:[0,.87,.12],
    tags:['돌진','덮치기','붙잡기','잡기','추격','공격','lurch','grab'],
    markers:[
      {at:.223,label:'웅크림'}, {at:.363,label:'도약'}, {at:.485,label:'착지'},
      {at:.542,label:'붙잡기'}, {at:.696,label:'제동'},
    ],
    cues:[
      {at:.289,end:.497,kind:'dust',anchor:'footL',scale:.62},
      {at:.452,end:.595,kind:'slash',anchor:'gripL',scale:.52,color:wisp},
      {at:.452,end:.595,kind:'slash',anchor:'gripR',scale:.52,color:wisp},
      {at:.542,end:.70,kind:'shadow',anchor:'gripR',scale:.38,color:rot},
      {at:.696,end:.861,kind:'dust',anchor:'footL',scale:.56},
    ],
  },
  {
    ...base, id:'undead-frenzy', title:'광란의 쌍발톱', en:'Feral Crosscut',
    sample:frenzy, duration:1.89, yaw:24,
    tags:['할퀴기','연격','콤보','두 번','양손','올려치기','공격','combo','claw'],
    markers:[
      {at:.218,label:'왼손 준비'}, {at:.345,label:'가로 베기'}, {at:.503,label:'오른손 준비'},
      {at:.629,label:'올려치기'}, {at:.791,label:'회수'},
    ],
    cues:[
      {at:.25,end:.477,kind:'slash',anchor:'gripL',scale:.92,color:wisp},
      {at:.345,end:.477,kind:'spark',anchor:'gripL',scale:.43,color:wisp},
      {at:.51,end:.765,kind:'slash',anchor:'gripR',scale:1.1,color:rot},
      {at:.629,end:.757,kind:'spark',anchor:'gripR',scale:.59,color:rot},
    ],
  },
  {
    ...base, id:'undead-bite', title:'망자의 이빨', en:'Grave Bite',
    sample:bite, duration:1.97, yaw:-64, focus:[0,.9,.14],
    tags:['물기','물어뜯기','이빨','붙잡기','공격','bite','maul'],
    markers:[
      {at:.281,label:'붙잡기'}, {at:.45,label:'끌어당김'}, {at:.554,label:'물기'},
      {at:.666,label:'비틀기'}, {at:.753,label:'놓기'},
    ],
    cues:[
      {at:.281,end:.417,kind:'spark',anchor:'gripL',scale:.31,color:wisp},
      {at:.281,end:.417,kind:'spark',anchor:'gripR',scale:.31,color:wisp},
      {at:.554,end:.665,kind:'spark',anchor:'head',scale:.46,color:rot},
      {at:.566,end:.773,kind:'shadow',anchor:'head',scale:.34,color:rot},
    ],
  },
  {
    ...base, id:'undead-growl', title:'무덤의 포효', en:'Sepulchral Roar',
    sample:growl, duration:2.42, yaw:-34,
    tags:['울부짖기','울음','위협','포효','도발','공포','growl','roar'],
    markers:[
      {at:.144,label:'응시'}, {at:.316,label:'숨 들이쉬기'}, {at:.474,label:'포효'},
      {at:.706,label:'두 번째 울음'}, {at:.814,label:'웅크림'},
    ],
    cues:[
      {at:.16,end:.411,kind:'shadow',anchor:'chest',scale:.51,color:rot},
      {at:.412,end:.62,kind:'burst',anchor:'floor',scale:1.02,color:wisp},
      {at:.422,end:.775,kind:'shadow',anchor:'chest',scale:.75,color:rot},
      {at:.678,end:.817,kind:'burst',anchor:'floor',scale:.72,color:wisp},
    ],
  },
  {
    ...base, id:'undead-collapse', title:'망자의 최후', en:'Revenant Collapse',
    sample:collapse, duration:2.51, yaw:-58, focus:[0,.83,.04], height:2.62,
    tags:['죽음','사망','소멸','처치','쓰러짐','death','defeat'],
    markers:[
      {at:.106,label:'치명타'}, {at:.352,label:'무릎 꺾임'}, {at:.492,label:'주저앉기'},
      {at:.651,label:'고꾸라짐'}, {at:.789,label:'지면 충돌'},
    ],
    cues:[
      {at:.106,end:.257,kind:'burst',anchor:'chest',scale:.65,color:rot},
      {at:.352,end:.576,kind:'dust',anchor:'floor',scale:.54},
      {at:.687,end:.98,kind:'shadow',anchor:'chest',scale:.73,color:wisp},
      {at:.789,end:.965,kind:'dust',anchor:'floor',scale:.84},
    ],
  },
]
export default enemy.map(m => ({...m, tags:['언데드','좀비','망자','적','괴물',...(m.tags ?? [])]}))
