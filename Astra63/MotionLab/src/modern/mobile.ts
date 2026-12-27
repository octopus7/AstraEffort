import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, mix, rad, track, wave } from '../pose'
import type { Cue, Motion, Pose, V } from '../types'
import { clip, hold } from './common'

type Side = 'L'|'R'
type Frame = (t:number)=>Pose
type Marker = [number,string]
type Beat = [time:number, move:V, heading:number, torso:V, gaze:V, barrel:V, grip:V, aim?:number]
type Step = [time:number, x:number, z:number, yaw:number, lift?:number, pitch?:number]
const sides = ['L','R'] as const
const sign = (s:Side) => s==='L'?1:-1
const low:V = [-.04,.078,.337]
const close:V = [-.061,.162,.302]
const ready:V = [-.026,.324,.477]

// All headings in the score are absolute, including through a half turn.
// Temporary hand channels store grip position in the chest frame and the
// fraction of extension along the sight line before the arm IK is solved.
function score(...keys:Beat[]):Frame {
  return track(keys.map(([t,move,y,torso,gaze,barrel,grip,aim=0])=>[t,{
    move,root:[0,y,0],chest:torso,head:gaze,gripR:barrel,handR:grip,handL:[aim,0,0],
  }]))
}

// The listed footprint is the flat boot position. Rock around whichever
// end of the actual 228 mm sole is in contact, even at an oblique bearing.
function plant(p:Pose, side:Side, x:number,z:number,yaw:number,lift=0,pitch=0) {
  const a=rad(pitch), h=rad(yaw), edge=pitch<0?-.072:.156
  const shift=.08*Math.sin(a)+edge*(1-Math.cos(a))
  p[`ankle${side}`]=[
    x+shift*Math.sin(h),lift+.08*Math.cos(a)+edge*Math.sin(a),z+shift*Math.cos(h),
  ]
  p[`foot${side}`]=[pitch,yaw,0]
}

function steps(...keys:Step[]) {
  const path=track(keys.map(([t,x,z,yaw,lift=0,pitch=0])=>[t,{
    move:[x,lift,z], root:[pitch,yaw,0],
  }]))
  return (p:Pose,side:Side,t:number)=>{
    const f=path(t), [x,y,z]=f.move!, [pitch,yaw]=f.root!
    plant(p,side,x,z,yaw,y,pitch)
  }
}

function sequence(body:Frame,left:ReturnType<typeof steps>,right:ReturnType<typeof steps>):Frame {
  return t=>{
    const p=body(t)
    left(p,'L',t)
    right(p,'R',t)
    return p
  }
}

const rotation=([x,y,z]:V)=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
function euler(q:Quaternion):V {
  const a=new Euler().setFromQuaternion(q,'YXZ')
  return [a.x/rad(1),a.y/rad(1),a.z/rad(1)]
}
function pulse(s:number,peak:number,end:number){
  const u=clamp(s<peak?s/peak:(end-s)/(end-peak))
  return u*u*(3-2*u)
}

// Aim each knee between the planted toe and the leading hip.
function knee(p:Pose, side:Side):V {
  const [x,,z]=p.move!
  const a=rad(.51*p.root![1]+.49*p[`foot${side}`]![1]+11*sign(side))
  return [x+.83*Math.sin(a),.41,z+.83*Math.cos(a)]
}

function resolve(p:Pose,elapsed:number) {
  p.poleL=knee(p,'L')
  p.poleR??=knee(p,'R')
  const kick=pulse(elapsed,.047,.196)-.11*pulse(elapsed-.15,.06,.131)
  const absorb=pulse(elapsed,.078,.262)
  const torso=p.chest!, gaze=p.head!, barrel=p.gripR!
  torso[0]-=2.1*absorb
  gaze[0]-=1.9*absorb
  const chest=rotation(torso), local=chest.clone().invert()
  const spine=new Quaternion().slerp(rotation(p.root!).invert().multiply(chest),.5)
  const face=local.clone().multiply(rotation(gaze))
  const neck=new Quaternion().slerp(face,.5)
  const relative=local.multiply(rotation(barrel))
  const aim=p.handL![0], goal=new Vector3(...p.handR!)
  if(aim>0){
    // Follow the right lens through changes of shoulder pitch and neck yaw.
    const line=new Vector3(-.032,.025,.135).applyQuaternion(face)
      .add(new Vector3(0,.09,0).applyQuaternion(neck))
      .add(new Vector3(0,.26,0))
      .add(new Vector3(0,-.09,.378).applyQuaternion(relative))
    goal.lerp(line,aim)
  }
  goal.y+=.034*kick
  goal.z-=.047*absorb
  relative.multiply(rotation([-15*kick,-2*kick,-3*kick]))
  p.spine=euler(spine)
  p.chest=[...p.spine]
  p.neck=euler(neck)
  p.head=[...p.neck]
  return hold(p,'pistol',euler(relative),[goal.x+.024,goal.y-.18,goal.z-.565])
}

function mobile(slug:string, title:string, en:string, duration:number, loop:boolean,
  frame:Frame, markers:Marker[], tags:string[], yaw:number, shot?:number, cues:Cue[]=[]){
  if(shot!==undefined)cues.push({
    at:shot,end:shot+.086/duration,kind:'spark',anchor:'tipR',scale:.5,color:'#ffda94',
  })
  return clip('mobile','pistol','mobile-'+slug,title,en,duration,loop,
    t=>resolve(frame(t),shot===undefined?-1:(t-shot)*duration),markers,['권총','이동',...tags],
    {yaw,cues,height:2.24})
}

// Forward cycle. The sole travels backwards at 2.2 m/s during its contact
// interval. During flight swing velocity returns smoothly to belt speed.
const jogTime=.82, speed=2.2, duty=.397
const jogFoot=track([
  [0,{move:[-6,0,0]}],[.072,{move:[0,0,0]}],[.242,{move:[0,0,0]}],
  [duty,{move:[32,0,0]}],[.54,{move:[63,.149,.021]}],
  [.655,{move:[44,.185,.028]}],[.79,{move:[7,.138,.021]}],
  [.925,{move:[-9,.044,.005]}],[1,{move:[-6,0,0]}],
])
function jogFrame(t:number):Pose {
  const weight=wave(2*t,-.13), sway=wave(t,.038), turn=wave(t,.238)
  const p:Pose={
    move:[.038*sway,-.116-.037*weight,.012*wave(2*t,.25)],
    root:[0,-9*turn,0], chest:[16+2*weight,7*turn,-4*sway],
    head:[3+.94*wave(2*t),-1.8*turn,-1.1*sway],
    gripR:[16+4*wave(2*t,-.075),3*turn,-12-6*sway],
    handR:[-.047-.043*turn,.175-.018*weight,.344+.021*wave(2*t)],handL:[0,0,0],
  }
  for(const side of sides){
    const s=sign(side), phase=(t+(s===1?0:.5))%1
    const u=clamp((phase-duty)/(1-duty))
    const [pitch,lift,out]=jogFoot(phase).move!
    const z=.295+speed*jogTime*(u*u*(3-2*u)-phase)
    plant(p,side,s*(.11+out),z,s*5,lift,pitch)
  }
  return p
}
const jog=mobile('jog','권총 구보','Pistol Jog',jogTime,true,jogFrame,
  [[0,'왼발 착지'],[.2,'체중 흡수'],[duty,'발 구르기'],[.5,'오른발 착지'],[.7,'무릎 전진']],
  ['달리기','전진','2.2 m/s'],-67)

// A deliberate heel slide, not planted braking steps. During the skid both
// feet travel with the hips. The trailing boot bites first to end the slide.
const skid=sequence(
  score(
    [0,[.015,-.122,-1.13],-7,[21,3,-3],[3,0,0],[18,5,-14],low],
    [.114,[-.051,-.207,-.789],4,[17,-6,2],[2,0,-1],[22,-4,-7],close],
    [.237,[-.056,-.472,-.402],-20,[-4,-9,9],[0,2,4],[0,0,-10],[-.03,.202,.354]],
    [.367,[-.019,-.8465,-.035],-27,[-27,-9,12],[0,0,5],[-8,0,-12],ready,.58],
    [.53,[-.02,-.8465,.346],-24,[-22,-6,8],[3,0,1],[2,0,-9],ready,.93],
    [.655,[-.014,-.8465,.52],-20,[-11,0,3],[4,0,-2],[0,0,-5],ready,1],
    [.735,[-.012,-.8465,.54],-19,[-13,0,3],[3,0,-2],[0,0,-5],ready,1],
    [.84,[-.016,-.8465,.547],-18,[-14,0,5],[3,0,-2],[0,0,-4],ready,1],
    [1,[-.008,-.8465,.548],-18,[-5,0,1],[4,0,-3],[3,0,-5],ready,.88],
  ),
  steps([0,.13,-1.31,7,.09,35],[.11,.157,-.599,8,.162,2],[.207,.194,.12,9,.031,-19],
    [.256,.209,.443,10,0,-31],[.37,.218,.898,10,0,-37],[.53,.223,1.267,9,0,-32],
    [.667,.228,1.414,10,0,-24],[1,.228,1.414,10,0,-13]),
  steps([0,-.132,-.897,-3,0,-6],[.071,-.132,-.897,-3],[.165,-.132,-.897,-3,0,26],
    [.243,-.241,-.359,-24,.112,15],[.338,-.312,.051,-35],[.53,-.311,.562,-32],
    [.635,-.301,.749,-31],[1,-.301,.749,-31]),
)
const slide=mobile('slide','슬라이딩 사격','Slide and Fire',1.65,false,t=>{
  const p=skid(t)
  // Open the trailing knee around the outside of the elbow on descent.
  const u=clamp((t-.145)/.176)
  const open=new Vector3(p.move![0]-.758,.54,p.move![2]+.338)
  p.poleR=new Vector3(...knee(p,'R')).lerp(open,u*u*(3-2*u)).toArray()
  return p
},[[0,'진입'],[.155,'다리 뻗기'],[.256,'미끄러지기'],[.635,'제동'],[.735,'사격'],[1,'정지']],
['슬라이드','저자세','급정지'],-47,.735,[
  {at:.256,end:.62,kind:'dust',anchor:'footL',scale:.46},
  {at:.47,end:.73,kind:'dust',anchor:'footR',scale:.33},
])

const crossover=mobile('crossover','교차 보폭','Lateral Crossover',1.32,false,sequence(
  score(
    [0,[.5,-.104,0],-8,[9,0,0],[4,0,-3],[0,0,-3],ready,1],
    [.14,[.403,-.195,-.041],-21,[14,-12,13],[2,-24,4],[7,-14,-7],ready,.5],
    [.302,[.232,-.128,-.035],-48,[12,-24,7],[1,-18,1],[11,-19,-15],[-.055,.207,.387]],
    [.433,[.018,-.192,-.017],-58,[17,-18,4],[4,-4,0],[4,-9,-7],ready,.57],
    [.582,[-.191,-.122,.008],-48,[11,-9,-4],[3,0,-3],[0,0,-5],ready,.94],
    [.744,[-.417,-.209,.025],-19,[17,3,-12],[3,0,-5],[1,0,-3],ready,1],
    [.88,[-.521,-.169,.032],-7,[13,5,-6],[4,0,-4],[0,0,-3],ready,1],
    [1,[-.498,-.133,.024],-9,[10,0,-1],[4,0,-3],[0,0,-3],ready,1],
  ),
  steps([0,.668,.13,6],[.105,.668,.13,6],[.18,.668,.13,6,0,23],
    [.285,.337,.296,-23,.137,14],[.395,-.033,.216,-43,.03,-7],[.433,-.051,.202,-42],
    [.751,-.051,.202,-42],[.851,-.203,.241,-11,.074,8],[.935,-.332,.185,6]),
  steps([0,.317,-.147,-12],[.396,.317,-.147,-12],[.458,.317,-.147,-12,0,23],
    [.585,-.214,-.266,-50,.149,32],[.699,-.648,-.135,-20,0,-8],[.744,-.648,-.135,-20]),
),[[0,'조준'],[.18,'오른쪽 밀기'],[.433,'발 교차'],[.699,'보폭 열기'],[.935,'균형 회복']],
['횡이동','교차걸음','오른쪽'],11)

// The last half-stride is sampled directly from the jog cycle, translated
// along the run. At t=1 the local stance can flow into the next jog contact.
const pushOff=sequence(
  score(
    [0,[.025,-.108,-.834],-13,[6,-11,1],[0,-12,2],[-41,-3,-23],close],
    [.114,[-.036,-.184,-.882],-17,[15,-9,-3],[3,0,-2],[-28,7,-19],[-.065,.118,.277]],
    [.205,[.034,-.247,-.748],-10,[32,-2,-7],[5,0,-4],[4,6,-11],[-.042,.082,.28]],
    [.317,[.059,-.17,-.593],5,[36,-9,-2],[6,1,-2],[22,-5,-8],[-.067,.113,.308]],
    [.45,[-.046,-.152,-.406],11,[24,-12,4],[4,0,0],[12,-4,-3],[-.026,.169,.337]],
    [.536,[-.039,-.191,-.254],4,[27,-6,7],[4,0,2],[21,0,-11],[-.035,.12,.345]],
    [.657,[.012,-.099,.17],-9,[17,5,-1],[3,0,0],[16,3,-12],[-.064,.166,.352]],
  ),
  steps([0,.179,-.676,6],[.335,.179,-.676,6],[.442,.179,-.676,6,0,40],
    [.518,.149,-.374,4,.174,51],[.599,.117,.243,4,.081,-3],[.657,.11,.465,5,0,-6]),
  steps([0,-.161,-1.023,-18],[.147,-.161,-1.023,-18],[.219,-.161,-1.023,-18,0,31],
    [.3,-.141,-.601,-4,.173,33],[.407,-.113,-.164,-4,0,-5],[.454,-.113,-.164,-4],
    [.534,-.113,-.164,-4],[.601,-.113,-.164,-4,0,27],[.657,-.131,-.288,-5,.115,55]),
)
const launch=mobile('launch','권총 질주 출발','Guard to Run',1.2,false,t=>{
  if(t<=.555)return pushOff(t)
  const dt=(t-1)*1.2
  const run=jogFrame(1+dt/jogTime)
  const distance=1.072+dt*speed
  run.move![2]+=distance
  for(const side of sides)run[`ankle${side}`]![2]+=distance
  const u=clamp((t-.555)/.1)
  return u===1?run:mix(pushOff(t),run,u*u*(3-2*u))
},[[0,'밀착 대기'],[.114,'무게 싣기'],[.219,'출발'],[.407,'첫발 착지'],[.658,'가속'],[1,'구보 연결']],
['가속','달리기','출발'],35)

const turn=mobile('turnaround','뒤돌아 사격','About Face Shot',1.76,false,sequence(
  score(
    [0,[.014,-.089,.021],-7,[8,-1,0],[1,0,0],[27,-1,-4],low],
    [.092,[.065,-.129,.046],-11,[10,-23,2],[1,-65,4],[24,-12,-7],close],
    [.207,[.092,-.175,.076],-36,[15,-74,7],[3,-128,4],[1,-66,-20],[-.068,.128,.299]],
    [.319,[.047,-.142,-.034],-65,[9,-106,4],[2,-153,-3],[-13,-109,-24],close],
    [.444,[.011,-.173,-.121],-99,[14,-137,-5],[3,-174,-6],[-3,-146,-14],[-.056,.211,.326]],
    [.567,[-.063,-.135,-.089],-135,[8,-166,-3],[1,-182,-5],[5,-175,-7],ready,.51],
    [.687,[-.109,-.185,-.047],-169,[17,-185,-6],[4,-180,-4],[-1,-182,-8],ready,.94],
    [.784,[.007,-.126,-.044],-187,[10,-180,0],[4,-180,-3],[0,-180,-3],ready,1],
    [.823,[.008,-.126,-.044],-187,[10,-180,0],[4,-180,-3],[0,-180,-3],ready,1],
    [1,[.005,-.111,-.038],-188,[9,-180,0],[4,-180,-3],[1,-180,-3],ready,.97],
  ),
  steps([0,.162,.14,8],[.257,.162,.14,8],[.331,.162,.14,8,0,22],
    [.431,-.027,.332,-55,.162,22],[.513,-.229,.153,-126,.123,5],
    [.606,-.203,-.139,-171,0,-6],[.652,-.203,-.139,-171]),
  steps([0,-.16,-.154,-14],[.095,-.16,-.154,-14],[.177,-.232,-.222,-39,.115,19],
    [.261,-.03,-.307,-91,.065,-2],[.309,.139,-.304,-124],
    [.578,.139,-.304,-124],[.624,.139,-.304,-124,0,18],
    [.687,.302,-.078,-159,.132,15],[.755,.185,.143,-195],[1,.185,.143,-195]),
),[[0,'전방 확인'],[.092,'뒤쪽 감지'],[.309,'오른발 회전'],[.606,'왼발 고정'],[.755,'정렬'],[.823,'사격']],
['반전','180도','회전'],-148,.823)

const withdraw=mobile('withdraw','측면 이탈','Flank Breakaway',1.84,false,sequence(
  score(
    [0,[.617,-.122,.507],64,[10,79,0],[4,82,-3],[0,82,-3],ready,1],
    [.105,[.564,-.167,.564],54,[16,68,5],[2,33,1],[2,75,-6],ready,.65],
    [.216,[.4,-.142,.471],43,[11,55,-4],[1,4,-3],[11,55,-18],[-.03,.183,.33]],
    [.335,[.196,-.183,.298],23,[18,41,-9],[4,71,0],[19,45,-17],close],
    [.46,[-.034,-.107,.093],15,[9,51,3],[2,78,1],[5,61,-11],ready,.36],
    [.587,[-.234,-.18,-.137],20,[13,38,6],[2,44,6],[3,48,-9],ready,.71],
    [.70,[-.372,-.15,-.289],3,[16,11,0],[6,-2,-3],[17,13,-12],[-.046,.141,.352]],
    [.806,[-.497,-.268,-.454],-12,[23,-8,-8],[6,-14,-6],[29,-6,-8],low],
    [.889,[-.612,-.337,-.515],-9,[25,-4,-5],[5,21,2],[32,4,-10],[-.037,.11,.314]],
    [1,[-.566,-.278,-.502],-7,[18,11,-1],[2,33,1],[21,14,-12],low],
  ),
  steps([0,.826,.396,83],[.084,.826,.396,83],[.155,.725,.287,70,.092,6],
    [.258,.357,.075,53,.116,19],[.324,.212,.034,42],
    [.562,.212,.034,42],[.627,.212,.034,42,0,12],
    [.71,-.14,-.141,17,.106,7],[.78,-.373,-.351,5],[1,-.373,-.351,5]),
  steps([0,.429,.603,61],[.305,.429,.603,61],[.35,.429,.603,61,0,11],
    [.466,-.214,.108,12,.133,27],[.561,-.539,-.316,-12],[.785,-.539,-.316,-12],
    [.848,-.677,-.541,-21,.084,9],[.913,-.775,-.704,-24]),
),[[0,'측면 조준'],[.105,'퇴로 확인'],[.324,'뒤로 딛기'],[.46,'재확인'],[.78,'몸 낮추기'],[1,'이탈']],
['대각선','후퇴','낮은 경계'],14)

// Back to a wall, with the barrel upright beside the cheek. The short
// step-close cadence leaves a twelve-percent double support at either end.
const sidleBody=score(
  [0,[.029,-.161,.003],9,[-4,17,-2],[1,56,-5],[-61,9,-24],[-.119,.177,.285]],
  [.159,[.066,-.197,.014],14,[-1,23,-4],[2,69,-8],[-68,22,-20],[-.119,.204,.314]],
  [.355,[.047,-.166,.01],6,[-5,13,-2],[1,57,-2],[-63,9,-22],[-.105,.166,.311]],
  [.507,[.01,-.156,.003],2,[-6,2,1],[0,19,4],[-55,0,-27],[-.089,.15,.287]],
  [.648,[-.058,-.207,.016],-5,[0,-7,5],[4,-24,3],[-51,-8,-21],[-.081,.131,.277]],
  [.799,[-.043,-.166,.013],1,[-3,3,2],[0,24,-3],[-57,1,-20],[-.11,.144,.297]],
  [1,[.029,-.161,.003],9,[-4,17,-2],[1,56,-5],[-61,9,-24],[-.119,.177,.285]],
)
const sidle=mobile('sidle','벽면 밀착 이동','Wall Sidle',1.47,true,t=>{
  const p=sidleBody(t)
  for(const side of sides) {
    const s=sign(side), phase=(t+(s===1?0:.5))%1
    const u=clamp((phase-.62)/.38), lift=Math.sin(Math.PI*u)**2
    const travel=.562*(.31-phase+u*u*(3-2*u))
    plant(p,side,.232*s+travel,.104+.035*s+.028*lift,6+17*s,.057*lift,6*lift)
  }
  return p
},[[0,'선행 발 착지'],[.159,'측면 확인'],[.507,'발 모으기'],[.648,'반대편 확인'],[.799,'다음 걸음']],
['벽','엄폐','옆걸음','0.38 m/s'],-30)

const weave=mobile('weave','몸 숙여 돌파','Duck and Weave',1.51,false,sequence(
  score(
    [0,[.307,-.114,-.472],-11,[9,0,0],[3,0,-3],[0,0,-3],ready,1],
    [.098,[.336,-.172,-.531],-16,[-6,-13,-21],[-7,-8,-16],[-12,-4,-11],[-.036,.283,.418]],
    [.194,[.379,-.29,-.443],-28,[21,-24,-29],[13,-17,-23],[16,-14,-31],[-.071,.145,.303]],
    [.331,[.239,-.375,-.275],-36,[42,-13,-13],[17,-14,-12],[34,-17,-32],[-.037,.16,.285]],
    [.47,[.034,-.443,-.095],-28,[51,-24,15],[17,-22,11],[32,-12,-16],[-.065,.207,.324]],
    [.585,[-.176,-.392,.036],-17,[31,-12,29],[6,3,19],[17,2,-4],[-.052,.164,.337]],
    [.716,[-.262,-.238,.205],-4,[23,14,11],[-2,18,2],[4,14,1],ready,.59],
    [.821,[-.296,-.153,.406],-9,[17,8,-4],[4,5,-5],[-1,6,-6],ready,.97],
    [.904,[-.391,-.195,.451],-13,[15,-2,-4],[3,0,-3],[2,0,-4],ready,1],
    [1,[-.359,-.163,.411],-11,[11,0,-1],[4,0,-3],[0,0,-4],ready,1],
  ),
  steps([0,.489,-.298,8],[.471,.489,-.298,8],[.54,.489,-.298,8,0,46],
    [.627,.259,.128,-7,.193,28],[.724,-.033,.578,1,0,-5],[.777,-.033,.578,1]),
  steps([0,.139,-.631,-17],[.158,.139,-.631,-17],[.213,.139,-.631,-17,0,28],
    [.321,-.097,-.147,-39,.189,19],[.425,-.297,.158,-43],[.73,-.297,.158,-43],
    [.805,-.46,.221,-29,.067,13],[.901,-.583,.286,-19]),
),[[0,'조준'],[.098,'상체 피하기'],[.331,'파고들기'],[.47,'머리 숙이기'],[.724,'돌파'],[1,'재조준']],
['회피','낮은 통과','대각선'],-10)

const mobileClips:Motion[]=[jog,slide,crossover,launch,turn,withdraw,sidle,weave]
export default mobileClips
