import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'
import { L, R, low, wide, front, ready, leftPlant, rightPlant, phrase } from './social'

// Pantomime uses world-space contacts. The grip follows the implied object
// while the hips, shoulders, elbows and line of sight can move independently.
const local = new Vector3(), rotation = new Quaternion(), angles = new Euler(0,0,0,'YXZ')
function unturn([x,y,z]: V, height: number) {
  angles.set(rad(x), rad(y), rad(z))
  local.applyQuaternion(rotation.setFromEuler(angles).invert())
  local.y -= height
}
function contact(p: Pose, side: 'L'|'R', x: number, y: number, z: number, weight = 1) {
  if (weight <= 0) return
  const [a,b,c] = p.move!
  local.set(x-a, y-.96-b, z-c)
  unturn(p.root!, .12)
  unturn(p.spine!, .18)
  unturn(p.chest!, .20)
  const target = p[`upperArm${side}`]!
  target[0] += (local.x - target[0]) * weight
  target[1] += (local.y - target[1]) * weight
  target[2] += (local.z - target[2]) * weight
}
function pair(p: Pose, halfWidth: number, y: number, z: number, weight: number, center = 0) {
  contact(p, 'L', center + halfWidth, y, z, weight)
  contact(p, 'R', center - halfWidth, y, z, weight)
}
function ease(t: number, a: number, b: number) {
  const u = clamp((t - a) / (b - a))
  return u*u*(3-2*u)
}
function hold(t: number, inStart: number, start: number, end: number, outEnd: number) {
  return ease(t,inStart,start) * (1 - ease(t,end,outEnd))
}
function route(keys: [number,V][]) {
  const path = track(keys.map(([t, move]) => [t,{move}]))
  return (t: number) => path(t).move!
}
function hands(x: number, y: number, z: number, pole = low, roll = 0): Pose {
  return { ...L(x,y,z,pole,roll), ...R(x,y,z,pole,roll) }
}

// Tuck the elbows and pronate the wrists around a horizontal rail.
const overhand: V = [.103,-.67,.13]

// A T-handle on a 41 cm arm. Tension builds twice before the latch releases.
const leverStep: Pose = { ankleL: [.219,.08,.236], footL: [0,15,0] }
const handleAngle = route([
  [.239,[1.03,0,0]], [.31,[.982,0,0]], [.354,[1.009,0,0]],
  [.422,[.778,0,0]], [.52,[.03,0,0]], [.608,[-1.08,0,0]],
  [.651,[-1.026,0,0]], [.701,[-1.05,0,0]],
])
const lever = phrase([
  [.067, { move: [-.062,-.061,-.018], root: [3,0,3], spine: [-3,-6,0],
    chest: [-4,-4,-2], head: [-12,8,1], ...leftPlant, ...R(.331,-.389,.314) }],
  [.142, { move: [-.05,-.079,.032], ankleL: [.217,.181,.12], footL: [-7,15,0],
    head: [-16,6,0], ...L(.308,-.119,.422,wide,-34), ...R(.232,.054,.458,wide,-46) }],
  [.205, { ...leverStep, move: [.018,-.077,.064], root: [2,-3,0], spine: [1,0,0],
    chest: [-4,1,0], ...hands(.163,.188,.463,overhand,-76) }],
  [.239, { move: [.027,-.055,.082], head: [-14,1,0], neck: [-6,0,0] }],
  [.31, { move: [.018,-.112,.037], root: [2,-1,0], spine: [1,-1,0], chest: [-2,0,-2],
    head: [-12,2,-3], ...hands(.119,.221,.476,overhand,-85) }],
  [.354, { move: [.008,-.075,.062], root: [3,-1,0], chest: [-5,2,0], head: [-9,0,0] }],
  [.422, { move: [-.017,-.141,.021], root: [1,0,1], spine: [0,3,1],
    chest: [-3,2,1], head: [-12,-3,-3], ...hands(.14,.158,.39,overhand,-81) }],
  [.52, { move: [-.04,-.191,-.065], root: [8,2,0], spine: [6,1,0], chest: [-6,0,0],
    neck: [3,0,0], head: [15,-4,0], ...hands(.145,-.06,.373,overhand,-84) }],
  [.608, { move: [-.009,-.309,-.048], root: [17,-2,1], spine: [11,-3,1], chest: [4,-4,1],
    neck: [4,0,0], head: [10,7,3], ...hands(.154,-.337,.327,overhand,-79) }],
  [.651, { move: [-.019,-.264,-.027], root: [14,0,1], spine: [9,-2,0], chest: [1,-3,0],
    head: [3,6,2] }],
  [.708, { move: [-.028,-.236,.004], ...hands(.173,-.348,.36,overhand,-76) }],
  [.79, { move: [-.061,-.12,.039], root: [6,3,3], spine: [3,3,-2], chest: [-1,3,-2],
    neck: [-4,0,0], head: [-11,-5,1], ...leverStep,
    ...L(.435,-.418,.258), ...R(.424,-.351,.318) }],
  [.867, { move: [-.076,-.068,.022], ankleL: [.205,.162,.122], footL: [11,15,0],
    head: [-9,-6,0], ...L(.337,-.573,.099), ...R(.393,-.512,.155) }],
  [.929, { ...leftPlant, move: [-.031,-.05,0] }],
], ready, (p,t) => {
  const angle = handleAngle(t)[0]
  pair(p,.123,1.32+.41*Math.sin(angle),.736-.41*Math.cos(angle),hold(t,.143,.239,.708,.807))
})

// Both handles of a heavy coffer share the same Y and Z throughout. The knees
// start extending before the load breaks contact and bend again at set-down.
const broad: Pose = {
  ...ready, move: [0,-.043,0], ankleL: [.235,.08,.004], ankleR: [-.235,.08,.004],
  footL: [0,24,0], footR: [0,-24,0], poleL: [.604,.54,.91], poleR: [-.604,.54,.91],
}
const liftRest: Pose = {
  ...broad, ankleL: [.189,.08,.004], ankleR: [-.189,.08,.004],
  footL: [0,10,0], footR: [0,-10,0], poleL: [.225,.54,.91], poleR: [-.225,.54,.91],
}
const loadPath = route([
  [.205,[0,.345,.433]], [.309,[0,.345,.433]], [.409,[.01,.62,.438]],
  [.516,[.025,.997,.399]], [.58,[.019,.953,.407]], [.642,[-.021,.982,.397]],
  [.725,[-.012,.702,.429]], [.812,[0,.345,.433]], [.855,[0,.345,.433]],
])
const carryPole: V = [.37,-.32,-.51]
const coffer = phrase([
  [.056, { move: [-.022,-.079,-.017], root: [7,-4,0], spine: [6,-2,0],
    chest: [4,-2,0], neck: [8,0,0], head: [16,6,0], ...hands(.441,-.463,.207) }],
  [.132, { move: [-.009,-.339,-.111], root: [19,-1,0], spine: [14,-2,0],
    chest: [8,0,0], neck: [5,0,0], head: [12,0,0], ...hands(.457,-.38,.354,carryPole,15) }],
  [.205, { move: [0,-.49,-.134], root: [23,0,0], spine: [17,0,0],
    chest: [9,0,0], neck: [-2,0,0], head: [6,-4,-3], ...hands(.336,-.244,.491,carryPole,22) }],
  [.261, { move: [0,-.515,-.13], root: [24,0,0], spine: [18,0,0],
    chest: [8,2,2], neck: [-7,0,0], head: [-4,6,2] }],
  [.309, { move: [.014,-.49,-.132], root: [23,1,0], spine: [17,0,1],
    chest: [7,-2,1], neck: [-10,0,0], head: [-9,-4,-3] }],
  [.409, { move: [.022,-.321,-.07], root: [16,1,-1], spine: [10,0,1], chest: [3,1,2],
    neck: [-8,0,0], head: [-8,-3,1], ...hands(.324,-.306,.433,carryPole,41) }],
  [.516, { move: [.022,-.063,.024], root: [3,1,-1], spine: [-3,2,1], chest: [-5,2,1],
    neck: [-2,0,0], head: [-3,-4,3], ...hands(.308,-.343,.4,carryPole,58) }],
  [.58, { move: [.016,-.115,-.01], root: [6,0,0], spine: [2,1,0], chest: [-4,1,0],
    neck: [4,0,0], head: [12,-5,0] }],
  [.642, { move: [-.029,-.089,.018], root: [3,-2,2], spine: [-1,-2,-2], chest: [-5,-1,-2],
    head: [14,6,-3], ...hands(.319,-.325,.401,carryPole,57) }],
  [.725, { move: [-.024,-.269,-.071], root: [14,-2,1], spine: [10,-1,-1],
    chest: [4,-1,0], neck: [4,0,0], head: [9,5,0], ...hands(.324,-.31,.446,carryPole,37) }],
  [.812, { move: [0,-.481,-.131], root: [23,0,0], spine: [17,0,0], chest: [8,0,0],
    neck: [-3,0,0], head: [5,0,0], ...hands(.335,-.27,.48,carryPole,21) }],
  [.845, { move: [0,-.506,-.139], chest: [10,-1,0], head: [8,0,0] }],
  [.877, { move: [0,-.471,-.132], root: [22,0,0], spine: [16,0,0], chest: [8,0,0],
    ...hands(.499,-.18,.414,carryPole,19) }],
  [.935, { move: [0,-.247,-.085], root: [13,1,0], spine: [8,2,0], chest: [1,2,0],
    neck: [4,0,0], head: [15,-6,0], ...hands(.491,-.392,.238,low,11) }],
], liftRest, (p,t) => {
  const [x,y,z] = loadPath(t)
  pair(p,.352,y,z,hold(t,.126,.205,.846,.891),x)
})

// Two gate leaves swing on fixed hinges; pressing harder compresses the
// elbows until the doors start to move.
const gateStep: Pose = { ankleL: [.202,.08,.381], footL: [0,7,0] }
const gate = phrase([
  [.079, { move: [-.08,-.102,-.019], root: [7,-7,4], spine: [4,-4,-3],
    chest: [0,-5,-3], head: [4,13,-3], ...leftPlant, ...hands(.435,-.225,.301,wide,-24) }],
  [.161, { move: [-.05,-.087,.094], ankleL: [.235,.175,.185], footL: [-11,8,0],
    root: [5,-5,1], spine: [1,2,0], chest: [-4,3,0], head: [0,1,0],
    ...hands(.292,-.049,.392,wide,-45) }],
  [.231, { move: [.021,-.111,.126], ...gateStep, root: [7,0,0], spine: [3,1,0], chest: [0,1,0],
    head: [-8,-2,0], ...hands(.221,-.067,.336,wide,-69) }],
  [.312, { move: [.039,-.178,.095], root: [12,0,-2], spine: [7,-2,1], chest: [4,-1,2],
    neck: [2,0,0], head: [10,6,3] }],
  [.392, { move: [-.027,-.211,.047], root: [13,-3,1], spine: [9,-3,0], chest: [4,-2,-2],
    head: [5,5,-3], ...hands(.243,-.016,.368,wide,-67) }],
  [.479, { move: [.023,-.164,.149], root: [10,0,0], spine: [6,3,0], chest: [3,2,0],
    neck: [-6,0,0], head: [-6,-5,2] }],
  [.593, { move: [.067,-.121,.264], root: [9,1,-2], spine: [5,2,0], chest: [-2,1,1],
    neck: [-4,0,0], head: [-9,-6,1], ...hands(.422,-.14,.409,wide,-53) }],
  [.669, { move: [.073,-.101,.293], root: [7,0,-2], spine: [4,0,1], chest: [-4,0,2],
    neck: [-2,0,0], head: [-5,0,0], ...hands(.493,-.137,.411,wide,-35) }],
  [.744, { move: [.032,-.132,.22], root: [6,-3,0], spine: [3,-4,0], chest: [-2,-4,1],
    head: [1,19,2], ...hands(.661,-.231,.294,wide,-14) }],
  [.808, { move: [-.021,-.111,.11], ...gateStep, root: [3,1,1], spine: [0,3,0],
    chest: [-3,4,0], head: [1,-22,-2], ...hands(.497,-.439,.217) }],
  [.885, { move: [-.093,-.086,.051], ankleL: [.24,.176,.181], footL: [9,13,0],
    head: [-2,-14,0] }],
  [.948, { move: [-.036,-.061,.006], ...leftPlant, ...hands(.363,-.564,.098) }],
], ready, (p,t) => {
  const angle = .758 * ease(t,.392,.669)
  pair(p,.849-.631*Math.cos(angle),1.301,.488+.631*Math.sin(angle),hold(t,.151,.231,.669,.751))
})

const trailBack: V = [.79,-.07,-.363]
const searchRest: Pose = {
  ...broad, ankleR: [-.279,.08,.019], footR: [0,-32,0], poleR: [-1.22,.525,.69],
}
const pickup = phrase([
  [.066, { move: [-.033,-.066,-.021], root: [5,-4,1], spine: [4,-4,0],
    chest: [4,-3,0], neck: [9,1,0], head: [22,4,-5], ...R(.45,-.477,.282,low,-5) }],
  [.112, { ...R(.28,-.281,.393,wide,-12) }],
  [.152, { move: [-.064,-.248,-.088], root: [18,1,4], spine: [13,3,0],
    chest: [7,5,-2], head: [18,-13,-7], ...L(.527,-.412,-.095,trailBack),
    ...R(.097,-.316,.432,low,-11) }],
  [.23, { move: [-.041,-.436,-.17], root: [32,4,2], spine: [21,4,1],
    chest: [10,6,3], neck: [-3,-5,0], head: [8,-16,-4],
    ...L(.612,-.289,-.269,trailBack,13), ...R(.171,-.154,.524,low,-28) }],
  [.286, { move: [-.021,-.513,-.203], root: [39,4,1], spine: [28,4,1],
    chest: [13,6,2], neck: [-7,-5,0], head: [0,-14,1],
    ...L(.558,-.218,-.404,trailBack,24), ...R(.154,-.042,.547,low,-23) }],
  [.327, { move: [-.019,-.521,-.206], root: [40,4,1], spine: [28,4,1], chest: [14,7,2],
    head: [-3,-14,2], ...R(.151,-.047,.551,low,-2) }],
  [.407, { move: [-.028,-.348,-.127], root: [22,4,3], spine: [15,7,2], chest: [4,6,3],
    neck: [6,-7,0], head: [12,-17,-3], ...L(.56,-.397,-.123,trailBack,12),
    ...R(.085,-.214,.424,front,37) }],
  [.508, { move: [.038,-.07,-.023], root: [6,3,-1], spine: [1,4,2], chest: [-4,5,3],
    head: [16,-17,-6], ...L(.39,-.529,.042), ...R(.106,-.09,.367,wide,64) }],
  [.593, { move: [.063,-.044,.023], root: [0,-4,-3], spine: [-4,-5,3],
    chest: [-5,-7,5], neck: [7,-4,0], head: [10,6,7],
    ...L(.263,-.403,.096,wide,10), ...R(.123,.097,.367,wide,54) }],
  [.669, { move: [.045,-.054,.006], chest: [-1,4,2], neck: [5,1,0], head: [4,-7,-8],
    ...R(.057,.089,.367,wide,19) }],
  [.755, { move: [.01,-.088,-.02], root: [5,2,0], spine: [5,4,2], chest: [1,8,3],
    neck: [8,-7,0], head: [16,-19,-4], ...R(.169,-.267,.273,wide,32) }],
  [.816, { ...R(.206,-.404,.14,wide,17), ...L(.283,-.427,.086,wide,10),
    head: [13,-18,-2] }],
  [.865, { ...R(.206,-.404,.14,wide,11), move: [.013,-.071,-.012], neck: [1,-3,0], head: [5,-7,0] }],
  [.927, { ...R(.379,-.456,.187), ...L(.361,-.524,.124) }],
], searchRest, (p,t) => {
  contact(p,'R',-.105,.074,.437,hold(t,.228,.286,.327,.401))
})

const campRest: Pose = {
  ...ready, ankleL: [.296,.08,.018], footL: [0,29,0], poleL: [1.1,.55,.8],
}
const campToe: Pose = { ankleR: [-.201,.1948,-.66], footR: [59,-6,0] }
const reachOver: V = [.31,-.12,-.46]
const tinder = L(.142,-.164,.465,low,32)
const striker = R(.226,-.138,.394,low,-14)
const flint = route([
  [.294,[-.291,.529,.289]], [.356,[-.077,.348,.373]], [.378,[-.123,.328,.468]],
  [.426,[-.305,.559,.277]], [.486,[-.076,.347,.377]], [.508,[-.13,.323,.471]],
  [.568,[-.328,.612,.285]], [.63,[-.077,.345,.379]], [.651,[-.151,.299,.487]],
  [.711,[-.321,.522,.309]],
])
const campfire = phrase([
  [.067, { move: [.097,-.089,-.04], root: [8,6,-4], spine: [6,5,1], chest: [1,4,1],
    neck: [7,0,0], head: [15,-14,-3], ...rightPlant, ...hands(.278,-.422,.169,wide,15) }],
  [.139, { move: [.078,-.206,-.161], root: [14,5,-3], spine: [10,5,1], chest: [4,3,0],
    ankleR: [-.218,.266,-.317], footR: [32,-8,0], head: [18,-13,-4],
    ...R(.183,-.233,.228,wide,13), ...L(.195,-.226,.259,wide,36) }],
  [.211, { move: [.026,-.386,-.25], ...campToe, root: [23,3,0], spine: [15,2,2], chest: [6,2,2],
    neck: [4,-2,0], head: [16,-9,-2], ...L(.18,.036,.511,reachOver,47), ...R(.304,-.18,.309,wide,6) }],
  [.294, { move: [-.002,-.42,-.266], root: [37,1,0], spine: [25,0,-1], chest: [12,0,-2],
    neck: [-5,-2,0], head: [6,-4,3], ...tinder, ...striker }],
  [.356, { move: [-.006,-.422,-.264], root: [39,2,0], spine: [26,2,0], chest: [14,4,1],
    neck: [-8,-3,0], head: [1,-8,0] }],
  [.426, { move: [-.016,-.42,-.27], root: [36,1,0], spine: [23,-1,-1], chest: [10,-4,-4],
    neck: [-5,2,0], head: [8,2,2] }],
  [.486, { move: [-.007,-.422,-.263], root: [39,2,0], spine: [26,2,0], chest: [14,5,2],
    neck: [-7,-2,0], head: [1,-8,-1] }],
  [.568, { move: [-.018,-.42,-.269], root: [35,1,0], spine: [22,-3,-1], chest: [10,-8,-4],
    neck: [-3,3,0], head: [9,6,3], ...R(.227,-.119,.329,wide,-29) }],
  [.63, { move: [-.004,-.422,-.264], root: [40,2,0], spine: [27,3,0], chest: [15,6,3],
    neck: [-8,-6,0], head: [-2,-8,-2], ...striker, ...tinder }],
  [.711, { move: [-.014,-.42,-.271], root: [37,1,0], spine: [23,-1,0], chest: [11,-2,-1],
    neck: [-3,0,0], head: [6,-2,5], ...R(.311,-.167,.381,low,8) }],
  [.774, { move: [.02,-.405,-.261], root: [23,3,-1], spine: [16,1,0], chest: [5,2,2],
    neck: [7,0,0], head: [13,-4,1], ...L(.18,.036,.511,reachOver,24), ...R(.435,-.315,.21) }],
  [.838, { move: [.081,-.25,-.154], ...campToe, root: [17,4,-3], spine: [9,2,2],
    chest: [1,0,2], head: [11,-7,-2], ...L(.16,-.278,.369,low,9), ...R(.423,-.44,.185) }],
  [.911, { move: [.106,-.115,-.047], ankleR: [-.191,.221,-.302], footR: [24,-8,0],
    root: [8,2,-3], spine: [3,1,1], chest: [0,0,2], head: [16,-3,0] }],
  [.959, { move: [.055,-.064,-.011], ...rightPlant }],
], campRest, (p,t) => {
  const [x,y,z] = flint(t)
  contact(p,'L',.018,.264,.371,hold(t,.213,.294,.711,.775))
  contact(p,'R',x,y,z,hold(t,.244,.294,.711,.769))
})

// Two alternating rubbing passes, a long reach into the warmth and a breath
// over the cupped hands. The lower palm stays under the upper one.
const rub = (x: number, y: number): Pose => ({
  ...L(x,y-.069,.351,wide,78), ...R(x,y+.069,.352,wide,-31),
})
const fireRest: Pose = {
  ...broad, move: [0,-.153,-.035], root: [9,0,0], spine: [6,0,0],
  chest: [3,0,0], neck: [5,0,0], head: [10,0,0], ...rub(.072,-.187),
}
const warmth = phrase([
  [.054, { move: [-.021,-.139,-.028], chest: [1,-5,-3], head: [8,6,-4], ...rub(-.072,-.164) }],
  [.112, { move: [.019,-.151,-.032], chest: [5,3,2], head: [11,-4,-2], ...rub(.084,-.181) }],
  [.164, { move: [-.018,-.133,-.023], chest: [0,-4,-4], head: [7,5,-3], ...rub(-.081,-.152) }],
  [.228, { move: [.022,-.156,-.035], chest: [5,5,3], head: [12,-7,1], ...rub(.075,-.181) }],
  [.303, { move: [.046,-.135,-.031], root: [8,3,-2], spine: [3,2,2],
    chest: [1,4,2], head: [14,-7,5], ...hands(.212,-.215,.378,low,-28) }],
  [.407, { move: [.05,-.204,-.078], root: [15,2,-2], spine: [12,3,1], chest: [3,5,2],
    neck: [1,-4,0], head: [7,-9,3], ...L(.245,-.247,.492,low,-46), ...R(.127,-.271,.537,low,-42) }],
  [.501, { move: [.012,-.217,-.086], root: [17,-1,-1], spine: [14,0,0], chest: [4,-2,0],
    neck: [-1,0,0], head: [4,4,-1], ...L(.163,-.277,.531,low,-42), ...R(.217,-.225,.497,low,-38) }],
  [.589, { move: [-.042,-.191,-.062], root: [14,-4,2], spine: [9,-3,-1], chest: [2,-6,-4],
    neck: [3,3,0], head: [10,11,-5], ...L(.189,-.235,.512,low,-36), ...R(.283,-.264,.495,low,-39) }],
  [.668, { move: [-.051,-.165,-.047], root: [9,-4,2], spine: [7,-2,0], chest: [1,-3,-2],
    head: [10,8,-3], ...hands(.245,-.227,.412,low,23) }],
  [.767, { move: [-.014,-.108,-.018], root: [6,-1,0], spine: [3,0,0], chest: [1,0,1],
    neck: [9,0,0], head: [11,1,3], ...hands(.073,.008,.274,wide,64) }],
  [.828, { move: [.01,-.13,-.024], root: [9,1,0], spine: [5,1,0], chest: [4,2,1],
    neck: [12,0,0], head: [16,-5,2], ...hands(.073,.024,.261,wide,67) }],
  [.878, { move: [.021,-.12,-.02], chest: [1,2,0], neck: [7,0,0], head: [9,-4,1],
    ...L(.103,-.118,.322,wide,73), ...R(.098,-.027,.331,wide,14) }],
  [.938, { move: [-.014,-.143,-.033], chest: [3,-3,-2], head: [10,3,0], ...rub(-.074,-.175) }],
], fireRest)

// The ladder is on the Z=.431 plane with 28 cm rung spacing. Each hand
// moves out and back round the next rung. The sole rests 8 cm below the ankle.
const first: Pose = { ankleL: [.165,.36,.297], footL: [0,15,0] }
const second: Pose = { ankleR: [-.165,.64,.297], footR: [0,-15,0] }
const third: Pose = { ankleL: [.165,.92,.297], footL: [0,15,0] }
const rungR = route([
  [.131,[-.201,1.40,.431]], [.243,[-.201,1.40,.431]], [.286,[-.322,1.654,.365]],
  [.346,[-.201,1.96,.431]], [.705,[-.201,1.96,.431]], [.755,[-.328,1.686,.372]],
  [.799,[-.201,1.40,.431]],
])
const rungL = route([
  [.148,[.201,1.68,.431]], [.35,[.201,1.68,.431]], [.389,[.324,1.962,.37]],
  [.432,[.201,2.24,.431]], [.61,[.201,2.24,.431]], [.652,[.315,1.987,.365]],
  [.698,[.201,1.68,.431]],
])
const ladder = phrase([
  [.057, { move: [.012,-.053,.023], root: [3,0,0], neck: [-9,0,0], head: [-16,-4,2],
    ...hands(.333,-.195,.328,wide,-34) }],
  [.131, { move: [-.044,-.079,.053], root: [3,-1,1], spine: [2,-3,0], chest: [-2,-2,-1],
    head: [-15,8,3], ...L(.209,.234,.364,overhand,-76), ...R(.218,-.041,.332,overhand,-79), ...leftPlant }],
  [.196, { move: [-.074,-.12,.076], ankleL: [.196,.288,.113], footL: [6,6,0],
    root: [5,-3,4], spine: [3,-2,0], chest: [-2,-1,-5], head: [-12,7,5] }],
  [.243, { move: [-.003,-.083,.111], ...first, root: [4,-5,2], spine: [2,1,-2],
    chest: [-2,5,-3], neck: [-8,0,0], head: [-15,-6,-2] }],
  [.276, { move: [.049,-.048,.129], ...rightPlant, root: [3,-4,0], chest: [-1,7,3] }],
  [.317, { move: [.076,.068,.12], ankleR: [-.179,.323,.103], footR: [17,-8,0],
    root: [6,0,-3], spine: [1,4,1], chest: [-2,2,5], head: [-12,-7,-3],
    ...L(.208,.069,.319,overhand,-79), ...R(.237,.339,.31,overhand,-81) }],
  [.369, { move: [.054,.171,.124], ankleR: [-.187,.618,.193], footR: [6,-4,0],
    root: [3,3,-1], spine: [2,1,0], chest: [-3,-3,0], head: [-17,1,2] }],
  [.403, { move: [.019,.213,.124], ...second, root: [2,4,1], spine: [1,-3,0], chest: [-3,-5,-4],
    head: [-16,8,3] }],
  [.424, { ...first }],
  [.468, { move: [-.067,.334,.121], ankleL: [.185,.681,.147], footL: [13,5,0],
    root: [4,-1,3], spine: [2,-3,-2], chest: [-2,-3,-4], neck: [-6,0,0], head: [-11,9,1],
    ...L(.21,.312,.326,overhand,-79), ...R(.206,.049,.32,overhand,-81) }],
  [.514, { move: [-.024,.437,.129], ...third, root: [2,0,0], spine: [0,0,0],
    chest: [-4,-3,-2], neck: [-3,-9,0], head: [-3,-26,-4] }],
  [.563, { move: [-.019,.477,.149], root: [3,0,0], spine: [-1,1,0],
    chest: [-2,-4,-2], neck: [5,-12,0], head: [8,-34,-6] }],
  [.599, { move: [-.038,.45,.128], ...third, neck: [8,-6,0], head: [14,-21,-2] }],
  [.647, { move: [-.058,.342,.114], ankleL: [.193,.656,.165], footL: [9,4,0],
    root: [4,-1,3], spine: [1,-2,-2], chest: [-1,-2,-4], neck: [8,3,0], head: [17,6,4] }],
  [.691, { move: [.015,.219,.126], ...first, ...second, root: [4,3,1], spine: [1,1,-2],
    chest: [-2,2,-2], head: [15,-7,-2] }],
  [.746, { move: [.069,.095,.115], ankleR: [-.184,.353,.119], footR: [13,-5,0],
    root: [6,2,-3], spine: [1,2,0], chest: [-2,4,4], head: [17,-14,-5] }],
  [.808, { move: [.008,-.091,.093], ...rightPlant, root: [5,-2,0], spine: [2,0,0],
    chest: [-1,4,3], head: [13,-2,1], ...L(.229,.241,.351,overhand,-81), ...R(.209,.012,.331,overhand,-77) }],
  [.83, { ...first }],
  [.877, { move: [-.072,-.111,.043], ankleL: [.194,.245,.125], footL: [7,8,0],
    root: [4,-4,3], spine: [3,-3,-2], chest: [0,-4,-2], neck: [4,0,0], head: [8,11,3],
    ...hands(.333,-.133,.342,wide,-12) }],
  [.927, { move: [-.03,-.066,.014], ...leftPlant, neck: [-4,0,0], head: [-5,2,0],
    ...hands(.422,-.433,.193) }],
], ready, (p,t) => {
  const [x,y,z] = rungR(t), [a,b,c] = rungL(t)
  contact(p,'R',x,y,z,hold(t,.055,.131,.827,.902))
  contact(p,'L',a,b,c,hold(t,.072,.148,.855,.947))
  // Open the hips on the ladder so the lifted knee clears the rung above.
  const splay = hold(t,.099,.204,.827,.953)
  const [u,v,w] = p.move!
  const spread = .185 + .64*splay
  p.poleL = [u+spread,.96+v,w+1-.64*splay]
  p.poleR = [u-spread,.96+v,w+1-.64*splay]
})

const tradeStep: Pose = { ankleR: [-.224,.08,.216], footR: [0,-8,0] }
const barter = phrase([
  [.073, { move: [.045,-.059,-.009], root: [4,3,-2], spine: [3,3,2], chest: [1,5,2],
    neck: [5,-9,0], head: [13,-19,-4], ...R(.241,-.406,.123,wide,8), ...L(.461,-.431,.2) }],
  [.127, { move: [.081,-.08,.016], ...rightPlant, head: [8,-18,-1], ...R(.23,-.397,.14,wide,20) }],
  [.196, { move: [.039,-.061,.038], ankleR: [-.225,.162,.107], footR: [-5,-8,0],
    root: [2,4,0], spine: [0,4,0], chest: [-2,6,1], neck: [2,-5,0], head: [5,-14,0],
    ...R(.054,-.188,.287,wide,58), ...L(.378,-.322,.273,low,28) }],
  [.26, { move: [-.019,-.084,.089], ...tradeStep, root: [6,3,1], spine: [2,3,0], chest: [0,3,0],
    head: [6,-9,-3], ...R(.121,-.078,.414,low,75), ...L(.391,-.387,.212,wide,24) }],
  [.358, { move: [-.066,-.093,.137], root: [8,4,3], spine: [3,3,-1], chest: [-1,4,-3],
    neck: [-4,0,0], head: [-7,-12,-4], ...R(.111,-.081,.502,low,86), ...L(.31,-.36,.219,wide,43) }],
  [.423, { move: [-.056,-.081,.111], chest: [-2,3,-2], head: [-4,-11,-2] }],
  [.507, { move: [-.023,-.072,.091], root: [2,0,0], spine: [0,-2,0], chest: [-5,-4,1],
    neck: [1,0,0], head: [3,9,4], ...R(.177,-.216,.317,wide,32), ...L(.271,-.171,.427,low,69) }],
  [.595, { move: [.023,-.11,.092], root: [8,-3,-1], spine: [5,-2,1], chest: [1,-5,3],
    neck: [4,0,0], head: [8,11,2], ...R(.237,-.361,.127,wide,8), ...L(.185,-.163,.492,low,84) }],
  [.659, { move: [.041,-.087,.086], root: [5,-2,-2], chest: [-1,-4,2],
    neck: [4,0,0], head: [13,13,3] }],
  [.733, { move: [.059,-.064,.056], root: [1,-2,-3], spine: [-3,-2,2], chest: [-4,-5,0],
    neck: [3,0,0], head: [7,16,-6], ...L(.15,.078,.341,wide,54), ...R(.285,-.391,.104,wide,6) }],
  [.806, { move: [.065,-.111,.037], ...tradeStep, root: [9,1,-2], spine: [6,1,2],
    chest: [2,2,1], neck: [5,0,0], head: [14,-2,1],
    ...L(.146,-.193,.293,wide,37), ...R(-.032,-.145,.226,wide,14) }],
  [.882, { move: [.079,-.077,.013], ankleR: [-.211,.149,.115], footR: [9,-11,0],
    root: [2,2,-2], spine: [0,1,0], chest: [-3,1,1], head: [0,-4,0],
    ...L(.212,-.393,.155,wide,14), ...R(.089,-.237,.308,wide,13) }],
  [.94, { move: [.026,-.056,0], ...rightPlant, ...L(.297,-.484,.143), ...R(.348,-.487,.142) }],
], ready, (p,t) => {
  contact(p,'R',-.131,1.238,.628,hold(t,.266,.358,.423,.521))
  contact(p,'L',.207,1.187,.611,hold(t,.486,.595,.659,.736))
})

const daily: Motion[] = [
  {
    id: 'sluice-lever', title: '수문 레버 당기기', en: 'Pull the Sluice Lever',
    group: 'daily', weapon: 'none', duration: 3.17, loop: false, sample: lever, yaw: -56,
    tags: ['손잡이', '장치', '작동', '당기다', '기계', 'switch'],
    markers: [
      { at: .239, label: '손잡이 잡기' }, { at: .354, label: '힘 모으기' },
      { at: .52, label: '당기기' }, { at: .608, label: '걸쇠 고정' },
    ],
    cues: [{ at: .608, end: .698, kind: 'spark', anchor: 'gripR', color: '#e9c98c', scale: .39 }],
  },
  {
    id: 'ironbound-coffer', title: '무거운 궤짝 들기', en: 'Lift an Ironbound Coffer',
    group: 'daily', weapon: 'none', duration: 4.31, loop: false, sample: coffer, yaw: -43,
    tags: ['상자', '짐', '운반', '들어 올리기', '내려놓기', 'heavy', 'chest', 'box'],
    markers: [
      { at: .205, label: '양손 고정' }, { at: .309, label: '들어 올리기' },
      { at: .516, label: '무게 받기' }, { at: .725, label: '내리기' }, { at: .812, label: '바닥에 놓기' },
    ],
  },
  {
    id: 'moonstone-pickup', title: '월장석 줍기', en: 'Pick up a Moonstone',
    group: 'daily', weapon: 'none', duration: 3.29, loop: false, sample: pickup, yaw: 25,
    tags: ['아이템', '보석', '획득', '채집', '살피기', 'loot', 'collect'],
    markers: [
      { at: .066, label: '발견' }, { at: .286, label: '줍기' }, { at: .593, label: '살펴보기' },
      { at: .816, label: '주머니에 넣기' },
    ],
    cues: [
      { at: .292, end: .432, kind: 'spark', anchor: 'gripR', color: '#c8efff', scale: .35 },
      { at: .59, end: .72, kind: 'spark', anchor: 'gripR', color: '#bfe9ff', scale: .32 },
    ],
  },
  {
    id: 'push-castle-gates', title: '성문 밀어 열기', en: 'Push Open the Castle Gates',
    group: 'daily', weapon: 'none', duration: 3.62, loop: false, sample: gate, yaw: -49,
    tags: ['양손', '문 열기', '밀기', '입구', 'door'],
    markers: [
      { at: .231, label: '손 짚기' }, { at: .392, label: '버티기' },
      { at: .479, label: '밀기' }, { at: .669, label: '문 열림' }, { at: .808, label: '주변 살피기' },
    ],
  },
  {
    id: 'kindle-campfire', title: '모닥불 피우기', en: 'Kindle a Campfire',
    group: 'daily', weapon: 'none', duration: 4.93, loop: false, sample: campfire, yaw: -54,
    tags: ['야영', '불붙이기', '부싯돌', '점화', '캠프', 'flint', 'ignite'],
    markers: [
      { at: .294, label: '불쏘시개' }, { at: .356, label: '첫 마찰' }, { at: .486, label: '불꽃' },
      { at: .63, label: '불붙이기' }, { at: .774, label: '물러서기' },
    ],
    cues: [
      { at: .356, end: .429, kind: 'spark', anchor: 'gripL', color: '#ffba65', scale: .36 },
      { at: .486, end: .548, kind: 'spark', anchor: 'gripL', color: '#ffa64e', scale: .44 },
      { at: .63, end: .707, kind: 'spark', anchor: 'gripL', color: '#ffcb69', scale: .55 },
      { at: .633, end: .736, kind: 'fire', anchor: 'gripL', color: '#ff9339', scale: .54 },
    ],
  },
  {
    id: 'hearthside-warmth', title: '화롯가 손 녹이기', en: 'Warm Hands by the Hearth',
    group: 'daily', weapon: 'none', duration: 3.79, loop: true, sample: warmth, yaw: 37,
    tags: ['야영', '추위', '손 비비기', '입김', '휴식', '모닥불', 'cold', 'rest'],
    markers: [
      { at: .054, label: '손 비비기' }, { at: .407, label: '손 내밀기' },
      { at: .589, label: '불 쬐기' }, { at: .828, label: '입김 불기' },
    ],
  },
  {
    id: 'lookout-ladder', title: '망루 사다리 오르내리기', en: 'Climb the Lookout Ladder',
    group: 'daily', weapon: 'none', duration: 5.92, loop: false, sample: ladder,
    yaw: -49, focus: [0,1.21,.15], height: 2.84,
    tags: ['등반', '올라가기', '내려오기', '정찰', 'climbing', 'descend'],
    markers: [
      { at: .148, label: '가로대 잡기' }, { at: .243, label: '첫 단' }, { at: .403, label: '둘째 단' },
      { at: .514, label: '셋째 단' }, { at: .563, label: '정찰' }, { at: .647, label: '내려오기' },
      { at: .927, label: '착지' },
    ],
  },
  {
    id: 'market-barter', title: '장터의 물물교환', en: 'Barter at the Market',
    group: 'daily', weapon: 'none', duration: 4.06, loop: false, sample: barter, yaw: -49,
    tags: ['거래', '건네기', '받기', '상점', '교역', '주고받기', 'trade', 'offer', 'receive'],
    markers: [
      { at: .127, label: '꺼내기' }, { at: .358, label: '건네기' }, { at: .595, label: '받기' },
      { at: .733, label: '확인' }, { at: .806, label: '답례' },
    ],
  },
]

export { contact, hold, hands }
export default daily
