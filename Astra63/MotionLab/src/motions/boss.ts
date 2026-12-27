import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose } from '../types'
import { arms, body, feet } from './arcane'

const blood = '#ff4268', ember = '#ff9674', voidLight = '#bb68ff', spirit = '#7cffe4'

// The king's repeated challenge stance keeps his chin over the near
// shoulder and his left arm behind his hip, hiding the next attack.
const court = {
  ...feet(.184, -.123, 25, -.2, .135, -11),
  ...body([.009, -.063, -.006], 12, [-6, 12, -3], [7, -4, 1]),
  ...arms([-27, 18, 44, -5, 2], [9, 19, 42, -18, 24, -4]),
}

// A stagger seems fatal until both feet leave the floor. The spine
// uncoils first, then the head and arms tear out of the folded seal.
const coronation = track([
  [0, court],
  [.081, body([-.052, -.128, .023], 5, [23, 17, 12], [28, 14, 9])],
  [.106, arms([16, 27, 87, -46, 43, -13], [-7, 53, 42, 1, -31, 22])],
  [.16, arms([28, 27, 94, -49, 17, -5], [54, 48, 54, -12, 5, 17])],
  [.184, body([-.067, -.27, .004], -6, [47, -14, 17], [75, -17, 14])],
  [.21, arms([36, 29, 102, -57, -16, 14], [42, 35, 77, -47, 21, -17])],
  [.255, body([-.039, -.24, -.008], -7, [44, -8, 9], [79, -15, 5])],
  [.303, { ankleL: [.184, .08, -.123], ankleR: [-.2, .08, .135], footL: [0, 25, 0], footR: [0, -11, 0] }],
  [.321, body([-.009, -.068, -.032], 1, [23, -4, 3], [58, -5, 0])],
  [.358, { ankleL: [.146, .268, -.133], ankleR: [-.15, .256, .045], footL: [46, 12, 2], footR: [39, -8, -1] }],
  [.403, body([0, .214, -.009], 4, [7, -4, 1], [39, 0, -3])],
  [.441, arms([56, 32, 105, -52, -49, 8], [26, 32, 83, -57, 58, -7])],
  [.489, { ankleL: [.096, .527, -.188], ankleR: [-.103, .512, -.091], footL: [57, 7, 2], footR: [48, -6, -3] }],
  [.515, body([0, .364, .008], 6, [5, -3, -1], [38, 0, 0])],
  [.536, arms([47, 43, 103, -47, -61, -8], [25, 37, 89, -53, 61, 7])],
  [.583, body([.012, .429, .009], 8, [-27, 0, 2], [-58, 3, 4])],
  [.605, arms([-10, 55, 16, 22, 66, 21], [-11, 52, 17, 19, 72, 21])],
  [.622, { ankleL: [.17, .568, -.218], ankleR: [-.158, .562, -.138], footL: [59, 12, 5], footR: [56, -11, -4] }],
  [.648, body([.009, .392, .005], 9, [-21, 8, 1], [-39, -7, 4])],
  [.694, arms([4, 49, 22, 18, 57, 14], [8, 46, 31, 12, 42, 13])],
  [.736, body([.009, .257, .007], 12, [-12, 9, -2], [1, -5, 1])],
  [.77, { ankleL: [.181, .289, -.172], ankleR: [-.18, .258, .083], footL: [36, 22, 0], footR: [28, -12, 0] }],
  [.815, body([.012, -.051, .015], 17, [4, 14, -3], [4, -3, -2])],
  [.827, { ankleL: [.184, .08, -.123], ankleR: [-.2, .08, .135], footL: [0, 25, 0], footR: [0, -11, 0] }],
  [.841, arms([-3, 42, 27, 11, 16], [23, 31, 42, -3, 21])],
  [.867, body([-.021, -.168, .038], 16, [19, 15, 6], [25, 0, 5])],
  [.937, body([-.004, -.091, .002], 14, [1, 12, 1], [2, -5, 1])],
  [1, court],
])

const staffRest = {
  ...feet(.239, -.129, 26, -.258, .107, -18),
  ...body([0, -.091, 0], 13, [-4, 8, -5], [6, 0, -4]),
  ...arms([-15, 24, 26, -7, 6], [12, 31, 70, 15]),
}

// The left hand calls the host. The right draws a heavy staff down
// beside the near knee, staying low until the last spirit has risen.
const legion = track([
  [0, staffRest],
  [.12, body([.073, -.12, -.065], 25, [-8, 14, -12], [-6, 31, -7])],
  [.158, arms([-12, 56, 23, -12, 31, 12], [35, 41, 54, 25])],
  [.245, body([.033, -.049, -.018], 19, [-13, 12, -8], [-24, -6, -5])],
  [.266, arms([52, 62, 25, 13, 82, -16], [57, 34, 34, 17])],
  [.303, body([.001, -.083, .008], 12, [-8, 8, -2], [8, -13, 4])],
  [.34, arms([86, 44, 34, 5, 53, -8], [44, 26, 47, 10])],
  [.39, body([-.065, -.468, .042], 4, [26, -5, 11], [35, -18, 5])],
  [.397, arms([76, 38, 19, -9, -62, 18], [18, 38, 85, 8])],
  [.434, body([-.075, -.469, .049], 2, [34, -9, 13], [44, -24, 9])],
  [.457, arms([63, 28, 23, -13, -39, 10], [23, 37, 89, 9])],
  [.535, body([-.061, -.337, .022], 5, [26, -4, 9], [7, 0, 3])],
  [.59, arms([36, 14, 49, -14, 64, 24], [17, 37, 86, 18])],
  [.655, body([-.009, -.174, .002], 12, [4, 1, 6], [-8, 22, 2])],
  [.719, arms([105, 31, 33, 7, 78, -19], [18, 33, 74, 21])],
  [.764, body([.05, -.081, -.037], 20, [-12, 6, 1], [-20, 35, -6])],
  [.819, arms([122, 24, 23, 1, 35, -11], [14, 31, 69, 19])],
  [.88, body([.023, -.081, -.027], 17, [-5, 7, -4], [5, 1, -3])],
  [.914, arms([25, 45, 30, 21, -9, 12], [13, 29, 70, 16])],
  [1, staffRest],
])

// The staff's long axis is authored in world space. A minimal wrist
// correction keeps the crescent upright while the torso rolls under it.
const bearing = track([
  [0, { handR: [-81, -25, 0] }], [.18, { handR: [-93, -15, 0] }],
  [.281, { handR: [-106, -9, 0] }], [.389, { handR: [-83, -37, 0] }],
  [.584, { handR: [-83, -37, 0] }], [.768, { handR: [-74, -33, 0] }],
  [1, { handR: [-81, -25, 0] }],
])

function summon(t: number): Pose {
  const p = legion(t)
  const wrist = new Quaternion(), chain = new Quaternion(), angle = new Euler(0, 0, 0, 'YXZ')
  for (const j of ['root', 'spine', 'chest', 'upperArmR', 'forearmR'] as const) {
    const [x, y, z] = p[j]!
    chain.multiply(wrist.setFromEuler(angle.set(rad(x), rad(y), rad(z))))
  }
  const [pitch, yaw] = bearing(t).handR!
  const axis = new Vector3(0, 0, 1)
  const target = axis.clone().applyEuler(angle.set(rad(pitch), rad(yaw), 0)).applyQuaternion(chain.invert())
  angle.setFromQuaternion(wrist.setFromUnitVectors(axis, target))
  p.handR = [angle.x / rad(1), angle.y / rad(1), angle.z / rad(1)]
  return p
}

// A stalking half-step, a long resisted draw, and a sharp catch at the
// sternum. The chin lifts only after the stolen energy reaches the heart.
const tithe = track([
  [0, court],
  [.093, body([.073, -.118, -.052], 1, [2, -13, -9], [9, -8, -5])],
  [.109, { ankleR: [-.2, .08, .135], footR: [0, -11, 0] }],
  [.145, arms([-7, 28, 41, -12, 39], [35, 46, 91, -21, 44, -23])],
  [.186, { ankleR: [-.188, .192, .217], footR: [21, -8, -2] }],
  [.21, body([.008, -.138, .073], 8, [7, 10, 6], [-1, -10, -5])],
  [.243, { ankleR: [-.205, .08, .388], footR: [0, -7, 0] }],
  [.27, body([-.051, -.197, .161], 4, [19, 19, 9], [1, 0, 4])],
  [.287, arms([-36, 36, 23, 13, -8, 15], [118, 6, 12, 12, -65, 21])],
  [.352, body([-.052, -.155, .163], 2, [11, 22, 7], [-3, 2, -1])],
  [.366, arms([-27, 26, 19, 19, 8, 5], [109, 4, 12, 13, -24, -14])],
  [.442, body([-.033, -.146, .117], 1, [6, 18, 5], [-4, -2, -2])],
  [.475, arms([-19, 29, 28, 7, 21, 8], [76, 11, 37, 7, 26, -22])],
  [.513, body([-.038, -.17, .149], 6, [12, 22, 9], [-1, -3, 4])],
  [.537, arms([-18, 37, 31, 14, 4, 8], [90, 13, 31, 11, 34, -18])],
  [.631, body([.026, -.167, .065], -11, [13, -11, -7], [16, -24, -9])],
  [.657, arms([18, 26, 37, -17, 58, 12], [27, 32, 109, -56, 63, -8])],
  [.696, body([.033, -.121, .03], -12, [-14, -7, -9], [-21, -18, -11])],
  [.733, arms([6, 55, 18, 17, 73, 16], [19, 33, 109, -57, 51, -12])],
  [.756, body([.048, -.138, .004], -6, [-22, -2, -3], [-38, -8, -3])],
  [.781, { ankleR: [-.205, .08, .388], footR: [0, -7, 0] }],
  [.844, { ankleR: [-.189, .177, .241], footR: [22, -10, 0] }],
  [.857, body([.062, -.105, -.058], 9, [-7, 8, 2], [-9, -2, 1])],
  [.876, arms([-9, 34, 29, 18, 19], [3, 37, 79, -14, 33, 11])],
  [.921, { ankleR: [-.2, .08, .135], footR: [0, -11, 0] }],
  [1, court],
])

const diveReady = {
  ...feet(.246, .151, 15, -.237, -.115, -27),
  ...body([0, -.083, 0], -9, [-6, -8, 1], [2, 1, 0]),
  ...arms([7, 28, 42, -22, 36], [-6, 28, 38, -11, 42]),
}

// The adversary hangs in the air for a deliberate telegraph. The rear
// knee folds onto the deck while the opposite foot catches the weight.
const plunge = track([
  [0, diveReady],
  [.104, body([-.042, -.283, -.046], -22, [37, -12, 9], [27, 1, 4])],
  [.138, arms([-21, 36, 18, 12, 4, 16], [-29, 41, 36, 13, 9, 12])],
  [.166, { ankleL: [.246, .08, .151], ankleR: [-.237, .08, -.115], footL: [0, 15, 0], footR: [0, -27, 0] }],
  [.181, body([-.029, -.046, -.034], -16, [3, -6, -1], [-17, -2, -3])],
  [.212, { ankleL: [.225, .31, .189], ankleR: [-.226, .26, -.179], footL: [22, 16, 0], footR: [39, -23, -2] }],
  [.238, arms([54, 51, 35, 8, -28, -14], [72, 48, 61, 16, -32, -6])],
  [.278, body([-.012, .452, .007], -17, [-12, -17, -11], [-5, -3, -6])],
  [.317, { ankleL: [.279, .993, .242], ankleR: [-.193, .814, -.278], footL: [37, 14, 6], footR: [59, -18, -2] }],
  [.354, arms([43, 42, 43, 19, -41, 13], [129, 26, 63, 11, -52, -9])],
  [.384, body([.009, .69, .068], -27, [-13, -22, -17], [12, -4, -2])],
  [.407, { ankleL: [.268, 1.19, .24], ankleR: [-.192, .951, -.228], footL: [31, 8, 4], footR: [58, -16, -4] }],
  [.469, body([.012, .676, .103], -26, [-8, -18, -15], [23, -3, -7])],
  [.491, arms([46, 23, 25, 11, -31, 14], [113, 31, 83, 18, -41, 9])],
  [.506, { ankleL: [.261, 1.133, .255], ankleR: [-.189, .918, -.206], footL: [29, 7, 3], footR: [55, -12, -2] }],
  [.566, body([.008, .401, .129], -18, [15, -8, -6], [25, -3, 1])],
  [.587, arms([21, 47, 25, 9, -3, 17], [139, 21, 24, -3, -46, 12])],
  [.619, { ankleL: [.265, .437, .415], ankleR: [-.198, .513, -.104], footL: [18, 14, 0], footR: [49, -9, -1], poleR: [-.28, .42, .64] }],
  [.635, body([0, -.019, .151], -5, [45, 8, 5], [41, 0, 6])],
  [.674, { ankleL: [.269, .08, .464], ankleR: [-.216, .199, .039], footL: [0, 12, 0], footR: [65, -10, 0], poleR: [-.225, .104, .468] }],
  [.697, body([.015, -.575, .16], 2, [71, 13, 14], [48, 0, 8])],
  [.698, arms([-46, 78, 16, 25, 12, 17], [77, 3, 9, -11, -38, 0])],
  [.749, body([.016, -.558, .156], 2, [70, 11, 13], [35, 1, 7])],
  [.775, arms([-40, 70, 20, 17, 9, 16], [71, 7, 22, -8, -29, 8])],
  [.799, { ankleR: [-.216, .199, .039], footR: [65, -10, 0], poleR: [-.225, .104, .468] }],
  [.831, { ankleR: [-.223, .177, -.047], footR: [34, -18, 0], poleR: [-.32, .26, .51] }],
  [.844, body([-.023, -.268, .077], -3, [31, 5, 9], [4, 0, 6])],
  [.855, { ankleL: [.269, .08, .464], ankleR: [-.237, .08, -.115], footL: [0, 12, 0], footR: [0, -27, 0] }],
  [.895, { ankleL: [.24, .198, .318], footL: [17, 13, 0] }],
  [.882, arms([-12, 35, 21, 9, 18], [26, 27, 38, -13, 17, 6])],
  [.945, { ankleL: [.246, .08, .151], footL: [0, 15, 0] }],
  [.944, body([-.006, -.139, .007], -9, [4, -5, 3], [5, 0, 4])],
  [1, diveReady],
])

const marionetteRest = {
  ...feet(.161, .112, 14, -.173, -.124, -18),
  ...body([-.021, -.065, -.018], -11, [-8, -8, 6], [4, 3, 9]),
  ...arms([8, 22, 51, -19, -18, 21], [-7, 25, 30, -10, -23, 14]),
}

// Off-beat tugs from two separate wrists. The head follows an unseen
// captive from one side to the other before both strings are cut.
const marionette = track([
  [0, marionetteRest],
  [.123, body([-.046, -.082, -.054], -19, [-7, -16, 11], [8, -26, 17])],
  [.141, arms([72, 21, 31, -6, -66, 39], [11, 36, 55, -7, -42, 18])],
  [.207, arms([89, 14, 15, 9, -71, 53], [33, 48, 63, -11, -36, 27])],
  [.223, body([.014, -.103, .013], -9, [3, -11, 6], [17, -15, 9])],
  [.249, body([.032, -.053, .016], -3, [-9, -9, -2], [-4, -6, -7])],
  [.262, arms([81, 25, 56, 3, -16, -22], [46, 36, 39, -1, -49, 46])],
  [.32, arms([80, 24, 49, -2, -54, 12], [66, 35, 23, -8, -65, 51])],
  [.365, body([.062, -.087, .02], 3, [-1, 14, -12], [11, 21, -17])],
  [.399, arms([57, 39, 29, 7, -68, 37], [82, 20, 17, 4, -71, 52])],
  [.432, body([.003, -.052, -.021], 9, [-12, 13, 1], [-6, 13, -8])],
  [.455, arms([61, 31, 23, 8, -61, 51], [94, 29, 55, 5, -13, -19])],
  [.514, body([-.011, -.071, -.034], 4, [-7, 6, 4], [6, 0, 6])],
  [.553, arms([76, 24, 23, -8, -68, 45], [81, 25, 28, -5, -71, 42])],
  [.632, body([.016, -.136, .043], -2, [14, 0, 2], [22, 0, 5])],
  [.654, arms([88, 13, 18, -12, -74, 49], [92, 11, 15, -11, -72, 53])],
  [.702, body([-.008, -.048, .006], 0, [-15, 1, -2], [-20, 1, -5])],
  [.727, arms([97, 37, 57, -1, 12, -23], [94, 38, 63, 3, 17, -20])],
  [.787, body([-.026, -.071, -.017], -6, [-10, 1, -1], [-1, -7, 4])],
  [.812, arms([76, 49, 20, 8, -54, 33], [64, 57, 29, 12, -48, 36])],
  [.876, body([-.031, -.102, -.024], -11, [5, -9, 6], [12, -2, 13])],
  [.916, arms([11, 37, 23, 13, -55, 29], [-5, 42, 28, 4, -45, 26])],
  [1, marionetteRest],
])

// One imperative step. The blade is the back of the hand, with the
// returning shoulder carrying most of the cut across the target.
const sentence = track([
  [0, court],
  [.099, body([-.075, -.088, .047], 19, [-3, 17, 1], [11, -7, 8])],
  [.12, arms([-19, 25, 34, 1, -4], [26, 32, 106, -36, -8, -15])],
  [.171, { ankleL: [.184, .08, -.123], footL: [0, 25, 0] }],
  [.206, body([-.119, -.061, .082], 4, [-6, 7, 5], [12, -2, 8])],
  [.264, { ankleL: [.172, .189, .117], footL: [24, 12, 2] }],
  [.31, arms([-23, 31, 43, -4, 12], [59, 29, 77, -51, -48, 22])],
  [.332, body([-.036, -.089, .158], -15, [-8, 9, -4], [7, 2, -8])],
  [.36, { ankleL: [.228, .08, .359], footL: [0, 5, 0] }],
  [.409, body([.06, -.146, .225], -17, [3, 22, -11], [7, 9, -11])],
  [.443, arms([-19, 38, 37, 15, -9], [77, 18, 54, -49, -66, 28])],
  [.493, body([.053, -.15, .228], -5, [7, 32, -7], [3, -2, -3])],
  [.512, arms([-6, 24, 48, 17, -3], [90, 13, 39, -39, -74, 24])],
  [.551, body([.023, -.157, .2], -13, [8, 11, 6], [3, -3, 4])],
  [.57, arms([14, 22, 56, -13, 25], [101, 26, 12, -5, -77, -13])],
  [.603, body([-.033, -.159, .169], -26, [5, -19, 15], [2, -10, 8])],
  [.629, arms([25, 14, 72, -23, 49], [53, 70, 13, 13, -35, -8])],
  [.681, body([-.018, -.117, .177], -24, [-1, -17, 11], [-2, -5, 7])],
  [.726, arms([16, 24, 56, -19, 31], [25, 52, 21, 16, -21, 19])],
  [.772, body([-.084, -.092, .135], -9, [-6, -6, 5], [3, -1, 5])],
  [.779, { ankleL: [.228, .08, .359], footL: [0, 5, 0] }],
  [.847, { ankleL: [.189, .188, .101], footL: [24, 16, 2] }],
  [.877, arms([-23, 29, 28, 14, 9], [-5, 37, 53, -4, 12, 11])],
  [.913, { ankleL: [.184, .08, -.123], footL: [0, 25, 0] }],
  [.934, body([-.007, -.097, .013], 11, [2, 14, -5], [12, -4, 3])],
  [1, court],
])

const wrathStance = feet(.311, .063, 35, -.298, -.062, -37)

// Two unequal roars within one perfectly periodic cycle. The clenched
// fists shake more rapidly than the chest or the bowed head.
function wrath(t: number): Pose {
  const breath = wave(t, -.08), recoil = wave(2 * t, -.21)
  const roar = (.5 + .5 * wave(t, .018)) ** 7
  const snarl = (.5 + .5 * wave(t, -.448)) ** 9
  const energy = roar + .61 * snarl
  const shake = (.18 + energy) * (wave(19 * t) + .33 * wave(23 * t, -.2))
  return {
    ...wrathStance,
    ...body([.031 * breath, -.224 + .112 * energy + .012 * recoil, .034 - .043 * energy],
      7 * breath, [28 - 55 * energy + 1.3 * shake, 9 * breath, 6 * recoil + shake],
      [16 - 65 * energy + 1.8 * shake, -2 - 10 * breath, 6 * breath - shake]),
    ...arms(
      [18 - 29 * energy, 32 + 15 * energy + 2 * shake, 64 - 37 * energy + 3 * shake, -29 + 47 * energy, 17, -14 + 6 * shake],
      [13 - 30 * energy, 35 + 18 * energy - 2 * shake, 59 - 31 * energy - 3 * shake, -19 + 36 * energy, 25, -13 - 5 * shake],
    ),
  }
}

// Leave room for the boot toe and the raised ridge of the kneecap.
// Once down, the knee and ankle stay put, separated by one shin length.
const kneeY = .1, toeY = .199, kneeX = .239
const kneeZ = -.258 + Math.sqrt(.44 ** 2 - (toeY - kneeY) ** 2 - (kneeX - .23) ** 2)

// The last reach for the crown fails. The final bow deliberately holds
// on both knees instead of returning to the opening challenge stance.
const collapse = track([
  [0, court],
  [.074, body([.038, -.097, .011], 18, [3, 23, -6], [2, -4, -3])],
  [.108, body([.054, -.127, -.064], 8, [-28, 14, -12], [-51, 23, -14])],
  [.136, arms([2, 49, 39, 4, 56, 14], [29, 43, 63, -16, 37, 19])],
  [.147, { ankleL: [.184, .08, -.123], footL: [0, 25, 0] }],
  [.186, { ankleL: [.213, .2, -.243], footL: [17, 18, 1] }],
  [.216, body([.051, -.219, -.124], -12, [14, -18, 11], [18, -23, 13])],
  [.235, { ankleL: [.233, .08, -.327], footL: [0, 18, 0] }],
  [.261, arms([20, 37, 19, -2, 14, 28], [28, 31, 104, -53, 19, 14])],
  [.293, body([.063, -.182, -.127], -15, [24, -12, 12], [43, -18, 15])],
  [.319, { ankleL: [.233, .08, -.327], footL: [0, 18, 0], poleL: [.39, .25, .47] }],
  [.341, { ankleL: [.231, .18, -.302], footL: [32, 14, 0] }],
  [.361, { ankleL: [.23, toeY, -.258], footL: [66, 9, 0], poleL: [kneeX, kneeY, kneeZ], poleR: [-.67, .37, .60] }],
  [.383, body([.077, -.504, -.144], -4, [38, -8, -9], [56, -1, -7])],
  [.402, arms([15, 44, 35, 19, -3, 24], [69, 35, 82, -48, 39, 11])],
  [.452, body([.052, -.477, -.133], -6, [27, -1, -11], [45, 0, -9])],
  [.525, arms([64, 36, 53, -6, 45, 22], [37, 29, 101, -54, 31, 6])],
  [.561, body([.035, -.436, -.126], -2, [-3, 8, -4], [-19, 16, -6])],
  [.592, arms([107, 19, 12, -14, 48, 14], [27, 29, 104, -51, 36, 16])],
  [.623, { ankleR: [-.2, .08, .135], footR: [0, -11, 0], poleR: [-.43, .39, .777] }],
  [.656, body([.082, -.449, -.129], -4, [3, -5, 6], [-7, 3, 6])],
  [.679, { ankleR: [-.198, .258, -.061], footR: [56, -8, -1] }],
  [.716, arms([85, 24, 23, -16, 39, 29], [25, 38, 62, 4, 17, 23])],
  [.737, { ankleR: [-.23, toeY, -.258], footR: [66, -9, 0], poleR: [-kneeX, kneeY, kneeZ] }],
  [.754, body([.001, -.541, -.113], 1, [19, 7, 13], [5, -9, 17])],
  [.793, body([-.006, -.518, -.122], 2, [9, 5, 11], [16, -8, 12])],
  [.826, arms([54, 38, 25, 2, 6, 31], [15, 31, 19, 13, 5, 27])],
  [.888, body([-.012, -.563, -.102], 1, [54, 3, 9], [82, 4, 14])],
  [.903, arms([48, 38, 17, 8, 0, 24], [43, 35, 21, 6, -6, 19])],
  [.938, body([-.013, -.558, -.107], 1, [52, 4, 8], [80, 4, 11])],
  [.955, arms([46, 35, 15, 9, 0, 19], [41, 31, 15, 6, -6, 16])],
  [1, body([-.013, -.56, -.107], 1, [53, 4, 8], [84, 4, 11])],
])

function settle(t: number): number {
  const u = clamp(t)
  return u * u * (3 - 2 * u)
}

function fallen(t: number): Pose {
  const p = collapse(t)
  if (t <= .33) return p
  const move = p.move!, root = p.root!
  // As the second knee joins the first, transfer the last twist into
  // the upper spine to leave the pelvis centered on its two supports.
  const center = settle((t - .668) / .069)
  p.spine![1] += root[1] * center
  p.spine![2] += root[2] * center
  root[1] *= 1 - center
  root[2] *= 1 - center
  move[0] *= 1 - center
  // The pointed knee guards roll from their tips to the flat face
  // as the weight becomes symmetrical.
  const supportY = kneeY - .008 * center
  const supportZ = -.258 + Math.sqrt(.44 ** 2 - (toeY - supportY) ** 2 - (kneeX - .23) ** 2)
  p.poleL![1] += supportY - kneeY
  p.poleL![2] += supportZ - kneeZ
  p.poleR![1] += supportY - kneeY
  p.poleR![2] += supportZ - kneeZ
  const hip = new Vector3(.103, 0, 0).applyEuler(new Euler(rad(root[0]), rad(root[1]), rad(root[2]), 'YXZ'))
  const dx = hip.x + move[0] - kneeX, dz = hip.z + move[2] - supportZ
  const y = supportY + Math.sqrt(Math.max(0, .44 ** 2 - dx * dx - dz * dz)) - hip.y - .96
  move[1] += settle((t - .33) / .053) * (y - move[1])
  return p
}

const boss: Motion[] = [
  {
    id: 'black-coronation', title: '흑왕의 각성', en: 'Black Coronation',
    group: 'boss', weapon: 'none', duration: 3.86, loop: false,
    sample: coronation, yaw: 24, focus: [0, 1.122, 0], height: 2.95,
    tags: ['페이즈 전환', '각성', '공중'],
    markers: [
      { at: .081, label: '휘청임' }, { at: .303, label: '부유' },
      { at: .547, label: '봉인 파괴' }, { at: .598, label: '각성' }, { at: .827, label: '착지' },
    ],
    cues: [
      { at: .133, end: .86, kind: 'rune', anchor: 'floor', color: blood, scale: 1.27 },
      { at: .16, end: .575, kind: 'shadow', anchor: 'chest', color: voidLight, scale: 1.19 },
      { at: .385, end: .597, kind: 'lightning', anchor: 'chest', color: blood, scale: .88 },
      { at: .565, end: .745, kind: 'burst', anchor: 'chest', color: ember, scale: 1.41 },
      { at: .585, end: .814, kind: 'fire', anchor: 'gripL', color: blood, scale: .91 },
      { at: .585, end: .814, kind: 'fire', anchor: 'gripR', color: blood, scale: .91 },
      { at: .825, end: .991, kind: 'dust', anchor: 'floor', scale: 1.04 },
    ],
  },
  {
    id: 'grave-legion', title: '망령 군단', en: 'Legion of the Lost',
    group: 'boss', weapon: 'staff', duration: 3.73, loop: false,
    sample: summon, yaw: 23, focus: [0, 1.1, .08], height: 2.94,
    tags: ['소환', '망령', '지팡이'],
    markers: [
      { at: .158, label: '손짓' }, { at: .266, label: '들어 올리기' },
      { at: .425, label: '지팡이 강타' }, { at: .59, label: '소환' }, { at: .819, label: '진군' },
    ],
    cues: [
      { at: .089, end: .438, kind: 'rune', anchor: 'tipR', color: spirit, scale: .68 },
      { at: .222, end: .944, kind: 'rune', anchor: 'floor', color: '#78dfb9', scale: 1.45 },
      { at: .417, end: .583, kind: 'burst', anchor: 'floor', color: spirit, scale: 1.28 },
      { at: .428, end: .929, kind: 'shadow', anchor: 'floor', color: spirit, scale: 1.45 },
      { at: .577, end: .847, kind: 'fire', anchor: 'gripL', color: '#66efbc', scale: .79 },
      { at: .806, end: .939, kind: 'spark', anchor: 'gripL', color: '#baffdd', scale: .69 },
    ],
  },
  {
    id: 'soul-tithe', title: '영혼 징수', en: 'Soul Tithe',
    group: 'boss', weapon: 'none', duration: 3.34, loop: false,
    sample: tithe, yaw: 26, focus: [-.25, .98, .32], height: 2.71,
    tags: ['생명력 흡수', '흡혈', '저주'],
    markers: [
      { at: .186, label: '접근' }, { at: .287, label: '포획' },
      { at: .475, label: '흡수' }, { at: .657, label: '회수' }, { at: .756, label: '회복' },
    ],
    cues: [
      { at: .124, end: .335, kind: 'rune', anchor: 'gripR', color: blood, scale: .73 },
      { at: .268, end: .433, kind: 'burst', anchor: 'gripR', color: '#fd789c', scale: .68 },
      { at: .284, end: .683, kind: 'shadow', anchor: 'gripR', color: blood, scale: 1.52 },
      { at: .528, end: .829, kind: 'rune', anchor: 'floor', color: '#c93c73', scale: .96 },
      { at: .649, end: .796, kind: 'spark', anchor: 'chest', color: ember, scale: .91 },
      { at: .675, end: .946, kind: 'heal', anchor: 'chest', color: '#fa7197', scale: .79 },
    ],
  },
  {
    id: 'calamity-dive', title: '재앙의 강하', en: 'Calamity Dive',
    group: 'boss', weapon: 'none', duration: 2.69, loop: false,
    sample: plunge, yaw: -27, focus: [0, 1.265, .082], height: 3.32,
    tags: ['공중', '내려찍기', '광역 공격'],
    markers: [
      { at: .104, label: '도약 준비' }, { at: .181, label: '비상' },
      { at: .407, label: '체공' }, { at: .566, label: '급강하' }, { at: .698, label: '강타' },
    ],
    cues: [
      { at: .16, end: .368, kind: 'dust', anchor: 'floor', scale: 1.21 },
      { at: .233, end: .706, kind: 'fire', anchor: 'gripR', color: blood, scale: 1.16 },
      { at: .324, end: .774, kind: 'rune', anchor: 'floor', color: '#ff774c', scale: 1.39 },
      { at: .527, end: .73, kind: 'slash', anchor: 'gripR', color: ember, scale: 1.41 },
      { at: .694, end: .923, kind: 'burst', anchor: 'gripR', color: '#ffbc73', scale: 1.59 },
      { at: .708, end: .966, kind: 'dust', anchor: 'floor', color: '#ce806f', scale: 1.37 },
    ],
  },
  {
    id: 'marionette-edict', title: '인형사의 명령', en: 'Puppeteer’s Edict',
    group: 'boss', weapon: 'none', duration: 3.48, loop: false,
    sample: marionette, yaw: 31, focus: [0, .984, .124], height: 2.55,
    tags: ['정신 지배', '조종', '속박'],
    markers: [
      { at: .141, label: '지목' }, { at: .262, label: '왼손 조종' },
      { at: .455, label: '오른손 조종' }, { at: .727, label: '예속' }, { at: .812, label: '해방' },
    ],
    cues: [
      { at: .112, end: .696, kind: 'rune', anchor: 'gripL', color: '#ffa4ee', scale: .58 },
      { at: .2, end: .35, kind: 'lightning', anchor: 'gripL', color: '#ffc9f2', scale: .57 },
      { at: .3, end: .72, kind: 'rune', anchor: 'gripR', color: '#c795ff', scale: .58 },
      { at: .392, end: .555, kind: 'lightning', anchor: 'gripR', color: '#d9aaff', scale: .57 },
      { at: .535, end: .883, kind: 'shadow', anchor: 'floor', color: voidLight, scale: .95 },
      { at: .704, end: .842, kind: 'spark', anchor: 'gripL', color: '#ffe0f6', scale: .76 },
      { at: .72, end: .857, kind: 'spark', anchor: 'gripR', color: '#eacbff', scale: .74 },
    ],
  },
  {
    id: 'last-sentence', title: '처형 선고', en: 'The Last Sentence',
    group: 'boss', weapon: 'none', duration: 2.84, loop: false,
    sample: sentence, yaw: -22, focus: [.036, .95, .22], height: 2.56,
    tags: ['참격', '암흑', '처형'],
    markers: [
      { at: .12, label: '선고' }, { at: .36, label: '전진' },
      { at: .512, label: '조준' }, { at: .57, label: '절단' }, { at: .779, label: '후퇴' },
    ],
    cues: [
      { at: .119, end: .496, kind: 'shadow', anchor: 'gripR', color: '#ed4da0', scale: .46 },
      { at: .358, end: .498, kind: 'dust', anchor: 'footL', scale: .73 },
      { at: .431, end: .646, kind: 'fire', anchor: 'gripR', color: '#ff3b88', scale: .76 },
      { at: .498, end: .73, kind: 'slash', anchor: 'gripR', color: '#fc609d', scale: 1.64 },
      { at: .565, end: .755, kind: 'burst', anchor: 'gripR', color: '#ffc9df', scale: .91 },
    ],
  },
  {
    id: 'unbound-wrath', title: '해방된 분노', en: 'Unbound Wrath',
    group: 'boss', weapon: 'none', duration: 3.72, loop: true,
    sample: wrath, yaw: -19, focus: [0, .929, .037], height: 2.49,
    tags: ['광폭화', '포효', '오라'],
    markers: [
      { at: 0, label: '예열' }, { at: .232, label: '포효' },
      { at: .49, label: '분노 축적' }, { at: .698, label: '여진' },
    ],
    cues: [
      { at: 0, end: 1, kind: 'rune', anchor: 'floor', color: blood, scale: 1.1 },
      { at: .022, end: .534, kind: 'fire', anchor: 'gripR', color: blood, scale: .97 },
      { at: .075, end: .805, kind: 'fire', anchor: 'gripL', color: blood, scale: .94 },
      { at: .198, end: .42, kind: 'burst', anchor: 'floor', color: ember, scale: 1.22 },
      { at: .456, end: .963, kind: 'shadow', anchor: 'chest', color: blood, scale: .96 },
      { at: .664, end: .817, kind: 'dust', anchor: 'floor', color: '#d99275', scale: 1.03 },
    ],
  },
  {
    id: 'fallen-regent', title: '왕의 최후', en: 'The Fallen Regent',
    group: 'boss', weapon: 'none', duration: 4.35, loop: false,
    sample: fallen, yaw: -25, focus: [0, .925, 0], height: 2.45,
    tags: ['패배', '무릎 꿇기', '사망'],
    markers: [
      { at: .074, label: '치명상' }, { at: .235, label: '뒷걸음' },
      { at: .383, label: '무릎 꿇기' }, { at: .592, label: '마지막 저항' }, { at: .888, label: '몰락' },
    ],
    cues: [
      { at: .076, end: .24, kind: 'burst', anchor: 'chest', color: '#ffaf77', scale: .85 },
      { at: .23, end: .352, kind: 'dust', anchor: 'footL', scale: .62 },
      { at: .372, end: .516, kind: 'dust', anchor: 'floor', scale: .76 },
      { at: .474, end: .728, kind: 'rune', anchor: 'gripL', color: voidLight, scale: .49 },
      { at: .59, end: .793, kind: 'spark', anchor: 'gripL', color: '#d575ff', scale: .84 },
      { at: .73, end: .888, kind: 'dust', anchor: 'floor', scale: .67 },
    ],
  },
]

export default boss
