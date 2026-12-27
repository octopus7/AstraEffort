import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'

type Side = 'L'|'R'
const sides = ['L','R'] as const
const sign = (s: Side) => s === 'L' ? 1 : -1
const Y = new Vector3(0,1,0)
const X = new Vector3(1,0,0)
const direction = ([x,y,z]: V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))

// Pitch, bearing, longitudinal twist. Twisting around anatomical +Y
// continues to work when the operator is horizontal or lies on one side.
function trunk([pitch,bearing,twist]: V) {
  return direction([pitch,bearing,0]).multiply(new Quaternion().setFromAxisAngle(Y,rad(twist)))
}

function local(parent: Quaternion, world: Quaternion): V {
  const q=parent.clone().invert().multiply(world)
  const e=new Euler().setFromQuaternion(q,'YXZ')
  return [e.x/rad(1),e.y/rad(1),e.z/rad(1)]
}

const advance = (p: Vector3, q: Quaternion, y: number) =>
  p.clone().add(new Vector3(0,y,0).applyQuaternion(q))

// The elbow or knee moves on a circle about the proximal-to-distal axis.
// If the preferred pole buries the pad, rotate the joint along that circle
// to the nearest admissible height, preserving both link lengths.
function bend(base: Vector3, goal: Vector3, pole: Vector3, a: number, b: number, floor: number) {
  const axis=goal.clone().sub(base)
  const d=Math.max(.043,Math.min(a+b-.0001,axis.length()))
  axis.normalize()
  const along=(a*a-b*b+d*d)/(2*d)
  const radius=Math.sqrt(Math.max(0,a*a-along*along))
  const centre=base.clone().addScaledVector(axis,along)
  const outward=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const up=Y.clone().addScaledVector(axis,-axis.y)
  const vertical=up.length()
  if(vertical>1e-5 && centre.y+radius*outward.y<floor) {
    up.normalize()
    const lateral=up.clone().cross(axis)
    const sign=lateral.dot(outward)>0?1:-1
    const h=Math.max(-1,Math.min(1,(floor-centre.y)/(vertical*radius)))
    outward.copy(up).multiplyScalar(h).addScaledVector(lateral,sign*Math.sqrt(1-h*h))
  }
  return centre.addScaledVector(outward,radius)
}

function aimArm(p: Pose, side: Side, shoulder: Vector3, chest: Quaternion,
  goal: Vector3, rifle: Quaternion, brace: number) {
  const s=sign(side)
  const pole=new Vector3((.41+(s<0 ? brace : 0))*s,-1,-.30)
  const elbow=bend(shoulder,goal,pole,.30,.34,.070)
  const up=shoulder.clone().sub(elbow).normalize()
  const fore=goal.clone().sub(elbow).normalize()
  const x=up.clone().cross(fore).normalize()
  const q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,up,x.clone().cross(up)))
  // Local -Y is the direction of the upper arm. At a negative elbow
  // rotation, the distal link advances toward local +Z.
  const flex=-Math.acos(Math.max(-1,Math.min(1,-up.dot(fore))))
  p[`upperArm${side}`]=local(chest,q)
  p[`forearm${side}`]=[flex/rad(1),0,0]
  p[`grip${side}`]=local(q.multiply(new Quaternion().setFromAxisAngle(X,flex)),rifle)
}

// Authored channels are absolute controls, not yet joint rotations. Each
// boot uses [x,z,pitch] and optional [yaw,lift,lateral knee bias].
interface Controls {
  hips: V; pelvis: V; chest: V; head: V; rifle: V; handle: V
  left: V; right: V; soleL?: V; soleR?: V
}

// Local support points of the bottom trouser seam, seat and the two pack
// straps. During the fall the contact migrates from the seat to the pack.
function seatHeight(root: Quaternion, spine: Quaternion, chest: Quaternion) {
  const back=advance(advance(new Vector3(),root,.12),spine,.18)
  return .0015-Math.min(
    new Vector3(0,-.112,-.069).applyQuaternion(root).y,
    new Vector3(0,-.085,-.101).applyQuaternion(root).y,
    ...[-.065,.065].map(x=>new Vector3(x,-.047,-.244).applyQuaternion(chest).add(back).y),
  )
}

interface Support {
  seated?: boolean
  seatWeight?: number
  brace?: number
  kneeWeight?: number
}

function solve(c: Controls, {seated=false,seatWeight=1,brace=0,kneeWeight=0}: Support={}): Pose {
  const root=trunk(c.pelvis), chest=trunk(c.chest), head=direction(c.head)
  const spine=root.clone().slerp(chest,.45)
  const neck=chest.clone().slerp(head,.53).multiply(direction([0,0,13]))
  const hips=new Vector3(...c.hips)
  if(seated) hips.y+=(seatHeight(root,spine,chest)-hips.y)*seatWeight
  // Through the kneeling transfer the planted toe and pad define the shin.
  // Rotate the hip over the pad, then hand off weight to the forearms.
  let knee: Vector3 | undefined
  if(kneeWeight>0) {
    const [x,z,pitch]=c.right
    const height=.08*Math.cos(rad(pitch))+.156*Math.sin(rad(pitch))
    knee=new Vector3(-.326,.094,z+Math.sqrt(.44**2-(x+.326)**2-(height-.094)**2))
    const hip=new Vector3(-.103,0,0).applyQuaternion(root).add(hips)
    const span=(hip.x-knee.x)**2+(hip.z-knee.z)**2
    hips.y+=(knee.y+Math.sqrt(Math.max(0,.44**2-span))-hip.y)*kneeWeight
  }
  const centre=advance(advance(advance(hips,root,.12),spine,.18),chest,.2)
  const p: Pose={
    move:[hips.x,hips.y-.96,hips.z], root:local(new Quaternion(),root),
    spine:local(root,spine), chest:local(spine,chest), neck:local(chest,neck), head:local(neck,head),
  }
  const rifle=direction(c.rifle)
  const grips={
    R:centre.clone().add(new Vector3(...c.handle)),
    L:centre.clone().add(new Vector3(...c.handle)).add(new Vector3(0,.05,.30).applyQuaternion(rifle)),
  }
  const across=new Vector3(.205,0,0).applyQuaternion(chest)
  const shoulders={R:centre.clone().sub(across), L:centre.clone().add(across)}
  // Translate the carbine as one rigid piece when the support arm reaches
  // its extension limit. This keeps its foregrip registered to both gloves.
  for(const side of ['L','R','L'] as const) {
    const delta=grips[side].clone().sub(shoulders[side]), length=delta.length()
    if(length>.634) {
      delta.multiplyScalar(.634/length-1)
      grips.L.add(delta)
      grips.R.add(delta)
    }
  }

  for(const side of sides) {
    aimArm(p,side,shoulders[side],chest,grips[side],rifle,brace)
    const s=sign(side)
    const [x,z,pitch]=side==='L'?c.left:c.right
    const [yaw,lift,width]=c[`sole${side}`]??[s*8,0,.41]
    const a=rad(pitch), toe=pitch>0 ? .156 : -.072
    const ankle=new Vector3(x,lift+.08*Math.cos(a)+toe*Math.sin(a),z)
    const hip=new Vector3(.103*s,0,0).applyQuaternion(root).add(hips)
    const pole=seated ? new Vector3(s*width,1,.09) : new Vector3(s*width,-.52*clamp((.65-hips.y)*2.5),.91)
    if(side==='R'&&knee) pole.lerp(knee.sub(hip).normalize(),kneeWeight)
    p[`pole${side}`]=bend(hip,ankle,pole,.44,.44,.093).toArray()
    p[`ankle${side}`]=ankle.toArray()
    p[`foot${side}`]=[pitch,yaw,0]
  }
  return p
}

// Reuse the shared monotone Hermite sampler for the private control tracks.
function script(...keys: [number,Partial<Controls>][]) {
  const sample=track(keys.map(([time,key])=>[time,{
    move:key.hips,root:key.pelvis,chest:key.chest,head:key.head,
    gripR:key.rifle,handR:key.handle,ankleL:key.left,ankleR:key.right,
    footL:key.soleL,footR:key.soleR,
  }]))
  return (t:number): Controls=>{
    const c=sample(t)
    return {hips:c.move!,pelvis:c.root!,chest:c.chest!,head:c.head!,
      rifle:c.gripR!,handle:c.handR!,left:c.ankleL!,right:c.ankleR!,soleL:c.footL,soleR:c.footR}
  }
}

// Angle the chest across the line of sight to advance the support shoulder.
// This lets both elbows settle below the chin without pulling off the rail.
const low: Controls={
  hips:[0,.147,0], pelvis:[88,-3,0], chest:[60,-27,-12], head:[4,0,16],
  rifle:[0,2,-4], handle:[-.112,-.054,.248],
  left:[.332,-.817,76],right:[-.331,-.787,72],soleL:[21,0,.58],soleR:[-27,0,.54],
}

const kneeling: Controls={
  hips:[-.043,.492,-.24],pelvis:[7,-13,0],chest:[15,-7,0],head:[2,0,9],
  rifle:[6,3,-7],handle:[-.115,-.021,.266],
  left:[.216,.127,0],right:[-.207,-.635,71],soleL:[6,0,.327],soleR:[-24,0,.27],
}
const settlePose=script(
  [0,kneeling],
  [.124,{hips:[-.061,.464,-.273],pelvis:[15,-15,0],chest:[24,-12,1],head:[12,8,8],
    rifle:[21,14,-16],handle:[-.107,-.108,.246]}],
  [.221,{soleL:[6,0,.605]}],
  [.281,{hips:[.014,.484,-.073],pelvis:[34,-14,1],chest:[47,-7,4],head:[24,3,3],
    rifle:[14,32,-35],handle:[-.164,-.16,.19],left:[.216,.127,0],soleL:[6,0,.695]}],
  [.412,{hips:[.039,.364,.039],pelvis:[49,-9,3],chest:[65,-2,3],head:[25,-7,2],
    left:[.39,-.149,25],soleL:[13,.019,.664],right:kneeling.right,soleR:kneeling.soleR,
    rifle:[3,57,-53],handle:[-.167,-.21,.167]}],
  [.51,{right:kneeling.right,soleR:kneeling.soleR}],
  [.547,{hips:[.051,.258,.024],pelvis:[67,1,4],chest:[78,4,1],head:[24,4,0],
    left:[.466,-.315,63],soleL:[28,.049,.652],
    rifle:[0,65,-61],handle:[-.17,-.213,.166]}],
  [.678,{hips:[-.011,.178,-.005],pelvis:[83,0,-1],chest:[75,2,-4],head:[17,11,1],
    left:[.418,-.718,81],soleL:[25,.013,.602],right:[-.312,-.781,73],
    rifle:[-4,44,-47],handle:[-.144,-.109,.291]}],
  [.77,{hips:[-.016,.153,-.012],pelvis:[87,-2,-3],chest:[70,-9,-9],head:[8,4,6],
    left:[.332,-.817,76],soleL:[21,0,.58],rifle:[-5,19,-23],handle:[-.117,-.056,.267]}],
  [.887,{hips:[.003,.15,.002],chest:[58,-29,-12],head:[2,-2,17],
    rifle:[-2,0,-5],handle:[-.118,-.052,.245]}],
  [1,low],
)
const settle=clip('prone','rifle','prone-settle','무릎에서 엎드리기','Kneel to Prone',2.62,false,
  t=>{
    const u=clamp((t-.397)/.113)
    return solve(settlePose(t),{kneeWeight:1-u*u*(3-2*u)})
  },[[0,'무릎 지지'],[.281,'앞으로 숙이기'],[.547,'팔꿈치 내리기'],[.77,'다리 펴기'],[.91,'견착']],
  ['자세 전환','엎드리기','조준'],{yaw:-46,pitch:12,height:2.1,focus:[0,.608,.112]})

const watchPose=script(
  [0,low],
  [.106,{head:[2,15,16],chest:[61,-23,-11],rifle:[0,6,-4],handle:[-.086,-.055,.255]}],
  [.223,{hips:[-.019,.149,-.012],pelvis:[87,1,-4],chest:[64,-10,-12],head:[1,18,14],
    rifle:[-2,19,-2],handle:[-.029,-.054,.271]}],
  [.354,{head:[4,17,16],rifle:[2,17,-3]}],
  [.446,{head:[1,-5,11],chest:[61,-22,-11],rifle:[0,7,-4],handle:[-.084,-.058,.253]}],
  [.607,{hips:[.017,.148,.005],pelvis:[88,-6,4],chest:[60,-42,-12],head:[1,-16,16],
    rifle:[-1,-15,-6],handle:[-.183,-.053,.211]}],
  [.704,{head:[6,-14,16],rifle:[3,-13,-5]}],
  [.81,{head:[2,1,16],chest:[60,-36,-12],rifle:[-1,-9,-3],handle:[-.153,-.055,.226]}],
  [.939,{hips:low.hips,chest:low.chest,head:low.head,rifle:low.rifle,handle:low.handle}],
  [1,low],
)
const watch=clip('prone','rifle','prone-watch','엎드려 경계','Prone Sector Watch',5.24,true,t=>{
  const c=watchPose(t)
  c.hips[1]+=.003*wave(2*t)
  c.chest[0]+=.78*wave(2*t,.083)
  c.rifle[0]+=.39*wave(2*t,.14)
  return solve(c)
},[[0,'정면 확인'],[.22,'좌측 탐색'],[.444,'시선 이동'],[.606,'우측 탐색'],[.92,'정면 복귀']],
['경계','탐색','호흡'],{yaw:-56,pitch:18,height:1.78,focus:[0,.337,.171]})

// Toe support advances at 22 cm/s when transported in gameplay. The rifle
// lies across both forearms, freeing the elbows for a low alternating pull.
const drag=clip('prone','rifle','prone-drag','소총 낮은 포복','Rifle Belly Crawl',1.94,true,t=>{
  const pull=wave(t,.028),shift=wave(t,.241),raise=wave(2*t,.128)
  const c: Controls={
    hips:[.046*pull,.172+.012*raise,-.012+.014*wave(2*t,.314)],
    pelvis:[87+3*raise,-3-8*shift,-6*pull],
    chest:[76+2*raise,4+11*shift,9*pull],
    head:[19+4*raise,-3+13*wave(t,.155),4*pull],
    rifle:[2+5*pull,68+7*shift,-63+10*wave(t,.047)],
    handle:[-.157+.036*pull,-.105-.017*raise,.252+.063*shift],
    left:[0,0,0],right:[0,0,0],
  }
  for(const s of sides){
    const f=(t+(s==='L'?0:.5))%1
    const phase=clamp((f-.633)/.367)
    const lift=Math.sin(Math.PI*phase)**2
    const dz=.22*1.94*(phase*phase*(3-2*phase)-f)
    c[s==='L'?'left':'right']=[sign(s)*(.235+.096*lift),-.477+dz,73-24*lift]
    c[`sole${s}`]=[sign(s)*(19+15*lift),.037*lift,.68]
  }
  return solve(c)
},[[0,'왼발 고정'],[.22,'오른팔 당기기'],[.5,'발 교대'],[.72,'왼팔 당기기']],
['포복','전진','은밀 이동','0.22 m/s'],{yaw:-39,pitch:21,height:1.8,focus:[0,.316,.02]})

const sidePose: Controls={
  hips:[-.31,.217,-.035],pelvis:[84,4,68],chest:[74,-14,59],head:[4,-3,65],
  rifle:[-3,-5,71],handle:[.036,-.072,.284],
  left:[.037,-.649,61],right:[-.435,-.865,77],soleL:[9,.021,.62],soleR:[-14,0,.31],
}
const rollPose=script(
  [0,low],
  [.122,{hips:[.049,.172,-.045],pelvis:[86,4,-8],chest:[65,0,-9],head:[12,-19,3],
    left:[.328,-.696,73],rifle:[-5,14,-23],handle:[-.1,-.055,.259]}],
  [.243,{hips:[-.03,.22,-.058],pelvis:[81,5,12],chest:[68,-3,14],head:[8,-24,23],
    left:[.365,-.513,48],soleL:[35,.021,.7],right:[-.35,-.777,65],
    rifle:[-16,9,18],handle:[-.1,-.067,.259]}],
  [.33,{handle:[-.059,-.067,.294]}],
  [.394,{hips:[-.234,.241,-.054],pelvis:[82,0,55],chest:[73,-9,62],head:[4,-14,58],
    left:[.236,-.492,51],soleL:[13,.101,.594],right:[-.429,-.819,67],
    rifle:[-13,-6,64],handle:[.012,-.069,.264]}],
  [.496,{hips:[-.368,.234,-.024],pelvis:[85,2,79],chest:[76,-8,76],head:[1,-3,76],
    left:[.018,-.576,56],soleL:[12,.118,.542],right:[-.435,-.865,77],
    rifle:[-7,-1,82],handle:[.09,-.045,.293]}],
  [.627,{hips:[-.316,.224,-.043],pelvis:[83,4,65],chest:[73,-14,56],head:[7,-7,63],
    left:[.024,-.631,60],soleL:[10,.051,.6],rifle:[1,-7,68],handle:[.033,-.088,.274]}],
  [.794,{...sidePose,head:[2,0,65],rifle:[-5,0,74]}],
  [1,sidePose],
)
const roll=clip('prone','rifle','prone-roll','옆으로 굴러 엄폐','Roll to Side Cover',1.92,false,
  t=>solve(rollPose(t)),[[0,'엎드려 준비'],[.122,'무릎 당기기'],[.394,'몸 굴리기'],[.496,'옆구리 착지'],[.794,'총구 정렬']],
  ['회피','옆으로 눕기','엄폐'],{yaw:39,pitch:17,height:1.94,focus:[-.156,.347,.153]})





// Sit behind the raised knee, draw the right heel inward, and turn the
// muzzle into the new lane. The planted heel remains fixed through the hold.
const bracePose=script(
  [0,{hips:[0,.132,-.243],pelvis:[-14,1,0],chest:[-9,12,-5],head:[8,29,3],
    rifle:[12,46,-25],handle:[-.15,-.093,.238],left:[.277,.468,-19],right:[-.319,.542,-23],
    soleL:[14,0,.3],soleR:[-17,0,.16]}],
  [.127,{hips:[.022,.132,-.248],pelvis:[-12,1,0],chest:[-3,8,-6],head:[6,4,3],
    rifle:[11,35,-22],right:[-.319,.542,-23]}],
  [.263,{hips:[.017,.127,-.221],pelvis:[-7,-2,0],chest:[11,-3,-3],head:[2,-9,9],
    rifle:[4,21,-16],handle:[-.122,-.037,.262],right:[-.356,.467,-8],soleR:[-25,.039,.421]}],
  [.374,{hips:[.012,.121,-.21],pelvis:[-3,-3,0],chest:[17,-12,1],head:[4,-10,13],
    rifle:[-3,-3,-9],handle:[-.149,-.024,.273],right:[-.32,.416,-8],soleR:[-17,0,.55]}],
  [.505,{hips:[-.003,.122,-.215],pelvis:[-4,-6,0],chest:[18,-14,4],head:[1,-8,17],
    rifle:[-.7,-8,-4],handle:[-.15,-.023,.261]}],
  [.653,{chest:[17,-13,4],head:[3,-7,16],rifle:[1,-7,-4],handle:[-.15,-.022,.263]}],
  [.79,{chest:[19,-15,3],head:[2,-11,18],rifle:[-.2,-10,-5],handle:[-.155,-.023,.266]}],
  [.91,{hips:[.002,.125,-.22],chest:[14,-9,1],head:[-1,3,12],rifle:[4,-3,-9]}],
  [1,{hips:[.005,.126,-.22],chest:[12,-5,0],head:[1,11,7],rifle:[8,4,-11],handle:[-.122,-.04,.271]}],
)
const brace=clip('prone','rifle','prone-brace','앉아 무릎 받치기','Seated Knee Brace',3.24,false,
  t=>solve(bracePose(t),{seated:true,brace:1.10}),[[0,'앉은 경계'],[.263,'발 당기기'],[.374,'무릎 고정'],[.505,'조준 유지'],[.91,'경계 전환']],
  ['앉기','무릎 지지','조준'],{yaw:-49,pitch:13,height:1.8,focus:[0,.46,.134]})

// The packed carrier meets the floor before the helmet does. Both heels
// rise during impact, then separate to keep the firing lane clear.
const fallPose=script(
  [0,{hips:[.012,.539,-.074],pelvis:[1,-8,0],chest:[17,-10,0],head:[4,1,9],
    rifle:[6,9,-8],handle:[-.121,-.023,.267],left:[.228,.326,0],right:[-.238,.19,0],
    soleL:[18,0,.36],soleR:[-16,0,.38]}],
  [.094,{hips:[-.018,.493,-.132],pelvis:[-8,-3,0],chest:[-4,5,-3],head:[-19,5,-7],
    rifle:[-22,32,-29],handle:[-.129,.032,.26]}],
  [.193,{hips:[-.036,.295,-.181],pelvis:[-26,2,-3],chest:[-43,6,-6],head:[-33,-12,-6],
    rifle:[-41,27,-31],handle:[-.103,.12,.204],left:[.238,.327,-11],right:[-.253,.24,-12],
    soleL:[18,0,.36],soleR:[-16,0,.38]}],
  [.267,{hips:[-.042,.153,-.218],pelvis:[-49,3,-4],chest:[-65,4,-4],head:[-29,-6,1],
    rifle:[-49,13,-22],handle:[-.107,.182,.186],
    left:[.274,.389,-30],right:[-.317,.322,-29],soleL:[18,.025,.36],soleR:[-16,0,.39]}],
  [.336,{hips:[-.028,.147,-.21],pelvis:[-65,2,-2],chest:[-81,1,-1],head:[-48,3,0],
    rifle:[-52,3,-8],handle:[-.098,.198,.164],
    left:[.314,.456,-47],right:[-.401,.254,-32],soleL:[21,.215,.41],soleR:[-23,.149,.52]}],
  [.432,{hips:[-.006,.176,-.18],pelvis:[-53,-5,1],chest:[-68,-6,3],head:[-31,-4,6],
    rifle:[-36,4,-9],handle:[-.089,.143,.225],left:[.306,.55,-33],right:[-.392,.314,-26],
    soleL:[23,.093,.44],soleR:[-22,.161,.46]}],
  [.565,{hips:[.011,.148,-.175],pelvis:[-56,-6,2],chest:[-74,-9,2],head:[-22,-5,8],
    rifle:[-23,-6,-5],handle:[-.104,.117,.253],
    left:[.293,.598,-26],right:[-.348,.381,-17],soleL:[19,0,.429],soleR:[-17,0,.554]}],
  [.705,{hips:[.007,.15,-.173],pelvis:[-52,-6,0],chest:[-68,-10,3],head:[-19,4,11],
    rifle:[-17,3,-8],handle:[-.072,.114,.25],right:[-.337,.345,-11]}],
  [.846,{hips:[.005,.157,-.161],pelvis:[-46,-3,1],chest:[-52,0,1],head:[-11,12,6],
    rifle:[-14,12,-13],handle:[-.084,.094,.26]}],
  [1,{hips:[.013,.134,-.16],pelvis:[-26,-1,1],chest:[-27,3,-2],head:[-5,11,6],
    rifle:[-7,14,-11],handle:[-.095,.034,.257]}],
)
const fall=clip('prone','rifle','prone-fall','뒤로 넘어져 방어','Supine Guard',2.22,false,
  t=>solve(fallPose(t),{seated:true,seatWeight:clamp((t-.209)/.058)}),[[0,'낮은 경계'],[.094,'균형 잃기'],[.336,'등으로 착지'],[.565,'총구 내리기'],[.846,'상체 들기']],
  ['넘어짐','누워 방어','회복'],{yaw:62,pitch:18,height:2.06,focus:[0,.561,.011],
    cues:[{at:.315,end:.55,kind:'dust',anchor:'floor',scale:.46,color:'#b9b4a6'}] })

// A close impact interrupts the sight picture. The operator covers the
// exposed side, waits through a smaller aftershock and peeks back up.
const flinchPose=script(
  [0,low],
  [.104,{...low,head:[2,9,15],rifle:[1,3,-4]}],
  [.175,{hips:[-.038,.175,-.044],pelvis:[84,5,8],chest:[69,3,15],head:[28,-27,9],
    rifle:[-8,37,-38],handle:[-.132,-.079,.31]}],
  [.246,{hips:[-.066,.194,-.101],pelvis:[91,7,13],chest:[86,7,7],head:[56,-52,-9],
    rifle:[-3,68,-67],handle:[-.129,-.047,.437],left:[.439,-.596,62],right:[-.407,-.877,57],
    soleL:[32,.036,.543],soleR:[-24,0,.63]}],
  [.338,{hips:[-.051,.175,-.076],pelvis:[87,4,7],chest:[80,4,4],head:[45,-44,-12],
    rifle:[-.4,65,-70],handle:[-.137,-.062,.396],
    left:[.433,-.524,42],soleL:[32,0,.568]}],
  [.423,{hips:[-.057,.185,-.084],pelvis:[91,5,10],chest:[87,4,7],head:[62,-56,-15],
    rifle:[2,71,-72],handle:[-.145,-.053,.439]}],
  [.542,{hips:[-.048,.173,-.07],pelvis:[88,4,7],chest:[81,4,4],head:[51,-39,-7],
    rifle:[1,67,-68],handle:[-.153,-.047,.405]}],
  [.655,{hips:[-.03,.18,-.047],pelvis:[83,1,4],chest:[72,4,-1],head:[19,28,-1],
    rifle:[-4,54,-53],handle:[-.121,-.069,.347],right:[-.365,-.808,63]}],
  [.768,{hips:[-.01,.162,-.018],pelvis:[86,-2,2],chest:[64,2,0],head:[6,20,9],
    rifle:[-4,24,-22],handle:[-.074,-.042,.278],left:[.397,-.679,68],soleL:[25,.029,.6]}],
  [.905,{...low,head:[1,-3,17],rifle:[-2,-2,-3]}],
  [1,low],
)
const flinch=clip('prone','rifle','prone-flinch','포화에 몸 낮추기','Prone Blast Flinch',2.47,false,
  t=>solve(flinchPose(t)),[[0,'조준'],[.175,'충격 회피'],[.246,'머리 숙이기'],[.423,'두 번째 충격'],[.655,'주변 확인'],[.905,'재조준']],
  ['포화','회피','엎드리기'],{yaw:-24,pitch:31,height:1.91,focus:[0,.341,.113]})

const risePose=script(
  [0,low],
  [.127,{hips:[.037,.194,-.052],pelvis:[80,-7,-3],chest:[71,-9,-8],head:[17,-6,0],
    rifle:[5,30,-31],handle:[-.118,-.096,.277],left:[.326,-.804,77]}],
  [.241,{hips:[.109,.319,-.133],pelvis:[63,-4,-8],chest:[67,-2,-7],head:[22,6,-4],
    rifle:[-3,59,-48],handle:[-.17,-.258,.205],left:[.31,-.757,76],right:[-.338,-.633,74],
    soleR:[-28,.051,.673]}],
  [.362,{hips:[.095,.435,-.177],pelvis:[44,4,-9],chest:[54,7,-3],head:[17,8,1],
    rifle:[-8,59,-52],handle:[-.173,-.217,.205],right:[-.406,-.106,29],soleR:[-36,.121,.721]}],
  [.47,{hips:[-.03,.461,-.167],pelvis:[28,6,-5],chest:[42,2,1],head:[9,-5,8],
    rifle:[-4,36,-33],handle:[-.092,-.112,.166],
    right:[-.286,.155,0],soleR:[-16,0,.5],left:[.25,-.667,65],soleL:[23,0,.327]}],
  [.563,{hips:[-.119,.512,-.059],pelvis:[19,7,-3],chest:[34,1,-2],head:[4,-4,8],
    rifle:[3,22,-19],handle:[-.093,-.083,.238]}],
  [.697,{hips:[-.141,.684,.065],pelvis:[10,3,0],chest:[21,-6,2],head:[4,-2,10],
    rifle:[7,11,-8],handle:[-.091,-.021,.263],left:[.171,-.412,49],soleL:[17,.048,.375]}],
  [.817,{hips:[-.075,.834,.11],pelvis:[6,-8,0],chest:[15,-9,0],head:[0,-1,15],
    rifle:[-1.5,0,-4],handle:[-.114,-.025,.253],left:[.166,.141,7],soleL:[11,.068,.348]}],
  [.894,{hips:[-.036,.806,.143],pelvis:[4,-15,0],chest:[16,-10,1],head:[3,1,13],
    left:[.158,.311,0],soleL:[6,0,.323],rifle:[2,1,-6]}],
  [1,{hips:[-.022,.858,.169],pelvis:[3,-11,0],chest:[12,-8,0],head:[2,0,17],
    rifle:[0,0,-3],handle:[-.117,-.021,.257]}],
)
const rise=clip('prone','rifle','prone-rise','엎드려 일어서기','Prone to Standing',2.31,false,
  t=>solve(risePose(t)),[[0,'엎드린 자세'],[.241,'상체 밀기'],[.47,'오른발 딛기'],[.697,'일어서기'],[.894,'왼발 고정']],
  ['기상','전투 복귀','자세 전환'],{yaw:47,pitch:13,height:2.25,focus:[0,.796,.16]})

const prone: Motion[]=[settle,watch,drag,roll,brace,fall,flinch,rise]
export default prone
