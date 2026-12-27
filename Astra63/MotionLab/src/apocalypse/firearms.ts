import type {Motion,SurvivorGun,V} from '../types'
import {wave} from '../pose'
import {Euler} from 'three'
import {work,place,type Placement} from './scene'
import type {Build} from './kit'
import {axis,barricade,cover,crossing,overhang,plankAngle,spoor,tab} from './trail'
import {gunSpec} from './guns'
import {Actor,add,arch,blend,curve,path,point,q,ramp,rot,squat,sub,walk,wide,type Stance,type Take} from './action'
import {englishOverrides} from './lang'

type GunPose=Stance & {
  ready?:number;grip?:V;angle?:V;aim?:V;free?:V;support?:V;elbowL?:V;elbowR?:V;braced?:boolean
  reachL?:(actor:Actor)=>V
}
type MotionFn=(t:number)=>GunPose
type GunSet={
  draw:Record<string,Build>
  frame:(t:number,gun:Placement)=>Record<string,Placement>
  view?:Partial<Motion>
}
type Mechanism={slide?:(t:number)=>number;spin?:(t:number)=>number;release?:(t:number)=>number}
const report=(duration:number,t:number,events:number[])=>{
  let stock=0,rise=0,rock=0
  for(const event of events){
    const s=duration*(t-event)
    stock+=arch(s,0,.049,.207)
    rise+=arch(s,.009,.068,.264)-.13*arch(s,.238,.302,.49)
    rock+=arch(s,.04,.138,.47)
  }
  return {stock,rise,rock}
}

// The optic target is built backwards from the right lens. Shorten eye relief
// along the sight axis when a bent torso would otherwise overextend either arm.
function gun(weapon:SurvivorGun,data:Take,pose:MotionFn,events:number[]=[],mechanism:Mechanism={},set?:GunSet):Motion{
  const spec=gunSpec[weapon],pistol=weapon==='revolver',pump=weapon==='shotgun'
  const {slide=()=>0,release=()=>0,spin=()=>0}=mechanism
  const duration=data[3]
  const part:Motion['part']=pistol?{
    name:'revolverDrum',position:t=>[.079*release(t),.045-.012*release(t),.058],
    rotation:t=>[0,0,spin(t)+events.reduce((a,at)=>a+60*ramp(t,at,at+.083/duration),0)]
  }:{name:spec.part,position:t=>[0,0,slide(t)]}
  function sample(t:number){
    const s=pose(t)
    const {ready=0,turn=0,lean=9+7*ready,aim=[0,0,0]}=s
    const {stock,rise,rock}=report(duration,t,events)
    const strength=pistol?.69:pump?1.2:1
    // When the knee is down, the spine and shoulder absorb the recoil.
    const weight=s.braced?0:rock*strength
    const actor=new Actor({
      ...s,feet:s.feet??wide,y:(s.y??.845)-.012*weight,
      lean:lean-4.8*rock*strength,z:(s.z??0)-.045*weight,
      look:s.look??aim[0]+2*ready,tilt:s.tilt??(pistol?4:23)*ready,scan:s.scan??aim[1],
    })
    const carry=q(s.angle??(pistol?[42,-9,-7]:[24,29,-16]))
    const sight=actor.inverse.clone().multiply(q([aim[0],turn+aim[1],aim[2]]))
    const facing=carry.slerp(sight,ready)
    facing.multiply(q([-(pistol?21:pump?11:6.5)*rise,2*stock,-4*rise]))
    const hand=s.grip??(pistol?[-.255,-.137,.258]:[-.144,.043,.254])
    const line=add(actor.eye(),rot([0,-spec.sight,pistol?.393:.18],sight))
    let r=add(blend(hand,line,ready),rot([0,.014*rise,-.044*stock*strength],facing))
    const socket=s.support??(pistol?[.054,-.018,.009]:pump?[0,.031,.298+slide(t)]:[0,.028,.277])
    const delta=rot(socket,facing)
    const along=rot([0,0,1],facing)
    const free=s.reachL?actor.local(s.reachL(actor)):s.free
    let l=free??add(r,delta)
    for(const side of ['R','L'] as const){
      if(side==='L'&&free)continue
      const v=sub(side==='R'?r:l,[side==='R'?-.205:.205,.2,0])
      const distance=Math.hypot(...v)
      if(distance<=.61)continue
      // Ease the last centimetres of elbow extension to avoid snapping as
      // recoil crosses the straight-arm limit between two export samples.
      const reach=.61+.024*Math.tanh((distance-.61)/.024)
      const excess=distance**2-reach**2
      const dot=v[0]*along[0]+v[1]*along[1]+v[2]*along[2]
      const back=dot-Math.sqrt(Math.max(0,dot*dot-excess))
      if(dot>0&&back<.19)r=sub(r,along.map(k=>k*back) as V)
      else r=add(r,v.map(k=>k*(reach/distance-1)) as V)
      if(!free)l=add(r,delta)
    }
    actor.hand('R',actor.world(r),s.elbowR??[-.8,-1,-.33],facing)
    actor.hand('L',actor.world(l),s.elbowL??[.67,-1,-.35])
    const nodes:Record<string,Placement>={}
    if(set){
      const e=new Euler().setFromQuaternion(actor.axes.clone().multiply(facing),'YXZ')
      const k=180/Math.PI
      Object.assign(nodes,set.frame(t,place(actor.world(r),[e.x*k,e.y*k,e.z*k])))
    }
    return {actor,nodes}
  }
  const group=weapon==='longrifle'?'hunting':weapon
  const options:Partial<Motion>={
    weapon,part,cues:events.map(at=>({at,end:at+.09/duration,kind:'spark',anchor:'tipR',
      scale:pump?.54:pistol?.3:.4,color:pump?'#ff963e':'#ffe18d'})),
    ...set?.view,
  }
  return work(group,data,set?.draw??{},sample,options)
}

const pump=(d:Take,fn:MotionFn,shots:number[]=[],slide?:Mechanism['slide'],set?:GunSet)=>
  gun('shotgun',d,fn,shots,{slide},set)
const six=(d:Take,fn:MotionFn,shots:number[]=[],mechanism?:Mechanism)=>gun('revolver',d,fn,shots,mechanism)
const hunter=(d:Take,fn:MotionFn,shots:number[]=[],slide?:Mechanism['slide'],set?:GunSet)=>
  gun('longrifle',d,fn,shots,{slide},set)
const forward:V=[-.135,.075,.288]
const pumpShoulder=curve([0,0],[.28,1],[.43,1],[.63,.37],[.8,.72],[1,.06])
const slam=curve([0,0],[.48,0],[.574,-.095],[.615,-.095],[.708,0])
const cycle=curve([0,0],[.26,0],[.448,-.096],[.535,-.096],[.69,0])
const pumpGuard=path([0,forward],[.26,[-.153,.096,.288]],[.45,[-.172,.121,.261]],
  [.54,[-.16,.114,.255]],[.7,[-.154,.076,.321]],[1,forward])
const twoPumps=curve([0,0],[.244,0],[.313,-.098],[.387,0],[.665,0],[.738,-.096],[.819,0])
const twoSight=curve([0,.18],[.14,1],[.23,1],[.322,.57],[.518,1],[.651,1],[.76,.28],[1,.1])
const block=curve([0,0],[.16,-12],[.4,38],[.54,35],[.77,-7],[1,0])
export const shotgun:Motion[]=[
  pump(['breach','산탄총 발사와 펌프질',englishOverrides.A001,2.38,false,.365,-62,
    [[0,'준비'],[.28,'산탄총 견착'],[.35,'발사'],[.574,'펌프 당기기'],[.708,'펌프 밀기'],[.95,'회수']],['반동','재장전']],
    t=>({ready:pumpShoulder(t),turn:-14+6*arch(t,.2,.4,.86),aim:[-2,12,0],
      x:-.044+.09*arch(t,.06,.3,.55),z:.058*arch(t,.08,.26,.72),angle:[20,31,-12]}),[.35],slam),
  pump(['listen','소리에 멈칫하는 경계',englishOverrides.A002,4.35,true,.32,44,
    [[0,'경계'],[.27,'소리 감지'],[.46,'숨죽이기'],[.8,'확인']],['대기','호흡']],
    t=>{
      const alert=arch(t,.165,.27,.486,.86)
      return {grip:[-.16,.002+.073*alert+.009*wave(t*2),.256],angle:[39-22*alert,44-24*alert,-12*alert],
        x:-.05+.097*alert,y:.88-.123*alert+.009*wave(2*t),turn:7-26*alert,lean:9+11*alert,
        scan:22*wave(t)-31*arch(t,.16,.23,.46,.77),tilt:11*alert}
    }),
  pump(['rack','산탄총 펌프 조작',englishOverrides.A003,1.56,false,.465,68,
    [[0,'잡기'],[.26,'고정'],[.448,'펌프 당기기'],[.69,'밀기'],[.91,'복귀']],['펌프','조작']],
    t=>({grip:pumpGuard(t),angle:[8-33*arch(t,0,.39,.56,1),28+12*wave(t),-17],
      x:-.04*wave(t),turn:8-19*arch(t,.21,.5,.9),look:19*arch(t,.01,.22,.7,.99)}),[],cycle),
  pump(['stagger','밀려나며 산탄총 사격',englishOverrides.A004,2.64,false,.412,-58,
    [[0,'위협 감지'],[.2,'뒷걸음'],[.4,'발사'],[.6,'착지'],[.87,'균형 회복']],['후퇴','반동']],
    t=>{
      const fall=arch(t,.08,.38,.57,.98),step=ramp(t,.09,.37),drag=ramp(t,.54,.87)
      return {ready:.12*fall,y:.85-.17*fall,z:-.26*step-.102*drag,x:-.092*fall,
        lean:12-24*fall,bank:16*fall,grip:[-.18,.012,.336],angle:[25-19*fall,19,9*fall],
        feet:{...wide,ankleR:[-.205,.08+.13*arch(t,.09,.21,.37),-.18-.43*step],
          ankleL:[.217,.08+.065*arch(t,.54,.72,.87),.155-.337*drag]}}
    },[.4],t=>-.094*arch(t,.66,.753,.855)),
  pump(['sweep','허리 높이 연속 사격',englishOverrides.A005,3.26,false,.592,31,
    [[0,'준비'],[.19,'첫 발'],[.313,'펌프 당기기'],[.583,'두 번째 발'],[.738,'펌프 당기기']],['반동','연속 사격']],
    t=>({ready:.26*twoSight(t),angle:[-11,9,-5],grip:[-.213,-.077,.251],
      turn:28-59*ramp(t,.253,.535)+27*ramp(t,.72,1),scan:-17*arch(t,.205,.35,.56),
      x:.119*wave(t,.062),y:.78-.067*wave(t*2,-.18),lean:14,bank:9*wave(t)}),[.19,.583],twoPumps),
  pump(['barricade','산탄총 가로막기',englishOverrides.A006,1.91,false,.425,-20,
    [[0,'대기'],[.16,'당기기'],[.4,'막기'],[.54,'버티기'],[.9,'복귀']],['방어','밀기']],
    t=>{
      const a=arch(t,.13,.375,.54,.93)
      return {grip:[-.177,.023+.212*a,.236+.162*a],angle:[17-28*a,32+53*a,-23-29*a],
        turn:block(t)*-.52,lean:7+12*a,y:.88-.161*a,z:.107*a,x:-.077*a,tilt:11*a,look:15*a}
    }),
  pump(['rush','산탄총을 안고 달리기',englishOverrides.A007,1.82,true,.595,-34,
    [[0,'왼발 디딤'],[.145,'발로 밀기'],[.25,'오른발 디딤'],[.537,'뒤돌아보기'],[.895,'발로 밀기']],['달리기','이동','추격전']],
    t=>{
      const check=arch(t,.245,.484,.601,.873),step=t*2
      return {feet:walk(step,.57,.259,.119),y:.79-.045*wave(2*step),x:.044*wave(step),
        lean:25+3*wave(step*2)-11*check,turn:13*wave(step,.17)-36*check,bank:6*wave(step)-7*check,
        scan:-55*check,look:4-8*check,grip:[-.174,.003+.035*wave(step*2,-.12),.274],
        angle:[-29+5*wave(step)-12*check,60,-19+8*wave(step)]}
    }),
  pump(['duck','머리 숙여 잔해 통과',englishOverrides.A008,2.95,false,.39,-31,
    [[0,'진입'],[.235,'숙이기'],[.51,'통과'],[.8,'일어서기']],['은신','전진']],
    t=>{
      const a=arch(t,0,.26,.625,.99),u=ramp(t,.16,.51),v=ramp(t,.52,.91)
      return {y:.847-.28*a,z:-.381+.368*u+.365*v,x:.085*wave(t),lean:9+43*a,look:35*a,
        angle:[20-33*a,34+32*a,-25],grip:[-.168,-.028,.296],turn:9*wave(t),bank:-14*a,
        feet:{...wide,ankleR:[-.18,.08+.13*arch(t,.16,.33,.51),-.54+.745*u],
          ankleL:[.183,.08+.118*arch(t,.52,.736,.91),-.216+.767*v]}}
    },[],undefined,overhang),
]

// The free hand follows its own arcs in the chest frame, with explicit local
// contact targets where it touches the cylinder or hammer instead.
const drawHand=path([0,[-.328,-.331,.046]],[.114,[-.336,-.199,.087]],
  [.216,[-.293,-.034,.254]],[.396,[-.191,.075,.466]],[.485,[-.175,.074,.497]],
  [.72,[-.201,.097,.423]],[1,[-.218,-.005,.295]])
const drawMuzzle=path([0,[68,-14,-2]],[.132,[59,-11,-16]],[.261,[3,12,-9]],
  [.35,[-14,21,-4]],[.68,[-13,22,0]],[1,[20,21,-9]])
const drum=curve([0,0],[.227,0],[.315,1],[.714,1],[.794,0],[1,0])
const cradle=path([0,[.054,-.018,.009]],[.15,[.116,-.042,.045]],
  [.24,[.082,.026,.059]],[.334,[.131,.031,.058]],[.441,[.203,.044,.077]],
  [.539,[.126,.038,.067]],[.683,[.13,.037,.053]],[.719,[.132,.036,.057]],
  [.801,[.057,.044,.06]],[.894,[.104,.004,.062]],[1,[.054,-.018,.009]])
const tumble=curve([0,0],[.33,0],[.465,294],[.557,358],[.64,360],[1,360])
const fanFire=[.325,.453,.581]
const press=(t:number)=>fanFire.reduce((a,time)=>a+arch(t,time-.079,time-.008,time+.045),0)
const turnAway=curve([0,0],[.15,-26],[.395,51],[.58,55],[.88,23],[1,19])
const drop=curve([0,0],[.255,.77],[.42,1],[.648,.88],[1,.05])
const corner=curve([0,0],[.193,.052],[.42,1],[.586,1],[.8,.43],[1,.16])
const stumble=path([0,[.182,.059,.166]],[.3,[.103,.103,.19]],[.78,[.084,.099,.201]],[1,[.182,.059,.166]])
export const revolver:Motion[]=[
  six(['draw','리볼버 허리 사격',englishOverrides.A009,1.72,false,.408,-73,
    [[0,'대기'],[.114,'뽑기'],[.26,'들어 올리기'],[.394,'발사'],[.71,'회수']],['속사','한 손','반동']],
    t=>{
      const a=arch(t,.04,.35,.46,.96)
      return {angle:drawMuzzle(t),grip:drawHand(t),turn:3-25*a,lean:5+8*a,
        look:4-4*a,scan:24*arch(t,0,.19,.67,1),x:-.044+.115*a,y:.891-.12*a,
        bank:-9*arch(t,0,.14,.42),free:[.248-.169*a,-.233+.336*a,.169+.043*a]}
    },[.394]),
  six(['cylinder','회전 탄창 열어 확인',englishOverrides.A010,3.36,false,.51,53,
    [[0,'준비'],[.227,'잡기'],[.315,'실린더 열기'],[.465,'회전'],[.714,'밀기'],[.794,'닫기']],['탄약','점검','실린더']],
    t=>{
      const inspect=arch(t,.012,.27,.717,.98),flick=arch(t,.311,.403,.551)
      return {grip:[-.086-.055*flick,.049+.088*inspect,.391-.054*inspect],support:cradle(t),
        angle:[26-46*inspect+9*flick,18-7*inspect,40*inspect-13*flick],x:.037*wave(t),
        turn:12-19*inspect,scan:10*inspect,lean:8+12*inspect,look:10+24*inspect,tilt:13*inspect}
    },[],{release:drum,spin:tumble}),
  six(['fan','리볼버 공이치기 연사',englishOverrides.A011,2.42,false,.465,60,
    [[0,'준비'],[.246,'손 올리기'],[.325,'첫 발'],[.453,'두 번째 발'],[.581,'세 번째 발'],[.84,'회수']],['연속 사격','속사']],
    t=>{
      const set=arch(t,.04,.263,.651,.99),strike=press(t)
      return {grip:[-.112,.06-.019*strike,.281+.13*set],angle:[28-43*set,26-11*set,-8],
        support:blend([.186,.022,.028],[.015,.194-.094*strike,-.052+.012*strike],set),
        elbowL:[1,-.58,-.26],lean:10+3*set,y:.859-.115*set,z:.034*set,
        turn:-4-12*set,scan:18*set,bank:-7*set+.9*strike,x:-.053+.097*set}
    },fanFire),
  six(['shade','눈부심 막고 주변 살피기',englishOverrides.A012,5.15,true,.438,5,
    [[0,'경계'],[.201,'눈 가리기'],[.438,'원거리 확인'],[.68,'시선 전환'],[.904,'내리기']],['수색','대기','경계']],
    t=>{
      const shade=arch(t,.06,.242,.706,.943),pan=wave(t,-.195)
      return {angle:[47-21*shade,11+7*pan,17],grip:[-.23,.015-.163*shade,.194+.044*pan],
        turn:30*pan,scan:17*wave(t,-.126),look:-15*shade+4*wave(2*t),tilt:3*pan,
        free:blend([.281,-.238,.182],[.026,.494,.267],shade),elbowL:[1,-.29,-.47],
        y:.838+.032*shade,x:.065*pan,lean:13-17*shade,bank:5*pan}
    }),
  six(['sidestep','옆으로 빠져 리볼버 사격',englishOverrides.A013,2.15,false,.514,-26,
    [[0,'경계'],[.17,'회피'],[.37,'착지'],[.5,'발사'],[.853,'발 모으기']],['회피','조준','두 손']],
    t=>{
      const a=drop(t),u=ramp(t,.072,.379),v=ramp(t,.445,.829)
      return {ready:corner(t),turn:turnAway(t)-20,aim:[0,-14,0],
        x:-.29+.354*u+.239*v,y:.846-.223*a,bank:-18*arch(t,0,.198,.385)+12*arch(t,.27,.437,.79),
        angle:[14,25,-7],grip:[-.082,.012,.293],
        feet:{...wide,ankleL:[-.104+.596*u,.08+.138*arch(t,.072,.221,.379),.114],
          ankleR:[-.477+.602*v,.08+.09*arch(t,.445,.647,.829),-.139]}}
    },[.5]),
  six(['limp','옆구리 감싸고 뒷걸음',englishOverrides.A014,1.95,true,.283,29,
    [[0,'한 발 물러서기'],[.28,'통증'],[.53,'발 끌기'],[.764,'주변 확인']],['부상','후퇴','이동']],
    t=>{
      const hurt=arch(t,.019,.263,.33,.594),check=arch(t,.34,.741,.99)
      return {feet:walk(1-t,.31,.077),angle:[28+24*hurt-36*check,13+9*check,6-8*hurt],
        grip:[-.277,.055-.198*hurt+.091*check,.274+.158*check],free:stumble(t),
        lean:18+22*hurt-11*check,turn:14*wave(t),scan:-18*wave(t),look:7+28*hurt-10*check,
        x:.05*wave(1-t),y:.828-.071*hurt+.012*wave(2*t),bank:14+8*hurt}
    }),
  six(['empty','빈 총에 놀라 움찔',englishOverrides.A015,2.56,false,.53,36,
    [[0,'조준'],[.206,'불발'],[.399,'움찔'],[.62,'총 확인'],[.878,'후퇴']],['불발','당황']],
    t=>{
      const startle=arch(t,.216,.394,.45,.837),check=arch(t,.404,.617,.79,.997)
      return {ready:1-ramp(t,.219,.426),grip:[-.264+.143*check,.146+.06*check,.314],
        free:[.111+.34*startle,.131+.142*startle,.258+.103*startle],
        angle:[-17+39*check,17+53*check,8-63*check],x:-.052-.052*check,
        turn:-14-17*startle+38*check,y:.85-.157*startle,z:-.106*startle,
        lean:11-27*startle+11*check,look:18*check,tilt:-16*check,scan:12-26*startle}
    },[],{spin:t=>60*ramp(t,.16,.216)}),
  six(['standdown','한 손 들고 총 내리기',englishOverrides.A016,3.47,false,.785,-36,
    [[0,'대치'],[.28,'손 들기'],[.483,'총구 내리기'],[.76,'정지']],['경계 해제','항복']],
    t=>{
      const up=ramp(t,.118,.586),down=ramp(t,.27,.784),check=arch(t,.528,.738,.998)
      return {free:blend([.135,.137,.344],[.319,.623,.174],up),elbowL:[1,-.2,-.51],
        grip:blend([-.162,.181,.493],[-.39,-.257,.119],down),angle:[-13+79*down,9-32*down,31*down],
        y:.772+.111*up,x:.057-.086*up,lean:13-17*up,turn:-11+22*down,
        scan:11-14*up-23*check,tilt:-8*check,z:.053-.115*up,look:-4+9*check}
    }),
]

// Hunting rifle. Hold the rifle diagonally across the chest for the moving
// bolt so the left glove can reach it without releasing the trigger grip.
const boltTravel=curve([0,0],[.35,0],[.46,-.083],[.532,-.083],[.657,0],[1,0])
const boltRoll=curve([0,0],[.144,-22],[.267,-91],[.68,-98],[.805,-42],[1,0])
const boltRoute=path([0,[0,.028,.277]],[.09,[0,.028,.277]],[.178,[-.032,.096,.218]],
  [.221,[-.091,.116,.087]],[.322,[-.082,.038,-.034]],[.705,[-.082,.038,-.034]],
  [.782,[-.106,.084,.086]],[.881,[-.052,.098,.22]],[.96,[0,.028,.277]])
const rifleBrace=curve([0,.1],[.244,.99],[.36,1],[.637,1],[.798,.75],[1,.025])
const heelStep=curve([0,0],[.22,.12],[.47,.54],[.58,.48],[.91,.98],[1,1])
const lever=curve([0,0],[.182,-22],[.336,72],[.437,58],[.583,37],[.829,-6],[1,0])
const vaultLine=path([0,[-.153,.06,.281]],[.16,[-.212,.144,.193]],[.3,[-.127,.18,.397]],
  [.353,[-.04,.216,.469]],[.508,[-.105,.151,.363]],[.765,[-.191,.091,.235]],[1,[-.153,.06,.281]])
export const hunting:Motion[]=[
  hunter(['steady','숨을 고르고 조준 사격',englishOverrides.A017,3.63,false,.576,-66,
    [[0,'준비'],[.244,'견착'],[.36,'숨 고르기'],[.566,'발사'],[.847,'총구 내리기']],['저격','조준','반동']],
    t=>{
      const calm=arch(t,.215,.381,.557,.742),breathe=(1-calm)*wave(2*t,.125)
      return {ready:rifleBrace(t),turn:-12-2*breathe,scan:11+4*breathe,aim:[2*breathe,11,0],
        x:-.031+.046*calm,z:.048*rifleBrace(t),angle:[24,35,-16],y:.813+.014*breathe,lean:14+2*breathe}
    },[.566]),
  hunter(['bolt','사냥총 볼트 당기고 밀기',englishOverrides.A018,2.54,false,.503,-55,
    [[0,'준비'],[.206,'총 기울이기'],[.322,'볼트 잡기'],[.46,'당기기'],[.657,'밀기'],[.96,'다시 잡기']],['볼트','재장전']],
    t=>{
      const a=arch(t,.035,.296,.695,.953)
      return {turn:5-24*a,grip:[-.128+.082*a,.047+.042*a,.321+.06*a],
        angle:[12-28*a,23+21*a,boltRoll(t)],y:.874-.062*a,look:3+22*a,tilt:13*a,
        x:.03*wave(t,-.16),support:add(boltRoute(t),[0,0,boltTravel(t)]),elbowL:[.72,-.71,-.71]}
    },[],boltTravel),
  hunter(['spoor','짐승 발자국 조사',englishOverrides.A019,4.64,true,.493,-44,
    [[0,'기척 듣기'],[.24,'몸 낮추기'],[.438,'발자국 짚기'],[.586,'흔적 따라가기'],[.814,'주변 확인']],
    ['발자국','추적','조사']],
    t=>{
      const down=arch(t,.058,.351,.613,.929),trace=ramp(t,.442,.602),listen=arch(t,.645,.806,.995)
      const touch=arch(t,.19,.426,.605,.816)
      return {feet:squat,lean:11+61*down,look:7+59*down-6*listen,scan:31*listen-17*trace*down,
        y:.856-.516*down,z:-.05+.097*down,x:-.04+.089*down,bank:5*down,
        turn:-12+14*down+16*listen,grip:[-.178-.152*down,.009-.1*down,.286-.049*down],
        angle:[-32-115*down,41-35*down,-6-24*down],
        reachL:a=>blend(a.world([.211,.054,.422]),[.17-.113*trace,.067+.036*trace,.332+.166*trace],touch),
        elbowL:[1,-.42,-.72]}
    },[],undefined,spoor),
  hunter(['cover','무릎 꿇고 조준경 덮개 열기',englishOverrides.A020,4.32,false,.568,53,
    [[0,'준비'],[.173,'발 빼기'],[.345,'무릎 대기'],[.464,'덮개 잡기'],[.641,'덮개 열기'],[.917,'조준경 확인']],
    ['조준경','덮개','점검']],
    t=>{
      const a=ramp(t,.017,.345),step=ramp(t,.022,.222),reach=arch(t,.27,.459,.676,.828)
      const foot=58*step,aim=ramp(t,.713,.917)
      const hand=blend([0,.028,.277],tab(t),reach)
      hand[0]+=.095*arch(t,.267,.363,.461)+.123*arch(t,.674,.74,.833)
      return {ready:aim,turn:-10+19*reach,aim:[-3,10,0],x:.029*a,
        look:6+24*reach-7*aim,angle:[-24,32,-6],grip:[-.175,.038,.274],support:hand,
        braced:true,lean:10+7*a,y:.858-.3626*a,z:.043*a,feet:{
          ankleL:[.177,.08,.314],ankleR:[-.183,.08+.097*step+.09*arch(t,.02,.128,.222),-.195-.203*step],
          footR:[foot,-9,0],footL:[0,6,0],poleL:[.36,.54,.79],poleR:[-.23,.128,.62]}}
    },[],undefined,cover),
  hunter(['balance','기우는 발판 건너기',englishOverrides.A021,3.18,false,.513,-32,
    [[0,'진입'],[.253,'한 발 디딤'],[.46,'발판 기울기'],[.648,'바로잡기'],[.89,'다음 발']],['균형','발판','이동']],
    t=>{
      const wobble=arch(t,.183,.455,.683)-.53*arch(t,.49,.646,.91),a=ramp(t,.042,.302),b=ramp(t,.618,.927)
      const angle=plankAngle(t),toDeck=(x:number,y:number,z:number)=>point(axis,[angle,0,0],[x,y,z])
      const z=-.291+.584*heelStep(t)
      return {x:.054*wave(t)-.113*wobble,y:.842-.047*wobble+toDeck(0,0,z)[1],z,
        angle:[-3,76,-39+17*wobble],grip:[-.231,.102+.037*wobble,.291],support:[0,.044,.383],
        lean:18-7*wobble,bank:24*wobble,look:27-16*wobble,turn:-8+9*wave(t),
        feet:{ankleL:toDeck(.075,.08+.14*arch(t,.042,.174,.302),-.426+.567*a),
          ankleR:toDeck(-.074-.145*arch(t,.291,.47,.812),.08+.223*arch(t,.322,.496,.644,.927),-.138+.594*b),
          footL:[angle,0,0],footR:[angle,-24*arch(t,.322,.502,.789),0]}}
    },[],undefined,crossing),
  hunter(['track','머리 위 표적 따라 쏘기',englishOverrides.A022,2.87,false,.615,54,
    [[0,'탐색'],[.149,'포착'],[.362,'올려다보기'],[.603,'발사'],[.856,'시선 전환']],['추적','조준','상향 사격']],
    t=>{
      const pan=ramp(t,.076,.787),high=arch(t,.13,.49,.713,.98)
      return {ready:arch(t,.074,.336,.635,.973),turn:24-63*pan,aim:[-36*high,12,0],
        lean:14-35*high,bank:-9*wave(t),y:.853-.124*high,x:.076*wave(t),
        scan:8-21*arch(t,.063,.282,.463),look:-38*high,support:[0,.028,.277-.042*high]}
    },[.603]),
  hunter(['break','개머리판으로 널판 깨기',englishOverrides.A023,barricade.duration,false,.389,40,
    [[0,'경계'],[.182,'뒤로 당기기'],[.318,'널판 치기'],[.507,'파편 피하기'],[.914,'복귀']],['개머리판','널판','파괴']],
    t=>{
      const hit=arch(t,.151,.351,.69),step=ramp(t,.109,.335),flinch=arch(t,.358,.507,.698)
      return {grip:vaultLine(t),angle:[-8+11*hit,55+lever(t)*.91,17-32*hit],
        turn:18-.62*lever(t),scan:-8+.55*lever(t)-31*flinch,lean:10+14*hit-16*flinch,bank:-14*hit+16*flinch,
        y:.831-.119*hit-.102*flinch,x:.067*hit+.098*flinch,z:.147*hit+.033*step-.072*flinch,
        feet:{...wide,ankleL:[.214,.08+.117*arch(t,.109,.224,.335),.153+.211*step]}}
    },[],undefined,barricade),
  hunter(['rest','사냥총을 세워 숨 돌리기',englishOverrides.A024,5.67,true,.431,-38,
    [[0,'경계'],[.294,'총 세우기'],[.476,'이마 닦기'],[.703,'옆을 살피기'],[.936,'복귀']],['피로','대기','한 손']],
    t=>{
      const b=wave(2*t),up=arch(t,.013,.235,.768,.97),wipe=arch(t,.19,.366,.592,.742)
      return {angle:[4-83*up+3*b,32-24*up,-15*up],grip:[-.194-.136*up,.038-.109*up+.015*b,.284-.093*up],
        free:blend([.128,.035,.458],[.134-.208*ramp(t,.322,.602),.445,.193],wipe),
        elbowL:[1,-.38,-.47],x:-.084*up,y:.855+.024*b,turn:7-16*up,scan:29*arch(t,.556,.726,.938),
        look:6+18*wipe-13*arch(t,.57,.699,.908),bank:-6*up,lean:12-7*up+3*b}
    }),
]
export default [...shotgun,...revolver,...hunting]
