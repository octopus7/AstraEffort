import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Cue, Motion, Pose, V } from '../types'
import { angles, grasp } from '../weapons/grasp'

// The hands have independent tasks. Author their offsets from the moving
// shoulders in world axes, then solve the elbows after sampling the curves.
type Beat = [time: number, pelvis: V, torso: V, gaze: V, lamp: V, free: V, swing: V]
type Note = [number, Pose]
type Action = Omit<Motion, 'weapon' | 'group' | 'sample'> & {
  beats: Beat[]
  steps?: Note[]
  guide?: (t: number, p: Pose) => void
}
const ready: Beat = [
  0, [.012,-.086,-.014], [6,6,2], [5,-9,-2], [-.138,-.286,.367], [.106,-.496,.156], [-2,0,-3],
]
const rest: Pose = {
  ankleL: [.16,.08,.135], ankleR: [-.178,.08,-.125],
  footL: [0,9,0], footR: [0,-19,0], poleL: [.36,.47,1], poleR: [-.51,.45,.84],
}
const light: Cue = {at:0,end:1,kind:'heal',anchor:'tipR',color:'#ffb04e',scale:.55}
const deg = 180 / Math.PI
const euler = new Euler(0,0,0,'YXZ')
const body = new Quaternion(), part = new Quaternion(), fore = new Quaternion()
const handle = new Quaternion(), joint = new Quaternion(), axis = new Vector3()
const up = new Vector3(), front = new Vector3(), lower = new Vector3()
const x = new Vector3(1,0,0), y = new Vector3(0,1,0), z = new Vector3(0,0,1)

function solveArm(p: Pose, side: 'L' | 'R', offset: V, sway: V) {
  grasp(p,side,offset,body,lower,fore)
  if (side === 'L') return

  // The handle lies across the palm. The cage swings around a vertical
  // reference rather than copying the changing pitch of the forearm.
  const yaw = Math.atan2(lower.x,lower.z) + Math.PI/2 + rad(sway[1])
  handle.setFromAxisAngle(z,rad(sway[2])).multiply(part.setFromAxisAngle(x,rad(sway[0])))
    .multiply(part.setFromAxisAngle(y,yaw))
  // The bail is hinged. Near the top of a wave the cage swings away before
  // it can strike the wrist guard. Ease into that stop over ten degrees.
  const toElbow = front.copy(lower).negate().applyQuaternion(part.copy(handle).invert())
  const deficit = rad(61) - Math.atan2(toElbow.x,-toElbow.y)
  const buffer = rad(5)
  if (deficit > -buffer) {
    const correction = deficit >= buffer ? deficit : (deficit+buffer)**2 / (4*buffer)
    handle.multiply(part.setFromAxisAngle(z,-correction))
  }
  joint.copy(fore).invert().multiply(handle)
  const twist = 2*Math.atan2(joint.y,joint.w)
  const roll = .48*Math.atan2(Math.sin(twist), Math.cos(twist))
  p.handR = [0,roll*deg,0]
  p.gripR = angles(part.setFromAxisAngle(y,-roll).multiply(joint))
}

function solve(raw: Pose, t: number, guide?: Action['guide'], counterturn = 0): Pose {
  const [lean,turn,tilt] = raw.root!, [nod,look,roll] = raw.head!
  const sway = raw.gripR!
  raw.root = [lean*.22, turn*.44-counterturn, tilt*.28]
  raw.spine = [lean*.42,turn*.24+counterturn,tilt*.34]
  raw.chest = [lean*.36,turn*.32,tilt*.38]
  raw.neck = [(nod-lean)*.38,(look-turn)*.38,(roll-tilt)*.4]
  raw.head = [(nod-lean)*.62,(look-turn)*.62,(roll-tilt)*.6]
  body.identity()
  for (const v of [raw.root,raw.spine,raw.chest]) {
    body.multiply(part.setFromEuler(euler.set(rad(v[0]),rad(v[1]),rad(v[2]))))
  }
  guide?.(t,raw)
  solveArm(raw,'R',raw.upperArmR!,sway)
  solveArm(raw,'L',raw.upperArmL!,sway)
  return raw
}

function action({beats,steps=[],guide,cues=[],...info}: Action): Motion {
  const keys: Note[] = beats.map(([at,move,root,head,upperArmR,upperArmL,gripR]) =>
    [at,{move,root,head,upperArmR,upperArmL,gripR}])
  keys.push([1,keys[0][1]])
  const pose = track([[0,rest],...keys,...steps,[1,rest]])
  return {...info, group:'lantern', weapon:'lantern', cues:[light,...cues], sample:t=>solve(pose(t),t,guide)}
}

const search = action({
  id:'lantern-trail', title:'사라진 발자국', en:'The Vanishing Trail',
  duration:4.8, loop:true, yaw:-32, focus:[-.08,.91,.15], height:2.23, tags:['수색','정찰','탐험'],
  markers:[{at:.18,label:'기척'},{at:.39,label:'흔적 발견'},{at:.57,label:'바닥 조사'},{at:.81,label:'주변 경계'}],
  beats:[
    ready,
    [.105,[.036,-.1,.023],[9,0,1],[2,-39,-4],[-.153,-.237,.405],[.127,-.458,.199],[1,-3,-2]],
    [.213,[-.033,-.134,.047],[13,-19,7],[11,-53,4],[-.413,-.134,.345],[.186,-.466,.102],[4,-6,7]],
    [.302,[-.068,-.153,.057],[18,-20,9],[31,-27,3],[-.419,-.24,.376],[.18,-.465,.041],[-3,1,-5]],
    [.416,[-.041,-.243,.107],[28,-5,7],[44,-13,5],[-.211,-.449,.334],[.153,-.367,.237],[-8,6,-9]],
    [.56,[.036,-.287,.12],[35,14,-1],[49,7,-5],[.091,-.47,.295],[.14,-.324,.265],[1,5,-8]],
    [.655,[.081,-.255,.101],[31,20,-4],[34,31,-8],[.191,-.395,.383],[.103,-.398,.167],[-4,1,6]],
    [.74,[.056,-.179,.038],[14,20,-5],[4,52,-4],[.143,-.131,.48],[.087,-.449,.106],[8,-6,10]],
    [.823,[.039,-.116,.02],[6,17,-3],[-4,42,2],[.07,.013,.511],[.111,-.482,.169],[1,0,-5]],
    [.924,[.013,-.097,-.003],[6,8,0],[3,1,-1],[-.091,-.207,.424],[.11,-.487,.151],[-5,3,1]],
  ],
})

function smooth(v: number) {
  const u = clamp(v)
  return u*u*(3-2*u)
}

function openDoor(t: number, pose: Pose) {
  const weight = smooth((t-.2)/.08) * (1-smooth((t-.576)/.1))
  if (!weight) return
  // Hold the latch in world space while turning it, then follow the circular
  // path about a hinge 22 cm to its left as the upper body leans through.
  const [dx,dy,dz] = pose.move!
  const shoulder = up.set(.205,.20,0).applyQuaternion(body)
  shoulder.x += dx
  shoulder.y += .96+dy
  shoulder.z += dz
  joint.identity()
  for (const v of [pose.root!,pose.spine!]) {
    joint.multiply(part.setFromEuler(euler.set(rad(v[0]),rad(v[1]),rad(v[2]))))
    shoulder.add(front.set(0,v===pose.root ? .12 : .18,0).applyQuaternion(joint))
  }
  const angle = 1.36*smooth((t-.435)/.158)
  const height = 1.116 - .039*smooth((t-.286)/.111)
  const goal = axis.set(.56-.22*Math.cos(angle),height,.75+.22*Math.sin(angle)).sub(shoulder)
  pose.upperArmL = lower.fromArray(pose.upperArmL!).lerp(goal,weight).toArray()
}

const door = action({
  id:'lantern-iron-hinge', title:'삐걱이는 문', en:'The Iron Hinge',
  duration:4.1, loop:false, yaw:-34, focus:[.05,.94,.19], height:2.28, tags:['문 열기','잠입','상호작용'],
  markers:[{at:.17,label:'접근'},{at:.285,label:'손잡이'},{at:.41,label:'돌리기'},{at:.585,label:'밀기'},{at:.72,label:'안쪽 확인'}],
  guide: openDoor,
  steps:[
    [.08,{ankleL:rest.ankleL,footL:rest.footL}], [.155,{ankleL:[.198,.147,.214],footL:[11,4,0]}],
    [.234,{ankleL:[.224,.08,.305],footL:[0,2,0]}], [.761,{ankleL:[.224,.08,.305],footL:[0,2,0]}],
    [.846,{ankleL:[.194,.153,.225],footL:[-8,6,0]}], [.943,{ankleL:rest.ankleL,footL:rest.footL}],
    [0,{handL:[0,0,0]}], [.27,{handL:[0,4,0]}], [.406,{handL:[0,-62,0]}],
    [.535,{handL:[0,-54,0]}], [.67,{handL:[0,4,0]}], [1,{handL:[0,0,0]}],
  ],
  beats:[
    ready,
    [.097,[-.056,-.125,-.019],[8,0,7],[14,23,-4],[-.15,-.197,.285],[.139,-.327,.3],[3,0,5]],
    [.212,[.03,-.16,.083],[12,-8,-2],[24,22,-6],[-.193,-.152,.226],[.088,-.226,.429],[6,-5,-6]],
    [.284,[.073,-.17,.136],[15,-11,-6],[28,12,-8],[-.229,-.095,.295],[.041,-.136,.487],[-4,0,-5]],
    [.399,[.075,-.182,.138],[17,-13,-7],[24,7,-5],[-.216,-.112,.277],[.041,-.167,.492],[-2,3,2]],
    [.455,[.063,-.209,.103],[12,-9,-4],[17,6,-3],[-.197,-.153,.252],[.055,-.113,.521],[-5,6,6]],
    [.573,[.112,-.211,.196],[22,-22,-8],[7,16,5],[-.179,-.083,.373],[.241,-.103,.535],[8,-8,-2]],
    [.666,[.113,-.202,.202],[24,-14,-8],[1,32,-5],[-.042,.013,.465],[.324,-.154,.432],[1,-5,-6]],
    [.738,[.086,-.188,.164],[18,5,-5],[6,-12,-8],[.069,.056,.479],[.273,-.222,.32],[-6,1,3]],
    [.835,[-.018,-.155,.056],[10,9,1],[6,-28,-5],[-.058,-.108,.386],[.169,-.369,.229],[-2,4,5]],
    [.935,[-.013,-.108,-.009],[5,6,4],[5,-16,-1],[-.16,-.293,.322],[.132,-.485,.175],[5,-1,-6]],
  ],
})

const halt = action({
  id:'lantern-ember-halt', title:'등불 정지 신호', en:'Not One Step Further',
  duration:2.88, loop:false, yaw:-24, focus:[-.04,.94,.11], height:2.28, tags:['위험','정지','경고'],
  markers:[{at:.147,label:'이상 감지'},{at:.264,label:'정지 신호'},{at:.456,label:'뒤돌아보기'},{at:.68,label:'경계'}],
  steps:[
    [.088,{ankleR:rest.ankleR,footR:rest.footR}], [.157,{ankleR:[-.243,.135,-.162],footR:[7,-29,0]}],
    [.243,{ankleR:[-.32,.08,-.22],footR:[0,-38,0]}], [.72,{ankleR:[-.32,.08,-.22],footR:[0,-38,0]}],
    [.818,{ankleR:[-.236,.149,-.171],footR:[8,-25,0]}], [.913,{ankleR:rest.ankleR,footR:rest.footR}],
  ],
  beats:[
    ready,
    [.09,[.045,-.097,.052],[10,9,-3],[28,12,-6],[-.085,-.314,.409],[.074,-.423,.24],[-3,-2,-1]],
    [.153,[.014,-.157,.036],[6,-4,1],[4,-18,-7],[-.183,-.208,.311],[.145,-.199,.209],[8,3,8]],
    [.241,[-.078,-.195,-.018],[-4,-19,8],[-4,-9,-2],[-.329,-.259,.212],[.48,.078,.302],[-13,4,13]],
    [.289,[-.095,-.175,-.053],[0,-23,7],[1,-4,2],[-.355,-.271,.193],[.522,.036,.282],[-6,1,-6]],
    [.369,[-.084,-.176,-.055],[4,-17,4],[9,21,1],[-.34,-.196,.287],[.48,.053,.25],[5,-4,-8]],
    [.453,[-.064,-.168,-.041],[3,9,2],[1,68,-6],[-.252,-.114,.416],[.431,.079,.269],[3,-6,-3]],
    [.54,[-.059,-.175,-.046],[5,13,2],[4,58,-4],[-.154,-.127,.398],[.468,-.102,.255],[-1,0,6]],
    [.624,[-.078,-.203,-.031],[14,-7,4],[13,-7,3],[-.144,-.216,.429],[.447,-.059,.341],[2,3,6]],
    [.718,[-.033,-.17,.039],[14,-14,3],[5,-31,-3],[-.239,-.163,.48],[.288,-.235,.374],[7,2,-5]],
    [.832,[.041,-.152,.043],[12,-1,-1],[9,-20,-4],[-.165,-.207,.413],[.157,-.393,.23],[-6,0,-3]],
    [.928,[.021,-.101,-.006],[6,7,1],[6,-8,-2],[-.125,-.292,.331],[.097,-.483,.161],[2,0,1]],
  ],
})

const kindle = action({
  id:'lantern-tinder', title:'불씨 깨우기', en:'Wake the Ember',
  duration:3.28, loop:false, yaw:19, focus:[0,.95,.16], height:2.33, tags:['점화','등불','불꽃'],
  markers:[{at:.215,label:'심지 확인'},{at:.378,label:'불꽃'},{at:.514,label:'점화'},{at:.73,label:'들어 올리기'}],
  cues:[
    {at:.37,end:.465,kind:'spark',anchor:'tipR',color:'#ffbd55',scale:.22},
    {at:.509,end:.675,kind:'spark',anchor:'tipR',color:'#ffe49b',scale:.52},
  ],
  beats:[
    ready,
    [.116,[.022,-.13,.022],[14,4,1],[23,-4,-3],[-.012,-.191,.37],[.014,-.359,.28],[-4,1,-7]],
    [.215,[-.015,-.168,.035],[19,4,4],[35,-8,6],[.117,-.092,.408],[-.128,-.288,.393],[1,-3,4]],
    [.302,[-.03,-.165,.037],[18,7,6],[38,-11,7],[.123,-.078,.41],[-.082,-.398,.364],[1,1,1]],
    [.373,[-.032,-.177,.038],[21,8,5],[40,-8,4],[.129,-.08,.406],[-.12,-.29,.437],[2,3,-1]],
    [.438,[-.018,-.169,.036],[18,5,3],[32,-7,-1],[.116,-.071,.402],[-.048,-.354,.339],[-1,-3,4]],
    [.511,[-.026,-.188,.044],[23,8,2],[38,-12,-4],[.121,-.088,.404],[-.127,-.275,.446],[1,1,0]],
    [.58,[-.008,-.148,.01],[7,10,1],[15,-13,-7],[.06,-.046,.465],[.051,-.213,.237],[6,6,-7]],
    [.734,[.052,-.083,-.021],[-3,13,-4],[-4,-22,-2],[-.11,.148,.475],[.12,-.364,.253],[6,2,3]],
    [.824,[.045,-.089,-.011],[0,12,-3],[-1,-26,-5],[-.109,.12,.436],[.109,-.399,.255],[-5,1,2]],
    [.927,[.013,-.102,.003],[8,7,1],[10,-16,-3],[-.149,-.229,.392],[.119,-.471,.172],[2,1,-4]],
  ],
})

const fright = action({
  id:'lantern-cold-touch', title:'등 뒤의 속삭임', en:'A Whisper Behind',
  duration:2.72, loop:false, yaw:-27, focus:[-.012,.98,-.032], height:2.42, tags:['놀람','유령','뒷걸음'],
  markers:[{at:.137,label:'속삭임'},{at:.256,label:'발견'},{at:.338,label:'화들짝'},{at:.448,label:'착지'},{at:.68,label:'다시 보기'}],
  cues:[{at:.395,end:.56,kind:'dust',anchor:'footR',scale:.45}],
  guide(t, p) {
    // Ballistic flight between push-off and the first heel strike. Blend
    // the compression on each side to the actual takeoff/landing velocity.
    if (t < .229 || t > .454) return
    const flight = (.408-.271)*2.72, speed = 4.905*flight
    if (t < .271) {
      const u = (t-.229)/(.271-.229)
      p.move![1] = -.202+.072*smooth(u)+speed*(.271-.229)*2.72*u*u*(u-1)
    } else if (t <= .408) {
      const time = (t-.271)*2.72
      p.move![1] = -.13+4.905*time*(flight-time)
    } else {
      const u = (t-.408)/(.454-.408)
      p.move![1] = -.13-.146*smooth(u)-speed*(.454-.408)*2.72*u*(1-u)**2
    }
  },
  steps:[
    [.271,{ankleL:rest.ankleL,ankleR:rest.ankleR,footL:rest.footL,footR:rest.footR}],
    [.326,{ankleL:[.206,.229,.069],ankleR:[-.282,.192,-.221],footL:[18,17,3],footR:[16,-27,-3]}],
    [.408,{ankleR:[-.315,.08,-.347],footR:[0,-33,0]}],
    [.437,{ankleL:[.21,.08,-.004],footL:[0,14,0]}],
    [.664,{ankleL:[.21,.08,-.004],footL:[0,14,0]}], [.721,{ankleL:[.174,.174,.046],footL:[9,5,0]}],
    [.786,{ankleL:rest.ankleL,footL:rest.footL}],
    [.791,{ankleR:[-.315,.08,-.347],footR:[0,-33,0]}], [.848,{ankleR:[-.239,.156,-.229],footR:[12,-24,0]}],
    [.916,{ankleR:rest.ankleR,footR:rest.footR}],
  ],
  beats:[
    ready,
    [.086,[.04,-.119,.022],[13,12,-2],[17,31,-5],[-.078,-.179,.397],[.079,-.462,.19],[2,-2,-3]],
    [.163,[.061,-.128,.041],[10,22,-5],[-1,69,3],[-.025,-.139,.342],[.175,-.414,.098],[-6,-1,6]],
    [.229,[.047,-.202,.053],[16,31,-7],[5,78,-6],[.032,-.228,.313],[.145,-.272,.231],[4,-6,-5]],
    [.277,[.012,-.108,.017],[-6,11,4],[-18,48,-11],[-.253,-.064,.401],[-.025,.028,.354],[15,-3,21]],
    [.331,[-.064,.028,-.073],[-17,-14,11],[-24,9,-8],[-.458,.163,.281],[-.145,.192,.27],[20,2,27]],
    [.387,[-.108,-.058,-.167],[-12,-24,7],[-7,3,6],[-.496,.111,.256],[-.194,.088,.311],[-6,6,-3]],
    [.454,[-.126,-.276,-.209],[18,-18,11],[14,7,13],[-.395,-.284,.331],[-.174,.084,.255],[-20,2,-23]],
    [.526,[-.098,-.207,-.182],[9,-17,7],[6,13,8],[-.313,-.175,.401],[-.16,.097,.292],[5,-4,-9]],
    [.593,[-.096,-.227,-.164],[13,-18,9],[5,15,5],[-.321,-.244,.376],[-.15,.072,.287],[11,1,9]],
    [.689,[-.121,-.182,-.14],[9,-11,9],[-1,27,-8],[-.201,-.078,.414],[-.028,-.063,.36],[-6,2,1]],
    [.784,[.027,-.167,-.059],[12,8,-3],[3,44,-6],[-.088,-.158,.418],[.094,-.301,.235],[3,0,-7]],
    [.902,[.056,-.131,.017],[10,15,-5],[5,21,1],[-.14,-.206,.329],[.131,-.404,.108],[4,-3,4]],
    [.968,[.017,-.093,-.012],[6,6,1],[7,-13,-3],[-.145,-.291,.356],[.105,-.484,.143],[-3,1,-3]],
  ],
})

/** A cautious in-place walk. In support the ankle travels backwards at a
 * constant speed. Swing and lift both arrive with zero extra velocity. */
const stride = .96
function foot(p: Pose, t: number, side: 'L' | 'R') {
  const s = side === 'L' ? 1 : -1
  const phase = (t + (s < 0 ? .5 : 0)) % 1
  const support = .645, u = clamp((phase-support)/(1-support))
  const lift = Math.sin(Math.PI*u)**2
  const walk = support/2 - phase + u*u*(3-2*u)
  p[`ankle${side}`] = [s*(.134+.022*lift),.08+.105*lift,stride*walk]
  p[`foot${side}`] = [lift*(6+30*Math.cos(Math.PI*u)),s*(8+3*lift),0]
  p[`pole${side}`] = [s*.268,.42,.98]
}

const patrol: Motion = {
  id:'lantern-night-patrol', title:'회랑 순찰', en:'Gallery Patrol', group:'lantern',
  weapon:'lantern', loop:true, duration:1.84, yaw:-49, focus:[-.034,.93,.066], height:2.22,
  tags:['걷기','순찰','탐색','0.52 m/s'], cues:[light],
  markers:[{at:0,label:'왼발'},{at:.24,label:'앞을 비추기'},{at:.5,label:'오른발'},{at:.76,label:'등불 반동'}],
  sample(t) {
    const phase = t % 1, step = wave(phase,.25), sway = wave(phase,-.042)
    const bounce = wave(2*phase,.6), swing = wave(phase,.096)
    const p: Pose = {
      move:[.036*sway,-.111+.019*bounce,.008*wave(2*phase,.34)],
      root:[11+1.5*bounce,4+8*step,2-2.6*sway],
      head:[6+3*wave(2*phase,.3),-11+14*wave(phase,.03),-2+1.3*sway],
      upperArmR:[-.172+.028*sway,-.195+.037*swing+.014*bounce,.414+.083*step],
      upperArmL:[.114-.013*sway,-.497+.048*step,.105-.201*step],
      gripR:[-10*swing+2*bounce,3*wave(phase,.32),-3-6*wave(phase,.14)],
    }
    foot(p,phase,'L')
    foot(p,phase,'R')
    return solve(p,phase,undefined,10*step)
  },
}

const fatigue = action({
  id:'lantern-last-watch', title:'새벽까지 한 걸음', en:'One Step to Dawn',
  duration:5.3, loop:true, yaw:-57, focus:[-.045,.9,.118], height:2.22, tags:['탈진','휴식','한숨'],
  markers:[{at:.14,label:'비틀거림'},{at:.323,label:'무릎 짚기'},{at:.542,label:'거친 숨'},{at:.714,label:'고개 들기'},{at:.89,label:'일어서기'}],
  beats:[
    ready,
    [.078,[-.015,-.115,.01],[14,8,5],[19,-18,3],[-.16,-.33,.334],[.106,-.514,.13],[2,0,1]],
    [.145,[.066,-.171,.059],[19,16,-4],[33,16,-6],[-.231,-.442,.297],[.072,-.509,.17],[-4,5,-7]],
    [.211,[.079,-.158,.087],[17,16,-8],[27,22,-3],[-.218,-.453,.255],[.029,-.431,.262],[-2,-4,7]],
    [.329,[.06,-.298,.087],[37,4,-4],[57,-12,6],[-.203,-.557,.185],[-.069,-.572,.135],[7,6,4]],
    [.394,[.049,-.277,.082],[30,2,-1],[44,-18,2],[-.198,-.541,.212],[-.037,-.606,.148],[1,2,-5]],
    [.466,[.05,-.305,.087],[39,5,-3],[61,-9,6],[-.182,-.553,.204],[-.054,-.563,.126],[-4,1,0]],
    [.539,[.041,-.284,.083],[32,3,0],[51,-15,2],[-.19,-.545,.218],[-.027,-.6,.141],[3,-2,3]],
    [.619,[.039,-.304,.089],[39,4,-1],[62,-5,4],[-.179,-.558,.199],[-.033,-.569,.116],[-2,-2,-2]],
    [.718,[.051,-.271,.076],[29,7,-5],[18,-7,-2],[-.165,-.508,.238],[-.07,-.597,.177],[2,0,-1]],
    [.808,[.079,-.234,.061],[25,9,-5],[9,8,-5],[-.189,-.434,.262],[-.078,-.562,.206],[-4,0,3]],
    [.894,[.012,-.101,.006],[5,9,1],[-6,-19,-2],[-.129,-.211,.414],[.132,-.464,.188],[6,1,-6]],
    [.954,[0,-.094,-.023],[4,6,4],[4,-17,-1],[-.141,-.249,.401],[.126,-.48,.173],[-2,-2,2]],
  ],
})

const signal = action({
  id:'lantern-one-long-two-short', title:'절벽 너머의 신호', en:'One Long, Two Short',
  duration:3.72, loop:false, yaw:14, focus:[-.118,1.015,.09], height:2.41, tags:['구조','조난','신호'],
  markers:[{at:.14,label:'들어 올리기'},{at:.323,label:'긴 신호'},{at:.531,label:'첫 신호'},{at:.705,label:'둘째 신호'},{at:.879,label:'응답 대기'}],
  cues:[
    {at:.302,end:.436,kind:'spark',anchor:'tipR',color:'#ffce76',scale:.35},
    {at:.517,end:.614,kind:'spark',anchor:'tipR',color:'#ffbf59',scale:.26},
    {at:.691,end:.79,kind:'spark',anchor:'tipR',color:'#ffbf59',scale:.26},
  ],
  steps:[
    [.044,{ankleR:rest.ankleR,footR:rest.footR}], [.103,{ankleR:[-.254,.158,-.086],footR:[9,-27,0]}],
    [.181,{ankleR:[-.37,.08,-.05],footR:[0,-31,0]}], [.816,{ankleR:[-.37,.08,-.05],footR:[0,-31,0]}],
    [.884,{ankleR:[-.252,.147,-.103],footR:[6,-22,0]}], [.954,{ankleR:rest.ankleR,footR:rest.footR}],
  ],
  beats:[
    ready,
    [.064,[.036,-.139,.008],[12,13,-4],[-11,7,-6],[-.048,-.319,.384],[.156,-.469,.132],[6,0,-6]],
    [.143,[-.081,-.135,.004],[6,-6,5],[-15,-24,-2],[-.344,-.138,.345],[.211,-.371,.103],[3,4,15]],
    [.212,[-.124,-.095,-.017],[-3,-17,11],[-17,-29,3],[-.478,.16,.212],[.268,-.372,.036],[4,2,18]],
    [.316,[-.1,-.077,-.011],[-7,-5,6],[-21,-12,-3],[-.271,.392,.291],[.293,-.362,.017],[-7,-2,-12]],
    [.399,[-.026,-.11,.031],[1,21,-3],[-14,15,-7],[.054,.304,.445],[.219,-.424,.097],[7,-2,-19]],
    [.46,[-.047,-.155,.047],[10,14,-4],[-8,21,-4],[-.035,.067,.467],[.176,-.388,.186],[-4,3,13]],
    [.531,[-.135,-.093,.011],[-6,-9,9],[-18,-6,2],[-.365,.32,.334],[.293,-.342,.09],[5,4,15]],
    [.612,[-.094,-.152,.039],[7,4,3],[-8,11,-6],[-.112,.088,.463],[.169,-.398,.129],[-9,-6,-15]],
    [.704,[-.162,-.087,.006],[-8,-12,9],[-17,-13,4],[-.39,.303,.309],[.327,-.323,.041],[8,4,17]],
    [.786,[-.133,-.105,.005],[-1,-5,5],[-10,-9,0],[-.308,.126,.401],[.232,-.423,.133],[-7,2,-13]],
    [.864,[.006,-.131,.041],[8,7,-1],[-5,17,-5],[-.133,-.022,.449],[.083,-.418,.244],[2,-3,-3]],
    [.942,[.026,-.112,.009],[7,10,-1],[1,7,-2],[-.121,-.231,.387],[.112,-.482,.179],[2,2,4]],
  ],
})

export default [search,door,halt,kindle,fright,patrol,fatigue,signal] satisfies Motion[]
