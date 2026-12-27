import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'

type Side = 'L' | 'R'
type Curve = (time: number) => V
type Key = [time: number, pelvis: V, root: V, torso: V, look: V]

const sides = ['L', 'R'] as const
const sign = (side: Side) => side === 'L' ? 1 : -1
const scaled = (v: V, k: number): V => [k*v[0], k*v[1], k*v[2]]
const rotation = (v: V) => new Quaternion().setFromEuler(new Euler(rad(v[0]), rad(v[1]), rad(v[2]), 'YXZ'))
const phase = (t: number, s: Side) => (t + (s === 'L' ? 0 : .5)) % 1

function path(...keys: [number, number, number, number][]): Curve {
  const sample = track(keys.map(([t,x,y,z]) => [t, { move: [x,y,z] }]))
  return t => sample(t).move!
}

function body([x,y,z]: V, root: V, torso: V, gaze: V): Pose {
  return {
    move: [x, y-.96, z], root,
    spine: scaled(torso,.42), chest: scaled(torso,.58),
    neck: scaled(gaze,.44), head: scaled(gaze,.56),
  }
}

function act(...keys: Key[]) {
  return track(keys.map(([t, ...pose]) => [t, body(...pose)]))
}

// Solve the world-space glove centre using the same lengths and chest offsets
// as createRig. The elbow pole stays in world space even in the vault tuck.
function reach(p: Pose, side: Side, goal: V, pole: V) {
  const s = sign(side), q = rotation(p.root!)
  const shoulder = new Vector3(...p.move!).add(new Vector3(0,.96,0))
    .add(new Vector3(0,.12,0).applyQuaternion(q))
  q.multiply(rotation(p.spine!))
  shoulder.add(new Vector3(0,.18,0).applyQuaternion(q))
  q.multiply(rotation(p.chest!))
  shoulder.add(new Vector3(.205*s,.2,0).applyQuaternion(q))

  const axis = new Vector3(...goal).sub(shoulder)
  const distance = Math.max(.075, Math.min(.638, axis.length()))
  const x = axis.normalize().clone().cross(new Vector3(...pole)).normalize()
  const bend = x.clone().cross(axis)
  const a = .30, b = .34 // wrist and centre of closed glove share a direction
  const c = (a*a + distance*distance - b*b)/(2*a*distance)
  const up = axis.multiplyScalar(-c).addScaledVector(bend, -Math.sqrt(1-c*c))
  const joint = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,up,x.clone().cross(up)))
  const local = new Euler().setFromQuaternion(q.invert().multiply(joint), 'YXZ')
  p[`upperArm${side}`] = scaled([local.x,local.y,local.z], 1/rad(1))
  p[`forearm${side}`] = [-Math.acos((distance*distance - a*a - b*b)/(2*a*b))/rad(1),0,0]
}

// World-space contact of each boot on its support surface. Rolling about
// the actual 72 mm heel / 156 mm toe prevents sliding at push-off.
function boot(p: Pose, side: Side, [x,y,z]: V, pitch: number, yaw: number) {
  const a = rad(pitch), h = rad(yaw), pivot = pitch < 0 ? -.072 : .156
  const shift = .08*Math.sin(a) + pivot*(1-Math.cos(a))
  p[`ankle${side}`] = [x + shift*Math.sin(h), y + .08*Math.cos(a) + pivot*Math.sin(a), z + shift*Math.cos(h)]
  p[`foot${side}`] = [pitch,yaw,0]
}

// Travel loops cancel the tagged gameplay velocity during stance and
// return one full stride during recovery, with matching end velocities.
function cycle(t: number, duty: number, distance: number) {
  const u = clamp((t-duty)/(1-duty))
  return { shift: distance*(u*u*(3-2*u)-t), lift: Math.sin(u*Math.PI)**2 }
}

// Rungs lie in the z=.35 plane, 28 cm apart. Opposite hand and foot advance
// together while the other pair carry the operator's weight.
const ladder = clip('obstacle', 'none', 'obstacle-ladder', '사다리 오르기', 'Ladder Ascent', 1.6, true, t => {
  const shift = wave(t,-.042), push = wave(2*t,.14), turn = wave(t,.22)
  const p = body([.039*shift,.979-.024*push,.019+.012*push],
    [6,-6*turn,3*shift], [4+2*push,12*turn,-7*shift], [-29+3*push,-5*turn,3*shift])
  for (const side of sides) {
    const s = sign(side), f = phase(t,side)
    const foot = cycle(f,.65,.56), hand = cycle((f+.5)%1,.63,.56)
    boot(p, side, [s*(.148+.044*foot.lift),.515+foot.shift,.24-.123*foot.lift],
      25*foot.lift, 4*s)
    p[`pole${side}`] = [s*.524,.65,.46]
    reach(p, side, [s*(.229+.034*hand.lift),1.915+hand.shift,.35-.094*hand.lift],
      [s*.75,-1,-.64])
  }
  return p
}, [[0,'왼발 고정'], [.195,'몸 끌어올리기'], [.5,'오른발 고정'], [.83,'다음 발판']],
['등반','상승','사다리','0.35 m/s'], { yaw: -40, focus: [0,1.02,.12], height: 2.38 })

// Paired hand contact on a single 84 cm transverse rail. Release before
// the knees pass through the space between the arms.
const vaultBody = act(
  [0, [0,.846,-1.073], [6,9,-1], [12,-14,2], [-13,5,0]],
  [.108, [-.029,.732,-.904], [12,1,-3], [20,-8,4], [-21,5,2]],
  [.22, [.024,.792,-.702], [21,-8,4], [27,5,-5], [-27,3,1]],
  [.312, [.046,.966,-.583], [33,-6,4], [30,5,-6], [-36,2,0]],
  [.388, [.018,1.144,-.483], [45,-1,0], [26,2,-2], [-42,-1,1]],
  [.497, [-.016,1.308,-.18], [41,6,-4], [17,-10,4], [-34,4,-1]],
  [.587, [-.033,1.259,.155], [19,10,-5], [12,-16,7], [-20,8,-2]],
  [.709, [-.061,.923,.466], [2,12,-4], [8,-15,6], [-7,4,1]],
  [.788, [-.09,.663,.594], [12,4,-6], [24,-6,11], [-22,2,-3]],
  [.865, [-.047,.763,.70], [8,-6,1], [13,2,-3], [-13,4,2]],
  [1, [.018,.869,.779], [3,-10,2], [6,8,-3], [-7,2,1]],
)
const vaultL = path([0,.143,.096,-1.181], [.095,.145,.134,-.923], [.181,.15,0,-.696],
  [.317,.15,0,-.696], [.397,.145,.433,-.652], [.495,.13,.901,-.346], [.551,.14,.927,.017],
  [.626,.144,.667,.313], [.711,.16,.245,.526], [.803,.177,0,.602])
const vaultR = path([0,-.145,0,-.961], [.165,-.145,0,-.961], [.29,-.15,.25,-.957],
  [.404,-.151,.669,-.697], [.493,-.129,.946,-.192], [.552,-.133,.914,.169],
  [.655,-.154,.398,.67], [.732,-.182,0,.874])
const vaultFeet = path([0,23,0,0], [.148,-6,14,0], [.205,0,36,0], [.299,27,60,0],
  [.397,57,40,0], [.501,28,4,35], [.568,13,-8,25], [.652,5,-15,0], [.732,4,-8,0], [.791,0,0,0])
const vaultGrip = path([0,.298,1.163,-.622], [.096,.336,1.048,-.256], [.19,.328,.895,0],
  [.388,.328,.895,0], [.463,.393,1.075,.021], [.572,.552,1.312,.112],
  [.714,.612,1.21,.337], [.791,.507,.849,.927], [.882,.354,.898,1.075], [1,.283,.834,.994])
const vault = clip('obstacle','none','obstacle-vault','난간 뛰어넘기','Two-Hand Rail Vault',1.56,false,t => {
  const p = vaultBody(t), [a,b,tuck] = vaultFeet(t)
  boot(p,'L',vaultL(t),a,5)
  boot(p,'R',vaultR(t),b,-5)
  // Relax the ankles in flight without shifting the knee targets.
  p.footL![0] += .68*tuck
  p.footR![0] += tuck
  const [x,y,z] = vaultGrip(t)
  for (const side of sides) {
    const s = sign(side)
    p[`pole${side}`] = [s*.264,.733,p.move![2]+.962]
    reach(p,side,[s*x,y,z],[s*.8,-.3,-1])
  }
  return p
}, [[0,'도움닫기'], [.19,'난간 짚기'], [.317,'밀어내기'], [.497,'무릎 접기'], [.732,'착지'], [.87,'균형 회복']],
['도약','난간','넘기'], { yaw:-46,focus:[0,.942,.13],height:2.34,
  cues:[{at:.732,end:.97,kind:'dust',anchor:'footR',scale:.45,color:'#b9b4a6'}] })

// Four-point low crawl. The knees open outside the carrier while the torso
// remains almost horizontal. The trailing toe and opposite glove propel.
const crawl = clip('obstacle','none','obstacle-crawl','철조망 아래 포복','Low Wire Crawl',1.72,true,t => {
  const sway=wave(t,.006), roll=wave(t,.241), load=wave(2*t,.068)
  const p=body([.039*sway,.369-.019*load,-.014+.014*load],
    [63,-9*roll,4*sway], [23+2*load,15*roll,-8*sway], [-53+3*load,-5*roll,4*sway])
  for (const side of sides) {
    const s=sign(side), f=phase(t,side)
    const toe=cycle(f,.643,.602), fist=cycle((f+.463)%1,.626,.602)
    boot(p,side,[s*(.19+.133*toe.lift),.043*toe.lift,-.476+toe.shift],63+10*toe.lift,s*9)
    p[`pole${side}`]=[s*.855,.038,.15]
    reach(p,side,[s*(.297+.067*fist.lift),.054+.141*fist.lift,.79+fist.shift],
      [s*.895,-.22,-1])
  }
  return p
}, [[0,'발끝 지지'], [.224,'오른손 뻗기'], [.5,'체중 이동'], [.736,'왼손 뻗기']],
['포복','낮은 통과','전진','0.35 m/s'], { yaw:-46, height:1.78, focus:[0,.407,.073] })

// Hang from a ledge at y=1.975. During the lateral transfer each released
// hand clears the edge while the boot toes brace the wall at z=.34.
const shimmy = clip('obstacle','none','obstacle-shimmy','매달려 옆으로','Hanging Ledge Traverse',1.68,true,t => {
  const sway=wave(t,.025), push=wave(2*t,.131), turn=wave(t,.245)
  const p=body([.036*sway,1.001+.023*push,.039+.018*push],
    [-8,-6*turn,4*sway], [18+3*push,11*turn,-9*sway], [-22+2*push,19+8*turn,4*sway])
  for (const side of sides) {
    const s=sign(side), f=phase(t,side)
    const hand=cycle(f,.64,.42), foot=cycle((f+.821)%1,.637,.42)
    p[`ankle${side}`]=[s*.196+.134+foot.shift,.313+s*.067+.086*foot.lift,.184-.082*foot.lift]
    p[`foot${side}`]=[7*foot.lift,0,0]
    p[`pole${side}`]=[s*.931,.567,.27]
    reach(p,side,[s*.247+.1344+hand.shift,1.975+.026*hand.lift,.335-.083*hand.lift],
      [s*.76,-.79,-.49])
  }
  return p
}, [[0,'왼손 고정'], [.18,'발 옮기기'], [.5,'오른손 당기기'], [.83,'왼손 뻗기']],
['매달리기','가로 이동','벽','0.25 m/s'], { yaw: 31, height:2.41, focus:[0,1.043,.115] })

// The lead boot catches the drop, then the back toe. Only after the
// shoulders fold down does the right glove join the two boot contacts.
const dropBody = act(
  [0,[.012,1.488,-.405], [5,3,1], [7,-7,0], [9,4,1]],
  [.106,[.006,1.369,-.208], [-3,-4,2], [6,-4,0], [11,7,-1]],
  [.195,[.023,1.093,-.043], [1,-10,2], [8,-5,3], [6,12,-1]],
  [.252,[.043,.861,.037], [10,-15,4], [12,2,5], [4,9,-5]],
  [.315,[.024,.574,.119], [36,-16,9], [24,7,7], [-18,4,-4]],
  [.392,[.013,.448,.153], [56,-12,11], [28,11,4], [-32,5,-8]],
  [.468,[.022,.472,.146], [52,-14,10], [25,8,6], [-42,4,-9]],
  [.541,[.034,.485,.14], [50,-11,9], [25,8,7], [-53,4,-8]],
  [.66,[.086,.584,.124], [31,-14,5], [19,7,4], [-38,9,-6]],
  [.838,[.045,.826,.118], [7,-13,-1], [10,8,-2], [-14,5,2]],
  [.921,[.026,.883,.115], [3,-9,1], [5,6,-2], [-7,3,1]],
  [1,[.029,.858,.122], [4,-9,1], [6,6,-2], [-8,3,1]],
)
const dropL = path([0,.14,.717,-.318], [.133,.193,.511,.14], [.211,.215,.19,.285], [.252,.228,0,.314])
const dropR = path([0,-.157,.656,-.618], [.138,-.178,.412,-.375], [.293,-.222,0,-.139])
const dropBoot = path([0,13,8,0],[.116,-4,39,0],[.252,5,26,0],[.299,0,20,0],
  [.407,0,39,0],[.545,0,31,0],[.736,0,0,0])
const braceL = path([0,.476,1.73,-.205], [.15,.73,1.7,-.227], [.26,.617,1.314,.056],
  [.32,.504,.916,.232], [.386,.489,.617,.272], [.52,.478,.578,.32],
  [.713,.407,.761,.411], [.858,.289,.826,.468], [1,.287,.788,.342])
const braceR = path([0,-.503,1.671,-.176], [.123,-.649,1.455,.032], [.232,-.509,.976,.209],
  [.315,-.458,.277,.585], [.365,-.43,.048,.639], [.542,-.43,.048,.639],
  [.638,-.369,.321,.621], [.835,-.302,.773,.439], [1,-.261,.825,.297])
const drop = clip('obstacle','none','obstacle-drop','한 손 짚고 착지','Three-Point Drop',1.57,false,t => {
  const p=dropBody(t), [a,b]=dropBoot(t)
  boot(p,'L',dropL(t),a,9)
  boot(p,'R',dropR(t),b,-27)
  p.poleL=[.493,.393,.97]
  p.poleR=[-.793,.078,.62]
  reach(p,'L',braceL(t),[.78,-.39,-1])
  reach(p,'R',braceR(t),[-.92,-.33,-.57])
  return p
}, [[0,'낙하'], [.252,'앞발 착지'], [.365,'오른손 지지'], [.54,'시선 들기'], [.82,'일어서기']],
['낙하','착지','충격 흡수'], { yaw:15,focus:[0,1.16,.08],height:2.76,
  cues:[{at:.252,end:.56,kind:'dust',anchor:'footL',scale:.54,color:'#b9b4a6'}] })

// Aligned footprints and an outward swing arc let each moving boot pass
// clear of the other on a narrow beam. Arms react out of phase with sway.
const beam = clip('obstacle','none','obstacle-beam','외나무다리 균형','Balance Beam Crossing',2.12,true,t => {
  const sway=wave(t,-.038), turn=wave(t,.214), wobble=wave(3*t,.093), rise=wave(2*t,.636)
  const p=body([.035*sway+.009*wobble,.894+.019*rise,.009*wave(2*t,.17)],
    [2+rise,-7*turn,4*sway], [6-rise,13*turn,-8*sway+3*wobble],
    [9-5*wave(t,.318),-4*turn,3*sway-2*wobble])
  for (const side of sides) {
    const s=sign(side), leg=cycle(phase(t,side),.62,.954)
    boot(p,side,[s*(.016+.122*leg.lift),.137*leg.lift,.272+leg.shift],12*leg.lift,s*6*leg.lift)
    p[`pole${side}`]=[s*(.118+.235*leg.lift),.43,.74]
    p[`upperArm${side}`]=[4+s*13*turn,-s*7-14*turn,s*(76+4*rise)-16*sway+7*wobble]
    p[`forearm${side}`]=[-19-s*10*wave(t,.167),s*6,s*3]
    p[`hand${side}`]=[5*turn,-s*28,-s*9]
  }
  return p
}, [[0,'한 발 딛기'], [.263,'균형 잡기'], [.5,'발 교대'], [.809,'중심 복귀']],
['균형','좁은 길','걷기','0.45 m/s'], { yaw:-25,focus:[0,.915,.018],height:2.26 })

// Step onto a 42 cm box. The lead boot rises before crossing its edge at
// z=.12; the second boot closes only after the centre of mass has advanced.
const stepBody = act(
  [0,[0,.882,-.32],[3,-7,1],[6,4,-2],[8,3,1]],
  [.105,[-.054,.793,-.359],[7,-5,-3],[11,4,5],[1,3,-2]],
  [.256,[-.107,.858,-.261],[6,-13,-4],[12,18,6],[-7,-4,-1]],
  [.365,[-.046,.807,-.147],[11,-16,2],[17,21,-4],[-19,-4,3]],
  [.439,[.032,.77,-.074],[16,-14,6],[18,16,-8],[-26,-2,4]],
  [.551,[.105,.965,.062],[10,-8,5],[15,9,-7],[-21,-1,2]],
  [.674,[.132,1.213,.188],[6,1,2],[7,-6,-3],[-10,5,0]],
  [.778,[.088,1.28,.296],[3,8,0],[4,-12,2],[-6,4,-1]],
  [.855,[.008,1.219,.346],[6,8,-2],[6,-12,4],[-9,4,-1]],
  [1,[.001,1.308,.369],[3,5,-1],[5,-8,2],[-7,3,-1]],
)
const stepL = path([0,.135,0,-.209], [.126,.135,0,-.209], [.227,.163,.437,-.128],
  [.282,.164,.524,.065], [.358,.146,.42,.24])
const stepR = path([0,-.146,0,-.413], [.51,-.146,0,-.413], [.637,-.128,.343,-.202],
  [.724,-.16,.549,.085], [.836,-.154,.42,.497])
const stepBoot = path([0,0,0,0],[.082,0,0,0],[.162,24,0,0],[.283,-5,0,0],
  [.358,0,0,0],[.433,0,8,0],[.555,0,51,0],[.686,0,31,0],[.791,0,-8,0],[.859,0,0,0])
const stepArms = path([0,-6,-9,-28],[.128,-19,8,-46],[.307,27,-43,-52],[.436,32,-21,-71],
  [.575,-8,33,-57],[.744,-43,28,-49],[.863,-18,3,-31],[1,-6,-5,-23])
const step = clip('obstacle','none','obstacle-step','높은 턱 오르기','High Step Up',1.89,false,t => {
  const p=stepBody(t), [l,r]=stepBoot(t), [a,b,c]=stepArms(t)
  boot(p,'L',stepL(t),l,8)
  boot(p,'R',stepR(t),r,-8)
  p.poleL=[.35,.576,.915]
  p.poleR=[-.356,.58,.863]
  p.upperArmL=[a,-4,14-a*.093]
  p.upperArmR=[b,5,-14+b*.089]
  p.forearmL=[c+a*.32,-8,0]
  p.forearmR=[c+b*.33,7,0]
  return p
}, [[0,'높이 확인'], [.227,'무릎 들기'], [.358,'앞발 지지'], [.551,'밀어 오르기'], [.836,'뒷발 합류']],
['단차','계단','올라가기'], { yaw:-35,focus:[0,1.094,.014],height:2.64 })

// A fixed overhead anchor at (0,3.10,0) drives both grip paths. The rope
// angles follow the first forward arc of a two-metre pendulum. After release
// the hands continue tangentially, spread for balance, then sweep forward.
const swingBody = act(
  [0,[0,1.28,-1.08],[23,-4,1],[-1,6,-2],[-18,3,0]],
  [.11,[.014,1.235,-.978],[19,-2,2],[-1,7,-2],[-16,-4,0]],
  [.21,[.022,1.144,-.719],[9,0,3],[2,5,-3],[-8,-4,-1]],
  [.333,[.021,1.074,-.254],[-6,-5,2],[4,9,-2],[8,-3,1]],
  [.432,[.006,1.104,.153],[-17,-8,0],[7,9,2],[18,-2,-2]],
  [.475,[-.009,1.115,.326],[-14,-6,-1],[5,7,4],[16,0,-2]],
  [.553,[-.03,1.005,.625],[-2,6,-3],[9,-8,6],[4,3,-2]],
  [.604,[-.049,.798,.799],[7,11,-5],[14,-15,8],[-7,4,-2]],
  [.676,[-.089,.607,.965],[14,7,-7],[21,-12,13],[-19,5,-5]],
  [.792,[-.046,.799,1.038],[8,3,-2],[12,-6,4],[-14,3,-1]],
  [.913,[0,.895,1.078],[3,0,2],[5,-3,-3],[-7,4,1]],
  [1,[.005,.862,1.068],[4,3,0],[6,-7,0],[-8,4,1]],
)
const swingL = path([0,.141,.469,-1.326], [.168,.153,.452,-1.17], [.286,.14,.375,-.438],
  [.435,.119,.608,.625], [.505,.14,.487,.769], [.613,.168,.089,.829], [.666,.19,0,.846])
const swingR = path([0,-.126,.493,-1.018], [.176,-.143,.336,-.598], [.287,-.163,.473,-.027],
  [.441,-.157,.676,.818], [.512,-.173,.473,.999], [.574,-.19,.157,1.144], [.599,-.197,0,1.177])
const swingBoot = path([0,41,14,0],[.154,49,23,0],[.345,16,-8,0],
  [.459,-6,-17,0],[.599,18,-3,0],[.668,16,0,0],[.81,0,0,0])
const catchAir = path([.422,.026,1.968,.177],[.492,.349,1.947,.458],
  [.566,.697,1.578,.773],[.667,.536,.903,1.517],[.782,.377,.91,1.495],[1,.287,.81,1.307])
const swing = clip('obstacle','none','obstacle-swing','줄 타고 건너기','Rope Swing Release',2.05,false,t => {
  const p=swingBody(t), [a,b]=swingBoot(t)
  boot(p,'L',swingL(t),a,8)
  boot(p,'R',swingR(t),b,-11)
  const arc=rad(26)*Math.cos(Math.sqrt(9.81/2.03)*2.05*t)
  const [x,y,z]=catchAir(t)
  for(const side of sides) {
    const s=sign(side), length=side==='L'?1.063:1.208
    const hand=new Vector3(s*.022,3.1-length*Math.cos(arc),-length*Math.sin(arc))
    const release=clamp((t-(s>0 ? .435 : .409))/.083)
    hand.lerp(new Vector3(s*x,y,z), release*release*(3-2*release))
    reach(p,side,hand.toArray(),[s*.77,-.614,-.847])
    p[`pole${side}`]=[s*.362,.725,p.move![2]+.864]
  }
  return p
}, [[0,'매달리기'], [.346,'최저점'], [.435,'손 놓기'], [.599,'착지'], [.79,'균형 회복']],
['줄','진자','도약'], { yaw:56,focus:[0,1.074,.06],height:2.54,
  cues:[{at:.599,end:.83,kind:'dust',anchor:'footR',scale:.4,color:'#b9b4a6'}] })

const obstacle: Motion[] = [ladder, vault, crawl, shimmy, drop, beam, step, swing]
export default obstacle
