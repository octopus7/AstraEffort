import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// Author each grip in metres from its moving shoulder, along world axes. The
// last vector is an independent world orientation for the shield or blade.
// This lets a shield take a blow squarely while both shoulders roll beneath it.
type Arm = [reach: V, facing: V, elbowFlare?: number]
type Key = [number, Pose]

function guard([offset, direction, flare = 37]: Arm): Pose {
  return { upperArmL: offset, forearmL: [flare, 0, 0], gripL: direction }
}
function sword([offset, direction, flare = 64]: Arm): Pose {
  return { upperArmR: offset, forearmR: [flare, 0, 0], gripR: direction }
}
function body(move: V, [lean, turn, roll]: V, [nod, glance, tilt]: V = [0, 0, 0]): Pose {
  return {
    move,
    root:  [lean * .18, turn * .48, roll * .22],
    spine: [lean * .44, turn * .23, roll * .34],
    chest: [lean * .38, turn * .29, roll * .44],
    neck:  [nod * .45 - lean * .26, glance * .47 - turn * .34, tilt * .4 - roll * .29],
    head:  [nod * .55 - lean * .45, glance * .53 - turn * .49, tilt * .6 - roll * .5],
  }
}
function key(move: V, torso: V, shield: Arm, blade: Arm, eyes?: V): Pose {
  return { ...body(move, torso, eyes), ...guard(shield), ...sword(blade) }
}

const left: Pose = { ankleL: [.215, .08, .212], footL: [0, 7, 0] }
const right: Pose = { ankleR: [-.24, .08, -.205], footR: [0, -32, 0] }
const ready: Pose = {
  ...left, ...right, poleL: [.49, .33, 1.28], poleR: [-.88, .33, .93],
  ...key([0, -.082, 0], [7, -24, -2],
    [[.023, -.15, .435], [-7, 8, -10]],
    [[-.166, -.46, .177], [27, -19, -27]], [2, 3, 0]),
}

// Reuse the scratch vectors. Only fresh tuples are passed back to the renderer.
const axis = new Vector3(), outward = new Vector3(), front = new Vector3()
const basis = new Matrix4(), e = new Euler(0, 0, 0, 'YXZ')
const chest = new Quaternion(), upper = new Quaternion(), local = new Quaternion()
const fore = new Quaternion(), xAxis = new Vector3(1, 0, 0)
const DEG = 180 / Math.PI
function rotation(q: Quaternion, v: V) {
  return q.setFromEuler(e.set(rad(v[0]), rad(v[1]), rad(v[2]), 'YXZ'))
}
function angles(q: Quaternion): V {
  e.setFromQuaternion(q, 'YXZ')
  return [e.x * DEG, e.y * DEG, e.z * DEG]
}

// Round the transition into and out of the wrist limits over six degrees.
function easeLimit(angle: number) {
  const edge = rad(3)
  return angle <= -edge ? 0 : angle >= edge ? angle : (angle + edge) ** 2 / (4 * edge)
}

// Link two includes the 75 mm from wrist to grip in a neutral pose.
// Solve the elbow plane first, then undo it at the grip socket.
function arm(p: Pose, side: 'L' | 'R') {
  const a = `upperArm${side}` as const
  const b = `forearm${side}` as const
  const g = `grip${side}` as const
  const flare = rad(p[b]![0])
  axis.fromArray(p[a]!)
  const d = Math.min(.639, Math.max(.041, axis.length()))
  const lift = Math.acos((d * d + .30 ** 2 - .34 ** 2) / (.60 * d))
  const bend = -Math.acos((d * d - .30 ** 2 - .34 ** 2) / (.60 * .34))
  axis.normalize()
  front.set((side === 'L' ? 1 : -1) * Math.sin(flare), -Math.cos(flare), -.53)
  outward.crossVectors(axis, front).normalize()
  front.crossVectors(outward, axis.negate())
  upper.setFromRotationMatrix(basis.makeBasis(outward, axis, front))
    .multiply(local.setFromAxisAngle(xAxis, lift))
  p[a] = angles(local.copy(chest).invert().multiply(upper))
  p[b] = [bend * DEG, 0, 0]
  fore.copy(upper).multiply(local.setFromAxisAngle(xAxis, bend))
  fore.invert().multiply(rotation(local, p[g]!))
  // A straight wrist would bury the pommel in the vambrace when pointing a
  // sword. Relax the wrist sideways, retaining the authored weapon direction.
  front.set(0, 0, 1).applyQuaternion(fore)
  const flex = rad(61) - Math.acos(Math.max(-1, Math.min(1, -front.y)))
  const turn = easeLimit(flex) - easeLimit(flex - rad(side === 'L' ? 42 : 31))
  if (turn > 0) {
    outward.set(front.z, 0, -front.x).normalize()
    local.setFromAxisAngle(outward, turn)
    p[`hand${side}`] = angles(local)
    fore.premultiply(local.invert())
  }
  p[g] = angles(fore)
}

// During the oath the point remains planted through the bow. Derive the hand
// from a fixed tip, following the same pelvis -> spine -> chest chain as the rig.
const shoulder = new Vector3(), point = new Vector3(-.435, .003, .446)
function plantSword(p: Pose, t: number) {
  const w = clamp(Math.min((t - .21) / .13, (.84 - t) / .12))
  if (w === 0) return
  shoulder.fromArray(p.move!).y += .96
  shoulder.add(axis.set(0, .12, 0).applyQuaternion(rotation(upper, p.root!)))
  upper.multiply(rotation(local, p.spine!))
  shoulder.add(axis.set(0, .18, 0).applyQuaternion(upper))
  shoulder.add(axis.set(-.205, .20, 0).applyQuaternion(chest))
  front.set(0, 0, 1).applyQuaternion(rotation(local, p.gripR!))
  front.negate().add(point).sub(shoulder)
  p.upperArmR = axis.fromArray(p.upperArmR!).lerp(front, w * w * (3 - 2 * w)).toArray()
}

// Pivot on the forward edge of the flat sole as the rear leg drives the bash.
function rollToe(p: Pose) {
  const pitch = rad(p.footR![0]), yaw = rad(p.footR![1])
  const shift = .156 * (1 - Math.cos(pitch)) + .08 * Math.sin(pitch)
  p.ankleR = [
    right.ankleR![0] + shift * Math.sin(yaw),
    .08 * Math.cos(pitch) + .156 * Math.sin(pitch),
    right.ankleR![2] + shift * Math.cos(yaw),
  ]
}

function sequence(keys: Key[], constraint?: (p: Pose, t: number) => void) {
  const sample = track([[0, ready], ...keys, [1, ready]])
  return (t: number): Pose => {
    const p = sample(t)
    rotation(chest, p.root!).multiply(rotation(local, p.spine!)).multiply(rotation(upper, p.chest!))
    constraint?.(p, t)
    arm(p, 'L')
    arm(p, 'R')
    return p
  }
}

const watch = sequence([
  [.18, key([.023, -.064, .023], [5, -20, -3],
    [[.013, -.12, .45], [-9, 4, -7]],
    [[-.145, -.446, .196], [22, -16, -24]], [-3, -10, 2])],
  [.37, key([.012, -.071, .028], [6, -16, -1],
    [[-.044, -.102, .461], [-7, -10, -4]],
    [[-.153, -.429, .226], [15, -12, -21]], [1, -19, 4])],
  [.58, key([-.027, -.095, -.017], [8, -22, 2],
    [[-.005, -.158, .428], [-4, 3, -11]],
    [[-.183, -.467, .158], [29, -23, -30]], [6, 5, -1])],
  [.77, key([-.011, -.072, -.012], [5, -30, -2],
    [[.059, -.13, .436], [-9, 19, -16]],
    [[-.17, -.46, .159], [24, -22, -32]], [-1, 17, -3])],
  [.92, key([.003, -.08, .004], [6, -26, -3],
    [[.043, -.144, .438], [-8, 12, -12]],
    [[-.156, -.453, .176], [25, -18, -28]], [1, 5, -1])],
])

const deflect = sequence([
  [.115, { ...body([.003, -.094, .018], [9, -18, 0], [0, -11, 3]),
    ...guard([[-.071, -.083, .46], [-4, -12, 0]]) }],
  [.26, key([-.037, -.149, -.027], [12, 8, 5],
    [[-.286, -.025, .462], [-6, -31, 24], 21],
    [[-.206, -.387, .136], [12, -32, -38]], [5, -10, -3])],
  [.345, key([-.008, -.133, .025], [11, -8, 2],
    [[-.136, .041, .542], [-11, 1, 21], 27],
    [[-.235, -.382, .13], [5, -39, -44]], [0, 0, -4])],
  [.43, key([.053, -.1, .07], [6, -34, -6],
    [[.166, .097, .53], [-19, 22, 4], 43],
    [[-.274, -.439, .093], [16, -49, -39]], [-3, 11, -2])],
  [.525, key([.069, -.091, .071], [3, -46, -9],
    [[.399, .06, .393], [-16, 55, -26], 62],
    [[-.314, -.43, .038], [23, -55, -31]], [-4, 17, 3])],
  [.69, key([.055, -.112, .047], [9, -37, -5],
    [[.296, -.113, .393], [-2, 47, -31], 53],
    [[-.244, -.457, .112], [17, -36, -24]], [3, 6, 2])],
  [.86, key([.01, -.085, .007], [7, -21, -1],
    [[-.02, -.165, .46], [-4, 3, -8]],
    [[-.152, -.443, .209], [20, -15, -20]], [1, 0, 0])],
])

const brace = sequence([
  [.13, key([.018, -.127, .046], [13, -30, -4],
    [[-.08, -.017, .47], [-14, 3, 0]],
    [[-.227, -.412, .071], [14, -39, -33]], [5, 1, 0])],
  [.255, key([.053, -.169, .08], [19, -38, -6],
    [[-.139, .088, .495], [-9, -5, 8]],
    [[-.295, -.411, -.006], [17, -52, -39]], [4, 4, -2])],
  [.292, key([.022, -.182, .021], [12, -29, -2],
    [[-.129, .055, .326], [5, -13, 14], 53],
    [[-.297, -.403, .051], [20, -56, -40]], [14, 0, -4])],
  [.335, key([-.027, -.203, -.086], [-4, -15, 6],
    [[-.075, .129, .35], [-12, -10, 11], 61],
    [[-.321, -.366, .127], [3, -49, -47]], [-9, -8, -8])],
  [.385, key([-.057, -.181, -.138], [-8, -19, 8],
    [[-.096, .09, .383], [-18, -4, 2], 51],
    [[-.266, -.336, .127], [-12, -35, -31]], [-10, -4, -2])],
  [.5, key([-.038, -.178, -.078], [14, -33, -4],
    [[-.134, .064, .477], [-7, 2, -4]],
    [[-.224, -.398, .083], [9, -43, -29]], [5, 2, 3])],
  [.542, key([-.063, -.216, -.132], [8, -27, 2],
    [[-.156, .022, .343], [4, 8, -12], 59],
    [[-.287, -.411, .012], [18, -57, -42]], [12, 0, -5])],
  [.595, key([-.071, -.192, -.152], [3, -22, 4],
    [[-.136, .048, .41], [-12, 10, -6], 48],
    [[-.296, -.415, .007], [20, -56, -38]], [0, 5, -3])],
  [.72, key([-.009, -.147, -.047], [11, -32, -3],
    [[-.079, .041, .467], [-9, 1, 2]],
    [[-.231, -.431, .1], [16, -41, -31]], [3, 2, 2])],
  [.88, key([.018, -.078, .025], [8, -23, -4],
    [[.006, -.125, .446], [-6, 6, -8]],
    [[-.171, -.446, .177], [23, -21, -25]], [1, 3, 1])],
  [.286, right],
  [.35, { ankleR: [-.265, .153, -.337], footR: [13, -29, 0] }],
  [.405, { ankleR: [-.306, .08, -.442], footR: [0, -26, 0] }],
  [.705, { ankleR: [-.306, .08, -.442], footR: [0, -26, 0] }],
  [.801, { ankleR: [-.282, .152, -.345], footR: [11, -29, 0] }],
  [.882, right],
])

const ram = sequence([
  [.12, key([-.047, -.143, -.063], [17, -6, 6],
    [[-.077, -.136, .39], [7, -18, 16], 54],
    [[-.228, -.412, .256], [6, -25, -36]], [4, 2, -3])],
  [.231, key([-.072, -.214, -.101], [25, 6, 9],
    [[-.142, -.076, .387], [-4, -24, 24], 64],
    [[-.202, -.34, .318], [-13, -15, -21]], [0, 1, -5])],
  [.323, key([.011, -.19, .083], [23, -13, -1],
    [[-.082, .038, .453], [-8, -9, 10], 57],
    [[-.271, -.407, .132], [5, -49, -41]], [-4, 8, -4])],
  [.405, key([.085, -.201, .309], [19, -48, -9],
    [[-.026, .056, .622], [-2, 2, -5], 31],
    [[-.209, -.414, -.176], [16, -83, -39], 67], [-3, 13, 2])],
  [.445, key([.119, -.223, .379], [22, -53, -12],
    [[-.022, .043, .585], [-6, 6, -12], 35],
    [[-.223, -.384, -.245], [23, -105, -49], 68], [0, 14, 1])],
  [.535, key([.133, -.236, .364], [26, -49, -10],
    [[-.025, .089, .51], [-13, 7, -17], 47],
    [[-.202, -.433, -.176], [19, -91, -39], 66], [3, 9, 3])],
  [.675, key([.054, -.179, .195], [16, -32, -4],
    [[-.093, -.003, .475], [-9, -6, 2]],
    [[-.244, -.416, .089], [6, -47, -28]], [3, 6, 2])],
  [.82, key([-.027, -.142, -.023], [8, -18, 2],
    [[-.058, -.113, .463], [-4, -7, 6]],
    [[-.156, -.429, .236], [15, -12, -21]], [1, 0, 0])],
  [.18, left],
  [.276, { ankleL: [.219, .216, .313], footL: [4, 5, 2] }],
  [.342, { ankleL: [.229, .159, .566], footL: [-10, 3, 1] }],
  [.389, { ankleL: [.25, .08, .667], footL: [0, 2, 0] }],
  [.67, { ankleL: [.25, .08, .667], footL: [0, 2, 0] }],
  [.752, { ankleL: [.25, .17, .454], footL: [14, 4, 0] }],
  [.865, left],
  [.302, right],
  [.44, { footR: [19, -32, 0] }],
  [.535, { footR: [19, -32, 0] }],
  [.694, right],
], rollToe)

const aegis = sequence([
  [.115, key([.055, -.129, .013], [13, -17, -6],
    [[.096, -.282, .373], [4, 27, -25]],
    [[-.208, -.411, .221], [16, -26, -31]], [16, 8, 3])],
  [.218, key([.023, -.169, .007], [16, -8, -3],
    [[.011, -.327, .429], [-14, 6, -15], 41],
    [[-.275, -.291, .306], [-21, -32, -44]], [19, 4, 0])],
  [.347, key([-.061, -.119, -.018], [1, -15, 4],
    [[-.156, -.059, .442], [-24, -11, 8], 50],
    [[-.293, -.071, .307], [-69, -21, -18], 55], [-13, -8, -3])],
  [.438, key([-.057, -.066, .002], [-5, -23, 6],
    [[-.103, .089, .478], [-14, 3, 1], 39],
    [[-.222, .005, .312], [-88, -10, -4], 47], [-12, 0, -5])],
  [.514, key([.034, -.177, .109], [11, -33, -4],
    [[-.129, .09, .61], [-2, 1, -3], 25],
    [[-.235, -.133, .269], [-82, -12, -11], 46], [-1, 6, 3])],
  [.584, key([.051, -.188, .129], [15, -35, -6],
    [[-.121, .082, .558], [-5, 2, -6], 36],
    [[-.278, -.147, .252], [-76, -14, -15], 51], [3, 8, 4])],
  [.713, key([.023, -.13, .061], [8, -31, -3],
    [[-.114, .084, .567], [-7, 4, -3], 30],
    [[-.251, -.11, .268], [-78, -13, -12], 46], [-3, 6, 2])],
  [.845, key([.036, -.107, .019], [9, -19, -4],
    [[-.045, -.138, .453], [-12, 8, -14]],
    [[-.268, -.314, .297], [-25, -30, -34]], [7, 3, 3])],
  [.929, key([.009, -.085, .003], [7, -21, -2],
    [[.031, -.202, .407], [-2, 14, -16]],
    [[-.206, -.436, .198], [17, -24, -33]], [4, 3, 2])],
  [.095, right],
  [.17, { ankleR: [-.33, .162, -.195], footR: [9, -27, 3] }],
  [.239, { ankleR: [-.402, .08, -.15], footR: [0, -23, 0] }],
  [.784, { ankleR: [-.402, .08, -.15], footR: [0, -23, 0] }],
  [.855, { ankleR: [-.335, .141, -.157], footR: [9, -25, 1] }],
  [.923, right],
])

const riposte = sequence([
  [.112, key([.028, -.142, .043], [16, -32, -5],
    [[-.108, -.158, .495], [-12, -7, 18]],
    [[-.202, -.389, .179], [4, -32, -21]], [12, -1, 1])],
  [.195, key([.023, -.193, .089], [21, -38, -8],
    [[-.179, -.227, .483], [11, -13, 35], 42],
    [[-.254, -.251, .132], [-12, -24, -45], 46], [16, 3, 0])],
  [.256, key([.049, -.172, .061], [12, -32, -5],
    [[-.024, -.193, .436], [27, 13, 13], 56],
    [[-.19, -.16, .157], [-9, -9, -74], 73], [6, 8, 2])],
  [.34, key([.086, -.151, .082], [8, -24, 0],
    [[.312, -.192, .389], [5, 55, -22], 58],
    [[-.105, -.148, .238], [1, 2, -82], 81], [-2, 7, -2])],
  [.423, key([.066, -.127, .206], [11, 1, 4],
    [[.398, -.223, .233], [-9, 69, -33], 55],
    [[-.094, -.067, .396], [7, 6, -89], 63], [1, 4, -2])],
  [.507, key([-.041, -.176, .356], [20, 39, 12],
    [[.377, -.295, .125], [3, 78, -39], 63],
    [[.124, .014, .582], [8, 4, -86], 45], [0, -8, -5])],
  [.556, key([-.072, -.194, .393], [22, 45, 11],
    [[.391, -.312, .084], [8, 85, -43], 65],
    [[.117, -.028, .574], [8, 4, -78], 49], [2, -11, -4])],
  [.638, key([-.031, -.157, .329], [13, 21, 7],
    [[.326, -.213, .241], [3, 61, -31], 56],
    [[-.063, -.108, .426], [10, 0, -69], 53], [2, -5, -2])],
  [.74, key([.067, -.139, .173], [10, -12, 1],
    [[.05, -.062, .455], [-8, 14, -7], 39],
    [[-.212, -.254, .252], [-6, -26, -49], 62], [-1, 4, 2])],
  [.865, key([.038, -.102, .037], [9, -29, -4],
    [[-.032, -.081, .44], [-6, 2, -1]],
    [[-.192, -.402, .148], [18, -28, -35]], [4, 4, 2])],
  [.295, right],
  [.362, { ankleR: [-.198, .219, -.027], footR: [21, -19, -2] }],
  [.429, { ankleR: [-.175, .184, .35], footR: [-9, -7, -1] }],
  [.481, { ankleR: [-.212, .08, .594], footR: [0, -4, 0], poleR: [-.405, .33, 1.25] }],
  [.668, { ankleR: [-.212, .08, .594], footR: [0, -4, 0], poleR: [-.405, .33, 1.25] }],
  [.741, { ankleR: [-.206, .191, .348], footR: [9, -11, 0] }],
  [.82, { ankleR: [-.229, .175, -.062], footR: [18, -23, 0] }],
  [.886, right],
])

const canopy = sequence([
  [.103, key([-.009, -.109, -.035], [-4, -18, 3],
    [[-.041, -.029, .47], [-27, -5, -4]],
    [[-.201, -.433, .208], [19, -27, -34]], [-31, -9, -2])],
  [.225, key([.036, -.183, .032], [4, -22, -3],
    [[-.047, .317, .426], [-51, 1, -16], 62],
    [[-.263, -.412, .126], [15, -48, -49]], [-24, 2, 1])],
  [.322, key([.076, -.244, .077], [15, -36, -12],
    [[-.171, .562, .083], [-73, 9, -22], 84],
    [[-.285, -.429, .067], [23, -64, -44]], [-13, 5, 4])],
  [.375, key([.079, -.285, .102], [24, -39, -15],
    [[-.111, .428, .106], [-66, 5, -19], 79],
    [[-.337, -.381, .092], [18, -71, -51]], [4, 4, 3])],
  [.462, key([.057, -.211, .066], [12, -28, -10],
    [[-.209, .567, .064], [-77, -6, -13], 91],
    [[-.316, -.415, .073], [16, -65, -46]], [-16, 2, 5])],
  [.518, key([.006, -.263, .065], [19, -18, -3],
    [[-.246, .463, .075], [-80, -11, -2], 83],
    [[-.345, -.366, .133], [12, -58, -42]], [1, -5, -3])],
  [.631, key([.027, -.181, .043], [7, -24, -7],
    [[-.201, .58, .098], [-70, -5, -12], 79],
    [[-.314, -.417, .129], [21, -53, -44]], [-23, 0, 2])],
  [.736, key([.05, -.123, .036], [3, -31, -8],
    [[.006, .399, .381], [-59, 13, -21], 71],
    [[-.241, -.425, .158], [19, -38, -31]], [-14, 10, 4])],
  [.867, key([.012, -.105, .002], [11, -26, -3],
    [[.063, -.093, .466], [-15, 17, -16], 47],
    [[-.187, -.437, .18], [18, -23, -28]], [6, 6, 2])],
])

const oath = sequence([
  [.12, key([.042, -.101, .038], [5, -12, -4],
    [[.144, -.235, .337], [6, 23, -12], 43],
    [[-.182, -.264, .348], [48, -23, -38], 63], [9, -6, 3])],
  [.208, key([.053, -.159, .064], [3, -5, -2],
    [[.208, -.331, .253], [1, 28, -14], 46],
    [[-.231, -.153, .357], [80, -11, -62], 54], [13, -8, 1])],
  [.34, key([.017, -.308, .001], [8, -5, 1],
    [[.247, -.313, .222], [-5, 26, -8], 48],
    [[-.229, -.116, .35], [88, 0, -78], 53], [15, -4, -2])],
  [.452, key([.003, -.423, -.028], [14, -7, 2],
    [[.257, -.293, .258], [-4, 26, -5], 51],
    [[-.234, .064, .342], [88, 0, -78], 49], [17, 1, -2])],
  [.561, key([.004, -.4245, -.024], [26, -4, 3],
    [[.254, -.246, .219], [-3, 26, -2], 53],
    [[-.219, .095, .312], [88, 0, -78], 53], [31, 2, -3])],
  [.643, key([.004, -.4245, -.024], [24, -4, 3],
    [[.25, -.251, .219], [-4, 26, -2], 53],
    [[-.219, .095, .312], [88, 0, -78], 53], [29, 2, -3])],
  [.721, key([.009, -.399, -.014], [9, -6, 2],
    [[.241, -.299, .242], [-4, 27, -7], 48],
    [[-.239, .037, .341], [88, 0, -78], 49], [9, 0, -2])],
  [.837, key([.064, -.174, .084], [10, -12, -3],
    [[.212, -.297, .298], [2, 25, -19], 44],
    [[-.254, -.131, .303], [66, -12, -48], 48], [4, 3, 0])],
  [.931, key([.021, -.079, .029], [4, -22, -3],
    [[.064, -.19, .399], [-7, 14, -16]],
    [[-.202, -.389, .231], [30, -26, -25], 63], [-1, 5, 2])],
  [.143, right],
  [.242, { ankleR: [-.181, .238, -.342], footR: [40, -11, 0], poleR: [-.24, .13, 1.23] }],
  [.36, { ankleR: [-.148, .2, -.493], footR: [68, -3, 0], poleR: [-.14, .09, 1.23] }],
  [.743, { ankleR: [-.148, .2, -.493], footR: [68, -3, 0], poleR: [-.14, .09, 1.23] }],
  [.826, { ankleR: [-.188, .243, -.319], footR: [48, -14, 0] }],
  [.921, right],
], plantSword)

const gold = '#ffca70', sky = '#8ee8ff', pearl = '#fff1bf'
const guardian: Motion[] = [
  {
    id: 'guardian-ram', title: '철문 돌파', en: 'Gatebreaker Rush',
    group: 'guardian', weapon: 'shield', duration: 1.76, loop: false, sample: ram,
    yaw: -42, focus: [0, .96, .32], height: 2.45, tags: ['방패 밀치기', '돌진', '강타', 'shield bash'],
    markers: [{at: .12, label: '예비'}, {at: .231, label: '축적'}, {at: .389, label: '디딤'},
      {at: .405, label: '강타'}, {at: .675, label: '회수'}],
    cues: [
      {at: .315, end: .562, kind: 'dust', anchor: 'footR', scale: .64},
      {at: .386, end: .64, kind: 'dust', anchor: 'footL', scale: .94},
      {at: .402, end: .613, kind: 'burst', anchor: 'tipL', color: sky, scale: 1.03},
      {at: .404, end: .59, kind: 'spark', anchor: 'tipL', color: gold, scale: .92},
    ],
  },
  {
    id: 'guardian-deflect', title: '흘려내기', en: 'Windward Parry',
    group: 'guardian', weapon: 'shield', duration: 1.47, loop: false, sample: deflect,
    yaw: -30, focus: [.02, .98, .14], height: 2.4, tags: ['패링', '튕기기', '받아치기', 'parry'],
    markers: [{at: .115, label: '포착'}, {at: .26, label: '당김'}, {at: .345, label: '접촉'},
      {at: .525, label: '흘림'}, {at: .69, label: '복귀'}],
    cues: [
      {at: .3, end: .604, kind: 'slash', anchor: 'tipL', color: sky, scale: 1.05},
      {at: .344, end: .585, kind: 'spark', anchor: 'tipL', color: pearl, scale: 1.04},
    ],
  },
  {
    id: 'guardian-brace', title: '성벽의 버팀', en: 'Hold the Line',
    group: 'guardian', weapon: 'shield', duration: 2.08, loop: false, sample: brace,
    yaw: -36, focus: [0, .97, .045], height: 2.45, tags: ['피격', '연속 막기', '밀림', 'block recoil'],
    markers: [{at: .13, label: '방어'}, {at: .255, label: '첫 충격'}, {at: .385, label: '밀림'},
      {at: .5, label: '재차 방어'}, {at: .72, label: '수습'}],
    cues: [
      {at: .253, end: .418, kind: 'spark', anchor: 'tipL', color: gold, scale: 1.07},
      {at: .385, end: .591, kind: 'dust', anchor: 'footR', scale: .76},
      {at: .501, end: .662, kind: 'spark', anchor: 'tipL', color: pearl, scale: .89},
    ],
  },
  {
    id: 'guardian-riposte', title: '빈틈 찌르기', en: 'Needlepoint Riposte',
    group: 'guardian', weapon: 'shield', duration: 2.03, loop: false, sample: riposte,
    yaw: 41, focus: [-.03, .94, .485], height: 2.55, tags: ['반격', '카운터', '찌르기', 'counter thrust'],
    markers: [{at: .195, label: '하단 막기'}, {at: .34, label: '겨눔'}, {at: .507, label: '찌르기'},
      {at: .638, label: '검 회수'}, {at: .865, label: '복귀'}],
    cues: [
      {at: .194, end: .356, kind: 'spark', anchor: 'tipL', color: gold, scale: .83},
      {at: .406, end: .593, kind: 'slash', anchor: 'tipR', color: sky, scale: .7},
      {at: .482, end: .682, kind: 'dust', anchor: 'footR', scale: .64},
      {at: .508, end: .679, kind: 'burst', anchor: 'tipR', color: pearl, scale: .68},
    ],
  },
  {
    id: 'guardian-aegis', title: '여명의 결계', en: 'Aegis of Dawn',
    group: 'guardian', weapon: 'shield', duration: 2.93, loop: false, sample: aegis,
    yaw: -31, focus: [0, 1.16, .17], height: 2.8, tags: ['신성', '마법', '보호막', 'holy barrier'],
    markers: [{at: .218, label: '집중'}, {at: .347, label: '점화'}, {at: .514, label: '결계 전개'},
      {at: .713, label: '유지'}, {at: .845, label: '해제'}],
    cues: [
      {at: .185, end: .81, kind: 'rune', anchor: 'floor', color: gold, scale: .98},
      {at: .302, end: .598, kind: 'heal', anchor: 'gripR', color: pearl, scale: .59},
      {at: .413, end: .818, kind: 'rune', anchor: 'tipL', color: sky, scale: .97},
      {at: .51, end: .692, kind: 'burst', anchor: 'tipL', color: pearl, scale: 1.12},
    ],
  },
  {
    id: 'guardian-canopy', title: '하늘 받치기', en: 'Skyhold',
    group: 'guardian', weapon: 'shield', duration: 2.27, loop: false, sample: canopy,
    yaw: -33, focus: [0, 1.01, .12], height: 2.46, tags: ['상단 방어', '화살', '머리 위', 'overhead guard'],
    markers: [{at: .103, label: '경계'}, {at: .322, label: '상단 막기'}, {at: .462, label: '두 번째 충격'},
      {at: .631, label: '확인'}, {at: .736, label: '내림'}],
    cues: [
      {at: .319, end: .475, kind: 'spark', anchor: 'tipL', color: gold, scale: .84},
      {at: .46, end: .627, kind: 'spark', anchor: 'tipL', color: sky, scale: .79},
    ],
  },
  {
    id: 'guardian-oath', title: '기사의 서약', en: 'Oath of Steel',
    group: 'guardian', weapon: 'shield', duration: 3.61, loop: false, sample: oath,
    yaw: -29, focus: [0, .94, .09], height: 2.39, tags: ['맹세', '경례', '무릎 꿇기', 'kneel'],
    markers: [{at: .12, label: '예비'}, {at: .34, label: '검 세우기'}, {at: .452, label: '무릎 꿇기'},
      {at: .561, label: '서약'}, {at: .721, label: '기립'}],
    cues: [
      {at: .34, end: .465, kind: 'spark', anchor: 'tipR', color: gold, scale: .43},
      {at: .412, end: .771, kind: 'rune', anchor: 'floor', color: pearl, scale: .69},
    ],
  },
  {
    id: 'guardian-watch', title: '문지기의 숨결', en: 'Sentinel’s Watch',
    group: 'guardian', weapon: 'shield', duration: 4.15, loop: true, sample: watch,
    yaw: -43, focus: [0, .97, .12], height: 2.39, tags: ['대기', '경계', '호흡', 'idle'],
    markers: [{at: .18, label: '들숨'}, {at: .37, label: '우측 경계'}, {at: .58, label: '날숨'},
      {at: .77, label: '좌측 경계'}],
  },
]

export default guardian
