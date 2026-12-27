import { Euler, Matrix4, Vector3 } from 'three'
import { clamp, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// Block the gauntlets in shoulder-height chest space. X is distance from the
// centre line on the chosen side (negative crosses the body). The second
// vector guides the elbow, so a salute and a hand on the heart can stay put
// through a nod or bow. Wrist roll leaves the knuckles' position unchanged.
const low: V = [.34, -.52, -.43]
const wide: V = [.53, -.42, -.06]
const front: V = [.36, -.49, .23]
const sweep: V = [.82, -.12, -.39]
const L = (x: number, y: number, z: number, [a,b,c]: V = low, roll = 0): Pose => ({
  upperArmL: [x,y,z], forearmL: [a,b,c], handL: [0,roll,0],
})
const R = (x: number, y: number, z: number, [a,b,c]: V = low, roll = 0): Pose => ({
  upperArmR: [-x,y,z], forearmR: [-a,b,c], handR: [0,-roll,0],
})

// Convert interpolated palm/pole tracks to the rig's YXZ shoulder angles and
// hinge elbow. Only the output of track() is modified. Samplers have no state.
const arm = .30, fore = .265 + .075
const aim = new Vector3(), bend = new Vector3()
const xAxis = new Vector3(), yAxis = new Vector3(), zAxis = new Vector3()
const frame = new Matrix4(), angles = new Euler(0, 0, 0, 'YXZ')
const degrees = 180 / Math.PI
function solveArm(target: V, pole: V, shoulder: number) {
  aim.fromArray(target)
  aim.x -= shoulder
  const distance = Math.max(.20, Math.min(arm + fore - .002, aim.length()))
  aim.normalize()
  bend.fromArray(pole)
  bend.addScaledVector(aim, -aim.dot(bend)).normalize()
  const along = (distance * distance + arm * arm - fore * fore) / (2 * arm * distance)
  const offset = Math.sqrt(1 - along * along)
  xAxis.crossVectors(aim, bend)
  yAxis.copy(aim).multiplyScalar(-along).addScaledVector(bend, -offset)
  zAxis.copy(aim).multiplyScalar(offset).addScaledVector(bend, -along)
  angles.setFromRotationMatrix(frame.makeBasis(xAxis, yAxis, zAxis))
  target[0] = angles.x * degrees
  target[1] = angles.y * degrees
  target[2] = angles.z * degrees
  pole[0] = -Math.acos((distance * distance - arm * arm - fore * fore) / (2 * arm * fore)) * degrees
  pole[1] = pole[2] = 0
}

const leftPlant: Pose = { ankleL: [.165,.08,0], footL: [0,11,0] }
const rightPlant: Pose = { ankleR: [-.165,.08,0], footR: [0,-11,0] }
const armsDown: Pose = { ...L(.335,-.60,.062), ...R(.335,-.60,.062) }
const ready: Pose = {
  ...leftPlant, ...rightPlant, ...armsDown,
  move: [0,-.033,0], root: [1,0,0], spine: [1,0,0],
  chest: [-3,0,0], neck: [0,0,0], head: [1,0,0],
}
function phrase(keys: [number, Pose][], rest = ready, placeHands?: (pose: Pose, t: number) => void) {
  const sample = track([[0,rest], ...keys, [1,rest]])
  return (t: number) => {
    const p = sample(t)
    placeHands?.(p, t)
    solveArm(p.upperArmL!, p.forearmL!, .205)
    solveArm(p.upperArmR!, p.forearmR!, -.205)
    return p
  }
}

const handOnHeart = R(-.056,-.126,.214,wide,15)
const courtBow = phrase([
  [.09, { move: [-.06,-.043,.01], root: [0,-7,2], spine: [-4,-4,0],
    chest: [-5,-8,0], head: [-4,15,-3], ...R(.54,-.34,.245), ...L(.43,-.54,.02) }],
  [.13, { ...leftPlant }],
  [.19, { move: [-.088,-.068,-.018], ankleL: [.208,.16,-.14], footL: [11,18,0],
    chest: [-4,0,0], ...R(.26,-.095,.43,wide,8), ...L(.645,-.397,.035,sweep) }],
  [.255, { move: [-.052,-.065,-.069], ankleL: [.224,.08,-.26], footL: [0,22,0],
    root: [3,6,0], spine: [0,4,0], chest: [-3,3,0], head: [1,-12,0], ...handOnHeart,
    ...L(.72,-.28,-.09,sweep,25) }],
  [.35, { head: [11,-7,0], neck: [6,0,0], ...handOnHeart }],
  [.455, { move: [-.025,-.117,-.173], root: [19,5,-2], spine: [22,2,2],
    chest: [11,4,1], ...L(.566,-.289,-.382,sweep,45) }],
  [.49, { head: [9,-6,0], neck: [5,0,0] }],
  [.61, { move: [-.027,-.111,-.168], root: [18,5,-2], spine: [21,2,2], chest: [10,4,1],
    head: [8,-6,0], neck: [5,0,0], ...L(.55,-.30,-.373,sweep,42) }],
  [.73, { head: [-4,-8,1], neck: [-4,0,0], ...handOnHeart }],
  [.795, { move: [-.091,-.062,-.049], root: [0,5,1], spine: [-2,3,0], chest: [-6,2,0],
    ...L(.635,-.42,-.12,sweep,19), ankleL: [.224,.08,-.26], footL: [0,22,0] }],
  [.85, { ankleL: [.19,.148,-.125], footL: [10,14,0], ...R(.195,-.26,.397,wide,5) }],
  [.915, { ...leftPlant, move: [-.022,-.05,-.004], ...L(.416,-.55,.028), ...R(.42,-.49,.2) }],
])

const waveHello = phrase([
  [.08, { move: [.038,-.065,0], root: [6,4,-4], spine: [5,5,1], chest: [0,5,2],
    head: [3,-13,4], ...R(.495,-.397,.201), ...L(.31,-.55,.115) }],
  [.185, { move: [.083,-.039,.023], root: [0,7,-3], spine: [-3,6,3], chest: [-4,3,4],
    head: [-6,-15,6], ...R(.703,.157,.29,wide,13), ...L(.218,-.452,.091,wide,10) }],
  [.269, { ...R(.414,.478,.197,wide,-9), head: [-3,-13,7] }],
  [.365, { ...R(.666,.359,.161,wide,5), move: [.052,-.051,.008], chest: [2,-1,7], head: [4,-10,4] }],
  [.465, { ...R(.363,.47,.227,wide,-14), move: [.039,-.034,.02], chest: [-4,4,3],
    head: [-3,-15,6], ...L(.214,-.445,.102,wide,14) }],
  [.565, { ...R(.628,.395,.19,wide,3), move: [.06,-.05,.01], chest: [1,-1,6], head: [3,-10,7] }],
  [.666, { ...R(.411,.453,.239,wide,-9), move: [.067,-.038,.016], chest: [-2,3,3], head: [0,-14,5] }],
  [.743, { ...R(.59,.36,.235,wide,5), ...L(.232,-.423,.094,wide,9) }],
  [.84, { ...R(.701,-.115,.303,wide,12), move: [.025,-.063,0], root: [4,3,-1],
    spine: [3,1,0], chest: [1,0,0], head: [7,-7,1] }],
  [.934, { ...R(.404,-.566,.08), ...L(.333,-.582,.074) }],
])

const visor = R(.131,.209,.188,[.55,-.16,.18],38)
const salute = phrase([
  [.083, { move: [.07,-.066,-.013], root: [4,0,-3], spine: [1,0,3],
    chest: [2,-5,0], head: [4,5,0], ...R(.413,-.52,.16), ...rightPlant }],
  [.164, { move: [.079,-.049,0], ankleR: [-.066,.182,.078], footR: [-6,-7,0],
    ...R(.354,-.125,.435,wide,16), ...L(.309,-.613,.019) }],
  [.238, { move: [.049,-.042,.008], ankleR: [-.052,.08,.011], footR: [0,-6,0],
    root: [0,0,0], spine: [-2,0,0], chest: [-5,0,0], head: [-3,0,0], ...visor }],
  [.292, { move: [.053,-.018,0], chest: [-7,0,0], head: [1,0,0], ...visor }],
  [.43, { move: [.053,-.02,0], neck: [0,0,0], head: [1,0,0], ...visor, ...L(.31,-.613,.019) }],
  [.514, { neck: [5,0,0], head: [7,0,0], chest: [-4,0,0],
    ...R(.131,.205,.205,[.55,-.16,.18],38) }],
  [.605, { neck: [0,0,0], head: [0,0,0], chest: [-7,0,0], ...visor }],
  [.684, { ...visor, move: [.053,-.02,0], ...L(.31,-.613,.019) }],
  [.756, { ...R(.487,.114,.403,wide,30), spine: [0,-3,0], chest: [-2,-5,0], head: [3,7,0] }],
  [.787, { ankleR: [-.052,.08,.011], footR: [0,-6,0], move: [.078,-.051,0] }],
  [.842, { ankleR: [-.115,.14,.031], footR: [3,-9,0], ...R(.482,-.31,.278) }],
  [.92, { ...rightPlant, move: [.017,-.048,0], ...armsDown }],
])

const cheerSeconds = 2.8
const lift = .262, land = .378
const toes: Pose = {
  ankleL: [.162,.118,-.015], ankleR: [-.162,.118,-.015], footL: [15,11,0], footR: [15,-11,0],
}
const cheer = phrase([
  [.068, { move: [0,-.065,-.025], root: [6,0,0], chest: [3,-5,0],
    head: [5,-3,0], ...L(.46,-.396,.232), ...R(.402,-.328,.285) }],
  [.142, { ...L(.513,-.45,-.2,sweep), ...R(.474,-.461,-.177,sweep) }],
  [.186, { move: [0,-.243,-.119], root: [17,5,0], spine: [10,0,0], chest: [5,3,0],
    neck: [-7,0,0], head: [-4,-5,2] }],
  [.213, { ...R(.494,-.11,.368,[.53,-.38,-.36],15), ...L(.512,-.231,.36,[.53,-.38,-.36],10) }],
  [.232, { move: [-.006,-.119,-.045], chest: [-5,8,1], head: [-13,1,0], ...leftPlant, ...rightPlant }],
  [lift, { ...toes, move: [0,-.017,0],
    root: [0,6,0], spine: [-5,2,0], ...R(.51,.425,.266,wide,24), ...L(.619,.15,.342,wide,12) }],
  [.32, { move: [0,-.017,0], ankleL: [.215,.16,-.07], ankleR: [-.207,.146,.058],
    footL: [18,16,0], footR: [-7,-13,0], chest: [-7,2,5], head: [-15,-12,-4],
    ...R(.44,.569,.127,wide,12), ...L(.621,.434,.155,wide,15) }],
  [land, { ...toes, move: [0,-.017,0],
    root: [1,-3,0], spine: [0,0,0], chest: [-4,-4,0], head: [1,6,2] }],
  [.407, { ...leftPlant, ...rightPlant }],
  [.442, { move: [.018,-.202,-.074], root: [14,-6,0], spine: [10,-3,0], chest: [1,-4,-2],
    neck: [-6,0,0], head: [-6,9,2], ...R(.471,.089,.343,wide,11), ...L(.415,-.157,.281,wide,11) }],
  [.522, { move: [.064,-.049,.018], root: [0,8,-2], spine: [-4,8,4],
    chest: [-7,7,5], head: [-13,-24,1], ...R(.356,.587,.155,wide,25), ...L(.419,-.281,.196,wide,6) }],
  [.661, { move: [.061,-.029,.031], root: [-1,6,-3], chest: [-8,5,4], neck: [-3,-7,0],
    head: [-8,-15,0], ...R(.392,.577,.134,wide,19), ...L(.226,-.449,.094,wide,8) }],
  [.746, { move: [.038,-.079,.01], chest: [-2,0,0], head: [-1,-7,2],
    ...R(.447,.049,.275,wide,20) }],
  [.802, { move: [.042,-.036,.021], spine: [-4,5,2], chest: [-7,5,2], head: [-7,-14,2],
    ...R(.438,.267,.305,wide,16) }],
  [.91, { move: [.012,-.058,-.009], root: [5,1,0], spine: [4,0,0], chest: [1,-3,0], head: [4,3,0],
    ...R(.524,-.326,.234), ...L(.356,-.544,.076) }],
])
function triumph(t: number) {
  const p = cheer(t)
  // Free-flight height in metres, independent of the pose of either leg.
  const u = clamp((t - lift) / (land - lift))
  const speed = .5 * 9.81 * (land - lift) * cheerSeconds
  const rise = speed * (land - lift) * cheerSeconds * u * (1 - u)
  p.move![1] += rise
  p.ankleL![1] += rise
  p.ankleR![1] += rise
  // While grounded, rotate about the ball of the sabaton.
  if (t <= lift || t >= land) {
    for (const side of ['L','R'] as const) {
      const foot = p[`foot${side}`]!, ankle = p[`ankle${side}`]!
      const pitch = foot[0] / degrees
      ankle[1] = .08 * Math.cos(pitch) + .156 * Math.sin(pitch)
    }
  }
  // Match the pelvis velocity to the ballistic arc on both contact frames.
  const gap = Math.max(0, lift - t, t - land)
  p.move![1] -= speed * cheerSeconds * gap * clamp(1 - gap / .03) ** 2
  return p
}

const hip = L(.236,-.408,.097,wide,6)
const cradle: V = [.49,-.44,.31]
const belly = R(-.027,-.258,.184,cradle,18)
const laugh = phrase([
  [.093, { move: [-.033,-.066,-.013], root: [3,-3,0], head: [9,7,-3],
    ...L(.362,-.48,.128,wide), ...R(.246,-.37,.345,wide,10) }],
  [.177, { move: [-.061,-.12,-.082], root: [10,-5,4], spine: [11,-4,0], chest: [4,-4,-3],
    neck: [6,3,0], head: [9,12,-4], ...hip, ...belly }],
  [.272, { move: [-.066,-.04,.064], root: [-3,3,3], spine: [-8,5,-4], chest: [-11,5,-5],
    neck: [-10,-6,0], head: [-17,-12,-6], ...hip, ...R(.007,-.273,.182,cradle,21) }],
  [.34, { move: [-.041,-.082,.01], root: [2,1,0], spine: [1,3,0], chest: [-3,1,-2],
    neck: [-4,-2,0], head: [-6,-9,-2], ...L(.243,-.378,.105,wide,8), ...belly }],
  [.407, { move: [-.023,-.043,.043], root: [-2,0,0], spine: [-5,0,0], chest: [-9,4,-5],
    neck: [-8,0,0], head: [-16,-7,-7], ...hip, ...R(-.008,-.272,.181,cradle,17) }],
  [.465, { move: [.006,-.092,-.025], root: [4,0,0], spine: [6,0,0], chest: [3,0,0],
    neck: [0,0,0], head: [1,-1,-2], ...belly }],
  [.52, { move: [.04,-.052,.027], root: [0,-2,-2], spine: [-4,-2,0], chest: [-7,0,4],
    neck: [-6,0,0], head: [-12,6,3], ...hip, ...R(.015,-.264,.19,cradle,12) }],
  [.637, { move: [.062,-.16,-.092], root: [12,-5,-4], spine: [15,-7,0], chest: [7,-5,5],
    neck: [5,3,0], head: [9,7,4], ...L(.241,-.389,.111,wide,7), ...belly }],
  [.697, { move: [.065,-.118,-.04], root: [8,-5,-3], spine: [9,-3,1], chest: [1,-1,3],
    neck: [2,0,0], head: [0,5,2], ...hip, ...R(.008,-.264,.187,cradle,16) }],
  [.75, { move: [.041,-.149,-.076], root: [11,-6,-2], spine: [13,-5,2], chest: [5,-5,2],
    neck: [4,0,0], head: [8,8,4], ...belly }],
  [.859, { move: [.017,-.044,.026], root: [-1,-2,0], spine: [-5,0,2], chest: [-7,-4,0],
    neck: [-5,0,0], head: [-4,8,5], ...hip, ...R(.128,-.315,.312,wide,10) }],
  [.939, { head: [2,3,0], ...R(.336,-.531,.154), ...L(.341,-.517,.093) }],
])

// The left foot carries the weight throughout the descent. The right knee
// settles under the hip with the toe tucked behind it.
const kneelToe: Pose = { ankleR: [-.201,.1948,-.66], footR: [59,-6,0] }
const mourn = phrase([
  [.079, { move: [.091,-.075,-.049], root: [6,4,-4], spine: [4,3,3], chest: [2,2,3],
    head: [12,-12,2], ...rightPlant, ...R(.359,-.48,.248), ...L(.39,-.529,.123) }],
  [.152, { move: [.083,-.15,-.136], root: [9,4,-1], chest: [5,2,0], neck: [5,0,0],
    ankleR: [-.23,.258,-.316], footR: [33,-8,0], ...R(.226,-.2,.338,wide,17) }],
  [.223, { ...kneelToe, move: [.035,-.275,-.228], root: [10,3,0], spine: [6,2,0],
    chest: [3,3,0], head: [14,-10,-4], ...handOnHeart, ...L(.427,-.42,.279,wide) }],
  [.307, { move: [-.003,-.432,-.264], root: [8,1,0], spine: [-4,2,0], chest: [-6,3,0],
    neck: [2,0,0], head: [4,-5,-4], ...handOnHeart, ...L(.339,-.15,.373,wide,14) }],
  [.38, { move: [-.006,-.431,-.27], root: [5,2,0], spine: [-7,3,0], chest: [-9,4,0],
    neck: [-7,0,0], head: [-10,-5,2], ...R(.183,.035,.33,front,17), ...L(.181,.062,.302,front,17) }],
  [.465, { move: [-.003,-.439,-.277], root: [12,-2,0], spine: [12,-5,0], chest: [6,-5,-3],
    neck: [9,3,1], head: [14,2,2], ...L(.176,.157,.14,front,28), ...R(.176,.157,.14,front,28) }],
  [.55, { move: [-.007,-.437,-.282], root: [14,-2,0], spine: [17,-4,0], chest: [10,-6,-5],
    neck: [11,3,1], head: [17,2,2], ...L(.173,.155,.15,front,28), ...R(.173,.155,.15,front,28) }],
  [.603, { move: [-.003,-.439,-.281], chest: [7,-5,-3], neck: [8,3,1], head: [14,2,2] }],
  [.644, { move: [-.007,-.438,-.281], chest: [11,-6,-5], neck: [11,3,1], head: [17,2,2],
    ...L(.173,.155,.15,front,28), ...R(.173,.155,.15,front,28) }],
  [.731, { move: [.025,-.395,-.25], root: [9,1,-2], spine: [8,3,0], chest: [0,2,2],
    neck: [3,0,0], head: [6,-8,0], ...L(.37,-.126,.32,wide,14), ...R(.168,-.049,.36,front,25) }],
  [.804, { move: [.066,-.267,-.153], ...kneelToe, root: [13,4,-2], spine: [10,3,1], chest: [4,2,4],
    head: [-7,-10,0], ...L(.424,-.343,.179), ...handOnHeart }],
  [.877, { move: [.092,-.128,-.042], ankleR: [-.21,.228,-.328], footR: [25,-10,0],
    root: [6,4,-3], spine: [1,3,1], chest: [-4,1,3], head: [4,-8,0], ...handOnHeart }],
  [.936, { move: [.043,-.066,-.011], ...rightPlant, head: [8,-3,0],
    ...L(.371,-.566,.072), ...R(.25,-.309,.332,wide,13) }],
])

// Four beats to travel out, kick, cross back and collect. Repeat the figure
// on the opposite foot. Reflection swaps sides and reverses yaw and roll.
const danceRest: Pose = {
  ...ready, move: [0,-.073,0], ...L(.566,-.351,.235,wide,23), ...R(.566,-.351,.235,wide,23),
}
const outerStep: Pose = { ankleL: [.411,.08,.037], footL: [0,21,0] }
const closeStep: Pose = { ankleR: [.019,.08,-.021], footR: [0,-5,0] }
const danceFigure = phrase([
  [.066, { move: [-.078,-.133,-.033], root: [5,-8,3], spine: [2,-6,-2], chest: [-1,-5,-4],
    head: [6,17,-6], ...leftPlant, ...L(.407,-.293,.288,wide,30), ...R(.628,-.25,.19,wide,18) }],
  [.148, { move: [-.043,-.047,-.024], ankleL: [.286,.203,.08], footL: [14,25,0],
    chest: [-6,4,2], head: [-7,2,-1], ...L(.584,.034,.37,wide,42), ...R(.582,-.421,.079) }],
  [.219, { move: [.082,-.109,-.023], ...outerStep, ...rightPlant, root: [4,10,-5],
    spine: [3,6,2], chest: [-4,4,4], head: [4,-22,5],
    ...L(.696,.25,.215,wide,47), ...R(.312,-.371,.265,wide,23) }],
  [.314, { move: [.257,-.062,.017], ankleR: [-.037,.267,.163], footR: [8,-9,0],
    root: [0,12,-6], spine: [-6,4,5], chest: [-6,4,7], head: [-6,-19,8],
    ...L(.523,.465,.188,wide,40), ...R(.133,-.217,.373,wide,34) }],
  [.405, { move: [.281,-.059,.006], ankleR: [-.132,.326,.447], footR: [-21,-20,0],
    root: [-4,7,-6], spine: [-5,3,4], chest: [1,-4,4], neck: [3,-6,0], head: [11,-9,3],
    ...L(.535,.47,.189,wide,26), ...R(.555,-.258,.289,wide,32) }],
  [.49, { move: [.241,-.089,.014], ankleR: [-.021,.218,.222], footR: [4,-7,0],
    root: [4,0,-3], chest: [2,-14,-1], head: [7,7,-4],
    ...L(.651,.159,.217,wide,35), ...R(.695,-.089,.285,wide,15) }],
  [.554, { move: [.167,-.148,-.04], ...closeStep, ...outerStep, root: [8,-8,0],
    spine: [3,-6,-3], chest: [0,-11,-5], head: [2,17,-4] }],
  [.659, { move: [.117,-.061,-.003], ankleL: [.351,.219,-.164], footL: [25,11,0],
    root: [1,-15,4], spine: [-4,-3,-6], chest: [-4,3,-6], head: [-4,23,-8],
    ...L(.261,-.197,.31,wide,25), ...R(.533,.316,.243,wide,29) }],
  [.742, { move: [.113,-.105,-.013], ...leftPlant, ...closeStep, root: [4,-11,2],
    chest: [0,2,-1], head: [3,11,0], ...R(.672,.159,.246,wide,42) }],
  [.827, { move: [.096,-.053,0], ankleR: [-.069,.214,.063], footR: [13,-13,0],
    root: [1,4,-2], spine: [-4,4,4], chest: [-7,5,0], head: [-7,-14,4],
    ...L(.465,.049,.381,wide,45), ...R(.618,-.155,.245,wide,32) }],
  [.926, { move: [.03,-.106,-.035], ...rightPlant, root: [4,4,-2],
    spine: [2,4,1], chest: [-2,1,3], head: [5,-7,3],
    ...L(.675,-.131,.2,wide,34), ...R(.433,-.31,.315,wide,34) }],
], danceRest)
const turn = ([a,b,c]: V): V => [a,-b,-c]
const reflect = ([a,b,c]: V): V => [-a,b,c]
function dance(t: number): Pose {
  if (t < .5) return danceFigure(t * 2)
  const p = danceFigure(t * 2 - 1)
  return {
    move: reflect(p.move!), root: turn(p.root!), spine: turn(p.spine!), chest: turn(p.chest!),
    neck: turn(p.neck!), head: turn(p.head!),
    upperArmL: turn(p.upperArmR!), forearmL: turn(p.forearmR!), handL: turn(p.handR!),
    upperArmR: turn(p.upperArmL!), forearmR: turn(p.forearmL!), handR: turn(p.handL!),
    ankleL: reflect(p.ankleR!), ankleR: reflect(p.ankleL!), footL: turn(p.footR!), footR: turn(p.footL!),
  }
}

const palms = (x: number, y: number, z: number): Pose => ({
  ...L(x,y,z,wide,10), ...R(x,y,z,wide,10),
})
const clapRest: Pose = {
  ...ready, ...palms(.354,-.135,.388), move: [0,-.045,.02], chest: [-6,-4,0], head: [-2,4,0],
}
const applause = phrase([
  [.098, { ...palms(.082,-.102,.433), move: [-.033,-.083,.012], root: [4,-4,1],
    chest: [1,-7,0], head: [6,11,-2] }],
  [.119, { ...palms(.082,-.101,.427) }],
  [.198, { ...palms(.301,-.083,.391), move: [-.062,-.043,.027], chest: [-4,-6,-1], head: [-4,11,-3] }],
  [.278, { ...palms(.082,-.058,.436), move: [-.044,-.072,.018], chest: [0,-3,-2], head: [5,6,-3] }],
  [.295, { ...palms(.082,-.059,.432) }],
  [.38, { ...palms(.278,-.064,.402), move: [.008,-.041,.026], root: [0,2,0],
    chest: [-6,2,1], head: [-4,-2,2] }],
  [.452, { ...palms(.082,-.057,.446), move: [.033,-.069,.012], chest: [0,6,3], head: [4,-9,4] }],
  [.468, { ...palms(.082,-.058,.438) }],
  [.587, { ...palms(.457,-.032,.365), move: [.069,-.037,.03], root: [-1,6,-3], spine: [-4,3,2],
    chest: [-6,7,5], head: [-6,-15,5] }],
  [.719, { ...palms(.082,.026,.464), move: [.03,-.102,.01], root: [6,4,0], spine: [2,2,0],
    chest: [3,3,2], head: [6,-10,3] }],
  [.757, { ...palms(.082,.017,.443) }],
  [.86, { ...palms(.226,-.033,.416), move: [-.009,-.049,.014], root: [2,0,0], chest: [-3,-1,0], head: [0,2,0] }],
], clapRest)

const challengeStep: Pose = { ankleR: [-.257,.08,.239], footR: [0,-6,0] }
const beckon = phrase([
  [.106, { move: [.09,-.091,-.026], root: [8,-5,-3], spine: [2,-5,3], chest: [-1,-4,1],
    head: [6,12,0], ...rightPlant, ...hip, ...R(.415,-.448,.174) }],
  [.186, { move: [.045,-.074,.03], ankleR: [-.232,.201,.138], footR: [-9,-6,0],
    root: [4,6,0], chest: [-5,5,1], head: [-9,-14,0], ...R(.535,-.208,.357,wide,47) }],
  [.269, { ...challengeStep, move: [-.07,-.139,.115], root: [8,12,3], spine: [3,6,-2],
    chest: [1,9,-4], head: [2,-24,-5], ...hip, ...R(.362,-.126,.586,low,83) }],
  [.366, { move: [-.102,-.117,.138], root: [5,12,4], chest: [0,10,-4], head: [-7,-23,-6],
    ...R(.343,-.056,.594,low,84) }],
  [.446, { move: [-.072,-.096,.107], root: [2,10,3], spine: [-3,6,-3], chest: [-4,6,-6],
    head: [-11,-19,-4], ...R(.269,.183,.317,low,76) }],
  [.54, { move: [-.116,-.139,.15], root: [8,14,4], spine: [5,6,-2], chest: [2,10,-5],
    head: [2,-25,-7], ...L(.244,-.405,.114,wide,6), ...R(.402,-.108,.574,low,85) }],
  [.629, { move: [-.071,-.089,.103], root: [0,10,2], spine: [-4,5,-2], chest: [-5,6,-4],
    head: [-12,-21,-5], ...R(.278,.209,.309,low,78) }],
  [.708, { move: [-.055,-.105,.092], chest: [-1,6,-2], head: [-3,-19,-1], ...hip,
    ...R(.28,.106,.325,low,71) }],
  [.79, { move: [.043,-.126,.042], root: [8,4,-3], spine: [4,4,2], chest: [1,1,1],
    head: [6,-6,0], ...challengeStep, ...R(.529,-.192,.382,low,32) }],
  [.868, { move: [.076,-.092,.025], ankleR: [-.208,.155,.126], footR: [9,-8,0],
    ...L(.362,-.469,.138), ...R(.427,-.526,.101) }],
  [.943, { move: [.026,-.054,0], ...rightPlant }],
])

const cup = (x: number, y: number, z: number, roll = 58): Pose => ({
  ...L(x,y,z,low,roll), ...R(x,y,z,low,roll),
})
const offering = phrase([
  [.119, { move: [0,-.099,-.047], root: [7,-4,0], spine: [5,-4,0], chest: [2,-4,0],
    neck: [6,0,0], head: [10,5,4], ...cup(.46,-.42,.305,22) }],
  [.239, { move: [-.031,-.173,-.072], root: [12,-4,1], spine: [7,-4,0], chest: [4,-4,-2],
    head: [14,8,3], ...cup(.09,-.336,.368) }],
  [.36, { move: [-.026,-.112,-.023], root: [4,-2,1], spine: [1,-2,0], chest: [-5,-3,0],
    neck: [12,0,0], head: [20,4,2], ...cup(.089,-.194,.322) }],
  [.49, { move: [0,-.065,.004], root: [1,1,0], chest: [-6,1,0], neck: [9,0,0],
    head: [14,-3,0], ...cup(.093,-.117,.358) }],
  [.562, { move: [.018,-.118,-.049], root: [6,3,-1], spine: [5,2,0], chest: [-2,4,0],
    neck: [4,0,0], head: [6,-6,-2], ...cup(.085,-.212,.35) }],
  [.681, { move: [.028,-.024,.057], root: [-2,4,-1], spine: [-5,3,2], chest: [-7,6,2],
    neck: [-10,0,0], head: [-14,-6,-3], ...cup(.145,.197,.544,67) }],
  [.763, { move: [.018,-.037,.041], chest: [-9,4,0], neck: [-8,0,0],
    head: [-19,-9,-4], ...cup(.497,.27,.383,49) }],
  [.862, { move: [0,-.051,.006], root: [0,2,0], spine: [0,2,0], chest: [-4,3,0],
    neck: [-4,0,0], head: [-8,-8,-2], ...cup(.717,-.088,.252,34) }],
  [.938, { move: [0,-.071,-.024], root: [5,1,0], spine: [3,1,0], chest: [-1,1,0],
    head: [4,-3,0], ...cup(.496,-.462,.126,13) }],
])

const social: Motion[] = [
  {
    id: 'golden-court-bow', title: '황실의 예법', en: 'Golden Court Bow',
    group: 'social', weapon: 'none', duration: 3.24, loop: false, sample: courtBow, yaw: 32,
    tags: ['정중한 인사', '목례', '감사', '기사', '절'],
    markers: [
      { at: .19, label: '뒷걸음' }, { at: .255, label: '가슴에 손' },
      { at: .455, label: '허리 숙이기' }, { at: .795, label: '일어서기' },
    ],
  },
  {
    id: 'familiar-wave', title: '반가운 손인사', en: 'A Familiar Wave',
    group: 'social', weapon: 'none', duration: 2.48, loop: false, sample: waveHello, yaw: -13,
    tags: ['환영', '손 흔들기', '안녕', '작별', 'greeting'],
    markers: [
      { at: .185, label: '손 들기' }, { at: .269, label: '첫인사' },
      { at: .465, label: '흔들기' }, { at: .84, label: '끄덕임' },
    ],
  },
  {
    id: 'watchtower-salute', title: '근위대의 경례', en: 'Watchtower Salute',
    group: 'social', weapon: 'none', duration: 2.12, loop: false, sample: salute, yaw: -29,
    tags: ['충성', '기사단', '군례', '차렷'],
    markers: [
      { at: .164, label: '발 모으기' }, { at: .238, label: '경례' },
      { at: .514, label: '목례' }, { at: .756, label: '바로' },
    ],
  },
  {
    id: 'champion-leap', title: '승리의 함성', en: "Champion’s Leap",
    group: 'social', weapon: 'none', duration: cheerSeconds, loop: false,
    sample: triumph, yaw: -24, focus: [0,1.09,0], height: 2.71,
    tags: ['환호', '기쁨', '점프', '만세', 'triumph', 'victory', 'cheer'],
    markers: [
      { at: .186, label: '웅크리기' }, { at: lift, label: '도약' },
      { at: land, label: '착지' }, { at: .522, label: '환호' }, { at: .802, label: '주먹 들기' },
    ],
    cues: [
      { at: .295, end: .471, kind: 'spark', anchor: 'gripL', color: '#ffd992', scale: .66 },
      { at: land, end: .518, kind: 'dust', anchor: 'floor', scale: .73 },
      { at: .518, end: .739, kind: 'spark', anchor: 'gripR', color: '#ffca70', scale: .92 },
    ],
  },
  {
    id: 'great-hall-laugh', title: '호탕한 웃음', en: 'Great Hall Laughter',
    group: 'social', weapon: 'none', duration: 3.1, loop: false, sample: laugh, yaw: -38,
    tags: ['폭소', '즐거움', '배꼽', '기쁨', 'joy'],
    markers: [
      { at: .177, label: '숨 들이키기' }, { at: .272, label: '웃음 폭발' },
      { at: .637, label: '배 움켜쥐기' }, { at: .859, label: '숨 고르기' },
    ],
  },
  {
    id: 'fallen-comrade', title: '전우를 위한 애도', en: 'Lament for a Fallen Friend',
    group: 'social', weapon: 'none', duration: 4.82, loop: false, sample: mourn, yaw: -43,
    tags: ['슬픔', '비탄', '절망', '추모', '울음', '무릎 꿇기', 'kneel', 'grief'],
    markers: [
      { at: .307, label: '무릎 꿇기' }, { at: .38, label: '하늘 보기' },
      { at: .55, label: '얼굴 감싸기' }, { at: .644, label: '흐느낌' }, { at: .804, label: '일어서기' },
    ],
  },
  {
    id: 'lantern-reel', title: '등불 축제의 춤', en: 'Lantern Festival Reel',
    group: 'social', weapon: 'none', duration: 4, loop: true, sample: dance, yaw: -16,
    tags: ['댄스', '무도회', '발차기', '스텝', 'dance', 'jig'],
    markers: [
      { at: .1095, label: '왼발 딛기' }, { at: .2025, label: '오른발 차기' },
      { at: .371, label: '발 모으기' }, { at: .6095, label: '오른발 딛기' },
      { at: .7025, label: '왼발 차기' }, { at: .871, label: '발 모으기' },
    ],
  },
  {
    id: 'encore-applause', title: '앙코르 박수', en: 'Encore Applause',
    group: 'social', weapon: 'none', duration: 2.08, loop: true, sample: applause, yaw: -24,
    tags: ['응원', '축하', '감탄', '손뼉', 'clap'],
    markers: [
      { at: .098, label: '첫 박수' }, { at: .278, label: '둘' },
      { at: .452, label: '셋' }, { at: .719, label: '큰 박수' },
    ],
  },
  {
    id: 'duel-invitation', title: '덤벼 봐', en: 'Invitation to Duel',
    group: 'social', weapon: 'none', duration: 2.71, loop: false, sample: beckon, yaw: 57,
    tags: ['도발', '손짓', '결투', '도전', '이리 와', 'beckon', 'taunt'],
    markers: [
      { at: .269, label: '한 걸음' }, { at: .366, label: '손 내밀기' },
      { at: .446, label: '까딱' }, { at: .629, label: '한 번 더' },
    ],
  },
  {
    id: 'star-wish', title: '별빛에 담은 소원', en: 'Starlit Offering',
    group: 'social', weapon: 'none', duration: 3.67, loop: false, sample: offering, yaw: -46,
    tags: ['기도', '두 손 모으기', '축복', '공물', '빛', 'wish', 'prayer'],
    markers: [
      { at: .239, label: '손 모으기' }, { at: .49, label: '소원 빌기' },
      { at: .681, label: '별빛 띄우기' }, { at: .763, label: '배웅' },
    ],
    cues: [
      { at: .22, end: .683, kind: 'spark', anchor: 'gripR', color: '#ffe2a6', scale: .52 },
      { at: .346, end: .704, kind: 'spark', anchor: 'gripL', color: '#b5faff', scale: .48 },
      { at: .666, end: .9, kind: 'burst', anchor: 'gripR', color: '#ffe8ba', scale: .69 },
    ],
  },
]

// The interaction clips use the same anatomy with additional world contacts.
export { L, R, low, wide, front, ready, leftPlant, rightPlant, phrase }
export default social
