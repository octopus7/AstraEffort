import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'

// Pelvis is an offset, hip/torso/gaze are local angles in degrees. Fist
// and palm are absolute world points in metres, shaft is a world direction.
// A contact of 1 locks the palm to the shaft at spacing from the right fist.
type Beat = [
  time:number, pelvis:V, hip:V, torso:V, gaze:V,
  fist:V, shaft:V, palm:V, palmTurn:number,
  contact?:number, spacing?:number,
]
type Footstep = [number, Pose]
const amber = '#ffcd70'
const dawn = '#fff1ba'
const jade = '#6bffd5'
const ice = '#85deff'
const orchid = '#cfadff'

const stance: Pose = {
  ankleL:[.17,.08,.1], ankleR:[-.18,.08,-.12],
  footL:[0,12,0], footR:[0,-22,0],
  poleL:[.38,.32,.93], poleR:[-.43,.32,.92],
}
const ready: Beat = [
  0, [0,-.055,0], [0,6,0], [1,-9,1], [-3,3,-1],
  [-.458,1.155,.248], [-.16,1,.034], [.29,1.03,.27], -20,
]
function closeLoop(start: Beat): Beat {
  const end: Beat = [...start]
  end[0] = 1
  return end
}
const finish = closeLoop(ready)
const scaled = (v:V,s:number):V => [v[0]*s,v[1]*s,v[2]*s]
const degrees = 180/Math.PI
const rot = new Euler(0,0,0,'YXZ')
const qtmp = new Quaternion()
const qbody = new Quaternion()
const body = new Vector3()
const offset = new Vector3()
const origin = new Vector3()
const direction = new Vector3()
const pole = new Vector3()
const xAxis = new Vector3()
const yAxis = new Vector3()
const zAxis = new Vector3()
const basis = new Matrix4()
const upper = new Quaternion()
const lower = new Quaternion()
const local = new Vector3()
const shaft = new Vector3()
const grip = new Vector3()
const palm = new Vector3()
const X = new Vector3(1,0,0)
const Y = new Vector3(0,1,0)

function rotate(v:V) {
  return qtmp.setFromEuler(rot.set(rad(v[0]),rad(v[1]),rad(v[2]),'YXZ'))
}
function angles(q:Quaternion):V {
  rot.setFromQuaternion(q,'YXZ')
  return [rot.x*degrees,rot.y*degrees,rot.z*degrees]
}

// Analytic two-link reach. With the grip .075 m below the wrist, bending
// the wrist changes the effective elbow-to-grip length. Resolve this in
// the plane of the shaft, then give any remaining inclination to the grip.
function arm(p:Pose, side:'L'|'R', goal:Vector3, contact:number, turn:number) {
  const sign = side === 'L' ? 1 : -1
  origin.set(sign*.205,.2,0).applyQuaternion(qbody).add(body)
  direction.subVectors(goal,origin)
  const distance = direction.length()
  direction.normalize()
  // Bringing the left elbow in for the horizontal guard keeps the bracing
  // wrist from having to turn all the way around the wood.
  const tuck = side==='L' ? contact*Math.max(0,shaft.x-.5) : 0
  pole.set(sign*(.67-1.14*tuck),-1,-.53).applyQuaternion(qbody)
  pole.addScaledVector(direction,-pole.dot(direction)).normalize()
  const a = .30, b = .265, w = .075
  let reach = b+w, bend = 0, twist = 0, flex = 0, correction = 0, tilt = 0
  const passes = contact > 0 ? 3 : 1
  for (let i=0;i<passes;i++) {
    const d = Math.max(.06,Math.min(distance,a+reach-.002))
    const along = (d*d+a*a-reach*reach)/(2*d)
    const aside = Math.sqrt(Math.max(0,a*a-along*along))
    yAxis.copy(direction).multiplyScalar(-along).addScaledVector(pole,-aside).normalize()
    xAxis.crossVectors(yAxis,direction).normalize()
    zAxis.crossVectors(xAxis,yAxis)
    upper.setFromRotationMatrix(basis.makeBasis(xAxis,yAxis,zAxis))
    bend = -Math.acos((d*d-a*a-reach*reach)/(2*a*reach))
    lower.setFromAxisAngle(X,bend)
    if (side==='R') grip.copy(origin).addScaledVector(direction,d)
    if (contact===0) break
    local.copy(shaft).applyQuaternion(qtmp.copy(upper).multiply(lower).invert())
    twist = Math.atan2(local.x,local.z)
    tilt = Math.atan2(-local.y,Math.hypot(local.x,local.z))
    if (i+1===passes) break
    const wanted = tilt + Math.asin(w/b * Math.sin(tilt))
    flex = Math.max(-.46,Math.min(.46,wanted))*contact
    correction = Math.atan2(w*Math.sin(flex),b+w*Math.cos(flex))
    reach = Math.hypot(b+w*Math.cos(flex),w*Math.sin(flex))
  }
  const wristTurn = rad(turn)*(1-contact)+twist*contact
  lower.multiply(qtmp.setFromAxisAngle(Y,wristTurn)).multiply(qtmp.setFromAxisAngle(X,-correction))
  p[`upperArm${side}`] = angles(upper.premultiply(qtmp.copy(qbody).invert()))
  p[`forearm${side}`] = angles(lower)
  p[`hand${side}`] = [flex*degrees,0,0]
  p[`grip${side}`] = [(tilt*contact-flex+correction)*degrees,0,0]
}

interface StaffOptions { roll?:number; steps?:Footstep[]; base?:Pose }
function phrase(beats:Beat[], {roll=0,steps=[],base=stance}:StaffOptions={}) {
  // Interpolate positions and directions before IK. The arm channels here
  // carry the authored goals only until both limbs are solved below.
  const movement = track(beats.map(([t,move,root,torso,gaze,fist,ray,hand,turn,hold=0,gap=.41]) =>
    [t,{ move,root,spine:scaled(torso,.42),chest:scaled(torso,.58),
         neck:scaled(gaze,.36),head:scaled(gaze,.64),
         upperArmR:fist,forearmR:ray,upperArmL:hand,forearmL:[turn,hold,gap] }]))
  const feet = track([[0,base],...steps,[1,base]])
  return (t:number):Pose => {
    // Every phrase resolves to its starting key, including the one-shots.
    // Sampling that key directly also makes an exported loop seam exact.
    if (t>=1) t=0
    const p = Object.assign(movement(t),feet(t))
    qbody.copy(rotate(p.root!))
    body.fromArray(p.move!)
    body.y += .96
    body.add(offset.set(0,.12,0).applyQuaternion(qbody))
    qbody.multiply(rotate(p.spine!))
    body.add(offset.set(0,.18,0).applyQuaternion(qbody))
    qbody.multiply(rotate(p.chest!))
    shaft.fromArray(p.forearmR!).normalize()
    arm(p,'R',grip.fromArray(p.upperArmR!),1,0)
    // Turn the crescent in the fingers without moving the ferrule. Ease
    // back to a common orientation at the ends of the casting gestures.
    const u = clamp(Math.min(t,1-t)/.22)
    p.gripR![2] = roll*u*u*(3-2*u)
    const [turn,hold,gap] = p.forearmL!
    palm.fromArray(p.upperArmL!).lerp(offset.copy(grip).addScaledVector(shaft,gap),hold)
    arm(p,'L',palm,hold,turn)
    return p
  }
}

const vigil: Motion = {
  id:'cleric-vigil', title:'성소의 숨결', en:'Sanctuary Vigil', group:'cleric',
  weapon:'staff', duration:5.2, loop:true, yaw:32, focus:[-.045,1.19,.07], height:2.84,
  tags:['대기','기도','반복'],
  markers:[{at:0,label:'들숨'},{at:.32,label:'묵상'},{at:.64,label:'날숨'},{at:.87,label:'응시'}],
  cues:[
    {at:.17,end:.63,kind:'rune',anchor:'gripL',color:amber,scale:.52},
    {at:.43,end:.74,kind:'spark',anchor:'tipR',color:dawn,scale:.55},
  ],
  sample:phrase([
    ready,
    [.13,[.012,-.047,.005], [0,5,0], [-1,-6,0], [0,-4,-2],
      [-.43,1.176,.285], [-.14,1,.025], [.265,1.107,.315],-31],
    [.29,[.021,-.039,.009], [0,4,1], [-3,-3,-1], [10,-8,-3],
      [-.44,1.215,.303], [-.12,1,.034], [.135,1.29,.292],-55],
    [.405,[.016,-.042,.01], [0,4,1], [-1,-2,-1], [17,-7,-1],
      [-.421,1.219,.31], [-.078,1,.05], [.09,1.338,.263],-66],
    [.54,[0,-.061,.003], [1,5,0], [4,-5,1], [14,-4,1],
      [-.382,1.172,.294], [-.036,1,.082], [.09,1.28,.265],-60],
    [.675,[-.024,-.07,-.006], [1,8,-1], [3,-11,2], [4,-1,2],
      [-.372,1.12,.27], [-.047,1,.09], [.19,1.163,.343],-40],
    [.815,[-.026,-.059,-.01], [0,9,-1], [0,-14,2], [-4,10,1],
      [-.398,1.134,.255], [-.085,1,.071], [.306,1.042,.294],-17],
    [.93,[-.006,-.055,-.002], [0,7,0], [1,-11,1], [-3,7,-1],
      [-.439,1.15,.255], [-.141,1,.043], [.294,1.026,.265],-19],
    finish,
  ],{roll:-16}),
}

// The left foot lands before the blessing leaves the open palm. The staff
// counterbalances the forward reach, then settles a beat after the hand.
const bless: Motion = {
  id:'cleric-benediction', title:'새벽의 축복', en:'Dawn Benediction', group:'cleric',
  weapon:'staff',duration:3.05,loop:false,yaw:-38,focus:[-.085,1.2,.16],height:2.91,
  tags:['축복','지원','전진'],
  markers:[{at:0,label:'준비'},{at:.2,label:'서약'},{at:.36,label:'디딤'},{at:.47,label:'축복'},{at:.73,label:'회수'}],
  cues:[
    {at:.095,end:.43,kind:'rune',anchor:'gripL',color:amber,scale:.64},
    {at:.29,end:.6,kind:'spark',anchor:'tipR',color:dawn,scale:.84},
    {at:.46,end:.735,kind:'burst',anchor:'gripL',color:amber,scale:.89},
    {at:.47,end:.78,kind:'rune',anchor:'gripL',color:dawn,scale:1.05},
  ],
  sample:phrase([
    ready,
    [.105,[-.037,-.08,-.035],[2,9,-2],[3,2,0],[7,-9,-3],
      [-.41,1.113,.29],[-.015,1,.13],[.197,1.2,.298],-39],
    [.204,[-.073,-.115,-.065],[3,14,-3],[3,7,-1],[14,-17,1],
      [-.504,1.141,.238],[-.095,1,.19],[.09,1.279,.243],-74],
    [.294,[-.053,-.084,.008],[1,9,-2],[-3,-10,1],[0,7,2],
      [-.584,1.299,.212],[-.096,1,.097],[.129,1.407,.35],-50],
    [.365,[.013,-.115,.116],[1,-3,1],[-4,-19,2],[-5,20,-2],
      [-.631,1.297,.083],[-.262,1,-.055],[.279,1.471,.616],-17],
    [.468,[.079,-.142,.217],[3,-13,3],[8,-22,-2],[-10,26,0],
      [-.561,1.216,.014],[-.388,1,-.135],[.292,1.433,.983],-3],
    [.525,[.084,-.136,.212],[2,-13,3],[7,-23,-1],[-11,25,1],
      [-.56,1.197,.003],[-.395,1,-.152],[.306,1.463,.972],9],
    [.625,[.063,-.121,.184],[1,-10,2],[3,-18,0],[-7,23,-1],
      [-.521,1.19,.04],[-.356,1,-.104],[.328,1.408,.903],19],
    [.724,[.018,-.099,.112],[0,-4,1],[1,-12,0],[3,9,-1],
      [-.463,1.213,.151],[-.24,1,-.028],[.291,1.261,.651],-6],
    [.826,[-.045,-.089,.003],[0,4,-2],[2,-6,2],[3,0,-2],
      [-.446,1.198,.241],[-.12,1,.075],[.198,1.132,.389],-31],
    [.925,[-.016,-.064,-.015],[0,7,-1],[3,-8,2],[-1,0,-1],
      [-.426,1.131,.261],[-.098,1,.086],[.253,1.015,.251],-22],
    finish,
  ],{roll:-16,steps:[
    [.19,stance],
    [.27,{ankleL:[.197,.176,.242],footL:[-9,9,-3]}],
    [.36,{ankleL:[.205,.08,.411],footL:[0,6,0]}],
    [.744,{ankleL:[.205,.08,.411],footL:[0,6,0]}],
    [.82,{ankleL:[.195,.162,.26],footL:[13,9,-1]}],
    [.915,stance],
  ]}),
}

// The ferrule is .58 m behind the grip. It stays in contact throughout
// the kneel and the light passes from the grounded staff to the free hand.
const grounded:V = [-.468,.58,.153]
const vertical:V = [0,1,0]
const kneel:Pose = {
  ankleR:[-.206,.2,-.517],footR:[71,-6,0],
  poleR:[-.286,.05,.97],
}
const heal: Motion = {
  id:'cleric-wellspring', title:'생명의 샘', en:'Wellspring', group:'cleric',
  weapon:'staff',duration:4.35,loop:false,yaw:-28,focus:[-.03,1.2,.01],height:3.3,
  tags:['회복','치유','무릎','광역'],
  markers:[{at:0,label:'준비'},{at:.18,label:'무릎 꿇기'},{at:.295,label:'지팡이 짚기'},
    {at:.424,label:'치유'},{at:.64,label:'개화'},{at:.81,label:'기립'}],
  cues:[
    {at:.18,end:.36,kind:'spark',anchor:'tipR',color:amber,scale:.68},
    {at:.294,end:.815,kind:'rune',anchor:'floor',color:jade,scale:1},
    {at:.385,end:.9,kind:'heal',anchor:'floor',color:jade,scale:.98},
    {at:.421,end:.613,kind:'burst',anchor:'gripL',color:dawn,scale:.6},
    {at:.46,end:.767,kind:'heal',anchor:'gripL',color:jade,scale:.87},
    {at:.64,end:.78,kind:'spark',anchor:'gripL',color:dawn,scale:.81},
  ],
  sample:phrase([
    ready,
    [.078,[.043,-.067,.009],[-1,1,2],[-4,-10,3],[8,4,-4],
      [-.369,1.228,.293],[-.058,1,.072],[.161,1.213,.297],-38],
    [.156,[.061,-.145,-.043],[3,0,2],[4,-4,-2],[13,6,-2],
      [-.422,1.131,.314],[-.131,1,.12],[.092,1.208,.244],-65],
    [.23,[.02,-.299,-.115],[6,2,0],[13,2,4],[10,-6,-3],
      [-.478,.86,.266],[-.047,1,.077],[.215,.935,.286],-42],
    [.295,[-.018,-.424,-.15],[7,4,-1],[15,6,5],[13,-11,-4],
      grounded,vertical,[.307,.761,.373],-26],
    [.35,[-.033,-.4435,-.154],[8,5,-2],[19,5,6],[15,-8,-5],
      grounded,vertical,[.35,.642,.449],-3],
    [.424,[-.019,-.4445,-.132],[8,4,-1],[18,1,3],[12,3,-1],
      grounded,vertical,[.355,.619,.459],14],
    [.487,[-.012,-.4455,-.12],[7,3,0],[16,-3,1],[10,6,0],
      grounded,vertical,[.357,.654,.497],28],
    [.567,[-.016,-.4445,-.125],[5,2,0],[8,-6,-2],[4,7,3],
      grounded,vertical,[.302,.808,.489],55],
    [.647,[-.023,-.443,-.142],[3,1,0],[-2,-7,-3],[-9,8,4],
      grounded,vertical,[.243,1.049,.388],68],
    [.724,[-.018,-.4445,-.141],[4,1,0],[2,-8,-2],[-4,9,1],
      grounded,vertical,[.172,1.048,.273],56],
    [.791,[.016,-.33,-.087],[7,2,1],[10,-4,3],[4,5,-2],
      [-.479,.711,.216],[.046,1,.096],[.15,1.025,.292],14],
    [.87,[.054,-.158,-.018],[3,3,3],[6,-8,2],[3,3,-4],
      [-.406,.997,.255],[.094,1,.153],[.187,1.128,.326],-24],
    [.94,[.022,-.048,.006],[-1,6,1],[-1,-10,0],[-4,4,-2],
      [-.385,1.166,.28],[-.036,1,.092],[.266,1.075,.301],-28],
    finish,
  ],{roll:22,steps:[
    [.082,stance],
    [.158,{ankleR:[-.218,.212,-.311],footR:[39,-14,0],poleR:[-.407,.18,.96]}],
    [.25,kneel],[.782,kneel],
    [.859,{ankleR:[-.226,.224,-.338],footR:[48,-13,1],poleR:[-.394,.17,.96]}],
    [.934,stance],
  ]}),
}

// Continuous two-handed channel. Each breath describes an asymmetric oval
// with the crystal. Both palms keep the same .325 m spacing on the wood.
const linked = (time:number,pelvis:V,hip:V,torso:V,gaze:V,fist:V,ray:V):Beat =>
  [time,pelvis,hip,torso,gaze,fist,ray,[0,0,0],0,1,.325]
const held = linked(0,[-.039,-.103,-.034],[1,4,-2],[7,3,1],[15,5,2],
  [-.182,1.021,.378],[.361,1,.128])
const channel: Motion = {
  id:'cleric-litany', title:'후광의 기도', en:'Halo Litany', group:'cleric',
  weapon:'staff',duration:3.5,loop:true,yaw:-43,focus:[.044,1.22,.11],height:3.25,
  tags:['집중','채널링','기도','반복'],
  markers:[{at:0,label:'집중'},{at:.24,label:'수렴'},{at:.475,label:'공명'},{at:.72,label:'순환'}],
  cues:[
    {at:.005,end:.995,kind:'rune',anchor:'floor',color:amber,scale:.78},
    {at:.115,end:.69,kind:'rune',anchor:'tipR',color:dawn,scale:.73},
    {at:.386,end:.655,kind:'spark',anchor:'tipR',color:amber,scale:.75},
    {at:.55,end:.959,kind:'heal',anchor:'gripL',color:ice,scale:.67},
  ],
  sample:phrase([
    held,
    linked(.124,[-.049,-.091,-.029],[1,6,-2],[6,6,0],[8,5,3],
      [-.19,1.053,.381],[.453,1,.141]),
    linked(.247,[-.037,-.072,-.008],[0,8,-1],[1,6,-2],[-2,7,3],
      [-.171,1.129,.398],[.62,1,.123]),
    linked(.367,[-.004,-.056,.011],[-2,6,0],[-4,3,-2],[-11,8,2],
      [-.122,1.224,.407],[.663,1,.051]),
    linked(.474,[.028,-.046,.02],[-3,3,2],[-6,1,-2],[-14,6,-1],
      [-.08,1.269,.392],[.536,1,-.032]),
    linked(.575,[.042,-.057,.017],[-1,1,2],[-2,-2,0],[-7,5,-2],
      [-.056,1.234,.378],[.383,1,-.012]),
    linked(.715,[.029,-.087,.005],[2,-2,1],[5,-4,1],[2,3,-2],
      [-.075,1.125,.396],[.261,1,.052]),
    linked(.861,[-.012,-.104,-.017],[2,0,-1],[9,-1,2],[12,4,0],
      [-.145,1.036,.398],[.287,1,.097]),
    closeLoop(held),
  ]),
}

const wide: Pose = {ankleR:[-.415,.08,.116],footR:[0,-28,0],poleR:[-.635,.4,.977]}
const summon: Motion = {
  id:'cleric-sanctum',title:'광휘의 성역',en:'Sanctum of Radiance',group:'cleric',
  weapon:'staff',duration:3.8,loop:false,yaw:38,focus:[-.1,1.388,.078],height:3.97,
  tags:['소환','성역','광역','결계'],
  markers:[{at:0,label:'준비'},{at:.16,label:'축성'},{at:.32,label:'디딤'},
    {at:.463,label:'소환'},{at:.603,label:'전개'},{at:.8,label:'회수'}],
  cues:[
    {at:.1,end:.357,kind:'rune',anchor:'gripL',color:amber,scale:.62},
    {at:.26,end:.56,kind:'rune',anchor:'tipR',color:dawn,scale:.7},
    {at:.321,end:.82,kind:'rune',anchor:'floor',color:amber,scale:1.13},
    {at:.462,end:.678,kind:'burst',anchor:'tipR',color:dawn,scale:.86},
    {at:.512,end:.906,kind:'heal',anchor:'floor',color:amber,scale:1.18},
    {at:.597,end:.79,kind:'spark',anchor:'gripL',color:dawn,scale:.86},
  ],
  sample:phrase([
    ready,
    [.096,[.024,-.072,.008],[2,-2,1],[6,-9,0],[8,3,0],
      [-.33,1.087,.322],[.09,1,.15],[.147,1.23,.317],-44],
    [.174,[.061,-.12,.024],[4,-8,2],[12,-7,-2],[13,7,4],
      [-.24,.98,.375],[.23,1,.234],[.092,1.19,.323],-74],
    [.247,[.037,-.142,.021],[4,-10,1],[9,0,4],[6,0,0],
      [-.395,.995,.433],[.27,1,.211],[.081,1.255,.342],-61],
    [.321,[-.086,-.166,.054],[1,-6,-2],[4,9,7],[-6,-14,-3],
      [-.522,1.171,.485],[.056,1,.171],[.19,1.226,.381],-28],
    [.393,[-.145,-.099,.078],[-3,3,-2],[-6,8,4],[-19,-24,-3],
      [-.588,1.522,.462],[-.079,1,-.141],[.367,1.321,.224],8],
    [.463,[-.173,-.064,.094],[-4,8,-1],[-9,4,-4],[-24,-20,3],
      [-.518,1.781,.41],[.213,1,-.445],[.562,1.386,.062],42],
    [.519,[-.166,-.069,.097],[-4,9,0],[-8,2,-6],[-20,-18,6],
      [-.489,1.768,.41],[.287,1,-.424],[.637,1.416,.023],57],
    [.603,[-.131,-.082,.094],[-2,7,0],[-5,-4,-6],[-8,6,4],
      [-.502,1.638,.403],[.177,1,-.242],[.689,1.425,.147],71],
    [.697,[-.097,-.104,.073],[0,3,0],[-1,-12,-2],[0,18,2],
      [-.552,1.37,.359],[-.078,1,-.064],[.604,1.315,.312],42],
    [.8,[-.028,-.104,.046],[2,-1,2],[4,-8,1],[7,12,-2],
      [-.515,1.165,.344],[.012,1,.063],[.311,1.211,.398],1],
    [.891,[.036,-.084,.021],[1,3,2],[3,-6,2],[6,4,-1],
      [-.415,1.105,.292],[.047,1,.143],[.17,1.126,.264],-36],
    [.955,[.014,-.053,.006],[0,6,0],[0,-9,1],[-2,2,-1],
      [-.389,1.157,.266],[-.076,1,.072],[.268,1.032,.248],-23],
    finish,
  ],{roll:-18,steps:[
    [.175,stance],
    [.255,{ankleR:[-.321,.177,-.026],footR:[-10,-24,3]}],
    [.321,wide],[.797,wide],
    [.88,{ankleR:[-.286,.169,-.005],footR:[11,-26,3]}],
    [.944,stance],
  ]}),
}

// Catch the shaft above the right fist, lock both hands on it, absorb
// the impact through the rear leg and release only after lowering the ward.
const rear:Pose = {ankleR:[-.245,.08,-.395],footR:[0,-28,0],poleR:[-.536,.27,.788]}
const ward: Motion = {
  id:'cleric-refuge',title:'수호의 인장',en:'Seal of Refuge',group:'cleric',
  weapon:'staff',duration:2.62,loop:false,yaw:-38,focus:[.045,1.18,.05],height:3.15,
  tags:['보호막','방어','결계','후퇴'],
  markers:[{at:0,label:'준비'},{at:.192,label:'양손 잡기'},{at:.372,label:'방벽'},
    {at:.48,label:'충격'},{at:.591,label:'반발'},{at:.8,label:'해제'}],
  cues:[
    {at:.118,end:.369,kind:'spark',anchor:'tipR',color:ice,scale:.69},
    {at:.243,end:.667,kind:'rune',anchor:'floor',color:ice,scale:.77},
    {at:.361,end:.682,kind:'rune',anchor:'gripL',color:dawn,scale:1.37},
    {at:.477,end:.673,kind:'burst',anchor:'gripL',color:ice,scale:1.02},
    {at:.585,end:.749,kind:'spark',anchor:'tipR',color:amber,scale:.83},
  ],
  sample:phrase([
    ready,
    [.086,[.017,-.081,.017],[2,7,1],[6,1,-2],[1,-7,-2],
      [-.356,1.083,.343],[.382,1,.077],[.195,1.146,.383],10],
    [.192,[.039,-.122,-.019],[3,4,1],[6,1,-4],[0,-5,1],
      [-.249,1.038,.42],[.89,.712,.066],[.08,1.293,.449],33,1],
    [.276,[-.013,-.174,-.078],[5,-1,-2],[11,-6,0],[-8,9,1],
      [-.237,1.089,.313],[1,.333,.083],[.147,1.219,.341],29,1],
    [.368,[-.046,-.147,-.055],[3,-6,-1],[6,-6,2],[-12,15,1],
      [-.296,1.322,.54],[1,.172,.167],[.1,1.399,.608],18,1],
    [.43,[-.052,-.158,-.062],[3,-6,-1],[5,-8,2],[-9,15,2],
      [-.298,1.308,.526],[1,.123,.187],[.1,1.356,.6],18,1],
    [.48,[-.108,-.219,-.149],[6,-2,-3],[14,-11,6],[-2,15,-3],
      [-.31,1.182,.305],[1,.256,.144],[.084,1.281,.358],24,1],
    [.527,[-.12,-.225,-.163],[6,-1,-4],[15,-8,7],[-1,12,-4],
      [-.328,1.134,.269],[1,.327,.11],[.059,1.259,.309],24,1],
    [.591,[-.068,-.153,-.103],[3,-4,-1],[5,-8,2],[-12,12,0],
      [-.293,1.326,.485],[1,.114,.171],[.11,1.37,.553],21,1],
    [.663,[-.052,-.148,-.089],[2,-3,0],[4,-7,1],[-8,9,1],
      [-.276,1.287,.469],[1,.166,.182],[.12,1.353,.542],18,1],
    [.746,[-.017,-.141,-.071],[2,1,1],[7,-4,-1],[2,4,-2],
      [-.247,1.073,.386],[1,.541,.129],[.11,1.267,.431],31,1],
    [.82,[.029,-.114,-.014],[1,6,2],[6,-4,-3],[3,0,-2],
      [-.314,1.023,.353],[.482,1,.106],[.173,1.188,.344],11,.23],
    [.926,[.017,-.069,.011],[0,7,1],[2,-8,0],[1,1,-2],
      [-.391,1.126,.289],[-.052,1,.093],[.287,1.021,.315],-18],
    finish,
  ],{roll:22,steps:[
    [.1,stance],
    [.185,{ankleR:[-.227,.157,-.278],footR:[16,-27,1]}],
    [.266,rear],[.757,rear],
    [.837,{ankleR:[-.221,.173,-.254],footR:[-8,-28,1]}],
    [.929,stance],
  ]}),
}

// A low, rising arc sweeps the crystal across the space before the caster.
// The supporting hand opens behind the hip, then follows the returning tip.
const cleanse: Motion = {
  id:'cleric-absolution',title:'정화의 물결',en:'Wave of Absolution',group:'cleric',
  weapon:'staff',duration:2.96,loop:false,yaw:-25,focus:[-.05,1.231,.331],height:3.19,
  tags:['정화','해제','휩쓸기','지원'],
  markers:[{at:0,label:'준비'},{at:.182,label:'회전'},{at:.339,label:'정화'},
    {at:.517,label:'확산'},{at:.694,label:'회수'}],
  cues:[
    {at:.129,end:.399,kind:'rune',anchor:'tipR',color:ice,scale:.55},
    {at:.214,end:.565,kind:'slash',anchor:'tipR',color:jade,scale:.64},
    {at:.28,end:.47,kind:'heal',anchor:'tipR',color:jade,scale:.92},
    {at:.332,end:.683,kind:'rune',anchor:'floor',color:ice,scale:.96},
    {at:.509,end:.754,kind:'burst',anchor:'tipR',color:dawn,scale:.75},
  ],
  sample:phrase([
    ready,
    [.096,[-.019,-.067,-.014],[1,-2,0],[0,-11,3],[3,-7,0],
      [-.497,1.189,.254],[-.308,1,.127],[.163,1.244,.294],-38],
    [.182,[-.077,-.124,-.048],[3,-14,-3],[7,-16,8],[9,-9,-4],
      [-.669,1.146,.103],[-.181,.84,.293],[.11,1.25,.382],-62],
    [.26,[-.1,-.177,-.065],[5,-17,-3],[12,-14,11],[14,2,-3],
      [-.777,1.041,.071],[.132,.157,.872],[.238,1.156,.289],-51],
    [.339,[-.084,-.216,-.039],[7,-10,-1],[18,-6,10],[8,15,-4],
      [-.724,.867,.286],[.37,-.36,1],[.386,1.073,.279],-29],
    [.418,[-.009,-.209,.025],[7,4,1],[16,10,6],[2,12,-3],
      [-.462,.951,.558],[.886,-.302,.65],[.546,1.033,.069],-7],
    [.514,[.063,-.153,.068],[2,14,4],[5,19,-1],[-3,-4,-4],
      [-.121,1.197,.676],[1,.099,.1],[.607,1.173,-.107],17],
    [.589,[.079,-.106,.065],[-1,17,4],[-3,21,-5],[-8,-3,-3],
      [.023,1.414,.602],[.934,.455,-.364],[.58,1.309,-.171],34],
    [.667,[.051,-.079,.041],[-2,11,2],[-4,14,-4],[-5,-3,-2],
      [-.009,1.444,.523],[.478,.89,-.353],[.503,1.243,-.072],21],
    [.764,[.005,-.082,.026],[1,7,1],[3,3,-2],[3,2,0],
      [-.175,1.262,.411],[.314,1,-.104],[.374,1.144,.208],-17],
    [.873,[-.034,-.085,-.008],[2,3,-1],[5,-7,2],[4,6,-2],
      [-.36,1.087,.318],[.051,1,.17],[.21,1.12,.304],-42],
    [.955,[-.013,-.059,-.006],[0,5,0],[2,-10,2],[-2,5,-2],
      [-.417,1.132,.268],[-.086,1,.087],[.261,1.027,.266],-23],
    finish,
  ],{roll:18}),
}

// Feet point down in the air and touch down in succession. Both hands
// rise with the pelvis, then stay open a moment longer as the body descends.
const revive: Motion = {
  id:'cleric-rebirth',title:'소생의 찬가',en:'Hymn of Rebirth',group:'cleric',
  weapon:'staff',duration:4.68,loop:false,yaw:-12,focus:[-.238,1.284,0],height:3.59,
  tags:['부활','회복','공중','광역'],
  markers:[{at:0,label:'준비'},{at:.204,label:'기도'},{at:.35,label:'부양'},
    {at:.498,label:'소생'},{at:.712,label:'강림'},{at:.824,label:'착지'}],
  cues:[
    {at:.087,end:.37,kind:'rune',anchor:'chest',color:orchid,scale:.72},
    {at:.185,end:.829,kind:'rune',anchor:'floor',color:amber,scale:1.045},
    {at:.318,end:.727,kind:'heal',anchor:'floor',color:orchid,scale:1.2},
    {at:.493,end:.652,kind:'burst',anchor:'gripL',color:dawn,scale:.94},
    {at:.511,end:.741,kind:'rune',anchor:'tipR',color:amber,scale:.65},
    {at:.562,end:.91,kind:'heal',anchor:'floor',color:dawn,scale:.86},
    {at:.744,end:.869,kind:'spark',anchor:'chest',color:amber,scale:.74},
  ],
  sample:phrase([
    ready,
    [.091,[.011,-.081,.012],[3,5,0],[8,2,2],[12,-10,-3],
      [-.296,1.102,.352],[.223,1,.152],[.088,1.295,.311],-57],
    [.204,[.008,-.196,.012],[8,7,1],[18,2,1],[22,-7,-4],
      [-.174,.951,.483],[.478,1,.268],[.071,1.122,.444],-89],
    [.259,[.005,-.186,.004],[6,7,1],[16,1,1],[19,-7,-2],
      [-.201,.967,.461],[.391,1,.241],[.059,1.135,.429],-86],
    [.342,[-.004,.002,-.013],[-1,4,0],[2,-3,0],[3,-2,0],
      [-.425,1.121,.322],[-.184,1,.047],[.32,1.185,.358],-37],
    [.416,[-.011,.146,-.021],[-4,-1,0],[-7,-6,-1],[-13,4,2],
      [-.628,1.323,.226],[-.578,1,-.129],[.612,1.445,.237],14],
    [.498,[-.008,.241,-.023],[-5,-5,1],[-11,-4,0],[-22,7,2],
      [-.724,1.57,.132],[-.766,1,-.242],[.755,1.744,.156],52],
    [.564,[.004,.256,-.019],[-6,-7,2],[-12,-2,0],[-21,11,1],
      [-.734,1.661,.124],[-.814,1,-.277],[.743,1.838,.142],65],
    [.627,[.012,.224,-.011],[-5,-6,1],[-10,1,-1],[-15,14,-1],
      [-.718,1.637,.126],[-.773,1,-.25],[.71,1.826,.201],69],
    [.712,[.008,.108,.004],[-2,-2,0],[-4,2,-2],[-5,8,-1],
      [-.643,1.488,.196],[-.594,1,-.109],[.601,1.553,.343],51],
    [.783,[-.011,-.022,.008],[2,1,-1],[2,4,0],[3,1,0],
      [-.523,1.196,.276],[-.338,1,.084],[.476,1.229,.356],18],
    [.834,[-.016,-.143,.011],[5,4,-1],[12,3,4],[9,-6,-2],
      [-.431,.996,.354],[-.128,1,.185],[.298,1.002,.381],-18],
    [.919,[-.003,-.076,.007],[2,5,0],[5,-4,2],[6,-1,-2],
      [-.373,1.081,.305],[-.018,1,.122],[.201,1.149,.308],-36],
    finish,
  ],{roll:-20,steps:[
    [.278,stance],
    [.338,{ankleL:[.167,.138,.115],footL:[16,11,0],
      ankleR:[-.181,.151,-.102],footR:[20,-19,0]}],
    [.421,{ankleL:[.147,.27,.068],footL:[36,9,2],
      ankleR:[-.165,.308,-.132],footR:[42,-15,-2]}],
    [.568,{ankleL:[.102,.366,.001],footL:[49,6,4],
      ankleR:[-.128,.425,-.175],footR:[55,-9,-5]}],
    [.646,{ankleL:[.113,.337,-.015],footL:[46,7,3],
      ankleR:[-.132,.389,-.159],footR:[51,-12,-4]}],
    [.716,{ankleL:[.143,.242,.044],footL:[34,10,2],
      ankleR:[-.153,.26,-.113],footR:[37,-16,-2]}],
    [.777,{ankleL:[.167,.149,.112],footL:[22,12,0],
      ankleR:[-.186,.111,-.104],footR:[10,-21,0]}],
    [.802,{ankleL:[.174,.112,.11],footL:[10,12,0],
      ankleR:stance.ankleR,footR:stance.footR}],
    [.824,stance],
  ]}),
}

export { phrase as staffPhrase, type Beat as StaffBeat }
export default [heal,summon,channel,cleanse,ward,revive,bless,vigil] satisfies Motion[]
