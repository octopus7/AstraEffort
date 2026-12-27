import { rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'

// Positive spread and turn are away from the midline on either side.
// The open glove can extend backwards at the wrist for a palm strike.
type Arm = [lift: number, spread: number, bend: number, turn?: number, roll?: number, flick?: number, extension?: number]

export function arms(
  [liftL, spreadL, bendL, turnL = 0, rollL = 0, flickL = 0, extensionL = -flickL * .24]: Arm,
  [liftR, spreadR, bendR, turnR = 0, rollR = 0, flickR = 0, extensionR = -flickR * .24]: Arm,
): Pose {
  return {
    upperArmL: [-liftL, turnL, spreadL], forearmL: [-bendL, 0, 0], handL: [flickL, rollL, extensionL],
    upperArmR: [-liftR, -turnR, -spreadR], forearmR: [-bendR, 0, 0], handR: [flickR, -rollR, -extensionR],
  }
}

// The pelvis initiates the turn. Pitch and bank distribute up the spine.
// Gaze is specified relative to the stage so the caster can track a target.
export function body(move: V, yaw: number, [lean, twist, bank]: V, [pitch, look, tilt]: V): Pose {
  const x = pitch - lean, y = look - twist - yaw, z = tilt - bank
  return {
    move, root: [lean * .16, yaw, bank * .18],
    spine: [lean * .4, twist * .4, bank * .37],
    chest: [lean * .44, twist * .6, bank * .45],
    neck: [x * .38, y * .38, z * .38], head: [x * .62, y * .62, z * .62],
  }
}

export function feet(lx: number, lz: number, ly: number, rx: number, rz: number, ry: number): Pose {
  return {
    ankleL: [lx, .08, lz], ankleR: [rx, .08, rz],
    footL: [0, ly, 0], footR: [0, ry, 0],
    poleL: [lx + .7 * Math.sin(rad(ly)), .44, lz + .7 * Math.cos(rad(ly))],
    poleR: [rx + .7 * Math.sin(rad(ry)), .44, rz + .7 * Math.cos(rad(ry))],
  }
}

const boltReady = {
  ...feet(.195, .225, 9, -.23, -.185, -38),
  ...body([0, -.095, 0], -17, [5, -8, 0], [0, 0, 0]),
  ...arms([31, 17, 46, -16, 20], [2, 25, 63, -9, 14]),
}

// Pull the bolt from overhead, load the front foot, then drive the
// shoulder through before the wrist snaps. The hand recoils after impact.
const thunder = track([
  [0, boltReady],
  [.12, body([-.076, -.16, -.068], -28, [17, -17, -7], [5, 0, -3])],
  [.15, arms([56, 13, 31, 12, 38], [-35, 43, 31, 5, -19, 12])],
  [.23, body([-.104, -.13, -.091], -31, [1, -21, -11], [-21, -34, -6])],
  [.26, arms([36, 37, 23, 11, 39, 14], [63, 73, 52, 30, -28, 18])],
  [.34, body([-.053, -.081, -.024], -18, [-16, -16, -9], [-42, -35, -10])],
  [.36, arms([4, 48, 16, 19, 45], [151, 17, 16, 8, -51, -16])],
  [.43, body([-.038, -.085, -.015], -16, [-18, -13, -9], [-39, -32, -9])],
  [.44, arms([8, 40, 30, 16, 41], [144, 15, 26, 17, -42, 4])],
  [.515, body([-.026, -.144, .015], -10, [-7, -26, -12], [-2, -4, -6])],
  [.511, arms([49, 24, 33, -4, 22], [106, 31, 77, 12, -40, 15])],
  [.541, arms([35, 28, 37, 1, 13], [99, 37, 92, 12, -43, 17])],
  [.593, body([.061, -.169, .122], 4, [19, 26, 8], [0, 2, 4])],
  [.613, arms([-35, 28, 39, 21, -11, 19], [119, 7, 11, 24, -76, -3, 58])],
  [.649, body([.078, -.19, .158], 14, [28, 26, 14], [7, 5, 7])],
  [.665, arms([-47, 36, 17, 10, 5, 7], [100, -9, 13, 20, -56, 7, 35])],
  [.736, body([.052, -.161, .113], 12, [18, 14, 8], [4, 0, 3])],
  [.764, arms([-15, 36, 23, 15, 9], [63, -7, 29, 10, -31, 7])],
  [.882, body([.012, -.094, .025], -10, [4, -2, 0], [0, 0, 0])],
  [.891, arms([9, 28, 31], [8, 24, 46, 8, 0])],
  [1, boltReady],
])

const emberReady = {
  ...feet(.22, .19, 18, -.235, -.172, -28),
  ...body([0, -.107, 0], -12, [6, -4, 2], [0, 0, -2]),
  ...arms([26, 19, 58, -21, 39], [11, 23, 70, -19, 28]),
}

// Alternating thrusts. The second fireball winds up in the slip under
// the first, with the back heel releasing as the hips change direction.
const volley = track([
  [0, emberReady],
  [.12, body([-.078, -.173, -.077], 9, [14, 18, 8], [5, -4, 2])],
  [.16, arms([-14, 35, 93, -27, 65, 14], [44, 21, 52, -18, 4, -14])],
  [.245, body([.049, -.122, .069], -9, [11, -25, -7], [0, -3, -5])],
  [.265, arms([92, 8, 13, 25, -72, -4, 62], [-6, 22, 81, -22, 47, 16])],
  [.302, body([.072, -.13, .081], -17, [14, -25, -9], [2, -3, -4])],
  [.326, arms([83, 5, 16, 35, -48, 5, 32], [-21, 28, 78, -22, 53, 11])],
  [.43, body([-.047, -.216, -.029], -26, [20, -20, -14], [1, 3, -6])],
  [.465, arms([43, 12, 58, 9, 36], [-26, 48, 103, -17, 36, 17])],
  [.51, body([.006, -.168, .031], -8, [5, -15, -13], [-2, 2, -8])],
  [.552, arms([4, 27, 78, -21, 39], [23, 34, 69, -4, -30, 5, 23])],
  [.578, { footR: [0, -28, 0] }],
  [.588, body([.083, -.119, .117], 8, [15, 31, 9], [-3, 0, 4])],
  [.614, arms([-23, 30, 53, 9, 11, 11], [104, 5, 10, 34, -74, -4, 63])],
  [.643, { footR: [19, -13, 0] }],
  [.66, body([.098, -.15, .15], 16, [23, 29, 12], [3, 0, 5])],
  [.672, arms([-28, 39, 29, 15, -12, 7], [92, -4, 18, 32, -61, 6, 38])],
  [.767, body([.039, -.141, .083], 11, [14, 14, 6], [3, 1, 2])],
  [.79, arms([-9, 35, 34, 7, -13], [53, 12, 29, 15, 4, 15])],
  [.84, { footR: [0, -28, 0] }],
  [.91, body([.001, -.101, .017], -7, [4, 0, 0], [0, 0, 0])],
  [1, emberReady],
])

function embers(t: number): Pose {
  const p = volley(t)
  // Pivot at the last flat vertex of the sole. The ankle rises and
  // sweeps outward, but the toe stays planted throughout the turn.
  const pitch = rad(p.footR![0]), yaw = rad(p.footR![1])
  const toe = .156, heel = .08, rest = rad(emberReady.footR![1])
  const reach = toe * Math.cos(pitch) - heel * Math.sin(pitch)
  p.ankleR = [
    p.ankleR![0] + toe * Math.sin(rest) - reach * Math.sin(yaw),
    heel * Math.cos(pitch) + toe * Math.sin(pitch),
    p.ankleR![2] + toe * Math.cos(rest) - reach * Math.cos(yaw),
  ]
  return p
}

const iceReady = {
  ...feet(.319, .044, 42, -.328, -.066, -45),
  ...body([0, -.113, 0], -4, [5, -5, 2], [6, -3, 1]),
  ...arms([10, 24, 42, -8, 28], [19, 21, 48, -13, 17]),
}

// An elevated paired seal folds down between splayed knees. Fingers
// stay on the ice through the first shock, then the arms sweep it open.
const ice = track([
  [0, iceReady],
  [.125, body([-.029, -.195, -.02], -9, [20, -7, -4], [24, -4, -3])],
  [.16, arms([6, 13, 87, -29, 48], [26, 19, 96, -37, 59])],
  [.25, body([0, -.077, 0], -2, [-7, 4, 1], [-22, 0, -2])],
  [.292, arms([113, 41, 45, 3, 52, -11], [123, 33, 39, -3, 48, -15])],
  [.332, body([0, -.05, .006], 2, [-14, 2, 3], [-26, 2, 2])],
  [.36, arms([145, 14, 23, -9, 37, -9], [151, 13, 18, -5, 41, -4])],
  [.435, body([0, -.244, .022], 2, [29, 0, 0], [23, 2, 1])],
  [.452, arms([118, 8, 21, -15, -21, 11], [116, 5, 20, -16, -24, 13])],
  [.521, body([0, -.588, .049], 0, [72, 0, 0], [47, 0, 0])],
  [.524, arms([74, 7, 11, -13, -80, 0, 37], [75, 5, 9, -15, -80, 0, 37])],
  [.562, body([0, -.568, .046], 0, [75, 0, 0], [42, 0, 0])],
  [.579, arms([73, 4, 18, -12, -76, 0, 35], [71, 5, 20, -14, -76, 0, 35])],
  [.633, arms([74, 24, 27, -11, -53, 7], [71, 29, 25, -13, -52, 6])],
  [.64, body([.018, -.47, -.009], 0, [59, 0, 5], [25, 0, 3])],
  [.692, arms([46, 62, 22, -6, -32, 8], [43, 70, 18, -4, -32, 5])],
  [.745, body([.036, -.256, -.017], 2, [22, 5, 7], [6, 0, 4])],
  [.79, arms([13, 78, 11, 8, -39, -12], [8, 68, 16, 7, -42, -9])],
  [.884, body([.011, -.1, -.015], 1, [-4, 3, 2], [-7, 0, 1])],
  [.922, arms([-11, 45, 17, -4, -8], [-9, 37, 24, 6, -10])],
  [1, iceReady],
])

// A cyclic, airborne idle. The robe, bent leg, wrists and chin trail
// the rise at slightly different phases instead of bobbing as a unit.
function drift(t: number): Pose {
  const rise = wave(t, -.25), sway = wave(t), breath = wave(2 * t, -.12)
  const trail = wave(t, -.41), left = wave(t, -.12), right = wave(t, .14)
  const liftL = wave(t, -.03), liftR = wave(t, .53)
  return {
    ...body([.057 * sway, .318 + .094 * rise, .034 * wave(t, .25)], -12 + 10 * sway,
      [-8 - 4 * rise + 1.5 * breath, 12 + 6 * left, 6 * right], [-8 - 9 * rise, 26 * sway, 5 * left]),
    ...arms(
      [24 + 35 * liftL, 43 - 18 * left, 48 + 26 * left, 5 - 14 * sway, 63 + 26 * left, 6 + 12 * trail],
      [23 + 36 * liftR, 44 + 17 * sway, 50 - 29 * sway, 7 + 14 * right, 62 - 23 * sway, 4 - 11 * left],
    ),
    thighL: [-46 - 10 * trail, 17 + 6 * sway, 13 + 6 * left],
    shinL: [76 + 10 * left, 0, 0], footL: [22 + 10 * right, 4, 6],
    thighR: [-6 + 8 * trail, -11 + 5 * sway, -8 - 4 * right],
    shinR: [24 + 10 * left, 0, 0], footR: [31 - 9 * trail, 2, -4],
  }
}

const stoneReady = {
  ...feet(.24, .015, 14, -.348, .083, -34),
  ...body([-.026, -.131, .025], 7, [8, 6, -1], [0, 0, 0]),
  ...arms([20, 17, 55, -17, 21], [29, 18, 46, -16, 16]),
}

// Transfer the full weight to the left leg before the right foot
// comes up. The strike precedes compression and the rising stone lift.
const stone = track([
  [0, stoneReady],
  [.08, body([.048, -.18, -.008], -8, [14, -12, 4], [14, -13, 2])],
  [.11, arms([2, 39, 45, 5, 14], [2, 35, 40, 10, 13])],
  [.13, { ankleR: [-.348, .08, .083], footR: [0, -34, 0] }],
  [.2, body([.162, -.12, -.016], -13, [7, -13, -6], [5, -16, -2])],
  [.212, { ankleR: [-.199, .248, .011], footR: [34, -32, -4] }],
  [.25, arms([52, 49, 27, 17, -32, 6], [36, 67, 59, 14, 8, -9])],
  [.304, body([.201, -.05, .009], -16, [-5, -8, -10], [-3, -10, -6])],
  [.319, { ankleR: [-.059, .589, .198], footR: [24, -29, -7], poleR: [-.51, 1.09, .874] }],
  [.355, arms([63, 18, 34, -13, -53, -7], [87, 38, 68, 13, -48, 14])],
  [.38, body([.174, -.055, .025], -14, [-1, -6, -10], [8, -20, -6])],
  [.397, { ankleR: [-.115, .591, .239], footR: [13, -33, -2], poleR: [-.65, .94, .9] }],
  [.476, body([-.049, -.188, .039], -8, [25, 11, 9], [28, -24, 4])],
  [.482, { ankleR: [-.348, .08, .083], footR: [0, -34, 0], poleR: [-.85, .46, .7] }],
  [.506, arms([12, 43, 11, 18, -19, 19], [55, 49, 19, 12, -27, 16])],
  [.538, body([-.123, -.315, .029], -9, [42, 22, 17], [33, -11, 6])],
  [.579, arms([17, 29, 37, 6, 59, 18], [41, 55, 23, 7, 44, 7])],
  [.614, body([-.099, -.273, .022], -4, [29, 14, 9], [14, 0, 5])],
  [.664, arms([48, 19, 47, -12, 76, 7], [59, 21, 53, -10, 78, -3])],
  [.716, body([-.044, -.082, .008], 5, [-10, -3, 0], [-13, 0, 0])],
  [.75, arms([78, 24, 55, -3, 51, -12], [94, 31, 49, 4, 68, -16])],
  [.82, body([-.013, -.102, .02], 7, [-2, -3, -3], [-6, 0, -3])],
  [.87, arms([54, 29, 22, 2, 47], [58, 34, 31, 0, 45])],
  [1, stoneReady],
])

const nightReady = {
  ...feet(.224, -.144, 32, -.208, .22, -11),
  ...body([0, -.119, .03], 15, [6, 10, -1], [3, 0, -1]),
  ...arms([8, 20, 63, -19, 16], [31, 19, 45, -16, 20]),
}

// A slow, off-axis gathering spiral closes around the chest before
// breaking into a very brief symmetrical pulse.
const night = track([
  [0, nightReady],
  [.13, body([-.071, -.157, .089], 24, [12, 22, 8], [12, 9, 4])],
  [.157, arms([-19, 61, 29, 14, -36, 8], [44, 18, 56, -17, 38, -7])],
  [.25, body([.039, -.096, .006], 11, [-8, 16, -6], [-16, -2, -7])],
  [.284, arms([107, 58, 49, 5, -47, 9], [5, 63, 29, -7, 43, 12])],
  [.346, body([.085, -.123, -.055], -9, [-2, -15, -14], [3, -15, -9])],
  [.383, arms([93, 23, 55, -32, -8, -13], [32, 35, 42, -25, 63, 8])],
  [.46, body([.05, -.196, -.028], -12, [16, -18, -11], [22, -29, -5])],
  [.498, arms([58, 26, 94, -53, 24, 5], [29, 24, 64, -45, 44, -9])],
  [.578, body([-.004, -.261, .017], 4, [36, -7, 3], [46, 0, 3])],
  [.598, arms([42, 36, 104, -57, 18, 13], [33, 30, 82, -53, 52, -14])],
  [.632, body([-.029, -.217, .029], 9, [21, 0, 4], [7, 0, 0])],
  [.665, arms([29, 52, 68, -22, 36, 1], [25, 55, 57, -15, 28, -6])],
  [.695, body([-.027, -.077, .019], 7, [-24, 0, -2], [-39, 0, 0])],
  [.711, arms([91, 72, 41, 7, 57, -18], [98, 70, 34, 6, 61, -17])],
  [.76, body([-.012, -.089, -.006], 3, [-16, 0, -3], [-29, 0, -3])],
  [.78, arms([55, 78, 27, 12, 73, 6], [48, 73, 24, 11, 72, 8])],
  [.883, body([.004, -.152, .005], 6, [3, 5, -3], [8, -4, -2])],
  [.904, arms([-6, 42, 16, 13, 33, 14], [-7, 45, 18, 9, 32, 14])],
  [1, nightReady],
])

const windReady = {
  ...feet(.205, -.127, 24, -.219, .153, -18),
  ...body([0, -.105, .013], 9, [4, 12, 0], [0, 0, -1]),
  ...arms([12, 20, 53, -19, 25], [29, 26, 36, -12, 11]),
}

const leap = track([
  [0, windReady],
  [.11, body([-.058, -.167, .043], -13, [14, -16, 10], [8, -4, 5])],
  [.143, arms([42, 41, 32, -20, 18], [-29, 44, 24, 7, -23, 9])],
  [.2, body([-.051, -.279, .027], -32, [27, -27, 14], [10, -10, 8])],
  [.207, arms([56, 21, 38, -24, -24, 14], [-25, 72, 18, 12, -35, 16])],
  [.278, body([-.014, -.143, -.002], -9, [12, 5, 6], [1, 30, 2])],
  [.292, { ankleL: [.205, .08, -.127], ankleR: [-.219, .08, .153], footL: [0, 24, 0], footR: [0, -18, 0] }],
  [.3, body([-.009, -.06, -.005], 3, [6, 14, -2], [-5, 46, -2])],
  [.319, { ankleL: [.183, .214, -.168], ankleR: [-.212, .162, .151], footL: [33, 16, 3], footR: [15, -15, 0] }],
  [.338, arms([58, 70, 26, 11, -23, 12], [41, 56, 15, -3, -34, -4])],
  [.372, body([.007, .258, -.012], 14, [-3, 20, -13], [-7, 57, -9])],
  [.4, { ankleL: [.128, .68, -.26], ankleR: [-.15, .505, .098], footL: [59, 7, 4], footR: [38, -8, -2] }],
  [.42, arms([127, 37, 38, 7, -39, 4], [3, 54, 23, -9, -21, -9])],
  [.463, body([.016, .405, -.021], 15, [-10, 6, -15], [-4, 14, -11])],
  [.489, { ankleL: [.13, .89, -.218], ankleR: [-.154, .568, .076], footL: [73, 11, 2], footR: [37, -13, 0] }],
  [.479, arms([85, 77, 18, 18, -44, -8], [65, 71, 17, -6, -29, 4])],
  [.542, arms([8, 63, 18, 7, -29, -5], [109, 46, 28, -4, -34, 11])],
  [.545, body([.022, .292, -.005], 13, [-2, 4, -4], [0, 30, -6])],
  [.566, { ankleL: [.176, .5, -.19], ankleR: [-.18, .421, .102], footL: [51, 18, 2], footR: [29, -13, -2] }],
  [.603, body([.018, .057, .009], 18, [9, 14, 9], [4, 44, 3])],
  [.611, { ankleL: [.205, .182, -.127], ankleR: [-.219, .172, .153], footL: [23, 24, 0], footR: [18, -18, 0] }],
  [.619, arms([13, 72, 18, 11, -27, -6], [65, 47, 15, -22, -35, 8])],
  [.633, { ankleL: [.205, .08, -.127], ankleR: [-.219, .08, .153], footL: [0, 24, 0], footR: [0, -18, 0] }],
  [.64, body([.024, -.113, .013], 22, [19, 21, 10], [7, 17, 5])],
  [.696, body([.062, -.283, -.006], 27, [33, 29, 13], [12, 3, 4])],
  [.719, arms([-31, 52, 27, 14, 9, 9], [62, 9, 27, -32, 9, 18])],
  [.816, body([.009, -.148, .008], 14, [13, 10, -3], [5, 0, -2])],
  [.86, arms([-8, 36, 21, 17, 11, 11], [31, 19, 43, -19, 16, -4])],
  [.932, body([-.009, -.091, .015], 6, [2, 8, -2], [-1, 0, -2])],
  [1, windReady],
])

// Rotate the *entire* airborne reference frame, including knee poles,
// without sweeping the planted ankles around on take-off or landing.
const turn = track([
  [.292, { root: [0, 0, 0] }], [.346, { root: [0, 35, 0] }],
  [.46, { root: [0, 177, 0] }], [.574, { root: [0, 319, 0] }],
  [.633, { root: [0, 360, 0] }],
])
function gale(t: number): Pose {
  const p = leap(t), yaw = turn(t).root![1]
  const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw))
  for (const j of ['root', 'footL', 'footR'] as const) p[j]![1] += yaw
  for (const j of ['ankleL', 'ankleR', 'poleL', 'poleR'] as const) {
    const [x, y, z] = p[j]!
    p[j] = [x * c + z * s, y, z * c - x * s]
  }
  return p
}

const arcane: Motion[] = [
  {
    id: 'thunder-lance', title: '천뢰의 창', en: 'Thunderlance',
    group: 'arcane', weapon: 'none', duration: 2.38, loop: false,
    sample: thunder, yaw: -35, focus: [.24, 1.14, .30], height: 2.88,
    tags: ['번개', '투척'],
    markers: [
      { at: .12, label: '축적' }, { at: .36, label: '낙뢰' },
      { at: .61, label: '투척' }, { at: .764, label: '회수' },
    ],
    cues: [
      { at: .14, end: .664, kind: 'rune', anchor: 'floor', color: '#82baff', scale: .92 },
      { at: .273, end: .552, kind: 'lightning', anchor: 'gripR', color: '#a1d9ff', scale: 1.15 },
      { at: .36, end: .545, kind: 'spark', anchor: 'gripR', color: '#edfbff', scale: .79 },
      { at: .523, end: .681, kind: 'slash', anchor: 'gripR', color: '#68c9ff', scale: 1.32 },
      { at: .602, end: .773, kind: 'lightning', anchor: 'gripR', color: '#a2e0ff', scale: 1.5 },
      { at: .605, end: .834, kind: 'burst', anchor: 'gripR', color: '#99deff', scale: 1.06 },
    ],
  },
  {
    id: 'ember-volley', title: '연쇄 화염탄', en: 'Ember Volley',
    group: 'arcane', weapon: 'none', duration: 1.98, loop: false,
    sample: embers, yaw: -31, focus: [.26, .962, .32], height: 2.63,
    tags: ['화염', '연속 시전'],
    markers: [
      { at: .08, label: '점화' }, { at: .265, label: '첫 발' },
      { at: .614, label: '두 번째 발' }, { at: .79, label: '회수' },
    ],
    cues: [
      { at: .032, end: .277, kind: 'fire', anchor: 'gripL', scale: .92 },
      { at: .252, end: .486, kind: 'fire', anchor: 'gripL', scale: 1.53 },
      { at: .261, end: .404, kind: 'spark', anchor: 'gripL', color: '#ffce73', scale: .66 },
      { at: .307, end: .627, kind: 'fire', anchor: 'gripR', scale: 1.12 },
      { at: .597, end: .88, kind: 'fire', anchor: 'gripR', scale: 1.75 },
      { at: .613, end: .798, kind: 'burst', anchor: 'gripR', color: '#ffac46', scale: .83 },
    ],
  },
  {
    id: 'frost-bloom', title: '서릿꽃 개화', en: 'Frost Bloom',
    group: 'arcane', weapon: 'none', duration: 2.59, loop: false,
    sample: ice, yaw: -27, focus: [0, .992, .04], height: 2.69,
    tags: ['냉기', '범위 마법'],
    markers: [
      { at: .16, label: '결인' }, { at: .36, label: '응결' },
      { at: .524, label: '빙결' }, { at: .692, label: '개화' },
    ],
    cues: [
      { at: .16, end: .553, kind: 'frost', anchor: 'gripL', scale: .43 },
      { at: .168, end: .545, kind: 'frost', anchor: 'gripR', scale: .43 },
      { at: .325, end: .86, kind: 'rune', anchor: 'floor', color: '#81dafa', scale: 1.14 },
      { at: .515, end: .704, kind: 'burst', anchor: 'floor', color: '#cafaff', scale: .94 },
      { at: .52, end: .935, kind: 'frost', anchor: 'floor', scale: 1.24 },
    ],
  },
  {
    id: 'astral-drift', title: '별빛 부유', en: 'Astral Drift',
    group: 'arcane', weapon: 'none', duration: 4.6, loop: true,
    sample: drift, yaw: -33, focus: [0, 1.14, 0], height: 2.83,
    tags: ['부유', '별빛'],
    markers: [
      { at: 0, label: '부유' }, { at: .25, label: '상승' },
      { at: .5, label: '정점' }, { at: .75, label: '하강' },
    ],
    cues: [
      { at: 0, end: 1, kind: 'rune', anchor: 'floor', color: '#78e0e3', scale: .89 },
      { at: .032, end: .482, kind: 'rune', anchor: 'gripL', color: '#b9fff7', scale: .62 },
      { at: .153, end: .803, kind: 'heal', anchor: 'chest', color: '#83e3e2', scale: .81 },
      { at: .287, end: .426, kind: 'spark', anchor: 'gripL', color: '#a4faff', scale: .49 },
      { at: .458, end: .96, kind: 'rune', anchor: 'gripR', color: '#e4e1ff', scale: .64 },
      { at: .744, end: .886, kind: 'spark', anchor: 'gripR', color: '#e4e1ff', scale: .51 },
    ],
  },
  {
    id: 'fault-stamp', title: '지맥 분쇄', en: 'Faultbreaker',
    group: 'arcane', weapon: 'none', duration: 2.27, loop: false,
    sample: stone, yaw: -29, focus: [0, .927, .037], height: 2.53,
    tags: ['대지', '충격파'],
    markers: [
      { at: .13, label: '디딤' }, { at: .319, label: '축적' },
      { at: .482, label: '진각' }, { at: .716, label: '융기' },
    ],
    cues: [
      { at: .193, end: .603, kind: 'rune', anchor: 'floor', color: '#ffc473', scale: .82 },
      { at: .216, end: .486, kind: 'rune', anchor: 'footR', color: '#ffbc4a', scale: .61 },
      { at: .48, end: .759, kind: 'dust', anchor: 'footR', scale: 1.33 },
      { at: .482, end: .654, kind: 'burst', anchor: 'footR', color: '#ffc874', scale: .98 },
      { at: .643, end: .918, kind: 'burst', anchor: 'floor', color: '#e9a850', scale: 1.36 },
    ],
  },
  {
    id: 'eclipse-heart', title: '일식의 심장', en: 'Heart of the Eclipse',
    group: 'arcane', weapon: 'none', duration: 2.84, loop: false,
    sample: night, yaw: 34, focus: [0, .933, .022], height: 2.52,
    tags: ['암흑', '흡수'],
    markers: [
      { at: .157, label: '개방' }, { at: .383, label: '흡인' },
      { at: .598, label: '압축' }, { at: .695, label: '방출' },
    ],
    cues: [
      { at: .154, end: .739, kind: 'rune', anchor: 'floor', color: '#ac88ff', scale: 1.08 },
      { at: .206, end: .672, kind: 'shadow', anchor: 'chest', color: '#b078ff', scale: 1.08 },
      { at: .515, end: .705, kind: 'spark', anchor: 'chest', color: '#edb0ff', scale: .69 },
      { at: .684, end: .894, kind: 'burst', anchor: 'chest', color: '#e19bff', scale: 1.23 },
      { at: .693, end: .916, kind: 'dust', anchor: 'floor', color: '#9f89ff', scale: 1.1 },
    ],
  },
  {
    id: 'gale-waltz', title: '질풍의 춤', en: 'Gale Waltz',
    group: 'arcane', weapon: 'none', duration: 1.95, loop: false,
    sample: gale, yaw: 28, focus: [0, 1.1, 0], height: 2.81,
    tags: ['바람', '공중 회전'],
    markers: [
      { at: .2, label: '도약 준비' }, { at: .292, label: '도약' },
      { at: .46, label: '선회' }, { at: .633, label: '착지' },
    ],
    cues: [
      { at: .252, end: .471, kind: 'dust', anchor: 'floor', scale: .79 },
      { at: .263, end: .673, kind: 'slash', anchor: 'gripL', color: '#7ef4e5', scale: 1.5 },
      { at: .307, end: .735, kind: 'slash', anchor: 'gripR', color: '#b5fbff', scale: 1.55 },
      { at: .625, end: .863, kind: 'dust', anchor: 'floor', scale: 1.14 },
    ],
  },
]

export default arcane
