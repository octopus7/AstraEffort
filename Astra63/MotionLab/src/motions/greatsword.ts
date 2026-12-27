import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import type { Motion, Pose, V } from '../types'
import { rad } from '../pose'
import { footwork, type Step } from './sword'

// Keys describe the hilt midpoint relative to the shoulders, in torso yaw
// space. The sword itself follows an independent world-space arc so its
// inertia can carry the hands past a change in the direction of the hips.
type Beat = [
  at:number, move:V, torso:V, twist:number, hilt:V,
  blade:V, look?:V,
]

const toDeg = 180/Math.PI
const euler = new Euler(0,0,0,'YXZ')
const axes = new Matrix4()
const x = new Vector3(), y = new Vector3(), z = new Vector3()
const center = new Vector3(), hilt = new Vector3(), axis = new Vector3()
const body = new Quaternion(), sword = new Quaternion()
const q = new Quaternion(), q2 = new Quaternion(), split = new Quaternion()
const arm = new Quaternion(), bend = new Quaternion(), hand = new Quaternion()
const grip = new Quaternion(), twist = new Quaternion()
const u = new Vector3(), f = new Vector3(), temp = new Vector3()

function orient(q:Quaternion,[x,y,z]:V) {
  return q.setFromEuler(euler.set(rad(x),rad(y),rad(z)))
}

function angles(q:Quaternion):V {
  const e=euler.setFromQuaternion(q,'YXZ')
  return [e.x*toDeg,e.y*toDeg,e.z*toDeg]
}

function unitArm(side:-1|1) {
  return {side, swivel:0, shoulder:new Vector3(), pole:new Vector3(),
    palm:new Vector3(), wrist:new Vector3()}
}

const hands=[unitArm(-1),unitArm(1)]
const spacing=.176 // centre-to-centre hand separation, in metres
const upper=.30, lower=.265

/** Each gauntlet stays at its own point on the same rigid shaft. Choose
 * a palm direction across the shaft, then solve the elbow to the wrist.
 * When one shoulder runs out of reach, displace the whole weapon together. */
function place(a:typeof hands[number]) {
  const {side, shoulder, palm, wrist}=a
  wrist.copy(hilt).addScaledVector(axis,-side*spacing*.5)
  wrist.addScaledVector(palm,-.075)
  u.subVectors(wrist,shoulder)
  const reach=u.length()
  if(reach>.552) {
    hilt.addScaledVector(u,(.552-reach)/reach)
    return true
  }
  return false
}

function solve(p:Pose, a:typeof hands[number]) {
  const {side,shoulder,pole,palm,wrist}=a
  u.subVectors(wrist,shoulder)
  const d=u.length()
  const along=(d*d+upper*upper-lower*lower)/(2*d)
  u.multiplyScalar(1/d)
  temp.copy(pole).addScaledVector(u,-pole.dot(u)).normalize().applyAxisAngle(u,rad(a.swivel))
  u.multiplyScalar(along).addScaledVector(temp,Math.sqrt(Math.max(0,upper*upper-along*along)))
  f.subVectors(wrist,shoulder).sub(u).normalize()
  u.normalize()

  // Upper-arm local -Y follows the upper link. The elbow flexes towards
  // local +Z. Twist around the forearm keeps wrist rotation anatomical.
  y.copy(u).negate()
  x.crossVectors(y,f).normalize()
  z.crossVectors(x,y)
  arm.setFromRotationMatrix(axes.makeBasis(x,y,z))
  bend.setFromEuler(euler.set(-Math.acos(Math.max(-1,Math.min(1,u.dot(f)))),0,0))
  y.copy(palm).negate()
  x.crossVectors(y,axis).normalize()
  z.crossVectors(x,y)
  hand.setFromRotationMatrix(axes.makeBasis(x,y,z))
  if(side<0) grip.copy(sword)
  else {
    y.crossVectors(axis,x)
    grip.setFromRotationMatrix(axes.makeBasis(x,y,axis))
  }

  q.copy(arm).multiply(bend).invert().multiply(hand)
  twist.set(0,q.y,0,q.w).normalize()
  const s=side<0?'R':'L'
  p[`upperArm${s}`]=angles(q2.copy(body).invert().multiply(arm))
  p[`forearm${s}`]=angles(bend.multiply(twist))
  p[`hand${s}`]=angles(twist.invert().multiply(q))
  p[`grip${s}`]=angles(hand.invert().multiply(grip))
}

function wield(p:Pose) {
  center.set(0,.12,0).applyQuaternion(orient(body,p.root!))
  body.multiply(orient(q,p.spine!))
  center.add(temp.set(0,.18,0).applyQuaternion(body))
  body.multiply(orient(q,p.chest!))
  center.add(temp.set(0,.20,0).applyQuaternion(body))
  const yaw=p.root![1]+p.spine![1]+p.chest![1]
  hilt.fromArray(p.handR!).applyQuaternion(orient(q,[0,yaw,0])).add(center)
  const [up,bearing,edge]=p.gripR!
  axis.set(0,0,1).applyQuaternion(orient(sword,[-up,bearing,edge]))

  q.copy(body).invert().multiply(orient(q2,p.head!))
  p.neck=angles(split.identity().slerp(q,.56))
  p.head=angles(split.invert().multiply(q))
  for(const a of hands) {
    a.shoulder.set(a.side*.205,0,0).applyQuaternion(body).add(center)
    a.pole.set(a.side*.93,-.86,-.41).normalize().applyQuaternion(body)
    const [roll,swivel]=a.side<0?p.forearmR!:p.forearmL!
    a.swivel=swivel
    const extension=temp.copy(hilt).sub(a.shoulder).addScaledVector(a.pole,-.225).dot(axis)-a.side*spacing*.5
    const lean=(a.side<0?21:15)*Math.tanh(5*extension)
    orient(q,[0,0,roll]).multiply(orient(q2,[-lean,0,0]))
    a.palm.set(0,-1,0).applyQuaternion(q).applyQuaternion(sword)
  }
  for(let i=0;i<8;i++) {
    const r=place(hands[0]), l=place(hands[1])
    if(!r && !l) break
  }
  for(const a of hands) solve(p,a)
  return p
}

const lead:Step=[0,-.224,0,.221,-11]
const back:Step=[0,.232,0,-.196,32]
const ready:Beat=[0,[0,-.116,0],[9,12,-2],-4, [-.024,-.226,.36],[32,-8,9]]
function at<T extends Beat|Step>(t:number,k:T):T { return [t,...k.slice(1)] as T }

// Each guide has 29 uniformly spaced poses. The four values are right
// palm roll, right elbow swivel, left palm roll and left elbow swivel.
// A search over bend planes and wrist angles minimized pose changes and
// forearm contact. The last adjustments account for the gauntlet geometry.
const guides = {
  ridge:[
    [60,-15,-75,30],[60,-15,-75,30],[60,-15,-75,15],[60,-15,-75,15],[60,-15,-75,15],[60,-15,-75,15],
    [60,0,-75,15],[60,0,-75,15],[60,0,-75,15],[60,0,-60,15],[60,0,-60,15],[60,0,-60,15],
    [60,0,-60,15],[60,0,-60,15],[60,-15,-75,15],[75,-15,-90,15],[75,-15,-105,15],[75,-15,-105,15],
    [75,-15,-105,15],[75,-15,-105,15],[75,-15,-105,15],[75,-15,-105,15],[75,-15,-105,15],[75,-15,-105,15],
    [60,-15,-90,15],[60,-15,-90,15],[60,-15,-90,15],[60,-15,-90,15],[60,-15,-75,30],
  ],
  sunset:[
    [60,-15,-75,30],[60,0,-90,30],[45,0,-105,30],[45,0,-120,30],[45,0,-150,30],[45,0,-180,30],
    [30,0,-210,15],[30,15,-240,0],[30,15,-255,0],[30,15,-285,0],[30,15,-300,0],[30,15,-300,0],
    [30,15,-300,0],[30,15,-300,0],[30,15,-285,0],[30,15,-270,0],[15,0,-240,0],[0,-15,-210,15],
    [-15,-15,-195,15],[-15,-15,-195,15],[-15,-15,-195,15],[-15,-15,-180,15],[-15,-15,-165,15],[0,-15,-150,15],
    [15,-15,-135,15],[30,-15,-120,15],[45,-15,-105,15],[60,-15,-90,15],[60,-15,-75,30],
  ],
  quake:[
    [75,-15,-135,30],[75,-15,-135,30],[75,-15,-135,30],[75,-15,-135,30],[75,-15,-135,15],[75,-15,-135,15],
    [75,-15,-135,15],[75,-15,-135,15],[75,-15,-135,15],[75,-15,-135,15],[75,-15,-135,15],[75,-15,-135,0],
    [75,-15,-135,0],[75,-15,-135,0],[75,-15,-135,0],[75,-15,-135,-15],[75,-15,-135,-30],[75,-15,-135,-30],
    [75,-15,-135,-30],[75,-15,-135,-30],[75,-15,-135,-30],[75,-15,-135,-15],[75,-15,-135,0],[75,-15,-135,15],
    [75,-15,-135,15],[75,-15,-135,30],[75,-15,-135,30],[75,-15,-135,30],[75,-15,-135,30],
  ],
  ram:[
    [60,-15,-75,30],[60,-15,-75,30],[60,-15,-90,30],[60,-15,-105,30],[60,0,-120,30],[60,0,-135,30],
    [60,0,-150,30],[75,0,-165,30],[75,0,-180,30],[75,0,-180,30],[75,0,-180,30],[60,0,-180,30],
    [45,0,-165,30],[45,0,-165,30],[30,0,-165,30],[15,0,-165,30],[15,0,-165,30],[15,0,-165,30],
    [15,0,-165,30],[15,-15,-165,30],[15,-15,-165,30],[15,-15,-165,30],[30,-15,-150,30],[30,-15,-135,30],
    [45,-15,-120,30],[45,-15,-105,30],[60,-15,-90,30],[60,-15,-75,30],[60,-15,-75,30],
  ],
  embers:[
    [60,-15,-75,30],[60,-15,-75,30],[60,-15,-90,30],[60,-15,-105,30],[60,0,-120,30],[45,0,-130,37],
    [30,0,-135,67],[30,0,-131,97],[15,0,-131,116],[0,0,-135,124],[0,0,-139,115],[-15,0,-159,102],
    [-30,0,-177,80],[-30,0,-195,60],[-30,0,-195,45],[-30,0,-195,45],[-30,0,-195,45],[-30,0,-195,30],
    [-30,0,-195,30],[-30,-15,-195,30],[-30,-15,-180,30],[-15,-15,-165,30],[0,-15,-150,30],[15,-15,-135,30],
    [30,-15,-120,30],[45,-15,-105,30],[60,-15,-90,30],[60,-15,-75,30],[60,-15,-75,30],
  ],
  dyad:[
    [60,-15,-75,30],[60,0,-90,30],[60,0,-90,30],[60,0,-90,45],[60,0,-90,45],[60,0,-90,45],
    [60,0,-90,45],[60,0,-105,45],[60,0,-120,30],[41,-15,-135,15],[22,-15,-150,15],[9,-15,-180,15],
    [-18,-15,-195,15],[-45,-15,-210,15],[-60,-30,-225,15],[-75,-45,-225,15],[-90,-75,-225,15],[-75,-90,-225,15],
    [-60,-60,-225,15],[-45,-45,-210,30],[-30,-30,-195,45],[-30,-15,-180,60],[-15,-15,-165,60],[0,-15,-150,60],
    [15,-15,-135,45],[30,-15,-120,30],[45,-15,-105,30],[60,-15,-90,30],[60,-15,-75,30],
  ],
  bastion:[
    [60,-15,-75,30],[75,0,-75,30],[75,0,-75,45],[75,0,-75,48],[75,15,-60,65],[75,15,-45,67],
    [75,15,-45,65],[75,15,-45,48],[75,15,-45,45],[75,15,-45,48],[75,15,-45,51],[75,15,-60,53],
    [75,15,-75,66],[75,15,-75,62],[75,15,-90,60],[60,15,-105,60],[60,15,-105,60],[60,0,-120,45],
    [60,-15,-120,30],[45,-30,-120,15],[30,-45,-120,15],[15,-45,-120,15],[15,-45,-120,15],[30,-30,-120,15],
    [30,-15,-120,15],[45,-15,-105,15],[60,-15,-90,15],[60,-15,-75,30],[60,-15,-75,30],
  ],
  meteor:[
    [60,-15,-75,30],[60,0,-75,30],[45,0,-90,30],[45,0,-105,45],[30,0,-105,60],[30,0,-105,75],
    [30,0,-105,90],[30,15,-105,90],[45,30,-105,75],[45,30,-105,60],[45,30,-105,45],[60,30,-105,45],
    [60,30,-105,30],[60,30,-105,30],[60,15,-105,33],[60,15,-105,38],[60,0,-120,42],[45,-15,-120,38],
    [45,-30,-120,33],[30,-45,-135,15],[15,-60,-135,15],[15,-45,-135,15],[15,-30,-135,15],[15,-15,-135,15],
    [30,-15,-120,15],[45,-15,-105,15],[60,-15,-90,15],[60,-15,-75,30],[60,-15,-75,30],
  ],
} as const

function sequence(id:keyof typeof guides, keys:Beat[],right:Step[]=[lead],left:Step[]=[back]) {
  const frames:[number,Pose][]=keys.map(([t,move,[pitch,yaw,bank],turn,hilt,blade,gaze])=>[t,{
    move, root:[pitch*.22,yaw,bank*.19],spine:[pitch*.38,turn*.42,bank*.36],
    chest:[pitch*.4,turn*.58,bank*.45],head:gaze??[pitch*.28-2,(yaw+turn)*.2,bank*.25],
    handR:hilt,gripR:blade,
  }])
  const guide=guides[id]
  // Ease the discrete guide angles before fitting curves. Keep the exact
  // endpoint grips to preserve a seamless transition back to guard.
  guide.forEach((key,i)=>{
    const prev=guide[i-1], next=guide[i+1]
    const [r,a,l,b]=prev && next
      ? key.map((v,k)=>(prev[k]+4*v+next[k])/6)
      : key
    frames.push([i/(guide.length-1),{forearmR:[r,a,0],forearmL:[l,b,0]}])
  })
  const base=footwork(frames,right,left)
  return (t:number)=>wield(base(t))
}

const ridge:Motion = {
  id:'ridgeline-splitter', title:'산맥 가르기', en:'Ridgeline Splitter',
  group:'greatsword', weapon:'greatsword', duration:2.83, loop:false,
  yaw:-57, focus:[-.084,1.32,.45], height:3.68, tags:['차지','내려베기'],
  markers:[{at:.16,label:'들어 올리기'},{at:.348,label:'정지'},{at:.467,label:'전진'},{at:.575,label:'강타'}],
  cues:[
    {at:.202,end:.49,kind:'rune',anchor:'floor',scale:1.06,color:'#e8b457'},
    {at:.269,end:.548,kind:'fire',anchor:'tipR',scale:.67,color:'#ffc561'},
    {at:.432,end:.625,kind:'slash',anchor:'tipR',scale:1.3,color:'#ffd68a'},
    {at:.514,end:.683,kind:'dust',anchor:'footR',scale:.94},
    {at:.575,end:.769,kind:'burst',anchor:'tipR',scale:1.14,color:'#ffa350'},
    {at:.583,end:.74,kind:'spark',anchor:'tipR',scale:1.04,color:'#ffebaa'},
  ],
  sample:sequence('ridge',[
    ready,
    [.117,[.036,-.142,-.066],[12,3,-2],-11, [-.091,-.134,.401],[50,-19,5]],
    [.222,[.063,-.123,-.119],[1,-8,-7],-13, [-.117,.139,.391],[93,-8,-9]],
    [.322,[.076,-.139,-.132],[-7,-13,-9],-12, [-.04,.361,.304],[138,0,-9]],
    [.381,[.081,-.183,-.142],[-9,-13,-8],-10, [-.018,.424,.282],[152,3,-9]],
    [.453,[.008,-.099,.016],[-7,2,-4],-8, [-.06,.369,.296],[151,6,-9]],
    [.494,[-.061,-.132,.174],[3,16,-1],-1, [-.091,.242,.393],[96,-1,6]],
    [.537,[-.121,-.205,.313],[16,25,5],3, [-.15,-.062,.423],[18,-4,8]],
    [.575,[-.154,-.283,.39],[29,27,8],7, [-.179,-.331,.347],[-34,-2,5],[17,1,1]],
    [.61,[-.158,-.303,.403],[31,26,9],8, [-.17,-.346,.332],[-30,1,3],[21,2,2]],
    [.697,[-.134,-.276,.364],[27,24,8],8, [-.146,-.332,.351],[-31,2,3],[14,3,1]],
    [.805,[-.02,-.174,.184],[17,15,4],4, [-.098,-.284,.371],[-12,7,9]],
    [.943,[.024,-.106,-.019],[7,12,-1],-7, [-.041,-.198,.364],[34,-2,13]],
    at(1,ready),
  ],[
    lead,at(.351,lead),[.441,-.266,.134,.418,-8,-7],[.509,-.259,0,.687,-6],
    [.763,-.259,0,.687,-6],[.849,-.241,.088,.476,-11,16],at(.937,lead),
  ],[
    back,at(.437,back),[.544,.232,0,-.196,19,27],[.637,.232,0,-.196,16,32],
    [.739,.232,0,-.196,24,19],at(.862,back),
  ]),
}

const sunset:Motion = {
  id:'sundown-reap', title:'낙조 휩쓸기', en:'Sundown Reap',
  group:'greatsword', weapon:'greatsword', duration:2.61, loop:false,
  yaw:-17, focus:[.036,.92,.27], height:3.34, tags:['범위','횡베기'],
  markers:[{at:.197,label:'끌기'},{at:.368,label:'비틀기'},{at:.542,label:'휩쓸기'},{at:.748,label:'감속'}],
  cues:[
    {at:.223,end:.433,kind:'fire',anchor:'tipR',scale:.66,color:'#ff7947'},
    {at:.43,end:.72,kind:'slash',anchor:'tipR',scale:1.34,color:'#ff935c'},
    {at:.47,end:.652,kind:'dust',anchor:'footR',scale:.95},
    {at:.542,end:.701,kind:'spark',anchor:'tipR',scale:.72,color:'#ffe48c'},
  ],
  sample:sequence('sunset',[
    ready,
    [.109,[.029,-.137,-.033],[10,-4,1],-17, [-.076,-.226,.375],[15,-41,39]],
    [.24,[.102,-.217,-.119],[19,-28,9],-31, [-.081,-.23,.309],[-21,-108,73]],
    [.362,[.115,-.256,-.148],[21,-35,12],-36, [-.037,-.182,.328],[-22,-139,89],[4,-10,1]],
    [.437,[.036,-.226,-.051],[17,-9,8],-37, [-.122,-.146,.357],[-14,-114,91]],
    [.492,[-.068,-.155,.086],[12,17,4],-16, [-.136,-.094,.407],[-5,-68,93]],
    [.542,[-.142,-.164,.18],[8,34,-2],9, [-.049,-.069,.441],[0,-4,92]],
    [.603,[-.147,-.19,.22],[10,43,-7],28, [.017,-.124,.445],[3,76,92]],
    [.683,[-.129,-.215,.208],[15,41,-9],31, [.06,-.152,.379],[11,92,99],[4,11,-1]],
    [.761,[-.102,-.181,.152],[13,36,-6],29, [.047,-.179,.364],[14,86,93]],
    [.881,[-.016,-.106,.016],[8,19,-3],8, [.012,-.199,.391],[23,39,48]],
    at(1,ready),
  ],[
    lead,at(.317,lead),[.417,-.297,.089,.348,-15,-5],[.471,-.327,0,.499,-9],
    [.752,-.327,0,.499,-9],[.841,-.271,.056,.329,-11,13],at(.93,lead),
  ],[
    back,at(.463,back),[.577,.232,0,-.196,27,19],[.682,.232,0,-.196,30,22],at(.846,back),
  ]),
}

// Reverse the blade into a point-down guard. Extend the wrists as the hips
// sink so the point arrests at the stone while the body absorbs the blow.
const pointDown:Beat=[0,[0,-.116,0],[8,6,-1],-4, [-.062,-.054,.386],[-52,6,34],[12,4,0]]
const quake:Motion = {
  id:'seismic-seal', title:'대지의 봉인', en:'Seismic Seal',
  group:'greatsword', weapon:'greatsword', duration:2.56, loop:false,
  yaw:-38, focus:[-.04,.97,.29], height:2.49, tags:['지면 강타','충격파'],
  markers:[{at:.15,label:'세우기'},{at:.342,label:'들기'},{at:.52,label:'꽂기'},{at:.736,label:'뽑기'}],
  cues:[
    {at:.165,end:.476,kind:'lightning',anchor:'tipR',scale:.49,color:'#ffd773'},
    {at:.503,end:.705,kind:'dust',anchor:'footR',scale:.8},
    {at:.52,end:.746,kind:'burst',anchor:'tipR',scale:1.3,color:'#ffd066'},
    {at:.524,end:.812,kind:'rune',anchor:'floor',scale:1.19,color:'#f5bc51'},
    {at:.532,end:.685,kind:'spark',anchor:'tipR',scale:1.15,color:'#ffea97'},
  ],
  sample:sequence('quake',[
    pointDown,
    [.127,[.009,-.135,-.035],[10,3,-4],-12, [-.114,.146,.375],[-72,3,31],[16,0,-1]],
    [.25,[.071,-.125,-.087],[7,-6,-6],-12, [.017,.289,.383],[-76,-3,27],[13,-2,-2]],
    [.342,[.077,-.121,-.068],[-3,-8,-5],-14, [.056,.384,.322],[-79,-6,21],[5,-3,-2]],
    [.405,[.067,-.086,-.047],[-1,-6,-4],-9, [.052,.381,.327],[-80,-4,19],[9,-1,-2]],
    [.472,[-.016,-.128,.09],[10,1,0],-1, [-.037,.293,.365],[-84,-4,22],[18,0,0]],
    [.52,[-.089,-.239,.192],[22,8,3],2, [-.091,.207,.39],[-79,-1,26],[26,0,1]],
    [.567,[-.122,-.313,.221],[27,11,4],1, [-.099,.304,.386],[-80,0,27],[31,0,1]],
    [.671,[-.118,-.302,.217],[26,10,3],0, [-.09,.293,.384],[-80,1,27],[28,0,1]],
    [.732,[-.079,-.267,.181],[23,8,3],-2, [-.071,.273,.349],[-83,4,28],[25,0,1]],
    [.833,[.022,-.121,.034],[10,3,-2],-8, [-.061,.203,.383],[-69,9,33],[15,2,0]],
    [.935,[.021,-.096,-.024],[6,5,-3],-5, [-.057,-.002,.39],[-54,7,35],[10,3,0]],
    at(1,pointDown),
  ],[
    lead,at(.31,lead),[.418,-.286,.154,.394,-12,4],[.502,-.321,0,.527,-13],
    [.755,-.321,0,.527,-13],[.834,-.263,.074,.397,-10,12],at(.926,lead),
  ],[
    back,at(.291,back),[.376,.232,0,-.196,27,11],[.506,.232,0,-.196,23,9],at(.638,back),
  ]),
}

const ram:Motion = {
  id:'citadel-breach', title:'성문 돌파', en:'Citadel Breach',
  group:'greatsword', weapon:'greatsword', duration:2.14, loop:false,
  yaw:-62, focus:[-.09,.95,1.14], height:2.76, tags:['돌진','양손 찌르기'],
  markers:[{at:.163,label:'견제'},{at:.31,label:'당기기'},{at:.496,label:'관통'},{at:.684,label:'회수'}],
  cues:[
    {at:.35,end:.536,kind:'dust',anchor:'footL',scale:.8},
    {at:.374,end:.563,kind:'lightning',anchor:'tipR',scale:.63,color:'#80d6ff'},
    {at:.496,end:.653,kind:'spark',anchor:'tipR',scale:1.12,color:'#f9d595'},
    {at:.508,end:.697,kind:'dust',anchor:'footR',scale:.79},
  ],
  sample:sequence('ram',[
    ready,
    [.095,[-.027,-.137,.045],[11,18,-2],1, [-.082,-.142,.423],[16,-4,24]],
    [.163,[-.042,-.13,.09],[8,19,-5],1, [-.128,-.065,.437],[5,-3,37]],
    [.256,[.047,-.197,-.065],[12,2,-9],-13, [-.147,.104,.405],[-4,9,52]],
    [.328,[.085,-.248,-.149],[18,-3,-11],-14, [-.148,.176,.407],[-11,13,59],[2,2,0]],
    [.382,[.036,-.218,-.079],[16,5,-8],-9, [-.121,.123,.41],[-7,9,61]],
    [.444,[-.066,-.147,.17],[10,17,-2],1, [-.132,-.037,.452],[1,4,65]],
    [.496,[-.151,-.24,.421],[19,24,5],4, [-.105,-.017,.539],[3,-1,69]],
    [.53,[-.172,-.278,.477],[24,26,6],5, [-.111,.016,.549],[4,-2,82]],
    [.622,[-.157,-.252,.425],[21,24,4],4, [-.116,.009,.525],[4,-2,95]],
    [.717,[-.064,-.218,.23],[17,13,-2],-1, [-.144,-.035,.429],[6,7,79]],
    [.814,[.041,-.145,.028],[11,7,-3],-4, [-.123,-.129,.364],[11,8,49]],
    [.912,[.026,-.124,-.029],[9,7,-2],-6, [-.051,-.202,.363],[21,-2,22]],
    at(1,ready),
  ],[
    lead,at(.303,lead),[.408,-.24,.134,.516,-8,-7],[.48,-.257,.032,.782,-6,-9],
    [.507,-.269,0,.841,-6],[.678,-.269,0,.841,-6],[.783,-.238,.104,.537,-9,15],at(.883,lead),
  ],[
    back,at(.358,back),[.451,.232,0,-.196,22,23],[.532,.232,0,-.196,12,42],
    [.638,.232,0,-.196,13,41],[.754,.232,0,-.196,27,14],at(.857,back),
  ]),
}

const embers:Motion = {
  id:'cinder-heave', title:'잿불 올려베기', en:'Cinder Heave',
  group:'greatsword', weapon:'greatsword', duration:2.49, loop:false,
  yaw:-42, focus:[-.025,1.39,.331], height:3.74, tags:['불꽃','띄우기'],
  markers:[{at:.124,label:'낮추기'},{at:.274,label:'끌기'},{at:.482,label:'올려베기'},{at:.623,label:'정점'}],
  cues:[
    {at:.234,end:.33,kind:'spark',anchor:'tipR',scale:.6,color:'#ffba67'},
    {at:.269,end:.61,kind:'fire',anchor:'tipR',scale:.82,color:'#ff7531'},
    {at:.335,end:.466,kind:'dust',anchor:'footR',scale:.86},
    {at:.382,end:.647,kind:'slash',anchor:'tipR',scale:1.28,color:'#ffbc50'},
    {at:.495,end:.671,kind:'burst',anchor:'tipR',scale:.63,color:'#ffdc90'},
  ],
  sample:sequence('embers',[
    ready,
    [.126,[.042,-.179,-.032],[13,-3,6],-17, [-.092,-.278,.346],[-8,-43,33]],
    [.232,[.097,-.232,-.047],[18,-23,11],-27, [-.085,-.307,.309],[-36,-103,58],[11,-9,2]],
    [.304,[.091,-.278,-.044],[23,-28,12],-31, [-.056,-.326,.281],[-34,-123,73],[14,-8,2]],
    [.368,[.019,-.274,.004],[24,-19,11],-25, [-.087,-.34,.299],[-33,-105,95],[13,-6,1]],
    [.423,[-.062,-.24,.086],[20,1,9],-14, [-.122,-.32,.326],[-30,-68,122]],
    [.482,[-.135,-.164,.173],[12,18,3],2, [-.086,-.205,.434],[-13,-18,140]],
    [.54,[-.134,-.091,.207],[4,25,-5],7, [-.057,.012,.461],[18,13,146]],
    [.623,[-.106,-.061,.189],[-7,27,-8],9, [-.074,.271,.381],[69,29,122],[-9,6,-2]],
    [.694,[-.086,-.126,.161],[-5,24,-6],9, [-.079,.237,.372],[77,38,103],[-6,4,-1]],
    [.793,[-.038,-.145,.086],[5,18,-4],4, [-.094,.076,.411],[61,24,71]],
    [.913,[.018,-.105,-.023],[7,12,-3],-7, [-.049,-.189,.372],[40,-2,23]],
    at(1,ready),
  ],[
    lead,at(.239,lead),[.313,-.277,.084,.328,-16,-6],[.37,-.284,0,.466,-13],
    [.706,-.284,0,.466,-13],[.819,-.258,.054,.363,-14,12],at(.924,lead),
  ],[
    back,at(.403,back),[.526,.232,0,-.196,24,24],[.62,.232,0,-.196,19,39],
    [.706,.232,0,-.196,23,27],at(.828,back),
  ]),
}

const dyad:Motion = {
  id:'crossed-constellations', title:'쌍성 교차참', en:'Crossed Constellations',
  group:'greatsword', weapon:'greatsword', duration:2.89, loop:false,
  yaw:-26, focus:[-.08,1.18,.391], height:3.45, tags:['연속 베기','콤보'],
  markers:[{at:.145,label:'모으기'},{at:.259,label:'첫 베기'},{at:.455,label:'전환'},{at:.597,label:'역방향 베기'}],
  cues:[
    {at:.175,end:.353,kind:'slash',anchor:'tipR',scale:1.23,color:'#96cfff'},
    {at:.259,end:.39,kind:'spark',anchor:'tipR',scale:.79,color:'#aed9ff'},
    {at:.359,end:.473,kind:'frost',anchor:'tipR',scale:.46,color:'#d7c2ff'},
    {at:.478,end:.728,kind:'slash',anchor:'tipR',scale:1.32,color:'#dbacff'},
    {at:.55,end:.703,kind:'dust',anchor:'footL',scale:.85},
    {at:.597,end:.728,kind:'spark',anchor:'tipR',scale:.92,color:'#fff1c1'},
  ],
  sample:sequence('dyad',[
    ready,
    [.078,[.043,-.139,-.046],[6,-7,-6],-19, [-.124,-.054,.358],[45,-57,39]],
    [.146,[.091,-.187,-.091],[8,-19,-11],-23, [-.078,.096,.346],[58,-97,58]],
    [.203,[.019,-.114,.022],[7,5,-5],-15, [-.129,.081,.378],[46,-72,56]],
    [.259,[-.098,-.175,.162],[13,29,6],11, [-.11,-.155,.417],[-3,-2,51]],
    [.321,[-.142,-.235,.228],[20,37,12],22, [-.009,-.284,.368],[-30,65,46]],
    [.368,[-.121,-.19,.236],[14,38,8],24, [.043,-.211,.437],[-13,79,68]],
    [.454,[-.101,-.115,.246],[5,31,1],24, [.067,.133,.423],[54,75,109]],
    [.506,[-.076,-.16,.249],[7,26,-1],13, [.073,.14,.38],[53,66,122]],
    [.555,[.011,-.146,.319],[9,6,1],4, [.04,.034,.409],[30,32,126]],
    [.597,[.113,-.207,.421],[16,-17,8],-9, [-.004,-.147,.384],[-6,-3,124]],
    [.667,[.153,-.267,.463],[23,-32,10],-22, [-.038,-.273,.336],[-31,-76,122]],
    [.728,[.112,-.218,.398],[17,-26,7],-18, [-.069,-.268,.332],[-25,-93,116]],
    [.839,[-.05,-.17,.194],[12,-4,4],-12, [-.106,-.248,.362],[-7,-64,82]],
    [.923,[.027,-.131,.043],[8,9,-1],-4, [-.052,-.229,.365],[17,-22,31]],
    at(1,ready),
  ],[
    lead,at(.112,lead),[.182,-.294,.096,.403,-11,-5],[.238,-.319,0,.531,-8],
    [.64,-.319,0,.531,-8],[.697,-.251,.046,.465,-11,12],[.755,-.197,0,.321,-8],
    [.9,-.197,0,.321,-8],[.936,-.228,.034,.262,-10,6],at(.966,lead),
  ],[
    back,at(.207,back),[.302,.232,0,-.196,25,18],[.388,.232,0,-.196,23,19],
    [.482,.258,.129,.209,14,8],[.55,.282,0,.669,9],[.757,.282,0,.669,9],
    [.83,.298,.139,.213,21,14],at(.898,back),
  ]),
}

const bastion:Motion = {
  id:'rime-bastion', title:'빙벽 받아치기', en:'Rime Bastion',
  group:'greatsword', weapon:'greatsword', duration:2.28, loop:false,
  yaw:-41, focus:[.144,1.086,.355], height:3.09, tags:['방어','반격'],
  markers:[{at:.125,label:'방어'},{at:.214,label:'막기'},{at:.364,label:'밀어내기'},{at:.578,label:'반격'}],
  cues:[
    {at:.147,end:.387,kind:'frost',anchor:'tipR',scale:.55,color:'#b1ecff'},
    {at:.214,end:.363,kind:'spark',anchor:'gripR',scale:.96,color:'#fff2c9'},
    {at:.222,end:.422,kind:'burst',anchor:'tipR',scale:.68,color:'#90daff'},
    {at:.493,end:.706,kind:'slash',anchor:'tipR',scale:1.27,color:'#9bdfff'},
    {at:.578,end:.741,kind:'spark',anchor:'tipR',scale:.85,color:'#abf0ff'},
  ],
  sample:sequence('bastion',[
    ready,
    [.118,[-.049,-.144,.047],[9,5,-6],-12, [.046,.04,.383],[27,-57,47],[-2,-8,-2]],
    [.214,[-.073,-.174,.081],[8,-4,-10],-19, [.083,.195,.353],[9,-102,80],[-5,-12,-3]],
    [.256,[.035,-.275,-.074],[14,-8,-8],-17, [.083,.141,.338],[7,-114,88],[-2,-11,-2]],
    [.316,[.083,-.263,-.121],[15,-13,-6],-19, [.058,.163,.349],[12,-117,86],[-4,-11,-2]],
    [.364,[.013,-.116,-.018],[6,-6,-4],-19, [.02,.244,.385],[23,-102,81],[-6,-9,-1]],
    [.448,[-.036,-.124,.045],[9,-16,-7],-24, [-.064,.113,.341],[37,-113,74]],
    [.501,[.031,-.187,.062],[15,-6,-6],-20, [-.088,.044,.331],[30,-94,69]],
    [.578,[.126,-.211,.153],[18,19,2],12, [-.077,-.182,.41],[-12,-11,57]],
    [.646,[.181,-.245,.181],[20,27,9],19, [.006,-.273,.371],[-25,51,53]],
    [.728,[.144,-.229,.163],[17,25,8],16, [.068,-.252,.361],[-14,67,52]],
    [.846,[-.012,-.147,.076],[10,18,1],0, [.014,-.206,.39],[11,33,31]],
    [.937,[-.029,-.103,-.013],[7,13,-2],-6, [-.03,-.18,.376],[31,-4,12]],
    at(1,ready),
  ],[
    lead,at(.506,lead),[.599,-.224,0,.221,-7,12],[.72,-.224,0,.221,-7,9],at(.839,lead),
  ],[
    back,at(.379,back),[.457,.332,.096,.038,23,11],[.54,.469,0,.364,21],
    [.742,.469,0,.364,21],[.838,.343,.089,.076,27,17],at(.919,back),
  ]),
}

const meteorTime=2.67
const launch=.301, touchdown=.499
const leap=sequence('meteor',[
  ready,
  [.117,[.068,-.188,-.066],[16,-11,6],-18, [-.079,-.256,.362],[4,-71,52]],
  [.204,[.044,-.315,-.083],[24,-22,9],-28, [-.073,-.268,.312],[-19,-119,71]],
  [.263,[.003,-.217,-.009],[16,8,4],-27, [-.11,-.172,.325],[-11,-85,78],[4,15,0]],
  [launch,[-.025,-.011,.071],[7,57,1],-20, [-.109,-.093,.337],[10,-25,83],[1,73,1]],
  [.347,[-.037,.19,.169],[-3,112,-6],-25, [-.087,-.064,.318],[19,29,82],[0,133,-1]],
  [.4,[-.05,.26,.283],[-7,180,-7],-17, [-.064,.028,.319],[32,104,76],[1,209,-1]],
  [.451,[-.063,.19,.392],[-8,245,-5],-19, [-.051,.103,.331],[47,176,66],[5,278,-1]],
  [touchdown,[-.075,-.15,.494],[1,296,-7],-19, [-.072,.143,.35],[58,231,57],[8,332,-2]],
  [.535,[-.119,-.228,.536],[6,338,-6],-19, [-.108,.092,.351],[52,269,57],[7,355,-1]],
  [.572,[-.141,-.173,.591],[11,369,-2],10, [-.121,-.05,.402],[17,331,54],[3,364,-1]],
  [.604,[-.151,-.225,.632],[19,387,7],18, [-.095,-.239,.392],[-15,378,54],[9,369,2]],
  [.657,[-.167,-.306,.669],[25,394,11],22, [-.018,-.325,.338],[-28,426,58],[15,372,2]],
  [.721,[-.135,-.255,.606],[20,391,10],22, [.026,-.299,.348],[-18,438,64],[9,370,2]],
  [.817,[-.017,-.148,.377],[13,383,3],5, [.042,-.216,.375],[7,405,52],[3,365,0]],
  [.922,[-.043,-.123,.091],[10,371,-1],-6, [-.019,-.188,.379],[27,361,17],[1,361,-1]],
  [1,ready[1],[9,372,-2],-4,ready[4],[32,352,9],[.52,361.6,-.5]],
],[
  lead,at(.212,lead),[.263,-.186,.131,.34,12,9],[launch,.029,.229,.38,48,19],
  [.347,.248,.398,.278,99,25],[.4,.16,.534,.041,169,29],[.451,-.188,.437,.108,231,25],
  [touchdown,-.395,.219,.412,289,18],[.531,-.393,.089,.689,328,-2],[.565,-.317,0,.904,352],
  [.728,-.317,0,.904,352],[.786,-.259,.121,.576,347,19],[.846,-.224,0,.221,349],
],[
  back,at(.218,back),[launch,.232,0,-.196,52,45],[.347,-.271,.33,.044,114,44],
  [.4,-.248,.425,.521,185,36],[.451,.08,.332,.68,261,23],
  [touchdown,.227,0,.34,354,18],[.56,.227,0,.34,375,12],[.652,.227,0,.34,389,21],
  [.85,.227,0,.34,389],[.914,.259,.11,.091,395,13],[.974,.232,0,-.196,392],
])

const meteor:Motion = {
  id:'meteor-spiral', title:'유성 회전참', en:'Meteor Spiral',
  group:'greatsword', weapon:'greatsword', duration:meteorTime, loop:false,
  yaw:-42, focus:[-.109,1.245,.385], height:3.91, tags:['공중','회전 베기'],
  markers:[{at:.204,label:'웅크리기'},{at:launch,label:'도약'},{at:.4,label:'회전'},{at:touchdown,label:'착지'},{at:.594,label:'참격'}],
  cues:[
    {at:.274,end:.434,kind:'dust',anchor:'footL',scale:.88},
    {at:.285,end:.481,kind:'slash',anchor:'tipR',scale:.89,color:'#8db2ff'},
    {at:.389,end:.589,kind:'lightning',anchor:'tipR',scale:.65,color:'#a1b5ff'},
    {at:touchdown,end:.603,kind:'dust',anchor:'footL',scale:.72},
    {at:.502,end:.71,kind:'slash',anchor:'tipR',scale:1.37,color:'#d7a2ff'},
    {at:.594,end:.748,kind:'spark',anchor:'tipR',scale:1.01,color:'#badcff'},
  ],
  sample(t) {
    const p=leap(t)
    if(t>launch && t<touchdown) {
      const u=(t-launch)/(touchdown-launch)
      p.move=[-.025-.05*u, -.011-.139*u+.5*9.81*((touchdown-launch)*meteorTime)**2*u*(1-u), .071+.423*u]
    }
    return p
  },
}

export default [ridge,sunset,quake,ram,embers,dyad,bastion,meteor] satisfies Motion[]
