import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Cue, Motion, Pose, V } from '../types'

// Each wrist path is authored relative to its shoulder in a level frame that
// turns with the rib cage. Positive lateral displacement points out on either
// side. The blade has independent elevation, outward azimuth and edge roll.
type Stroke = [wrist: V, blade: V, elbowSwivel?: number]
type Frame = Pose & { left?: Stroke; right?: Stroke }
type Key = [number, Frame]

const ready: Frame = {
  move: [-.025, -.158, -.012], root: [4, -16, -3],
  spine: [7, 7, 1], chest: [7, -3, 3], neck: [-10, 5, 0], head: [-4, 5, 0],
  ankleL: [.19, .08, .235], ankleR: [-.24, .08, -.235],
  footL: [0, 8, 0], footR: [0, -29, 0],
  left: [[-.03, -.24, .38], [21, -13, -8]],
  right: [[.24, -.455, -.115], [-26, 64, 42]],
}

// A two-link solve keeps the wrists on their drawn arcs as the spine bends.
// Reuse scratch vectors, never retain any rig or previous-frame state.
const forward = new Vector3(), bend = new Vector3(), x = new Vector3(), y = new Vector3(), z = new Vector3()
const neutral = new Vector3(0, -Math.SQRT1_2, Math.SQRT1_2)
const blade = new Vector3(), aim = new Vector3(0, 0, 1)
const basis = new Matrix4(), orientation = new Euler(0, 0, 0, 'YXZ')
const shoulderFrame = new Quaternion(), upper = new Quaternion(), rotation = new Quaternion(), lower = new Quaternion()
const degrees = 180 / Math.PI

function angles(q: Quaternion): V {
  orientation.setFromQuaternion(q, 'YXZ')
  return [orientation.x * degrees, orientation.y * degrees, orientation.z * degrees]
}

function solveArms(p: Pose): Pose {
  let yaw = 0
  shoulderFrame.identity()
  for (const [pitch, turn, roll] of [p.root!, p.spine!, p.chest!]) {
    yaw += turn
    shoulderFrame.multiply(rotation.setFromEuler(orientation.set(rad(pitch), rad(turn), rad(roll))))
  }
  shoulderFrame.invert().multiply(rotation.setFromEuler(orientation.set(0, rad(yaw), 0)))
  for (const side of ['L', 'R'] as const) {
    const sign = side === 'L' ? 1 : -1
    const wrist = p[`hand${side}`]!
    const [elevation, azimuth, edge] = p[`grip${side}`]!
    const swivel = rad(p[`upperArm${side}`]![0])
    forward.set(sign * wrist[0], wrist[1], wrist[2])
    const d = Math.min(.562, Math.max(.08, forward.length()))
    forward.normalize()
    // Carry a perpendicular bend vector from a relaxed forward/down reach.
    // A fixed pole would flip the elbow when the hand sweeps past it behind us.
    const down = -Math.SQRT1_2 * Math.cos(swivel)
    bend.set(sign * Math.sin(swivel), down, down)
    bend.applyQuaternion(rotation.setFromUnitVectors(neutral, forward))
    const cos = (.30 ** 2 + d ** 2 - .265 ** 2) / (.60 * d)
    const sin = Math.sqrt(1 - cos * cos)
    y.copy(forward).multiplyScalar(-cos).addScaledVector(bend, -sin)
    z.copy(forward).multiplyScalar(sin).addScaledVector(bend, -cos)
    x.crossVectors(y, z)
    upper.setFromRotationMatrix(basis.makeBasis(x, y, z))
    const flex = -Math.acos((d ** 2 - .30 ** 2 - .265 ** 2) / (.60 * .265))
    p[`upperArm${side}`] = angles(rotation.copy(shoulderFrame).multiply(upper))
    lower.setFromEuler(orientation.set(flex, 0, 0))
    upper.multiply(lower).invert()
    rotation.setFromEuler(orientation.set(-rad(elevation), sign * rad(azimuth), 0))
    blade.copy(aim).applyQuaternion(upper.multiply(rotation))

    // Distribute pronation down the vambrace and palm. Bias toward a relaxed
    // thumb-out grip where a straight thrust makes the roll underdetermined.
    const roll = Math.atan2(sign * blade.x + .28, blade.z - .24)
    const twist = sign * (roll < 0 ? 2 * Math.PI + roll : roll)
    const tilt = -.82 * Math.asin(Math.min(1, Math.max(-1, blade.y)))
    lower.multiply(rotation.setFromEuler(orientation.set(0, twist * .64, 0)))
    p[`forearm${side}`] = angles(lower)
    p[`hand${side}`] = [tilt * degrees, twist * .36 * degrees, 0]
    blade.applyQuaternion(rotation.setFromEuler(orientation.set(tilt, twist, 0)).invert())
    rotation.setFromUnitVectors(aim, blade)
    p[`grip${side}`] = angles(rotation.multiply(upper.setFromEuler(orientation.set(0, 0, sign * rad(edge) * .25))))
  }
  return p
}

// Pack the controls into the corresponding joint channels for the common
// sparse Hermite interpolator. The solver replaces them with local rotations.
function controls({ left, right, ...p }: Frame): Pose {
  if (left) {
    p.handL = left[0]
    p.gripL = left[1]
    p.upperArmL = [left[2] ?? 39, 0, 0]
  }
  if (right) {
    p.handR = right[0]
    p.gripR = right[1]
    p.upperArmR = [right[2] ?? 39, 0, 0]
  }
  return p
}

function sequence(...keys: Key[]) {
  const all: Key[] = [[0, ready], ...keys, [1, ready]]
  const sample = track(all.map(([t, frame]) => [t, controls(frame)]))
  return (t: number) => solveArms(sample(t))
}

const ice = '#7ce8ff', dusk = '#c3a1ff'
const arc = (side: 'L' | 'R', at: number, end: number, scale = 1): Cue =>
  ({ at, end, anchor: `tip${side}`, kind: 'slash', color: side === 'L' ? ice : dusk, scale })
const haze = (at: number, end: number, scale = 1): Cue =>
  ({ at, end, anchor: 'chest', kind: 'shadow', color: '#8871e9', scale })
const dust = (foot: 'footL' | 'footR', at: number, end: number, scale = 1): Cue =>
  ({ at, end, anchor: foot, kind: 'dust', scale })

// The left hand passes beyond the right on both diagonals. The crossing
// blades read as an X from the front without either wrist changing planes.
const eclipse = sequence(
  [.114, {
    move: [-.091, -.221, -.096], root: [5, -22, -6], spine: [8, 12, 4],
    chest: [6, 8, 4], head: [-6, -4, -1],
    left: [[.21, -.065, .26], [46, 19, -27]],
    right: [[.39, -.138, .039], [20, 67, -8]],
  }],
  [.20, { ankleL: ready.ankleL, footL: ready.footL }],
  [.24, {
    move: [-.046, -.132, -.037], root: [2, -12, -3], spine: [1, 8, 2],
    chest: [-3, 4, 1], neck: [-2, 0, 0], head: [5, 0, 0],
    left: [[.305, .245, .29], [47, 41, -38]],
    right: [[.33, .21, .245], [42, 53, -40]],
  }],
  [.276, { ankleL: [.207, .149, .338], footL: [7, 8, 0] }],
  [.324, {
    move: [.018, -.179, .098], root: [5, -8, -2],
    left: [[.028, .151, .523], [11, -7, -44], 53],
    right: [[.088, -.02, .417], [14, -4, -44]],
  }],
  [.348, {
    ankleL: [.202, .08, .449], footL: [0, 5, 0],
    spine: [8, 4, 0], chest: [10, 5, 0], neck: [-13, 0, 0], head: [-4, -1, 1],
    left: [[-.134, .105, .522], [-8, -26, -42], 60],
    right: [[-.094, -.11, .368], [-4, -30, -40]],
  }],
  [.415, {
    move: [.06, -.258, .183], root: [7, -11, -1], spine: [12, 6, 1],
    chest: [11, 8, -2], neck: [-16, 0, 0], head: [-8, -2, 2],
    left: [[-.382, -.05, .37], [-42, -63, -37], 62],
    right: [[-.32, -.294, .217], [-39, -67, -35]],
  }],
  [.482, {
    move: [.048, -.285, .154],
    left: [[-.354, -.11, .36], [-49, -59, -73], 62],
    right: [[-.314, -.329, .212], [-51, -63, -73]],
  }],
  [.555, {
    move: [.036, -.196, .108], root: [4, -9, 0],
    spine: [6, 6, -1], chest: [2, 2, 2], neck: [-6, -1, 0], head: [-2, 2, -2],
    left: [[-.112, .083, .531], [3, -22, -109], 57],
    right: [[-.13, -.146, .379], [-2, -25, -109]],
  }],
  [.628, {
    move: [.015, -.139, .068], root: [1, -12, 0], spine: [1, 8, 0],
    chest: [-4, 8, 1], neck: [1, 0, 0], head: [3, -3, -1],
    left: [[.268, .179, .442], [32, 39, -115]],
    right: [[.23, .176, .456], [30, 34, -115]],
  }],
  [.705, {
    left: [[.42, .202, .125], [43, 72, -80]],
    right: [[.44, .179, .094], [41, 75, -77]],
  }],
  [.765, { move: [-.03, -.191, .015], ankleL: [.202, .08, .449], footL: [0, 5, 0] }],
  [.835, {
    ankleL: [.211, .15, .361], footL: [6, 5, 0],
    left: [[.189, -.116, .307], [24, 17, -24]],
    right: [[.349, -.223, .093], [-3, 71, 0]],
  }],
  [.912, { ankleL: ready.ankleL, footL: ready.footL, move: [-.036, -.181, -.03] }],
)

const diveSeconds = 2.32
const launch = .253, contact = .535
const raven = sequence(
  [.095, {
    move: [-.057, -.209, -.065], root: [7, -24, -4],
    left: [[.025, -.16, .382], [30, -22, -12]],
    right: [[.18, -.36, -.254], [-24, 117, 56]],
  }],
  [.182, {
    move: [-.097, -.363, -.127], root: [9, -25, -4],
    spine: [15, 9, 0], chest: [15, 1, 4], neck: [-19, 9, 0], head: [-13, 5, 0],
    left: [[.24, -.309, -.249], [-19, 126, 49], 53],
    right: [[.246, -.262, -.382], [-10, 141, 77], 58],
    ankleL: ready.ankleL, ankleR: ready.ankleR, footL: ready.footL,
  }],
  [.228, { move: [-.056, -.23, -.054], ankleL: [.174, .132, .258], footL: [7, 7, 0], ankleR: ready.ankleR, footR: ready.footR }],
  [launch, {
    move: [-.035, -.089, -.012], root: [3, -18, -2],
    spine: [9, 5, 0], chest: [7, -7, 5], neck: [-9, 8, 0], head: [-9, 11, 1],
    ankleL: [.17, .237, .341], ankleR: [-.23, .132, -.24], footR: [10, -25, 0],
    left: [[.114, -.361, .213], [1, 9, 6]],
    right: [[.318, -.217, -.222], [12, 106, 44]],
  }],
  [.32, {
    move: [-.008, .284, .122], root: [-5, -23, 4],
    spine: [1, -1, 2], chest: [-6, -5, -2], neck: [7, 12, -4], head: [9, 14, 0],
    ankleL: [.16, .753, .435], footL: [21, 6, 2],
    ankleR: [-.249, .596, -.344], footR: [39, -18, -4],
    left: [[.194, .081, .393], [13, -13, 2]],
    right: [[.343, .148, -.157], [36, 85, 13]],
  }],
  [.395, {
    move: [.025, .427, .276], root: [-4, -20, 4],
    spine: [3, -5, 4], chest: [2, -9, -3], neck: [8, 12, -3], head: [9, 13, 0],
    ankleL: [.22, .954, .627], footL: [18, 2, 4],
    ankleR: [-.21, .858, -.269], footR: [58, -12, -7],
    left: [[.286, -.124, .38], [1, 21, -19]],
    right: [[.263, .337, .053], [-24, 78, -8], 58],
  }],
  [.478, {
    move: [.052, .244, .433], root: [6, -7, 1],
    spine: [9, 5, 0], chest: [9, 12, 4], neck: [-7, -5, -3], head: [0, -5, 1],
    ankleL: [.21, .484, .792], footL: [4, 4, 0],
    ankleR: [-.187, .517, .028], footR: [32, -13, -2],
    left: [[.437, -.098, .005], [-13, 71, -27]],
    right: [[.066, .138, .486], [-38, -12, -18]],
  }],
  [.518, { ankleL: [.204, .171, .827] }],
  [contact, {
    move: [.065, -.096, .545], root: [8, -2, 0],
    spine: [16, 9, 1], chest: [14, 14, 5], neck: [-15, -8, -2], head: [-8, -8, -5],
    ankleL: [.203, .08, .835], footL: [0, 4, 0],
    ankleR: [-.18, .209, .057], footR: [19, -18, 0],
    left: [[.274, -.134, -.401], [-14, 136, -37], 63],
    right: [[.065, -.375, .39], [-59, 1, -23]],
  }],
  [.593, {
    move: [.082, -.379, .601], root: [9, 3, 3],
    spine: [20, 9, 1], chest: [16, 11, 6], neck: [-19, -6, -5], head: [-13, -9, -4],
    ankleR: [-.197, .08, .079], footR: [0, -19, 0],
    left: [[.24, -.029, -.442], [-8, 152, -31], 69],
    right: [[.078, -.436, .32], [-68, 9, -33]],
  }],
  [.68, {
    move: [.042, -.293, .464], root: [8, -5, 0], chest: [10, 6, 2],
    ankleL: [.203, .08, .835], footL: [0, 4, 0], ankleR: [-.197, .08, .079],
    left: [[.262, -.239, -.136], [-13, 74, -28]],
    right: [[.058, -.31, .312], [-34, 4, -16]],
  }],
  [.789, {
    move: [-.06, -.218, .169], root: [6, -19, -4],
    spine: [7, 7, 1], chest: [7, -4, 2],
    ankleL: [.232, .181, .503], footL: [13, 8, 0], ankleR: [-.197, .08, .079],
    left: [[.025, -.151, .428], [21, -18, -10]],
    right: [[.088, -.297, .163], [-7, 31, 4]],
  }],
  [.854, { move: [.021, -.19, .103], ankleL: ready.ankleL, footL: ready.footL, ankleR: [-.197, .08, .079], footR: [0, -19, 0] }],
  [.92, { ankleR: [-.238, .152, -.094], footR: [8, -23, 0] }],
  [.973, { ankleR: ready.ankleR, footR: ready.footR }],
)

function dive(t: number): Pose {
  const p = raven(t)
  if (t > launch && t < contact) {
    const u = (t - launch) / (contact - launch)
    // Endpoints at different heights, with gravitational acceleration in m/s².
    p.move![1] = -.089 - .007 * u + 4.905 * ((contact - launch) * diveSeconds) ** 2 * u * (1 - u)
  }
  return p
}

// During stance the foot scrolls at a constant .75 m per normalized cycle.
// The swing curve matches that velocity on both ends, including the loop seam.
function step(phase: number, sign: number): [ankle: V, foot: V] {
  const swing = clamp((phase - .60) / .40)
  const lift = Math.sin(Math.PI * swing) ** 2
  const advance = .75 * swing * swing * (3 - 2 * swing)
  return [
    [sign * (.163 + .032 * lift), .08 + .103 * lift, .225 - .75 * phase + advance],
    [13 * wave(swing) * lift, sign * (10 + 5 * lift), sign * lift * 3],
  ]
}

function stalk(t: number): Pose {
  const [ankleL, footL] = step(t, 1)
  const [ankleR, footR] = step((t + .5) % 1, -1)
  const shift = wave(t, -.055), swing = wave(t, -.33), rise = wave(2 * t, -.187)
  const follow = wave(t, -.41)
  return solveArms(controls({
    ankleL, ankleR, footL, footR,
    move: [.072 * shift, -.263 + .018 * rise, -.092 + .012 * wave(2 * t)],
    root: [6, 8 * swing, 3 * shift],
    spine: [12 - rise, -11 * swing, 3 * shift],
    chest: [12 - rise, -8 * swing, -4 * shift],
    neck: [-16 + .8 * rise, 5 * swing, -shift],
    head: [-8 + .6 * rise, 6 * swing + 6 * wave(t, .23), -shift],
    left: [[.118 - .055 * swing, -.314 + .079 * follow, .104 + .297 * swing],
      [2 + 17 * follow, 42 - 49 * swing, 22 - 26 * follow], 41 - 8 * swing],
    right: [[.118 + .055 * swing, -.314 - .079 * follow, .104 - .297 * swing],
      [2 - 17 * follow, 42 + 49 * swing, 22 + 26 * follow], 41 + 8 * swing],
  }))
}

const crescent = sequence(
  [.102, {
    move: [-.083, -.236, -.056], root: [5, -30, -4],
    spine: [9, -9, -3], chest: [12, -17, 1], neck: [-15, 19, 4], head: [-6, 21, 2],
    left: [[-.163, -.111, .342], [22, -31, -10]],
    right: [[.348, -.199, -.221], [-15, 128, 83], 61],
  }],
  [.183, { ankleR: ready.ankleR, footR: ready.footR, move: [.025, -.265, .047], root: [5, -25, -1] }],
  [.273, {
    move: [.109, -.294, .137], root: [6, -15, 7], spine: [11, 12, 4],
    chest: [10, 17, 7], neck: [-11, 10, -8], head: [-11, 9, -4],
    ankleR: [-.241, .185, -.208], footR: [18, -34, -4],
    left: [[.086, -.106, .229], [42, 0, 32]],
    right: [[.425, -.314, .134], [-16, 65, -88]],
  }],
  [.365, {
    move: [.137, -.346, .164], root: [7, -12, 7],
    spine: [12, 10, 5], chest: [13, 13, 4],
    ankleR: [-.282, .223, -.166], footR: [24, -38, -6],
    left: [[.117, .041, .218], [51, 6, 34]],
    right: [[.274, -.29, .385], [-14, 42, -98]],
  }],
  [.494, {
    move: [.134, -.317, .178], root: [4, -9, 0], spine: [9, 9, -2],
    chest: [10, 9, -4], neck: [-9, 9, 1], head: [-7, 12, 1],
    ankleR: [-.188, .275, -.106], footR: [38, -27, -3],
    left: [[.364, -.063, -.095], [8, 104, 61], 57],
    right: [[-.125, -.157, .444], [3, -24, -67]],
  }],
  [.608, {
    move: [.103, -.252, .118], root: [2, -15, -5],
    spine: [8, 4, -3], chest: [7, 5, -5], neck: [-8, 3, 4], head: [-5, 6, 4],
    ankleR: [-.216, .157, -.195], footR: [13, -25, -1],
    left: [[.441, -.193, .266], [-4, 66, 86]],
    right: [[-.127, -.057, .341], [23, -21, -22]],
  }],
  [.712, {
    move: [.056, -.215, .084], root: [4, -20, -4],
    spine: [6, -7, -1], chest: [6, -9, -1], neck: [-7, 17, 3], head: [-5, 16, 3],
    ankleR: ready.ankleR, footR: ready.footR,
    left: [[.242, -.037, .483], [12, 47, 104]],
    right: [[.221, -.265, .113], [-8, 42, 24]],
  }],
  [.808, {
    move: [-.046, -.174, -.026], root: [3, -21, -3],
    left: [[.074, .061, .442], [22, 18, 55]],
    right: [[.263, -.329, -.12], [-22, 97, 41]],
  }],
)

function turn(t: number): Pose {
  const p = crescent(t)
  const u = clamp((t - .18) / .532)
  const spin = 360 * u * u * (3 - 2 * u)
  const c = Math.cos(rad(spin)), s = Math.sin(rad(spin))
  // Pivot around the planted ankle. The free leg folds as it comes around.
  const [cx, , cz] = p.ankleL!
  for (const point of [p.move!, p.ankleR!]) {
    const x = point[0] - cx, z = point[2] - cz
    point[0] = cx + c * x + s * z
    point[2] = cz - s * x + c * z
  }
  p.root![1] += spin
  p.footL![1] += spin
  p.footR![1] += spin
  return p
}

const reversal = sequence(
  [.102, {
    move: [.044, -.192, .023], root: [5, -22, -6],
    spine: [7, -6, -1], chest: [8, -7, 2], neck: [-10, 18, 2], head: [-7, 15, 2],
    left: [[-.123, .014, .348], [56, -48, -19]],
    right: [[.214, -.293, -.012], [-23, 44, 15]],
    ankleR: ready.ankleR, footR: ready.footR,
  }],
  [.175, {
    move: [-.161, -.224, -.032], root: [1, -16, 6],
    spine: [-5, -1, 10], chest: [-12, 5, 12], neck: [8, 4, -11], head: [8, 7, -10],
    ankleR: [-.451, .197, -.204], footR: [12, -33, 2],
    left: [[-.046, .18, .407], [31, -53, -58]],
    right: [[.293, -.33, -.107], [-12, 76, 34]],
  }],
  [.24, {
    move: [-.325, -.282, -.044], root: [-3, -20, 7],
    spine: [-6, -5, 14], chest: [-13, -6, 12], neck: [13, 13, -14], head: [12, 14, -11],
    ankleR: [-.665, .08, -.143], footR: [0, -42, 0],
    left: [[.153, .189, .316], [34, 32, -64]],
    right: [[.322, -.345, .076], [-25, 59, 43]],
  }],
  [.351, {
    move: [-.437, -.342, .031], root: [5, -21, 7],
    spine: [9, -6, 8], chest: [11, -7, 6], neck: [-13, 16, -9], head: [-7, 17, -10],
    left: [[.237, .019, .322], [29, 58, -47]],
    right: [[.264, -.408, .173], [-32, 38, -4]],
  }],
  [.433, {
    move: [-.348, -.287, .084], root: [7, -4, 4],
    spine: [11, 12, 6], chest: [13, 18, 5], neck: [-17, -4, -8], head: [-8, -5, -8],
    left: [[.379, -.051, -.069], [18, 101, -28]],
    right: [[.009, -.246, .498], [-7, 7, -39]],
  }],
  [.505, {
    move: [-.242, -.19, .121], root: [4, 8, 0],
    spine: [5, 16, -2], chest: [5, 15, -7], neck: [-7, -9, 4], head: [-7, -15, 5],
    left: [[.202, -.153, -.394], [-5, 149, -22], 64],
    right: [[-.205, .16, .476], [32, -29, -45]],
  }],
  [.609, {
    move: [-.217, -.174, .097], root: [3, 6, -3],
    spine: [2, 11, -3], chest: [-1, 12, -7], neck: [-2, -6, 5], head: [-1, -8, 5],
    left: [[.205, -.271, -.248], [-9, 121, -14], 56],
    right: [[-.287, .265, .304], [54, -49, -33]],
  }],
  [.73, {
    move: [-.13, -.234, .063], root: [6, -7, -3],
    ankleR: [-.665, .08, -.143], footR: [0, -42, 0],
    left: [[.186, -.242, .11], [4, 53, -12]],
    right: [[-.107, .077, .31], [32, -12, -10]],
  }],
  [.831, {
    move: [.015, -.19, .021], ankleR: [-.429, .17, -.201], footR: [10, -32, 0],
    left: [[.012, -.147, .381], [26, -6, -6]],
    right: [[.174, -.262, .234], [-4, 45, 13]],
  }],
  [.92, { move: [-.017, -.179, -.008], ankleR: ready.ankleR, footR: ready.footR }],
)

// Three very different lines of attack. The shoulder on the stabbing side
// leads each extension, and the returning elbow drives the next wind-up.
const viper = sequence(
  [.093, {
    move: [-.056, -.205, -.063], root: [5, -9, -4],
    spine: [9, 4, 0], chest: [7, 8, 3], neck: [-11, 0, 0], head: [-7, -4, 1],
    left: [[.1, -.171, .175], [6, 9, -36]],
    right: [[.186, -.279, .084], [8, 38, 33]],
  }],
  [.186, {
    move: [.044, -.151, .083], root: [4, -19, -1],
    spine: [8, -8, 0], chest: [9, -8, -3], neck: [-9, 18, 3], head: [-8, 14, 1],
    left: [[.101, .046, .549], [4, 22, -72]],
    right: [[.219, -.251, -.112], [5, 76, 42]],
  }],
  [.238, {
    move: [.016, -.173, .044],
    left: [[.086, .028, .472], [7, 21, -55]],
    right: [[.246, -.205, .043], [9, 49, 47]],
  }],
  [.321, {
    move: [-.028, -.242, .021], root: [5, -6, 2],
    spine: [10, 5, 2], chest: [11, 8, 1], neck: [-13, -3, -3], head: [-7, -4, 0],
    left: [[.197, -.065, .186], [28, 42, -21]],
    right: [[.103, -.173, .271], [-6, 2, 68]],
    ankleL: ready.ankleL, footL: ready.footL,
  }],
  [.377, { ankleL: [.214, .142, .358], footL: [8, 8, 0] }],
  [.419, {
    move: [.048, -.227, .161], root: [7, 2, 3],
    spine: [11, 12, 4], chest: [10, 12, 2], neck: [-15, -13, -5], head: [-9, -12, -3],
    ankleL: [.209, .08, .494], footL: [0, 6, 0],
    left: [[.197, -.184, -.236], [16, 104, 9], 58],
    right: [[.072, -.108, .545], [-4, 16, 91]],
  }],
  [.485, {
    move: [.064, -.265, .18], root: [8, -1, 2],
    left: [[.213, -.13, -.13], [11, 88, 17]],
    right: [[.072, -.113, .41], [-1, 13, 72]],
  }],
  [.58, {
    move: [.018, -.317, .122], root: [8, -11, -3],
    spine: [14, 5, 0], chest: [11, 4, 2], neck: [-16, 3, 1], head: [-8, -1, 0],
    left: [[.145, -.262, .218], [-17, 7, -38]],
    right: [[.125, .069, .26], [39, 17, 21]],
  }],
  [.682, {
    move: [.079, -.318, .233], root: [9, -20, -5],
    spine: [16, -5, -3], chest: [13, -8, -2], neck: [-16, 17, 5], head: [-9, 15, 6],
    left: [[.102, -.201, .515], [-13, 19, -83]],
    right: [[.283, .093, -.091], [34, 86, 0], 55],
  }],
  [.734, {
    move: [.059, -.288, .187],
    left: [[.135, -.167, .483], [-12, 29, -72]],
    right: [[.282, .036, -.151], [24, 96, 8]],
  }],
  [.822, {
    move: [-.049, -.232, .034], root: [6, -18, -3],
    spine: [10, 1, 0], chest: [9, -3, 2],
    ankleL: [.209, .08, .494], footL: [0, 6, 0],
    left: [[.191, -.244, .248], [-6, 57, -43]],
    right: [[.21, -.226, -.158], [1, 94, 26]],
  }],
  [.895, { ankleL: [.219, .16, .336], footL: [9, 7, 0] }],
  [.943, { ankleL: ready.ankleL, footL: ready.footL, move: [-.039, -.181, -.037] }],
)

const lookout = sequence(
  [.17, {
    move: [-.039, -.14, -.038], spine: [5, 3, 1], chest: [5, -7, 6],
    neck: [-7, -3, 0], head: [-3, -14, -3],
    left: [[-.05, -.157, .369], [31, -21, -9]],
    right: [[.2, -.418, -.049], [-21, 54, 34]],
  }],
  [.295, {
    move: [-.052, -.151, -.053], head: [-5, -19, -5],
    left: [[-.061, -.137, .391], [38, -29, -14]],
  }],
  [.42, {
    root: [5, -14, -2], spine: [8, 6, 1], chest: [7, -3, 3],
    neck: [-9, 14, -1], head: [-6, 23, 2],
    right: [[.189, -.321, .13], [-3, 46, 23]],
  }],
  [.565, {
    move: [.027, -.219, .039], root: [6, -8, -2],
    spine: [9, 9, 2], chest: [9, 8, -3], neck: [-13, 6, -2], head: [-8, 11, 6],
    left: [[-.092, -.054, .412], [51, -37, -14]],
    right: [[.057, -.139, .293], [29, -9, 8]],
  }],
  [.684, {
    move: [.024, -.21, .031], neck: [-12, 4, -1], head: [-10, 8, 5],
    left: [[-.076, -.066, .422], [49, -34, -16]],
    right: [[.053, -.159, .294], [31, -13, 6]],
  }],
  [.795, {
    move: [-.009, -.167, .003], root: [4, -14, -2],
    spine: [7, 7, 1], chest: [6, 1, 0], neck: [-10, 0, 0], head: [-4, 1, 0],
    left: [[-.042, -.151, .392], [28, -17, -11]],
    right: [[.148, -.294, .109], [-2, 32, 17]],
  }],
  [.94, { move: [-.027, -.164, -.016], head: [-5, 5, 0] }],
)

const rogue: Motion[] = [
  {
    id: 'rogue-eclipse-cross', title: '월식 쌍십자', en: 'Eclipse Cross',
    group: 'rogue', weapon: 'daggers', duration: 1.98, loop: false, sample: eclipse,
    yaw: -4, focus: [0, .98, .17], height: 2.56, tags: ['교차 베기', '연격'],
    markers: [{at: .12, label: '모으기'}, {at: .348, label: '내려베기'}, {at: .555, label: '올려베기'}, {at: .84, label: '회수'}],
    cues: [arc('L', .267, .439), arc('R', .279, .45), dust('footL', .348, .47, .63),
      arc('L', .49, .706), arc('R', .5, .718), {at: .554, end: .662, anchor: 'gripL', kind: 'spark', color: ice, scale: .74}],
  },
  {
    id: 'rogue-raven-dive', title: '까마귀 급습', en: 'Raven Dive',
    group: 'rogue', weapon: 'daggers', duration: diveSeconds, loop: false, sample: dive,
    yaw: -61, focus: [0, 1.16, .38], height: 2.91, tags: ['도약', '급강하'],
    markers: [{at: .182, label: '웅크리기'}, {at: launch, label: '도약'}, {at: .395, label: '정점'}, {at: contact, label: '내리찍기'}, {at: .79, label: '후퇴'}],
    cues: [dust('footR', .24, .368, .85), haze(.26, .534, .93),
      arc('L', .363, .534, .81), arc('R', .396, .604, 1.15), dust('footL', contact, .706, 1.3),
      {at: .573, end: .688, anchor: 'tipR', kind: 'burst', color: dusk, scale: .76}],
  },
  {
    id: 'rogue-silent-stalk', title: '고요한 추적', en: 'Silent Stalk',
    group: 'rogue', weapon: 'daggers', duration: 1.74, loop: true, sample: stalk,
    yaw: -53, focus: [0, .82, .09], height: 2.11, tags: ['은신', '이동'],
    markers: [{at: 0, label: '왼발 디딤'}, {at: .298, label: '중심 이동'}, {at: .5, label: '오른발 디딤'}, {at: .798, label: '중심 이동'}],
  },
  {
    id: 'rogue-crescent-wheel', title: '그믐달 회전베기', en: 'Crescent Wheel',
    group: 'rogue', weapon: 'daggers', duration: 2.04, loop: false, sample: turn,
    yaw: -25, focus: [.08, .87, .18], height: 2.48, tags: ['회전', '낮은 베기'],
    markers: [{at: .102, label: '비틀기'}, {at: .302, label: '하단 베기'}, {at: .476, label: '몸돌리기'}, {at: .654, label: '마무리'}],
    cues: [arc('R', .159, .492, 1.1), haze(.262, .62, .88), arc('L', .475, .776, 1.1), dust('footR', .704, .824, .77)],
  },
  {
    id: 'rogue-veil-reversal', title: '연무 반격', en: 'Veil Reversal',
    group: 'rogue', weapon: 'daggers', duration: 1.84, loop: false, sample: reversal,
    yaw: 24, focus: [-.214, .88, .11], height: 2.35, tags: ['회피', '반격'],
    markers: [{at: .102, label: '흘리기'}, {at: .24, label: '옆걸음'}, {at: .453, label: '반격'}, {at: .73, label: '복귀'}],
    cues: [arc('L', .055, .233, .78), {at: .135, end: .226, anchor: 'tipL', kind: 'spark', color: ice, scale: .71},
      haze(.14, .362, .9), dust('footR', .24, .347, .7), arc('R', .354, .593, 1.1)],
  },
  {
    id: 'rogue-viper-fangs', title: '독사 삼연침', en: 'Three Fangs',
    group: 'rogue', weapon: 'daggers', duration: 1.83, loop: false, sample: viper,
    yaw: -58, focus: [0, .89, .32], height: 2.31, tags: ['찌르기', '연격'],
    markers: [{at: .186, label: '상단'}, {at: .419, label: '중단'}, {at: .682, label: '하단'}, {at: .895, label: '회수'}],
    cues: [arc('L', .106, .23, .78), arc('R', .324, .47, .84), dust('footL', .419, .545, .66),
      arc('L', .587, .769, .93),
      {at: .186, end: .263, anchor: 'tipL', kind: 'spark', color: ice, scale: .55},
      {at: .419, end: .51, anchor: 'tipR', kind: 'spark', color: dusk, scale: .63},
      {at: .682, end: .786, anchor: 'tipL', kind: 'spark', color: ice, scale: .76}],
  },
  {
    id: 'rogue-night-watch', title: '밤의 파수', en: 'Night Watch',
    group: 'rogue', weapon: 'daggers', duration: 4.78, loop: true, sample: lookout,
    yaw: -29, focus: [0, .88, .07], height: 2.18, tags: ['경계', '대기'],
    markers: [{at: .17, label: '살피기'}, {at: .42, label: '기척 감지'}, {at: .565, label: '방어'}, {at: .795, label: '이완'}],
  },
]

export default rogue
