import {wave} from '../pose'
import type {Motion,V} from '../types'
import {Actor,arch,blend,curve,path,ramp,squat,wide,point} from './action'
import {axle,battery,chest,drawer,drum,gate,motor,segments,slats,winch} from './salvageProps'
import {work,place,socket,type Placement} from './scene'
import {englishOverrides} from './lang'

// The chisel end and the left glove follow the lid as it rises.
// Once the latch pops, only the glove lifts. The bar comes clear on the right.
const lidPitch=curve([0,0],[.24,0],[.329,4.5],[.387,.6],[.532,32],[.727,71],[.793,65],[1,67])
const barPitch=curve([0,-12],[.151,3],[.24,0],[.329,9],[.387,5],[.532,31],[.69,10],[1,-6])
const pry=work('salvage',['pry','쇠지레로 고철 상자 열기',englishOverrides.A025,3.28,false,.621,59,
  [[0,'준비'],[.222,'틈에 넣기'],[.329,'걸쇠 흔들기'],[.532,'잠금 해제'],[.727,'뚜껑 들기'],[.9,'상자 확인']],
  ['쇠지레','상자','고철']],chest,t=>{
  const low=arch(t,.008,.218,.393,.72),lift=ramp(t,.39,.694),inspect=ramp(t,.779,1)
  const actor=new Actor({x:-.061*low+.076*lift,y:.826-.224*low+.025*lift-.085*inspect,
    z:-.062+.078*low+.18*lift,lean:19+19*low+5*lift+12*inspect,look:46+11*low-18*lift+27*inspect,
    turn:6-12*low-9*lift,bank:6*low-7*lift,feet:squat})
  const CacheLid=place([0,.645,.95],[lidPitch(t),0,0])
  const wedge=socket(CacheLid,[-.191,0,-.435])
  const inSeam=blend([-.213,.93,.43],wedge,ramp(t,.021,.222))
  const PryBar=place(blend(inSeam,[-.441,.707,.397],ramp(t,.542,1)),[barPitch(t),23+14*arch(t,.25,.5,.75)-28*ramp(t,.551,1),0])
  actor.hand('R',socket(PryBar,[0,.22,-.267]),[-1,-.72,-.59])
  const handle=socket(CacheLid,[.153,.034,-.52])
  actor.hand('L',blend(actor.world([.3,-.22,.229]),handle,arch(t,.045,.217,.77,.982)),[1,-.54,-.41])
  return {actor,nodes:{CacheLid,PryBar}}
},{pitch:17,focus:[0,.83,.338]})

// Each galvanized strip rides up the same channel and stacks inside the hood.
const railHeight=curve([0,.378],[.195,.378],[.319,.503],[.361,.478],[.548,1.141],[.647,1.238],
  [.815,1.842],[.869,1.809],[1,1.81])
const shutter=work('salvage',['shutter','철제 셔터 밀어 올리기',englishOverrides.A026,3.53,false,.731,-132,
  [[0,'웅크리기'],[.196,'손잡이 잡기'],[.319,'걸림'],[.548,'가슴 높이'],[.815,'밀어 올리기'],[.94,'놓기']],
  ['셔터','문','양손']],gate,t=>{
  const squatDown=arch(t,0,.192,.366,.602),over=ramp(t,.55,.828),push=arch(t,.329,.502,.678)
  const actor=new Actor({y:.807-.386*squatDown+.103*over,z:-.028+.052*squatDown+.063*push+.12*over,
    x:.026*wave(t*2),lean:17+25*squatDown-16*over,look:44+14*squatDown-32*push-82*over,
    bank:-7*wave(t*2),feet:squat})
  const LiftRail=place([0,railHeight(t),.51])
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1,weight=arch(t,.067,.188+.003*s,.845+.013*s,.99)
    actor.hand(side,blend(actor.world([.283*s,-.132+.19*over,.287]),socket(LiftRail,[.262*s,0,0]),weight),[s,-.52,-.46])
  }
  const nodes:Record<string,Placement>={LiftRail}
  for(let i=0;i<slats;i++){
    const y=LiftRail.pos[1]+.044+i*.119
    const h=y<1.91?y:y>2.02?1.965:1.965-(2.02-y)**2/.22
    nodes['ShutterSlat'+i]=place([0,h,.624+i*.001])
  }
  return {actor,nodes}
},{pitch:8,focus:[0,1.06,.39]})

const reachCell=path([0,[-.34,1.05,.208]],[.28,[-.304,1.167,.37]],[.356,[-.142,1.158,.485]],
  [.436,[-.135,.98,.5]])
const turnCell=path([.446,[90,0,0]],[.55,[61,0,0]],[.65,[17,0,3]],[.71,[0,0,19]],
  [.79,[-5,0,29]],[.85,[-5,0,24]],[1,[-24,5,14]])
const drawCell=path([.465,[-.135,.98,.5]],[.553,[-.143,1.194,.482]],
  [.698,[-.203,1.339,.421]],[.836,[-.094,1.488,.394]],[1,[-.139,1.396,.37]])
const search=work('salvage',['fuse','서랍에서 전력 셀 회수',englishOverrides.A027,3.86,false,.836,111,
  [[0,'탐색'],[.11,'손잡이 잡기'],[.297,'서랍 열기'],[.446,'전력 셀 잡기'],[.689,'서랍 닫기'],[.841,'상태 확인']],
  ['서랍','전력 셀','전력 셀 회수']],drawer,t=>{
  const opened=arch(t,.112,.297,.572,.722),study=ramp(t,.62,.863),lean=arch(t,.283,.439,.56)
  const actor=new Actor({x:.056-.108*ramp(t,.186,.441),y:.827-.053*lean+.053*study,z:.087-.067*opened-.091*study,
    lean:21+15*lean-17*study,turn:-8+16*lean-8*study,look:29+19*opened-19*study,scan:9*study,tilt:13*study,feet:wide})
  const PartsDrawer=place([0,.82,.69-.35*opened])
  const center=socket(PartsDrawer,[-.135,.16,.16])
  const FuseCell=place(t<.465?center:drawCell(t),turnCell(t))
  actor.hand('L',blend(actor.world([.265,-.17,.26]),socket(PartsDrawer,[.166,.104,-.086]),arch(t,.01,.109,.727,.909)))
  actor.hand('R',t<.436?reachCell(t):FuseCell.pos,[-1,-.79+1.09*arch(t,.125,.348,.526,.713),-.47])
  return {actor,nodes:{PartsDrawer,FuseCell}}
},{pitch:19,focus:[0,.84,.358]})


// Cord segments overlap as the starter spring rewinds.
// The visible length always spans the fairlead and the T-grip.
const pull=curve([0,.12],[.153,.105],[.348,.707],[.415,.725],[.647,.233],[.746,.16],[.92,.133],[1,.12])
const wheelSpin=curve([0,0],[.14,0],[.353,322],[.467,463],[.672,591],[.92,720],[1,720])
const crankStart=work('salvage',['starter','발전기 시동줄 당기기',englishOverrides.A028,2.24,true,.371,-53,
  [[0,'몸 낮추기'],[.151,'예비 동작'],[.353,'힘껏 당기기'],[.468,'되감기'],[.748,'다시 잡기']],
  ['발전기','시동줄','당기기']],motor,t=>{
  const snap=arch(t,.127,.383,.431,.81),windup=arch(t,0,.115,.215)
  const actor=new Actor({y:.619+.111*snap-.037*windup,x:-.098*snap,z:.024-.064*snap+.044*windup,
    lean:43-17*snap+5*windup,turn:-7-27*snap,bank:-4-12*snap,
    look:50-13*snap,scan:11+21*snap,feet:wide})
  const eye:V=[-.175,.647,.582],axis:V=[-32,27,0],length=pull(t)
  const StarterHandle=place(point(eye,axis,[0,length,0]),axis)
  const Flywheel=place([-.162,.33,.533],[0,0,wheelSpin(t)])
  const nodes:Record<string,Placement>={StarterHandle,Flywheel}
  for(let i=0;i<segments;i++){
    const y=i*(length-.092)/(segments-1)
    nodes['PullCord'+i]=place(point(eye,axis,[0,y,0]),axis)
  }
  actor.hand('L',[.212,.627,.532],[.9,-.58,-.58])
  actor.hand('R',StarterHandle.pos,[-1,-.43,-.63])
  return {actor,nodes}
},{pitch:15,focus:[0,.805,.27]})

const batteryLift=path([0,[0,.299,.625]],[.251,[0,.299,.625]],[.31,[0,.325,.625]],[.34,[0,.302,.625]],
  [.515,[-.016,.744,.493]],[.657,[-.166,.855,.318]],[.797,[-.409,.753,.074]],[.926,[-.604,.863,-.04]],[1,[-.589,.819,-.036]])
const carry=work('salvage',['battery','폐배터리 들어 옮기기',englishOverrides.A029,4.14,false,.675,-55,
  [[0,'발 벌리기'],[.23,'양손 잡기'],[.31,'무게 확인'],[.515,'들어 올리기'],[.788,'방향 전환'],[.952,'안정']],
  ['배터리','무게','운반']],battery,t=>{
  const stoop=arch(t,0,.194,.341,.565),strain=arch(t,.33,.405,.596),step=ramp(t,.534,.818),follow=ramp(t,.792,.986)
  const pivot=ramp(t,.515,.918)
  const actor=new Actor({y:.813-.369*stoop-.082*arch(t,.593,.769,.96)+.02*follow,
    x:.033-.246*step-.082*follow,z:.039+.021*stoop-.225*step-.091*follow,
    lean:13+31*stoop-14*strain-8*pivot,look:31+27*stoop-17*ramp(t,.43,.653),
    turn:-44*pivot,scan:-24*arch(t,.472,.631,.872),hips:-39*pivot,bank:-6*strain+6*arch(t,.598,.75,.88),
    feet:{...squat,ankleR:[-.232-.294*step,.08+.111*arch(t,.534,.679,.818),-.059-.404*step],
      footR:[0,-25-20*step,0],ankleL:[.237-.452*follow-.094*(1-ramp(t,.01,.139)),.08+.048*arch(t,.01,.07,.139)+.103*arch(t,.792,.88,.986),.028-.109*follow],
      footL:[0,23-55*follow,0],poleL:[.63-1.15*pivot,.43,.78],poleR:[-.63-.64*pivot,.43,.68-.49*pivot]}})
  const Battery=place(batteryLift(t),[4*strain+3*pivot,-44*pivot,2*arch(t,.25,.31,.34)-4*strain+4*arch(t,.631,.806,.969)])
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1
    actor.hand(side,blend(actor.world([.331*s,-.21,.297]),socket(Battery,[s*.293,.144,0]),ramp(t,.068,.223)),[.89*s,-.61,-.64])
  }
  return {actor,nodes:{Battery}}
},{pitch:18,focus:[-.155,.815,.14]})

// The hub remains concentric with its spindle until the back lip is clear.
const wheelPosition=path([0,[0,.739,.639]],[.319,[0,.739,.639]],[.444,[0,.739,.566]],
  [.577,[0,.739,.344]],[.679,[-.064,.694,.227]],[.858,[-.163,.321,.171]],[.914,[-.163,.339,.171]],[1,[-.163,.321,.171]])
const twist=curve([0,0],[.175,0],[.252,-15],[.345,13],[.445,-8],[.577,-3],[.868,0],[1,0])
const removeWheel=work('salvage',['wheel','차축에서 바퀴 빼기',englishOverrides.A030,3.63,false,.612,-69,
  [[0,'접근'],[.171,'바퀴 잡기'],[.345,'비틀기'],[.579,'차축에서 빼기'],[.855,'내려놓기'],[.97,'놓기']],
  ['바퀴','차축','분리']],axle,t=>{
  const reach=arch(t,0,.166,.415,.64),step=ramp(t,.366,.634),replant=ramp(t,.628,.836)
  const squatDown=ramp(t,.597,.864),shake=arch(t,.169,.224,.335,.447)
  const actor=new Actor({x:-.051*step-.09*replant,z:.05+.039*reach-.31*step-.16*replant-.038*arch(t,.548,.692,.818),
    y:.81-.156*reach-.35*squatDown-.069*arch(t,.404,.549,.751),lean:14+23*reach+26*squatDown,
    bank:-4*shake*wave(5*t)+5*squatDown,turn:3*shake*wave(5*t),look:27+11*reach+29*squatDown,
    feet:{...squat,ankleR:[-.215-.136*step,.08+.114*arch(t,.366,.527,.634),-.127-.37*step],
      ankleL:[.226-.146*replant,.08+.077*arch(t,.628,.718,.836),.09-.362*replant],
      poleL:[.63+.118*arch(t,.59,.704,.811),.43,.68]}})
  const Wheel=place(wheelPosition(t),[0,22*ramp(t,.581,.85),twist(t)])
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1
    actor.hand(side,blend(actor.world([.305*s,-.188,.219]),socket(Wheel,[.258*s,.218,-.092]),arch(t,.02,.168,.896,.995)),
      [.92*s,-.43,-.78])
  }
  return {actor,nodes:{Wheel}}
},{pitch:16,focus:[0,.77,.265]})

// The barrel tips about its bottom hoop until its centre of mass passes the
// contact line. The gloves release there and the barrel drops the last few degrees.
const rollAngle=curve([0,-90],[.207,-90],[.29,-83],[.334,-88],[.487,-66],[.679,-40],[.797,-22],
  [.879,0],[.93,-3],[1,0])
const rightDrum=work('salvage',['drum','넘어간 드럼통 세우기',englishOverrides.A031,3.97,false,.631,65,
  [[0,'낮추기'],[.199,'테두리 잡기'],[.331,'힘 모으기'],[.557,'들어 올리기'],[.794,'밀어 세우기'],[.878,'착지']],
  ['드럼통','들기','세우기']],drum,t=>{
  const down=arch(t,.01,.19,.342,.626),shift=ramp(t,.326,.77)
  const left=ramp(t,.438,.638),right=ramp(t,.63,.832),push=arch(t,.611,.822,1)
  const actor=new Actor({x:-.018-.092*arch(t,.402,.543,.648)+.071*arch(t,.613,.75,.846),
    y:.808-.404*down-.101*arch(t,.418,.642,.825)-.031*arch(t,.407,.536,.641),z:-.137+.168*shift+.322*left+.193*right+.024*arch(t,.403,.515,.631),
    lean:17+31*down+17*push,turn:5-11*left+13*right,look:31+27*down-7*shift,bank:5*wave(2*t),
    feet:{...squat,ankleL:[.296+.083*left,.08+.127*arch(t,.438,.54,.638),.01+.648*left],
      ankleR:[-.299-.046*right,.08+.113*arch(t,.63,.742,.832),-.239+.563*right],
      poleL:[.70+.143*arch(t,.393,.563,.762),.472,.731+.557*left],poleR:[-.641,.464,.727+.43*right]}})
  const angles:V=[rollAngle(t),0,0]
  const FuelDrum=place(point([0,0,1.071],angles,[0,0,.244]),angles)
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1
    actor.hand(side,blend(actor.world([.316*s,-.21+.242*shift,.269+.113*push]),
      socket(FuelDrum,[.24*s,.732,.119]),arch(t,.071,.194,.738,.859)),[s,-.57,-.73])
  }
  return {actor,nodes:{FuelDrum}}
},{pitch:13,focus:[0,.814,.476]})

const handWinch=work('salvage',['winch','손 윈치 감기',englishOverrides.A032,2.34,true,.32,-128,
  [[0,'손잡이 잡기'],[.235,'위로 당기기'],[.502,'힘 싣기'],[.799,'아래로 밀기']],
  ['윈치','손잡이','회전']],winch,t=>{
  const phase=t-.022*wave(t,.082),a=-360*phase
  const rise=wave(phase),aside=wave(phase,.25)
  const actor=new Actor({x:-.068-.068*aside,y:.782+.062*rise,z:.036-.046*rise,
    lean:24-9*rise,turn:5-7*aside,scan:-9-8*aside,look:36-11*rise,bank:9-6*rise,feet:wide})
  const Crank=place([-.118,1.025,.565],[0,0,a])
  const WinchSpool=place([-.118,1.025,.87],[0,0,a])
  actor.hand('R',socket(Crank,[-.174,0,-.098]),[-1,-.71,-.46])
  actor.hand('L',[.198,1.134,.563])
  return {actor,nodes:{Crank,WinchSpool}}
},{pitch:20,focus:[0,.83,.315]})

const motions:Motion[]=[pry,shutter,search,crankStart,carry,removeWheel,rightDrum,handWinch]
export default motions
