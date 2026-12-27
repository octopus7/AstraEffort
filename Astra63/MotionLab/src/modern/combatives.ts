import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { rad, track } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'

type Side = 'L' | 'R'
type Key = Pose & { l?: V; r?: V; elbowL?: V; elbowR?: V }
type Frame = [number, Key]
const scale = (v: V, k: number): V => [v[0]*k, v[1]*k, v[2]*k]
const sides = ['L','R'] as const
const facing = (v: V) => new Quaternion().setFromEuler(new Euler(rad(v[0]),rad(v[1]),rad(v[2]),'YXZ'))

// The hand target is the centre of the fist, relative to the shoulder line.
// Elbow poles change the plane of the arc without breaking the elbow hinge.
function solveArm(p: Pose, side: Side) {
  const axis = new Vector3(...p[`upperArm${side}`]!)
  axis.x -= side==='L' ? .205 : -.205
  const d = Math.max(.17,Math.min(.637,axis.length()))
  axis.normalize()
  const x = axis.clone().cross(new Vector3(...p[`forearm${side}`]!)).normalize()
  const plane = x.clone().cross(axis)
  const a = .3, b = .265+.075
  const cos = (a*a + d*d - b*b)/(2*a*d)
  const y = axis.multiplyScalar(-cos).addScaledVector(plane,-Math.sqrt(1-cos*cos))
  const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y)), 'YXZ')
  p[`upperArm${side}`] = scale([e.x,e.y,e.z],180/Math.PI)
  p[`forearm${side}`] = [-Math.acos((d*d-a*a-b*b)/(2*a*b))*180/Math.PI,0,0]
}

// Keyed ankle XZ is the flat-foot placement. Y is clearance above the floor.
// Roll around the actual heel or toe of the boot rather than its centre.
function rockBoot(p: Pose, side: Side) {
  const ankle = p[`ankle${side}`]!
  const [pitch,yaw] = p[`foot${side}`]!
  const a = rad(pitch), pivot = pitch>=0 ? .156 : -.072
  const offset = pivot*(1-Math.cos(a))+.08*Math.sin(a)
  ankle[0] += Math.sin(rad(yaw))*offset
  ankle[1] += .08*Math.cos(a)+pivot*Math.sin(a)
  ankle[2] += Math.cos(rad(yaw))*offset
}

const ready: Key = {
  move:[0,-.102,0], root:[0,-17,0], chest:[12,-9,-2], head:[-6,25,2],
  ankleL:[.183,0,.215], ankleR:[-.182,0,-.225],
  footL:[0,4,0], footR:[0,-32,0], poleL:[.336,.49,.85], poleR:[-.539,.44,.77],
  l:[.196,.066,.391], r:[-.095,.069,.264],
  elbowL:[.56,-1,-.21], elbowR:[-.52,-1,-.23],
  handL:[0,-9,0], handR:[0,12,0],
}

function action(keys: Frame[], adjust?: (pose: Pose, t: number)=>void) {
  // Interpolate the palm positions and pole vectors on the arm channels.
  // Only solved Euler angles are exposed to playback and the GLB exporter.
  const curve = track(keys.map(([t,key]) => {
    const { l,r,elbowL,elbowR,...pose } = (t===0 || t===1) ? {...ready,...key} : key
    return [t,{ ...pose, upperArmL:l, upperArmR:r, forearmL:elbowL, forearmR:elbowR }]
  }))
  return (t: number) => {
    const p = curve(t)
    p.spine = scale(p.chest!,.42)
    p.chest = scale(p.chest!,.58)
    p.neck = scale(p.head!,.37)
    p.head = scale(p.head!,.63)
    for (const side of sides) rockBoot(p,side)
    adjust?.(p,t)
    for (const side of sides) solveArm(p,side)
    return p
  }
}

// A short advance and retreat in four distinct contacts. The two feet never
// change position at the same time and the lead fist pulses off the foot beat.
const guard = action([
  [0,{}],
  [.07,{ move:[-.041,-.126,-.04], chest:[9,-14,1], head:[-4,34,0],
         ankleL:[.183,0,.215], l:[.183,.058,.349] }],
  [.137,{ ankleL:[.181,.058,.284], footL:[-5,2,0], move:[-.003,-.081,.019],
          root:[0,-22,0], r:[-.129,.083,.282], footR:[13,-32,0] }],
  [.207,{ ankleL:[.179,0,.37], footL:[0,0,0], move:[.038,-.118,.111],
          l:[.132,.092,.47], chest:[14,-6,-4], head:[-9,27,2] }],
  [.25,{ ankleR:[-.182,0,-.225], footR:[21,-32,0], move:[.063,-.137,.15] }],
  [.316,{ ankleR:[-.17,.044,-.142], footR:[13,-29,0], root:[0,-12,0],
          move:[.055,-.093,.184], chest:[9,1,-1], l:[.17,.064,.381] }],
  [.391,{ ankleR:[-.161,0,-.061], footR:[0,-29,0], move:[.018,-.113,.166],
          head:[-6,9,1], r:[-.108,.084,.319] }],
  [.485,{ move:[.059,-.132,.211], root:[0,-19,0], chest:[16,-14,-4],
          head:[-10,36,4], l:[.141,.104,.478], r:[-.092,.069,.238] }],
  [.542,{ ankleR:[-.161,0,-.061], footR:[8,-29,0], move:[.057,-.113,.164] }],
  [.626,{ ankleR:[-.175,.058,-.156], footR:[9,-30,0], move:[.011,-.083,.091],
          chest:[5,-5,1], head:[1,16,-2], l:[.218,.052,.367] }],
  [.697,{ ankleR:[-.182,0,-.225], footR:[0,-32,0], move:[-.042,-.144,.03],
          root:[0,-13,0], r:[-.161,.061,.271] }],
  [.732,{ ankleL:[.179,0,.37], footL:[0,0,0] }],
  [.81,{ ankleL:[.179,.051,.287], footL:[8,3,0], move:[-.059,-.101,-.026],
         l:[.207,.134,.341], chest:[8,-4,1], head:[-6,19,-2] }],
  [.89,{ ankleL:[.183,0,.215], footL:[0,4,0], move:[-.016,-.126,-.009],
         l:[.154,.071,.412], chest:[14,-11,-4] }],
  [1,{}],
])

const kick = action([
  [0,{}],
  [.12,{ move:[-.021,-.16,-.054], chest:[18,-16,1], root:[0,-21,0],
         head:[-10,36,-2], l:[.121,.09,.458], r:[-.172,.136,.25] }],
  [.214,{ ankleR:[-.182,0,-.225], footR:[32,-32,0], move:[.097,-.137,.075],
          r:[-.164,.122,.362], chest:[9,-7,5], root:[0,-6,0] }],
  [.304,{ ankleR:[-.06,.294,.037], footR:[38,-14,0], move:[.141,-.068,.145],
          l:[.128,.137,.268], r:[-.336,.025,.356], root:[0,13,0], head:[8,-6,-5],
          poleR:[-.174,1.29,.832], chest:[-8,-5,6] }],
  [.379,{ ankleR:[.026,.662,.502], footR:[8,-4,0], move:[.153,-.065,.166],
          chest:[-14,-9,3], root:[0,19,0], poleR:[.009,1.78,.596],
          l:[.107,.133,.25], r:[-.441,-.076,.23], elbowR:[-.82,-.73,-.67] }],
  [.474,{ ankleR:[.019,1.13,1.164], footR:[-77,1,0], move:[.163,-.048,.182],
          chest:[-23,-18,7], root:[0,23,0], head:[22,-6,-4],
          l:[.145,.097,.313], r:[-.474,-.454,-.206], elbowR:[-.86,-.42,-.92], poleR:[.038,1.863,.193] }],
  [.509,{ ankleR:[.02,1.096,1.131], footR:[-73,0,0], chest:[-21,-16,9],
          move:[.157,-.056,.174] }],
  [.62,{ ankleR:[.037,.626,.478], footR:[9,-4,0], move:[.138,-.084,.144],
         chest:[-5,-8,4], r:[-.41,-.098,.228], elbowR:[-.8,-.66,-.69], l:[.14,.111,.351], head:[7,-12,-1],
         poleR:[-.013,1.683,.785], root:[0,13,0] }],
  [.736,{ ankleR:[-.11,.268,-.015], footR:[32,-19,0], move:[.113,-.088,.088],
          r:[-.212,.078,.292], root:[0,-9,0], chest:[13,-9,-4], head:[-7,20,3],
          poleR:[-.331,.783,.862] }],
  [.853,{ ankleR:[-.182,0,-.225], footR:[12,-32,0], move:[.024,-.169,.027],
          root:[0,-21,0], chest:[19,-11,-5], l:[.193,.023,.397], r:[-.104,.06,.281] }],
  [.914,{ footR:[0,-32,0], move:[-.011,-.129,-.023] }],
  [1,{}],
])


// Compact horizontal elbow. The arc is carried by the planted leg and torso;
// the wrist folds back as the padded elbow becomes the leading point.
const elbow = action([
  [0,{}],
  [.123,{ move:[-.062,-.147,-.061], root:[0,-26,0], chest:[17,-19,5],
          head:[-12,41,-5], l:[.174,.073,.482], r:[-.182,.026,.223] }],
  [.237,{ move:[-.041,-.16,-.037], root:[0,-28,0], chest:[10,-25,5],
          l:[.114,.12,.474], r:[-.133,.107,.266], elbowR:[-.97,-.27,-.11] }],
  [.324,{ move:[.028,-.129,.051], root:[0,-2,0], footR:[12,-32,0], head:[-7,6,-4],
          chest:[8,-5,8], r:[-.051,.139,.27], l:[.182,.089,.32],
          handR:[0,55,0], elbowR:[-1,.1,.56] }],
  [.424,{ move:[.103,-.126,.15], root:[0,23,0], chest:[11,31,7], head:[-4,-52,-1],
          r:[.036,.077,.218], elbowR:[-.91,.23,.94], l:[.163,-.167,.244],
          elbowL:[.68,-1,-.43], footR:[29,-32,0], poleR:[-.145,.42,.836] }],
  [.472,{ move:[.121,-.142,.164], root:[0,28,0], chest:[13,42,3],
          head:[-7,-61,2], l:[.275,-.191,.252], r:[.042,.046,.219], footR:[31,-32,0] }],
  [.556,{ move:[.09,-.16,.117], chest:[19,32,-1], head:[-9,-44,4],
          elbowR:[-.86,-.23,.88], r:[.015,.005,.252] }],
  [.706,{ move:[.018,-.127,.03], root:[0,-4,0], footR:[11,-32,0], chest:[14,4,-5],
          head:[-7,3,2], l:[.181,.045,.363], r:[-.113,.051,.344], elbowR:[-.77,-.94,.24] }],
  [.845,{ move:[-.021,-.088,-.026], root:[0,-21,0], chest:[9,-11,-4],
          head:[-3,28,4], footR:[0,-32,0], l:[.164,.095,.424], r:[-.135,.105,.276] }],
  [1,{}],
])

// The crossing guards are offset in depth, so one forearm clears the other.
// The lead foot steps back under impact, then recovers independently.
const block = action([
  [0,{}],
  [.132,{ move:[-.017,-.079,-.032], head:[-24,16,4], chest:[6,-4,-1], root:[0,-9,0],
          l:[.235,.109,.352], r:[-.179,.107,.307] }],
  [.216,{ ankleL:[.183,0,.215], footL:[-4,4,0], move:[-.05,-.135,-.079],
          l:[.034,.268,.44], r:[-.054,.249,.236], elbowL:[1,-.78,.23], elbowR:[-.9,-1,.19],
          handR:[0,-51,0], handL:[0,62,0], chest:[-2,3,2], head:[-18,7,1] }],
  [.297,{ ankleL:[.217,.053,.116], footL:[-12,7,0], root:[0,-3,0], move:[-.1,-.155,-.131],
          l:[-.067,.317,.447], r:[.064,.296,.211], chest:[-6,2,-1], head:[-10,-2,-1] }],
  [.365,{ ankleL:[.242,0,.047], footL:[0,11,0], move:[-.049,-.263,-.168], root:[0,-4,0],
          l:[-.062,.275,.404], r:[.061,.248,.202], elbowL:[1,-.71,.27], elbowR:[-.89,-1,.27],
          chest:[12,9,-8], head:[9,-6,-1] }],
  [.438,{ move:[-.027,-.219,-.137], l:[-.071,.304,.431], r:[.064,.287,.209],
          chest:[4,4,-4], head:[-8,-1,2] }],
  [.544,{ move:[-.033,-.226,-.131], root:[0,-6,0], chest:[6,1,-2],
          l:[-.068,.306,.436], r:[.063,.294,.211], head:[-12,8,4] }],
  [.66,{ ankleL:[.242,0,.047], footL:[0,11,0], move:[-.077,-.141,-.115],
         l:[.158,.289,.437], r:[-.202,.195,.271], chest:[10,-8,-6], head:[-3,16,2] }],
  [.756,{ ankleL:[.214,.073,.15], footL:[-6,7,0], move:[-.038,-.103,-.024],
          l:[.354,.122,.408], r:[-.328,.079,.292], root:[0,-11,0], head:[-9,23,3] }],
  [.845,{ ankleL:[.183,0,.215], footL:[0,4,0], move:[.022,-.139,.038],
          chest:[16,-12,-3], l:[.195,.05,.434], r:[-.114,.026,.288] }],
  [1,{}],
])

// A continuous figure-eight: the eyes lead the weight shift, the shoulders
// trace two low passes, and the hips return beneath the upper body.
const weave = action([
  [0,{}],
  [.074,{ move:[.091,-.126,.06], root:[0,-10,0], chest:[16,-19,-16],
          head:[-14,34,9], l:[.194,.103,.31], r:[-.131,.11,.266] }],
  [.158,{ move:[.122,-.207,.09], chest:[22,-24,-25], head:[-18,31,14],
          l:[.214,.155,.256], r:[-.097,.046,.29], footR:[14,-32,0] }],
  [.272,{ move:[.024,-.337,.027], root:[0,-4,0], chest:[37,-6,-3],
          head:[-30,12,4], l:[.196,.112,.272], r:[-.163,.115,.251],
          poleL:[.462,.45,.84], poleR:[-.578,.49,.77] }],
  [.38,{ move:[-.114,-.217,-.09], root:[0,-19,0], chest:[19,23,24],
         head:[-13,-3,-16], l:[.127,.043,.322], r:[-.208,.161,.26], footR:[0,-32,0] }],
  [.492,{ move:[-.081,-.109,-.081], chest:[6,12,14], head:[-2,12,-10],
          l:[.147,.077,.397], r:[-.177,.108,.244], root:[0,-24,0], footL:[-8,4,0] }],
  [.601,{ move:[-.126,-.19,-.082], chest:[14,21,22], head:[-10,5,-16],
          l:[.179,.078,.292], r:[-.198,.137,.257], footL:[0,4,0] }],
  [.716,{ move:[-.026,-.314,.004], root:[0,-14,0], chest:[32,5,4],
          head:[-27,8,-3], l:[.164,.146,.251], r:[-.17,.12,.266],
          poleL:[.47,.43,.84], poleR:[-.565,.43,.78] }],
  [.817,{ move:[.114,-.192,.089], chest:[23,-17,-22], root:[0,-9,0],
          head:[-18,28,14], l:[.19,.116,.29], r:[-.103,.057,.34], footR:[17,-32,0] }],
  [.914,{ move:[.068,-.099,.05], chest:[12,-14,-10], head:[-6,24,7],
          l:[.181,.082,.357], r:[-.128,.084,.316], footR:[7,-32,0] }],
  [1,{}],
])


// A wide catch closes into a two-hand bind. The rear boot changes lanes,
// tracing a crescent around the planted leg as the hands sweep across.
const clinch = action([
  [0,{}],
  [.092,{ move:[-.033,-.156,-.023], root:[0,-20,0], chest:[15,-6,4],
          l:[.36,.071,.348], r:[-.291,.042,.311], head:[-9,19,0] }],
  [.195,{ move:[.052,-.126,.123], footR:[26,-32,0], root:[0,-3,0],
          chest:[21,5,2], l:[.236,.139,.6], r:[-.236,.074,.597], head:[-13,-3,0],
          handR:[0,-32,0], handL:[0,32,0] }],
  [.258,{ l:[.123,.123,.596], r:[-.135,.083,.591], move:[.065,-.15,.143],
          chest:[25,-5,3], head:[-9,5,0], ankleR:[-.182,0,-.225] }],
  [.354,{ ankleR:[-.296,.072,-.061], footR:[14,-13,0], move:[.051,-.225,.146],
          root:[0,-14,0], chest:[16,-17,7], l:[.056,.082,.392], r:[-.171,.02,.315],
          head:[-8,17,-5], elbowR:[-.77,-.71,-.45], elbowL:[.82,-.92,-.09] }],
  [.427,{ ankleR:[-.297,0,.121], footR:[0,6,0], move:[-.081,-.273,.156],
          root:[0,-11,0], chest:[24,-13,1], head:[-11,47,-3],
          l:[.089,.123,.334], r:[-.142,.06,.287], poleR:[-.339,.5,1] }],
  [.523,{ move:[-.027,-.156,.147], root:[0,18,0], chest:[5,23,-11],
          head:[7,17,4], l:[.135,.19,.375], r:[-.064,.141,.369], footL:[12,4,0] }],
  [.608,{ move:[.108,-.241,.189], root:[0,32,0], chest:[31,42,-24],
          head:[-6,-8,2], l:[.21,-.071,.494], r:[-.013,-.054,.557], footL:[15,4,0],
          poleL:[.542,.49,.843], poleR:[-.109,.49,1.05] }],
  [.666,{ move:[.102,-.302,.148], chest:[42,43,-23], root:[0,37,0],
          head:[-9,-15,5], l:[.317,-.347,.434], r:[.024,-.297,.468] }],
  [.748,{ move:[.066,-.223,.114], chest:[26,23,-9], footL:[0,4,0],
          l:[.378,-.281,.262], r:[-.153,-.184,.376], head:[-8,6,4],
          root:[0,14,0], ankleR:[-.297,0,.121], footR:[0,6,0] }],
  [.843,{ ankleR:[-.277,.092,-.07], footR:[18,-16,0], move:[.083,-.125,.095],
          chest:[12,11,0], root:[0,-7,0], head:[-4,33,0], l:[.265,.045,.353], r:[-.198,.057,.319] }],
  [.927,{ ankleR:[-.182,0,-.225], footR:[6,-32,0], move:[.015,-.151,.011],
          chest:[15,-3,2], head:[-11,24,-1] }],
  [1,{}],
])

// A broad hook draws a level arc. The returning hand and an opposing hip
// rotation frame the much shorter, rising second beat.
const counter = action([
  [0,{}],
  [.104,{ move:[.069,-.161,.084], root:[0,-6,0], chest:[17,12,-11],
          l:[.41,.066,.309], r:[-.119,.123,.261], head:[-11,-3,7],
          elbowL:[.96,-.45,-.08], footR:[12,-32,0] }],
  [.178,{ l:[.44,.087,.43], elbowL:[.92,.16,.12], chest:[12,-4,-9],
          head:[-9,22,6], handL:[0,79,0], move:[.042,-.14,.046] }],
  [.271,{ root:[0,-25,0], chest:[9,-22,-7], l:[.308,.099,.468],
          r:[-.166,.119,.228], move:[-.031,-.111,-.021], footR:[0,-32,0],
          head:[-4,43,3], elbowL:[1,.26,.04] }],
  [.343,{ move:[-.082,-.16,-.079], root:[0,-31,0], chest:[16,-26,-1],
          head:[-12,52,-1], l:[.037,.077,.403], r:[-.206,.046,.254],
          elbowL:[.95,.03,.07], footL:[13,4,0] }],
  [.435,{ move:[-.087,-.245,-.083], root:[0,-24,0], chest:[23,-19,21],
          head:[-17,45,-16], l:[.145,.142,.286], r:[-.206,-.146,.297],
          elbowL:[.61,-1,.07], elbowR:[-.61,-1,-.34], handR:[0,-76,0], footL:[0,4,0] }],
  [.512,{ move:[-.023,-.216,.007], chest:[16,1,16], root:[0,-2,0],
          head:[-11,2,-9], l:[.143,.097,.254], r:[-.174,-.039,.433], footR:[16,-32,0] }],
  [.599,{ move:[.067,-.079,.114], chest:[-2,14,7], root:[0,12,0], footR:[27,-32,0],
          head:[6,-28,-5], r:[-.185,.228,.488], l:[.166,.045,.257] }],
  [.657,{ move:[.093,-.067,.141], chest:[-7,21,3], root:[0,17,0], footR:[34,-32,0],
          head:[11,-36,-3], r:[-.225,.415,.327], elbowR:[-.56,-1,.05],
          l:[.225,-.069,.218], poleR:[-.127,.412,.845] }],
  [.747,{ move:[.079,-.139,.103], chest:[5,12,-4], head:[-1,-15,2], root:[0,7,0],
          r:[-.281,.186,.349], l:[.241,.063,.306], handR:[0,-52,0] }],
  [.877,{ move:[-.009,-.119,-.018], root:[0,-16,0], footR:[0,-32,0],
          chest:[15,-6,-3], l:[.213,.082,.402], r:[-.117,.047,.29], head:[-8,26,1] }],
  [1,{}],
])

// During the seated recovery the shoulders move relative to fixed contacts.
// Convert each floor point into the same coordinates as the arm controls.
function brace(p: Pose, t: number) {
  if (t<.236 || t>.603) return
  const root = facing(p.root!)
  const spine = root.clone().multiply(facing(p.spine!))
  const chest = spine.clone().multiply(facing(p.chest!))
  const centre = new Vector3(...p.move!)
  centre.y += .96
  centre.add(new Vector3(0,.12,0).applyQuaternion(root))
    .add(new Vector3(0,.18,0).applyQuaternion(spine))
    .add(new Vector3(0,.2,0).applyQuaternion(chest))
  chest.invert()
  const ease = (a: number,b: number) => {
    const f = Math.max(0,Math.min(1,(t-a)/(b-a)))
    return f*f*(3-2*f)
  }
  for (const side of sides) {
    const left = side==='L'
    const weight = ease(.236,.318)*(1-(left?ease(.422,.537):ease(.509,.603)))
    const height = left ? .045-.005*ease(.319,.369)+.004*ease(.381,.426) : .041+.007*ease(.421,.52)
    const at = new Vector3(left ? .376 : -.364,height,left ? -.672 : -.681).sub(centre).applyQuaternion(chest)
    const palm = p[`upperArm${side}`]!
    new Vector3(...palm).lerp(at,weight).toArray(palm)
  }
}

const knockdown = action([
  [0,{}],
  [.074,{ move:[.029,-.091,.059], chest:[18,1,-1], head:[-12,13,0],
          l:[.136,.095,.427], r:[-.153,.044,.344] }],
  [.123,{ move:[-.005,-.114,-.059], root:[-9,-9,0], chest:[-15,10,7], head:[-18,-9,-5],
          l:[.452,.19,.369], r:[-.485,.112,.293], ankleL:[.183,0,.215], ankleR:[-.182,0,-.225] }],
  [.197,{ move:[-.069,-.35,-.191], root:[-14,-7,0], chest:[-22,1,8], head:[18,-4,-4],
          ankleL:[.224,.112,.373], footL:[-32,12,0], ankleR:[-.182,0,-.225], footR:[-11,-32,0],
          l:[.62,-.106,.151], r:[-.59,-.208,-.016], elbowL:[.79,-.67,-.66], elbowR:[-.79,-.72,-.65],
          poleL:[.376,1,.719], poleR:[-.427,.856,.795] }],
  [.273,{ move:[-.023,-.677,-.264], root:[-12,0,0], chest:[-16,-5,4], head:[35,6,-4],
          ankleL:[.229,.061,.498], ankleR:[-.218,.13,.271], footR:[-31,-12,0],
          l:[.441,-.382,-.207], r:[-.438,-.382,-.209], elbowL:[.88,-.12,-.7], elbowR:[-.88,-.13,-.71] }],
  [.318,{ move:[-.008,-.835,-.283], root:[-12,0,0], chest:[-24,-4,1], head:[46,8,0],
          ankleL:[.229,0,.527], footL:[-54,14,0], ankleR:[-.209,.055,.443], footR:[-49,-16,0],
          poleL:[.339,1,.317], poleR:[-.382,1,.348], l:[.351,-.353,-.421], r:[-.367,-.351,-.424] }],
  [.367,{ move:[0,-.833,-.284], root:[-15,0,0], chest:[-32,3,-3], head:[49,-2,3],
          ankleR:[-.209,0,.466], footR:[-58,-17,0], handL:[0,42,0], handR:[0,-42,0] }],
  [.448,{ move:[-.006,-.835,-.285], root:[-12,0,0], chest:[-19,-4,2], head:[38,12,-3],
          l:[.401,-.409,-.339], r:[-.369,-.41,-.39], elbowL:[1,.05,-.68], elbowR:[-1,.04,-.61], ankleR:[-.209,0,.466], footR:[-48,-17,0] }],
  [.493,{ elbowL:[.71,.04,-.93] }],
  [.525,{ move:[-.035,-.837,-.283], root:[-9,0,0], chest:[2,-8,6], head:[19,14,-4],
          ankleL:[.229,0,.527], footL:[-42,14,0], ankleR:[-.285,.051,.122], footR:[-8,-11,0],
          l:[.51,-.11,.354], r:[-.378,-.421,-.277], elbowL:[.65,-.65,-.57], elbowR:[-.92,.05,-.68] }],
  [.56,{ move:[-.047,-.837,-.265], ankleR:[-.311,0,.031], footR:[0,-23,0], l:[.386,.201,.411], elbowL:[.83,-.21,-.53] }],
  [.573,{ elbowR:[-.66,.03,-.98] }],
  [.591,{ move:[-.072,-.749,-.221], root:[-2,-7,0], chest:[28,2,11], head:[-17,18,-6],
          ankleL:[.229,0,.527], footL:[-29,14,0], ankleR:[-.311,0,.031], footR:[0,-23,0],
          r:[-.537,-.261,.04], elbowR:[-.54,-.26,-.88], l:[.186,.343,.447], elbowL:[.83,-.71,-.18],
          poleL:[.493,.98,.703], poleR:[-.663,.859,.783] }],
  [.629,{ ankleL:[.226,.067,.391], footL:[-12,6,0], footR:[17,-23,0] }],
  [.683,{ move:[-.044,-.499,-.064], footR:[26,-23,0], root:[9,-7,0], chest:[37,1,4], head:[-34,5,-3],
          ankleL:[.183,0,.215], footL:[0,4,0], r:[-.29,.178,.42], l:[.186,.219,.533],
          elbowR:[-.61,-1,-.26], poleL:[.445,.68,.8], poleR:[-.55,.67,.78] }],
  [.763,{ move:[.055,-.317,.069], root:[6,-10,0], chest:[25,-14,-2], head:[-22,24,3],
          ankleR:[-.311,0,.031], footR:[18,-23,0], r:[-.108,.122,.346], l:[.169,.101,.493] }],
  [.838,{ move:[.069,-.151,.054], chest:[12,-11,-4], ankleR:[-.227,.056,-.168], footR:[11,-28,0],
          head:[-9,21,3], l:[.225,.036,.322], r:[-.156,.026,.296] }],
  [.911,{ move:[.012,-.117,-.012], root:[0,-19,0], ankleR:[-.182,0,-.225], footR:[0,-32,0],
          chest:[14,-9,-2], head:[-7,26,1] }],
  [1,{}],
],brace)


const combatives: Motion[] = [
  clip('combatives','none','combatives-guard','가드 스텝','Pendulum Guard',1.86,true,guard,
    [[.137,'전진'],[.391,'발 디딤'],[.485,'견제'],[.626,'후퇴']],['근접전','대기','이동'],{yaw:-23}),
  clip('combatives','none','combatives-kick','정면 발차기','Front Kick',1.32,false,kick,
    [[.12,'준비'],[.304,'무릎 들기'],[.474,'타격'],[.62,'회수'],[.853,'착지']],['근접전','발차기','공격'],{yaw:-61}),
  clip('combatives','none','combatives-elbow','팔꿈치 타격','Sweeping Elbow',1.07,false,elbow,
    [[.123,'준비'],[.324,'회전'],[.424,'타격'],[.706,'복귀']],['근접전','팔꿈치','공격'],{yaw:26}),
  clip('combatives','none','combatives-block','교차 방어','Cross Guard',1.35,false,block,
    [[.132,'감지'],[.297,'방어'],[.365,'충격'],[.66,'해제']],['근접전','방어','반응'],{yaw:27}),
  clip('combatives','none','combatives-weave','연속 위빙','Figure Eight Weave',1.87,true,weave,
    [[.158,'기울이기'],[.272,'회피'],[.492,'반전'],[.716,'재회피']],['근접전','위빙','회피'],{yaw:-13}),
  clip('combatives','none','combatives-clinch','회전 메치기','Pivot Throw',1.94,false,clinch,
    [[.195,'붙잡기'],[.427,'당기기'],[.523,'회전'],[.608,'메치기'],[.843,'복귀']],['근접전','잡기','던지기'],{yaw:46}),
  clip('combatives','none','combatives-counter','훅과 어퍼컷','Hook to Uppercut',1.56,false,counter,
    [[.104,'준비'],[.271,'훅'],[.435,'반동'],[.599,'어퍼컷'],[.747,'회수']],['근접전','연속기','반격'],{yaw:-51}),
  clip('combatives','none','combatives-knockdown','넘어졌다 일어나기','Knockdown Recovery',2.84,false,knockdown,
    [[.074,'충격'],[.197,'넘어짐'],[.318,'지지'],[.525,'균형 회복'],[.683,'일어서기']],['근접전','피격','기상'],{yaw:53}),
]

export default combatives
