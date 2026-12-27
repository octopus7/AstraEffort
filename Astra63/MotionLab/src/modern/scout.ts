import { Euler, Quaternion, Vector3, type Mesh } from 'three'
import { rad, track, wave } from '../pose'
import type { Rig } from '../rig'
import type { Motion, Pose, V } from '../types'
import { Batch, finishes } from '../weapons/forge'
import { clip, hold } from './common'

// The barrel grips sit 162 mm apart. The Porro prisms spread the optical axes
// from a 64 mm eye spacing to 104 mm at the objectives. All coordinates below
// are in the right glove socket, forward along +Z. No extra armature nodes.
const span = .162
const centre = span / 2
const eye = new Vector3(centre,.022,-.075)
const socket = new Vector3(0,.026,.147)
const secondGrip = new Vector3(span,0,0)

function binoculars() {
  const body = new Batch(), glass = new Batch()
  const rubber = 0x151e22, ribs = 0x39444a, shell = 0x99a07c, edge = 0xbec09f
  const olive = 0x667053, brass = 0xe9ae58, dark = 0x0c171f, steel = 0x668087
  const blue = 0x07314b, cyan = 0x146e88, glint = 0x9fe4e7
  const paint = finishes([brass],[rubber,ribs,shell,edge,olive,dark],[blue,cyan,glint])
  paint.material.name = 'Scout • rubber armour and coated optics'
  paint.material.emissiveMap!.name = 'Lens coatings'
  paint.material.metalnessMap!.name = 'Optics finishes'

  // Successive rings can shift laterally at the prism housing. Recessed
  // objective glass has a turquoise upper reflection under a dark sunshade.
  type Ring = [z:number, radius:number, x:number, colour:number]
  function tube(rings:Ring[], y:number, n=14) {
    const point = ([z,r,x]:Ring, i:number):V => {
      const a = (i+.5)*Math.PI*2/n
      return [x+r*Math.cos(a),y+r*Math.sin(a),z]
    }
    for (let i=0;i<n;i++) for (let k=1;k<rings.length;k++) {
      const a = rings[k-1], b = rings[k]
      body.quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),a[3])
    }
  }
  for (const s of [-1,1]) {
    const x = centre+s*.052, cup = centre+s*.032
    tube([
      [-.075,0,cup,dark],[-.075,.021,cup,ribs],[-.082,.023,cup,rubber],[-.082,.027,cup,rubber],
      [-.069,.029,cup,rubber],[-.056,.029,cup,ribs],[-.053,.025,cup,steel],
      [-.048,.025,cup,rubber],[-.044,.031,cup,ribs],[-.037,.031,cup,edge],
      [-.026,.038,x,olive],[.029,.038,x,shell],[.046,.043,x,edge],
      [.052,.043,x,olive],[.053,.04,x,rubber],[.059,.04,x,shell],
      [.082,.04,x,edge],[.086,.042,x,rubber],[.09,.044,x,ribs],
      [.097,.044,x,rubber],[.099,.042,x,ribs],[.105,.042,x,brass],
      [.108,.042,x,rubber],[.115,.044,x,ribs],[.123,.044,x,steel],
      [.125,.041,x,rubber],[.125,.034,x,dark],[.114,.033,x,dark],
    ],.022)
    for (let i=0;i<14;i++) {
      const p = (j:number, r:number, offset=0):V => {
        const a=(j+.5)*Math.PI/7
        return [x+r*Math.cos(a),.022+r*Math.sin(a),.118-r*.105+offset]
      }
      glass.tri(p(0,0),p(i,.033),p(i+1,.033),i<6?cyan:blue)
      if (i>=3 && i<=5) glass.quad(p(i,.024,.001),p(i,.029,.001),p(i+1,.029,.001),p(i+1,.024,.001),glint)
    }
    // Raised grip ribs stop short of the knuckles.
    for (const z of [-.018,-.006,.006,.018]) {
      tube([[z-.002,.037,x,rubber],[z,.04,x,ribs],[z+.005,.04,x,rubber],[z+.006,.037,x,rubber]],.022,10)
    }
  }
  body.plate([[.028,-.004],[.134,-.004],[.146,.039],[.113,.055],[.049,.055],[.016,.039]],
    -.028,.036,olive,shell,'shield')
  tube([[-.031,.019,centre,rubber],[.06,.019,centre,edge],[.065,.015,centre,ribs],
    [.065,.01,centre,steel],[.065,0,centre,steel]],.025,12)
  // Focus dial sits between the barrels, above the hinge.
  tube([[-.024,0,centre,ribs],[-.024,.019,centre,rubber],[-.019,.022,centre,ribs],
    [-.014,.022,centre,brass],[-.01,.022,centre,rubber],[.012,.022,centre,ribs],
    [.018,.02,centre,steel],[.018,0,centre,rubber]],.054,12)
  body.plate([[.078,.074],[.084,.074],[.084,.076],[.078,.076]],-.006,.013,edge,edge,'shield')
  body.plate([[.119,.052],[.143,.052],[.141,.062],[.121,.062]],-.009,.021,rubber,ribs,'shield')
  body.plate([[.122,.061],[.14,.061],[.138,.065],[.124,.065]],-.005,.017,brass,brass,'shield')
  const mesh=body.mesh('Binoculars',glass,paint)
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}

let optics:Mesh | undefined
export function equipScout(rig:Rig):void {
  optics ??= binoculars()
  rig.bones.gripR.add(optics.clone())
}

const orient = ([x,y,z]:V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
function degrees(q:Quaternion):V {
  const r = new Euler().setFromQuaternion(q,'YXZ')
  return [r.x/rad(1),r.y/rad(1),r.z/rad(1)]
}

type Key = Pose & {
  carry?:V // right glove position in chest space when away from the eyes
  tilt?:V  // binocular orientation in chest space when away from the eyes
  free?:V  // independent left glove target in chest space
  lock?:V  // weight against goggles, left hand release, forward clearance
  palm?:V  // local left glove contact on the barrels / focus dial
  elbow?:number // left arm swivel around the shoulder-to-palm axis
}
const stance: Key = {
  ankleL:[.184,.08,.13], ankleR:[-.19,.08,-.143], footL:[0,14,0], footR:[0,-21,0],
  move:[0,-.06,0], root:[0,-4,0], chest:[7,0,0], head:[-2,0,0],
  poleL:[.385,.43,.9], poleR:[-.46,.44,.86],
}
const low:Key = { carry:[-.15,.052,.288], tilt:[42,8,-13], lock:[0,0,0] }
const sight:Key = { lock:[1,0,0] }

// Torso and sightline are keyed in world angles. Split the rotations over
// spine/chest and neck/head, then solve the eyecups backwards from the visor.
// The hands always move with the prop even when the gaze leads a quick turn.
function observe(keys:[number,Key][], refine?:(p:Pose,t:number)=>void):Motion['sample'] {
  const curve = track(keys.map(([t,{carry,tilt,free,lock,palm,elbow,...pose}]) => [t,{
    ...pose, gripR:carry, handR:tilt, upperArmL:free, forearmL:lock, gripL:palm,
    handL:elbow===undefined ? undefined : [elbow,0,0],
  }]))
  return t => {
    const p = curve(t)
    refine?.(p,t)
    const torso = orient(p.chest!)
    const look = torso.clone().invert().multiply(orient(p.head!))
    const back = orient(p.root!).invert().multiply(torso)
    p.spine = p.chest = degrees(new Quaternion().slerp(back,.5))
    const neck = new Quaternion().slerp(look,.44)
    p.neck = degrees(neck)
    p.head = degrees(neck.clone().invert().multiply(look))

    const [seated,loose,clearance] = p.forearmL!
    const grip = socket.clone().sub(eye).applyQuaternion(look)
      .add(new Vector3(0,.09,0).applyQuaternion(neck))
    grip.y += .26
    if (p.gripR) grip.lerp(new Vector3(...p.gripR),1-seated)
    grip.z += clearance
    const axis = p.handR ? orient(p.handR).slerp(look,seated) : look
    const lift = p.handL?.[0]
    const l = (p.gripL ? new Vector3(...p.gripL) : secondGrip.clone()).applyQuaternion(axis).add(grip)
    if (p.upperArmL) l.lerp(new Vector3(...p.upperArmL),loose)
    // hold's pistol branch provides the free chest-space two-hand solve.
    hold(p,'pistol',degrees(axis),[grip.x+.024,grip.y-.18,grip.z-.565],l.toArray())
    if (lift) {
      // Swing the elbow out around the shoulder–palm line. The wrist clears
      // the left objective while the palm stays on the button or focus dial.
      const reach = l.sub(new Vector3(.205,.2,0)).normalize()
      const swivel = new Quaternion().setFromAxisAngle(reach,rad(lift))
      const upper = swivel.multiply(orient(p.upperArmL!))
      p.upperArmL = degrees(upper)
      p.gripL = degrees(upper.multiply(orient(p.forearmL!)).invert().multiply(axis))
    }
    return p
  }
}

// A one-handed belt carry, a two-handed catch, then a short arc to the visor.
const raise = observe([
  [0,{ ...stance, move:[-.035,-.046,-.021], root:[0,-9,0], chest:[5,-10,3], head:[4,-25,1],
    carry:[-.31,-.337,.157], tilt:[72,-8,32], free:[.27,-.388,.155], lock:[0,1,0] }],
  [.127,{ head:[-4,16,-3], chest:[5,-8,2], move:[-.029,-.064,-.028],
    carry:[-.332,-.283,.198], free:[.31,-.36,.198], lock:[0,1,0] }],
  [.261,{ root:[0,-5,0], chest:[10,5,-3], head:[-1,18,1], move:[.013,-.09,0],
    carry:[-.247,-.09,.34], tilt:[55,-16,12], free:[.267,-.171,.347], lock:[0,.84,0] }],
  [.387,{ carry:[-.129,.082,.345], tilt:[24,-3,-4], free:[.112,.123,.39], lock:[0,0,0],
    move:[.04,-.067,.024], chest:[9,14,-1], head:[1,17,0] }],
  [.52,{ carry:[-.082,.205,.313], tilt:[1,5,1], lock:[.42,0,.046], head:[-4,15,1] }],
  [.641,{ ...sight, chest:[7,12,0], head:[-1,15,0], move:[.025,-.047,.032] }],
  [.722,{ move:[.03,-.061,.038], chest:[10,13,0], head:[1,16,0] }],
  [.91,{ head:[-3,26,-1], chest:[8,18,0], move:[.049,-.064,.027] }],
  [1,{ head:[-2,25,0], chest:[8,18,1], move:[.046,-.06,.029] }],
])

// Deliberate sector pauses and a quick correction on the return pass.
const sweep = observe([
  [0,{ ...stance, ...sight, head:[4,-55,0], chest:[12,-37,4], root:[0,-14,0], move:[-.084,-.081,-.041] }],
  [.116,{ head:[3,-56,0], chest:[10,-39,3], move:[-.09,-.076,-.031] }],
  [.346,{ head:[-3,14,1], chest:[6,6,0], root:[0,1,0], move:[.007,-.058,.014] }],
  [.417,{ head:[-1,12,0], chest:[7,7,-1], move:[.018,-.06,.021] }],
  [.59,{ head:[3,58,-1], chest:[10,43,-5], root:[0,12,0], move:[.086,-.091,.044] }],
  [.689,{ head:[6,54,0], chest:[12,41,-3], move:[.078,-.086,.032] }],
  [.827,{ head:[0,-19,0], chest:[7,-9,1], root:[0,-3,0], move:[-.02,-.06,-.004] }],
  [.902,{ head:[-2,-16,1], chest:[6,-11,2], move:[-.034,-.061,-.013] }],
  [1,{ head:[4,-55,0], chest:[12,-37,4], root:[0,-14,0], move:[-.084,-.081,-.041] }],
],(p,t) => {
  if (t===1) t=0
  p.move![1] += .004*wave(2*t)
  p.chest![0] += .8*wave(2*t,.16)
  p.head![0] += .3*wave(3*t)
})

// The right boot swings back, then anchors on the toe. During the reading
// solve the hip from the knee. Include the pad's lower bevel at this pitch.
const kneeY = .09075
const kneeZ = -.51+Math.sqrt(.44**2-(.156-kneeY)**2)
const range = observe([
  [0,{ ...stance, ...low, head:[-4,-22,0], chest:[7,-16,2] }],
  [.126,{ move:[.078,-.112,.033], root:[0,-9,1], head:[3,-8,0], chest:[15,-9,-3],
    ankleR:[-.19,.08,-.143], footR:[0,-21,0], carry:[-.13,.085,.281] }],
  [.256,{ ankleR:[-.226,.233,-.363], footR:[47,-10,0], move:[.045,-.225,.018],
    root:[2,-4,1], head:[8,7,1], chest:[24,2,-5], carry:[-.102,.155,.305], tilt:[3,8,1], lock:[0,0,0] }],
  [.382,{ ankleR:[-.21,.156,-.51], footR:[90,0,0], move:[0,-.36,-.067],
    root:[0,0,0], chest:[21,4,-3], head:[-2,6,0], lock:[.61,0,.042] }],
  [.476,{ move:[-.023,-.433,-.102], poleR:[-.21,kneeY,kneeZ], chest:[16,5,-1], head:[-1,5,1], ...sight }],
  [.567,{ move:[-.013,-.433,-.088], head:[-4,9,0], chest:[13,6,-1], palm:[span,0,0], elbow:0 }],
  [.668,{ palm:[.161,.061,-.003], head:[-2,10,0], elbow:31 }],
  [.743,{ palm:[.132,.097,.009], move:[.002,-.433,-.068], chest:[16,8,0], elbow:61 }],
  [.781,{ palm:[.128,.092,.006], head:[-2,10,0], elbow:70 }],
  [.843,{ palm:[.161,.066,.015], head:[-1,11,0], elbow:37 }],
  [.911,{ palm:[span,0,0], chest:[15,8,0], elbow:0 }],
  [1,{ move:[-.006,-.433,-.078], head:[-2,10,0], chest:[14,7,0] }],
],(p,t) => {
  const foot = rad(p.footR![0])
  p.ankleR![1] = Math.max(p.ankleR![1],.08*Math.cos(foot)+.156*Math.sin(foot))
  const [x,y,z] = p.move!
  const u = Math.max(0,Math.min(1,(t-.382)/.094))
  const target = kneeY + Math.sqrt(.44**2-(x+.107)**2-(z-kneeZ)**2) - .96
  p.move![1] = y+(target-y)*u*u*(3-2*u)
})

// One back step under a crossing aircraft. The rear leg takes the weight
// as the operator arches back and unwinds from left to right.
const sky = observe([
  [0,{ ...stance, ...sight, chest:[7,-31,0], head:[-8,-46,2], root:[0,-12,0] }],
  [.132,{ head:[-18,-42,1], chest:[2,-32,1], move:[.038,-.055,.046],
    ankleR:[-.19,.08,-.143], footR:[0,-21,0] }],
  [.251,{ move:[.033,-.093,-.015], ankleR:[-.222,.185,-.32], footR:[12,-14,0],
    head:[-36,-35,2], chest:[-11,-24,4], root:[-4,-10,0] }],
  [.36,{ move:[-.018,-.14,-.125], ankleR:[-.21,.08,-.456], footR:[0,-10,0],
    head:[-52,-26,6], chest:[-22,-19,6] }],
  [.51,{ move:[.008,-.107,-.138], root:[-9,0,-2], chest:[-31,0,1], head:[-65,3,-1] }],
  [.625,{ move:[.013,-.139,-.175], head:[-56,35,-6], chest:[-23,25,-7], root:[-6,6,0] }],
  [.76,{ move:[-.013,-.129,-.152], chest:[-8,42,-5], head:[-34,56,-4], root:[0,13,0] }],
  [.911,{ head:[-15,67,1], chest:[2,46,-3], move:[.031,-.115,-.101] }],
  [1,{ head:[-11,64,0], chest:[5,45,-2], move:[.037,-.121,-.094] }],
])

// Keep the optics in the right glove while the left arm designates a
// bearing. The observer checks behind before looking along the arm again.
const mark = observe([
  [0,{ ...stance, ...sight, chest:[8,14,-1], head:[2,22,0] }],
  [.122,{ ...sight, move:[.023,-.051,.024], head:[1,26,0], chest:[6,16,0] }],
  [.223,{ carry:[-.158,.115,.28], tilt:[31,5,3], lock:[.18,.36,.055], free:[.298,.155,.289],
    chest:[4,10,2], head:[-4,28,-3] }],
  [.313,{ carry:[-.211,-.026,.262], tilt:[57,-8,31], lock:[0,1,0], free:[.466,.203,.27],
    root:[0,2,0], chest:[11,2,3], head:[0,27,0], move:[.036,-.086,-.009] }],
  [.422,{ free:[.467,.258,.577], chest:[12,3,5], head:[-2,26,0], move:[.066,-.088,.046] }],
  [.52,{ free:[.461,.282,.57], head:[-4,7,-2], chest:[11,5,3], carry:[-.198,-.105,.252] }],
  [.639,{ free:[.591,.268,.49], root:[0,-8,0], head:[3,-83,4], chest:[7,-14,4],
    move:[-.026,-.059,.006], carry:[-.238,-.089,.239], tilt:[68,7,29] }],
  [.708,{ free:[.595,.239,.49], head:[2,-76,1], move:[-.036,-.061,.012] }],
  [.812,{ free:[.432,.321,.583], root:[0,4,0], chest:[13,5,4], head:[-1,25,0],
    move:[.048,-.079,.033], carry:[-.187,-.055,.25] }],
  [.901,{ free:[.421,.241,.584], head:[3,26,0], chest:[10,5,1] }],
  [1,{ free:[.32,-.277,.249], move:[.019,-.066,.022], head:[1,22,1], chest:[8,13,0],
    carry:[-.25,-.24,.222], tilt:[65,-4,25] }],
])

// Break eye contact on the first flinch, seal the instrument against the
// vest and lean out for one unaided look before dropping behind cover.
const hide = observe([
  [0,{ ...stance, ...sight, head:[2,18,0], chest:[10,12,-3] }],
  [.107,{ ...sight, head:[-3,22,1], chest:[6,15,-1], move:[.041,-.05,.034] }],
  [.186,{ lock:[.41,0,.093], carry:[-.102,.196,.259], tilt:[9,2,2], root:[0,-4,0],
    head:[-12,15,-5], chest:[-8,7,-4], move:[-.035,-.09,-.064] }],
  [.289,{ lock:[0,0,0], carry:[-.08,.126,.246], tilt:[54,-7,12], root:[7,-15,0],
    chest:[26,-22,12], head:[26,-21,13], move:[-.119,-.313,-.138] }],
  [.388,{ carry:[-.084,.119,.238], tilt:[59,-5,14], move:[-.081,-.417,-.216],
    head:[59,-31,8], chest:[54,-19,14], root:[13,-12,0] }],
  [.464,{ move:[-.077,-.357,-.182], head:[39,-4,3], chest:[41,-13,10] }],
  [.551,{ head:[18,33,-4], chest:[36,10,2], root:[10,-1,0], move:[-.026,-.339,-.16],
    carry:[-.13,.062,.251], tilt:[54,-12,-13] }],
  [.692,{ move:[.115,-.241,-.098], chest:[23,19,-25], head:[-3,23,-9],
    root:[5,6,-3], carry:[-.155,.007,.267], tilt:[42,1,-17] }],
  [.766,{ head:[-2,3,-10], chest:[22,8,-26], move:[.123,-.229,-.105] }],
  [.883,{ head:[28,-18,2], chest:[45,-15,6], root:[11,-5,0], move:[-.036,-.399,-.212],
    carry:[-.108,.085,.244], tilt:[61,0,4] }],
  [1,{ head:[19,2,0], chest:[39,-5,2], move:[-.041,-.363,-.175], carry:[-.11,.081,.247] }],
])

// Cross an opening with the optics below the chin. The trailing boot closes
// only after the leading boot is down. Lean into a new field of view.
const perimeter = observe([
  [0,{ ...stance, ...low, root:[0,-9,0], move:[-.229,-.148,-.01], chest:[20,-13,7], head:[4,-27,4],
    ankleL:[-.066,.08,.128], ankleR:[-.424,.08,-.153], poleL:[.144,.39,.93], poleR:[-.642,.39,.74] }],
  [.122,{ head:[-2,47,-5], chest:[17,16,1], move:[-.298,-.192,-.041],
    ankleL:[-.066,.08,.128], footL:[0,14,0], carry:[-.12,.116,.272] }],
  [.244,{ ankleL:[.206,.185,.181], footL:[-7,27,0], head:[1,35,-3], chest:[18,24,-13],
    root:[0,11,-3], move:[-.196,-.145,-.014], poleL:[.546,.38,.79] }],
  [.36,{ ankleL:[.439,.08,.116], footL:[0,20,0], move:[-.035,-.195,-.029],
    head:[-2,18,-2], chest:[15,14,-11], carry:[-.082,.151,.31], tilt:[19,8,0] }],
  [.475,{ move:[.115,-.245,-.063], root:[0,4,-2], ankleR:[-.424,.08,-.153], footR:[0,-21,0],
    head:[-1,11,1], chest:[24,6,-6], lock:[0,0,0] }],
  [.598,{ move:[.246,-.179,-.028], ankleR:[-.174,.166,-.11], footR:[15,-14,0],
    poleR:[-.212,.39,.85], chest:[22,-2,-6], head:[-3,0,0], lock:[.43,0,.055] }],
  [.689,{ ankleR:[.029,.08,-.135], footR:[0,-11,0], root:[0,2,0], move:[.279,-.154,.004],
    chest:[15,4,-11], head:[-2,8,-3], ...sight }],
  [.782,{ move:[.325,-.113,.018], root:[0,0,-7], chest:[9,7,-28], head:[0,11,-12] }],
  [.889,{ move:[.327,-.119,.023], chest:[10,-6,-29], head:[4,-18,-10] }],
  [1,{ move:[.301,-.145,.015], chest:[14,1,-17], head:[1,4,-6], root:[0,1,-3] }],
])

// Palm paths on the device itself: release, inspect, work the focus wheel
// in two short strokes, reseat the eyecups and regrip the left barrel.
const refocus = observe([
  [0,{ ...stance, ...sight, head:[0,-16,0], chest:[8,-9,0], palm:[span,0,0] }],
  [.114,{ ...sight, head:[2,-15,8], chest:[9,-9,3], move:[-.024,-.061,.013], palm:[span,0,0], elbow:0 }],
  [.222,{ carry:[-.123,.166,.39], tilt:[22,1,12], lock:[0,0,0], head:[26,-9,-7],
    chest:[8,-3,-1], move:[-.017,-.084,-.021], palm:[.172,.044,.022], elbow:23 }],
  [.341,{ carry:[-.097,.192,.383], tilt:[39,8,-16], head:[32,0,4], chest:[15,2,-4],
    root:[0,4,0], move:[.036,-.106,.013], palm:[.131,.133,.035], elbow:32 }],
  [.428,{ palm:[.083,.114,-.022], tilt:[19,6,-5], carry:[-.112,.21,.364], elbow:91,
    head:[26,2,2], chest:[11,1,0] }],
  [.508,{ palm:[.084,.112,.035], tilt:[24,8,9], head:[25,3,-3], elbow:108 }],
  [.603,{ palm:[.1,.136,.021], tilt:[8,6,5], head:[9,3,1], lock:[.34,0,.032], elbow:79,
    move:[.01,-.062,.028], chest:[6,2,1] }],
  [.723,{ ...sight, head:[-2,6,-2], chest:[9,5,0], palm:[.087,.11,-.012], elbow:99 }],
  [.805,{ head:[0,5,0], palm:[.081,.11,.034], move:[.026,-.064,.015], elbow:104 }],
  [.863,{ palm:[.133,.117,.031], head:[1,5,0], elbow:63 }],
  [.947,{ palm:[span,0,0], head:[1,6,0], chest:[9,6,0], elbow:0 }],
  [1,{ head:[-3,9,-1], chest:[8,7,1], move:[.032,-.061,.02] }],
])

const scout:Motion[] = [
  clip('scout','none','scout-raise','쌍안경 들기','Raise Binoculars',2.08,false,raise,
    [[.127,'발견'],[.387,'양손 파지'],[.641,'접안'],[.91,'확인']],['쌍안경','정찰','준비'],{yaw:-35}),
  clip('scout','none','scout-sweep','수평선 수색','Horizon Sweep',5.64,true,sweep,
    [[.116,'우측 확인'],[.346,'중앙 탐색'],[.59,'좌측 확인'],[.902,'재탐색']],['쌍안경','수색','경계'],{yaw:-22}),
  clip('scout','none','scout-range','무릎 꿇고 거리 측정','Kneeling Range Check',2.83,false,range,
    [[.126,'중심 이동'],[.476,'무릎 고정'],[.781,'거리 측정'],[.911,'확인']],['쌍안경','거리','무릎'],{yaw:-52,pitch:11}),
  clip('scout','none','scout-sky','공중 표적 추적','Aircraft Tracking',3.12,false,sky,
    [[.132,'포착'],[.36,'뒷발 지지'],[.51,'상공 통과'],[.911,'추적']],['쌍안경','하늘','추적'],{yaw:-62,pitch:13}),
  clip('scout','none','scout-mark','목표 방향 전달','Indicate Bearing',2.46,false,mark,
    [[.122,'표적 확인'],[.422,'방향 지시'],[.639,'동료 확인'],[.812,'다시 지시']],['쌍안경','지시','수신호'],{yaw:-42}),
  clip('scout','none','scout-hide','발각 회피','Break Observation',2.17,false,hide,
    [[.107,'위험 감지'],[.388,'몸 숨기기'],[.692,'주변 확인'],[.883,'재엄폐']],['쌍안경','은폐','회피'],{yaw:52,pitch:13}),
  clip('scout','none','scout-perimeter','관측점 이동','Shift Observation Post',2.59,false,perimeter,
    [[.122,'측면 확인'],[.36,'앞발 착지'],[.689,'접안'],[.889,'기울여 관측']],['쌍안경','이동','정찰'],{yaw:29,pitch:11,focus:[.1,.91,0]}),
  clip('scout','none','scout-refocus','쌍안경 초점 조절','Adjust Binocular Focus',3.18,false,refocus,
    [[.222,'렌즈 확인'],[.428,'조절 휠 잡기'],[.508,'초점 조절'],[.805,'미세 조정']],['쌍안경','조작','초점'],{yaw:-28,pitch:16}),
]

export default scout
