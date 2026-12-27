import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// Offsets are measured from the moving shoulder along the world axes.
// A trace is a distance along the edge, its influence, and the palm clearance.
type Edge = [reach: V, bearing: V, elbow?: number]
type Chant = [reach: V, twist: number, elbow?: number, trace?: V]
type Beat = [number, Pose]

function beat(move: V, [lean, turn, bank]: V, [reach, bearing, elbow = 63]: Edge,
              [palm, twist, flare = 42, trace = [0, 0, .154]]: Chant,
              [nod, glance, tilt]: V = [0, 0, 0]): Pose {
  return {
    move,
    root:  [.23 * lean, .45 * turn, .24 * bank],
    spine: [.42 * lean, .25 * turn, .34 * bank],
    chest: [.35 * lean, .30 * turn, .42 * bank],
    neck:  [.48 * nod - .32 * lean, .42 * glance - .32 * turn, .41 * tilt - .36 * bank],
    head:  [.52 * nod - .43 * lean, .58 * glance - .46 * turn, .59 * tilt - .42 * bank],
    // These six control channels are solved to local joint rotations by phrase().
    upperArmR: reach, forearmR: [elbow, 0, 0], gripR: bearing,
    upperArmL: palm, forearmL: [flare, twist, 0], handL: trace,
  }
}

const lead: Pose = { ankleR: [-.203, .08, .202], footR: [0, -8, 0] }
const rear: Pose = { ankleL: [.238, .08, -.206], footL: [0, 27, 0] }
const rest: Pose = {
  ...lead, ...rear, poleR: [-.543, .36, 1.31], poleL: [.86, .37, 1.02],
  ...beat([0, -.091, 0], [6, 16, 2],
    [[-.159, -.376, .308], [14, -23, -28]],
    [[.156, -.237, .311], 28], [2, -4, 0]),
}

const euler = new Euler(0, 0, 0, 'YXZ')
const q = (out: Quaternion, v: V) => out.setFromEuler(euler.set(rad(v[0]), rad(v[1]), rad(v[2])))
const pitchAxis = new Vector3(1, 0, 0)
const torso = new Quaternion(), shoulder = new Quaternion(), wrist = new Quaternion()
const tmp = new Quaternion(), blade = new Quaternion(), relative = new Quaternion()
const frame = new Matrix4()
const aim = new Vector3(), sideAxis = new Vector3(), forward = new Vector3()
const hilt = new Vector3(), palm = new Vector3(), along = new Vector3()
const deg = 180 / Math.PI
function local(r: Quaternion): V {
  euler.setFromQuaternion(r)
  return [euler.x * deg, euler.y * deg, euler.z * deg]
}
function smooth(x: number) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

// A soft bend limit keeps the wrist velocity continuous through a reversal.
function easeBend(angle: number) {
  const edge = rad(4)
  return angle < -edge ? 0 : angle > edge ? angle : (angle + edge) ** 2 / (4 * edge)
}

// Solve the shoulder and elbow in the chosen bend plane. A slight forearm
// bend remains even at the longest reach, so the blade can reverse smoothly.
function reachArm(p: Pose, hand: 'L' | 'R', target: Vector3) {
  const a = `upperArm${hand}` as const, b = `forearm${hand}` as const
  const flare = rad(p[b]![0])
  const d = Math.max(.06, Math.min(.635, target.length()))
  const bend = -Math.acos((d * d - .3 ** 2 - .34 ** 2) / (.6 * .34))
  const lift = Math.acos((d * d + .3 ** 2 - .34 ** 2) / (.6 * d))
  aim.copy(target).normalize()
  forward.set((hand === 'L' ? 1 : -1) * Math.sin(flare), -Math.cos(flare), -.5)
  sideAxis.crossVectors(aim, forward).normalize()
  forward.crossVectors(sideAxis, aim.negate())
  shoulder.setFromRotationMatrix(frame.makeBasis(sideAxis, aim, forward))
    .multiply(tmp.setFromAxisAngle(pitchAxis, lift))
  p[a] = local(tmp.copy(torso).invert().multiply(shoulder))
  p[b] = [bend * deg, 0, 0]
  wrist.copy(shoulder).multiply(tmp.setFromAxisAngle(pitchAxis, bend))
}

// Recover the actual hilt position after wrist flexion. The tracing hand
// follows the blade from here, independently of turn, lean and sword roll.
function wield(p: Pose) {
  hilt.fromArray(p.upperArmR!).clampLength(.06, .635)
  reachArm(p, 'R', hilt)
  relative.copy(wrist).invert().multiply(blade)
  forward.set(0, 0, 1).applyQuaternion(relative)
  const angle = Math.acos(Math.min(1, Math.max(-1, -forward.y)))
  const flex = easeBend(rad(65) - angle) - easeBend(rad(26) - angle)
  sideAxis.set(forward.z, 0, -forward.x).normalize()
  tmp.setFromAxisAngle(sideAxis, flex)
  p.handR = local(tmp)
  aim.set(0, -.075, 0).applyQuaternion(tmp)
  aim.y += .075
  hilt.add(aim.applyQuaternion(wrist))
  p.gripR = local(relative.premultiply(tmp.invert()))
}

function cast(p: Pose) {
  const [distance, weight, gap] = p.handL!
  const twist = p.forearmL![1]
  palm.fromArray(p.upperArmL!)
  if (weight > 0) {
    const goal = along.set(0, 0, distance).applyQuaternion(blade)
      .add(hilt).add(aim.set(-.41, 0, 0).applyQuaternion(torso))
    goal.y += gap
    palm.lerp(goal, weight)
  }
  reachArm(p, 'L', palm)
  p.handL = [0, twist * .46, 0]
  p.gripL = [0, twist * .54, 0]
}

// The ice seal briefly pins the actual sword point to one spot on the floor.
function pierce(p: Pose, t: number) {
  const w = smooth(Math.min((t - .294) / .111, (.717 - t) / .105))
  if (!w) return
  palm.fromArray(p.move!).y += .96
  palm.add(aim.set(0, .12, 0).applyQuaternion(q(shoulder, p.root!)))
  shoulder.multiply(q(tmp, p.spine!))
  palm.add(aim.set(0, .18, 0).applyQuaternion(shoulder))
  palm.add(aim.set(-.205, .2, 0).applyQuaternion(torso))
  along.set(0, 0, -1).applyQuaternion(blade).sub(palm)
  along.x -= .425
  along.y += .004
  along.z += .784
  p.upperArmR = aim.fromArray(p.upperArmR!).lerp(along, w).toArray()
}

function whirl(p: Pose, t: number) {
  const phase = smooth((t - .267) / .422)
  if (phase === 0 || phase === 1) return
  const angle = 360 * phase
  const c = Math.cos(rad(angle)), s = Math.sin(rad(angle))
  p.root![1] += angle
  for (const name of ['ankleL', 'ankleR', 'poleL', 'poleR', 'move'] as const) {
    const [x, y, z] = p[name]!
    p[name] = [x * c + z * s, y, z * c - x * s]
  }
  p.footL![1] += angle
  p.footR![1] += angle
}

function phrase(beats: Beat[], style?: 'seal' | 'spin') {
  const curve = track([[0, rest], ...beats, [1, rest]])
  return (t: number) => {
    const p = curve(t)
    q(torso, p.root!).multiply(q(tmp, p.spine!)).multiply(q(shoulder, p.chest!))
    q(blade, p.gripR!)
    if (style === 'seal') pierce(p, t)
    wield(p)
    cast(p)
    if (style === 'spin') whirl(p, t)
    return p
  }
}

const pyre = phrase([
  [.066, {gripR: [-13, 1, -36]}],
  [.127, beat([.038, -.133, -.025], [12, -7, -3],
    [[-.174, -.249, .399], [-7, 34, -48]],
    [[-.153, -.054, .384], -26, 53, [.312, 0, .161]], [13, 1, -1])],
  [.219, beat([.042, -.149, -.052], [13, -21, -7],
    [[-.138, -.235, .413], [14, 54, -67], 56],
    [[-.181, -.089, .394], -62, 47, [.331, 1, .159]], [19, 7, -3])],
  [.293, {gripR: [-4, 4, -51]}],
  [.318, beat([.081, -.214, -.11], [24, -35, -13],
    [[-.282, -.334, .274], [8, -12, -46], 73],
    [[.131, .046, .475], 25, 57, [.347, 0, .168]], [6, 6, 3])],
  [.39, beat([.045, -.236, -.041], [28, -41, -15],
    [[-.314, -.379, .121], [30, -59, -36], 78],
    [[.292, .135, .281], 47, 66], [0, 11, 7])],
  [.479, beat([-.067, -.207, .151], [18, 8, 5],
    [[-.174, -.266, .506], [11, -23, -49], 59],
    [[.338, -.113, .166], 33, 77], [-3, -1, -3])],
  [.533, beat([-.11, -.181, .244], [9, 37, 12],
    [[.008, .107, .557], [-7, -5, -58], 43],
    [[.258, -.271, .042], -14, 78], [-7, -4, -2])],
  [.615, beat([-.107, -.154, .212], [-5, 56, 12],
    [[.186, .218, .411], [-32, 51, -69], 31],
    [[.209, -.414, -.107], -21, 79], [-17, 5, -4])],
  [.708, beat([-.057, -.151, .155], [3, 49, 7],
    [[.22, .1, .358], [-24, 68, -77], 36],
    [[.244, -.37, .063], -6, 58], [-6, 1, -2])],
  [.847, beat([.034, -.138, .018], [11, 21, 4],
    [[-.09, -.194, .443], [10, -12, -44]],
    [[.133, -.268, .257], 9], [8, -2, 0])],
  [.313, lead],
  [.393, { ankleR: [-.221, .184, .303], footR: [7, -4, -3] }],
  [.461, { ankleR: [-.256, .08, .52], footR: [0, -4, 0] }],
  [.695, { ankleR: [-.256, .08, .52], footR: [0, -4, 0] }],
  [.798, { ankleR: [-.242, .165, .358], footR: [13, -6, 0] }],
  [.897, lead],
])

const rime = phrase([
  [.117, beat([.034, -.123, -.016], [12, 4, -4],
    [[-.282, -.221, .233], [24, -39, -38], 70],
    [[-.122, -.066, .324], -32], [12, -6, 1])],
  [.217, beat([.028, -.088, .016], [2, -17, -6],
    [[-.234, .128, .257], [53, -29, -64], 71],
    [[-.283, .027, .411], -71, 53], [8, -11, 6])],
  [.295, beat([-.012, -.071, .033], [-5, -11, 3],
    [[-.2, .251, .299], [73, -8, -73], 63],
    [[-.189, .18, .449], -54, 59], [11, -13, 2])],
  [.364, beat([-.059, -.176, .095], [17, 8, 8],
    [[-.169, .046, .428], [83, -2, -77], 68],
    [[.144, .241, .39], 13, 62], [18, -9, -5])],
  [.405, beat([-.092, -.304, .158], [31, 21, 14],
    [[-.098, .021, .348], [88, 0, -82], 69],
    [[.298, .174, .267], 55, 72], [17, -7, -5])],
  [.462, beat([-.119, -.341, .164], [38, 28, 17],
    [[-.115, .013, .363], [88, 0, -82], 69],
    [[.365, -.116, .294], 11, 65], [24, -6, -7])],
  [.546, beat([-.093, -.327, .128], [28, 19, 9],
    [[-.114, .006, .397], [88, 0, -82], 68],
    [[.131, -.416, .41], -41, 40], [13, 3, -5])],
  [.611, beat([-.062, -.262, .103], [20, 13, 6],
    [[-.119, -.072, .421], [88, 0, -82], 64],
    [[.07, -.252, .434], -21, 45], [4, 3, -1])],
  [.727, beat([.008, -.135, .041], [4, -9, -3],
    [[-.238, .048, .323], [63, -28, -67], 73],
    [[.196, -.056, .362], 53], [-8, 4, 3])],
  [.853, beat([-.014, -.116, .008], [9, 17, 3],
    [[-.283, -.209, .332], [28, -33, -47], 71],
    [[.235, -.274, .201], 31], [5, -4, 0])],
  [.206, rear],
  [.292, { ankleL: [.328, .165, -.23], footL: [16, 26, 2] }],
  [.382, { ankleL: [.393, .08, -.202], footL: [0, 33, 0] }],
  [.672, { ankleL: [.393, .08, -.202], footL: [0, 33, 0] }],
  [.777, { ankleL: [.322, .164, -.209], footL: [14, 31, 0] }],
  [.88, rear],
], 'seal')

const thunder = phrase([
  [.105, beat([-.038, -.14, .041], [13, 11, 6],
    [[-.256, -.24, .266], [-9, -33, -27], 61],
    [[-.198, -.05, .416], -55, 56], [5, -4, -3])],
  [.226, beat([.026, -.111, .011], [5, -11, -6],
    [[-.241, -.103, .211], [-52, -27, -38], 51],
    [[.063, .193, .385], -16, 48], [-17, 7, -2])],
  [.332, beat([.055, -.089, -.033], [-7, -29, -12],
    [[-.147, .092, .243], [-85, -11, -17], 37],
    [[.329, .208, .266], 47, 63], [-19, -4, 3])],
  [.417, beat([.061, -.129, -.075], [-11, -35, -9],
    [[-.161, .127, .183], [-103, -4, -12], 59],
    [[.147, .048, .452], 27, 55], [-8, 8, 0])],
  [.489, beat([-.026, -.151, .089], [6, 5, 7],
    [[-.123, .061, .473], [-52, -8, -11], 61],
    [[.291, -.182, .229], 4], [4, -2, -3])],
  [.553, beat([-.074, -.213, .235], [24, 31, 14],
    [[.012, -.189, .557], [16, -7, -17], 53],
    [[.322, -.325, -.042], -33, 63], [10, -7, -3])],
  [.602, beat([-.106, -.265, .257], [35, 42, 16],
    [[.039, -.264, .464], [42, 9, -31], 58],
    [[.26, -.314, -.216], -43, 68], [12, -11, -5])],
  [.692, beat([-.105, -.242, .216], [30, 39, 12],
    [[.02, -.282, .451], [38, 12, -36], 61],
    [[.278, -.327, -.147], -31, 66], [14, -9, -6])],
  [.829, beat([-.016, -.147, .077], [12, 21, 1],
    [[-.133, -.217, .401], [5, -23, -38], 65],
    [[.169, -.251, .206], 9], [0, -7, 1])],
  [.351, lead],
  [.434, { ankleR: [-.218, .245, .286], footR: [21, -6, -2] }],
  [.5, { ankleR: [-.223, .145, .437], footR: [-12, -1, 0] }],
  [.537, { ankleR: [-.231, .08, .54], footR: [0, 1, 0] }],
  [.717, { ankleR: [-.231, .08, .54], footR: [0, 1, 0] }],
  [.802, { ankleR: [-.219, .166, .371], footR: [17, -5, 0] }],
  [.9, lead],
])

const etch = phrase([
  [.065, {gripR: [37, -4, -31]}],
  [.113, beat([-.026, -.098, .022], [8, 7, 2],
    [[-.179, -.207, .412], [22, 33, -43], 55],
    [[-.068, -.031, .339], -37, 37, [.242, 0, .163]], [14, -3, 2])],
  [.214, beat([-.03, -.147, .028], [15, -5, 4],
    [[-.181, -.203, .415], [7, 72, -72], 56],
    [[-.298, -.112, .348], -63, 41, [.267, 1, .159]], [25, -16, 2])],
  [.325, beat([-.007, -.13, .018], [11, -9, 1],
    [[-.181, -.184, .399], [2, 76, -77], 52],
    [[-.168, -.04, .424], -27, 43, [.463, 1, .156]], [20, -2, 0])],
  [.467, beat([.032, -.088, -.012], [5, -14, -3],
    [[-.182, -.154, .346], [-7, 72, -73], 51],
    [[.081, .073, .426], 43, 55, [.695, 1, .148]], [7, 15, -2])],
  [.561, beat([.048, -.076, -.026], [0, -12, -7],
    [[-.189, -.111, .333], [-11, 73, -71], 49],
    [[.255, .217, .431], 71, 66, [.852, 1, .151]], [-4, 21, -2])],
  [.592, { handL: [.85, .23, .149] }],
  [.665, beat([.019, -.094, -.024], [-6, 1, -3],
    [[-.184, -.013, .403], [-24, 52, -58], 49],
    [[.301, .279, .272], 86, 65, [.857, 0, .172]], [-13, 12, 3])],
  [.755, beat([-.026, -.103, .033], [1, 23, 7],
    [[-.113, -.051, .452], [-49, 19, -44], 56],
    [[.326, .087, .166], 49, 56], [-8, -6, -3])],
  [.875, beat([-.029, -.129, .056], [9, 27, 6],
    [[-.179, -.232, .358], [-18, -21, -42]],
    [[.217, -.147, .239], 19], [4, -10, -2])],
])

const tide = phrase([
  [.105, beat([-.038, -.135, .025], [13, 23, 6],
    [[-.178, -.146, .359], [-14, -15, -77], 65],
    [[-.11, -.133, .411], -34, 39], [7, -6, -2])],
  [.223, beat([.044, -.173, -.074], [12, -24, -8],
    [[-.274, -.066, .274], [-6, -63, -83], 72],
    [[-.062, -.023, .502], 17, 53], [1, 3, 3])],
  [.304, beat([.069, -.184, -.073], [9, -44, -9],
    [[-.356, -.093, .156], [-11, -99, -93], 77],
    [[.056, -.153, .418], 66, 60], [-2, 11, 3])],
  [.385, beat([.013, -.146, .021], [6, -11, 0],
    [[-.285, -.058, .476], [-6, -49, -91], 66],
    [[.17, -.317, .208], 41, 56], [-3, 1, 0])],
  [.463, beat([-.074, -.151, .117], [11, 35, 8],
    [[.169, -.047, .559], [8, 19, -86], 39],
    [[.2, -.398, -.106], -32, 66], [2, -6, -4])],
  [.529, beat([-.085, -.176, .131], [14, 57, 12],
    [[.352, -.121, .363], [12, 79, -73], 37],
    [[.184, -.355, .15], -15, 46], [3, -14, -7])],
  [.601, beat([-.019, -.175, .083], [8, 26, 3],
    [[.16, -.302, .388], [31, 44, -64], 54],
    [[.17, -.008, .323], 18, 55], [-3, -4, -3])],
  [.679, beat([.062, -.147, .082], [14, -15, -8],
    [[-.247, -.363, .146], [24, -41, -56], 66],
    [[-.09, .024, .611], 61, 41], [-4, 4, 3])],
  [.76, beat([.039, -.123, .045], [11, -11, -7],
    [[-.292, -.341, .169], [19, -57, -49], 69],
    [[-.092, .067, .508], 46, 44], [-7, 3, 1])],
  [.892, beat([-.01, -.103, .009], [6, 12, 1],
    [[-.222, -.373, .262], [21, -34, -31]],
    [[.051, -.093, .32], 12], [2, -1, 0])],
])

const blink = phrase([
  [.082, {gripR: [39, 6, -54]}],
  [.132, beat([-.06, -.162, .049], [18, 26, 11],
    [[-.063, -.13, .439], [23, 44, -68], 48],
    [[-.182, .109, .396], -61, 46], [7, 17, -3])],
  [.218, beat([-.108, -.268, .04], [31, 43, 17],
    [[.203, -.145, .426], [15, 67, -82], 43],
    [[-.057, .136, .453], -35, 49], [5, 21, -8])],
  [.276, beat([.014, -.171, .032], [18, 38, -4],
    [[.205, .022, .433], [1, 72, -89], 39],
    [[.129, .116, .29], 14, 58], [1, 13, -5])],
  [.34, beat([.309, -.022, .047], [7, 27, -17],
    [[.162, .099, .41], [-17, 57, -74], 36],
    [[.277, -.009, .251], 39, 59], [0, 1, 3])],
  [.411, beat([.592, -.154, .053], [12, 32, -9],
    [[.183, .117, .409], [-25, 43, -58], 33],
    [[.293, -.223, .115], 31, 54], [6, -16, 4])],
  [.481, beat([.636, -.223, .119], [23, 9, 3],
    [[-.082, -.019, .574], [5, -11, -78], 48],
    [[.321, -.286, .162], 17, 56], [2, -13, 0])],
  [.554, beat([.493, -.193, .053], [14, -37, 12],
    [[-.423, -.207, .299], [16, -76, -103], 73],
    [[.191, -.078, .42], -3, 44], [0, -18, -8])],
  [.638, beat([.557, -.208, .016], [22, -43, -2],
    [[-.331, -.301, .203], [19, -96, -93], 74],
    [[-.07, .049, .383], -47, 49], [6, -12, -2])],
  [.717, beat([.395, -.054, .005], [12, -21, 15],
    [[-.279, -.199, .339], [3, -68, -67], 71],
    [[-.098, .021, .456], -23, 49], [-6, -13, -4])],
  [.792, beat([.058, -.082, .033], [9, 9, 13],
    [[-.171, -.156, .391], [-7, -17, -46], 63],
    [[.163, -.082, .37], 21, 47], [0, 3, -3])],
  [.856, beat([-.034, -.196, .059], [21, 23, 7],
    [[-.115, -.274, .408], [12, -13, -41], 55],
    [[.245, -.284, .272], 42], [5, 4, 0])],
  [.223, rear], [.257, lead],
  [.278, { ankleL: [.355, .21, -.119], footL: [16, 20, 1] }],
  [.301, { ankleR: [-.123, .184, .194], footR: [15, -7, 2] }],
  [.342, { ankleL: [.627, .221, -.038], footL: [13, 22, 2],
    ankleR: [.022, .239, .162], footR: [23, -7, -5] }],
  [.393, { ankleL: [.863, .08, -.15], footL: [0, 21, 0], poleL: [1.34, .37, 1.1] }],
  [.451, { ankleR: [.355, .08, .247], footR: [0, -14, 0], poleR: [.001, .36, 1.4] }],
  [.632, { ankleL: [.863, .08, -.15], footL: [0, 21, 0], poleL: [1.34, .37, 1.1],
    ankleR: [.355, .08, .247], footR: [0, -14, 0], poleR: [.001, .36, 1.4] }],
  [.708, { ankleR: [.115, .196, .143], footR: [12, -11, -2],
    ankleL: [.674, .21, -.141], footL: [17, 28, 4] }],
  [.753, { ankleR: [-.078, .177, .145], footR: [9, -8, 2],
    ankleL: [.507, .25, -.107], footL: [23, 24, 3] }],
  [.807, lead], [.846, rear],
])

const orbit = phrase([
  [.068, {gripR: [-9, 5, -47]}],
  [.119, beat([-.025, -.142, .02], [11, 4, 5],
    [[-.17, -.228, .415], [-9, 42, -53], 59],
    [[-.136, -.051, .424], -42, 51, [.413, 0, .152]], [12, -2, -3])],
  [.19, beat([-.011, -.198, .058], [16, -3, 2],
    [[-.164, -.23, .396], [7, 71, -65], 52],
    [[-.14, -.009, .402], -54, 48, [.476, 1, .162]], [18, 0, -2])],
  [.294, beat([.018, -.009, .006], [1, -13, -6],
    [[-.133, -.097, .382], [-9, 72, -74], 56],
    [[.077, .177, .366], -12, 53, [.669, 1, .184]], [0, 10, 2])],
  [.391, beat([.022, .119, -.015], [-8, -21, -8],
    [[-.102, -.066, .422], [-27, 51, -61], 53],
    [[.279, .251, .263], 52, 64, [.705, 0, .185]], [-16, 14, 7])],
  [.492, beat([.002, .163, .002], [-5, -2, -2],
    [[-.163, -.025, .408], [-41, -8, -32], 59],
    [[.439, .109, .262], 79, 69], [-12, -7, 5])],
  [.595, beat([-.03, .149, .023], [2, 26, 6],
    [[-.222, -.048, .345], [-17, -68, -41], 62],
    [[.27, -.057, .338], 61, 47], [0, -21, -3])],
  [.706, beat([-.038, .051, .033], [4, 34, 7],
    [[-.26, -.192, .321], [19, -81, -61], 75],
    [[-.063, .019, .429], -2, 46], [7, -12, -4])],
  [.815, beat([-.014, -.114, .024], [8, 26, 5],
    [[-.245, -.332, .264], [24, -42, -42], 69],
    [[.033, -.111, .391], 12, 39], [5, -1, -3])],
  [.873, beat([-.009, -.152, .025], [14, 23, 4],
    [[-.188, -.349, .293], [15, -27, -32], 64],
    [[.086, -.176, .34], 19], [8, -4, -3])],
  [.229, { ...lead, ...rear }],
  [.312, { ankleR: [-.18, .198, .129], footR: [24, -8, -4],
    ankleL: [.237, .211, -.17], footL: [29, 24, 4] }],
  [.454, { ankleR: [-.139, .345, .186], footR: [36, -6, -3],
    ankleL: [.157, .273, -.163], footL: [47, 21, 4] }],
  [.607, { ankleR: [-.12, .361, .174], footR: [37, -4, -6],
    ankleL: [.132, .272, -.124], footL: [52, 23, 5] }],
  [.752, { ankleR: [-.181, .182, .167], footR: [17, -6, -2],
    ankleL: [.198, .184, -.179], footL: [24, 26, 3] }],
  [.818, { ...lead, ...rear }],
])

const twin = phrase([
  [.123, beat([-.033, -.133, .04], [13, 24, 8],
    [[-.143, -.276, .403], [-14, 28, -66], 61],
    [[-.182, .054, .367], -24, 46, [.342, 0, .16]], [11, 1, -5])],
  [.214, beat([.021, -.242, .022], [22, -18, -9],
    [[-.132, -.231, .408], [9, 63, -79], 58],
    [[-.137, -.073, .397], -58, 53, [.395, 1, .161]], [12, 8, -1])],
  [.246, { handL: [.386, .18, .166] }],
  [.281, beat([.023, -.179, -.023], [11, -35, -7],
    [[-.28, -.172, .349], [-19, -3, -84], 67],
    [[.134, .067, .41], 14, 57, [.428, 0, .168]], [-5, 9, 2])],
  [.369, beat([.013, -.012, -.018], [4, -14, -2],
    [[-.413, .043, .29], [-29, -55, -86], 74],
    [[.415, -.057, .21], 41, 62], [-6, 16, 2])],
  [.475, beat([.002, .082, 0], [-3, 7, 3],
    [[-.482, .032, .204], [-20, -71, -87], 79],
    [[.485, .213, .153], 73, 73], [1, 13, -2])],
  [.568, beat([-.016, .043, .019], [6, 19, 7],
    [[-.427, -.043, .322], [17, -49, -87], 66],
    [[.442, -.005, .244], 61, 68], [9, 5, -3])],
  [.649, beat([-.03, -.09, .057], [14, 29, 11],
    [[-.247, -.145, .492], [27, -23, -79], 58],
    [[.266, -.23, .199], 18, 49], [5, -5, -5])],
  [.723, beat([-.074, -.237, .127], [26, 46, 15],
    [[.208, -.226, .422], [21, 54, -65], 41],
    [[.248, -.303, -.073], -28, 58], [9, -14, -3])],
  [.79, beat([-.058, -.202, .086], [21, 41, 10],
    [[.234, -.25, .352], [23, 69, -57], 45],
    [[.239, -.333, .058], -14, 53], [12, -8, -4])],
  [.849, {gripR: [35, 9, -51]}],
  [.933, beat([.006, -.119, -.003], [7, 12, 1],
    [[-.149, -.305, .348], [2, -21, -41]],
    [[.119, -.163, .291], 17], [3, -1, 0])],
  [.267, { ...lead, ...rear }],
  [.367, { ankleR: [-.121, .211, .195], footR: [19, -6, -4],
    ankleL: [.174, .249, -.152], footL: [27, 13, 6] }],
  [.493, { ankleR: [-.135, .219, .124], footR: [31, -9, -5],
    ankleL: [.146, .407, -.221], footL: [36, 18, 6] }],
  [.609, { ankleR: [-.184, .185, .151], footR: [23, -11, -4],
    ankleL: [.196, .262, -.178], footL: [23, 24, 5] }],
  [.689, lead], [.719, rear],
], 'spin')

const fire = '#ff7338', gold = '#ffda80', ice = '#75e9ff', arc = '#9995ff'
const violet = '#c982ff', wave = '#41ffe0'

const spellblade: Motion[] = [
  {
    id: 'spellblade-pyre', title: '홍련 올려베기', en: 'Vermilion Ascension',
    group: 'spellblade', weapon: 'sword', duration: 2.19, loop: false, sample: pyre,
    yaw: 11, focus: [-.04, 1.09, .22], height: 2.85, tags: ['불꽃', '화염', '마력 주입', 'rising cut'],
    markers: [{at: .127, label: '불씨'}, {at: .219, label: '점화'}, {at: .39, label: '딛기'},
      {at: .533, label: '올려베기'}, {at: .708, label: '잔열'}],
    cues: [
      {at: .082, end: .296, kind: 'rune', anchor: 'gripL', color: gold, scale: .55},
      {at: .214, end: .353, kind: 'spark', anchor: 'gripR', color: fire, scale: .64},
      {at: .315, end: .68, kind: 'fire', anchor: 'tipR', color: fire, scale: .79},
      {at: .404, end: .681, kind: 'slash', anchor: 'tipR', color: fire, scale: 1.02},
      {at: .46, end: .636, kind: 'dust', anchor: 'footR', scale: .61},
      {at: .535, end: .704, kind: 'spark', anchor: 'tipR', color: gold, scale: .57},
    ],
  },
  {
    id: 'spellblade-etch', title: '별빛 각인', en: 'Starlight Engraving',
    group: 'spellblade', weapon: 'sword', duration: 2.88, loop: false, sample: etch,
    yaw: 8, focus: [0, 1.08, .2], height: 2.69, tags: ['강화', '검기', '부여', 'enchant', 'imbue'],
    markers: [{at: .113, label: '정렬'}, {at: .214, label: '각인 시작'}, {at: .467, label: '새기기'},
      {at: .561, label: '봉합'}, {at: .755, label: '강화 완료'}],
    cues: [
      {at: .141, end: .636, kind: 'rune', anchor: 'gripL', color: gold, scale: .59},
      {at: .234, end: .72, kind: 'heal', anchor: 'gripL', color: ice, scale: .49},
      {at: .471, end: .809, kind: 'lightning', anchor: 'tipR', color: gold, scale: .51},
      {at: .56, end: .719, kind: 'spark', anchor: 'tipR', color: ice, scale: .78},
      {at: .704, end: .898, kind: 'slash', anchor: 'tipR', color: gold, scale: .67},
    ],
  },
  {
    id: 'spellblade-rime', title: '서리의 봉인', en: 'Permafrost Seal',
    group: 'spellblade', weapon: 'sword', duration: 2.51, loop: false, sample: rime,
    yaw: 29, focus: [-.04, .909, .16], height: 2.66, tags: ['냉기', '빙결', '내리꽂기', 'frost seal'],
    markers: [{at: .117, label: '응축'}, {at: .295, label: '들어 올림'}, {at: .405, label: '꿰뚫기'},
      {at: .546, label: '빙결'}, {at: .727, label: '회수'}],
    cues: [
      {at: .104, end: .417, kind: 'frost', anchor: 'gripL', color: ice, scale: .82},
      {at: .28, end: .528, kind: 'rune', anchor: 'tipR', color: ice, scale: .58},
      {at: .404, end: .578, kind: 'burst', anchor: 'tipR', color: ice, scale: .82},
      {at: .41, end: .867, kind: 'frost', anchor: 'floor', color: ice, scale: 1.05},
      {at: .416, end: .624, kind: 'rune', anchor: 'gripL', color: ice, scale: .53},
      {at: .543, end: .721, kind: 'spark', anchor: 'gripL', color: '#ddffff', scale: .69},
    ],
  },
  {
    id: 'spellblade-tide', title: '초승달 파동', en: 'Crescent Tide',
    group: 'spellblade', weapon: 'sword', duration: 2.31, loop: false, sample: tide,
    yaw: 28, focus: [0, 1.01, .31], height: 2.52, tags: ['원거리', '파동검', '검기 발사', 'projectile'],
    markers: [{at: .105, label: '마력 장전'}, {at: .304, label: '당김'}, {at: .463, label: '횡베기'},
      {at: .601, label: '전환'}, {at: .679, label: '파동 발사'}],
    cues: [
      {at: .165, end: .406, kind: 'rune', anchor: 'gripL', color: wave, scale: .64},
      {at: .303, end: .592, kind: 'slash', anchor: 'tipR', color: wave, scale: 1.05},
      {at: .538, end: .708, kind: 'rune', anchor: 'gripL', color: wave, scale: .73},
      {at: .676, end: .94, kind: 'fire', anchor: 'gripL', color: wave, scale: 1.52},
    ],
  },
  {
    id: 'spellblade-thunder', title: '낙뢰 참격', en: 'Thunderfall',
    group: 'spellblade', weapon: 'sword', duration: 2.42, loop: false, sample: thunder,
    yaw: 39, focus: [-.01, 1.18, .31], height: 2.86, tags: ['번개', '전기', '내려베기', 'thunder strike'],
    markers: [{at: .226, label: '영창'}, {at: .332, label: '대전'}, {at: .489, label: '낙하'},
      {at: .602, label: '방전'}, {at: .829, label: '복귀'}],
    cues: [
      {at: .195, end: .435, kind: 'lightning', anchor: 'gripL', color: arc, scale: .59},
      {at: .276, end: .693, kind: 'lightning', anchor: 'tipR', color: arc, scale: 1.05},
      {at: .444, end: .648, kind: 'slash', anchor: 'tipR', color: ice, scale: .84},
      {at: .54, end: .711, kind: 'dust', anchor: 'footR', scale: .72},
      {at: .6, end: .798, kind: 'burst', anchor: 'tipR', color: arc, scale: .56},
    ],
  },
  {
    id: 'spellblade-blink', title: '그림자 전이', en: 'Umbral Shift',
    group: 'spellblade', weapon: 'sword', duration: 2.14, loop: false, sample: blink,
    yaw: 14, focus: [.251, 1.03, .21], height: 2.61, tags: ['공간 이동', '회피', '순간이동', 'blink step'],
    markers: [{at: .218, label: '잠행'}, {at: .34, label: '전이'}, {at: .411, label: '출현'},
      {at: .481, label: '역베기'}, {at: .717, label: '귀환'}],
    cues: [
      {at: .085, end: .297, kind: 'rune', anchor: 'gripL', color: violet, scale: .68},
      {at: .194, end: .449, kind: 'shadow', anchor: 'chest', color: violet, scale: .77},
      {at: .411, end: .595, kind: 'slash', anchor: 'tipR', color: violet, scale: 1},
      {at: .443, end: .587, kind: 'burst', anchor: 'footR', color: arc, scale: .54},
      {at: .623, end: .852, kind: 'shadow', anchor: 'chest', color: violet, scale: .62},
      {at: .833, end: .985, kind: 'dust', anchor: 'footL', scale: .48},
    ],
  },
  {
    id: 'spellblade-orbit', title: '월광 부유', en: 'Moonlit Suspension',
    group: 'spellblade', weapon: 'sword', duration: 3.83, loop: true, sample: orbit,
    yaw: 17, focus: [0, 1.09, .111], height: 2.78, tags: ['공중', '체공', '부유', 'levitation', 'hover'],
    markers: [{at: .19, label: '인력 집중'}, {at: .294, label: '부상'}, {at: .492, label: '체공'},
      {at: .706, label: '하강'}, {at: .818, label: '착지'}],
    cues: [
      {at: .116, end: .889, kind: 'rune', anchor: 'floor', color: arc, scale: .99},
      {at: .178, end: .762, kind: 'rune', anchor: 'gripL', color: ice, scale: .74},
      {at: .282, end: .781, kind: 'slash', anchor: 'tipR', color: arc, scale: .63},
      {at: .81, end: .932, kind: 'dust', anchor: 'floor', scale: .47},
    ],
  },
  {
    id: 'spellblade-twin', title: '쌍성의 윤무', en: 'Twin Comet Waltz',
    group: 'spellblade', weapon: 'sword', duration: 2.13, loop: false, sample: twin,
    yaw: 34, focus: [0, 1.02, .03], height: 2.75, tags: ['회전', '불과 얼음', '복합 속성', 'elemental spin'],
    markers: [{at: .123, label: '결속'}, {at: .267, label: '도약'}, {at: .475, label: '회전'},
      {at: .649, label: '교차'}, {at: .723, label: '폭발'}],
    cues: [
      {at: .123, end: .662, kind: 'frost', anchor: 'gripL', color: ice, scale: .71},
      {at: .208, end: .795, kind: 'fire', anchor: 'tipR', color: fire, scale: .62},
      {at: .221, end: .592, kind: 'rune', anchor: 'floor', color: ice, scale: .72},
      {at: .303, end: .734, kind: 'slash', anchor: 'tipR', color: fire, scale: .99},
      {at: .314, end: .668, kind: 'slash', anchor: 'gripL', color: ice, scale: .91},
      {at: .703, end: .902, kind: 'burst', anchor: 'floor', color: gold, scale: .94},
    ],
  },
]

export default spellblade
