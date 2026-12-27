import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import {
  ease, hold, lerp, local, pulse, rad, reach, rotate, stand, take, wave,
  type Frame, type Motion, type Pose, type Side, type V,
} from './direction'

const group='romanceFlutter'
const hands=['L','R'] as const
const sign=(side:Side)=>side==='L'?1:-1
const pi=Math.PI
const hinge=new Vector3(1,0,0)
const quat=(v:V=[0,0,0])=>new Quaternion().setFromEuler(new Euler(rad(v[0]),rad(v[1]),rad(v[2]),'YXZ'))
function angles(q:Quaternion):V {
  const a=new Euler().setFromQuaternion(q,'YXZ')
  return [a.x*180/pi,a.y*180/pi,a.z*180/pi]
}
function faceFrame(p:Pose) {
  const neck=quat(p.neck)
  const base=new Vector3(0,.09,0).applyQuaternion(neck).add(new Vector3(0,.26,0))
  return {base,head:neck.multiply(quat(p.head))}
}

/** Keep an arbitrary point of the hand on its mark in chest space. The two
 * axes specify the fingers and the palm normal independently of the elbow.
 * Solve to the wrist rather than extending the forearm through the palm. */
function place(p:Pose,side:Side,mark:V,fingers:V,palm:V,elbow:V,offset:V=[0,-.075,0]){
  const s=sign(side)
  const y=new Vector3(...fingers).normalize().negate()
  const x=new Vector3(...palm).multiplyScalar(-s)
  const z=new Vector3().crossVectors(x,y).normalize()
  x.crossVectors(y,z)
  const hand=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
  const axis=new Vector3(...mark).sub(new Vector3(...offset).applyQuaternion(hand))
    .sub(new Vector3(.205*s,.2,0))
  const d=Math.min(.564,Math.max(.036,axis.length()))
  axis.normalize()
  x.crossVectors(axis,new Vector3(...elbow)).normalize()
  z.crossVectors(axis,x)
  const shoulder=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,axis.negate(),z))
  const swing=Math.acos((.3**2+d*d-.265**2)/(.6*d))
  const bend=Math.acos((d*d-.3**2-.265**2)/(.6*.265))
  const turn=new Quaternion().setFromAxisAngle(hinge,swing)
  p[`upperArm${side}`]=angles(shoulder.multiply(turn))
  p[`forearm${side}`]=[-bend*180/pi,0,0]
  p[`hand${side}`]=angles(shoulder.multiply(turn.setFromAxisAngle(hinge,-bend)).invert().multiply(hand))
}

// A brief look straight at the other person, then the eyes break contact
// before the head turns. The eyes steal another look while still turned.
function glance(t:number):Frame {
  const meet=pulse(t,.03,.122,.255), avert=hold(t,.136,.276,.627,.964)
  const turn=hold(t,.20,.39,.59,.96), peek=pulse(t,.494,.646,.808)
  const dip=pulse(t,.21,.37,.57), catchBreath=pulse(t,.114,.177,.316)
  const grip=hold(t,.201,.413,.641,.95), smile=ease(t,.357,.747)
  const p=stand(0,0,-8,.023+.036*dip-.009*catchBreath,.134,-.068)
  p.move![0]=.009-.067*turn+.014*peek
  p.move![2]=.009-.032*turn+.007*meet
  p.root=[0,-8+10*turn,1.4*turn]
  p.spine=[3*turn-3*catchBreath,7*turn,-3*turn]
  p.chest=[1+5*dip-4*meet,6*turn-5*peek,4*turn]
  p.neck=[2+6*dip,8*avert,-4*turn]
  p.head=[1-7*meet+11*avert-8*peek+4*smile,7+31*avert-19*peek,-2-9*avert+6*peek]
  p.upperArmR=[-3+12*turn,5*turn,-8-6*dip]
  p.forearmR=[-13-22*turn+6*peek,0,0]
  p.handR=[5*turn,11*turn,-6*turn]
  // The fingertips almost reach the cheek before she steals another look.
  const arc=Math.sin(pi*grip)
  place(p,'L',[.263-.09*grip+.047*arc,-.377+.688*grip,.095+.21*arc+.06*grip],
    [-.35*grip,-Math.cos(pi*grip),.20+.95*arc-.92*grip],
    [-1,0,-.66*grip],[.51,-1,-.56+.68*grip])
  return {lead:p,face:{
    smile:.09+.45*smile,shy:.13+.85*turn+.44*smile*(1-turn),
    lookL:.94*hold(t,.108,.176,.376,.524),lookR:.94*hold(t,.493,.563,.736,.904),
    blink:pulse(t,.175,.211,.252),surprise:.34*catchBreath,
    curlL:.19-.13*grip,curlR:.13+.53*turn,
  }}
}

// Three taps, a false start, then a longer pause. The index fingertip
// contacts stay fixed to the bent hands as the shoulders sway underneath.
function fidget(t:number):Frame {
  const touch=hold(t,.062,.127,.165,.243)+hold(t,.254,.328,.36,.451)
    +hold(t,.598,.724,.797,.924)
  const near=pulse(t,.442,.501,.563), sway=wave(t), inhale=wave(t,-.21)
  const look=hold(t,.331,.532,.635,.808)
  const p=stand(0,0,-5,.032-.006*inhale+.009*near,.106,.037)
  p.move![0]=.031*sway
  p.move![2]=.008*inhale
  p.root=[0,-5+4*sway,-1.5*sway]
  p.spine=[5+1.7*inhale,-2*sway,3*sway]
  p.chest=[4+1.4*touch,-3*sway,1.5*inhale]
  p.neck=[4-6*look,3*sway,-3*look]
  p.head=[14-21*look+2*near,4+14*look+4*wave(2*t),3-7*look+1.8*sway]
  const left=1-(1-touch)*(.21+.14*wave(3*t))
  const right=1-(1-touch)*(.21+.14*wave(3*t,.37))
  for(const side of hands) {
    const s=sign(side)
    const gap=.044-.043*touch-.024*near
    const jitter=(1-touch)*wave(3*t,.12*s)
    const point=side==='L'?left:right
    place(p,side,[s*gap+.017*sway,.113+.021*inhale+.009*jitter,.302+.016*look+.007*jitter],
      [-s,.42+.07*s*jitter,.46+.11*jitter],[0,-.78,-1],[.84*s,-.91,-.28],
      [s*(-.013+.016*point),-.159-.004*point,.03-.001*point])
  }
  return {lead:p,face:{
    pointL:left,pointR:right,lookL:.87*look,lookR:.33*(1-look)*(.5+.5*wave(2*t)),
    shy:.79+.14*sway,smile:.27+.37*look,blink:pulse(t,.681,.711,.75),
  }}
}

// A head-space socket tracks the eyes through the nod and the peek. Each
// wrist follows its own arc, keeping the fingertips clear of the chin.
function hide(t:number):Frame {
  const startle=pulse(t,.02,.105,.256), fold=hold(t,.129,.348,.71,.953)
  const peek=hold(t,.466,.57,.637,.716), relief=ease(t,.742,.941)
  const p=stand(0,0,6,.027+.062*fold-.01*startle-.018*peek,.118,.074)
  p.move![0]=.043*fold-.055*peek
  p.move![2]=-.045*startle-.027*fold
  p.root=[0,6-7*fold,0]
  p.spine=[-5*startle+8*fold-3*peek,6*fold,2*fold]
  p.chest=[-3*startle+5*fold,-5*peek,-5*fold]
  p.neck=[4*fold,-4*fold,3*peek]
  p.head=[-7*startle+8*fold-13*peek-5*relief,-6+9*fold-12*peek,-8*fold+14*peek]
  const {base,head}=faceFrame(p)
  for(const side of hands) {
    const s=sign(side)
    const left=side==='L'
    const up=left?hold(t,.105,.309,.759,.995):hold(t,.076,.267,.718,.927)
    const gap=left?0:peek
    const arc=Math.sin(pi*up)
    const socket=new Vector3(s*(.053+.055*gap),.069-.073*gap,.139+.012*gap)
      .applyQuaternion(head).add(base)
    const mark=lerp([s*(.269+.064*startle),-.373+.09*startle,.112],socket.toArray(),up)
    mark[0]+=s*.046*arc
    mark[2]+=.252*arc
    const upward=new Vector3(-.12*s,1,-.027).applyQuaternion(head)
    const palm=new Vector3(-.20*s,0,-1).applyQuaternion(head)
    place(p,side,mark,[upward.x*up,-Math.cos(pi*up),.2*(1-up)+arc+upward.z*up],
      lerp([-s,0,0],palm.toArray(),up),[s*(.65-.22*up),-1,-.58+.79*up])
  }
  return {lead:p,face:{
    surprise:.81*startle,shy:.2+.8*fold,blink:hold(t,.139,.217,.435,.521)+hold(t,.66,.716,.771,.842),
    lookR:.8*peek,smile:.15+.36*peek+.62*relief,curlL:.15*(1-fold),curlR:.12*(1-fold),
  }}
}

// The palm rests above the heart. A smaller second pulse follows the first
// and a deep exhale releases the supporting hand.
function heartbeat(t:number):Frame {
  const lift=ease(t,.048,.339), support=hold(t,.221,.453,.787,.992)
  const inhale=hold(t,.031,.318,.621,.955), release=ease(t,.683,.97)
  const beat=pulse(t,.323,.356,.397)+.61*pulse(t,.396,.426,.493)
    +.84*pulse(t,.516,.552,.593)+.47*pulse(t,.593,.627,.683)
  const p=stand(0,0,-15,.035-.014*inhale+.008*release,.121,-.06)
  p.move![0]=.038*lift-.023*release
  p.move![2]=.013-.024*inhale
  p.root=[0,-15+4*lift,-1.3*lift]
  p.spine=[2-5*inhale-.81*beat,4*lift,1.7*inhale]
  p.chest=[2-4*inhale-1.4*beat+3*release,6*lift,2*lift]
  p.neck=[-2*inhale+.8*beat,-3*lift,1]
  p.head=[2-8*inhale+7*release+2*beat,9-7*lift+12*release,5*lift-9*release]
  const arc=Math.sin(pi*lift)
  place(p,'R',[-.266+.287*lift,-.374+.505*lift+.006*beat-.028*release,
    .105+.031*lift+.17*arc-.004*beat+.01*release],
    [.93*lift,-1+1.38*lift,.24*(1-lift)+.52*arc-.077*lift],
    [1-lift,0,-lift],[-.48,-1,-.59+.62*lift])
  const sweep=Math.sin(pi*support)
  place(p,'L',[.275-.226*support,-.372+.446*support+.004*beat,
    .117+(.071+.016*release)*support+.176*sweep-.004*beat],
    [-.93*support,-1+1.41*support,.2*(1-support)+.43*sweep],
    [-1+support,0,-support],[.51,-1,-.58+.55*support])
  return {lead:p,face:{
    shy:.19+.78*lift-.27*release,smile:.07+.59*release,blink:hold(t,.223,.29,.647,.748),
    surprise:.22*inhale+.13*beat,lookL:.69*release,curlR:.15*(1-lift),curlL:.16-.14*support,
  }}
}

// Gather one foot under the weight-bearing leg, fold the hands at the belt,
// bow, then risk a small smile while still looking up from the bow.
function gratitude(t:number):Frame {
  const gather=ease(t,.043,.236), step=pulse(t,.043,.139,.236)
  const transfer=pulse(t,.008,.126,.345), bow=hold(t,.219,.414,.506,.794)
  const nod=pulse(t,.718,.807,.959), glance=hold(t,.494,.642,.745,.897)
  const p=stand(0,0,9,.028+.023*bow+.018*step+.006*nod,.144,.061)
  p.move![0]=.066*transfer+.034*gather
  p.move![2]=-.055*bow+.017*transfer+.015*gather
  p.ankleR=lerp(p.ankleR!,[-.047,.08,.05],gather)
  p.ankleR[1]+=.046*step
  p.footR=[4*step,2-6*gather,0]
  p.root=[3*bow,9-5*gather,0]
  p.spine=[13*bow+2*nod,-2*gather,-2*transfer]
  p.chest=[11*bow+3*nod,3*glance,2*nod]
  p.neck=[5*bow-5*glance,0,2*gather]
  p.head=[2+12*bow-15*glance+7*nod,-8+8*bow,6*gather-4*bow]
  for(const side of hands){
    const s=sign(side), left=side==='L'
    const close=left?ease(t,.031,.221):ease(t,.082,.292)
    const arc=Math.sin(pi*close)
    const mark=lerp([s*.27,-.38,.12],left?[.018,-.239,.149]:[-.022,-.205,.201],close)
    mark[1]+=.032*bow+.026*nod
    // The lower body stays under the shoulders during the bow. Let the
    // hands swing out to clear the belt as the chest pitches forward.
    mark[2]+=.085*arc+.065*bow+.008*nod+(left?0:.001)
    place(p,side,mark,[-s*.83*close,-1+.51*close,.17-.23*close],
      [-s*(1-close),0,-close],[s*(.45+.42*close),-1,-.55+.37*close])
  }
  return {lead:p,face:{
    shy:.21+.62*gather,smile:.09+.38*gather+.31*glance+.19*nod,
    blink:hold(t,.239,.29,.487,.572),lookR:.56*glance,curlL:.1,curlR:.16,
  }}
}

// Arms stay linked behind the hips. The body rocks across the planted
// foot, freeing the opposite leg for a little kick before the toe comes down.
function behind(t:number):Frame {
  const lean=hold(t,.043,.277,.487,.776), kick=hold(t,.198,.351,.415,.586)
  const swing=wave(t), nod=pulse(t,.443,.596,.764), flick=pulse(t,.311,.374,.537)
  const p=stand(0,0,15,.026+.006*swing+.021*nod-.011*lean,.104,-.056)
  p.move![0]=-.083*lean-.022*swing
  p.move![2]=.019*lean+.007*swing
  p.ankleL=lerp(p.ankleL!,[.191,.255,-.406],kick)
  p.ankleL[1]+=.063*flick
  p.footL=[49*kick+10*flick,22+12*kick,5*kick]
  p.root=[0,15-9*lean,2*lean]
  p.spine=[4+6*lean-2*swing,2*swing,6*lean-2*swing]
  p.chest=[1+5*lean+3*nod,-9*lean+4*swing,4*lean]
  p.neck=[-3-3*lean,4*lean,-4*lean]
  p.head=[-3-9*lean+8*nod,-16+29*lean-5*nod,-5-14*lean+3*nod]
  for(const side of hands){
    const s=sign(side), left=side==='L'
    const x=.032*swing-.026*lean
    const y=.011*lean-.009*swing
    place(p,side,[s*.018+x,(left?-.245:-.228)+y,(left?-.157:-.219-.002*lean)-.012*lean],
      [-.82*s,-.56,.075],[0,-.07,1],[.63*s,-.68,-1])
  }
  return {lead:p,face:{
    smile:.28+.56*lean+.13*nod,shy:.72+.18*swing,lookL:.71*lean,lookR:.55*(1-lean),
    blink:hold(t,.254,.29,.343,.389),curlL:.16+.09*lean,curlR:.25+.22*lean,
  }}
}

// Roll from the ball through the toe spring to the tip. Each pivot changes
// when two adjacent vertices of the sneaker sole share the ground plane.
function heelUp(p:Pose,side:Side,pitch:number) {
  const angle=rad(pitch), yaw=p[`foot${side}`]![1]
  const spring=.012*(.146-.128)/(.172-.128)
  const ball=angle<=Math.atan2(spring,.146-.121), toe=angle>Math.atan2(.012,.172-.128)
  const depth=ball ? .121 : toe ? .172 : .146
  const height=ball ? .08 : toe ? .068 : .08-spring
  const advance=.121+(ball?0:Math.hypot(.146-.121,spring))+(toe?Math.hypot(.172-.146,.012-spring):0)
  const d=advance-depth*Math.cos(angle)+height*Math.sin(angle)
  const v=rotate([0,0,d],[0,yaw,0])
  const ankle=p[`ankle${side}`]!
  ankle[0]+=v[0]
  ankle[1]=height*Math.cos(angle)+depth*Math.sin(angle)
  ankle[2]+=v[2]
  p[`foot${side}`]=[pitch,yaw,0]
}

function tiptoe(t:number):Frame {
  const first=hold(t,.094,.219,.297,.419), second=hold(t,.483,.613,.74,.898)
  const dip=pulse(t,.012,.092,.171)+pulse(t,.392,.466,.566)+.51*pulse(t,.84,.912,.993)
  const rise=.72*first+second, find=hold(t,.402,.585,.762,.959)
  const waveLeft=wave(t), tilt=wave(2*t)
  const p=stand(0,0,-12,.026+.037*dip-.049*rise,.115,.042)
  p.move![0]=.035*waveLeft-.006*rise
  p.move![2]=.055*rise-.015*dip
  heelUp(p,'L',21*rise+.62*first)
  heelUp(p,'R',22*rise-.57*first)
  p.root=[0,-12+5*tilt,0]
  p.spine=[2+5*dip,7*first-4*second,1.4*waveLeft]
  p.chest=[4*rise+3*dip,8*first-6*find,-2.8*tilt]
  p.neck=[-4*rise,4*first-6*find,0]
  p.head=[-3-7*rise-4*dip,8+17*first-22*find,4*tilt]
  for(const side of hands){
    const s=sign(side)
    const lift=(side==='L' ? .78 : 1)*first+(side==='L' ? 1 : .86)*second
    const goal:V=[s*(.189-.073*lift),-.09+.285*lift+.019*s*tilt,.284-.064*lift+.034*dip]
    reach(p,side,local(p,goal),1,[.36*s,-1,-.31],s*21)
  }
  return {lead:p,face:{
    smile:.18+.23*first+.59*find,shy:.31+.54*find,lookL:.92*hold(t,.023,.13,.287,.416),
    lookR:.89*hold(t,.402,.507,.73,.92),surprise:.24*rise,blink:pulse(t,.424,.46,.498),
    curlL:.41+.41*rise,curlR:.57+.31*rise,
  }}
}

// The first attempt dies at the lips. She takes a breath, steps closer
// and tries again, one hand opening a fraction after the other.
function rehearse(t:number):Frame {
  const me=hold(t,.042,.203,.315,.463), tryIt=pulse(t,.133,.292,.416)
  const stumble=hold(t,.288,.397,.45,.551), hesitate=pulse(t,.341,.44,.574)
  const breath=pulse(t,.473,.565,.694), step=ease(t,.566,.766), lift=pulse(t,.566,.656,.766)
  const speak=hold(t,.66,.842,.916,1), offer=ease(t,.605,.882)
  const p=stand(0,0,-18,.028+.035*hesitate-.012*breath+.026*lift+.016*offer,.119,-.051)
  p.move![0]=.04*me-.058*lift+.031*step
  p.move![2]=.028*tryIt-.023*hesitate+.096*step
  p.ankleL=lerp(p.ankleL!,[.098,.08,.208],step)
  p.ankleL[1]+=.069*lift
  p.footL=[8*lift,-11+13*step,0]
  p.root=[0,-18+13*step,-2*me]
  p.spine=[3*tryIt+7*stumble-5*breath+4*offer+2*speak,5*me+6*step,3*lift]
  p.chest=[3+5*hesitate-8*breath+4*offer,8*tryIt-9*stumble+4*offer,-4*stumble]
  p.neck=[2*stumble-3*offer,4*me-4*step,0]
  p.head=[3-6*tryIt+13*stumble-9*breath-4*offer-3*speak,
    15-9*me+stumble*(17+9*wave(8*t))-16*step,3-5*me-7*stumble+4*offer]
  const first=hold(t,.037,.195,.312,.504)
  const palm=ease(t,.603,.792)
  const arc=Math.sin(pi*first)
  place(p,'R',[-.268+.181*first+.032*palm,-.369+.501*first+.408*palm+.061*speak,
    .133+.042*first+.176*arc+.376*palm+.035*speak],
    [.79*first+.13*palm,-1+1.61*first+1.21*palm,.2-.24*first+.58*arc+.8*palm],
    [1-first-.65*palm,.93*palm,-first],[-.58,-1,-.59+.63*first+.27*palm])
  const falter=hold(t,.146,.397,.449,.572), follow=ease(t,.7,.906)
  const move=Math.sin(pi*falter)
  const {base,head}=faceFrame(p)
  const lip=new Vector3(.006,.027,.113).applyQuaternion(head).add(base)
  const point=.7*stumble, curl=.17+.36*breath-.14*offer
  const mark=lerp([.263-.054*follow,-.37+.389*follow+.045*speak,.123+.397*follow],lip.toArray(),falter)
  mark[2]+=.281*move
  const tip:V=[-.013+.016*point-.039*curl,-.159-.004*point+.082*curl,.03-.001*point-.004*curl]
  place(p,'L',mark,
    [-.29*falter-.12*follow,-Math.cos(pi*falter)+1.17*follow,
      .19-.78*falter+.94*move+.81*follow],
    [-1+.72*falter+.65*follow,.93*follow,-falter],[.58,-1,-.56+.68*falter+.24*follow],
    lerp([0,-.075,0],tip,falter))
  const words=pulse(t,.21,.239,.267)+pulse(t,.259,.293,.318)
    +pulse(t,.712,.746,.77)+pulse(t,.772,.817,.847)+pulse(t,.844,.883,.923)
  return {lead:p,face:{
    smile:.08+.18*tryIt+.54*offer,shy:.22+.71*hesitate+.57*offer,
    surprise:.38*words+.15*breath,lookL:.92*stumble,blink:hold(t,.473,.505,.544,.593),
    curlL:curl,pointL:point,curlR:.18+.49*breath-.16*offer,
  }}
}

export default [
  take(group,'averted-glance','눈이 마주쳐 시선 피하기',3.48,
    [[0,'눈 맞추기'],[.17,'시선 피하기'],[.38,'고개 돌리기'],[.62,'곁눈질'],[.94,'작은 미소']],
    glance,{preview:.455,tags:['눈맞춤','곁눈질','홍조'],yaw:19}),
  take(group,'fidgeting-fingertips','검지 끝 꼼지락거리기',3.72,
    [[0,'두 손 모으기'],[.127,'손끝 톡'],[.328,'한 번 더'],[.532,'눈치 보기'],[.724,'손끝 맞대기']],
    fidget,{loop:true,preview:.146,tags:['손가락','긴장','망설임'],yaw:7,pitch:10}),
  take(group,'peek-through-palms','두 손으로 얼굴 가리기',4.08,
    [[.105,'화들짝'],[.309,'얼굴 가리기'],[.57,'살짝 엿보기'],[.769,'손 내리기']],
    hide,{preview:.372,tags:['양손','엿보기','홍조'],yaw:-7,pitch:6}),
  take(group,'racing-heart','두근거리는 가슴 짚기',3.76,
    [[.032,'숨 들이쉬기'],[.339,'가슴에 손 얹기'],[.552,'두근두근'],[.748,'숨 내쉬기']],
    heartbeat,{preview:.552,tags:['심장','두근거림','호흡'],yaw:18,pitch:5}),
  take(group,'shy-thanks','수줍은 감사 인사',3.15,
    [[.043,'발 모으기'],[.241,'두 손 포개기'],[.414,'허리 숙이기'],[.642,'올려다보기'],[.807,'작은 목례']],
    gratitude,{preview:.455,tags:['감사','인사','목례'],yaw:-28,pitch:9}),
  take(group,'hands-behind-back','뒷짐 지고 수줍게 웃기',4.27,
    [[0,'뒷짐'],[.277,'몸 기울이기'],[.374,'한 발 들기'],[.596,'살며시 웃기'],[.776,'제자리로']],
    behind,{loop:true,preview:.405,tags:['뒷짐','발 들기','미소'],yaw:52,pitch:5}),
  take(group,'tiptoe-wait','발끝 들고 기다리기',3.82,
    [[.094,'무릎 굽히기'],[.219,'발끝으로 서기'],[.466,'방향 바꾸기'],[.613,'멀리 살피기'],[.898,'뒤꿈치 내리기']],
    tiptoe,{loop:true,preview:.663,tags:['까치발','기다림','두리번거리기'],yaw:-52,pitch:5}),
  take(group,'rehearse-confession','고백 한마디 연습',5.42,
    [[.203,'첫마디'],[.397,'말끝 흐리기'],[.565,'숨 고르기'],[.737,'한 발 내딛기'],[.883,'다시 고백하기']],
    rehearse,{preview:.841,tags:['고백','연습','망설임'],yaw:-26,pitch:7}),
] satisfies Motion[]
