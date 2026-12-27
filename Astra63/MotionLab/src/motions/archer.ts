import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { rad, track, wave } from '../pose'
import type { Cue, Motion, Pose, V } from '../types'

// Aim is the world-space shot elevation, azimuth and cant. In the sight
// plane, hold specifies the arrow line's lateral offset, the height of the
// bow hand and its reach from the left shoulder. Draw is measured in metres.
type Frame = Pose & { aim?: V; hold?: V; draw?: number; loose?: V }
type Key = [number, Frame]
const brace = .15, restHeight = .045, upperLength = .30, lowerLength = .265 + .075
const onString: V = [0, 0, 0]
const ready: Frame = {
  move: [-.016, -.112, -.024], root: [2, -31, -2],
  spine: [2, -6, 0], chest: [4, -5, 3], neck: [-4, 21, -1], head: [-2, 17, 0],
  ankleL: [.164, .08, .262], ankleR: [-.208, .08, -.254],
  footL: [0, -14, 0], footR: [0, -51, 0],
  aim: [-13, -7, -36], hold: [.057, -.158, .485], draw: brace,
  loose: [-.253, -.075, -.299],
}

function pack({ aim, hold, draw, loose, ...p }: Frame): Pose {
  if (aim) p.gripL = aim
  if (hold) p.handL = hold
  if (loose) p.handR = loose
  if (draw !== undefined) p.gripR = [draw, 0, 0]
  return p
}

const degrees = 180 / Math.PI
const euler = new Euler(0, 0, 0, 'YXZ'), basis = new Matrix4()
const rib = new Quaternion(), sight = new Quaternion(), rotation = new Quaternion()
const upper = new Quaternion(), lower = new Quaternion()
const shoulder = new Vector3(), axis = new Vector3(), pole = new Vector3()
const x = new Vector3(), y = new Vector3(), z = new Vector3()

function angles(q: Quaternion): V {
  euler.setFromQuaternion(q, 'YXZ')
  return [euler.x * degrees, euler.y * degrees, euler.z * degrees]
}

// Both shoulders are solved in the same non-canted sight plane. The length
// of the rigid palm is part of the lower link so the nock lands at the
// bow's actual arrow rest even when shooting at a steep elevation.
function solve(p: Pose): Pose {
  const [pitch, yaw, cant] = p.gripL!
  const [line, height, reach] = p.handL!
  const [dx, dy, dz] = p.handR!
  const draw = p.gripR![0]
  rib.identity()
  for (const [a, b, c] of [p.root!, p.spine!, p.chest!]) {
    rib.multiply(rotation.setFromEuler(euler.set(rad(a), rad(b), rad(c))))
  }
  sight.setFromEuler(euler.set(-rad(pitch), rad(yaw), 0))
  rib.invert().multiply(sight)
  shoulder.set(.205, 0, 0).applyQuaternion(rotation.copy(rib).invert())
  const lx = line + restHeight * Math.sin(rad(cant)) - shoulder.x
  const ly = height - shoulder.y
  const rx = line + dx + shoulder.x
  const ry = height + restHeight * Math.cos(rad(cant)) + dy + shoulder.y
  const leftZ = Math.sqrt(Math.max(.001, reach * reach - lx * lx - ly * ly))
  const rightZ = Math.sqrt(Math.max(.001, .629 ** 2 - rx * rx - ry * ry))
  const depth = Math.min(shoulder.z + leftZ, rightZ + draw - dz - shoulder.z)

  for (const side of ['L', 'R'] as const) {
    const bow = side === 'L'
    if (bow) {
      axis.set(lx, ly, depth - shoulder.z)
      pole.set(.8, -.91, -.18)
    } else {
      axis.set(rx, ry, depth - draw + dz + shoulder.z)
      pole.set(-1, -.2, -.84)
    }
    const d = Math.max(.08, Math.min(.637, axis.length()))
    axis.normalize()
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    const cos = (upperLength ** 2 + d * d - lowerLength ** 2) / (2 * upperLength * d)
    const sin = Math.sqrt(1 - cos * cos)
    y.copy(axis).multiplyScalar(-cos).addScaledVector(pole, -sin)
    z.copy(axis).multiplyScalar(sin).addScaledVector(pole, -cos)
    x.crossVectors(y, z)
    upper.setFromRotationMatrix(basis.makeBasis(x, y, z))
    const flex = -Math.acos((d * d - upperLength ** 2 - lowerLength ** 2) / (2 * upperLength * lowerLength))
    p[`upperArm${side}`] = angles(rotation.copy(rib).multiply(upper))
    lower.setFromEuler(euler.set(flex, 0, 0))
    if (bow) {
      // Share axial twist between the forearm and palm as the bow cants.
      // The compensating grip rotation preserves the world-space arrow line.
      upper.multiply(lower).invert().multiply(rotation.setFromEuler(euler.set(0, 0, rad(cant))))
      const twist = 2 * Math.atan2(upper.y, upper.w)
      p.forearmL = angles(lower.multiply(rotation.setFromEuler(euler.set(0, twist * .62, 0))))
      p.handL = [0, twist * .38 * degrees, 0]
      p.gripL = angles(rotation.setFromEuler(euler.set(0, -twist, 0)).multiply(upper))
    } else {
      p.forearmR = [flex * degrees, 0, 0]
      p.handR = [0, -33 - 28 * draw, 0]
      p.gripR = [0, -12, 0]
    }
  }
  return p
}

function sequence(...keys: Key[]) {
  const all: Key[] = [[0, ready], ...keys, [1, ready]]
  const sample = track(all.map(([t, frame]) => [t, pack(frame)]))
  return (t: number) => solve(sample(t))
}

const nock: Frame = {
  aim: [-10, -3, -23], hold: [-.063, -.088, .425], draw: brace, loose: onString,
}
const lowerBow: Frame = {
  aim: [-9, -3, -24], hold: [-.043, -.109, .49], draw: .39,
  loose: [-.208, -.085, -.085],
}
const recoil: V = [-.115, .016, -.044]

function lock(pitch: number, yaw: number, cant: number, draw = .692, line = -.185): Frame {
  return { aim: [pitch, yaw, cant], hold: [line, .083, .628], draw, loose: onString }
}

function watch(t: number): Pose {
  const breath = wave(t * 2, -.11), pan = wave(t, .035), trail = wave(t, -.047)
  return solve(pack({
    ...ready,
    move: [.019 + .017 * pan, -.097 + .005 * breath, .014 + .01 * trail],
    root: [1, -34 + 3 * trail, -1],
    spine: [-1 + .58 * breath, -11 + 4 * pan, 1],
    chest: [-2 - .87 * breath, -13 + 5 * pan, 1 + trail],
    neck: [1, 29 + 1.3 * pan, -2], head: [-1, 26 + 3 * wave(t, .14), 1],
    aim: [2 + 1.6 * trail + .48 * breath, 14 * pan, -6 + 3 * trail],
    hold: [-.187, .081 + .003 * breath, .625 + .003 * breath],
    draw: .673 + .006 * breath, loose: onString,
  }))
}

const longshot = sequence(
  [.089, {
    move: [-.056, -.158, -.058], root: [5, -26, -2],
    spine: [5, -4, 0], chest: [6, -3, 3], neck: [-7, 18, -2], head: [-4, 13, 0],
    aim: [-16, -5, -29], hold: [.036, -.149, .434], loose: [-.16, .019, -.121],
  }],
  [.172, { ...nock, move: [-.045, -.134, -.049], head: [-3, 16, -1] }],
  [.314, {
    move: [.013, -.079, .016], root: [0, -34, 0],
    spine: [-2, -8, 0], chest: [-3, -8, 2], neck: [0, 24, -2], head: [0, 23, 0],
    aim: [8, 2, -10], hold: [-.13, .063, .564], draw: .413,
  }],
  [.47, {
    ...lock(3, 1, -5, .68),
    move: [.024, -.095, .029], root: [1, -35, -1],
    spine: [-1, -11, 2], chest: [-2, -12, 1], neck: [0, 29, -2], head: [0, 27, 0],
  }],
  [.583, { ...lock(1, 0, -4), move: [.03, -.098, .034], head: [1, 28, 0] }],
  [.601, { ...lock(1, 0, -4), loose: [-.053, .006, -.022] }],
  [.624, {
    move: [.008, -.105, .011], root: [0, -38, -1], chest: [-4, -14, 3],
    aim: [4, -2, -9], hold: [-.168, .092, .62], draw: .693, loose: recoil,
  }],
  [.708, {
    move: [.018, -.097, .024], root: [1, -34, 0], spine: [1, -10, 1],
    chest: [-2, -9, 1], neck: [0, 26, -1], head: [0, 24, -1],
    aim: [0, 1, -8], hold: [-.149, .05, .617], draw: .606, loose: [-.139, -.028, -.107],
  }],
  [.864, { ...lowerBow, move: [-.025, -.121, -.036], chest: [4, -7, 2] }],
)

const kneel = sequence(
  [.097, {
    move: [.05, -.207, .051], root: [6, -27, -2],
    spine: [7, -3, 1], chest: [6, 1, 1], neck: [-8, 14, 0], head: [-4, 13, -2],
    aim: [-4, 4, -52], hold: [.04, -.086, .489], loose: [-.203, -.07, -.235],
    ankleR: ready.ankleR, footR: ready.footR,
  }],
  [.195, {
    move: [.017, -.352, -.013], root: [7, -32, -3],
    ankleR: [-.071, .28, -.376], footR: [41, -41, 0],
    aim: [-2, 4, -49], hold: [-.041, -.054, .451],
  }],
  [.29, {
    ...nock, aim: [1, 4, -39], hold: [-.073, -.048, .438],
    move: [-.022, -.436, -.051], root: [4, -34, -4],
    spine: [5, -7, 0], chest: [4, -4, 4], neck: [-7, 23, -2], head: [-4, 20, 1],
    ankleR: [.052, .194, -.432], footR: [58, -35, 0],
  }],
  [.421, {
    move: [-.037, -.436, -.069], root: [1, -37, -3],
    spine: [0, -9, -1], chest: [-2, -7, 4], neck: [-1, 28, 0], head: [-2, 24, 0],
    aim: [7, 1, -32], hold: [-.145, .059, .577], draw: .469,
  }],
  [.539, {
    ...lock(3, 0, -28, .665), move: [-.021, -.438, -.053], root: [0, -36, -4],
    spine: [1, -11, -2], chest: [0, -11, 3], neck: [-3, 29, 1], head: [0, 27, 1],
  }],
  [.617, { ...lock(2, -2, -29, .68), move: [-.018, -.438, -.049] }],
  // Keep the bow level until the fletching has passed the bracer.
  [.632, { aim: [2, -2, -29], hold: [-.171, .077, .63], draw: .68, loose: [-.046, .007, -.024] }],
  [.652, {
    move: [-.036, -.435, -.062], chest: [-2, -13, 4],
    aim: [6, -4, -37], hold: [-.167, .089, .619], draw: .682, loose: recoil,
  }],
  [.73, {
    move: [-.018, -.436, -.048], root: [4, -34, -4], spine: [5, -7, 0],
    chest: [4, -7, 3], neck: [-6, 24, 0], head: [-4, 20, 0],
    ankleR: [.052, .194, -.432], footR: [58, -35, 0],
    aim: [1, 1, -39], hold: [-.118, .004, .562], draw: .562, loose: [-.188, -.033, -.06],
  }],
  [.816, {
    move: [.022, -.29, .014], ankleR: [-.092, .259, -.407], footR: [45, -44, 0],
    aim: [-5, -3, -42], hold: [-.039, -.084, .521], draw: .367, loose: [-.171, -.082, -.173],
  }],
  [.913, {
    move: [-.009, -.12, -.022], root: [3, -32, -2],
    ankleR: ready.ankleR, footR: ready.footR,
  }],
)

const leapDuration = 2.56
const takeoff = .312, landing = .564
const windStep = sequence(
  [.118, {
    ...nock, aim: [-11, 2, -31],
    move: [-.057, -.177, -.078], root: [6, -28, -4],
    spine: [6, -6, 0], chest: [7, -4, 3], neck: [-8, 16, 0], head: [-5, 18, 0],
  }],
  [.236, {
    move: [-.083, -.357, -.108], root: [9, -31, -6],
    spine: [10, -6, 0], chest: [10, -5, 5], neck: [-14, 21, 3], head: [-10, 21, -3],
    ankleL: ready.ankleL, footL: ready.footL, ankleR: ready.ankleR, footR: ready.footR,
    aim: [1, 3, -40], hold: [-.104, -.029, .509], draw: .322,
  }],
  [.285, {
    move: [-.038, -.225, -.059], ankleL: [.166, .149, .28], footL: [8, -13, 0],
    ankleR: ready.ankleR, footR: ready.footR,
  }],
  [takeoff, {
    move: [-.021, -.078, -.008], root: [3, -32, -3],
    spine: [3, -9, 1], chest: [1, -6, 3], neck: [-4, 24, 2], head: [1, 20, -1],
    ankleL: [.18, .224, .322], footL: [14, -7, 0],
    ankleR: [-.201, .143, -.249], footR: [15, -41, 0],
    aim: [6, 1, -26], hold: [-.124, .044, .55], draw: .402,
  }],
  [.381, {
    move: [.009, .298, .116], root: [0, -36, 5],
    spine: [1, -11, 1], chest: [4, -10, -3], neck: [1, 26, -5], head: [7, 24, 0],
    ankleL: [.229, .81, .391], footL: [27, -9, -2],
    ankleR: [-.187, .608, -.309], footR: [49, -36, 2],
    aim: [-8, -1, -18], hold: [-.169, .064, .605], draw: .567,
  }],
  [.433, {
    ...lock(-20, -3, -12, .669, -.206), move: [.035, .418, .234], root: [3, -34, 3],
    spine: [5, -13, -2], chest: [8, -12, -3], neck: [1, 29, -3], head: [6, 25, 1],
    ankleL: [.265, .967, .571], footL: [29, -6, -2],
    ankleR: [-.179, .861, -.243], footR: [59, -29, 3],
  }],
  [.463, {
    ...lock(-24, -2, -14, .684, -.206), move: [.046, .387, .299],
    spine: [7, -12, -2], chest: [9, -11, -5], neck: [2, 29, -2], head: [7, 25, 3],
  }],
  [.505, {
    move: [.064, .273, .394], root: [6, -32, -1],
    ankleL: [.241, .505, .708], footL: [7, -9, 0],
    ankleR: [-.174, .527, .014], footR: [36, -35, 0],
    aim: [-18, -5, -33], hold: [-.156, .066, .619], draw: .686, loose: recoil,
  }],
  [.546, { ankleL: [.219, .182, .762] }],
  [landing, {
    move: [.076, -.103, .501], root: [7, -26, -4],
    spine: [10, -8, 0], chest: [10, -6, 1], neck: [-6, 20, 0], head: [-6, 19, 3],
    ankleL: [.217, .08, .769], footL: [0, -11, 0],
    ankleR: [-.162, .205, .071], footR: [17, -40, 0],
    aim: [-8, 3, -45], hold: [-.105, -.011, .566], draw: .528, loose: [-.174, -.052, -.063],
  }],
  [.621, {
    move: [.071, -.346, .542], root: [8, -26, -6],
    spine: [13, -6, 1], chest: [10, -5, 2], neck: [-14, 19, 3], head: [-12, 19, 1],
    ankleR: [-.166, .08, .108], footR: [0, -43, 0],
    aim: [-4, 8, -49], hold: [-.032, -.074, .489], draw: .396, loose: [-.135, -.091, -.182],
  }],
  [.699, {
    move: [-.016, -.264, .377], root: [6, -31, -3],
    ankleL: [.217, .08, .769], footL: [0, -11, 0],
  }],
  [.792, { ...lowerBow, move: [-.047, -.208, .156], ankleL: [.202, .179, .49], footL: [12, -12, 0] }],
  [.851, {
    move: [.022, -.169, .103], ankleL: ready.ankleL, footL: ready.footL,
    ankleR: [-.166, .08, .108], footR: [0, -43, 0],
  }],
  [.916, { ankleR: [-.212, .186, -.079], footR: [14, -48, 0] }],
  [.969, { ankleR: ready.ankleR, footR: ready.footR }],
)

function jump(t: number): Pose {
  const p = windStep(t)
  if (t > takeoff && t < landing) {
    const u = (t - takeoff) / (landing - takeoff)
    p.move![1] = -.078 - .025 * u + 4.905 * ((landing - takeoff) * leapDuration) ** 2 * u * (1 - u)
  }
  return p
}

// Each arrow is nocked on a different bearing. The supporting hand stays up
// as the draw hand opens, circles out and returns to the relaxed string.
const volley = sequence(
  [.095, {
    ...nock, aim: [-6, -9, -28], hold: [-.07, -.04, .446],
    move: [-.034, -.147, -.041], root: [4, -33, -2],
    spine: [4, -7, 0], chest: [4, -7, 2], neck: [-6, 18, 0], head: [-3, 17, 0],
  }],
  [.211, {
    ...lock(2, -14, -17, .595), move: [-.046, -.117, -.018],
    root: [2, -38, 0], spine: [0, -13, 2], chest: [0, -15, 2],
    neck: [-1, 28, -3], head: [-1, 24, 0],
  }],
  [.265, { ...lock(3, -15, -14, .657), move: [-.038, -.106, -.01] }],
  [.292, {
    move: [-.05, -.114, -.024], chest: [-1, -16, 3],
    aim: [5, -17, -19], hold: [-.164, .078, .612], draw: .657, loose: recoil,
  }],
  [.353, {
    ...nock, aim: [1, -2, -11], hold: [-.095, .029, .447],
    move: [-.006, -.165, .014], root: [4, -28, -2], spine: [3, -6, 1],
    chest: [5, -6, 1], neck: [-6, 21, -1], head: [-5, 23, 0],
  }],
  [.469, {
    ...lock(-2, 12, 7, .603), move: [.046, -.151, .058], root: [4, -24, -4],
    spine: [2, -9, 1], chest: [0, -12, -1], neck: [-2, 28, 1], head: [-1, 28, 0],
  }],
  [.525, { ...lock(-3, 15, 11, .663), move: [.058, -.156, .078], head: [-1, 30, 0] }],
  [.552, {
    move: [.038, -.16, .057], chest: [-2, -14, -1],
    aim: [0, 13, 6], hold: [-.165, .081, .618], draw: .664, loose: recoil,
  }],
  [.618, {
    ...nock, aim: [1, 8, -8], hold: [-.079, .017, .447],
    move: [.023, -.185, .032], root: [5, -27, -2],
    spine: [4, -5, 1], chest: [4, -7, 1], neck: [-6, 23, 0], head: [-4, 17, 0],
  }],
  [.724, {
    move: [-.015, -.1, .006], root: [1, -34, 0], spine: [-2, -11, 2],
    chest: [-3, -12, 2], neck: [-1, 27, -3], head: [-1, 24, 0],
    aim: [8, 1, -7], hold: [-.153, .075, .587], draw: .525,
  }],
  [.798, {
    ...lock(4, -3, -4, .696), move: [.011, -.091, .025],
    root: [1, -36, 0], spine: [-2, -11, 2], chest: [-2, -14, 1],
    neck: [0, 28, -2], head: [-1, 27, 0],
  }],
  [.811, { ...lock(4, -3, -4, .696, -.178), loose: [-.044, .006, -.021] }],
  [.83, {
    move: [-.007, -.102, .003], chest: [-4, -16, 2],
    aim: [8, -6, -13], hold: [-.166, .085, .618], draw: .696, loose: recoil,
  }],
  [.924, { ...lowerBow, move: [-.024, -.137, -.039] }],
)

const sidestep = sequence(
  [.081, {
    move: [.043, -.178, .048], root: [6, -25, -5],
    spine: [5, -5, -3], chest: [6, -3, -2], neck: [-9, 18, 4], head: [-4, 17, 1],
    ankleR: ready.ankleR, footR: ready.footR,
    aim: [-7, 6, -49], hold: [.029, -.087, .45], loose: [-.116, -.008, -.174],
  }],
  [.162, {
    ...nock, aim: [-4, 4, -47], hold: [-.051, -.041, .423],
    move: [-.132, -.211, .016], root: [5, -25, 3], spine: [4, -6, 4],
    chest: [4, -6, 3], neck: [-9, 20, -4], head: [-3, 19, -3],
    ankleR: [-.468, .214, -.224], footR: [14, -45, 0],
  }],
  [.246, {
    move: [-.308, -.262, -.026], root: [3, -28, 8],
    spine: [2, -9, 5], chest: [3, -8, 5], neck: [-5, 24, -6], head: [0, 22, -6],
    ankleR: [-.726, .08, -.191], footR: [0, -43, 0],
    ankleL: ready.ankleL, footL: ready.footL,
    aim: [2, 3, -54], hold: [-.128, .031, .54], draw: .391,
  }],
  [.338, {
    move: [-.471, -.179, -.009], root: [4, -29, 5],
    spine: [1, -10, 3], chest: [-1, -13, 2], neck: [-2, 26, -3], head: [0, 24, -4],
    ankleL: [-.098, .191, .236], footL: [12, -9, 0],
    aim: [-2, 6, -33], hold: [-.158, .059, .602], draw: .553,
  }],
  [.413, {
    ...lock(-4, 7, -23, .658), move: [-.527, -.23, .026], root: [4, -31, 1],
    spine: [3, -9, 0], chest: [2, -12, -3], neck: [-4, 29, 1], head: [0, 27, 0],
    ankleL: [-.248, .08, .288], footL: [0, -8, 0],
  }],
  [.459, { ...lock(-4, 8, -21, .671), move: [-.51, -.24, .048] }],
  [.48, { aim: [-4, 8, -21], hold: [-.177, .077, .629], draw: .671, loose: [-.046, .007, -.024] }],
  [.505, {
    move: [-.533, -.234, .025], chest: [0, -16, -1],
    aim: [0, 6, -27], hold: [-.162, .087, .615], draw: .671, loose: recoil,
  }],
  [.597, {
    move: [-.479, -.268, .012], root: [5, -29, -3],
    spine: [6, -8, -2], chest: [6, -5, -2], neck: [-9, 23, 1], head: [-4, 21, 3],
    ankleL: [-.248, .08, .288], footL: [0, -8, 0],
    aim: [-3, 9, -42], hold: [-.107, -.011, .568], draw: .538, loose: [-.168, -.062, -.088],
  }],
  [.699, {
    move: [-.318, -.199, .016], root: [4, -27, -5],
    ankleL: [-.056, .197, .284], footL: [11, -11, 0],
  }],
  [.787, {
    ...lowerBow, move: [-.19, -.232, .012],
    ankleL: ready.ankleL, footL: ready.footL, ankleR: [-.726, .08, -.191], footR: [0, -43, 0],
  }],
  [.89, { move: [.019, -.141, .017], ankleR: [-.43, .198, -.226], footR: [13, -49, 0] }],
  [.956, { ankleR: ready.ankleR, footR: ready.footR, move: [-.019, -.138, -.032] }],
)

const ember = sequence(
  [.095, {
    move: [-.089, -.214, -.074], root: [7, -24, -5],
    spine: [9, -4, 0], chest: [8, 4, 6], neck: [-4, 14, 0], head: [1, 9, -3],
    aim: [-12, 4, -52], hold: [.025, -.145, .472], loose: [-.167, -.036, -.136],
  }],
  [.178, {
    ...nock, aim: [-6, 1, -62], hold: [-.041, -.106, .44],
    move: [-.107, -.263, -.113], root: [8, -28, -4],
    spine: [10, -4, -1], chest: [8, -1, 4], neck: [-9, 17, 2], head: [-4, 14, 0],
  }],
  [.286, {
    move: [-.075, -.199, -.077], root: [4, -32, -3],
    spine: [5, -6, -2], chest: [0, -8, 1], neck: [-6, 23, 2], head: [-5, 21, 0],
    aim: [8, -1, -47], hold: [-.103, .034, .521], draw: .319,
    ankleL: ready.ankleL, footL: ready.footL,
  }],
  [.36, {
    move: [-.031, -.147, -.026],
    ankleL: [.18, .168, .363], footL: [12, -12, 0],
  }],
  [.427, {
    move: [.024, -.158, .055], root: [1, -34, -1],
    spine: [-4, -9, 0], chest: [-7, -11, 2], neck: [-1, 27, -1], head: [-1, 26, 0],
    ankleL: [.193, .08, .467], footL: [0, -11, 0],
    aim: [14, 2, -21], hold: [-.163, .089, .591], draw: .522,
  }],
  [.562, {
    ...lock(4, 1, -8, .679), move: [.04, -.184, .094], root: [2, -36, -3],
    spine: [-2, -10, 2], chest: [-4, -13, 2], neck: [0, 29, -1], head: [0, 27, -1],
  }],
  [.653, {
    ...lock(2, 1, -6, .706), move: [.028, -.195, .082],
    chest: [-3, -15, 3], head: [1, 29, 0],
  }],
  [.69, {
    ...lock(1, 1, -6, .714), move: [.046, -.189, .104],
    root: [2, -37, -3], spine: [-1, -11, 2], chest: [-2, -15, 3],
  }],
  [.704, { ...lock(1, 1, -6, .714), loose: [-.066, .014, -.033] }],
  [.723, {
    move: [-.029, -.231, .009], root: [0, -40, 0],
    spine: [-7, -13, 2], chest: [-10, -15, 6], neck: [5, 30, -4], head: [5, 30, -2],
    aim: [12, -3, -22], hold: [-.153, .092, .606], draw: .699, loose: [-.153, .038, -.073],
  }],
  [.792, {
    move: [-.051, -.218, -.013], root: [4, -35, 1],
    spine: [1, -10, 1], chest: [0, -11, 3], neck: [0, 26, -2], head: [0, 24, -3],
    ankleL: [.193, .08, .467], footL: [0, -11, 0],
    aim: [6, -3, -29], hold: [-.109, .038, .557], draw: .561, loose: [-.185, -.027, -.085],
  }],
  [.868, { ...lowerBow, move: [-.068, -.161, -.069], ankleL: [.175, .168, .373], footL: [11, -12, 0] }],
  [.935, { ankleL: ready.ankleL, footL: ready.footL, move: [-.024, -.133, -.033] }],
)

const skyfall = sequence(
  [.074, {
    move: [.015, -.161, .029], root: [5, -27, -4],
    spine: [5, -5, 1], chest: [7, -3, 1], neck: [-11, 16, 0], head: [-13, 16, 0],
    aim: [-11, -4, -27], hold: [.02, -.132, .449], loose: [-.124, -.018, -.134],
  }],
  [.151, {
    ...nock, aim: [-3, -3, -15], hold: [-.073, -.049, .465],
    move: [.023, -.189, .034], neck: [-16, 19, 0], head: [-18, 17, 1],
  }],
  [.277, {
    move: [-.029, -.148, -.024], root: [1, -32, -1],
    spine: [-4, -7, 6], chest: [-7, -7, 9], neck: [-9, 23, -3], head: [-9, 22, -1],
    aim: [23, -1, -6], hold: [-.117, .069, .537], draw: .348,
  }],
  [.428, {
    move: [-.071, -.107, -.096], root: [-3, -34, 2],
    spine: [-9, -10, 13], chest: [-12, -9, 15], neck: [-9, 23, -5], head: [-5, 26, -2],
    aim: [48, 1, 8], hold: [-.159, .093, .604], draw: .556,
  }],
  [.537, {
    ...lock(55, 1, 12, .657), move: [-.072, -.121, -.099],
    root: [-4, -35, 3], spine: [-10, -11, 16], chest: [-13, -11, 19],
    neck: [-7, 27, -5], head: [-6, 27, -2],
  }],
  [.603, {
    ...lock(57, 0, 12, .673), move: [-.063, -.103, -.088],
    chest: [-14, -12, 19], head: [-4, 27, -2],
  }],
  [.618, { ...lock(57, 0, 12, .673), loose: [-.052, .006, -.018] }],
  [.641, {
    move: [-.087, -.156, -.117], root: [-4, -39, 4],
    spine: [-12, -11, 17], chest: [-15, -12, 20],
    aim: [63, -2, 6], hold: [-.173, .089, .611], draw: .674, loose: recoil,
  }],
  [.734, {
    move: [-.046, -.152, -.061], root: [-1, -34, 0],
    spine: [-7, -8, 10], chest: [-9, -8, 13], neck: [-14, 24, -4], head: [-16, 23, -1],
    aim: [39, -2, -8], hold: [-.127, .06, .586], draw: .547, loose: [-.174, -.036, -.086],
  }],
  [.864, {
    move: [-.003, -.115, -.011], root: [1, -31, -2],
    spine: [1, -6, 0], chest: [2, -6, 1], neck: [-11, 23, -1], head: [-14, 17, 0],
    aim: [5, -4, -28], hold: [-.041, -.048, .516], draw: .374, loose: [-.219, -.071, -.122],
  }],
)

const spark = (at: number, end: number, scale = .55, color = '#a8f3ff'): Cue =>
  ({ at, end, kind: 'spark', anchor: 'gripL', scale, color })
const dust = (anchor: 'footR' | 'footL', at: number, end: number, scale = .7): Cue =>
  ({ at, end, kind: 'dust', anchor, scale })

const archer: Motion[] = [
  {
    id: 'archer-far-sight', title: '매의 눈', en: 'Falcon Sight',
    group: 'archer', weapon: 'bow', sample: watch, duration: 3.88, loop: true,
    yaw: -69, focus: [0, 1.06, .196], height: 2.38, tags: ['조준', '경계'],
    // A held arrow never enters the flight phase, including the loop boundary.
    shots: [{ start: 0, release: 1, end: 1 }],
    markers: [{at: 0, label: '조준'}, {at: .215, label: '왼쪽 탐색'}, {at: .715, label: '오른쪽 탐색'}],
  },
  {
    id: 'archer-longshot', title: '바람 가르기', en: 'Wind Piercer',
    group: 'archer', weapon: 'bow', sample: longshot, duration: 2.46, loop: false,
    yaw: -79, focus: [0, 1.02, .236], height: 2.4, tags: ['정밀 사격', '서서 쏘기'],
    shots: [{ start: .172, release: .583, end: .659 }],
    markers: [{at: .172, label: '화살 걸기'}, {at: .47, label: '조준'}, {at: .583, label: '발사'}, {at: .864, label: '활 내리기'}],
    cues: [spark(.583, .665)],
  },
  {
    id: 'archer-kneeling-shot', title: '풀숲의 일격', en: 'Reed Ambush',
    group: 'archer', weapon: 'bow', sample: kneel, duration: 2.86, loop: false,
    yaw: -68, focus: [0, .88, .168], height: 2.17, tags: ['무릎쏴', '매복'],
    shots: [{ start: .29, release: .617, end: .684 }],
    markers: [{at: .195, label: '몸 낮추기'}, {at: .29, label: '무릎 대기'}, {at: .539, label: '조준'}, {at: .617, label: '발사'}, {at: .816, label: '일어서기'}],
    cues: [dust('footR', .274, .354, .48), spark(.617, .685, .49)],
  },
  {
    id: 'archer-wind-step', title: '제비의 급강하', en: 'Swallow Dive',
    group: 'archer', weapon: 'bow', sample: jump, duration: leapDuration, loop: false,
    yaw: -76, focus: [0, 1.18, .394], height: 2.86, tags: ['도약', '공중 사격'],
    shots: [{ start: .118, release: .463, end: .533 }],
    markers: [{at: .118, label: '화살 걸기'}, {at: takeoff, label: '도약'}, {at: .463, label: '공중 발사'}, {at: landing, label: '착지'}, {at: .792, label: '후퇴'}],
    cues: [dust('footR', .293, .391, .88), spark(.463, .552, .83), dust('footL', landing, .673, 1.05)],
  },
  {
    id: 'archer-three-calls', title: '세 갈래 속사', en: 'Three Calls',
    group: 'archer', weapon: 'bow', sample: volley, duration: 3.36, loop: false,
    yaw: -64, focus: [0, 1.034, .185], height: 2.43, tags: ['연사', '삼연발'],
    shots: [
      { start: .095, release: .265, end: .318 },
      { start: .353, release: .525, end: .578 },
      { start: .618, release: .798, end: .856 },
    ],
    markers: [{at: .095, label: '준비'}, {at: .265, label: '첫 발'}, {at: .525, label: '둘째 발'}, {at: .798, label: '셋째 발'}, {at: .924, label: '회수'}],
    cues: [spark(.265, .311, .48), spark(.525, .571, .6), spark(.798, .862, .76)],
  },
  {
    id: 'archer-slipstream', title: '옆걸음 속사', en: 'Slipstream',
    group: 'archer', weapon: 'bow', sample: sidestep, duration: 2.09, loop: false,
    yaw: -39, focus: [-.24, .945, .134], height: 2.32, tags: ['횡이동', '속사'],
    shots: [{ start: .162, release: .459, end: .547 }],
    markers: [{at: .081, label: '반동'}, {at: .246, label: '옆걸음'}, {at: .459, label: '발사'}, {at: .699, label: '복귀'}],
    cues: [dust('footR', .246, .359), dust('footL', .413, .51, .48), spark(.459, .551, .66), dust('footL', .787, .91, .53)],
  },
  {
    id: 'archer-ember-draw', title: '불새의 화살', en: 'Firebird Arrow',
    group: 'archer', weapon: 'bow', sample: ember, duration: 3.27, loop: false,
    yaw: -62, focus: [0, 1.04, .211], height: 2.56, tags: ['화염', '차지 사격'],
    shots: [{ start: .178, release: .69, end: .752 }],
    markers: [{at: .178, label: '점화'}, {at: .427, label: '전진'}, {at: .653, label: '집중'}, {at: .69, label: '발사'}, {at: .792, label: '반동 회복'}],
    cues: [
      {at: .178, end: .71, kind: 'rune', anchor: 'floor', color: '#f88845', scale: .83},
      {at: .239, end: .698, kind: 'fire', anchor: 'gripL', color: '#ff9842', scale: .64},
      dust('footL', .427, .523, .67), spark(.61, .702, .68, '#ffe99a'),
      {at: .69, end: .796, kind: 'burst', anchor: 'gripL', color: '#ffac4b', scale: .97},
    ],
  },
  {
    id: 'archer-starfall', title: '별비 올려쏘기', en: 'Starfall',
    group: 'archer', weapon: 'bow', sample: skyfall, duration: 2.95, loop: false,
    yaw: -88, focus: [0, 1.25, .18], height: 2.94, tags: ['고각 사격', '곡사'],
    shots: [{ start: .151, release: .603, end: .671 }],
    markers: [{at: .151, label: '화살 걸기'}, {at: .428, label: '활 들기'}, {at: .603, label: '고각 발사'}, {at: .734, label: '궤적 추적'}],
    cues: [spark(.538, .609, .45, '#c4c3ff'), spark(.603, .687, .92, '#bba6ff')],
  },
]

export default archer
