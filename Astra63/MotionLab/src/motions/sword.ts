import { Euler, Quaternion } from 'three'
import { rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// World-space shoulder-to-wrist aim: elevation, azimuth, elbow swivel,
// flexion and optional pronation. Separate blade aim lets the wrist trail
// the hips through a cut without the point taking a shortcut through the body.
type Arm = [up:number, yaw:number, swivel:number, bend:number, twist?:number]
export type Beat = [
  at:number, move:V, body:V, turn:number, right:Arm,
  blade:V, left:Arm, gaze?:V,
]
export type Step = [at:number, x:number, lift:number, z:number, yaw:number, rock?:number]

const DEG = 180 / Math.PI
const rotation = new Euler(0, 0, 0, 'YXZ')
const part = new Quaternion()
const inverseChest = new Quaternion()
const upper = new Quaternion()
const lower = new Quaternion()
const relative = new Quaternion()
const split = new Quaternion()

function angles(q:Quaternion):V {
  const e = rotation.setFromQuaternion(q, 'YXZ')
  return [e.x * DEG, e.y * DEG, e.z * DEG]
}

function orient(q:Quaternion, [x,y,z]:V) {
  return q.setFromEuler(rotation.set(rad(x),rad(y),rad(z)))
}

function solveArm(p:Pose, side:'R'|'L') {
  const shoulder = side === 'R' ? 'upperArmR' : 'upperArmL'
  const elbow = side === 'R' ? 'forearmR' : 'forearmL'
  const [up, yaw, swivel] = p[shoulder]!
  const [bend, twist] = p[elbow]!
  // Angle between the humerus and the chord from shoulder to wrist.
  const offset = Math.atan2(.265 * Math.sin(rad(bend)), .30 + .265 * Math.cos(rad(bend)))
  orient(upper, [-up, yaw, swivel]).multiply(orient(part, [offset*DEG-90,0,0]))
  p[shoulder] = angles(relative.copy(inverseChest).multiply(upper))
  orient(lower, [-bend,0,0]).multiply(orient(part, [0,twist,0]))
  p[elbow] = angles(lower)

  if (side === 'R') {
    const [rise, bearing, edge] = p.gripR!
    upper.multiply(lower).invert()
    relative.copy(upper).multiply(orient(part, [-rise,bearing,edge]))
    // Divide the remaining rotation between the wrist and the enclosed hilt.
    p.handR = angles(split.identity().slerp(relative,.64))
    p.gripR = angles(split.invert().multiply(relative))
  }
}

function stepKeys(side:'L'|'R', steps:Step[]):[number,Pose][] {
  // Express each contact in terms of the ball of the boot. Keep it fixed
  // through turns, including a pivot that starts midway through a phrase.
  let axis=0
  return steps.map(([at,x,lift,z,yaw,rock=0],i) => {
    const last=steps[i-1]
    if(!last || lift || last[2] || x!==last[1] || z!==last[3]) axis=rad(yaw)
    const anchor:V=[x+.156*Math.sin(axis),.08+lift,z+.156*Math.cos(axis)]
    return [at, side==='R'
      ? {ankleR:anchor,footR:[rock,yaw,0]}
      : {ankleL:anchor,footL:[rock,yaw,0]}]
  })
}

function sole(p:Pose, side:'L'|'R') {
  const point = side === 'R' ? p.ankleR! : p.ankleL!
  const [rock,heading] = side === 'R' ? p.footR! : p.footL!
  const a = rad(rock), y = rad(heading)
  // Rotate around the boot's planted edge. Above 28° its raised tip
  // overtakes the flat portion of the toe as the lowest point.
  const front = rock<0 ? -.072 : .156
  const drift = a>Math.atan2(.018,.034)
    ? Math.hypot(.018,.034)-.19*Math.cos(a)+.062*Math.sin(a)
    : front*(1-Math.cos(a))+.08*Math.sin(a)-.156
  point[0] += Math.sin(y)*drift
  point[2] += Math.cos(y)*drift
  point[1] += Math.max(.08*Math.cos(a) + front*Math.sin(a),
    .062*Math.cos(a) + .19*Math.sin(a)) - .08
  const axis = rad(p.root![1])
  const s = side === 'R' ? -1 : 1
  p[side === 'R' ? 'poleR' : 'poleL'] = [
    p.move![0]+.18*s*Math.cos(axis)+.8*Math.sin(y)+.2*Math.sin(axis),
    p.move![1]+.58,
    p.move![2]-.18*s*Math.sin(axis)+.8*Math.cos(y)+.2*Math.cos(axis),
  ]
}

/** Attach planted feet to a sparse body curve. All three sword schools share boots. */
export function footwork(frames:[number,Pose][], right:Step[], left:Step[]) {
  const curve=track([...frames,...stepKeys('R',right),...stepKeys('L',left)])
  return (t:number)=>{
    const p=curve(t)
    sole(p,'R')
    sole(p,'L')
    return p
  }
}

const front:Step = [0,-.194,0,.19,-8]
const rear:Step = [0,.219,0,-.2,36]
const guard:Beat = [0,[0,-.09,0],[6,15,-3],-4, [-34,-9,-27,78,-40],[28,7,12],[-33,-18,29,98]]
function at<T extends Beat|Step>(t:number,k:T):T {
  return [t,...k.slice(1)] as T
}

export function sequence(beats:Beat[], right:Step[]=[front], left:Step[]=[rear]) {
  const frames:[number,Pose][] = beats.map(([t,move,[pitch,yaw,bank],turn,r,blade,l,gaze]) => [t,{
    move, root:[.2*pitch,yaw,.22*bank],
    spine:[.36*pitch,.4*turn,.35*bank], chest:[.44*pitch,.6*turn,.43*bank],
    head:gaze ?? [pitch*.23-1,(yaw+turn)*.18,bank*.15],
    upperArmR:[r[0],r[1],r[2]], forearmR:[r[3],r[4]??0,0], gripR:blade,
    upperArmL:[l[0],l[1],l[2]], forearmL:[l[3],l[4]??22,0],
  }])
  const curve = footwork(frames,right,left)
  return (t:number):Pose => {
    const p=curve(t)
    orient(inverseChest,p.root!).multiply(orient(part,p.spine!)).multiply(orient(part,p.chest!)).invert()
    relative.copy(inverseChest).multiply(orient(part,p.head!))
    p.neck = angles(split.identity().slerp(relative,.57))
    p.head = angles(split.invert().multiply(relative))
    solveArm(p,'R')
    solveArm(p,'L')
    return p
  }
}

const crescent:Motion = {
  id:'azure-crescent', title:'청월 가르기', en:'Azure Crescent',
  group:'sword', weapon:'sword', duration:2.36, loop:false,
  yaw:-23, focus:[-.043,.91,.22], height:2.94, tags:['차지','횡베기'],
  markers:[{at:.12,label:'모으기'},{at:.37,label:'내딛기'},{at:.50,label:'베기'},{at:.74,label:'회수'}],
  cues:[
    {at:.14,end:.445,kind:'rune',anchor:'floor',scale:.8,color:'#54dffd'},
    {at:.20,end:.47,kind:'frost',anchor:'tipR',scale:.6,color:'#62dcff'},
    {at:.423,end:.628,kind:'slash',anchor:'tipR',scale:1.08,color:'#70ebff'},
    {at:.454,end:.61,kind:'dust',anchor:'footR',scale:.72},
    {at:.50,end:.62,kind:'spark',anchor:'tipR',scale:.76,color:'#fff4c6'},
  ],
  sample:sequence([
    guard,
    [.13,[-.018,-.115,-.035],[8,2,-5],-18, [-24,-21,-31,92,-45],[43,-28,22],[-34,-4,31,91]],
    [.28,[.034,-.176,-.098],[12,-20,-9],-37, [-13,-66,-33,69,-78],[25,-126,58],[-19,29,24,56]],
    [.355,[.042,-.19,-.115],[14,-22,-10],-40, [-15,-78,-34,58,-82],[18,-145,66],[-18,32,23,49]],
    [.417,[.017,-.167,-.042],[12,-4,-7],-35, [-13,-72,-26,50,-93],[13,-132,71],[-22,31,30,64]],
    [.461,[-.037,-.165,.079],[9,20,-2],-9, [-11,-33,-18,33,-94],[6,-82,74],[-26,46,41,88]],
    [.50,[-.083,-.169,.182],[10,35,5],9, [-9,28,-17,17,-88],[-12,9,73],[-34,104,48,87]],
    [.553,[-.087,-.19,.231],[15,40,11],25, [-21,79,-42,38,-108],[-22,72,78],[-32,141,32,59]],
    [.627,[-.07,-.187,.22],[18,38,13],29, [-34,88,-55,54,-107],[-11,94,89],[-28,149,30,50]],
    [.729,[-.047,-.158,.177],[13,33,8],22, [-37,83,-56,66,-101],[-6,92,85],[-32,135,34,61]],
    [.841,[.014,-.115,.009],[5,20,1],1, [-32,32,-47,84,-61],[17,52,44],[-38,48,30,90]],
    [.929,[.016,-.076,-.023],[3,12,-3],-8, [-30,-7,-29,83,-39],[32,9,14],[-34,-12,28,101]],
    at(1,guard),
  ],[
    front,at(.34,front),[.403,-.233,.092,.281,-9,-5],[.455,-.243,0,.482,-5],
    [.745,-.243,0,.482,-5],[.837,-.21,.075,.335,-7,9],at(.91,front),
  ],[
    rear,at(.431,rear),[.553,.219,0,-.2,31,12],[.699,.219,0,-.2,31,9],at(.811,rear),
  ]),
}

const thrust:Motion = {
  id:'star-piercer', title:'별빛 관통', en:'Star Piercer',
  group:'sword', weapon:'sword', duration:1.74, loop:false,
  yaw:-64, focus:[-.06,.91,.966], height:2.52, tags:['직선','돌진'],
  markers:[{at:.19,label:'견제'},{at:.35,label:'전진'},{at:.487,label:'찌르기'},{at:.69,label:'이탈'}],
  cues:[
    {at:.325,end:.50,kind:'dust',anchor:'footL',scale:.7},
    {at:.36,end:.535,kind:'lightning',anchor:'tipR',scale:.58,color:'#ffde86'},
    {at:.487,end:.619,kind:'spark',anchor:'tipR',scale:1.05,color:'#ffdd85'},
    {at:.51,end:.698,kind:'dust',anchor:'footR',scale:.94},
  ],
  sample:sequence([
    guard,
    [.12,[.014,-.082,-.04],[5,9,0],-13, [-39,-20,-22,84,-24],[22,6,10],[-27,-12,28,78]],
    [.255,[.068,-.187,-.13],[14,0,2],-22, [-56,-39,-27,100,-24],[12,6,7],[-16,10,31,55]],
    [.325,[.065,-.199,-.12],[16,4,2],-19, [-56,-36,-26,99,-24],[12,8,5],[-13,22,32,48]],
    [.397,[-.014,-.12,.072],[11,26,-4],5, [-41,-8,-16,70,-14],[11,7,4],[-24,93,36,67]],
    [.456,[-.076,-.15,.292],[14,42,-7],13, [-21,-4,-10,31,-12],[12,3,2],[-17,149,22,38]],
    [.493,[-.12,-.211,.439],[19,49,-7],13, [-13,-5,-7,12,-11],[10,0,0],[-12,171,19,23]],
    [.534,[-.14,-.246,.483],[21,49,-8],14, [-14,-5,-7,16,-10],[11,-1,0],[-10,174,15,17]],
    [.612,[-.12,-.228,.45],[20,46,-7],13, [-16,-4,-7,19,-13],[11,-1,2],[-17,168,21,24]],
    [.709,[-.047,-.183,.231],[13,32,-4],5, [-32,-19,-24,63,-20],[13,5,10],[-33,113,32,63]],
    [.824,[.045,-.104,-.023],[4,14,2],-7, [-41,-15,-33,94,-32],[21,12,13],[-39,14,31,94]],
    [.909,[.023,-.11,-.028],[7,11,0],-12, [-37,-13,-30,84,-37],[32,6,17],[-37,-12,30,99]],
    at(1,guard),
  ],[
    front,at(.303,front),[.403,-.214,.111,.473,-5,-11],[.479,-.218,.033,.773,-2,-9],
    [.515,-.218,0,.825,-2],[.673,-.218,0,.825,-2],[.768,-.201,.084,.473,-4,14],at(.867,front),
  ],[
    rear,at(.316,rear),[.422,.219,0,-.2,25,19],[.518,.219,0,-.2,14,40],
    [.63,.219,0,-.2,14,37],[.76,.219,0,-.2,32,7],at(.824,rear),
  ]),
}

const dawn:Motion = {
  id:'rising-dawn', title:'여명 올려베기', en:'Rising Dawn',
  group:'sword', weapon:'sword', duration:1.88, loop:false,
  yaw:-45, focus:[-.06,1.34,.30], height:3.25, tags:['상승','띄우기'],
  markers:[{at:.25,label:'웅크리기'},{at:.397,label:'발구르기'},{at:.473,label:'올려베기'},{at:.66,label:'정점'}],
  cues:[
    {at:.352,end:.51,kind:'dust',anchor:'footL',scale:.69},
    {at:.371,end:.576,kind:'fire',anchor:'tipR',scale:.65,color:'#ffbe56'},
    {at:.39,end:.651,kind:'slash',anchor:'tipR',scale:.98,color:'#ffce79'},
    {at:.477,end:.64,kind:'spark',anchor:'tipR',scale:.7,color:'#ffe6ad'},
  ],
  sample:sequence([
    guard,
    [.117,[.027,-.127,.026],[11,2,5],-17, [-34,-39,-35,82,-56],[16,-28,41],[-21,9,31,88]],
    [.253,[.079,-.25,.015],[19,-15,13],-28, [-38,-63,-25,63,-92],[-22,-83,99],[-12,19,33,67]],
    [.336,[.082,-.303,-.02],[23,-18,17],-30, [-44,-57,-18,52,-103],[-29,-88,121],[-9,18,32,59]],
    [.406,[.003,-.265,.048],[19,3,14],-22, [-47,-31,-18,41,-111],[-25,-59,137],[-19,31,32,61]],
    [.47,[-.099,-.154,.155],[11,26,7],1, [-20,5,-14,21,-121],[-10,-15,146],[-26,91,38,70]],
    [.523,[-.12,-.064,.213],[1,36,-4],10, [12,21,-18,23,-123],[22,6,145],[-37,129,26,56]],
    [.599,[-.116,-.034,.219],[-9,38,-12],21, [45,43,-24,46,-124],[52,37,122],[-47,151,24,41]],
    [.657,[-.096,-.066,.188],[-8,35,-10],22, [47,46,-23,58,-116],[59,48,100],[-49,147,24,38]],
    [.746,[-.063,-.125,.111],[2,27,-6],13, [23,38,-31,79,-81],[49,38,76],[-42,108,29,61]],
    [.887,[.004,-.083,.006],[5,16,-3],-4, [-30,-1,-27,82,-42],[35,13,27],[-36,-5,31,91]],
    at(1,guard),
  ],[
    front,at(.211,front),[.303,-.248,.076,.301,-9,-6],[.378,-.257,0,.401,-8],
    [.677,-.257,0,.401,-8],[.788,-.23,.042,.312,-9,8],at(.891,front),
  ],[
    rear,at(.358,rear),[.493,.219,0,-.2,26,24],[.599,.219,0,-.2,21,42],
    [.663,.219,0,-.2,22,35],at(.811,rear),
  ]),
}

const flurry:Motion = {
  id:'triune-cleave', title:'섬광 삼연참', en:'Triune Cleave',
  group:'sword', weapon:'sword', duration:2.11, loop:false,
  yaw:-32, focus:[-.035,1.07,.31], height:3.14, tags:['콤보','연속 공격'],
  markers:[{at:.214,label:'사선 베기'},{at:.421,label:'되치기'},{at:.671,label:'마무리'},{at:.83,label:'회수'}],
  cues:[
    {at:.151,end:.304,kind:'slash',anchor:'tipR',scale:.84,color:'#ffd897'},
    {at:.214,end:.304,kind:'spark',anchor:'tipR',scale:.5,color:'#fff1c9'},
    {at:.353,end:.526,kind:'slash',anchor:'tipR',scale:.83,color:'#93e7ff'},
    {at:.421,end:.52,kind:'spark',anchor:'tipR',scale:.5,color:'#dcf6ff'},
    {at:.574,end:.766,kind:'slash',anchor:'tipR',scale:1.05,color:'#ffbe68'},
    {at:.66,end:.813,kind:'dust',anchor:'footR',scale:.9},
    {at:.678,end:.827,kind:'burst',anchor:'tipR',scale:.76,color:'#ffd192'},
  ],
  sample:sequence([
    guard,
    [.085,[.033,-.145,-.045],[8,-9,-4],-26, [-6,-53,-38,87,-61],[54,-84,43],[-18,12,33,82]],
    [.139,[.037,-.165,-.071],[10,-11,-7],-29, [6,-61,-40,83,-69],[51,-118,54],[-16,15,30,72]],
    [.184,[-.036,-.128,.061],[6,18,1],-9, [2,-31,-34,61,-74],[35,-57,52],[-24,43,41,83]],
    [.214,[-.081,-.14,.133],[9,32,5],10, [-12,16,-17,28,-74],[3,-1,53],[-24,108,37,78]],
    [.274,[-.094,-.192,.19],[16,37,11],25, [-33,70,-49,47,-84],[-26,64,47],[-28,136,31,60]],
    [.321,[-.082,-.197,.174],[17,32,12],23, [-47,74,-53,55,-32],[-5,81,5],[-29,126,28,68]],
    [.374,[-.052,-.162,.14],[12,21,5],18, [-34,29,-24,45,28],[-4,74,-54],[-29,97,34,80]],
    [.421,[.009,-.117,.119],[5,-3,0],10, [-9,-13,-22,22,54],[1,9,-94],[-36,61,33,76]],
    [.479,[.063,-.095,.111],[1,-19,-7],-19, [6,-78,2,42,53],[43,-51,-91],[-27,21,30,60]],
    [.53,[.084,-.14,.091],[-3,-24,-13],-22, [7,-75,-22,65,6],[67,-88,-22],[-18,14,25,62]],
    [.585,[.054,-.168,.121],[-1,-6,-12],-17, [21,-50,-32,78,-27],[68,-91,13],[-16,32,27,75]],
    [.631,[-.033,-.115,.244],[7,17,-5],0, [16,-19,-26,52,-41],[38,-44,27],[-22,69,41,83]],
    [.671,[-.118,-.176,.384],[18,36,2],12, [-23,13,-35,18,-59],[-4,4,29],[-24,133,33,60]],
    [.727,[-.143,-.246,.421],[23,40,10],18, [-48,45,-46,32,-62],[-32,33,30],[-23,147,24,42]],
    [.798,[-.107,-.215,.36],[19,33,9],12, [-49,46,-51,55,-60],[-25,38,25],[-32,131,30,56]],
    [.907,[.02,-.095,.039],[7,18,2],-1, [-39,9,-37,83,-43],[16,22,21],[-36,23,30,89]],
    at(1,guard),
  ],[
    front,at(.111,front),[.154,-.221,.066,.296,-9,-8],[.204,-.225,0,.386,-6],
    [.524,-.225,0,.386,-6],[.596,-.213,.10,.533,-5,-7],[.662,-.227,0,.706,-3],
    [.818,-.227,0,.706,-3],[.874,-.219,.104,.486,-7,17],at(.952,front),
  ],[
    rear,at(.214,rear),[.308,.22,.045,-.106,32,11],[.391,.224,0,-.03,35],
    [.583,.224,0,-.03,35],[.704,.224,0,-.03,26,17],[.721,.224,0,-.03,26,14],
    [.765,.228,.044,-.089,32,9],at(.816,rear),
  ]),
}

/** Preserve takeoff and landing keys, with gravity determining the apex. */
function flight(sample:Motion['sample'], duration:number, start:number, land:number) {
  const a=sample(start).move!, b=sample(land).move!
  const fall=.5*9.81*((land-start)*duration)**2
  return (t:number) => {
    const p=sample(t)
    if(t>start && t<land) {
      const u=(t-start)/(land-start)
      p.move = [
        a[0]+(b[0]-a[0])*u,
        a[1]+(b[1]-a[1])*u+fall*u*(1-u),
        a[2]+(b[2]-a[2])*u,
      ]
    }
    return p
  }
}

const vaultTime = 2.34
const vault:Motion = {
  id:'thunder-vault', title:'낙뢰 내려찍기', en:'Thunder Vault',
  group:'sword', weapon:'sword', duration:vaultTime, loop:false,
  yaw:-61, focus:[-.09,1.42,.35], height:3.8, tags:['점프','강타'],
  markers:[{at:.206,label:'압축'},{at:.313,label:'도약'},{at:.535,label:'착지'},{at:.575,label:'내려찍기'}],
  cues:[
    {at:.284,end:.453,kind:'dust',anchor:'footL',scale:.95},
    {at:.356,end:.581,kind:'lightning',anchor:'tipR',scale:.77,color:'#8caaff'},
    {at:.446,end:.626,kind:'slash',anchor:'tipR',scale:1.15,color:'#a5c5ff'},
    {at:.535,end:.703,kind:'dust',anchor:'footR',scale:.87},
    {at:.575,end:.774,kind:'burst',anchor:'tipR',scale:1.2,color:'#b6ceff'},
    {at:.578,end:.741,kind:'spark',anchor:'tipR',scale:.99,color:'#ffdf91'},
  ],
  sample:flight(sequence([
    guard,
    [.114,[.025,-.149,-.05],[14,3,5],-17, [-13,-38,-44,80,-35],[36,-32,12],[-27,19,25,71]],
    [.206,[.039,-.338,-.093],[25,-10,9],-23, [0,-35,-42,107,-19],[70,-19,9],[-19,17,28,64]],
    [.265,[.018,-.235,-.048],[17,-9,6],-21, [19,-30,-41,114,-12],[103,-5,6],[-3,16,29,48]],
    [.313,[-.015,.011,.038],[5,-8,0],-19, [39,-42,-43,93,-39],[135,11,0],[7,21,27,43],[6,0,0]],
    [.391,[-.038,.27,.222],[-12,-4,-8],-16, [52,-61,-39,86,-58],[172,10,-13],[9,29,22,35],[14,0,0]],
    [.448,[-.058,.26,.355],[-11,7,-7],-9, [52,-30,-25,65,-34],[137,13,-6],[2,43,32,42],[16,1,2]],
    [.479,[-.069,.157,.429],[-1,19,-4],0, [46,-21,-24,46,-18],[96,6,5],[-19,79,36,61],[15,1,1]],
    [.512,[-.081,-.008,.507],[10,24,1],7, [14,-8,-18,25,-14],[43,0,5],[-25,114,40,66],[14,0,0]],
    [.535,[-.089,-.131,.561],[16,28,3],9, [-25,-9,-25,15,-19],[8,-1,5],[-30,139,32,47],[16,1,1]],
    [.575,[-.125,-.289,.589],[28,32,7],13, [-55,-22,-35,20,-22],[-32.5,1,3],[-19,155,27,36],[23,4,0]],
    [.608,[-.128,-.321,.602],[31,31,8],14, [-54,-26,-42,29,-24],[-28,1,4],[-11,159,25,31],[24,4,0]],
    [.692,[-.124,-.299,.57],[28,29,8],12, [-54,-24,-43,30,-21],[-27,1,5],[-16,150,28,34],[19,4,0]],
    [.779,[-.018,-.153,.342],[12,21,1],7, [-54,-29,-43,58,-25],[-7,6,9],[-37,99,34,66]],
    [.898,[-.059,-.132,.106],[9,12,-2],-8, [-36,-15,-32,83,-34],[21,1,8],[-29,-7,32,88]],
    at(1,guard),
  ],[
    front,at(.234,front),[.313,-.237,.223,.48,-6,11],[.402,-.255,.616,.602,-4,14],
    [.475,-.216,.365,.85,-5,-6],[.513,-.233,.145,.913,-4,-7],
    [.535,-.238,0,.924,-4,-5],[.558,-.238,0,.924,-4],[.706,-.238,0,.924,-4],
    [.768,-.243,.126,.582,-6,22],at(.837,front),
  ],[
    rear,at(.214,rear),[.313,.219,0,-.2,25,46],[.386,.182,.4,-.234,16,59],
    [.446,.155,.385,-.082,17,55],[.513,.178,.081,.169,22,21],
    [.535,.188,0,.207,23,14],[.585,.188,0,.207,28],
    [.841,.188,0,.207,28],[.91,.212,.08,.051,35,13],at(.972,rear),
  ]),vaultTime,.313,.535),
}

const wheel:Motion = {
  id:'umbra-wheel', title:'그림자 회전검', en:'Umbra Wheel',
  group:'sword', weapon:'sword', duration:2.19, loop:false,
  yaw:-18, focus:[-.19,.9,.29], height:3.26, tags:['회전','광역'],
  markers:[{at:.134,label:'비틀기'},{at:.24,label:'회전'},{at:.394,label:'후방 베기'},{at:.613,label:'전방 베기'}],
  cues:[
    {at:.193,end:.379,kind:'dust',anchor:'footL',scale:.65},
    {at:.247,end:.688,kind:'shadow',anchor:'tipR',scale:.68,color:'#9974ed'},
    {at:.277,end:.718,kind:'slash',anchor:'tipR',scale:.88,color:'#b997ff'},
    {at:.569,end:.76,kind:'dust',anchor:'footL',scale:.78},
    {at:.613,end:.759,kind:'spark',anchor:'tipR',scale:.84,color:'#fad6ff'},
  ],
  sample:sequence([
    guard,
    [.132,[.047,-.197,-.044],[16,-25,6],-33, [-32,-59,-28,71,-62],[-5,-89,57],[-28,22,34,59]],
    [.225,[-.066,-.125,.133],[12,0,8],-31, [-27,-89,-23,42,-77],[-21,-132,76],[-32,14,36,91],[4,15,2]],
    [.29,[-.239,-.075,.187],[6,56,6],-31, [-23,-28,-23,31,-84],[-19,-59,79],[-31,37,42,107],[1,70,0]],
    [.355,[-.356,-.049,.349],[3,131,4],-28, [-19,52,-19,24,-87],[-18,18,83],[-29,110,45,112],[0,140,0]],
    [.422,[-.267,-.044,.529],[2,211,2],-24, [-16,140,-18,19,-89],[-17,108,86],[-26,198,44,114],[1,235,0]],
    [.491,[-.099,-.066,.472],[5,298,3],-23, [-17,232,-16,19,-91],[-19,191,86],[-28,290,42,106],[3,325,1]],
    [.535,[-.094,-.129,.284],[11,349,7],-14, [-19,292,-15,22,-93],[-22,252,89],[-32,358,36,92],[4,374,1]],
    [.597,[-.088,-.183,.127],[14,382,11],19, [-24,359,-17,16,-94],[-18,337,95],[-34,451,36,76],[5,367,2]],
    [.635,[-.071,-.202,.087],[17,388,10],33, [-19,411,-19,21,-99],[-8,399,101],[-32,489,34,58],[5,369,2]],
    [.701,[-.052,-.193,.073],[14,384,4],36, [-12,455,-48,49,-112],[12,454,112],[-22,506,32,44],[3,371,0]],
    [.779,[-.022,-.141,.062],[10,378,1],28, [-14,431,-43,73,-84],[25,438,76],[-27,481,31,68],[1,368,0]],
    [.919,[.015,-.075,-.013],[5,373,-2],-3, [-29,356,-30,83,-43],[35,377,19],[-34,352,31,101],[0,361,-1]],
    [1,guard[1],[6,375,-3],-4, [-34,351,-27,78,-40],[28,367,12],[-33,342,29,98],[.38,361.98,-.45]],
  ],[
    front,at(.196,front),[.253,-.194,0,.19,18,18],[.355,-.194,0,.19,127,24],
    [.422,-.194,0,.19,211,24],[.491,-.194,0,.19,298,21],[.562,-.194,0,.19,352],
  ],[
    rear,at(.183,rear),[.235,.202,.047,-.143,44,22],[.29,-.238,.177,-.149,75,39],
    [.355,-.68,.245,.33,145,47],[.422,-.382,.257,.791,224,51],[.491,.166,.164,.61,318,38],
    [.535,.242,.06,.129,377,28],[.569,.219,0,-.2,396],
  ]),
}

const riposte:Motion = {
  id:'winter-reversal', title:'서릿발 반격', en:'Winter Reversal',
  group:'sword', weapon:'sword', duration:1.98, loop:false,
  yaw:-34, focus:[-.412,1.04,.26], height:3.02, tags:['패링','반격'],
  markers:[{at:.218,label:'받아내기'},{at:.352,label:'튕기기'},{at:.462,label:'옆걸음'},{at:.553,label:'반격'}],
  cues:[
    {at:.218,end:.356,kind:'spark',anchor:'tipR',scale:.98,color:'#fff4c2'},
    {at:.221,end:.364,kind:'burst',anchor:'gripR',scale:.52,color:'#b0eaff'},
    {at:.268,end:.62,kind:'frost',anchor:'tipR',scale:.69,color:'#81d5ff'},
    {at:.463,end:.676,kind:'slash',anchor:'tipR',scale:.93,color:'#bcefff'},
    {at:.484,end:.642,kind:'dust',anchor:'footR',scale:.58},
  ],
  sample:sequence([
    guard,
    [.14,[.038,-.101,-.027],[3,22,-6],6, [-19,-11,-32,86,-36],[45,27,-5],[-35,12,34,103]],
    [.218,[.039,-.132,-.063],[4,26,-5],13, [-5,1,-28,76,-31],[52,65,-23],[-35,76,32,89],[0,12,1]],
    [.273,[.074,-.193,-.116],[10,31,1],20, [-11,21,-27,94,-23],[41,94,-24],[-36,104,38,74],[2,16,2]],
    [.352,[.032,-.142,-.075],[5,28,-4],24, [16,49,-15,57,11],[56,109,-22],[-28,125,37,70],[-4,16,1]],
    [.411,[-.058,-.125,-.027],[7,25,-6],28, [19,59,-11,55,33],[49,133,-34],[-29,121,32,67],[-2,13,0]],
    [.484,[-.19,-.184,.064],[14,9,-3],21, [10,25,-23,28,45],[32,93,-45],[-35,101,34,68],[2,5,1]],
    [.553,[-.304,-.224,.125],[18,-19,7],-10, [-16,-21,-27,16,48],[2,9,-56],[-36,51,38,77],[4,2,0]],
    [.621,[-.354,-.259,.148],[22,-30,12],-24, [-38,-81,9,36,39],[-29,-54,-61],[-28,12,36,61],[8,-5,1]],
    [.691,[-.327,-.22,.124],[19,-24,8],-24, [-37,-107,13,45,46],[-19,-94,-64],[-22,9,31,59]],
    [.782,[-.184,-.167,.055],[13,-10,3],-14, [-34,-87,8,60,24],[1,-65,-41],[-21,15,31,76]],
    [.914,[.018,-.107,-.025],[8,13,-2],-6, [-39,-22,-26,81,-30],[24,-1,5],[-31,-11,31,95]],
    at(1,guard),
  ],[
    front,at(.332,front),[.421,-.407,.115,.271,-21,-7],[.484,-.58,0,.382,-26],
    [.746,-.58,0,.382,-26],[.829,-.397,.068,.32,-17,11],at(.913,front),
  ],[
    rear,at(.375,rear),[.497,.219,0,-.2,23,18],[.623,.219,0,-.2,1,34],
    [.724,.219,0,-.2,7,28],at(.857,rear),
  ]),
}

export default [crescent,thrust,dawn,flurry,vault,wheel,riposte] satisfies Motion[]
