import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// Grip positions are measured from the midpoint between the shoulders, in a
// level frame that follows the shoulders' yaw. The tool has its own lag and roll.
// Omitting the free fist engages the second grip on the same handle.
type Body = [hips: number, twist: number, lean: number, bank: number, gaze?: number]
export type Beat = [time: number, pelvis: V, body: Body, fist: V, weapon: V, free?: V]
export type Step = [time: number, x: number, z: number, yaw: number, lift?: number, pitch?: number]
export type Blocking = {
  L?: Step[]
  R?: Step[]
  elbows: [time:number, right:number, left?:number][]
  spacing?: number | [time:number, distance:number][] // From the dominant fist along the handle.
  contact?: [strike:number, release:number, pointOnTool:V, ground:V]
}

const axisX = new Vector3(1, 0, 0)
const angles = new Euler(0, 0, 0, 'YXZ')
const basis = new Matrix4()
const orientation = (q: Quaternion, [x,y,z]: V) =>
  q.setFromEuler(angles.set(rad(x), rad(y), rad(z)))
function degrees(q: Quaternion): V {
  angles.setFromQuaternion(q)
  return [angles.x / rad(1), angles.y / rad(1), angles.z / rad(1)]
}

// The elbow can orbit the shoulder-to-fist axis. Leading the edge with the
// elbow keeps the long counterweight outside the bracer on horizontal cuts.
const aim = new Vector3(), elbow = new Vector3(), across = new Vector3(), forward = new Vector3()
const palm = new Vector3(), shaft = new Vector3(), down = new Vector3(0,-1,0)
const arm = new Quaternion(), hinge = new Quaternion(), wrist = new Quaternion()
function reach(p: Pose, side: 'L'|'R', target: Vector3, frame: Quaternion, swing: number, tool?: Quaternion) {
  const sign = side === 'R' ? -1 : 1
  aim.copy(target)
  aim.x -= sign * .205
  let d = Math.max(.13, Math.min(.638, aim.length()))
  aim.normalize()
  elbow.set(sign, -.72, tool ? Math.min(.54, target.y * 2.4 - .44) : -1.89).applyQuaternion(frame)
  elbow.addScaledVector(aim, -elbow.dot(aim)).normalize().applyAxisAngle(aim, rad(swing))
  if (tool) {
    // Start from a straight wrist, then turn the palm across the shaft.
    // Limit wrist flex just enough for the two arm links to stay in reach.
    shaft.set(0,0,1).applyQuaternion(tool)
    const projection = (d*d + .30**2 - .34**2) / (2*d)
    palm.copy(aim).multiplyScalar(d-projection)
      .addScaledVector(elbow, -Math.sqrt(.30**2 - projection**2))
    palm.addScaledVector(shaft, -.78*palm.dot(shaft)).normalize()
    const limit = (d*d + .075**2 - .564**2) / (.15*d)
    const dot = palm.dot(aim)
    if (dot < limit) {
      palm.addScaledVector(aim,-dot).normalize().multiplyScalar(Math.sqrt(1-limit*limit))
        .addScaledVector(aim,limit)
    }
    aim.multiplyScalar(d).addScaledVector(palm,-.075)
    d = aim.length()
    aim.normalize()
    elbow.addScaledVector(aim,-elbow.dot(aim)).normalize()
  }
  const link = tool ? .265 : .34
  const h = (d*d + .30**2 - link**2) / (2*d)
  elbow.multiplyScalar(Math.sqrt(.30**2 - h*h)).addScaledVector(aim, h).normalize().negate()
  across.crossVectors(elbow, aim).normalize()
  forward.crossVectors(across, elbow)
  arm.setFromRotationMatrix(basis.makeBasis(across, elbow, forward))
  const bend = -Math.acos((d*d - .30**2 - link**2) / (2*.30*link))
  p[`upperArm${side}`] = degrees(arm)
  p[`forearm${side}`] = [bend / rad(1), 0, 0]
  if (tool) {
    arm.multiply(hinge.setFromAxisAngle(axisX,bend)).invert()
    wrist.setFromUnitVectors(down,palm.applyQuaternion(arm))
    p[`hand${side}`] = degrees(wrist)
    wrist.invert().multiply(arm).multiply(tool)
    if (side === 'L') {
      // The off hand may roll around the handle while keeping its fingers
      // perpendicular to it. Leave control of the cutting edge to the right.
      forward.set(0,0,1).applyQuaternion(wrist)
      across.set(forward.z,0,-forward.x).normalize()
      elbow.crossVectors(forward,across)
      wrist.setFromRotationMatrix(basis.makeBasis(across,elbow,forward))
    }
    p[`grip${side}`] = degrees(wrist)
  }
}

const frame = new Quaternion(), tool = new Quaternion(), rotation = new Quaternion()
const right = new Vector3(), left = new Vector3(), point = new Vector3()
const leftFoot: Step = [0,.23,.20,9]
const rightFoot: Step = [0,-.23,-.20,-34]

// While the cutting edge or a hammer lip is grounded, the knees absorb the
// recoil. Walk the contact point up the rig and correct the pelvis, leaving
// both ankle goals and the two hand grips intact.
function brace(p: Pose, t: number, [start,end,local,world]: NonNullable<Blocking['contact']>) {
  const w = clamp(Math.min((t-start)/.012, 1+(end-t)/.042))
  if (!w) return
  point.fromArray(local).applyQuaternion(tool).add(right)
  point.y += .2
  point.applyQuaternion(orientation(rotation,p.chest!))
  point.y += .18
  point.applyQuaternion(orientation(rotation,p.spine!))
  point.y += .12
  point.applyQuaternion(orientation(rotation,p.root!))
  point.y += .96
  const weight = w*w*(3-2*w)
  for (let k=0; k<3; k++) p.move![k] += weight * (world[k] - point.getComponent(k) - p.move![k])
}

export function attack(beats: Beat[], steps: Blocking) {
  const keys: [number,Pose][] = beats.map(([t,move,[hip,twist,lean,bank,gaze],fist,weapon,free]) => {
    const look = gaze ?? Math.max(-47, Math.min(47, -hip-twist))
    return [t, {
      move, root:[0,hip,0],
      spine:[lean*.46,twist*.4,bank*.5], chest:[lean*.54,twist*.6,bank*.5],
      neck:[-lean*.43,look*.46,-bank*.41], head:[3-lean*.37,look*.54,-bank*.36],
      upperArmR:fist, gripR:weapon, upperArmL:free
    }]
  })
  for (const side of ['L','R'] as const) {
    const path = steps[side] ?? [side === 'L' ? leftFoot : rightFoot]
    for (const [t,x,z,yaw,lift=0,pitch=0] of path) {
      keys.push([t, { [`ankle${side}`]:[x,.08+lift,z], [`foot${side}`]:[pitch,yaw,0] }])
    }
  }
  for (const [t,r,l=0] of steps.elbows) keys.push([t, { handR:[r,l,0] }])
  const fixed = typeof steps.spacing === 'number' ? steps.spacing : .16
  if (Array.isArray(steps.spacing)) {
    for (const [t,d] of steps.spacing) keys.push([t, { handL:[d,0,0] }])
  }
  const curve = track(keys)
  return (t: number): Pose => {
    const p = curve(t)
    const twist = p.spine![1] + p.chest![1]
    orientation(frame, p.spine!).multiply(orientation(rotation, p.chest!)).invert()
      .multiply(orientation(rotation, [0,twist,0]))
    tool.copy(frame).multiply(orientation(rotation, p.gripR!))
    right.fromArray(p.upperArmR!).applyQuaternion(frame)
    if (steps.contact) brace(p,t,steps.contact)
    const free = p.upperArmL
    if (free) left.fromArray(free).applyQuaternion(frame)
    else left.set(0,0,p.handL?.[0] ?? fixed).applyQuaternion(tool).add(right)
    const [r,l] = p.handR!
    reach(p, 'R', right, frame, r, tool)
    reach(p, 'L', left, frame, l, free ? undefined : tool)
    for (const side of ['L','R'] as const) {
      const sign = side === 'R' ? -1 : 1
      const hip = p.root![1]
      const a = rad(.6 * hip + .4 * p[`foot${side}`]![1] + sign * 11)
      const ankle = p[`ankle${side}`]!
      // Lift the knee pole above a rising boot. A waist-high kick would
      // otherwise pass through the pole axis and reverse the knee's bend.
      const raised = Math.max(0, Math.min(1, (ankle[1]-.2)*2.1)) *
        Math.max(0, Math.min(1, (ankle[2]-p.move![2]-.08)*5))
      p[`pole${side}`] = [
        p.move![0]+sign*(.12+.21*raised)+Math.sin(a), .57+1.43*raised, p.move![2]+Math.cos(a)
      ]
    }
    return p
  }
}

const guard = (t: number, twoHands = false, turn = 0): Beat =>
  twoHands
    ? [t,[0,-.12,0],[-16+turn,-6,9,2],[-.07,-.28,.37],[-46,10,5]]
    : [t,[0,-.12,0],[-16+turn,-9,10,3,25],[-.32,-.33,.35],[-42,8,12],[.22,-.19,.39]]

const amber = '#ffb453', magma = '#ff6535', ice = '#8de4ff'
const motions: Motion[] = [
  {
    id:'faultsplitter', title:'대지 가르기', en:'Faultsplitter', group:'berserker',
    weapon:'axe', loop:false, duration:2.26, yaw:-49, height:2.93, focus:[0,1.25,.20],
    tags:['양손','내려찍기','지진'],
    markers:[{at:.16,label:'축력'},{at:.39,label:'치켜들기'},{at:.54,label:'강타'},{at:.77,label:'회수'}],
    cues:[
      {at:.22,end:.51,kind:'fire',anchor:'tipR',scale:.6,color:amber},
      {at:.414,end:.57,kind:'slash',anchor:'tipR',color:amber},
      {at:.54,end:.74,kind:'burst',anchor:'tipR',scale:1.14,color:magma},
      {at:.543,end:.77,kind:'dust',anchor:'floor',scale:1.32}
    ],
    sample:attack([
      guard(0,true),
      [.13,[-.09,-.235,-.105],[-27,-12,23,7],[-.116,-.342,.321],[-12,24,10]],
      [.27,[-.078,-.113,-.085],[-24,-10,-2,6],[-.09,.068,.406],[-68,18,6]],
      [.372,[-.05,-.065,-.06],[-18,-7,-17,3],[-.044,.401,.222],[-135,17,4]],
      [.426,[.018,-.107,.016],[-8,-9,-13,4],[-.032,.426,.184],[-151,10,2]],
      [.49,[.076,-.177,.103],[-5,2,22,-2],[-.025,.104,.415],[-54,1,0]],
      [.54,[.079,-.276,.166],[-7,9,51,-6],[.005,-.235,.355],[54,-2,0]],
      [.566,[.075,-.303,.173],[-7,11,54,-5],[.005,-.207,.351],[53.5,-4,0]],
      [.64,[.065,-.278,.16],[-8,11,50,-5],[.015,-.238,.35],[54,-3,0]],
      [.736,[.025,-.259,.107],[-9,9,43,-3],[.013,-.258,.335],[54,4,0]],
      [.819,[-.055,-.17,-.032],[-19,-2,25,3],[-.06,-.22,.356],[13,17,7]],
      [.914,[-.029,-.099,-.032],[-17,-9,5,3],[-.078,-.19,.367],[-52,13,6]],
      guard(1,true)
    ],{ elbows:[[0,0,6],[.13,-28,6],[.374,-10,21],[.55,-10,11],[.86,-21,8],[1,0,6]],
      contact:[.54,.644,[0,-.19,.91],[.121,.002,1.129]],
      L:[leftFoot,[.207,.23,.20,9],[.338,.20,.231,6,.097,12],[.457,.226,.31,3],
      [.758,.226,.31,3],[.854,.227,.254,5,.046,6],[.942,.23,.20,9]] })
  },
  {
    id:'cinder-whirl', title:'잿불 회오리', en:'Cinder Cyclone', group:'berserker',
    weapon:'axe', loop:false, duration:2.14, yaw:-27, height:2.95, focus:[0,1.0,0],
    tags:['회전','광역','화염'],
    markers:[{at:.21,label:'비틀기'},{at:.371,label:'첫 타'},{at:.536,label:'회전'},{at:.676,label:'끝 베기'}],
    cues:[
      {at:.22,end:.74,kind:'fire',anchor:'tipR',scale:.6,color:magma},
      {at:.29,end:.733,kind:'slash',anchor:'tipR',color:amber},
      {at:.343,end:.525,kind:'dust',anchor:'footL',scale:.76},
      {at:.582,end:.785,kind:'dust',anchor:'footR',scale:.81},
      {at:.673,end:.797,kind:'spark',anchor:'tipR',color:magma}
    ],
    sample:attack([
      guard(0),
      [.115,[-.048,-.194,-.06],[-29,-26,18,9],[-.49,-.34,.22],[-17,-27,63],[.27,-.088,.447]],
      [.219,[-.09,-.239,-.103],[-36,-48,15,10],[-.61,-.28,.032],[-6,-57,89],[.37,-.21,.364]],
      [.29,[-.033,-.192,-.045],[-8,-42,10,8],[-.633,-.232,.144],[3,-46,94],[.226,-.19,.411]],
      [.371,[.037,-.111,.021],[38,-6,6,-6,9],[-.55,-.146,.451],[9,-11,93],[.38,-.309,.064]],
      [.447,[.064,-.139,.031],[120,-21,7,-7,21],[-.688,-.171,.32],[5,-22,91],[.471,-.241,-.14]],
      [.541,[.009,-.138,-.005],[220,-23,11,-6,45],[-.741,-.116,.269],[0,-31,83],[.511,-.148,-.089]],
      [.624,[-.063,-.115,-.015],[306,-11,9,-3,42],[-.678,-.078,.346],[-5,-25,82],[.467,-.132,-.031]],
      [.677,[-.033,-.143,.002],[369,7,13,-5,-16],[-.463,-.105,.53],[-4,7,88],[.452,-.224,.037]],
      [.75,[.034,-.241,.061],[387,39,21,-14],[-.089,-.166,.498],[11,38,103],[.445,-.318,-.05]],
      [.819,[.022,-.226,.056],[375,32,19,-9],[-.078,-.225,.456],[5,29,74],[.46,-.348,.005]],
      [.918,[-.013,-.145,.017],[348,3,14,2,9],[-.26,-.321,.407],[-34,16,26],[.27,-.25,.31]],
      guard(1,false,360)
    ],{
      elbows:[[0,0],[.17,-6],[.328,-85],[.417,-91],[.623,-86],[.752,-96],[.89,-34],[1,0]],
      L:[leftFoot,[.216,.23,.20,9],[.285,.29,.02,25,.101,17],[.338,.246,-.137,48],
        [.459,.246,-.137,146],[.507,-.146,-.19,199,.12,20],[.564,-.212,.173,262],
        [.651,-.212,.173,327],[.699,.053,.235,358,.094,15],[.747,.23,.20,369]],
      R:[rightFoot,[.267,-.23,-.20,-34],[.338,-.23,-.20,7],[.407,-.027,.236,77,.135,17],
        [.459,.255,.128,126],[.564,.255,.128,212],[.604,.137,-.186,269,.137,23],[.651,-.23,-.2,326]]
    })
  },
  {
    id:'tusk-riser', title:'송곳니 올려치기', en:'Tusk Riser', group:'berserker',
    weapon:'axe', loop:false, duration:1.69, yaw:-37, height:2.83, focus:[0,1.19,.04],
    tags:['한손','올려치기','띄우기'],
    markers:[{at:.145,label:'뒤집기'},{at:.342,label:'숙이기'},{at:.492,label:'올려치기'},{at:.74,label:'회수'}],
    cues:[
      {at:.22,end:.425,kind:'frost',anchor:'tipR',scale:.57,color:ice},
      {at:.386,end:.633,kind:'slash',anchor:'tipR',color:ice},
      {at:.496,end:.645,kind:'spark',anchor:'tipR',scale:.76,color:ice},
      {at:.425,end:.602,kind:'dust',anchor:'footR',scale:.85}
    ],
    sample:attack([
      guard(0),
      [.153,[-.078,-.182,-.048],[-27,-21,19,14],[-.458,-.28,.304],[8,-7,98],[.148,-.028,.33]],
      [.326,[-.114,-.302,-.098],[-32,-22,34,14],[-.524,-.331,.085],[24,-24,164],[.317,-.079,.42]],
      [.399,[-.046,-.283,-.037],[-13,-13,32,12],[-.526,-.381,.273],[28,-10,158],[.364,-.082,.378]],
      [.473,[.026,-.149,.073],[1,10,12,4],[-.358,-.238,.486],[11,8,152],[.423,-.267,.093]],
      [.539,[.056,-.088,.099],[9,18,-6,-8],[-.145,.104,.521],[-32,20,148],[.365,-.358,-.084]],
      [.608,[.041,-.104,.076],[12,29,-12,-11],[.036,.315,.388],[-78,26,148],[.436,-.399,-.18]],
      [.704,[.02,-.145,.032],[7,22,-5,-8],[.044,.308,.364],[-89,22,96],[.503,-.306,-.142]],
      [.839,[-.032,-.173,.023],[-11,11,13,1],[-.116,-.061,.418],[-59,23,12],[.434,-.234,.081]],
      guard(1)
    ],{ elbows:[[0,0],[.146,-59],[.325,-59],[.439,-92],[.601,-22],[.72,0]],
      L:[leftFoot,[.2,.23,.2,9],[.316,.21,.253,12,.057,7],[.409,.239,.342,14],
      [.672,.239,.342,14],[.804,.218,.277,10,.059,6],[.928,.23,.20,9]] })
  },
  {
    id:'meteor-descent', title:'유성 낙하', en:'Meteor Descent', group:'berserker',
    weapon:'axe', loop:false, duration:2.32, yaw:-61, height:3.35, focus:[0,1.48,.21],
    tags:['도약','공중 강타','화염'],
    markers:[{at:.151,label:'웅크리기'},{at:.247,label:'도약'},{at:.391,label:'정점'},{at:.579,label:'낙하 강타'},{at:.788,label:'일어서기'}],
    cues:[
      {at:.229,end:.409,kind:'dust',anchor:'floor',scale:.91},
      {at:.264,end:.573,kind:'fire',anchor:'tipR',scale:.87,color:magma},
      {at:.438,end:.613,kind:'slash',anchor:'tipR',scale:1.24,color:amber},
      {at:.579,end:.728,kind:'burst',anchor:'tipR',scale:1.32,color:magma},
      {at:.565,end:.788,kind:'dust',anchor:'floor',scale:1.44}
    ],
    sample:attack([
      guard(0,true),
      [.089,[-.038,-.179,-.072],[-27,-9,18,9],[-.081,-.216,.32],[-32,21,19]],
      [.151,[-.059,-.327,-.118],[-32,-13,36,12],[-.117,-.251,.294],[-11,22,28]],
      [.247,[-.037,-.059,-.061],[-24,-11,7,8],[-.064,.051,.414],[-43,25,22]],
      [.306,[-.015,.221,.003],[-19,-17,-8,11],[-.075,.243,.321],[-91,19,19]],
      [.391,[.019,.402,.094],[-23,-31,-17,15],[-.068,.35,.216],[-133,23,13]],
      [.454,[.044,.295,.165],[-9,-28,-14,8],[-.07,.367,.223],[-149,16,17]],
      [.512,[.077,.049,.238],[2,-9,13,-4],[-.082,.174,.387],[-78,4,32]],
      [.543,[.087,-.116,.274],[5,11,33,-11],[-.009,-.013,.379],[-8,3,27]],
      [.579,[.102,-.319,.315],[7,21,54,-15],[.027,-.192,.382],[52,-2,19]],
      [.613,[.104,-.337,.329],[8,21,57,-16],[.024,-.167,.386],[52,-2,19]],
      [.684,[.083,-.302,.295],[7,19,52,-13],[.024,-.208,.37],[51,-4,17]],
      [.766,[.068,-.24,.249],[0,12,40,-9],[.031,-.201,.349],[38,10,12]],
      [.849,[.017,-.168,.134],[-12,0,24,3],[-.053,-.234,.36],[5,16,5]],
      [.927,[-.027,-.134,.036],[-22,-9,8,6],[-.076,-.185,.368],[-39,18,10]],
      guard(1,true)
    ],{
      elbows:[[0,0,6],[.137,-23,6],[.237,-22,9],[.41,-9,12],[.513,-10,-5],[.556,-11,14],[.65,-12,7],[.739,-13,15],[.874,-24,12],[1,0,6]],
      contact:[.579,.648,[-.025,-.19,.91],[.669,.002,1.186]],
      L:[leftFoot,[.239,.23,.20,9],[.298,.215,.326,3,.384,-9],[.385,.164,.566,-6,.753,-21],
        [.466,.184,.622,3,.443,-5],[.554,.221,.602,11],[.767,.221,.602,11],
        [.853,.208,.396,10,.087,11],[.937,.23,.2,9]],
      R:[rightFoot,[.213,-.23,-.20,-34],[.26,-.231,-.165,-30,.121,24],[.328,-.246,-.178,-36,.461,48],
        [.414,-.249,-.265,-37,.598,64],[.526,-.208,.011,-12,.157,27],[.585,-.185,.069,-14],
        [.72,-.185,.069,-14],[.787,-.248,-.079,-21,.074,12],[.857,-.23,-.20,-34]]
    })
  },
  {
    id:'twin-moons', title:'쌍월 연참', en:'Twin Moons', group:'berserker',
    weapon:'axe', loop:false, duration:2.08, yaw:-18, height:2.84, focus:[0,1.11,.12],
    tags:['연격','사선 베기','되치기'],
    markers:[{at:.17,label:'감아 들기'},{at:.308,label:'사선 베기'},{at:.448,label:'손목 돌리기'},{at:.611,label:'되치기'},{at:.822,label:'회수'}],
    cues:[
      {at:.211,end:.404,kind:'slash',anchor:'tipR',color:amber},
      {at:.32,end:.41,kind:'spark',anchor:'tipR',scale:.78,color:amber},
      {at:.455,end:.54,kind:'frost',anchor:'tipR',scale:.5,color:ice},
      {at:.503,end:.72,kind:'slash',anchor:'tipR',color:ice},
      {at:.61,end:.73,kind:'spark',anchor:'tipR',scale:.81,color:ice}
    ],
    sample:attack([
      guard(0),
      [.11,[-.083,-.173,-.071],[-23,-23,12,10],[-.461,-.089,.278],[-35,-18,36],[.186,-.148,.424]],
      [.179,[-.091,-.153,-.079],[-29,-35,6,8],[-.557,.168,.173],[-61,-43,47],[.201,-.103,.46]],
      [.234,[-.043,-.141,-.042],[-10,-34,5,7],[-.5,.218,.208],[-66,-31,49],[.257,-.224,.357]],
      [.308,[.029,-.163,.074],[6,16,17,-4],[-.376,-.072,.51],[-6,-2,49],[.4,-.323,.014]],
      [.386,[.073,-.234,.156],[21,37,29,-15],[-.065,-.36,.447],[23,24,56],[.49,-.276,-.118]],
      [.449,[.077,-.224,.151],[24,41,27,-13],[.006,-.293,.399],[18,31,132],[.5,-.315,-.116]],
      [.519,[.052,-.187,.122],[12,37,19,-7],[.011,-.241,.442],[12,27,221],[.417,-.198,-.056]],
      [.611,[-.014,-.123,.045],[-11,2,9,4],[-.17,.008,.559],[-6,7,235],[.299,-.125,.296]],
      [.695,[-.08,-.139,-.045],[-31,-29,-6,8],[-.492,.169,.301],[-32,-34,217],[.216,-.149,.406]],
      [.768,[-.083,-.192,-.083],[-31,-37,1,12],[-.616,.069,.102],[-26,-49,174],[.243,-.146,.45]],
      [.876,[-.04,-.183,-.019],[-21,-14,17,11],[-.489,-.255,.227],[-8,-9,66],[.276,-.207,.402]],
      guard(1)
    ],{ elbows:[[0,0],[.191,-67],[.388,-94],[.581,-95],[.627,-81],[.717,-7],[.821,74],[.916,59],[1,0]],
      L:[leftFoot,[.114,.23,.2,9],[.199,.258,.312,14,.077,12],[.284,.239,.404,24],
      [.552,.239,.404,24],[.653,.251,.308,17,.079,4],[.745,.23,.20,9]] })
  },
  {
    id:'gate-crusher', title:'성문 파쇄', en:'Gate Crusher', group:'berserker',
    weapon:'axe', loop:false, duration:2.01, yaw:-54, height:2.48, focus:[0,.99,.33],
    tags:['양손','밀치기','돌진'],
    markers:[{at:.18,label:'가로 쥐기'},{at:.313,label:'자루 밀치기'},{at:.463,label:'당기기'},{at:.604,label:'찌르기'}],
    cues:[
      {at:.292,end:.438,kind:'dust',anchor:'footL',scale:.83},
      {at:.313,end:.41,kind:'spark',anchor:'gripL',scale:.79,color:amber},
      {at:.475,end:.611,kind:'lightning',anchor:'tipR',scale:.53,color:ice},
      {at:.604,end:.719,kind:'burst',anchor:'tipR',scale:.91,color:ice},
      {at:.608,end:.762,kind:'dust',anchor:'footR',scale:.82}
    ],
    sample:attack([
      guard(0,true),
      [.108,[-.034,-.16,-.041],[-17,4,13,2],[-.17,-.104,.31],[-36,57,-44]],
      [.196,[-.079,-.222,-.093],[-24,15,23,5],[-.247,-.133,.266],[-11,94,-81]],
      [.254,[-.009,-.181,.007],[-19,11,18,1],[-.223,-.142,.327],[-7,93,-88]],
      [.313,[.052,-.16,.162],[-11,11,15,-5],[-.167,-.052,.509],[-3,90,-91]],
      [.364,[.07,-.203,.203],[-7,13,25,-6],[-.15,-.113,.436],[-7,84,-92]],
      [.463,[.007,-.235,.118],[-23,-7,24,7],[-.125,-.204,.312],[-28,62,-56]],
      [.534,[.024,-.192,.193],[-19,-3,19,6],[-.066,-.182,.367],[-11,28,-21]],
      [.604,[.078,-.161,.34],[-4,9,27,-7],[.025,-.137,.382],[-1,-5,7]],
      [.658,[.081,-.195,.351],[-3,13,32,-8],[.021,-.14,.373],[4,-5,13]],
      [.741,[-.013,-.214,.249],[-11,5,23,-1],[-.023,-.198,.364],[-7,9,4]],
      [.85,[-.061,-.16,.091],[-21,-4,11,6],[-.113,-.236,.328],[-36,31,-9]],
      guard(1,true)
    ],{
      elbows:[[0,0,6],[.107,-35,4],[.27,-30,1],[.46,-45,4],[.608,-21,47],[.679,-22,44],[.82,-28,7],[1,0,6]],
      L:[leftFoot,[.122,.23,.20,9],[.199,.203,.336,7,.096,-9],[.287,.212,.516,4],
        [.701,.212,.516,4],[.809,.197,.357,5,.098,14],[.913,.23,.2,9]],
      R:[rightFoot,[.284,-.23,-.2,-34],[.384,-.219,-.016,-21,.097,19],[.455,-.208,.031,-21],
        [.693,-.208,.031,-21],[.758,-.222,-.081,-26,.071,12],[.829,-.23,-.2,-34]]
    })
  },
  {
    id:'root-reaper', title:'밑동 베기', en:'Root Reaper', group:'berserker',
    weapon:'axe', loop:false, duration:1.91, yaw:-17, height:2.36, focus:[0,.94,.17],
    tags:['하단','쓸어베기','견제'],
    markers:[{at:.193,label:'옆걸음'},{at:.312,label:'낮은 자세'},{at:.465,label:'발목 베기'},{at:.68,label:'균형 회복'}],
    cues:[
      {at:.186,end:.362,kind:'dust',anchor:'footL',scale:.75},
      {at:.322,end:.587,kind:'slash',anchor:'tipR',scale:.91,color:amber},
      {at:.391,end:.602,kind:'dust',anchor:'tipR',scale:.65},
      {at:.461,end:.58,kind:'spark',anchor:'tipR',scale:.82,color:amber}
    ],
    sample:attack([
      guard(0),
      [.117,[-.057,-.164,-.042],[-23,-18,16,9],[-.469,-.308,.193],[-4,-19,55],[.301,-.107,.422]],
      [.216,[-.115,-.291,-.043],[-29,-31,27,18],[-.559,-.328,.074],[13,-37,72],[.369,.014,.42]],
      [.31,[-.125,-.37,-.053],[-27,-47,37,23],[-.578,-.371,.086],[19,-49,78],[.465,.09,.353]],
      [.392,[-.029,-.367,.001],[0,-37,39,17],[-.556,-.438,.243],[18,-29,83],[.513,.031,.256]],
      [.465,[.102,-.369,.051],[17,13,37,-6],[-.374,-.374,.427],[22,-9,91],[.529,.012,-.007]],
      [.544,[.196,-.355,.091],[29,34,31,-22],[-.084,-.38,.432],[17,19,104],[.55,.064,-.147]],
      [.616,[.221,-.318,.108],[32,44,25,-23],[-.029,-.365,.426],[16,29,103],[.49,.027,-.157]],
      [.693,[.201,-.24,.089],[24,32,21,-14],[-.109,-.32,.417],[10,21,75],[.482,-.093,-.106]],
      [.783,[.081,-.182,.051],[5,14,15,-3],[-.25,-.203,.442],[-16,12,49],[.394,-.229,.126]],
      [.902,[-.031,-.157,-.023],[-16,-6,15,4],[-.337,-.33,.318],[-29,11,9],[.258,-.18,.357]],
      guard(1)
    ],{ elbows:[[0,0],[.202,-45],[.326,-45],[.451,-86],[.62,-79],[.774,-46],[.929,0]],
      L:[leftFoot,[.067,.23,.2,9],[.147,.343,.207,23,.073,8],[.227,.479,.172,44],
      [.726,.479,.172,44],[.806,.371,.194,27,.058,7],[.91,.23,.2,9]] })
  },
  {
    id:'iron-heel', title:'철각 연격', en:'Iron Heel', group:'berserker',
    weapon:'axe', loop:false, duration:2.43, yaw:-52, height:2.88, focus:[0,1.16,.16],
    tags:['발차기','연격','번개'],
    markers:[{at:.179,label:'무릎 들기'},{at:.272,label:'앞차기'},{at:.452,label:'디딤'},{at:.594,label:'벼락 베기'},{at:.815,label:'물러서기'}],
    cues:[
      {at:.272,end:.39,kind:'burst',anchor:'footL',scale:.71,color:amber},
      {at:.441,end:.534,kind:'dust',anchor:'footL',scale:.74},
      {at:.415,end:.585,kind:'lightning',anchor:'tipR',scale:.62,color:ice},
      {at:.523,end:.681,kind:'slash',anchor:'tipR',color:ice},
      {at:.595,end:.729,kind:'burst',anchor:'tipR',scale:.94,color:ice}
    ],
    sample:attack([
      guard(0),
      [.087,[-.095,-.17,-.103],[-24,-8,19,11],[-.382,-.284,.252],[-24,-19,41],[.274,-.064,.386]],
      [.179,[-.164,-.064,-.158],[-18,-13,-6,12],[-.486,-.139,.122],[-21,-45,61],[.398,-.193,.104]],
      [.224,[-.15,-.048,-.137],[-20,-12,-19,9],[-.483,-.143,.037],[-17,-59,63],[.473,-.224,-.051]],
      [.272,[-.133,-.039,-.082],[-33,-8,-24,7],[-.554,-.167,-.039],[-14,-65,65],[.501,-.237,-.135]],
      [.312,[-.128,-.066,-.073],[-35,-10,-21,7],[-.55,-.129,-.041],[-17,-66,64],[.491,-.216,-.076]],
      [.386,[-.104,-.143,-.034],[-37,-16,-3,8],[-.53,.05,.076],[-41,-45,53],[.359,-.164,.191]],
      [.452,[-.026,-.211,.041],[-31,-24,9,12],[-.405,.236,.199],[-82,-23,39],[.242,-.094,.378]],
      [.519,[.021,-.142,.106],[-12,-25,-3,7],[-.306,.36,.276],[-103,-9,24],[.254,-.114,.375]],
      [.594,[.081,-.194,.213],[8,18,25,-11],[-.324,-.057,.532],[-3,-13,32],[.405,-.219,-.054]],
      [.649,[.108,-.289,.258],[18,32,43,-18],[-.152,-.296,.491],[39,-5,37],[.52,-.231,-.099]],
      [.722,[.091,-.253,.211],[14,31,35,-13],[-.156,-.319,.446],[33,-1,36],[.459,-.285,-.031]],
      [.816,[-.019,-.184,.087],[-9,9,27,1],[-.281,-.264,.374],[3,11,23],[.359,-.278,.212]],
      [.91,[-.043,-.134,-.018],[-19,-7,9,6],[-.316,-.227,.332],[-40,8,13],[.256,-.202,.326]],
      guard(1)
    ],{ elbows:[[0,0],[.193,-23],[.365,-74],[.474,-47],[.593,-68],[.643,-53],[.758,-63],[.928,0]],
      L:[leftFoot,[.084,.23,.20,9],[.179,.061,.19,2,.491,27],[.222,.028,.35,0,.626,-9],
      [.272,.045,.816,2,.797,-66],[.312,.041,.706,2,.687,-39],[.378,.083,.263,4,.436,16],
      [.452,.181,.513,9],[.713,.181,.513,9],[.809,.202,.36,7,.083,12],[.914,.23,.20,9]] })
  }
]

export default motions
