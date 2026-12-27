import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// The spell diagrams are choreographed in centimetres. Hand positions are
// relative to the centre of the shoulder line in the turning chest frame.
type Palm = [x: number, y: number, z: number, roll: number, flex?: number]
type Foot = [x: number, z: number, yaw: number, lift?: number, pitch?: number]
const metres = ([x,y,z]: V): V => [x*.01,y*.01,z*.01]
const degrees = 180 / Math.PI

function arms([x,y,z,l,f=0]: Palm, [X,Y,Z,r,F=0]: Palm): Pose {
  return {
    upperArmL: metres([x,y,z]), handL: [f,l,0],
    upperArmR: metres([X,Y,Z]), handR: [F,r,0],
  }
}

function feet([x,z,l,h=0,a=0]: Foot, [X,Z,r,H=0,A=0]: Foot): Pose {
  return {
    ankleL: metres([x,8+h,z]), footL: [a,l,0],
    ankleR: metres([X,8+H,Z]), footR: [A,r,0],
  }
}

// Aim is specified independently, to let the eyes lead the hands.
function body(offset: V, yaw: number, [lean,turn,bank]: V, aim: V): Pose {
  const pitch = aim[0]-lean, look = aim[1]-turn-yaw, tilt = aim[2]-bank
  return {
    move:metres(offset),root:[0,yaw,0],
    spine:[lean*.41,turn*.42,bank*.38],chest:[lean*.59,turn*.58,bank*.62],
    neck:[pitch*.39,look*.39,tilt*.43],head:[pitch*.61,look*.61,tilt*.57],
  }
}

const direction = new Vector3(), elbow = new Vector3(), xAxis = new Vector3(), zAxis = new Vector3()
const frame = new Matrix4(), rotation = new Euler()
const wrist = new Quaternion()
const upper = .30, lower = .265, palm = .075

/** Two-link IK with a bent wrist. The effective second link is the diagonal
 * from the elbow to the palm and changes slightly as the wrist flexes. */
function reachPalm(p: Pose, side: 'L' | 'R', sign: number) {
  const key = `upperArm${side}` as const
  const target = p[key]!
  direction.set(target[0]-.205*sign,target[1],target[2])
  const hand = p[`hand${side}`]!
  const flex = rad(hand[0])
  const fore = lower + palm*Math.cos(flex), offset = palm*Math.sin(flex)
  const distal = Math.hypot(fore,offset)
  const d = Math.min(upper+distal-.003,Math.max(.249,direction.length()))
  direction.normalize()
  // The elbow travels out away from the ribs. A negative X hinge rotates the
  // local -Y link towards +Z, so the bend plane fixes the humeral twist.
  elbow.set(1.32*sign,-.73,-.56)
  elbow.addScaledVector(direction,-elbow.dot(direction)).normalize()
  const c = (upper*upper + d*d - distal*distal) / (2*upper*d)
  xAxis.crossVectors(direction,elbow).normalize()
  elbow.multiplyScalar(-Math.sqrt(Math.max(0,1-c*c))).addScaledVector(direction,-c)
  zAxis.crossVectors(xAxis,elbow)
  rotation.setFromRotationMatrix(frame.makeBasis(xAxis,elbow,zAxis),'YXZ')
  p[key] = [rotation.x*degrees,rotation.y*degrees,rotation.z*degrees]
  const bend = Math.acos((d*d-upper*upper-distal*distal)/(2*upper*distal))
  p[`forearm${side}`] = [(-bend-Math.atan2(offset,fore))*degrees,0,0]
  // Roll at the end of the wrist bend leaves the glove centre at the goal.
  wrist.setFromEuler(rotation.set(flex,rad(hand[1]),0,'XYZ'))
  rotation.setFromQuaternion(wrist,'YXZ')
  p[`hand${side}`] = [rotation.x*degrees,rotation.y*degrees,rotation.z*degrees]
}

function choreograph(ready: Pose, keys: [number,Pose][]) {
  const sample = track([[0,ready],...keys,[1,ready]])
  return (t: number): Pose => {
    const p = sample(t)
    const root = p.move!, yaw = rad(p.root![1])
    // Reserve a few degrees of knee flexion at maximum extension. During
    // levitation both ankle targets rise with the hips, leaving the legs free.
    for (const side of ['L','R'] as const) {
      const foot = p[`ankle${side}`]!, sign = side === 'L' ? 1 : -1
      const x = root[0] + sign*.103*Math.cos(yaw) - foot[0]
      const z = root[2] - sign*.103*Math.sin(yaw) - foot[2]
      const ceiling = foot[1] + Math.sqrt(Math.max(0,.871**2-x*x-z*z)) - .96
      root[1] = Math.min(root[1],ceiling)
      const turn = rad(p[`foot${side}`]![1])
      p[`pole${side}`] = [foot[0]+.63*Math.sin(turn),foot[1]+.38,foot[2]+.63*Math.cos(turn)]
      reachPalm(p,side,sign)
    }
    return p
  }
}

const neutral: Pose = {
  ...body([0,-6,0],-8,[4,5,0],[3,0,0]),
  ...feet([16,12,12],[-18,-11,-24]),
  ...arms([32,-49,21,11],[-27,-41,29,-18]),
}
const open: Pose = {
  ...body([0,-7,0],0,[1,0,0],[0,0,0]),
  ...feet([24,1,26],[-24,-1,-26]),
  ...arms([43,-47,18,20],[-43,-47,18,-20]),
}

// Draw a broad continuous arc with the right hand while the left supports
// the dial. The trailing foot stays put until the stroke is signed.
const meridian = choreograph(neutral,[
  [.085,body([-4,-10,-3],-15,[8,-9,4],[16,-27,-5])],
  [.137,arms([13,-22,34,47,-9],[-13,-9,31,-54,-8])],
  [.192,{...body([-8,-14,-5],-24,[8,-15,7],[7,-47,-4]),...feet([16,16,5,8,14],[-18,-11,-24])}],
  [.238,arms([14,-8,37,72],[-69,-14,22,-22,12])],
  [.276,feet([16,27,5],[-18,-11,-24])],
  [.319,body([-2,-11,1],-13,[0,-9,-3],[-29,-32,-5])],
  [.36,arms([19,-14,43,66],[-58,32,23,-12,-12])],
  [.432,body([3,-10,5],2,[-5,7,-8],[-32,2,1])],
  [.482,arms([25,-17,42,41],[0,42,36,34,-12])],
  [.55,body([7,-16,9],12,[10,13,-9],[10,27,8])],
  [.588,arms([54,-13,24,11],[12,-8,49,67,17])],
  [.658,arms([59,-21,12,4],[-9,-41,42,37,11])],
  [.699,body([5,-19,11],8,[17,10,-4],[25,-9,4])],
  [.74,arms([27,-28,29,7],[-37,-12,47,-45,-15])],
  [.786,body([-3,-14,-1],-4,[7,3,4],[4,-10,-3])],
  [.827,feet([16,22,9,7,13],[-18,-11,-24])],
  [.878,arms([14,-29,31,33],[-24,-24,37,-31,4])],
  [.92,feet([16,12,12],[-18,-11,-24])],
])

// Split two cupped hands as the small sun forms, lift it, then bow beneath
// its orbits. The alternating hand heights echo the inclination of the dial.
const orrery = choreograph(open,[
  [.102,body([0,-13,-3],-5,[16,5,-1],[24,-2,3])],
  [.143,arms([9,-29,29,74,-8],[-9,-34,33,-61,8])],
  [.203,body([-2,-23,-4],-8,[25,6,6],[27,-4,3])],
  [.251,arms([9,-19,43,78,-15],[-10,-18,44,-77,-13])],
  [.308,body([-3,-15,-1],-12,[9,8,5],[14,-8,4])],
  [.368,arms([33,-19,47,72,-12],[-31,6,48,-58,16])],
  [.459,body([4,-11,3],7,[3,1,-7],[3,8,-5])],
  [.507,arms([34,11,47,49,21],[-32,-17,46,-69,-12])],
  [.593,arms([20,-1,51,74,-14],[-22,1,51,-72,-14])],
  [.644,body([0,-5,-3],0,[-11,0,0],[-33,0,0])],
  [.682,arms([28,32,41,71,-11],[-29,32,40,-71,-11])],
  [.754,arms([62,8,24,34,11],[-63,7,25,-31,12])],
  [.789,body([0,-16,-1],0,[13,0,0],[6,0,0])],
  [.86,arms([53,-36,19,16],[-54,-35,18,-14])],
  [.89,body([0,-10,0],0,[17,0,0],[24,0,0])],
])

// The gate gathers from below. Balance on the back foot, draw one knee
// high, and fold the arms tightly before releasing the prepared blink.
const blink = choreograph(neutral,[
  [.085,body([5,-9,4],7,[9,8,-3],[3,21,-2])],
  [.14,arms([61,-16,12,-21],[-51,-32,21,-59])],
  [.211,body([-6,-23,-6],-25,[26,-15,8],[18,-21,7])],
  [.25,arms([32,-37,29,44],[-36,-31,35,-53])],
  [.294,feet([16,17,0,7,13],[-18,-11,-24])],
  [.341,body([-10,-16,-9],-22,[11,-5,3],[3,-4,4])],
  [.381,feet([16,12,-9,29,35],[-18,-11,-24])],
  [.415,arms([-4,-14,36,44,-12],[5,4,31,-42,-16])],
  [.448,body([-10,-6,-11],-16,[1,7,0],[8,-2,4])],
  [.494,feet([14,7,-7,39,42],[-18,-11,-24])],
  [.542,arms([-9,-19,24,69],[9,1,28,-65])],
  [.581,body([-11,-13,-9],-14,[17,8,0],[23,0,0])],
  [.629,feet([13,29,3,18,18],[-18,-11,-24])],
  [.678,body([3,-17,7],3,[6,8,-8],[-7,7,4])],
  [.692,arms([63,12,27,6,12],[-69,-10,24,-8,15])],
  [.701,feet([14,35,7],[-18,-11,-24])],
  [.748,body([8,-22,13],6,[18,6,-5],[8,5,0])],
  [.795,arms([51,-22,33,11],[-57,-24,14,-19])],
  [.858,body([-2,-15,1],-9,[9,1,2],[2,0,0])],
  [.897,feet([16,24,7,7,12],[-18,-11,-24])],
  [.957,feet([16,12,12],[-18,-11,-24])],
])

const arrest = {
  ...body([4,-14,9],11,[13,12,-5],[0,1,-3]),
  ...arms([64,-21,3,28],[-29,3,61,-23,21]),
  ...feet([18,25,5],[-21,-20,-37]),
}
const second = choreograph(neutral,[
  [.083,body([-3,-9,-2],-13,[6,-11,1],[6,-27,4])],
  [.122,arms([25,-21,33,1],[-34,7,36,-55,14])],
  [.182,feet([16,12,12],[-20,-16,-31,9,16])],
  [.23,body([-5,-17,-5],-23,[8,-13,8],[-17,-29,4])],
  [.254,arms([12,-22,39,19],[-51,33,21,-75,-11])],
  [.261,feet([16,12,12],[-21,-20,-37])],
  [.309,feet([17,18,9,7,12],[-21,-20,-37])],
  [.323,arms([29,-9,36,-11],[-22,2,32,6,-15])],
  [.35,body([2,-17,6],5,[10,11,-7],[1,2,-4])],
  [.371,feet([18,25,5],[-21,-20,-37])],
  [.399,arrest],[.683,arrest],
  [.712,arms([72,-11,12,47],[-44,7,52,-2,17])],
  [.746,body([7,-21,11],15,[21,17,-9],[11,15,3])],
  [.79,arms([54,-23,20,16],[-26,-29,38,-34])],
  [.826,body([0,-12,0],-6,[10,5,2],[8,-5,1])],
  [.846,feet([16,19,10,6,10],[-21,-20,-37])],
  [.895,feet([16,12,12],[-21,-20,-37])],
  [.945,feet([16,12,12],[-19,-16,-28,6,11])],
])

// The navigator keeps the chart steady with the right hand. A wrist dip
// precedes the change of direction, then the eye tracks to the high star.
const chart = {
  ...body([-2,-8,-1],-13,[1,13,2],[-10,7,4]),
  ...feet([18,13,13],[-21,-15,-27]),
  ...arms([39,6,39,54],[-15,-22,39,-70,-8]),
}
const north = choreograph(chart,[
  [.055,body([-2,-8,-1],-13,[1,13,2],[-10,7,4])],
  [.105,body([1,-9,1],-7,[8,14,-5],[16,5,1])],
  [.154,arms([14,-13,42,37,13],[-15,-22,41,-65,-6])],
  [.207,body([4,-11,2],-3,[4,18,-6],[-13,31,-5])],
  [.245,arms([46,5,41,31,-7],[-12,-16,39,-62,3])],
  [.302,arms([62,29,30,42,-14],[-23,-11,34,-61])],
  [.376,body([6,-9,1],4,[-6,11,-7],[-29,31,-8])],
  [.431,arms([50,43,27,23,-12],[-36,-12,36,-45])],
  [.49,body([2,-8,-1],-4,[-9,9,-3],[-31,5,-3])],
  [.562,arms([24,40,37,-9,8],[-22,2,46,-23,-6])],
  [.607,body([-4,-10,-3],-17,[-4,6,3],[-17,-27,5])],
  [.674,arms([8,17,41,13,9],[-54,15,34,-46,-12])],
  [.733,body([-6,-11,-3],-22,[1,5,6],[-5,-21,5])],
  [.797,arms([19,-7,40,44,2],[-48,2,43,-53])],
  [.856,body([-3,-11,-2],-15,[6,8,4],[5,0,4])],
  [.918,arms([32,-4,43,53],[-18,-20,41,-69,5])],
  [.978,chart],
])

const choirStart = {
  ...body([0,-17,-3],0,[13,0,0],[23,0,0]),
  ...feet([31,3,38],[-31,3,-38]),
  ...arms([8,-10,27,61],[-8,-10,27,-61]),
}
const choir = choreograph(choirStart,[
  [.026,choirStart],
  [.103,body([0,-27,-2],0,[23,0,0],[31,0,0])],
  [.134,arms([9,-28,37,69,-7],[-9,-28,37,-69,-7])],
  [.199,arms([38,-46,24,58,-9],[-38,-46,24,-58,-9])],
  [.238,body([0,-22,1],0,[12,0,0],[7,0,0])],
  [.315,arms([74,-15,21,44,-10],[-74,-15,21,-44,-10])],
  [.374,body([0,-10,-2],0,[-4,0,0],[-16,0,0])],
  [.444,arms([67,27,24,55,-14],[-67,27,24,-55,-14])],
  [.514,body([0,-8,-3],0,[-11,0,0],[-32,0,0])],
  [.556,arms([39,48,29,69,-11],[-39,48,29,-69,-11])],
  [.655,arms([11,37,37,22],[-11,37,37,-22])],
  [.687,body([0,-13,-1],0,[1,0,0],[-9,0,0])],
  [.759,arms([8,6,36,12,8],[-8,6,36,-12,8])],
  [.817,body([0,-25,2],0,[24,0,0],[32,0,0])],
  [.864,arms([8,-16,28,52],[-8,-16,28,-52])],
  [.944,choirStart],
])

const gate = choreograph(neutral,[
  [.084,body([-4,-11,-2],10,[5,15,4],[0,43,-5])],
  [.128,arms([33,5,36,20,14],[-11,-17,33,-30])],
  [.163,feet([16,12,12],[-28,-14,-32,10,13])],
  [.217,body([-13,-16,-4],17,[15,13,5],[14,46,-6])],
  [.235,feet([16,12,12],[-44,-13,-24])],
  [.265,arms([8,-28,36,55,-8],[1,-14,32,-22,-6])],
  [.293,feet([14,12,23,8,14],[-44,-13,-24])],
  [.333,body([-23,-20,-6],26,[14,18,3],[18,62,3])],
  [.351,feet([-1,16,45],[-44,-13,-24])],
  [.373,arms([49,-31,38,65,-12],[-20,2,43,-4,9])],
  [.421,arms([68,-2,32,51,-16],[-24,21,42,-25])],
  [.473,body([-17,-13,-2],24,[-6,18,-9],[-19,55,4])],
  [.508,arms([48,35,36,33,-12],[-29,28,39,-41,12])],
  [.559,arms([29,43,34,31,-11],[-49,14,31,-40,-13])],
  [.617,body([-25,-11,-8],10,[-9,16,7],[-12,53,7])],
  [.677,arms([60,18,39,5,21],[-68,-21,11,-32,8])],
  [.732,body([-18,-18,0],27,[12,13,-5],[3,51,-3])],
  [.774,arms([53,-15,40,17,7],[-38,-32,29,-5])],
  [.809,feet([0,15,37,7,9],[-44,-13,-24])],
  [.853,body([-11,-16,-4],11,[7,12,1],[6,36,0])],
  [.868,feet([16,12,12],[-44,-13,-24])],
  [.909,feet([16,12,12],[-29,-13,-28,8,12])],
  [.937,arms([31,-35,31,21],[-8,-19,29,-31])],
  [.967,feet([16,12,12],[-18,-11,-24])],
])

// A gathering eclipse takes the caster's weight. The raised right knee and
// the trailing left foot settle at different times after the release.
const totality = choreograph(open,[
  [.068,body([-2,-12,1],-8,[6,-13,4],[12,-27,3])],
  [.106,arms([-4,-21,38,63],[4,5,31,-67])],
  [.148,body([-4,-31,-2],-13,[36,-7,11],[38,-15,0])],
  [.175,arms([10,-37,32,67,-8],[-9,-33,36,-74,1])],
  [.24,body([0,-21,1],0,[13,0,0],[6,0,0])],
  [.262,arms([62,-28,23,55],[-62,-28,23,-55])],
  [.319,body([1,-6,0],7,[-8,6,-5],[-19,11,-1])],
  [.357,feet([21,2,25,13,17],[-20,-4,-24,19,24])],
  [.379,arms([71,23,19,44,-17],[-73,16,18,-48,-14])],
  [.413,body([0,15,1],11,[-15,3,-5],[-31,13,-4])],
  [.458,feet([17,-6,23,34,29],[-16,7,-15,60,39])],
  [.499,arms([47,43,26,65,-10],[-49,37,25,-67,-14])],
  [.539,body([-2,24,3],7,[-18,-5,1],[-39,0,2])],
  [.588,feet([13,-13,18,34,39],[-13,13,-12,66,51])],
  [.617,arms([9,48,26,11,-8],[-9,48,26,-11,-8])],
  [.648,body([0,21,2],-3,[-6,0,3],[-13,0,1])],
  [.693,arms([23,16,48,4,6],[-23,16,48,-4,6])],
  [.717,feet([22,2,25,10,16],[-21,0,-23,23,27])],
  [.731,body([2,-7,5],3,[13,6,-5],[17,3,-3])],
  [.755,feet([24,1,26],[-23,-1,-24,8,10])],
  [.772,arms([53,-36,26,-21,17],[-54,-37,23,25,12])],
  [.795,feet([24,1,26],[-24,-1,-26])],
  [.815,body([2,-34,4],3,[38,4,-2],[43,3,0])],
  [.865,arms([57,-29,18,5],[-58,-28,16,-3])],
  [.917,body([0,-17,-1],0,[12,0,1],[1,0,0])],
])

const gold = '#ffd485', blue = '#7defff', violet = '#b98bff', white = '#fff5d8'
const caster = { group:'ritual', weapon:'none', loop:false } as const

const rituals: Motion[] = [
  {
    ...caster, id:'meridian-trace', title:'자오선 각인', en:'Meridian Inscription',
    duration:2.83, sample:meridian, yaw:-23, height:2.94,
    tags:['시간술사','마법진','룬','각인','천문','궤적'],
    markers:[{at:.137,label:'집중'},{at:.238,label:'기점'},{at:.482,label:'정점'},{at:.658,label:'긋기'},{at:.74,label:'봉인'}],
    cues:[
      {at:.067,end:.818,kind:'rune',anchor:'gripL',scale:.58,color:gold},
      {at:.128,end:.813,kind:'rune',anchor:'gripR',scale:.74,color:blue},
      {at:.228,end:.732,kind:'slash',anchor:'gripR',scale:.72,color:gold},
      {at:.715,end:.91,kind:'burst',anchor:'gripR',scale:.71,color:white},
    ],
  },
  {
    ...caster, id:'orrery-call', title:'손안의 천구', en:'Pocket Orrery',
    duration:3.79, sample:orrery, yaw:-24, height:2.94,
    tags:['천체','소환','태양','궤도','행성','시간술사'],
    markers:[{at:.143,label:'모으기'},{at:.251,label:'점화'},{at:.459,label:'공전'},{at:.682,label:'들어 올리기'},{at:.789,label:'경례'}],
    cues:[
      {at:.186,end:.834,kind:'heal',anchor:'gripL',color:gold},
      {at:.212,end:.759,kind:'rune',anchor:'floor',scale:.82,color:blue},
      {at:.712,end:.888,kind:'spark',anchor:'gripR',scale:.86,color:white},
    ],
  },
  {
    ...caster, id:'blink-coordinates', title:'공간 도약 준비', en:'Blink Coordinates',
    duration:2.56, sample:blink, yaw:-39, height:2.87,
    tags:['텔레포트','순간이동','좌표','집중','도약','시전'],
    markers:[{at:.14,label:'조준'},{at:.294,label:'딛기'},{at:.448,label:'좌표 고정'},{at:.581,label:'압축'},{at:.701,label:'풀기'}],
    cues:[
      {at:.133,end:.753,kind:'rune',anchor:'floor',scale:.89,color:violet},
      {at:.235,end:.721,kind:'shadow',anchor:'chest',scale:.8,color:blue},
      {at:.604,end:.80,kind:'burst',anchor:'chest',scale:.89,color:white},
      {at:.701,end:.872,kind:'dust',anchor:'footL',scale:.79},
    ],
  },
  {
    ...caster, id:'arrested-second', title:'멈춰 선 찰나', en:'Arrested Second',
    duration:3.13, sample:second, yaw:-34, height:3.41, focus:[-.192,1,0],
    tags:['시계','시간 정지','정지','시침','시간술사'],
    markers:[{at:.122,label:'초침'},{at:.254,label:'당기기'},{at:.399,label:'정지'},{at:.683,label:'재개'},{at:.79,label:'반동'}],
    cues:[
      {at:.119,end:.856,kind:'rune',anchor:'chest',scale:1.08,color:gold},
      {at:.272,end:.399,kind:'slash',anchor:'gripR',color:blue,scale:.8},
      {at:.35,end:.788,kind:'rune',anchor:'gripR',scale:.7,color:blue},
      {at:.696,end:.856,kind:'burst',anchor:'gripR',scale:.69,color:white},
    ],
  },
  {
    ...caster, id:'polar-guidance', title:'북극성의 인도', en:'Polar Guidance',
    duration:4.74, sample:north, yaw:-17, height:3.09, loop:true,
    tags:['별자리','점성술','천문','항해','관측','반복'],
    markers:[{at:.105,label:'별지도'},{at:.302,label:'첫 별'},{at:.49,label:'천정'},{at:.674,label:'길 찾기'},{at:.918,label:'정렬'}],
    cues:[
      {at:0,end:1,kind:'rune',anchor:'head',color:blue},
      {at:.019,end:.937,kind:'rune',anchor:'gripR',scale:.62,color:gold},
      {at:.297,end:.567,kind:'spark',anchor:'gripL',scale:.62,color:white},
    ],
  },
  {
    ...caster, id:'chorus-circle', title:'공명의 합창', en:'Circle of Voices',
    duration:4.23, sample:choir, yaw:-14, height:3.19, loop:true,
    tags:['합동 의식','단체','공명','기도','동기화','반복'],
    markers:[{at:.103,label:'들숨'},{at:.315,label:'펼치기'},{at:.556,label:'합창'},{at:.759,label:'합장'},{at:.864,label:'날숨'}],
    cues:[
      {at:0,end:1,kind:'rune',anchor:'floor',scale:1.01,color:gold},
      {at:.113,end:.869,kind:'heal',anchor:'chest',color:blue},
    ],
  },
  {
    ...caster, id:'vesper-gate', title:'황혼의 문', en:'Vesper Gate',
    duration:3.66, sample:gate, yaw:-20, height:2.98, focus:[.273,1,0],
    tags:['차원문','포털','관문','개방','순간이동'],
    markers:[{at:.128,label:'응시'},{at:.265,label:'결계'},{at:.421,label:'돌리기'},{at:.559,label:'개방'},{at:.774,label:'봉합'}],
    cues:[
      {at:.197,end:.899,kind:'rune',anchor:'gripL',color:violet},
      {at:.325,end:.604,kind:'slash',anchor:'gripL',color:gold,scale:.73},
      {at:.523,end:.745,kind:'spark',anchor:'gripR',color:blue,scale:.61},
      {at:.782,end:.939,kind:'dust',anchor:'floor',scale:.91,color:violet},
    ],
  },
  {
    ...caster, id:'totality-overture', title:'개기일식의 서곡', en:'Totality Overture',
    duration:4.34, sample:totality, yaw:-18, height:3.66, focus:[0,1.25,0],
    tags:['궁극기','개기일식','일식','부유','공중','피날레'],
    markers:[{at:.148,label:'그림자'},{at:.319,label:'이륙'},{at:.539,label:'개기식'},{at:.617,label:'중첩'},{at:.755,label:'낙하'},{at:.815,label:'잔광'}],
    cues:[
      {at:.106,end:.87,kind:'rune',anchor:'floor',color:violet,scale:1.17},
      {at:.153,end:.801,kind:'shadow',anchor:'head',color:gold},
      {at:.303,end:.708,kind:'heal',anchor:'gripR',scale:.47,color:gold},
      {at:.302,end:.709,kind:'heal',anchor:'gripL',scale:.47,color:blue},
      {at:.745,end:.934,kind:'burst',anchor:'floor',scale:1.20,color:gold},
      {at:.754,end:.916,kind:'dust',anchor:'floor',scale:1.47},
    ],
  },
]
export default rituals
