import {Euler} from 'three'
import type {Motion,V} from '../types'
import {wave} from '../pose'
import {Actor,add,arch,blend,curve,path,q,ramp,rot,squat,sub,walk,wide} from './action'
import {place,socket,work} from './scene'
import {jade,red} from './kit'
import * as P from './waterProps'
import {englishOverrides} from './lang'

// The lever, cross grip and short end of the rocker share one pivot. A
// water column extends from inside the nozzle into the receiving bucket.
const stroke=curve([0,0],[.09,.028],[.435,.94],[.51,1],[.62,.926],[.885,.116],[1,0])
const handPump=work('water',['pump','손펌프로 물 긷기',englishOverrides.A041,1.78,true,.321,49,
  [[0,'손잡이 들기'],[.19,'내리누르기'],[.47,'물 받기'],[.8,'다시 들기']],['우물','손펌프','양동이']],
  {PumpBase:P.pumpBase,PumpLever:P.pumpHandle,Piston:P.pumpPiston,
    PumpStream:P.flow(.237,.012),PumpPail:P.bucket,PumpPool:P.freeSurface},t=>{
    const f=stroke(t),load=stroke((t+.049)%1)
    const PumpLever=place([0,1.178,.834],[39-78*f,0,0])
    const actor=new Actor({y:.895-.207*load,z:.004+.063*load,lean:4+29*load,
      look:22+17*f,turn:4*wave(t),scan:13*arch(t,.35,.524,.886),x:.024*wave(t,.09),feet:wide})
    actor.hand('R',socket(PumpLever,[-.121,0,-.469]),[-.36,-1,0])
    actor.hand('L',socket(PumpLever,[.121,0,-.469]),[.36,-1,0])
    const Piston=place(socket(PumpLever,[0,0,.104]))
    const flow=arch(t,.167,.313,.612,.771)
    const PumpStream=place([.368,.999-.238*flow,.938])
    const PumpPool=place([.368,.534+.006*flow*wave(t*6),.938],[0,0,flow*wave(5*t)*2.4])
    return {actor,nodes:{PumpLever,Piston,PumpStream,PumpPool,PumpPail:place([.368,.524,.938])}}
  },{pitch:13})

// Rope tangent at the front of the drum. Four overlapping spans telescope
// as the weighted pail rises by two full turns of the 49 mm winding radius.
const wind=curve([0,0],[.075,.01],[.21,.15],[.34,.32],[.466,.49],[.52,.53],[.711,.78],[.89,.98],[1,1])
const well=work('water',['well','우물 두레박 올리기',englishOverrides.A042,4.21,false,.632,-57,
  [[0,'손잡이 잡기'],[.21,'두레박 감기'],[.52,'다시 힘주기'],[.89,'수면 확인']],['두레박','손잡이','우물']],
  {WellFrame:P.well,Windlass:P.crank,WoodenPail:P.wellPail,
    LineA:P.cord(0),LineB:P.cord(1),LineC:P.cord(2),LineD:P.cord(3)},t=>{
    const u=wind(t),phase=2*u
    const Windlass=place([.073,1.402,.655],[-720*u,0,0])
    const lift=4*Math.PI*.049*u
    const WoodenPail=place([.073,.291+lift,.704])
    const length=1.402-(WoodenPail.pos[1]+.237)
    const span=(i:number)=>place([.073,1.402-(length-.258)*i/3,.704])
    const actor=new Actor({x:-.012+.026*wave(phase),z:.028-.041*wave(phase),
      y:.843+.052*wave(phase,.25),lean:22-9*wave(phase,.093),
      turn:9-12*wave(phase),bank:3+6*wave(phase,.19),scan:-17*wave(t,.06),
      look:25+19*ramp(t,.68,1),feet:wide})
    actor.hand('R',socket(Windlass,[-.453,.161,0]),[-.94,-1,-.36])
    actor.hand('L',[.36,1.144,.513])
    return {actor,nodes:{Windlass,WoodenPail,LineA:span(0),LineB:span(1),LineC:span(2),LineD:span(3)}}
  },{pitch:12})

const catchCup=path([0,[-.169,1.025,.353]],[.175,[-.111,.669,.339]],
  [.292,[0,.664,.49]],[.66,[0,.664,.49]],[.772,[-.096,.68,.361]],[1,[-.067,1.283,.439]])
const rain=work('water',['rain','빗물통에서 컵 채우기',englishOverrides.A043,3.78,false,.465,-56,
  [[0,'컵 준비'],[.216,'몸 낮추기'],[.35,'밸브 열기'],[.63,'밸브 잠그기'],[.953,'수위 확인']],['빗물','밸브','컵']],
  {RainBarrel:P.rainTank,Tap:P.tapHandle,RainCup:P.mug,RainStream:P.flow(.16,.012),RainWater:P.mugWater},t=>{
    const low=arch(t,.032,.248,.702,.981),open=arch(t,.31,.382,.55,.64)
    const actor=new Actor({x:-.032*low,y:.873-.305*low,z:-.031-.051*low,
      lean:9+21*low,turn:7*low-11*ramp(t,.74,1),look:31+12*low-14*ramp(t,.86,1),feet:squat})
    const Tap=place([.143,.93,.432],[0,0,78*open])
    const RainCup=place(catchCup(t)),level=-.031+.066*ramp(t,.37,.613)
    const RainWater=place(socket(RainCup,[0,level,0]))
    const RainStream=place([0,.947-arch(t,.346,.406,.571,.644)*(.947-(.664+level+.157)),.49])
    actor.hand('R',socket(RainCup,[-.132,0,0]))
    actor.hand('L',blend(actor.world([.271,-.201,.185]),socket(Tap,[.122,0,-.086]),arch(t,.069,.26,.661,.89)),[1,-.22,-1.3])
    return {actor,nodes:{RainCup,Tap,RainWater,RainStream}}
  },{pitch:15})

const canPath=path([0,[.018,.891,.356]],[.19,[-.032,1.023,.423]],[.34,[-.316,1.41,.242]],
  [.66,[-.329,1.425,.238]],[.773,[-.258,1.369,.24]],[.908,[-.106,1.016,.404]],[1,[.018,.903,.358]])
const gauge=work('water',['gauge','제리캔 잔량 확인',englishOverrides.A044,3.43,false,.462,-31,
  [[0,'무게 가늠'],[.34,'귀에 대기'],[.46,'제리캔 흔들기'],[.714,'소리 듣기'],[.947,'내려놓기']],['제리캔','잔량','청각']],
  {RationCan:P.sealedCan},t=>{
    const listen=arch(t,.126,.385,.735,.938),shake=arch(t,.359,.423,.61,.689)
    const slosh=wave(9*t,-.339)*shake
    const actor=new Actor({x:.062*listen-.014*slosh,y:.843+.048*listen-.018*wave(t*2),z:-.023*listen,
      turn:-12*listen+4*slosh,lean:13-17*listen,scan:19*listen,look:29-31*listen,tilt:21*listen,
      bank:-8*listen,feet:wide})
    const RationCan=place(add(canPath(t),[-.048*slosh,.039*slosh,.046*wave(9*t,-.077)*shake]),
      [-10*listen+12*slosh,9-12*listen,11*listen-8*slosh])
    actor.hand('R',socket(RationCan,[-.039,.248,0]),[-1.44,-1,-.7])
    actor.hand('L',socket(RationCan,[.183,-.096,0]),[.75,-1,0])
    return {actor,nodes:{RationCan}}
  })

// Rotate about a controlled lip, not the can's centre. The receiving mug
// stays on its crate, while the two hands travel on different radii.
const tipPath=path([0,[.223,1.295,.424]],[.136,[.19,1.329,.493]],[.29,[.169,1.124,.544]],
  [.395,[.171,.91,.513]],[.684,[.171,.91,.513]],[.825,[.188,1.252,.548]],[1,[.217,1.292,.43]])
const tiltCan=curve([0,-8],[.147,-33],[.272,-67],[.392,-107],[.695,-107],[.854,-41],[1,-6])
const pour=work('water',['pour','물통으로 컵에 따르기',englishOverrides.A045,3.9,false,.49,52,
  [[.079,'물통 들기'],[.248,'물통 기울이기'],[.428,'물 따르기'],[.702,'물통 세우기'],[.95,'회수']],['배급','제리캔','컵']],
  {PourStand:P.cupStand,RationMug:P.mug,PourCan:P.pouringCan,PourStream:P.flow(.149,.009),Serving:P.mugWater},t=>{
    const reach=arch(t,.04,.345,.734,.971),pitch=tiltCan(t)
    const actor=new Actor({x:-.057+.071*reach,y:.863-.069*reach,
      z:.024*reach,turn:-14+22*reach,lean:8+13*reach,look:24+17*reach,tilt:-11*reach})
    const lip=tipPath(t),angles:V=[0,0,pitch]
    const PourCan=place(sub(lip,rot([.205,.204,0],q(angles))),angles)
    const RationMug=place([.171,.796,.513],[0,143,0])
    const level=-.032+.07*ramp(t,.425,.683)
    const Serving=place(socket(RationMug,[0,level,0]))
    const spout:V=[0,0,pitch+107],flow=arch(t,.398,.452,.643,.69)
    const PourStream=place(add(lip,rot([0,.149-flow*(.91-.796-level+.004),0],q(spout))),spout)
    actor.hand('R',socket(PourCan,[-.072,-.14,-.142]),[-1.44,-1,-.35])
    actor.hand('L',socket(PourCan,[-.013,.178,-.161]),[.56,-1.8,-.7])
    return {actor,nodes:{RationMug,PourCan,PourStream,Serving}}
  },{pitch:17})

const filterPath=path([0,[0,1.003,.529]],[.235,[0,1.003,.529]],[.3,[0,.892,.529]],
  [.369,[-.137,.925,.449]],[.443,[-.294,.923,.529]],[.479,[-.294,.877,.529]])
const swap=work('water',['filter','정수 필터 교체',englishOverrides.A046,4.94,false,.377,-62,
  [[.12,'필터 잡기'],[.235,'잠금 풀기'],[.45,'분리'],[.575,'새 필터 들기'],[.844,'돌려 끼우기'],[.96,'확인']],
  ['정수기','교체','필터']],
  {FilterStation:P.filterRack,UsedFilter:P.cartridge(red),FreshFilter:P.cartridge(jade)},t=>{
    const x=.085*wave(t,-.46),twist=ramp(t,.13,.228),lock=ramp(t,.784,.87)
    const actor=new Actor({x,y:.799-.126*arch(t,.193,.452,.55,.843),z:.011,lean:13+7*wave(t,-.213),
      turn:12*wave(t,-.355),scan:26*wave(t,-.435),look:23+21*arch(t,.237,.44,.553,.736),
      bank:-7*wave(t,-.35),feet:squat})
    const UsedFilter=place(filterPath(t),[0,68*twist,0])
    const [fx,fy,fz]=filterPath(1-t)
    const FreshFilter=place([-fx,fy,fz],[0,-68*(1-lock),0])
    const left=arch(t,.394,.507,.882,.98),right=arch(t,.018,.117,.484,.626)
    actor.hand('R',blend(actor.world([-.285,-.218,.186]),socket(UsedFilter,[.006,0,-.064]),right),[-.66,-1,-.38])
    actor.hand('L',blend(actor.world([.258,-.196,.212]),socket(FreshFilter,[.005,0,-.064]),left))
    return {actor,nodes:{UsedFilter,FreshFilter}}
  },{pitch:15})

// Seal against the round drinking port on the respirator rather than
// sending a bottle through the visor. The straw follows both head joints.
const drinkHeight=curve([0,0],[.144,.46],[.337,1],[.718,1],[.894,.32],[1,0])
const drink=work('water',['sip','수통으로 갈증 풀기',englishOverrides.A047,3.73,false,.601,61,
  [[0,'수통 잡기'],[.19,'들어 올리기'],[.337,'급수구 연결'],[.571,'한 모금'],[.79,'내리기']],['수분 보충','수통','호흡기']],
  {TrailFlask:P.canteen},t=>{
    const u=drinkHeight(t),sip=arch(t,.344,.449,.659,.846),swallow=wave(t*5)*sip
    const actor=new Actor({y:.857+.034*sip,x:-.029+.061*u,z:-.024*u,turn:6-15*u,
      lean:13-15*u-6*sip,tilt:-7*u,look:26-32*u-22*sip-2*swallow,feet:wide})
    const neck=q(actor.p.neck!)
    const origin=add([0,.26,0],rot([0,.09,0],neck))
    const head=neck.multiply(q(actor.p.head!))
    const mouth=actor.world(add(origin,rot([0,-.037,.156],head)))
    const angle:V=[-4-71*u-35*sip+2.8*swallow,8+12*u,-11+12*u]
    const stop=sub(mouth,rot([0,.223,0],q(angle)))
    const arc=arch(t,.15,.249,.337)+arch(t,.718,.81,.905)
    const TrailFlask=place(add(blend([-.237,.931,.29],stop,u),[0,0,.056*arc]),angle)
    actor.hand('R',socket(TrailFlask,[-.106,-.018,0]),[-.67,-1,-.43])
    const brace=actor.world([.119,.144,.163])
    actor.hand('L',blend(actor.world([.26,-.26,.205]),brace,arch(t,.195,.379,.689,.883)))
    return {actor,nodes:{TrailFlask}}
  })

const carry=work('water',['carry','양동이 두 개 운반',englishOverrides.A048,1.69,true,.142,31,
  [[0,'왼발 디딤'],[.256,'균형 잡기'],[.5,'오른발 디딤'],[.756,'무게 이동']],['양동이','걷기','운반']],
  {LeftBail:P.bail,RightBail:P.bail,LeftPail:P.blueBucket,RightPail:P.bucket,
    LeftWater:P.freeSurface,RightWater:P.freeSurface},t=>{
    const y=.841-.027*wave(2*t),x=.043*wave(t,.013)
    const actor=new Actor({x,y,feet:walk(t,.414,.096,.14),lean:9+2.2*wave(t*2,-.1),
      turn:-6*wave(t,.25),bank:-2.8*wave(t),look:12+7*wave(t,.21),scan:9*wave(t,-.26)})
    function load(s:number){
      const swing=s*wave(t,.193)
      const grip:V=[s*.442+x*.69,y-.002+.018*s*wave(t,.1),.033-.118*swing]
      const handle:V=[11*s*wave(t,.12),s*(7+4*wave(t,.17)),4.7*s+3.2*wave(t,.02)]
      const axis=sub(grip,rot([0,.199,0],q(handle)))
      // Swing about the bail's local X axis so both trunnions stay seated
      // even as the load rolls sideways and the shoulders counter-rotate.
      const hinge=q(handle).multiply(q([5*s*wave(t,-.055)-handle[0],0,0]))
      const euler=new Euler().setFromQuaternion(hinge,'YXZ')
      const pail=[euler.x,euler.y,euler.z].map(a=>a*180/Math.PI) as V
      const pool:V=[-4*s*wave(t,.116),0,-2.8*wave(t,.33)]
      actor.hand(s===1?'L':'R',grip,[.68*s,-.44,-1])
      return {handle:place(axis,handle),pail:place(axis,pail),water:place(add(axis,[0,-.015,0]),pool)}
    }
    const left=load(1),right=load(-1)
    return {actor,nodes:{LeftBail:left.handle,LeftPail:left.pail,LeftWater:left.water,
      RightBail:right.handle,RightPail:right.pail,RightWater:right.water}}
  },{pitch:13})

const water:Motion[]=[handPump,well,rain,gauge,pour,swap,drink,carry]
export default water
