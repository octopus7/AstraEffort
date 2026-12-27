import type { Motion, Pose, V } from '../types'
import { rad, track, wave } from '../pose'
import { aerial, arms, body, fold, grounded } from './agility'

type Sampler = (t: number) => Pose

function hands(left: V, right: V): Pose {
  return { handL:left, handR:right }
}
const rest: Pose = {
  ...body([0,-.049,0],[1,0,0],[1,0,0],[-3,0,0],[1,0,0]),
  ...arms([1,-5,21],24,[1,5,-21],24),
  ...hands([3,-8,-8],[3,8,8]),
  ankleL:[.151,0,0], ankleR:[-.151,0,0], footL:[0,15,0], footR:[0,-15,0],
}

// A reflected phrase swaps anatomy, lateral translation, yaw and bank.
// Use only on phrases designed to join their mirror at both endpoints.
function reflect(p: Pose): Pose {
  const out: Pose = {}
  for (const key of Object.keys(p) as (keyof Pose)[]) {
    const [x,y,z] = p[key]!
    const target = key.replace(/[LR]$/,s => s === 'L' ? 'R' : 'L') as keyof Pose
    out[target] = key === 'move' || key.startsWith('ankle') || key.startsWith('pole')
      ? [-x,y,z] : [x,-y,-z]
  }
  return out
}
function alternate(phrase: Sampler): Sampler {
  return t => t === 1 ? phrase(0) : t <= .5 ? phrase(t*2) : reflect(phrase(2*t-1))
}

// Two turns over a fixed point under the ball of the right boot. Draw
// the arms in to accelerate and open them to brake the second turn.
const pivotStart: Pose = {
  ...rest, ankleR:[-.122,0,0], footR:[0,0,0], ankleL:[.17,0,.052],
  ...arms([-12,0,47],32, [-2,4,-59],19),
}
const pirouette = grounded([
  [0,pivotStart],
  [.093,{
    ...body([.031,-.136,-.028],[6,-12,3],[5,-11,0],[2,-18,5],[-12,38,-5]),
    ...arms([-48,-12,31],55,[19,-3,-73],21), footR:[0,0,0],
    ankleL:[.17,0,.052], footL:[0,15,0],
  }],
  [.163,{
    ...body([-.028,-.094,.038],[2,-7,1],[-3,1,2],[-1,-6,1],[3,28,-3]),
    ...arms([-26,-4,64],22,[-9,6,-76],19), ankleL:[.174,.104,.074], footL:[31,21,0],
  }],
  [.214,{
    ...body([-.014,.012,.126],[-1,0,0],[0,5,0],[-5,12,-4],[4,16,5]),
    ...arms([-14,1,87],13,[-21,6,-96],18), footR:[25,0,0],
    ankleL:[.152,.245,.062],footL:[50,31,0],
  }],
  [.32,{
    ...body([-.016,.022,.146],[0,1,0],[1,4,-1],[-4,5,-2],[4,-37,3]),
    ...arms([-39,-12,62],47,[-43,13,-64],41), ...hands([1,-34,-14],[1,34,14]),
    ankleL:[.116,.312,.054],footL:[56,42,0],
  }],
  [.419,{
    ...body([-.018,.026,.15],[0,1,0],[0,2,0],[-3,2,0],[3,-46,0]),
    ...arms([-53,-20,30],79,[-43,23,-33],83),
  }],
  [.478,{
    ...body([-.018,.028,.15],[0,1,0],[0,4,0],[-4,4,0],[3,47,0]),
    ...arms([-58,-22,26],79,[-49,23,-30],83),
    ankleL:[.106,.339,.038],footL:[58,45,0],
  }],
  [.584,{
    ...body([-.018,.026,.15],[0,1,0],[-2,2,-1],[-4,3,-2],[6,-10,2]),
    ...arms([-81,-12,44],54,[-67,10,-44],56),
  }],
  [.655,{
    ...body([-.018,.025,.143],[0,1,0],[-3,0,0],[-5,1,0],[1,-41,0]),
    ...arms([-119,-2,29],28,[-116,2,-34],27),
    ...hands([-13,-24,-7],[-14,27,6]),
  }],
  [.72,{
    ...body([-.014,.018,.139],[0,-1,1],[-2,-3,0],[-5,-4,0],[1,49,-1]),
    ...arms([-75,-3,61],24,[-87,3,-55],23),
    ankleL:[.144,.26,.054],footL:[49,29,0],
  }],
  [.812,{
    ...body([-.004,-.024,.096],[2,-1,3],[3,-6,4],[-4,-11,5],[-2,20,-11]),
    ...arms([-12,-1,88],12,[-7,1,-79],15),
    ankleL:[.191,.107,.065],footL:[37,14,0],footR:[25,0,0],
  }],
  [.882,{
    ...body([.012,-.169,.021],[6,6,0],[4,9,-5],[3,8,-5],[-12,-21,9]),
    ...arms([11,4,51],21,[-21,7,-56],33),
    ankleL:[.17,0,.052], footL:[0,15,0], footR:[0,0,0],
  }],
  [1,pivotStart],
])
const turns = track([
  [.214,{move:[0,0,0]}], [.316,{move:[0,66,0]}], [.42,{move:[0,209,0]}],
  [.531,{move:[0,393,0]}], [.661,{move:[0,582,0]}], [.749,{move:[0,694,0]}],
  [.812,{move:[0,720,0]}],
])
function opal(t: number): Pose {
  const p = pirouette(t)
  if (t <= .214 || t >= .812) return p
  const angle = turns(t).move![1]
  const c = Math.cos(rad(angle)), s = Math.sin(rad(angle))
  for (const v of [p.move!,p.ankleL!,p.ankleR!]) {
    const x = v[0]+.122, z = v[2]-.156
    v[0] = -.122+c*x+s*z
    v[2] = .156+c*z-s*x
  }
  p.root![1] += angle
  p.footL![1] += angle
  p.footR![1] += angle
  return p
}

// Heel, toe, double stamp. Keep the other foot planted through the
// syncopation, with the hands framing the belt and one elbow opening.
const hearthReady: Pose = {
  ...rest,...arms([19,-27,33],106,[19,27,-33],106,12),
  ...hands([8,-31,8],[8,31,-8]),
}
const cobbles = alternate(grounded([
  [0,hearthReady],
  [.105,{
    ...body([-.056,-.139,-.012],[7,-2,2],[4,9,6],[1,9,5],[-9,-12,-9]),
    ankleL:[.151,0,0],footL:[0,15,0],
  }],
  [.19,{
    ...body([-.106,-.041,.005],[0,-12,-1],[0,9,3],[-4,15,5],[8,-8,-5]),
    ankleL:[.212,.115,.147], footL:[-11,18,0],
    ...arms([18,-22,39],107,[-21,7,-53],83,10),
  }],
  [.273,{
    ...body([-.096,-.093,.017],[3,-17,-3],[4,12,1],[1,15,2],[3,-13,1]),
    ankleL:[.261,0,.322],footL:[-23,21,0],
    ...arms([21,-19,35],110,[-33,6,-76],64,6),
  }],
  [.33,{move:[-.118,-.056,.009],ankleL:[.261,0,.322],footL:[-21,21,0]}],
  [.448,{
    ...body([-.091,-.029,-.027],[-1,3,1],[-4,-6,-5],[-3,-10,-6],[4,14,8]),
    ankleL:[.18,.11,-.014],footL:[34,13,0],
    ...arms([16,-19,38],99,[-14,0,-105],35,5),
  }],
  [.526,{
    ...body([-.072,-.119,-.04],[7,10,5],[5,-3,-3],[0,-11,-8],[-12,5,6]),
    ankleL:[.192,0,-.242],footL:[46,21,0],
  }],
  [.624,{
    ...body([-.086,-.032,-.011],[1,7,2],[-1,-10,1],[-7,-12,3],[6,15,-4]),
    ankleL:[.201,.085,-.095],footL:[24,18,0],
    ...arms([11,-17,41],91,[-26,7,-62],67,7),
  }],
  [.706,{
    ...body([-.022,-.154,.013],[6,-6,-3],[6,3,-4],[1,12,-3],[-9,-8,8]),
    ankleL:[.151,0,0],footL:[0,15,0],
  }],
  [.782,{
    move:[-.063,-.073,.009],ankleL:[.151,.069,.015],footL:[9,15,0],
    ...arms([15,-21,35],101,[11,22,-42],92,11),
  }],
  [.858,{
    ...body([.013,-.138,.018],[5,-7,-2],[5,5,-5],[1,9,-2],[-10,-7,9]),
    ankleL:[.151,0,0],footL:[0,15,0],
  }],
  [1,hearthReady],
]))

// A long travelling beat, a closing beat and a rise on the third beat.
// The second measure returns along the same diagonal on the other foot.
const courtStart: Pose = {
  ...rest, move:[-.111,-.058,-.246], root:[1,-14,1], spine:[-1,6,0],
  chest:[-3,14,-2], head:[-3,11,3], ankleL:[.023,0,-.206], ankleR:[-.245,0,-.286],
  ...arms([-44,-4,66],37,[-47,25,-38],91,9),...hands([-11,-14,-4],[0,-23,15]),
}
const court = grounded([
  [0,courtStart],
  [.063,{
    ...body([-.131,-.113,-.231],[4,-17,2],[2,4,3],[-2,11,4],[-6,17,-5]),
    ankleL:[.023,0,-.206],footL:[0,15,0],footR:[0,-15,0],
  }],
  [.127,{
    ...body([-.093,-.051,-.139],[2,-21,2],[-2,6,5],[-4,17,8],[-2,21,-9]),
    ankleL:[.121,.072,.054],footL:[-6,17,0],
    ...arms([-46,-3,77],31,[-51,24,-43],88,6),
  }],
  [.172,{
    ...body([-.017,-.128,-.022],[3,-20,2],[1,9,5],[-1,21,5],[-6,15,-7]),
    ankleL:[.27,0,.259],footL:[-9,13,0], ankleR:[-.245,0,-.286],footR:[22,-15,0],
  }],
  [.24,{
    ...body([.093,-.09,.128],[-1,-12,0],[-3,11,0],[-4,13,-4],[-1,13,6]),
    ankleR:[-.138,.062,-.119],footR:[36,-9,0],footL:[0,13,0],
    ...arms([-37,-5,76],27,[-54,18,-42],82,8),
  }],
  [.333,{
    ...body([.149,-.061,.217],[1,6,-2],[-1,11,-5],[-5,7,-7],[-3,2,11]),
    ankleR:[-.012,0,.175],footR:[12,-8,0],ankleL:[.27,0,.259],
  }],
  [.411,{
    ...body([.148,.029,.283],[-3,11,-2],[-3,12,-6],[-5,10,-7],[-2,-6,9]),
    ...arms([-36,-2,65],36,[-41,21,-39],94,10), footR:[24,-8,0],footL:[24,13,0],
  }],
  [.50,{
    ...body([.131,-.058,.218],[1,14,-1],[-1,10,-2],[-4,3,-1],[-6,-5,2]),
    ankleR:[-.012,0,.175], footR:[0,-8,0], footL:[0,13,0],
  }],
  [.562,{
    ...body([.147,-.119,.18],[4,11,-1],[1,5,0],[-1,-2,3],[-6,-4,-4]),
    ankleR:[-.012,0,.175],
  }],
  [.645,{
    ...body([.068,-.076,.094],[1,-2,3],[-2,-6,5],[-3,-11,5],[-2,5,-8]),
    ankleR:[-.163,.063,-.102], footR:[26,-14,0],
    ...arms([-48,-8,64],48,[-42,19,-56],73,7),
  }],
  [.69,{
    ...body([.009,-.132,-.017],[3,-9,3],[2,-4,6],[-1,-10,4],[-6,3,-7]),
    ankleR:[-.245,0,-.286], footR:[21,-15,0],ankleL:[.27,0,.259],footL:[9,13,0],
  }],
  [.761,{
    ...body([-.094,-.082,-.148],[0,-18,2],[-3,0,1],[-3,-6,3],[-4,11,-5]),
    ankleL:[.173,.061,.019], footL:[29,18,0],footR:[0,-15,0],
  }],
  [.832,{
    ...body([-.12,-.063,-.247],[1,-17,-1],[-3,4,-4],[-4,4,-4],[-3,18,7]),
    ankleL:[.023,0,-.206],footL:[8,15,0],
    ...arms([-36,-4,73],34,[-47,25,-39],90,8),
  }],
  [.924,{
    ...body([-.115,.019,-.197],[-3,-15,0],[-3,9,-4],[-6,13,-5],[-4,13,6]),
    footL:[20,15,0],footR:[20,-15,0],
  }],
  [1,courtStart],
])

// A slow ripple leads from the wrist through the elbow, across the
// shoulders and out the opposite hand. The two heels mark the long count.
const silkFeet: Pose = { ...rest, ankleL:[.267,0,.043], ankleR:[-.267,0,-.043] }
const silkBase = grounded([
  [0,silkFeet],
  [.23,{footR:[19,-15,0]}],[.45,{footR:[0,-15,0]}],
  [.55,{footL:[0,15,0]}],[.73,{footL:[19,15,0]}],[.95,{footL:[0,15,0]}],
  [1,silkFeet],
])
function silk(t: number): Pose {
  if (t === 1) t = 0
  const p = silkBase(t)
  const shift = wave(t)
  const breath = wave(2*t,-.25)
  const x = .116*shift
  Object.assign(p, body(
    [x,-.116+.046*breath,.035*wave(2*t,.06)],
    [4-4*breath,11*shift,-5*shift], [2-7*breath,-17*wave(t,.08),9*wave(t,.025)],
    [-4-5*wave(2*t,-.18),-13*wave(t,.17),12*wave(t,.08)],
    [-8+12*breath,34*wave(t,.19),-12*wave(t,.09)],
  ))
  for (const s of ['L','R'] as const) {
    const sign = s === 'L' ? 1 : -1
    const u = t+(s === 'L' ? 0 : .5)
    p[`upperArm${s}`] = [-15+16*wave(u,-.1),sign*(4+13*wave(u,.26)),sign*(86+59*wave(u,.06))]
    p[`forearm${s}`] = [-30-18*wave(u,-.11),0,-sign*(8+9*wave(2*u,.22))]
    p[`hand${s}`] = [23*wave(u,-.19),sign*37*wave(u),sign*24*wave(u,-.24)]
  }
  return p
}

// Carry the trailing leg high behind the body with a pointed toe. The
// counter-swing of the arms opens the silhouette along the line of travel.
const gathered: Pose = {
  ...body([0,0,0],[2,0,0],[0,4,0],[-4,-7,0],[3,6,0]),
  ...arms([-7,0,38],22, [-5,0,-34],21), ...fold([-22,40,-20]),
  ...hands([2,0,-8],[2,0,8]),
}
const falcon = aerial([
  [0,gathered],
  [.092,{
    ...body([0,0,0],[4,0,0],[4,11,-3],[1,12,-5],[-11,-20,6]),
    ...arms([-24,-4,55],34,[-52,5,-46],41), ...fold([-39,68,-33]),
  }],
  [.182,{
    ...body([0,0,0],[12,0,0],[15,14,-6],[7,11,-6],[-32,-22,9]),
    ...arms([28,-3,52],18, [36,6,-44],20),...fold([-66,105,-51]),
  }],
  [.225,{
    ...body([0,0,0],[10,0,0],[6,8,-2],[4,9,-3],[-23,-13,5]),
    ...arms([19,2,64],24, [-13,-1,-43],35),...fold([-49,83,-38]),
  }],
  [.279,{
    ...body([0,0,0],[4,0,0],[0,6,1],[-5,10,0],[-7,-14,0]),
    ...arms([17,2,77],17, [-84,7,-32],20), ...fold([-13,29,13]),
  }],
  [.297,fold([-16,25,18],[-2,15,24],2)],
  [.365,{
    ...body([0,0,0],[5,-6,2],[0,14,-2],[-8,16,-4],[-5,-19,4]),
    ...arms([21,1,82],12, [-113,2,-27],14),
    ...fold([-69,57,30],[36,46,20],5),
  }],
  [.466,{
    ...body([0,0,0],[7,-10,3],[-4,16,-6],[-9,16,-8],[-3,-18,9]),
    ...arms([40,-3,68],9, [-133,1,-25],10),
    thighL:[-88,5,7],shinL:[11,0,0],footL:[38,0,0],
    thighR:[58,-4,-5],shinR:[18,0,0],footR:[24,0,0],
    ...hands([14,-17,-11],[-8,20,7]),
  }],
  [.523,{
    ...body([0,0,0],[9,-7,3],[-3,16,-5],[-8,12,-6],[-1,-18,8]),
    ...arms([37,-3,72],10,[-121,1,-29],12),
    thighL:[-82,5,6],shinL:[13,0,0],footL:[39,0,0],
    thighR:[55,-5,-5],shinR:[23,0,0],footR:[22,0,0],
  }],
  [.61,{
    ...body([0,0,0],[6,-2,1],[3,5,-2],[-4,5,-4],[4,-6,4]),
    ...arms([-4,0,79],25,[-61,7,-61],32), ...fold([-47,34,29],[18,37,27],6),
  }],
  [.665,fold([-24,24,18],[-11,19,17],2)],
  [.694,{
    ...body([0,0,0],[5,0,0],[3,-3,2],[-1,-9,1],[1,11,-3]),
    ...arms([-21,0,72],28,[-18,3,-73],26), ...fold([-26,35,8]),
  }],
  [.781,{
    ...body([0,0,0],[15,0,0],[12,-9,4],[7,-9,3],[-25,18,-8]),
    ...arms([14,0,54],16,[27,3,-49],18), ...fold([-69,107,-53]),
  }],
  [.908,{
    ...body([0,0,0],[2,0,0],[0,-3,-2],[-8,-6,-4],[1,15,5]),
    ...arms([-22,7,74],19,[-13,3,-51],21), ...fold([-29,54,-27]),
  }],
  [1,gathered],
], [.182,.279,.694,.781],.708,-.676,.623)

// One springy travelling skip per half-cycle. The heel folds toward the
// back of the thigh, then the leading foot catches the moving weight.
const skipStart: Pose = {
  ...body([-.216,-.067,0],[3,-6,1],[1,2,2],[-3,8,3],[-1,1,-4]),
  ...arms([-42,3,35],65,[9,1,-42],44),
  ...hands([5,-17,-9],[-3,18,6]),
  ankleL:[-.065,0,0],ankleR:[-.367,0,0],footL:[0,14,0],footR:[0,-14,0],
}
const skip = alternate(grounded([
  [0,skipStart],
  [.126,{
    ...body([-.259,-.163,-.018],[8,-8,4],[5,-7,5],[3,-7,5],[-9,19,-13]),
    ...arms([-17,-13,47],71,[25,3,-37],33),
    ankleL:[-.065,0,0],footL:[0,14,0],footR:[0,-14,0],
  }],
  [.266,{
    ...body([-.176,-.049,.002],[3,-9,2],[1,-7,4],[-2,-5,4],[-10,26,-9]),
    ...arms([-5,2,65],55,[-28,-2,-41],58),
    ankleL:[.068,.093,.045],footL:[21,16,0], ankleR:[-.367,0,0],footR:[15,-14,0],
  }],
  [.431,{
    ...body([-.033,.002,.012],[-2,1,-4],[-5,12,-8],[-5,6,-6],[-2,-8,13]),
    ...arms([-10,-3,123],19,[-45,8,-57],49),
    ankleL:[.18,.159,.051],footL:[35,18,0],
    ankleR:[-.244,.142,-.334],footR:[57,-17,0],
  }],
  [.57,{
    ...body([.112,-.039,.01],[0,7,-3],[0,11,-8],[-4,6,-7],[2,-14,14]),
    ...arms([-12,1,106],21,[-49,13,-48],51),
    ankleL:[.367,0,0],footL:[18,14,0], ankleR:[-.102,.097,-.226],footR:[46,-17,0],
  }],
  [.705,{
    ...body([.223,-.186,-.003],[10,7,0],[6,6,-4],[5,5,-6],[-15,-12,7]),
    ...arms([4,7,65],28,[-33,4,-42],63),
    footL:[0,14,0], ankleR:[.065,0,0],footR:[9,-14,0],
  }],
  [.797,{move:[.199,-.081,.012],footR:[0,-14,0]}],
  [.876,{move:[.194,-.124,.005],footL:[8,14,0],footR:[6,-14,0]}],
  [1,reflect(skipStart)],
], [.126,.266,.57,.705],.124))

// Silent masque. A hidden face, two quick peeks over the fist, a frozen
// tiptoe and a sudden reveal create the changes in theatrical tempo.
const masque = grounded([
  [0,rest],
  [.113,{
    ...body([-.066,-.142,-.019],[7,-9,4],[9,-16,10],[5,-12,6],[3,13,-11]),
    ...arms([15,-2,47],34,[-49,11,-28],84), footL:[12,15,0],
    ankleL:[.151,0,0],footR:[0,-15,0],
  }],
  [.207,{
    ...body([-.112,-.212,-.054],[8,-14,4],[12,-12,8],[9,-13,9],[5,18,-11]),
    ...arms([32,6,53],23,[-57,35,-6],106,9),
    ...hands([16,-3,-5],[-13,29,8]),
    ankleL:[.215,.075,.11],footL:[29,18,0],
  }],
  [.29,{
    ...body([-.119,-.221,-.056],[7,-12,4],[12,-9,7],[8,-11,8],[7,22,-13]),
    ...arms([32,5,51],26,[-56,40,-9],104,9),
  }],
  [.344,{
    ...body([-.109,-.206,-.048],[7,-9,3],[9,-7,4],[3,-9,4],[-16,48,-16]),
    ...arms([32,4,53],24,[-66,11,-24],106,8),
    ankleL:[.32,0,.203],footL:[24,22,0],
  }],
  [.386,{
    ...body([-.113,-.216,-.051],[7,-11,4],[12,-9,7],[8,-11,8],[5,24,-14]),
    ...arms([29,3,52],24,[-58,40,-7],102,9),
  }],
  [.472,{
    ...body([.031,-.139,.052],[6,1,0],[4,9,-9],[0,4,-11],[-13,-54,23]),
    ...arms([13,2,66],31,[-65,4,-23],102,9),footL:[0,22,0],
    ankleR:[-.151,0,0],footR:[18,-15,0],
  }],
  [.553,{
    ...body([.193,-.039,.162],[1,11,-4],[-4,15,-10],[-5,8,-8],[-1,-46,17]),
    ...arms([-12,0,82],23,[-52,7,-27],111,8),
    ankleR:[-.011,.168,-.114],footR:[44,-28,0],
  }],
  [.631,{
    ...body([.191,-.043,.157],[1,11,-4],[-4,15,-10],[-5,8,-8],[-1,-46,17]),
    ...arms([-12,0,81],23,[-52,7,-27],111,8),
    ankleR:[-.011,.16,-.115],footR:[43,-28,0],
  }],
  [.698,{
    ...body([.089,-.246,.065],[8,0,0],[12,4,-2],[9,4,-2],[6,-4,3]),
    ...arms([-44,-18,26],79,[-45,18,-26],81,8),
    ankleR:[-.207,0,-.03],footR:[0,-17,0],
  }],
  [.771,{
    ...body([.049,-.029,.086],[-2,3,0],[-6,-4,3],[-7,-6,2],[-7,11,-6]),
    ...arms([-15,3,114],17,[-14,-4,-134],13),
    ...hands([-14,15,-11],[-9,-15,14]), footL:[19,22,0],footR:[20,-17,0],
  }],
  [.853,{
    ...body([.051,-.094,.066],[0,0,0],[-2,-6,4],[-5,-4,3],[2,13,-6]),
    ...arms([-2,5,91],22,[-9,-3,-111],17),footL:[0,22,0],footR:[0,-17,0],
  }],
  [1,{
    ...body([.052,-.069,.065],[0,1,0],[-3,-6,3],[-4,-6,3],[2,13,-5]),
    ...arms([-7,9,83],26,[-11,-2,-105],20),
  }],
])

// A long stage finish. Plant the front boot, fold the rear leg, sweep
// one hand past the boards and carry the gaze out toward its final arc.
const finale = grounded([
  [0,{
    ...rest,move:[0,-.073,-.217],ankleL:[.153,0,-.022],ankleR:[-.117,0,-.47],
    poleR:[-.19,.65,.7],
  }],
  [.133,{
    ...body([-.051,-.117,-.155],[4,-12,2],[4,-15,7],[-2,-11,3],[-8,13,-8]),
    ...arms([-25,-4,67],21,[-33,4,-62],38),
    ankleL:[.153,0,-.022],footL:[0,15,0],footR:[0,-15,0],
  }],
  [.24,{
    ...body([-.066,-.081,-.12],[-2,-19,2],[-4,-14,8],[-6,-9,7],[-11,12,-11]),
    ...arms([-37,-5,92],16,[-66,6,-109],17),
    ankleL:[.248,.183,.205],footL:[28,19,0],footR:[12,-15,0],
  }],
  [.343,{
    ...body([.042,-.19,.025],[4,-16,0],[5,-10,4],[2,-4,4],[-4,18,-6]),
    ...arms([-26,-3,81],21,[-49,2,-83],25),
    ankleL:[.257,0,.464],footL:[-7,17,0],footR:[26,-15,0],poleR:[-.12,.39,.51],
  }],
  [.487,{
    ...body([.104,-.36,.139],[12,-9,-4],[14,1,-9],[8,3,-11],[-12,2,14]),
    ...arms([18,7,55],26,[-57,18,-31],39),
    footL:[0,17,0],footR:[55,-15,0],poleR:[-.034,.15,.264],
  }],
  [.598,{
    ...body([.089,-.4165,.148],[16,-7,2],[21,-5,8],[17,-8,13],[-17,8,-15]),
    ...arms([22,5,68],21,[-48,-9,-18],18),
    footR:[66,-15,0], poleR:[.034,.064,.2], ...hands([9,17,-9],[8,-12,11]),
  }],
  [.689,{
    ...body([.086,-.417,.152],[11,-6,2],[9,-11,12],[4,-10,9],[-12,4,-15]),
    ...arms([7,1,64],21,[-33,-11,-54],16),
    footR:[66,-15,0],
  }],
  [.81,{
    ...body([.084,-.42,.133],[4,-8,-1],[-5,-9,-6],[-8,-7,-5],[-12,-14,9]),
    ...arms([-28,-11,41],79,[-34,4,-115],12),
    ...hands([4,-22,3],[-11,16,11]),
  }],
  [.904,{
    ...body([.083,-.422,.128],[3,-9,-2],[-7,-8,-8],[-9,-9,-5],[-16,-16,12]),
    ...arms([-29,-23,30],97,[-22,4,-144],11),
  }],
  [1,{
    ...body([.083,-.422,.128],[3,-9,-2],[-7,-8,-8],[-9,-9,-5],[-14,-16,12]),
    ...arms([-29,-23,30],97,[-22,4,-141],12),
  }],
])

const troupe = { group:'dance', weapon:'none', loop:true } as const
const pearl = '#ffe1ab', blue = '#77e9ff', rose = '#ff98bf', violet = '#bb98ff'

const dances: Motion[] = [
  {
    ...troupe,id:'opal-double-turn',title:'오팔의 두 바퀴',en:'Opal Double Turn',
    sample:opal,duration:3.84,yaw:-26,focus:[0,1.015,.085],height:2.62,
    tags:['피루엣','두 바퀴','회전','spin','pirouette'],
    markers:[{at:.093,label:'반동'},{at:.214,label:'발돋움'},{at:.511,label:'한 바퀴'},{at:.812,label:'두 바퀴'},{at:.882,label:'착지'}],
    cues:[
      {at:.172,end:.878,kind:'rune',anchor:'floor',color:violet,scale:.68},
      {at:.244,end:.505,kind:'slash',anchor:'gripL',color:rose,scale:.45},
      {at:.533,end:.809,kind:'slash',anchor:'gripR',color:blue,scale:.52},
    ],
  },
  {
    ...troupe,id:'cobblestone-taps',title:'돌길의 구둣굽',en:'Cobbled Lane Taps',
    sample:cobbles,duration:2.76,yaw:-38,focus:[0,.923,.055],height:2.38,
    tags:['민속춤','발 구르기','시장','축제','heel','toe','footwork'],
    markers:[{at:.1365,label:'뒤꿈치'},{at:.263,label:'발끝'},{at:.353,label:'두드리기'},{at:.429,label:'강박'},{at:.5,label:'발 교대'}],
    cues:[
      {at:.1365,end:.229,kind:'dust',anchor:'footL',scale:.45},
      {at:.429,end:.5,kind:'spark',anchor:'footL',color:pearl,scale:.46},
      {at:.6365,end:.729,kind:'dust',anchor:'footR',scale:.45},
      {at:.929,end:1,kind:'spark',anchor:'footR',color:pearl,scale:.46},
    ],
  },
  {
    ...troupe,id:'silver-procession',title:'은빛 행렬',en:'The Silver Procession',
    sample:court,duration:4.02,yaw:-51,focus:[0,.957,.066],height:2.39,
    tags:['무도회','궁정','세 박자','행진','ballroom','processional'],
    markers:[{at:.172,label:'긴 걸음'},{at:.333,label:'모으기'},{at:.411,label:'발돋움'},{at:.69,label:'뒷걸음'},{at:.924,label:'마무리'}],
    cues:[
      {at:.339,end:.513,kind:'spark',anchor:'gripL',color:pearl,scale:.44},
      {at:.855,end:.995,kind:'spark',anchor:'gripR',color:pearl,scale:.44},
    ],
  },
  {
    ...troupe,id:'dawn-silk-ripple',title:'새벽 비단결',en:'Dawn Silk Ripple',
    sample:silk,duration:4.64,yaw:-8,focus:[0,1,0],height:2.58,
    tags:['소매춤','물결','팔','손목','veil','flow','gesture'],
    markers:[{at:.062,label:'손목 풀기'},{at:.25,label:'왼쪽 물결'},{at:.5,label:'어깨 넘기기'},{at:.75,label:'오른쪽 물결'}],
    cues:[
      {at:.02,end:.476,kind:'slash',anchor:'gripL',color:rose,scale:.49},
      {at:.52,end:.976,kind:'slash',anchor:'gripR',color:blue,scale:.49},
    ],
  },
  {
    ...troupe,id:'falcon-split-leap',title:'매의 비상',en:'Falcon Split Leap',
    sample:falcon,loop:false,duration:1.84,yaw:65,focus:[0,1.16,.037],height:3.04,
    tags:['무용','도약','공중','다리 찢기','jump','jeté','split'],
    markers:[{at:.182,label:'굽히기'},{at:.279,label:'이륙'},{at:.466,label:'펼치기'},{at:.694,label:'착지'},{at:.908,label:'회복'}],
    cues:[
      {at:.251,end:.447,kind:'dust',anchor:'floor',scale:.66},
      {at:.327,end:.642,kind:'slash',anchor:'footR',color:blue,scale:.53},
      {at:.365,end:.581,kind:'slash',anchor:'gripR',color:pearl,scale:.42},
      {at:.694,end:.895,kind:'dust',anchor:'floor',scale:.72},
    ],
  },
  {
    ...troupe,id:'skylark-springs',title:'종달새의 두 박자',en:'Skylark Springs',
    sample:skip,duration:2.13,yaw:-19,focus:[0,1.058,0],height:2.7,
    tags:['건너뛰기','잔걸음','깡충','축제','hop','skip','folk'],
    markers:[{at:.133,label:'왼쪽 도약'},{at:.285,label:'디딤'},{at:.438,label:'잔박'},{at:.633,label:'오른쪽 도약'},{at:.785,label:'디딤'}],
    cues:[
      {at:.135,end:.29,kind:'slash',anchor:'gripL',color:pearl,scale:.5},
      {at:.285,end:.407,kind:'dust',anchor:'footL',scale:.44},
      {at:.635,end:.79,kind:'slash',anchor:'gripR',color:pearl,scale:.5},
      {at:.785,end:.907,kind:'dust',anchor:'footR',scale:.44},
    ],
  },
  {
    ...troupe,id:'moonlit-masque',title:'달밤의 가면극',en:'Moonlit Masque',
    sample:masque,loop:false,duration:4.37,yaw:-18,focus:[0,1.01,.05],height:2.55,
    tags:['광대','몸짓','연극','마임','깜짝','mime','theatre','reveal'],
    markers:[{at:.207,label:'숨기기'},{at:.344,label:'빼꼼'},{at:.472,label:'두리번'},{at:.553,label:'정지'},{at:.771,label:'짜잔'}],
    cues:[
      {at:.335,end:.406,kind:'spark',anchor:'gripR',color:violet,scale:.37},
      {at:.772,end:.903,kind:'spark',anchor:'gripL',color:rose,scale:.94},
      {at:.772,end:.924,kind:'spark',anchor:'gripR',color:pearl,scale:1.02},
    ],
  },
  {
    ...troupe,id:'crown-stage-finale',title:'왕관의 피날레',en:'The Crown Finale',
    sample:finale,loop:false,duration:3.51,yaw:-36,focus:[0,.95,.071],height:2.44,
    tags:['공연','극장','무릎','마무리','flourish','kneel','curtain'],
    markers:[{at:.24,label:'전진'},{at:.343,label:'딛기'},{at:.598,label:'낮추기'},{at:.81,label:'손끝 올리기'},{at:.904,label:'피날레'}],
    cues:[
      {at:.571,end:.898,kind:'slash',anchor:'gripR',color:pearl,scale:.61},
      {at:.718,end:.995,kind:'rune',anchor:'floor',color:pearl,scale:.65},
      {at:.878,end:.997,kind:'spark',anchor:'gripR',color:pearl,scale:.8},
    ],
  },
]

export default dances
