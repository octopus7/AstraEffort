import type { Motion, Pose, V } from '../types'
import { clamp, track, wave } from '../pose'
import { clip, hold } from './common'

const smooth = (x:number) => clamp(x)**2*(3-2*clamp(x))
const ramp = (t:number,a:number,b:number) => smooth((t-a)/(b-a))
const pulse = (t:number,a:number,b:number,c:number) => ramp(t,a,b)*(1-ramp(t,b,c))
const flash = (seconds:number,...times:number[]) => times.map(at=>({
  at,end:at+.079/seconds,kind:'spark' as const,anchor:'tipR' as const,scale:.35,color:'#ffc675',
}))

// Independent shoulder compression, muzzle rise and delayed weight transfer.
// Evaluate in seconds so short and long clips share the same recoil timing.
function recoil(t:number, duration:number, events:number[]) {
  let kick=0, lift=0, rock=0
  for(const at of events) {
    const a=(t-at)*duration
    kick+=pulse(a,0,.035,.163)
    lift+=pulse(a,.006,.049,.19)-.16*pulse(a,.154,.208,.32)
    rock+=pulse(a,.018,.092,.366)
  }
  return {kick,lift,rock}
}

interface Stance {
  ready?:number
  lean?:number
  turn?:number
  glance?:number
  tilt?:number
  lower?:number
  dx?:number
  dz?:number
  breath?:number
  pitch?:number
  yaw?:number
  cant?:number
  offset?:V
  legs?:Pose
  impulse?:ReturnType<typeof recoil>
}
function torso({ready=1,lean=0,turn=0,glance=0,tilt=0,lower=0,dx=0,dz=0,breath=0,
  legs,impulse={kick:0,lift:0,rock:0}}:Stance) {
  const {kick,lift,rock}=impulse
  const angle = 6+6*ready+lean+breath*.85
  const low = 1-ready
  const p:Pose={
    move:[-.012+dx,-.091-.032*ready-lower+.006*breath,-.035+dz+.052*ready-.019*rock],
    root:[0,-11+.18*turn,0],
    spine:[angle*.45,-1+.36*turn,tilt*.57],
    chest:[angle*.55-2.2*rock,4+.46*turn,tilt*.43],
    neck:[-angle*.47+5*ready,4+.42*glance-10*ready,25*ready-.12*tilt],
    head:[-angle*.53-3*ready+rock,4+.58*glance+10*ready,-4*ready-.4*tilt],
    ankleL:[.185,.08,.178],ankleR:[-.2,.08,-.18],
    footL:[0,7,0],footR:[0,-29,0],
    poleL:[.32,.45,.8],poleR:[-.48,.5,.7], ...legs,
  }
  return {p,angle,low,ready,kick,lift}
}

function stance(options:Stance):Pose {
  const {pitch=0,yaw=0,cant=0,offset=[0,0,0]}=options
  const {p,angle,low,ready,kick,lift}=torso(options)
  return hold(p,'rifle',[-angle+36*low+pitch-5*lift,8+17*low+yaw+.72*kick,-5*low+cant-2*kick],
    [offset[0]+.032*ready,offset[1]+.033*ready-.009*lift-.052*low,offset[2]+.087*low-.023*kick])
}

const patrol=clip('rifle','rifle','rifle-watch','소총 경계','Carbine Sentry',5.6,true,t=>{
  const scan=pulse(t,.04,.21,.46)-pulse(t,.48,.65,.98)
  return stance({ready:.06+.11*wave(t*2),turn:14*wave(t,-.045),glance:27*scan,
    dx:.032*wave(t,-.1),breath:wave(t*2,.16),pitch:3*wave(2*t),cant:6*wave(t)})
},[[0,'경계'],[.21,'좌측 확인'],[.65,'우측 확인'],[.98,'정면']],['대기','탐색','호흡'],{yaw:41})

const snap=clip('rifle','rifle','rifle-snap','신속 견착 사격','Snap Shot',1.52,false,t=>{
  const ready=ramp(t,.085,.31)*(1-ramp(t,.68,.98))
  return stance({ready,pitch:-2*pulse(t,.19,.285,.38),
    glance:10*pulse(t,0,.095,.28),dx:-.017*pulse(t,.055,.27,.76),
    impulse:recoil(t,1.52,[.4])})
},[[0,'낮은 준비'],[.29,'견착'],[.4,'발사'],[.72,'총구 내리기']],['단발','반동','조준'],
{yaw:-63,cues:flash(1.52,.4)})

const volley=[.24,.326,.412]
const burst=clip('rifle','rifle','rifle-burst','3점사','Three Round Burst',1.42,false,t=>{
  const brace=pulse(t,.015,.21,.84)
  return stance({lean:3*brace,lower:.028*brace,dz:.032*brace,dx:.011*brace,
    pitch:-1.5*pulse(t,.27,.46,.66),yaw:1.2*pulse(t,.24,.45,.73),
    impulse:recoil(t,1.42,volley)})
},[[0,'버티기'],[.24,'첫 발'],[.326,'둘째 발'],[.412,'셋째 발'],[.75,'안정']],['연사','반동','제어'],
{yaw:59,cues:flash(1.42,...volley)})

const switchShots=[.205,.608]
const transfer=clip('rifle','rifle','rifle-transfer','표적 전환','Target Transfer',2.06,false,t=>{
  const turn=-32*ramp(t,0,.152)*(1-ramp(t,.303,.491))+39*ramp(t,.325,.526)*(1-ramp(t,.741,1))
  const stop=pulse(t,.445,.513,.584)
  return stance({turn:turn+3*stop,glance:22*pulse(t,.28,.355,.495)-11*pulse(t,.728,.81,.98),
    dx:turn*.0015,lower:.035*pulse(t,.27,.401,.602),cant:-9*pulse(t,.29,.4,.55),
    impulse:recoil(t,2.06,switchShots)})
},[[0,'정면'],[.205,'우측 사격'],[.34,'시선 이동'],[.608,'좌측 사격'],[.98,'복귀']],['회전','단발','전환'],
{yaw:-19,cues:flash(2.06,...switchShots)})

const peek=clip('rifle','rifle','rifle-peek','엄폐 사격','Lean Out of Cover',2.38,false,t=>{
  const out=ramp(t,.123,.32)*(1-ramp(t,.65,.805))
  const shift=ramp(t,.035,.272)*(1-ramp(t,.7,.913))
  return stance({ready:.29+.71*out,tilt:26*out,dx:-.142*shift,turn:-12*out,
    lower:.137-.069*shift,glance:-14*pulse(t,0,.177,.385),
    cant:-11*out,pitch:2*out,offset:[-.007*out,.015*out,0],impulse:recoil(t,2.38,[.454,.561])})
},[[0,'엄폐'],[.29,'내밀기'],[.454,'사격'],[.69,'숨기']],['기울이기','방어','연속 사격'],
{yaw:23,cues:flash(2.38,.454,.561)})

const kneelLegs=track([
  [0,{ankleR:[-.2,.08,-.18],footR:[0,-29,0],poleR:[-.48,.5,.7],ankleL:[.185,.08,.178]}],
  [.14,{ankleR:[-.2,.08,-.18],footR:[0,-29,0]}],
  [.242,{ankleR:[-.219,.215,-.412],footR:[30,-14,0]}],
  [.353,{ankleR:[-.194,.1754,-.57],footR:[63,-8,0],poleR:[-.24,.16,.5]}],
  [.68,{ankleR:[-.194,.1754,-.57],footR:[63,-8,0],poleR:[-.24,.16,.5]}],
  [.793,{ankleR:[-.21,.231,-.43],footR:[36,-12,0]}],
  [.9,{ankleR:[-.2,.08,-.18],footR:[0,-29,0]}],
  [1,{poleR:[-.48,.5,.7]}],
])
const kneel=clip('rifle','rifle','rifle-kneel','무릎쏴','Kneeling Shot',3.12,false,t=>{
  const drop=ramp(t,.083,.36)*(1-ramp(t,.66,.898))
  return stance({ready:.24+.76*ramp(t,.17,.431)*(1-ramp(t,.69,.94)),
    dx:.09*(pulse(t,.014,.16,.35)+pulse(t,.65,.82,.994)),dz:-.138*drop,
    lower:.31*drop+.017*pulse(t,.31,.36,.407),lean:5*drop,
    legs:kneelLegs(t),impulse:recoil(t,3.12,[.515])})
},[[0,'준비'],[.18,'뒷발 빼기'],[.36,'무릎 대기'],[.515,'발사'],[.72,'기립']],['자세 전환','무릎','단발'],
{yaw:-74,cues:[{at:.345,end:.427,kind:'dust',anchor:'footR',scale:.38},...flash(3.12,.515)]})

const inspect=clip('rifle','rifle','rifle-check','탄창 확인','Magazine Check',2.64,false,t=>{
  const turn=ramp(t,.13,.317)*(1-ramp(t,.724,.912))
  const tap=pulse(t,.563,.606,.658)
  const {p}=torso({ready:.56+.44*turn,turn:-17*turn,dx:-.032*turn,breath:wave(t)})
  p.head=[24*turn,4+17*turn,-9*turn]
  const angle:V=[10-34*turn,18+29*turn,-4-43*turn+3*tap]
  const offset:V=[-.025*turn,-.027-.155*turn+.014*tap,.046+.094*turn]

  // Blend from handguard to magazine in weapon space, then reseat it.
  const reach=ramp(t,.223,.405)*(1-ramp(t,.645,.81))

  const target:V=[.032*reach,.05-(.13+.041*pulse(t,.42,.52,.6)-.029*tap)*reach,.30-.192*reach]
  return hold(p,'rifle',angle,offset,undefined,target)
},[[0,'준비'],[.29,'기울이기'],[.46,'탄창 확인'],[.606,'밀어 넣기'],[.91,'복귀']],['점검','정비','탄창'],{yaw:50})

const strike=clip('rifle','rifle','rifle-shove','소총 밀치기','Carbine Shove',1.41,false,t=>{
  const draw=pulse(t,.012,.254,.432)
  const drive=pulse(t,.26,.438,.826)
  const cross=ramp(t,.042,.313)*(1-ramp(t,.617,.94))
  return stance({ready:.5,turn:-27*draw+16*drive,dx:-.069*draw+.051*drive,
    dz:-.092*draw+.157*drive,lower:.101*draw+.065*drive,
    lean:12*drive-7*draw,tilt:-7*drive,yaw:56*cross,pitch:-9*cross,cant:26*cross,
    offset:[-.19*cross,-.045*draw,.319*drive+.078*cross]})
},[[0,'대기'],[.25,'당기기'],[.438,'밀치기'],[.67,'회수']],['근접','견제','밀기'],{yaw:-23})

const rifle:Motion[]=[patrol,snap,burst,transfer,peek,kneel,inspect,strike]
export default rifle
