import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Pose, V } from '../types'
import { clip, hold } from './common'

// Design the pelvis path in world metres, the grip in chest space, and the
// muzzle and gaze in world angles. This lets a sight picture stay level while
// the hips drop, the torso rolls around a corner or a foot leaves the ground.
interface Key {
  hip?: V
  turn?: number
  torso?: V
  eye?: V
  gun?: V
  hand?: V
  free?: V
  release?: number
}

type Keys = [number, Key][]
type Marker = [number, string]
type Shot = [at:number, power:number]
const zero: V = [0, 0, 0]
const pivot: V = [-.024, .18, .565]
// Align the pistol sight (90 mm above grip) with the right goggle lens.
const sight: V = [-.027, .371, .53]
const compressed: V = [-.047, .087, .338]
const brace: Key = {
  hip:[.012,-.104,.028], turn:-10, torso:[10,0,0], eye:[4,0,-4],
  gun:[0,0,0], hand:sight,
}
const low: Key = {
  hip:[-.014,-.079,-.011], turn:-10, torso:[7,-5,-1], eye:[1,0,0],
  gun:[31,-5,-5], hand:compressed,
}
const base: Pose = {
  ankleL:[.198,.08,.163], ankleR:[-.216,.08,-.16],
  footL:[0,6,0], footR:[0,-22,0],
  poleL:[.31,.43,.76], poleR:[-.44,.43,.66],
}
const q = (v: V) => new Quaternion().setFromEuler(new Euler(rad(v[0]),rad(v[1]),rad(v[2]),'YXZ'))
const angles = (r: Quaternion): V => {
  const a = new Euler().setFromQuaternion(r,'YXZ')
  return [a.x*180/Math.PI,a.y*180/Math.PI,a.z*180/Math.PI]
}

function body(keys: Keys) {
  // Temporary channels here carry only continuous authoring controls. Solve
  // the elbow chains after interpolation to keep both hands on a single grip.
  return track(keys.map(([t,k]):[number,Pose] => [t,{
    move:k.hip, root:k.turn == null ? undefined : [0,k.turn,0],
    chest:k.torso, head:k.eye, gripR:k.gun, handR:k.hand, handL:k.free,
    gripL:k.release == null ? undefined : [k.release,0,0],
  }]))
}

function ease(t:number) {
  const u=clamp(t)
  return u*u*(3-2*u)
}

function pulse(elapsed:number, rise:number, settle:number) {
  return ease(elapsed<rise ? elapsed/rise : (settle-elapsed)/(settle-rise))
}

function perform(duration:number, keys:Keys, shots:Shot[], layer?:(p:Pose,t:number)=>void) {
  const read = body(keys)
  return (t:number) => {
    const p: Pose = {...base,...read(t)}
    layer?.(p,t)
    const hand=p.handR!, gun=p.gripR!
    for (const [at, power] of shots) {
      const elapsed=(t-at)*duration
      // Wrist kick leads elbow compression, then the shoulder absorbs it.
      const snap=power*(pulse(elapsed,.048,.185)-.115*pulse(elapsed-.15,.045,.115))
      const push=power*pulse(elapsed,.075,.235)
      const catchUp=power*pulse(elapsed,.092,.27)
      gun[0]-=14*snap
      gun[1]-=1.75*snap
      gun[2]-=3*snap
      hand[1]+=.032*snap
      hand[2]-=.052*push
      p.chest![0]-=2.6*catchUp
      p.chest![1]-=1.1*catchUp
      p.move![2]-=.017*catchUp
      p.head![0]-=1.4*catchUp
    }
    const torso=q(p.chest!)
    const half=angles(new Quaternion().slerp(q(p.root!).invert().multiply(torso),.5))
    const neck=angles(new Quaternion().slerp(torso.clone().invert().multiply(q(p.head!)),.5))
    const relative=torso.invert().multiply(q(gun))
    // Optional support hand leaves its two-handed pose continuously.
    let support:V|undefined
    if (p.handL && p.gripL) {
      support=new Vector3(.043,-.012,.018).applyQuaternion(relative)
        .add(new Vector3(...hand)).lerp(new Vector3(...p.handL),p.gripL[0]).toArray()
    }
    const offset:V=[hand[0]-pivot[0], hand[1]-pivot[1], hand[2]-pivot[2]]
    p.spine=half; p.chest=[...half]
    p.neck=neck; p.head=[...neck]
    return hold(p,'pistol',angles(relative),offset,support)
  }
}

function pistol(slug:string, title:string, en:string, duration:number, loop:boolean,
  keys:Keys, markers:Marker[], tags:string[], yaw:number, shots:Shot[]=[],
  layer?:(p:Pose,t:number)=>void) {
  return clip('sidearm','pistol','sidearm-'+slug,title,en,duration,loop,
    perform(duration,keys,shots,layer),markers,['권총',...tags],{
      yaw, cues:shots.map(([at,power])=>({
        at,end:at+.085/duration,kind:'spark',anchor:'tipR',color:'#ffe19a',scale:.48*power,
      })),
    })
}

const lookout = pistol('lookout','권총 경계','Low Ready Watch',4.8,true,[
  [0,low],
  [.085,{ eye:[-3,39,-4] }],
  [.19,{ hip:[.05,-.092,.016],torso:[9,17,-4],gun:[22,20,-9], hand:[-.024,.145,.396] }],
  [.25,{ eye:[0,31,-1] }],
  [.38,{ eye:[3,-8,1], torso:[8,5,-2] }],
  [.47,{ hip:[-.01,-.077,-.008],gun:[34,-4,-3], hand:[-.04,.068,.33] }],
  [.57,{ eye:[-2,-51,4] }],
  [.68,{ hip:[-.059,-.099,-.022], torso:[6,-30,4], gun:[19,-35,6], hand:[-.04,.155,.407] }],
  [.74,{ eye:[1,-38,3] }],
  [.88,{ eye:[1,1,0],torso:[8,-8,0] }],
  [1,low],
], [[0,'낮은 준비'],[.085,'왼쪽 확인'],[.57,'오른쪽 확인'],[.88,'정면 복귀']],
['대기','주변 확인','호흡'],-40,[],(p,t)=>{
  p.move![1]+=.008*wave(t*2)
  p.chest![0]-=.85*wave(t*2)
  p.handR![1]+=.012*wave(t*2)
})

const draw = pistol('draw','권총 뽑아 쏘기','Quick Draw',1.52,false,[
  [0,{ hip:[-.045,-.068,-.013],turn:-19,torso:[3,-16,2],eye:[0,-14,0],
    gun:[81,-12,-8],hand:[-.272,-.277,.055],free:[.246,-.333,.13],release:1 }],
  [.09,{eye:[3,0,-3],hip:[-.057,-.101,-.028],hand:[-.277,-.268,.052]}],
  [.19,{torso:[7,-22,6],hand:[-.28,-.054,.083],gun:[64,-21,0],free:[.08,.041,.214]}],
  [.275,{hip:[-.021,-.128,-.022],turn:-14,torso:[8,-11,4],hand:[-.164,.074,.279],
    gun:[11,-6,-8],free:[.041,.067,.253],release:1}],
  [.367,{hand:[-.053,.185,.356],gun:[4,-1,-5],torso:[12,-2,1],release:0}],
  [.495,{...brace, hand:[-.021,.389,.534]}],
  [.54,brace],
  [.82,{...brace,hip:[.019,-.116,.023],gun:[2,1,-2]}],
  [1,{...low,eye:[2,0,-1],gun:[21,0,-4],hand:[-.044,.14,.381]}],
], [[0,'허리 대기'],[.19,'뽑기'],[.367,'양손 결합'],[.54,'사격'],[.82,'확인']],
['속사','퀵 드로','단발'],-74,[[.54,1.05]])

const pair = pistol('pair','권총 2연사','Controlled Pair',1.23,false,[
  [0,{...low,gun:[17,-3,-6],hand:[-.043,.165,.405]}],
  [.13,{hip:[.025,-.133,.034],torso:[13,1,0],eye:[3,0,-3],gun:[-2,0,-1],hand:[-.026,.376,.494]}],
  [.245,brace],
  [.42,{hip:[.014,-.108,.037],torso:[11,0,0],gun:[-.35,.1,0]}],
  [.48,{gun:zero,hand:[-.026,.379,.529]}],
  [.78,{...brace,eye:[4,2,-2],gun:[1,0,-2]}],
  [1,{...low,gun:[12,1,-4],hand:[-.031,.211,.442]}],
], [[0,'준비'],[.245,'첫 발'],[.48,'두 번째 발'],[.78,'조준 유지']],
['양손','더블 탭','반동'],-47,[[.245,.93],[.48,1.12]])

const swap = pistol('reload','권총 재장전','Magazine Change',2.38,false,[
  [0,{...brace,release:0}],
  [.09,{hip:[-.033,-.087,-.024],torso:[7,-11,4],eye:[12,-8,-5],hand:[-.042,.263,.362],
    gun:[-15,6,23],release:0}],
  [.165,{hand:[-.055,.226,.32],gun:[-27,7,42],eye:[21,-8,-6],release:1,
    free:[.035,.128,.34]}],
  [.224,{hand:[-.053,.253,.321],gun:[-30,10,48],free:[.125,.041,.328]}],
  [.324,{free:[.191,-.182,.204],hip:[.025,-.105,-.027],turn:-4,torso:[12,-3,-6],eye:[33,16,-6]}],
  [.37,{free:[.168,-.213,.174],hand:[-.022,.24,.315],gun:[-24,12,47]}],
  [.444,{free:[.14,-.038,.277],eye:[15,-5,-2]}],
  [.53,{free:[.051,.125,.353],hand:[-.054,.243,.338],gun:[-17,4,39],
    torso:[8,-9,0],hip:[-.025,-.095,-.017]}],
  [.562,{free:[.016,.193,.363],hand:[-.054,.266,.335],gun:[-19,3,36]}],
  [.62,{free:[.081,.197,.356],eye:[9,0,-2],gun:[-9,2,13],hand:[-.026,.237,.331]}],
  [.683,{free:[.02,.318,.342],hand:[-.021,.232,.334],gun:[0,1,-10],torso:[9,-8,-4]}],
  [.731,{free:[.014,.316,.274],hand:[-.021,.233,.365],gun:[-2,0,-13]}],
  [.77,{free:[.085,.311,.247],eye:[4,0,-3],hand:[-.022,.24,.386],gun:[2,0,-6]}],
  [.808,{free:[.083,.193,.343],release:1}],
  [.87,{release:0,hand:[-.024,.278,.429],turn:-10,torso:[11,0,0],gun:zero}],
  [.965,{...brace,hand:[-.026,.392,.532]}],
  [1,brace],
], [[0,'확인'],[.165,'탄창 분리'],[.37,'탄창 꺼내기'],[.562,'삽입'],[.731,'슬라이드 후퇴'],[.965,'조준']],
['장전','탄창 교체','슬라이드'],35)

const wall:Key = {
  hip:[.072,-.132,-.043],turn:-21,torso:[9,-25,-6],eye:[2,-6,-1],
  gun:[-46,-3,-19], hand:[-.042,.133,.327],
}
const peek = pistol('peek','오른쪽 엄폐 사격','Right Corner Peek',2.14,false,[
  [0,wall],
  [.13,{hip:[.038,-.188,-.059],eye:[5,-1,7],gun:[-31,1,-13],torso:[14,-19,-1]}],
  [.26,{hip:[-.13,-.26,-.036],turn:-10,torso:[14,-7,19],eye:[2,2,11],
    hand:[-.045,.222,.411],gun:[-5,0,9]}],
  [.37,{hip:[-.199,-.275,.004],torso:[10,0,25],eye:[3,0,14],hand:[-.005,.368,.509],gun:[0,0,18]}],
  [.48,{hip:[-.192,-.265,.023],torso:[10,0,23],eye:[4,0,15],hand:[-.002,.363,.507],gun:[0,0,16]}],
  [.63,{hip:[-.19,-.29,.014],eye:[5,0,15],gun:[3,0,13],hand:[-.007,.342,.501]}],
  [.73,{hip:[-.073,-.319,-.025],turn:-17,torso:[18,-7,12],gun:[-14,-2,-5],hand:[-.043,.151,.349]}],
  [.865,{hip:[.081,-.185,-.061],torso:[10,-29,-8],eye:[3,-9,-3],gun:[-51,-7,-22]}],
  [1,wall],
], [[0,'엄폐'],[.26,'내밀기'],[.37,'조준'],[.48,'사격'],[.73,'숙이기'],[1,'복귀']],
['기울이기','코너','회피'],-28,[[.48,1]])

const pivotShot = pistol('pivot','한 손 회전 사격','One-Hand Pivot',1.95,false,[
  [0,{...low,release:0}],
  [.11,{eye:[-2,-54,4],hip:[.025,-.133,-.036],torso:[9,-12,5],hand:[-.06,.144,.316]}],
  [.18,{eye:[2,-71,3],gun:[12,-44,-6],hand:[-.149,.185,.359],
    torso:[8,-19,4],release:1,free:[.051,.103,.241]}],
  [.31,{hip:[-.06,-.171,-.084],turn:-29,torso:[10,-41,1],eye:[3,-78,-5],
    hand:[-.292,.344,.49],gun:[-3,-76,-17],free:[.207,.044,.191]}],
  [.41,{hip:[-.095,-.154,-.093],turn:-34,torso:[9,-48,-2],hand:[-.328,.359,.559],
    gun:[0,-74,-12],eye:[3,-74,-4],free:[.304,-.012,.158]}],
  [.58,{hip:[-.085,-.164,-.098],turn:-31,torso:[9,-46,-2],hand:[-.324,.351,.566],
    gun:[1,-73,-14],free:[.319,.033,.156]}],
  [.684,{eye:[-1,-29,0],gun:[10,-64,-17],hand:[-.268,.238,.471]}],
  [.803,{hip:[.014,-.188,-.045],turn:-12,torso:[13,-16,3],eye:[2,6,0],
    gun:[21,-21,-4],hand:[-.115,.154,.308],free:[.04,.117,.249],release:1}],
  [.91,{release:0,gun:[24,-3,-2],hand:[-.036,.134,.351]}],
  [1,low],
], [[0,'경계'],[.11,'발견'],[.18,'손 분리'],[.41,'측면 사격'],[.684,'정면 확인'],[.91,'양손 복귀']],
['한 손','우회전','방향 전환'],13,[[.41,1.32]])

const retreat = pistol('retreat','권총 후퇴','Backpedal Aim',1.17,true,[
  [0,brace],[1,brace],
], [[0,'왼발 지지'],[.25,'오른발 이동'],[.5,'오른발 지지'],[.75,'왼발 이동']],
['후진','이동','조준 유지'],-59,[],(p,t)=>{
  const step=wave(t), bounce=wave(2*t,-.25)
  p.move=[.036*step,-.17+.023*bounce,-.04+.013*wave(2*t)]
  p.root=[0,-5-8*wave(t,.25),0]
  p.chest=[12-1.7*bounce,1.5*wave(t,.17),-2.8*step]
  p.head=[3+.75*wave(2*t),.45*step,-2]
  p.gripR=[.65*wave(2*t,.05),.85*wave(t,.17),-2.8*step]
  p.handR=[-.029-.011*step-.007*wave(t,.25),.389-.015*bounce-.009*wave(2*t),.51-.012*wave(2*t)]
  for (const side of ['L','R'] as const) {
    const sign=side==='L'?1:-1
    const phase=(t+(side==='L'?0:.5))%1
    // Constant forward belt speed while planted. A sine return matches the
    // same velocity at toe-off and landing, avoiding a catch at each reversal.
    const swing=clamp(2*phase-1)
    const lift=Math.sin(Math.PI*swing)**2
    const z=phase<=.5 ? -.164+.656*phase :
      .164-.328*swing+.656*Math.sin(2*Math.PI*swing)/(2*Math.PI)
    p['ankle'+side as 'ankleL'|'ankleR']=[sign*(.18+.03*lift),.08+.105*lift,z-.031]
    p['foot'+side as 'footL'|'footR']=[-14*lift,sign*9,0]
  }
})

const kneel:Key={
  hip:[-.011,-.443,-.065],turn:-12,torso:[11,0,-2],eye:[4,0,-4],
  hand:[-.03,.377,.52],gun:zero,
}
const kneeling = pistol('kneel','무릎쏴 전환','Drop to a Knee',2.26,false,[
  [0,low],
  [.115,{hip:[-.056,-.134,-.028],turn:-15,torso:[14,-9,3],eye:[7,0,-1],
    gun:[21,-3,-4],hand:[-.041,.132,.347]}],
  [.28,{hip:[.027,-.241,.028],torso:[21,-5,-5],hand:[-.018,.223,.389],gun:[14,0,-4]}],
  [.426,{hip:[-.011,-.443,-.065],torso:[22,-4,-3],eye:[6,0,-1],gun:[7,0,0],hand:[-.026,.289,.447]}],
  [.51,{...kneel,gun:[-2,0,0]}],
  [.62,kneel],
  [.8,{...kneel,torso:[13,1,-3],gun:[1,1,-2],eye:[3,2,-3]}],
  [1,kneel],
], [[0,'준비'],[.115,'체중 이동'],[.28,'발 딛기'],[.426,'무릎 착지'],[.62,'사격'],[1,'조준 유지']],
['한쪽 무릎','자세 전환','저자세'],-70,[[.62,.91]],(p,t)=>{
  const u=ease((t-.115)/.165)
  p.ankleL=[.198+.021*u,.08+.086*Math.sin(Math.PI*u),.163+.269*u]
  // The rear boot travels back only after the lead sole has landed. Set
  // the ankle relative to its toe so the bent boot touches the floor, too.
  const v=ease((t-.28)/.125)
  const pitch=82*v, yaw=-22+6*v
  const toe=new Vector3(0,-.08,.156).applyQuaternion(q([pitch,yaw,0]))
  p.footR=[pitch,yaw,0]
  p.ankleR=[-.216-.156*Math.sin(rad(22))-toe.x+.075*v,-toe.y+.063*Math.sin(Math.PI*v),
    -.16+.156*Math.cos(rad(22))-toe.z-.523*v]
  p.poleR=[-.44+.25*v,.43-.325*v,.66-.08*v]
})

export default [pair,lookout,draw,swap,peek,pivotShot,retreat,kneeling]
