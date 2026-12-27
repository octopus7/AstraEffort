import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { Batch, finishes } from '../weapons/forge'
import { clamp, rad, track, wave } from '../pose'
import type { Rig } from '../rig'
import type { Motion, Pose, V } from '../types'
import { clip } from './common'

const hands=['L','R'] as const
type Hand=typeof hands[number]
const sign=(side:Hand)=>side==='L'?1:-1

// One opaque, indexed mesh per hand. The centre of the rubber handle is the
// socket origin, the tip is at local +Z .450 m, the pommel at -.085 m.
function buildWand(){
  const body=new Batch(), lens=new Batch()
  const carbon=0x1b2226, rubber=0x303a40, rim=0x9caab1, brass=0xf2bb47
  const fire=0xff4206, orange=0xff6808, hot=0xff8f25, stripe=0xffdc89
  const paint=finishes([brass],[carbon,rubber],[fire,orange,hot,stripe])
  paint.material.name='Marshaller • ribbed grip and luminous diffuser'
  paint.material.emissiveMap!.name='Wand • amber bands'
  paint.material.roughnessMap!.name='Wand • finishes'
  body.turn([
    [-.085,0,carbon],[-.085,.019,carbon],[-.081,.023,rubber],[-.074,.023,rim],
    [-.071,.023,carbon],[-.067,.019,rubber],[.061,.019,carbon],
    [.066,.026,carbon],[.07,.034,brass],[.074,.034,carbon],[.078,.03,rubber],
    [.095,.03,rim],[.099,.03,carbon],[.104,.027,carbon],[.104,0,carbon],
  ],16)
  for(let i=0;i<11;i++){
    const z=-.063+.0115*i
    body.turn([[z,.019,carbon],[z+.001,.021,rubber],[z+.005,.021,carbon],[z+.006,.019,carbon]],12)
  }
  body.turn([[.42,.026,carbon],[.422,.029,rubber],[.433,.029,brass],[.436,.028,carbon],
    [.439,.024,carbon],[.439,0,carbon]],16)
  lens.turn([
    [.104,.026,fire],[.111,.027,orange],[.12,.027,hot],[.124,.027,orange],
    [.214,.027,orange],[.324,.027,fire],[.37,.027,orange],[.385,.027,stripe],
    [.393,.027,orange],[.402,.027,stripe],[.409,.027,orange],[.42,.026,orange],
  ],16)
  lens.turn([[.439,.022,orange],[.446,.018,hot],[.45,.011,stripe],[.45,0,stripe]],16)
  const mesh=body.mesh('signalWand',lens,paint)
  mesh.geometry.name='Marshaller • 535 mm wand'
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}

let wand:ReturnType<typeof buildWand>|undefined
export function equipSignals(rig:Rig):void {
  const template=wand??=buildWand()
  for(const side of hands){
    const grip=rig.bones[`grip${side}`], name='signalWand'+side
    if(grip.getObjectByName(name))continue
    const item=template.clone()
    item.name=name
    grip.add(item)
  }
}

// Each stroke is drawn relative to the shoulder line in chest space. Fist X
// and the zero of sweep both point outwards on the corresponding side.
// Positive sweep lifts the tip. Depth tilts it towards the viewer.
type Stroke=[out:number,rise:number,front:number,sweep:number,depth:number,swivel?:number]
type Key=[time:number,left:Stroke,right:Stroke,hip:V,torso:V,look:V,turn?:number]
type Sample=(t:number)=>Pose
type Marker=[number,string]
const down:Stroke=[.372,-.513,.186,-47,-33,26]
const idle:Key=[0,down,down,[0,-.059,0],[4,0,0],[-5,0,0]]
const endIdle:Key=[...idle]
endIdle[0]=1

const angles=(q:Quaternion):V=>{
  const e=new Euler().setFromQuaternion(q,'YXZ')
  return [e.x/rad(1),e.y/rad(1),e.z/rad(1)]
}
const zAxis=new Vector3(0,0,1), xAxis=new Vector3(1,0,0)
function direct(p:Pose,side:Hand){
  const s=sign(side)
  const [x,y,z]=p[`hand${side}`]!
  const [sweep,depth,swivel]=p[`grip${side}`]!.map(rad)
  const shaft=new Vector3(s*Math.cos(sweep)*Math.cos(depth),Math.sin(sweep)*Math.cos(depth),Math.sin(depth))
  const axis=new Vector3(s*(x-.205),y,z)
  const d=Math.min(.636,Math.max(.12,axis.length()))
  axis.normalize()

  // Parallel-transport the elbow plane from the forward reach. No fixed
  // up-vector singularity when the batons cross above the helmet.
  const bend=new Vector3(s*Math.sin(swivel),-Math.cos(swivel),0)
    .applyQuaternion(new Quaternion().setFromUnitVectors(zAxis,axis))
  // Estimate palm direction from the combined lower link, then take the
  // real 75 mm glove out before solving a 300 + 265 mm elbow chain. The
  // wrist leans across the handle instead of letting it pierce the sleeve.
  const reach=(.34**2+d*d-.30**2)/(.68*d)
  const aim=axis.clone().multiplyScalar(reach).addScaledVector(bend,-Math.sqrt(1-reach*reach))
  const flat=aim.clone().addScaledVector(shaft,-aim.dot(shaft)).normalize()
  const amount=Math.min(1,rad(38)/Math.max(.001,aim.angleTo(flat)))
  const palm=aim.clone().applyQuaternion(new Quaternion().slerp(new Quaternion().setFromUnitVectors(aim,flat),amount))
  const wrist=axis.clone().multiplyScalar(d).addScaledVector(palm,-.075)
  const len=Math.min(.564,Math.max(.049,wrist.length()))
  wrist.normalize()
  const across=wrist.clone().cross(bend).normalize()
  const cos=(.30**2+len*len-.265**2)/(.60*len)
  const up=wrist.clone().multiplyScalar(-cos).addScaledVector(across.clone().cross(wrist),-Math.sqrt(1-cos*cos))
  const upper=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across,up,across.clone().cross(up)))
  const flex=-Math.acos((len*len-.30**2-.265**2)/(.60*.265))
  const elbow=new Quaternion().setFromAxisAngle(xAxis,flex)
  const fore=upper.clone().multiply(elbow)
  const glove=new Quaternion().setFromUnitVectors(new Vector3(0,-1,0).applyQuaternion(fore),palm).multiply(fore)
  const local=shaft.clone().applyQuaternion(glove.clone().invert())

  // Distribute pronation between sleeve and glove. Keep the same angular
  // branch while travelling from the lowered carry to the inward sweep.
  const twist=Math.atan2(s*local.x,local.z)
  const roll=s*(twist<rad(-145)?twist+Math.PI*2:twist)
  const vertical=new Vector3(0,1,0)
  const sleeve=new Quaternion().setFromAxisAngle(vertical,roll*.58)
  glove.multiply(new Quaternion().setFromAxisAngle(vertical,roll))
  p[`upperArm${side}`]=angles(upper)
  p[`forearm${side}`]=angles(elbow.multiply(sleeve))
  p[`hand${side}`]=angles(fore.multiply(sleeve).invert().multiply(glove))
  p[`grip${side}`]=angles(new Quaternion().setFromUnitVectors(zAxis,shaft.applyQuaternion(glove.invert())))
}
function scaled(v:V,n:number):V{return [v[0]*n,v[1]*n,v[2]*n]}
function choreograph(keys:Key[],layer?:(p:Pose,t:number)=>void):Sample {
  const read=track(keys.map(([t,l,r,move,chest,head,turn=0])=>[t,{
    move,chest,head,root:[0,turn,0],
    handL:[l[0],l[1],l[2]],gripL:[l[3],l[4],l[5]??39],
    handR:[r[0],r[1],r[2]],gripR:[r[3],r[4],r[5]??39],
  }]))
  return t=>{
    const p=read(t)
    p.ankleL=[.207,.08,.054]
    p.ankleR=[-.207,.08,-.054]
    p.footL=[0,13,0]
    p.footR=[0,-13,0]
    layer?.(p,t)
    p.spine=scaled(p.chest!,.41)
    p.chest=scaled(p.chest!,.59)
    p.neck=scaled(p.head!,.4)
    p.head=scaled(p.head!,.6)
    for(const side of hands){
      const foot=p[`ankle${side}`]!
      p[`pole${side}`]=[foot[0]+.14*sign(side),.48,foot[2]+.8]
      direct(p,side)
    }
    return p
  }
}

function signal(slug:string,title:string,en:string,duration:number,loop:boolean,
  sample:Sample,markers:Marker[],tags:string[],yaw:number,focus:V=[0,1.06,0]):Motion {
  return clip('signals','none','signals-'+slug,title,en,duration,loop,sample,markers,
    ['유도봉','비행장',...tags],{yaw,focus,height:2.37})
}

// Fictional game gestures, built around contrasting silhouettes and timing.
const spool=signal('spool','엔진 시동','Engine Windup',1.62,true,choreograph([
  [0,[.733,-.148,.219,-12,-29],[.452,.286,.31,90,12],[.041,-.074,.011],[5,7,-3],[-12,19,2]],
  [1,[.733,-.148,.219,-12,-29],[.452,.286,.31,90,12],[.041,-.074,.011],[5,7,-3],[-12,19,2]],
],(p,t)=>{
  // One arm singles out the engine while the other describes a complete
  // orbit. The wrist leads the elbow a little through the upper quadrant.
  const a=2*Math.PI*t+.15*wave(t)
  p.handR=[.493+.16*Math.sin(a),.211+.205*Math.cos(a),.321-.049*Math.cos(a)]
  p.gripR=[90-28*wave(t,.055),-9-21*Math.cos(a),69+15*Math.cos(a)]
  p.handL![1]+=.04*wave(t,.28)
  p.gripL![0]+=7*wave(t,.2)
  p.move![0]+=.026*wave(t,-.11)
  p.move![1]+=.014*wave(t,.19)
  p.chest![2]+=3*wave(t,.14)
  p.head![1]+=11*wave(t,-.18)
}),[[0,'시동 요청'],[.25,'바깥 회전'],[.52,'감아 올리기'],[.79,'상단 복귀']],
['회전','활주로','시동'],14,[0,1.15,0])

const beckon:Key=[0,[.454,-.057,.555,42,21],[.463,-.074,.54,41,21],
  [0,-.099,.04],[11,0,0],[-16,0,0]]
const taxi=signal('taxi','전진 유도','Taxi Forward',1.56,true,choreograph([
  beckon,
  [.138,[.488,.082,.508,81,11],[.493,.05,.502,76,14],[.012,-.124,.068],[15,0,-1],[-18,-1,1]],
  [.306,[.452,.307,.354,111,-28],[.451,.278,.385,105,-25],[.019,-.061,.022],[4,2,-2],[-12,-4,1]],
  [.45,[.394,.279,.208,98,-47],[.412,.292,.225,102,-42],[.002,-.047,-.043],[-6,2,0],[-3,0,-1]],
  [.554,[.406,.204,.196,84,-44],[.388,.217,.194,89,-46],[-.016,-.061,-.049],[-4,-2,2],[-4,4,0]],
  [.739,[.553,.048,.295,40,-21],[.55,.067,.264,43,-24],[-.021,-.085,-.025],[3,-2,2],[-9,4,-1]],
  [.89,[.489,-.089,.483,32,15],[.491,-.102,.461,32,12],[-.01,-.104,.029],[10,0,1],[-15,1,0]],
  [1,beckon[1],beckon[2],beckon[3],beckon[4],beckon[5]],
]),[[0,'정면 지시'],[.306,'끌어오기'],[.45,'뒤로 싣기'],[.739,'다시 펴기']],
['지상 이동','전진','양손'],32,[0,1.13,.04])

function smooth(t:number) {
  const u=clamp(t)
  return u*u*(3-2*u)
}

const steer=signal('steer','우측 선회','Guide Right',2.73,false,choreograph([
  idle,
  [.087,[.389,-.377,.333,-18,-13],[.47,-.427,.149,-34,-19],
    [.069,-.115,.025],[8,-13,-4],[-12,-39,4],-5],
  [.218,[.428,.21,.376,85,-8,78],[.726,-.047,.22,-4,-22],
    [-.033,-.102,.002],[4,-21,5],[-12,-11,0],-17],
  [.331,[.365,.416,.277,112,-12,99],[.771,.048,.165,8,-29],
    [-.145,-.128,-.04],[3,-9,8],[-9,16,-4],-21],
  [.477,[.054,.051,.491,169,8,24],[.751,-.011,.206,1,-31],
    [-.224,-.163,.008],[10,-18,11],[-13,5,-5],-22],
  [.56,[.098,-.12,.428,161,2,29],[.742,-.036,.209,-4,-25],
    [-.238,-.144,.024],[11,-16,9],[-15,-4,-4],-20],
  [.693,[.425,.326,.31,97,-13,91],[.755,.035,.194,6,-27],
    [-.115,-.093,-.04],[3,-6,1],[-9,7,-1],-18],
  [.827,[.056,.079,.494,158,7,24],[.764,.008,.2,1,-24],
    [-.2,-.145,.009],[8,-13,9],[-12,-3,-4],-22],
  [.91,[.225,-.192,.334,62,17,36],[.687,-.174,.223,-16,-23],
    [-.18,-.124,.003],[7,-8,4],[-12,-7,-2],-18],
  [1,down,down,[-.139,-.092,-.039],[5,-5,1],[-8,-15,2],-14],
],(p,t)=>{
  const u=smooth((t-.092)/.182)
  p.ankleR=[-.207-.282*u,.08+.104*Math.sin(Math.PI*u),-.054-.114*u]
  p.footR=[0,-13-27*u,0]
}),[[0,'대기'],[.087,'방향 확인'],[.274,'옆으로 딛기'],[.477,'첫 유도'],[.827,'두 번째 유도'],[1,'봉 내리기']],
['선회','우측','유도'],-24)

const broad:Key=[0,[.784,.087,.146,7,-24],[.779,.095,.161,8,-23],
  [-.014,-.063,-.017],[1,2,-1],[-7,1,1]]
const slow=signal('slow','감속 유도','Ease Down',2.13,true,choreograph([
  broad,
  [.146,[.768,.048,.19,3,-16],[.775,.051,.188,4,-17],
    [.013,-.104,.021],[6,0,0],[-10,0,1]],
  [.367,[.619,-.263,.269,-24,-21],[.64,-.248,.255,-21,-17],
    [.047,-.228,-.034],[17,-4,-3],[-17,7,2]],
  [.505,[.486,-.423,.282,-41,-24],[.487,-.414,.288,-38,-21],
    [.038,-.292,-.094],[23,-5,-2],[-23,8,1]],
  [.621,[.506,-.407,.267,-38,-26],[.498,-.409,.274,-39,-26],
    [-.019,-.264,-.088],[18,1,2],[-19,1,-2]],
  [.817,[.702,-.125,.219,-8,-19],[.698,-.15,.21,-11,-20],
    [-.044,-.112,-.039],[6,4,1],[-11,-7,0]],
  [1,broad[1],broad[2],broad[3],broad[4],broad[5]],
]),[[0,'양팔 수평'],[.367,'천천히 내리기'],[.505,'낮게 유지'],[.817,'다시 들기']],
['감속','속도 조절','저자세'],12,[0,.91,0])

const hover=signal('hover','공중 대기','Hover Hold',3.26,false,choreograph([
  idle,
  [.096,[.445,-.313,.313,-6,4],[.351,-.466,.245,-34,-11],
    [.045,-.109,.003],[5,8,-2],[-34,16,0]],
  [.215,[.602,.201,.342,131,11],[.506,-.117,.386,73,13],
    [.032,-.061,-.031],[-5,6,-5],[-24,3,2]],
  [.31,[.493,.398,.293,168,7],[.591,-.106,.402,157,9],
    [.012,-.044,-.037],[-10,1,-6],[-24,-4,2]],
  [.432,[.563,.418,.277,181,6,62],[.552,.319,.355,173,5,60],
    [-.011,-.081,-.027],[-6,-2,-2],[-21,-2,1]],
  [.513,[.558,.376,.297,179,2,64],[.55,.408,.295,179,2,65],
    [-.023,-.088,-.021],[-5,-3,1],[-22,-3,-2]],
  [.637,[.549,.414,.284,180,3,66],[.555,.413,.284,180,3,66],
    [-.008,-.071,-.024],[-7,-1,0],[-23,1,0]],
  [.756,[.552,.407,.288,180,3,65],[.551,.406,.288,180,3,65],
    [.011,-.075,-.021],[-6,1,0],[-22,4,0]],
  [.872,[.601,.047,.292,98,9],[.59,.029,.306,96,11],
    [.006,-.104,.014],[3,2,1],[-19,0,-1]],
  endIdle,
]),[[0,'대기'],[.096,'위쪽 확인'],[.31,'높이 조절'],[.513,'수평 맞추기'],[.637,'유지'],[.872,'해제']],
['헬기','수평','정지 비행'],-12,[0,1.09,.07])

const cutoff=signal('cutoff','엔진 정지','Engine Cut',2.37,false,choreograph([
  idle,
  [.095,[.458,-.382,.24,-14,-18],[.37,-.265,.389,21,-4],
    [-.044,-.093,.008],[8,-9,4],[-14,-20,-1],-4],
  [.246,[.617,-.179,.173,-17,-29],[.557,.125,.365,93,-22],
    [-.079,-.084,-.02],[4,-18,1],[-11,-8,1],-8],
  [.327,[.603,-.232,.216,-35,-23],[.447,.047,.362,148,-9],
    [-.046,-.066,-.022],[1,-11,0],[-6,8,0],-5],
  [.485,[.55,-.296,.223,-39,-25],[-.138,.07,.454,176,-5,29],
    [.058,-.107,.043],[7,14,-6],[-12,-10,4],6],
  [.574,[.52,-.335,.253,-43,-26],[-.174,.031,.444,187,-7,26],
    [.077,-.132,.048],[9,19,-5],[-12,-19,3],7],
  [.68,[.529,-.31,.273,-41,-27],[-.086,-.043,.45,171,0,25],
    [.048,-.104,.022],[5,8,-2],[-9,-4,0],5],
  [.806,[.467,-.323,.263,-33,-31],[.254,-.234,.429,81,24],
    [-.021,-.093,.001],[10,-2,2],[-4,1,-1]],
  [.914,down,[.465,-.394,.228,-28,7],[-.014,-.071,-.015],[5,-4,2],[-9,11,1]],
  endIdle,
]),[[0,'준비'],[.246,'봉 세우기'],[.327,'멈춤 예고'],[.485,'가로 긋기'],[.574,'정지'],[.806,'회수']],
['시동 해제','수평 신호','정지'],19)

const clear=signal('clear','통로 확보','Lane Clear',2.91,false,choreograph([
  idle,
  [.086,[.37,-.232,.316,89,6],[.401,-.328,.31,73,8],
    [-.056,-.114,-.037],[11,9,3],[-14,36,-3],4],
  [.199,[.336,.253,.383,87,-11],[.341,.262,.399,92,-12],
    [-.067,-.081,.013],[4,7,2],[-10,21,-3],3],
  [.297,[.531,.448,.177,57,-13,82],[.506,.461,.175,59,-15,82],
    [.027,-.058,.015],[-4,0,-2],[-9,2,-1],4],
  [.433,[.768,.069,.216,24,-17],[.737,.026,.243,4,-18],
    [.212,-.136,.011],[7,9,-9],[-12,19,3],12],
  [.566,[.72,.199,.196,38,-19],[.39,-.391,.302,-34,-21],
    [.339,-.181,-.023],[11,17,-10],[-13,16,5],18],
  [.687,[.548,.403,.219,60,-18,74],[.11,-.218,.389,143,17,26],
    [.371,-.105,-.017],[3,15,-6],[-9,-6,3],16],
  [.782,[.574,.405,.192,53,-19,76],[-.073,-.1,.457,175,-10,29],
    [.332,-.077,.008],[1,22,-7],[-7,-28,5],21],
  [.886,[.606,.289,.218,43,-25],[-.042,-.135,.458,182,-9,26],
    [.336,-.093,.012],[7,19,-5],[-3,-19,3],19],
  [1,[.591,.338,.203,51,-19,62],[-.06,-.092,.449,173,-10,27],
    [.339,-.071,.006],[4,17,-5],[-12,6,2],19],
],(p,t)=>{
  const a=smooth((t-.159)/.209),b=smooth((t-.488)/.219)
  p.ankleL=[.207+.334*a,.08+.113*Math.sin(Math.PI*a),.054-.087*a]
  p.ankleR=[-.207+.334*b,.08+.092*Math.sin(Math.PI*b),-.054+.087*b]
  p.footL=[0,13+21*a,0]
  p.footR=[0,-13+23*b,0]
}),[[0,'대기'],[.086,'주변 점검'],[.297,'양팔 들기'],[.433,'통로 열기'],[.687,'비켜서기'],[.782,'통과 승인']],
['개방','출발 허가','옆걸음'],18,[.15,1.13,0])

const cross=signal('emergency','긴급 정지','Emergency Stop',1.96,false,choreograph([
  idle,
  [.08,[.451,-.431,.237,-23,-6],[.471,-.408,.254,-25,-2],
    [0,-.147,-.033],[14,0,0],[-22,0,0]],
  [.19,[.735,.032,.234,44,-11],[.711,.071,.315,51,1],
    [.006,-.086,.014],[3,1,-1],[-15,-2,1]],
  [.302,[.319,.47,.187,124,-4],[.29,.41,.358,122,4],
    [-.009,-.035,.016],[-5,-1,2],[-9,1,-1]],
  [.379,[.16,.414,.181,139,-7],[.164,.402,.363,139,5],
    [.008,-.062,.035],[3,0,0],[-13,0,0]],
  [.47,[.19,.443,.198,133,-5],[.191,.435,.355,134,5],
    [.008,-.049,.025],[-1,0,0],[-10,0,0]],
  [.608,[.624,.342,.184,65,-6],[.6,.324,.301,69,5],
    [-.017,-.119,-.026],[6,-2,1],[-14,5,0]],
  [.726,[.14,.416,.202,141,-6],[.145,.402,.352,140,6],
    [.004,-.079,.05],[6,1,0],[-15,-3,0]],
  [.783,[.174,.464,.195,129,-6],[.178,.438,.355,131,5],
    [.006,-.045,.027],[-3,1,0],[-9,0,0]],
  [.89,[.165,.445,.206,133,-6],[.169,.429,.366,134,5],
    [.003,-.054,.024],[0,0,0],[-12,4,0]],
  [1,[.165,.443,.205,134,-6],[.17,.428,.362,134,5],
    [-.007,-.052,.021],[0,0,0],[-11,-5,0]],
],(p,t)=>{
  const u=smooth((t-.08)/.207)
  for(const side of hands) p[`grip${side}`]![2]+=93*u
}),[[0,'감지'],[.19,'크게 펴기'],[.379,'첫 교차'],[.608,'다시 열기'],[.726,'재차 정지'],[1,'교차 유지']],
['긴급','교차','경고'],-8,[0,1.18,0])

const signals:Motion[]=[spool,taxi,steer,slow,hover,cutoff,clear,cross]
export default signals
