import { rad } from '../pose'
import { L, R, front, low, wide, phrase, ready } from './social'
import { contact, hands, hold } from './daily'
import type { Motion, Pose, V } from '../types'

// Three shared junction poses. The transition clips can be sequenced directly
// with either breathing loop and with each other in both directions.
const stand: Pose = {
  ...ready, poleL: [.245,.63,.97], poleR: [-.245,.63,.97],
}
const tucked: Pose = {
  ankleR: [-.02,.08,-.076], footR: [0,78,0], poleR: [-.94,.291,.106],
}
const folded: Pose = {
  ...tucked, ankleL: [-.05,.08,.157], footL: [0,-75,0], poleL: [.94,.332,.13],
}
const seat: Pose = {
  ...folded, move: [0,-.855,-.365], root: [-4,0,0], spine: [5,0,0], chest: [-3,0,0],
  neck: [2,0,0], head: [3,0,0],
  ...L(.376,-.316,.258,wide,60), ...R(.383,-.307,.231,wide,58),
}
const outstretched: Pose = {
  ankleL: [.221,.08,.495], ankleR: [-.229,.08,.438],
  footL: [-57,23,0], footR: [-53,-24,0],
  poleL: [.41,1.04,.063], poleR: [-.57,.96,.033],
}
const bed: Pose = {
  ...outstretched, move: [0,-.827,-.365], root: [-86,0,0], spine: [-3,0,0], chest: [-3,0,0],
  neck: [-2,0,0], head: [5,0,0], ...L(.524,-.528,-.09,wide,34), ...R(-.031,-.212,.204,front,16),
}
type Place = (p: Pose, t: number) => void
function movement(from: Pose, keys: [number,Pose][], to: Pose, place?: Place) {
  return phrase([[0,from], ...keys], to, (p,t) => {
    // Ankle keys encode lift above a flat boot. Pivot around the heel as
    // the toes tilt upwards instead of clipping the rear edge into the floor.
    for (const side of ['L','R'] as const) {
      const pitch = rad(p[`foot${side}`]![0])
      p[`ankle${side}`]![1] += .08 * (Math.cos(pitch) - 1) - .072 * Math.sin(pitch)
    }
    place?.(p,t)
  })
}
const squat: Pose = {
  ankleL: [.165,.08,0], ankleR: [-.165,.08,0],
  footL: [0,11,0], footR: [0,-11,0],
  poleL: [.61,.62,.65], poleR: [-.61,.62,.65],
}
const firstFold: Pose = {
  ...tucked, ankleL: [.244,.23,.114], footL: [-6,9,0], poleL: [.723,.58,.42],
}
const bracePole: V = [.67,-.1,-.36]
const settle = movement(stand, [
  [.082, { move: [-.041,-.072,-.023], root: [5,-5,2], spine: [3,-3,0],
    chest: [1,-3,-2], neck: [7,0,0], head: [15,15,2], ...hands(.414,-.52,.17) }],
  [.203, { move: [.015,-.23,-.104], root: [14,2,-1], spine: [11,2,0],
    chest: [4,2,1], neck: [-3,0,0], head: [4,-8,-3],
    ...R(.531,-.33,.191), ...L(.426,-.195,.419) }],
  [.351, { ...squat, move: [.018,-.522,-.193], root: [18,3,-1], spine: [10,3,0],
    chest: [4,4,1], neck: [-8,0,0], head: [1,-16,-3],
    ...L(.503,-.012,.425,wide), ...R(.502,-.402,-.241,bracePole) }],
  [.45, { ...squat, move: [-.021,-.714,-.309], root: [6,4,2], spine: [6,4,1],
    chest: [4,4,2], head: [6,-19,-6], ...R(.411,-.472,-.309,bracePole,24) }],
  [.529, { move: [-.021,-.827,-.367], root: [-9,2,1], spine: [0,5,1],
    chest: [-4,3,1], neck: [6,-2,0], head: [12,-11,0],
    ankleL: [.165,.08,0], footL: [0,11,0],
    ankleR: [-.096,.17,-.078], footR: [-7,41,0], poleR: [-.85,.469,.29],
    ...L(.616,.056,.329,bracePole,26), ...R(.421,-.558,-.119,bracePole,32) }],
  [.635, { ...firstFold, move: [-.017,-.837,-.368], root: [-9,2,1], spine: [-1,2,0],
    chest: [-1,1,0], neck: [7,1,0], head: [16,-5,1], ...L(.64,.087,.285,bracePole,32) }],
  [.728, { ankleL: [.111,.255,.14], footL: [-12,-43,0], poleL: [.86,.437,.265],
    move: [-.005,-.834,-.364], root: [-7,-1,0], spine: [3,-1,0], chest: [2,-2,1],
    head: [16,8,3], ...L(.551,-.088,.312,wide,35) }],
  [.816, { ...folded, move: [0,-.846,-.365], root: [-3,-1,0], spine: [8,-2,0],
    chest: [6,-2,0], neck: [5,0,0], head: [10,10,3],
    ...R(.488,-.359,.107,wide,27), ...L(.399,-.281,.226,wide,51) }],
  [.908, { move: [0,-.852,-.365], root: [-5,0,0], spine: [4,0,0], chest: [-5,0,0],
    neck: [1,0,0], head: [0,0,-1], ...R(.359,-.229,.294,wide,56) }],
], seat, (p,t) => contact(p,'R',-.411,.062,-.555,hold(t,.45,.529,.665,.793)))

const meditate = movement(seat, [
  [.11, { spine: [2,0,0], chest: [-5,0,0], neck: [1,0,0], head: [5,0,-1],
    ...L(.366,-.293,.271,wide,66), ...R(.374,-.286,.249,wide,67) }],
  [.255, { spine: [0,0,0], chest: [-7,0,0], neck: [3,0,0], head: [7,0,0],
    ...hands(.253,-.213,.346,wide,75) }],
  [.38, { chest: [-5,0,0], head: [10,0,0], ...hands(.102,-.149,.338,wide,72) }],
  [.528, { spine: [6,0,0], chest: [0,0,0], neck: [5,0,0], head: [13,0,1],
    ...hands(.074,-.106,.319,wide,42) }],
  [.641, { spine: [5,0,0], chest: [-1,0,0], head: [11,0,0], ...hands(.075,-.122,.32,wide,46) }],
  [.792, { spine: [2,0,0], chest: [-6,0,0], neck: [1,0,0], head: [2,0,-1],
    ...hands(.285,-.217,.317,wide,68) }],
  [.902, { spine: [4,0,0], chest: [-4,0,0], head: [1,0,0],
    ...L(.359,-.298,.264,wide,63), ...R(.36,-.281,.255,wide,61) }],
], seat)

const rise = movement(seat, [
  [.092, { root: [-4,1,0], spine: [8,3,0], chest: [5,4,1], head: [13,-12,-3],
    ...L(.459,-.203,.32,wide,38), ...R(.481,-.328,.166,wide,22), ...folded }],
  [.186, { move: [-.018,-.833,-.362], root: [-8,2,1], spine: [0,4,0],
    chest: [-4,2,0], neck: [7,0,0], head: [16,-13,-3],
    ankleL: [.088,.259,.113], footL: [-12,-42,0], poleL: [.86,.448,.21],
    ...R(.434,-.517,-.17,bracePole,32), ...L(.547,-.067,.373,wide,34) }],
  [.278, { ...firstFold, move: [-.012,-.836,-.368], root: [-9,1,1],
    spine: [1,3,0], chest: [-4,3,0], ...L(.611,.076,.339,bracePole,24) }],
  [.368, { ankleR: [-.093,.172,-.063], footR: [-8,41,0], poleR: [-.85,.458,.282],
    ankleL: [.165,.08,0], footL: [0,11,0],
    move: [-.011,-.829,-.37], root: [-6,1,0], spine: [4,3,0], chest: [-1,3,0], head: [12,-11,-3] }],
  [.462, { ...squat, move: [.007,-.772,-.304], root: [8,-1,0], spine: [12,-5,1],
    chest: [5,-5,1], neck: [1,0,0], head: [11,8,2], ...R(.522,-.309,-.146,bracePole,11),
    ...L(.715,.156,.228,bracePole,15) }],
  [.55, { move: [.038,-.615,-.206], root: [19,-3,-2], spine: [15,-5,1],
    chest: [7,-6,1], neck: [-8,3,0], head: [-5,14,1],
    ...L(.617,.11,.326,bracePole,4), ...R(.568,-.24,.263) }],
  [.638, { move: [.016,-.401,-.127], root: [18,1,-1], spine: [12,2,0], chest: [5,4,1],
    head: [-11,-9,1], ...L(.403,.014,.489,wide), ...R(.329,-.084,.507), ...squat }],
  [.79, { move: [.008,-.069,.013], root: [3,2,0], spine: [1,3,0], chest: [-4,4,1],
    neck: [-3,0,0], head: [-4,-11,-3], ...hands(.48,-.454,.087) }],
  [.879, { move: [0,-.028,.023], root: [-2,0,0], spine: [-4,0,0], chest: [-5,0,0],
    neck: [1,0,0], head: [4,-3,-1], ...hands(.423,-.526,-.055) }],
], stand, (p,t) => contact(p,'R',-.411,.062,-.555,hold(t,.11,.186,.358,.448)))

const slump = movement(stand, [
  [.069, { move: [.035,-.075,.021], root: [6,-6,-3], spine: [4,-4,2], chest: [1,-4,2],
    head: [7,15,4], ...L(.347,-.494,.243), ...R(.327,-.549,.04) }],
  [.142, { move: [-.029,-.184,-.048], root: [14,-1,2], spine: [12,-3,0],
    chest: [4,-3,-3], neck: [7,2,0], head: [11,4,-5], ...hands(.29,-.345,.414,low,-22) }],
  [.219, { move: [0,-.26,-.121], root: [22,0,0], spine: [17,0,0], chest: [6,0,0],
    neck: [12,0,0], head: [15,0,-6], ...hands(.188,-.379,.448,low,-42) }],
  [.294, { move: [.006,-.229,-.11], root: [19,0,0], spine: [14,1,0], chest: [1,2,1],
    neck: [7,0,0], head: [9,3,-2] }],
  [.359, { move: [-.004,-.253,-.118], root: [22,0,0], spine: [16,0,0], chest: [7,-1,-2],
    neck: [11,1,0], head: [17,3,-3] }],
  [.461, { move: [.009,-.227,-.109], root: [19,0,0], spine: [13,2,0], chest: [0,3,2],
    neck: [4,0,0], head: [7,-2,2] }],
  [.553, { move: [-.004,-.251,-.119], root: [22,0,0], spine: [17,1,0], chest: [6,0,1],
    neck: [9,0,0], head: [14,-3,4] }],
  [.66, { move: [0,-.222,-.117], root: [19,0,0], spine: [13,-1,0], chest: [0,-3,-1],
    neck: [-7,0,0], head: [-10,11,0], ...hands(.196,-.391,.431,low,-39) }],
  [.75, { move: [.004,-.241,-.11], root: [21,0,0], spine: [15,0,0], chest: [4,-2,0],
    neck: [-4,0,0], head: [-5,6,-3] }],
  [.855, { move: [.037,-.104,-.032], root: [8,1,-3], spine: [8,3,1], chest: [5,3,1],
    neck: [-6,0,0], head: [-5,-9,-2], ...L(.391,-.439,.268), ...R(.309,-.392,.36) }],
  [.93, { move: [.014,-.037,.014], root: [0,0,0], spine: [-2,0,0], chest: [-6,0,0],
    neck: [2,0,0], head: [3,-3,0], ...hands(.367,-.563,.095) }],
], stand, (p,t) => {
  const weight = hold(t,.14,.219,.75,.86)
  contact(p,'L',.192,.597,.273,weight)
  contact(p,'R',-.192,.597,.273,weight)
})

const leftFree: Pose = {
  ...tucked, ankleL: [.231,.08,.308], footL: [-18,15,0], poleL: [.75,.78,.102],
}
const heels: Pose = {
  ankleL: [.227,.08,.404], footL: [-31,19,0], poleL: [.59,.95,.104],
  ankleR: [-.247,.08,.315], footR: [-24,-18,0], poleR: [-.74,.83,.135],
}
const recline = movement(seat, [
  [.073, { ...folded, root: [-4,0,0], spine: [9,4,0], chest: [5,5,1], head: [10,-15,-4],
    ...R(.499,-.298,.132,wide,22), ...L(.438,-.243,.304,wide,29) }],
  [.169, { move: [0,-.831,-.365], root: [-13,0,0], spine: [1,0,0], chest: [-4,3,1],
    neck: [7,0,0], head: [12,-6,-2], ankleL: [.095,.252,.206], footL: [-18,-42,0],
    poleL: [.93,.58,.128], ...R(.429,-.509,-.198,bracePole,18), ...L(.538,-.248,.202,wide,7) }],
  [.277, { ...leftFree, move: [0,-.832,-.365], root: [-17,0,0], spine: [0,-2,0],
    chest: [-4,-1,1], head: [14,14,4], ...L(.5,-.447,-.095,bracePole,28) }],
  [.39, { move: [0,-.826,-.365], root: [-24,0,0], spine: [-2,0,0], chest: [-3,0,0],
    ankleR: [-.117,.206,.098], footR: [-16,37,0], poleR: [-.92,.644,.16],
    head: [14,3,0], ...hands(.417,-.534,-.126,bracePole,32) }],
  [.496, { ...heels, move: [0,-.822,-.365], root: [-33,0,0], spine: [-6,0,0],
    chest: [-4,0,0], neck: [10,0,0], head: [13,1,0] }],
  [.609, { move: [0,-.824,-.365], root: [-54,0,0], spine: [-6,0,0], chest: [-3,0,0],
    neck: [9,0,0], head: [15,-5,3], ...hands(.471,-.46,.021,wide,19) }],
  [.757, { move: [0,-.82,-.365], root: [-75,0,0], spine: [-6,0,0], chest: [-3,0,0],
    neck: [6,0,0], head: [8,4,1], ...L(.543,-.457,.013,wide,32), ...R(.348,-.298,.264,front,17) }],
  [.865, { ...outstretched, move: [0,-.825,-.365], root: [-85,0,0], spine: [-3,0,0],
    chest: [-3,0,0], neck: [0,0,0], head: [3,6,0],
    ...L(.53,-.513,-.077,wide,36), ...R(.023,-.192,.245,front,18) }],
], bed, (p,t) => {
  contact(p,'R',-.401,.065,-.731,hold(t,.147,.251,.466,.613))
  contact(p,'L',.412,.064,-.749,hold(t,.263,.368,.496,.626))
})

const sleep = movement(bed, [
  [.167, { spine: [-2.1,0,0], chest: [-3.4,0,0], neck: [-2.4,0,0], head: [5,2,0],
    ...R(-.035,-.211,.208,front,17) }],
  [.319, { spine: [-2.86,0,0], chest: [-3,0,0], neck: [-2,0,0], head: [6,4,0],
    ...R(-.031,-.213,.204,front,15), ...outstretched }],
  [.435, { spine: [-2.2,0,0], chest: [-3.1,0,0], neck: [-2.6,0,0], head: [6,7,2],
    ...L(.544,-.514,-.078,wide,39) }],
  [.492, { head: [9,13,4], ...R(.066,.026,.329,front,23),
    ankleR: [-.245,.08,.362], footR: [-37,-28,0] }],
  [.568, { spine: [-2.72,0,0], chest: [-3,0,0], neck: [-2.1,0,0], head: [8,11,3],
    ...L(.547,-.509,-.082,wide,35), ...R(.048,-.053,.289,front,23) }],
  [.728, { spine: [-1.94,0,0], chest: [-3.45,0,0], neck: [-2.3,0,0], head: [5,8,1],
    ...L(.528,-.521,-.088,wide,34), ...R(-.032,-.209,.209,front,17), ...outstretched }],
  [.893, { spine: [-2.91,0,0], chest: [-3,0,0], neck: [-2,0,0], head: [5,1,0] }],
], bed)

const wake = movement(bed, [
  [.066, { spine: [-2,0,0], chest: [-2,1,0], neck: [1,-3,0], head: [11,-9,-2],
    ...R(.032,-.109,.263,front,17), ...outstretched }],
  [.147, { move: [0,-.823,-.365], root: [-81,0,0], spine: [-2,0,0], chest: [-2,6,0],
    neck: [6,-3,0], head: [16,-14,-4], ...R(.067,.134,.283,front,27), ...L(.534,-.463,.008,wide,21) }],
  [.242, { move: [0,-.818,-.365], root: [-69,0,0], spine: [2,-1,0], chest: [4,4,1],
    neck: [10,-1,0], head: [15,-8,-2], ...R(.324,.12,.39,wide,19), ...L(.452,-.421,.016,wide,21) }],
  [.346, { move: [0,-.823,-.365], root: [-42,0,0], spine: [5,0,0], chest: [4,4,2],
    neck: [8,0,0], head: [9,-3,-2], ...heels, ...L(.428,-.515,-.106,bracePole,29),
    ...R(.216,-.12,.512,low,16) }],
  [.46, { move: [0,-.826,-.365], root: [-21,0,0], spine: [7,2,0], chest: [4,4,1],
    neck: [7,0,0], head: [8,-14,3], ...R(.322,-.123,.399,wide,12), ...heels }],
  [.556, { ankleR: [-.134,.199,.131], footR: [-12,39,0], poleR: [-.89,.611,.14],
    root: [-16,0,0], spine: [0,0,0], chest: [-4,2,0], head: [12,-9,2],
    ...L(.479,-.437,-.077,bracePole,27), ...R(.504,-.109,.254,wide,18) }],
  [.61, { ...L(.536,-.21,.151,bracePole,24) }],
  [.649, { ...leftFree, move: [0,-.832,-.365], root: [-13,0,0], chest: [-2,1,0],
    neck: [5,0,0], head: [14,8,-3], ...L(.494,-.117,.237,wide,19),
    ...R(.494,-.205,.253,wide,24) }],
  [.749, { ankleL: [.083,.259,.197], footL: [-17,-36,0], poleL: [.883,.543,.138],
    move: [0,-.834,-.365], root: [-9,0,0], spine: [2,-2,0], chest: [2,-5,-2],
    head: [14,12,-2], ...L(.511,-.126,.282,wide,24) }],
  [.854, { ...folded, move: [0,-.848,-.365], root: [-3,0,0], spine: [10,0,0], chest: [5,1,0],
    neck: [3,0,0], head: [11,1,0], ...hands(.372,-.273,.22,wide,38) }],
  [.934, { move: [0,-.852,-.365], root: [-4,0,0], spine: [3,0,0], chest: [-6,0,0], head: [0,-4,0] }],
], seat, (p,t) => contact(p,'L',.412,.069,-.749,hold(t,.184,.298,.478,.636)))

const stretch = movement(stand, [
  [.082, { move: [0,-.09,-.046], root: [8,0,0], spine: [6,0,0], chest: [4,0,0],
    neck: [4,0,0], head: [9,-7,-3], ...hands(.17,-.445,.311,wide,21) }],
  [.185, { move: [0,-.057,.014], root: [2,0,0], spine: [-2,1,0], chest: [-4,1,0],
    head: [3,4,0], ...hands(.13,-.066,.562,low,42) }],
  [.282, { move: [0,-.029,.024], root: [0,0,0], spine: [-4,0,0], chest: [-6,0,0],
    neck: [-5,0,0], head: [-11,0,1], ...hands(.097,.416,.376,wide,27) }],
  [.366, { move: [.005,-.017,.017], root: [-2,0,0], spine: [-5,0,0], chest: [-5,0,0],
    head: [-8,0,0], ...hands(.089,.59,.112,wide,13) }],
  [.481, { move: [.084,-.048,.014], root: [1,-3,-3], spine: [-2,-3,13], chest: [-3,-4,12],
    neck: [2,0,0], head: [3,16,6], ...L(.102,.581,.132,wide,9), ...R(.112,.541,.154,wide,13) }],
  [.568, { move: [0,-.019,.019], root: [-1,0,0], spine: [-5,0,0], chest: [-6,0,0],
    neck: [-3,0,0], head: [-8,0,0], ...hands(.091,.59,.11,wide,12) }],
  [.681, { move: [-.084,-.048,.014], root: [1,3,3], spine: [-2,3,-13], chest: [-3,4,-12],
    neck: [2,0,0], head: [3,-15,-6], ...R(.102,.581,.132,wide,9), ...L(.112,.541,.154,wide,13) }],
  [.775, { move: [0,-.027,.02], root: [0,0,0], spine: [-5,0,0], chest: [-7,0,0],
    head: [-4,0,0], ...hands(.386,.525,.181,wide,25) }],
  [.86, { move: [.012,-.048,.019], root: [2,0,0], spine: [-1,0,0], chest: [-4,0,0],
    neck: [0,0,0], head: [3,-4,0], ...hands(.783,.036,.161,wide,41) }],
  [.938, { move: [.023,-.071,-.013], root: [4,1,-1], spine: [4,0,0], chest: [0,0,1],
    head: [5,-2,1], ...hands(.523,-.467,.079,low,14) }],
], stand)

const rest: Motion[] = [
  {
    id: 'fold-into-seat', title: '가부좌로 앉기', en: 'Sit Cross-Legged',
    group: 'rest', weapon: 'none', duration: 3.51, loop: false, sample: settle, yaw: -33,
    tags: ['앉기', '착석', '양반다리', '바닥', 'sit down'],
    markers: [
      { at: .203, label: '무릎 굽히기' }, { at: .529, label: '손 짚기' },
      { at: .635, label: '오른발 접기' }, { at: .816, label: '자세 잡기' },
    ],
  },
  {
    id: 'seated-breath', title: '고요한 좌선', en: 'Seated Meditation',
    group: 'rest', weapon: 'none', duration: 5.72, loop: true, sample: meditate, yaw: -22,
    focus: [0,.52,-.27], height: 1.53, tags: ['명상', '호흡', '가부좌', '집중', 'meditate'],
    markers: [
      { at: .11, label: '들이쉬기' }, { at: .38, label: '손 모으기' },
      { at: .528, label: '내쉬기' }, { at: .792, label: '이완' },
    ],
  },
  {
    id: 'rise-from-seat', title: '가부좌 풀고 일어서기', en: 'Rise from Meditation',
    group: 'rest', weapon: 'none', duration: 3.1, loop: false, sample: rise, yaw: -34,
    tags: ['기립', '일어나기', '양반다리', 'stand up'],
    markers: [
      { at: .186, label: '왼발 빼기' }, { at: .462, label: '발 딛기' },
      { at: .638, label: '밀어 올리기' }, { at: .879, label: '기립' },
    ],
  },
  {
    id: 'winded-recovery', title: '한숨 돌리기', en: 'Catch Your Breath',
    group: 'rest', weapon: 'none', duration: 3.89, loop: false, sample: slump, yaw: -44,
    tags: ['지침', '탈진', '헐떡임', '무릎', '피로', 'exhausted', 'slump'],
    markers: [
      { at: .219, label: '무릎 짚기' }, { at: .359, label: '거친 숨' },
      { at: .66, label: '고개 들기' }, { at: .855, label: '회복' },
    ],
  },
  {
    id: 'recline-at-camp', title: '다리 펴고 눕기', en: 'Lie Down at Camp',
    group: 'rest', weapon: 'none', duration: 3.94, loop: false, sample: recline,
    yaw: -53, focus: [0,.51,-.35], height: 1.92, tags: ['취침', '눕기', '야영', 'lie down'],
    markers: [
      { at: .169, label: '다리 풀기' }, { at: .39, label: '손 짚기' },
      { at: .609, label: '등 기대기' }, { at: .865, label: '머리 누이기' },
    ],
  },
  {
    id: 'sleeping-watch', title: '야영지의 선잠', en: 'Light Sleep',
    group: 'rest', weapon: 'none', duration: 7.28, loop: true, sample: sleep,
    yaw: -73, focus: [0,.23,-.35], height: 1.81, tags: ['잠자기', '수면', '휴식', '누운 자세', 'sleeping'],
    markers: [
      { at: .167, label: '들숨' }, { at: .319, label: '날숨' },
      { at: .492, label: '뒤척임' }, { at: .728, label: '깊은 숨' },
    ],
  },
  {
    id: 'wake-at-dawn', title: '새벽에 눈뜨기', en: 'Wake at Dawn',
    group: 'rest', weapon: 'none', duration: 3.84, loop: false, sample: wake,
    yaw: -51, focus: [0,.51,-.35], height: 1.92, tags: ['기상', '잠깨기', '일어나 앉기', 'wake up'],
    markers: [
      { at: .147, label: '빛 가리기' }, { at: .346, label: '몸 일으키기' },
      { at: .556, label: '다리 접기' }, { at: .854, label: '다시 앉기' },
    ],
  },
  {
    id: 'sunrise-stretch', title: '아침 기지개', en: 'Sunrise Stretch',
    group: 'rest', weapon: 'none', duration: 4.45, loop: false, sample: stretch,
    yaw: -17, focus: [0,1.06,0], height: 2.59, tags: ['스트레칭', '몸풀기', '이완', '옆구리', 'warm up'],
    markers: [
      { at: .185, label: '팔 뻗기' }, { at: .366, label: '기지개' },
      { at: .481, label: '오른쪽' }, { at: .681, label: '왼쪽' }, { at: .86, label: '힘 빼기' },
    ],
  },
]

export default rest
