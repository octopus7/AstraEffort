import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { arm, clip } from './common'

type Side = 'L'|'R'
type Performer = (t:number,second:boolean)=>Pose
const v=(...xyz:V)=>new Vector3(...xyz)
const rotation=([x,y,z]:V=[0,0,0])=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
const ease=(t:number,a:number,b:number)=>{
  const k=clamp((t-a)/(b-a))
  return k*k*(3-2*k)
}
const hold=(t:number,a:number,b:number,c:number,d:number)=>ease(t,a,b)*(1-ease(t,c,d))
const pulse=(t:number,a:number,b:number,d:number)=>hold(t,a,b,b,d)

// Footprints stay fixed while the hips shift weight. Compute all contact
// anchors in world space so there is no change of reference at a handoff.
function stance(x:number,z:number,yaw:number,drop:number,spread=.171,step=.086):Pose {
  const ankle=(s:number):V=>[x+s*(spread*Math.cos(rad(yaw))+step*Math.sin(rad(yaw))),.08,
    z+s*(step*Math.cos(rad(yaw))-spread*Math.sin(rad(yaw)))]
  return {move:[x,-drop,z],root:[0,yaw,0],ankleL:ankle(1),ankleR:ankle(-1),
    footL:[0,yaw+9,0],footR:[0,yaw-9,0],
    upperArmL:[-2,0,12],forearmL:[-22,0,0],upperArmR:[-2,0,-12],forearmR:[-22,0,0]}
}

function frame(p:Pose) {
  const q=rotation(p.root)
  const pivot=v(...p.move!).add(v(0,.96,0)).add(v(0,.12,0).applyQuaternion(q))
  q.multiply(rotation(p.spine))
  pivot.add(v(0,.18,0).applyQuaternion(q))
  q.multiply(rotation(p.chest))
  const inv=q.clone().invert()
  const at=(...xyz:V)=>v(...xyz).applyQuaternion(q).add(pivot)
  function hand(side:Side,point:Vector3,amount=1,pole?:V,rest?:V) {
    const s=side==='L'?1:-1
    const goal=v(...(rest??[.32*s,-.359,.165] as V)).lerp(point.clone().sub(pivot).applyQuaternion(inv),amount)
    arm(p,side,goal,undefined,pole)
  }
  return {at,hand}
}

// A short invitation, joined right gloves and a two-beat shake. The two
// right shoulders start in different depth planes, arriving at one clasp.
const handshake:Performer=(t,b)=>{
  const s=b?-1:1
  const reach=b?hold(t,.142,.335,.734,.95):hold(t,.028,.318,.76,.985)
  const nod=pulse(t,b?.408:.309,b?.529:.437,b?.715:.577)
  const lift=pulse(t,.335,.439,.535)+.84*pulse(t,.535,.62,.726)
  const p=stance(-s*.485,b?.046:-.046,s*81,.045+.037*reach-.014*lift)
  p.move![0]+=s*(.052*reach-.02*lift)
  p.spine=[6*reach,-7*reach,-4*reach]
  p.chest=[4*nod,-10*reach,3*lift]
  p.head=[3+11*nod,9*s+13*reach,-3*s*nod]
  p.upperArmL=[4+15*reach-8*lift,0,12+7*reach]
  p.forearmL=[-18-21*reach,0,0]
  frame(p).hand('R',v(-s*.033,1.055+.152*lift,.034+s*.021),reach)
  return p
}

// Standing to either side of the centre line. A backswing and dip convert
// into an overhead contact, then each elbow follows a different recoil arc.
const highFive:Performer=(t,b)=>{
  const s=b?-1:1
  const u=b?t-.029*(1-ease(t,.15,.38)):t
  const dip=pulse(u,.015,.19,.4)+.63*pulse(u,.455,.628,.872)
  const jump=pulse(t,.295,.437,.605)
  const swing=hold(u,.126,.422,.46,.898)
  const w=hold(u,.083,.41,.455,.89)
  const p=stance(-s*.435,0,27*s,.055+.138*dip-.024*jump,.16,s*.074)
  p.move![0]+=s*(.048*swing-.046*dip)
  p.spine=[10*dip-8*jump,7*s*swing,s*(4*dip-9*jump)]
  p.chest=[3*dip,10*s*swing,s*5*dip]
  p.head=[-18*swing,27*s-16*s*swing,5*s*swing]
  const out:Side=b?'L':'R'
  p[`upperArm${out}`]=[-17+43*swing,-10*s,-s*(14+29*jump)]
  p[`forearm${out}`]=[-37-26*dip,0,0]
  const arch=pulse(u,.127,.296,.41)+.75*pulse(u,.46,.634,.878)
  frame(p).hand(b?'R':'L',v(-s*(.034+.082*arch),1.847+.021*jump,.148+.271*arch),w,
    [.61*s,-.24,-1],[.317*s,-.343,.175-.052*dip])
  return p
}

// A buddy cinches the two webbing tabs in sequence, then pats the pack.
// Derive both targets from the wearer's moving chest rather than the floor.
function wearer(t:number):Pose{
  const taut=pulse(t,.26,.329,.461)+pulse(t,.441,.52,.653)
  const turn=hold(t,.58,.805,.874,1)
  const p=stance(.276,0,87,.049+.032*taut)
  p.spine=[9-6*taut,-3*turn,0]
  p.chest=[6-4*pulse(t,.683,.725,.796),-16*turn,3*wave(t)]
  p.head=[13-14*turn,-45*turn,-6*turn]
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1
    const w=hold(t,.01,.16,.683,.928)
    frame(p).hand(side,frame(p).at(.114*s,.165,.17),w)
  }
  return p
}
const packCheck:Performer=(t,b)=>{
  const lead=wearer(t)
  if(!b)return lead
  const back=frame(lead)
  const active=hold(t,.026,.245,.66,.957)
  const pat=hold(t,.557,.723,.747,.986)
  const p=stance(-.486,.044,95,.06+.057*active)
  p.move![0]+=.071*active
  p.spine=[12*active,5*wave(t),2*active]
  p.chest=[7*active,-8*wave(t),0]
  p.head=[6+11*active-9*pat,11*wave(t),3*pat]
  const {hand}=frame(p)
  hand('L',back.at(.066,.084-.12*ease(t,.245,.345),-.273),hold(t,.031,.209,.558,.858))
  const right=back.at(-.066,.084-.12*ease(t,.43,.557),-.273)
  right.lerp(back.at(-.048,.167,-.251-.157*pulse(t,.589,.661,.722)),ease(t,.565,.697))
  hand('R',right,hold(t,.148,.338,.749,.97))
  return p
}

// One handheld radio. Both gloves stay on opposite edges for a short
// interval, then the receiver draws it to the headset and acknowledges.
const relay=track([
  [0,{move:[-.402,.968,.281]}],[.16,{move:[-.255,1.187,.244]}],
  [.385,{move:[.001,1.248,.18]}],[.515,{move:[.025,1.227,.164]}],
  [.684,{move:[.243,1.312,.239]}],[.79,{move:[.351,1.535,.211]}],
  [.924,{move:[.373,1.514,.21]}],[1,{move:[.376,1.518,.225]}],
])
const handset=(t:number)=>relay(t).move!
const radioPass:Performer=(t,b)=>{
  const s=b?-1:1
  const lean=hold(t,.088,.37,.504,.738)
  const listen=ease(t,.567,.783)
  const nod=pulse(t,.818,.89,.981)
  const p=stance(-s*.518,0,s*68,.051+.032*lean-.016*listen)
  p.move![0]+=s*.062*lean
  p.spine=[7*lean,0,s*2*lean]
  p.chest=[4*lean,s*7*lean-(b?23*s*listen:0),0]
  p.head=b?[13*lean+9*nod,-17+28*listen,11*listen]:[8+4*lean-11*listen,18,-4*nod]
  const w=b?ease(t,.146,.357):1-ease(t,.536,.805)
  const target=v(...handset(t)).add(v(-s*.059,s*.014,0))
  frame(p).hand(b?'L':'R',target,w,[s*-.76,-1,-.22])
  if(b){
    p.upperArmR=[-6+17*lean,0,-15-12*listen]
    p.forearmR=[-21-58*listen,0,0]
  }else{
    p.upperArmL=[3-44*nod,0,14+11*nod]
    p.forearmL=[-27-42*nod,0,0]
  }
  return p
}

// The forward step is cut short. The scout sets a guard across the
// runner's chest, then both settle into lower silhouettes.
function runner(t:number):Pose{
  const a=ease(t,.012,.405), b=ease(t,.277,.657)
  const brake=pulse(t,.36,.506,.716)
  const duck=ease(t,.545,.872)
  const p=stance(.304,-.411,-5,.09+.092*brake+.235*duck)
  p.move=[.304+.024*wave(t),p.move![1],-.411+.309*a+.084*b+.052*brake]
  p.ankleL=[.455,.08+.113*pulse(t,.01,.202,.411),-.41+.516*a]
  p.ankleR=[.136,.08+.073*pulse(t,.277,.449,.66),-.536+.331*b]
  p.spine=[11-18*brake+6*duck,4-9*a,0]
  p.chest=[3-8*brake+5*duck,-14*duck,5*brake]
  p.head=[-6+7*brake,-29*pulse(t,.391,.624,.862)+16*duck,3*brake]
  p.upperArmL=[-19+44*a-61*duck,5,19+37*brake]
  p.forearmL=[-42-39*brake-21*duck,0,0]
  p.upperArmR=[21-58*a+52*brake,0,-12-21*brake]
  p.forearmR=[-43-17*duck,0,0]
  return p
}
const halt:Performer=(t,b)=>{
  const moving=runner(t)
  if(b)return moving
  const swing=hold(t,.08,.302,.675,.94)
  const low=ease(t,.427,.787)
  const p=stance(-.291,.137,16,.064+.277*low,.21,-.124)
  p.move![0]+=.036*swing
  p.spine=[6+12*low,12*swing,-4*swing]
  p.chest=[3,19*swing,3*swing]
  p.head=[-4-9*low,34*pulse(t,.152,.355,.614)-38*swing-39*low,3]
  p.upperArmR=[-9-79*low,13,-19-26*low]
  p.forearmR=[-46-21*swing+49*low,0,0]
  const target=frame(moving).at(-.032,.108,.174)
  target.z+=.113*(1-ease(t,.25,.385))
  frame(p).hand('L',target,swing,[.16,-1,-.56])
  return p
}

// Two complementary lookout arcs. While one covers the upper sector,
// the other drops, shields the eyes and looks below the horizon.
const lookout:Performer=(t,b)=>{
  const s=b?-1:1
  const scan=wave(t,b?.46:0)
  const low=.5+.5*wave(t,b?.25:-.25)
  const shade=1-low
  const p=stance(-s*.256,b?.079:-.079,-s*81,.07+.282*low,.192,.179*s)
  p.move![0]-=s*.061*low
  p.spine=[6+13*low,8*scan,3*scan]
  p.chest=[-6+8*low,17*scan,-4*scan]
  p.neck=[-4+7*low,17*wave(t,b?.535:.075),0]
  p.head=[-5+11*low,22*wave(t,b?.538:.078),3*scan]
  const {hand,at}=frame(p)
  hand('R',at(-.124+.064*scan,.391,.231),shade,[-.91,-.57,-.18],[-.207,-.143,.292])
  hand('L',at(.23,-.196,.273),low,[.55,-1,-.33],[.115,.105,.252])
  return p
}

// The joined gloves constitute the moving plane between performers.
// The centre of pressure changes direction twice over the cycle.
const resistance:Performer=(t,b)=>{
  const s=b?-1:1
  const drive=wave(t)+.24*wave(2*t,.08)
  const load=s*drive
  const p=stance(-s*.612,0,90*s,.142-.057*load,.205,.198)
  p.move![0]+=.076*drive
  p.spine=[13+6*load,3*wave(t,.2),0]
  p.chest=[8+5*load,5*wave(t,.19),-s*3*wave(t)]
  p.head=[-11-9*load,0,4*s*wave(t,.14)]
  const {hand}=frame(p)
  for(const side of ['L','R'] as const) {
    const k=side==='L'?1:-1
    hand(side,v(.113*drive-.036*s,1.23+.047*wave(t,.22)-.026*s*k*drive,-s*k*.188),
      1,[.71*k,-1,-.22])
  }
  return p
}

// A cupped foothold rises under the climber's right sole. The trailing
// leg pushes off the ground, then tucks up as the hands reach for a ledge.
const boost:Performer=(t,b)=>{
  const step=ease(t,.085,.358)
  const seat=pulse(t,.313,.423,.539)
  const heave=ease(t,.443,.787)
  const lock=ease(t,.72,.943)
  const shelf=.509-.079*seat+.358*heave
  const forward=-.068+.094*heave
  if(b){
    const p=stance(.205,-.036,90,.081+.076*seat,.174,.092)
    p.footR=[0,90,0]
    p.move![0]-=.114*step-.203*heave-.047*lock
    p.move![1]+=.631*heave+.107*lock
    p.ankleR=[.113+step*(forward-.148)+.156*lock,.08+step*(shelf+.05)+.077*pulse(t,.132,.272,.358)+.161*lock,.138]
    p.ankleL=[.297+.208*heave,.08+.918*heave,-.21]
    p.spine=[7+9*step+8*seat-14*heave+13*lock,-7*step,4*step]
    p.chest=[6*seat-7*heave,14*step-24*heave,3]
    p.head=[19*step-37*ease(t,.257,.486)+7*heave,-21*pulse(t,.126,.256,.409),0]
    const reach=ease(t,.146,.547)
    p.upperArmL=[-24-117*reach+39*heave,-5,16]
    p.forearmL=[-43+23*reach-27*heave,0,0]
    p.upperArmR=[-11-142*ease(t,.35,.755)+32*lock,0,-29+12*heave]
    p.forearmR=[-32+21*heave-29*lock,0,0]
    return p
  }
  const crouch=ease(t,0,.239)
  const p=stance(-.493,.121,90,.211+.172*crouch+.043*seat-.296*heave,.239,.153)
  p.move![0]+=.058*crouch+.078*heave
  p.spine=[9+14*crouch+8*seat-9*heave,0,2]
  p.chest=[6-7*heave,0,0]
  p.head=[-4-24*step-8*heave,0,0]
  const {hand}=frame(p)
  for(const side of ['L','R'] as const){
    const k=side==='L'?1:-1
    hand(side,v(forward+k*.033,shelf+.087*(1-crouch),.138-k*.029),ease(t,.032,.242)*(1-ease(t,.795,1)),[.7*k,-1,-.23])
  }
  return p
}

function together(slug:string,title:string,en:string,seconds:number,loop:boolean,sample:Performer,
  markers:[number,string][],tags:string[],yaw:number,role='동료',pitch=12):Motion{
  return clip('teamwork','none','teamwork-'+slug,title,en,seconds,loop,t=>sample(t,false),markers,tags,
    {yaw,pitch,partner:{role,sample:t=>sample(t,true),radio:sample===radioPass?handset:undefined}})
}

const teamwork:Motion[]=[
  together('handshake','합류 악수','Rendezvous Handshake',2.65,false,handshake,
    [[.094,'손 내밀기'],[.335,'맞잡기'],[.62,'다시 흔들기'],[.764,'놓기']],['인사','합류','악수'],14),
  together('high-five','승리 하이파이브','Victory High Five',1.58,false,highFive,
    [[.19,'몸 낮추기'],[.432,'손뼉'],[.628,'반동'],[.901,'정돈']],['승리','축하','손뼉'],-14),
  together('pack','군장 조여 주기','Buddy Pack Check',3.46,false,packCheck,
    [[.209,'끈 잡기'],[.329,'첫 끈'],[.52,'둘째 끈'],[.723,'완료 신호']],['전우','배낭','정비'],-24,'점검자',17),
  together('radio','무전기 인계','Radio Handoff',3.27,false,radioPass,
    [[.16,'꺼내기'],[.385,'건네기'],[.536,'놓기'],[.79,'수신']],['물품','전달','교신'],6,'수신자'),
  together('halt','동료 멈춰 세우기','Intercept and Halt',2.19,false,halt,
    [[.17,'발견'],[.405,'제지'],[.506,'급정지'],[.872,'숙이기']],['정지','경계','엄폐'],37,'선발대',19),
  together('watch','등 맞대고 경계','Back-to-Back Watch',4.48,true,lookout,
    [[0,'상단 경계'],[.255,'교차 탐색'],[.5,'하단 경계'],[.75,'교대']],['교대','탐색','감시'],-13),
  together('press','맞밀기 훈련','Partner Resistance',2.61,true,resistance,
    [[0,'균형'],[.196,'밀기'],[.488,'버티기'],[.818,'되밀기']],['훈련','버티기','힘겨루기'],18,'훈련 상대',18),
  together('boost','발판 만들어 주기','Two-Person Boost',2.44,false,boost,
    [[.196,'손 모으기'],[.358,'발 올리기'],[.423,'하중'],[.745,'들어 올리기'],[.948,'이탈']],['담장','협동','도약','밟고 오르기'],17,'등반자',9),
]
export default teamwork
