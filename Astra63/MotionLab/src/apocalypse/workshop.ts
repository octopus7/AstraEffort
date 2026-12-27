import {rad,wave} from '../pose'
import type {Motion,V} from '../types'
import {Actor,add,arch,blend,curve,path,ramp,squat,wide} from './action'
import {work,place,socket,type Placement} from './scene'
import {press,bendLinks,linkLength,grinder,joinery,crate,plumbing,inflator,brace,barricade} from './workshopProps'
import {englishOverrides} from './lang'

// A033. Uniform curvature at the vise jaw, with a little springback after
// unloading. A short rigid chain keeps all six bending segments in the GLB.
const flex=curve([0,0],[.18,0],[.281,9],[.307,8],[.433,39],[.483,42],
  [.64,87],[.693,99],[.723,99],[.797,89],[.837,91],[.887,90])
const bend=work('workshop',['bend','바이스로 철편 구부리기',englishOverrides.A033,3.75,false,.469,-53,
  [[.153,'철편 잡기'],[.281,'당기기'],[.433,'체중 싣기'],[.693,'구부리기'],[.797,'손 놓기'],[.938,'각도 확인']],
  ['바이스','철편','금속 가공']],press,t=>{
    const nodes:Record<string,Placement>={}
    const angle=flex(t)
    let base:V=[0,.918,.695]
    for(const [i,name] of bendLinks.entries()){
      const section=nodes[name]=place(base,[-angle*(i+.5)/bendLinks.length,0,0])
      base=socket(section,[0,linkLength,0])
    }
    const SteelSheet=nodes.SteelSheet=place(base,[-angle,0,0])
    const reach=arch(t,0,.151,.232,.435)
    const leanBack=arch(t,.229,.425,.631),push=arch(t,.435,.683,.757,.951),inspect=arch(t,.758,.952,1.119)
    const actor=new Actor({x:.041*leanBack-.038*push+.109*inspect,y:.836-.072*leanBack-.183*push-.071*inspect,
      z:.008+.081*reach-.052*leanBack-.136*push-.074*inspect,
      lean:13+7*reach-22*leanBack+17*push+10*inspect,turn:-8*leanBack+8*push-17*inspect,
      bank:5*leanBack-8*push+11*inspect,look:22-12*reach+21*leanBack+35*push+28*inspect,
      scan:5*leanBack-4*push+3*inspect,feet:wide})
    for(const s of [-1,1]){
      const handle=socket(SteelSheet,[s*.111,.352,.003+.022*ramp(t,.375,.668)])
      const hand=blend(actor.world([s*.279,-.106,.26]),handle,arch(t,0,.153,.797,.956))
      hand[1]+=.094*arch(t,.797,.874,.956)
      actor.hand(s===1?'L':'R',hand,[s*.72,-.83,-.39])
    }
    return {actor,nodes}
  },{pitch:17,focus:[0,.875,.326]})

// A034. A fast pass on the upper tangent, then the player lifts the edge for
// the return. The stone has a marked rim and completes four full revolutions.
const sharpen=work('workshop',['hone','회전 숫돌로 날 갈기',englishOverrides.A034,2.17,true,.308,43,
  [[0,'날 대기'],[.309,'날 갈기'],[.562,'들기'],[.776,'되돌리기']],['칼날','숫돌','연마']],grinder,t=>{
    const pass=.5-.5*wave(t,.25),off=arch(t,.48,.669,.788,.976)
    const actor=new Actor({x:.071-.142*pass,y:.718+.059*off-.046*pass,z:.025+.043*pass-.047*off,
      lean:32-7*off+5*pass,turn:11-22*pass,bank:7*pass-3,look:56-8*off,scan:-7+14*pass,feet:squat})
    const WetStone=place([0,.66,.55],[-1440*t,0,0])
    const SalvagedBlade=place([.114-.225*pass,.887+.115*off,.55-.024*off],[-18-19*off,0,-7*off])
    actor.hand('R',socket(SalvagedBlade,[-.23,.008,.056]))
    actor.hand('L',socket(SalvagedBlade,[.106,.054,.071]))
    return {actor,nodes:{WetStone,SalvagedBlade}}
  },{pitch:19,focus:[0,.821,.288]})

// A035. Slide the saw in its own inclined plane, keeping the line of teeth
// in the kerf even as the shoulders rock in the opposite direction.
const cut=curve([0,0],[.124,.09],[.364,.938],[.465,1],[.621,.85],[.891,.036],[1,0])
const saw=work('workshop',['saw','거치대 위 판자 톱질',englishOverrides.A035,1.43,true,.224,-47,
  [[0,'당긴 자세'],[.262,'톱 밀기'],[.465,'방향 전환'],[.727,'톱 당기기']],['판자','톱','목공']],joinery,t=>{
    const u=cut(t),drop=wave(t,.005)
    const actor=new Actor({x:-.032+.045*drop,y:.801-.066*u,z:-.058+.107*u,
      lean:20+14*u,turn:-9+24*u,bank:5+4*drop,look:47+6*u,scan:-8-8*u,feet:wide})
    const axis=place([-.196,.821,.586],[16,0,0])
    const RipSaw=place(socket(axis,[0,0,-.471+.277*u]),axis.rot)
    actor.hand('R',socket(RipSaw,[0,.079,-.028]),[-.71,-.74,-.6])
    actor.hand('L',[.193,.908,.533])
    return {actor,nodes:{RipSaw}}
  },{pitch:17,focus:[0,.865,.256]})

// A036. Separate the nail depth from the free swing. The same head position
// then drives both the tool's striking surface and the nail during each tap.
const blows=[[.185,.221,.029],[.476,.504,.037],[.797,.828,.033]]
const arc=path([0,[-.215,.084,-.147]],[.098,[-.307,.187,-.263]],[.185,[0,0,0]],[.221,[0,0,0]],
  [.268,[-.032,.038,-.063]],[.376,[-.291,.237,-.284]],[.476,[0,0,0]],[.504,[0,0,0]],
  [.559,[-.046,.056,-.064]],[.682,[-.324,.279,-.319]],[.797,[0,0,0]],[.828,[0,0,0]],
  [.88,[-.048,.082,-.11]],[1,[-.218,-.026,-.227]])
const pitch=curve([0,-32],[.098,-57],[.185,0],[.221,0],[.268,-19],[.376,-62],[.476,0],[.504,0],
  [.559,-18],[.682,-69],[.797,0],[.828,0],[.891,-21],[1,-17])
const nail=work('workshop',['nail','상자 덧판 못질',englishOverrides.A036,3.18,false,.37,-104,
  [[0,'덧판 잡기'],[.185,'가볍게 박기'],[.476,'두드리기'],[.797,'마지막 타격'],[.968,'고정 확인']],
  ['못','장도리','상자']],crate,t=>{
    const wind=-pitch(t)/69,brace=arch(t,0,.16,.829,1)
    const actor=new Actor({x:-.067*wind+.028*brace,y:.824+.043*wind,z:.027-.055*wind,
      lean:16-9*wind,turn:14-22*wind,look:26-13*wind,scan:-19+14*wind,bank:6*wind-2})
    const depth=blows.reduce((d,[a,b,k])=>d+k*ramp(t,a,b),0)
    const CaseNail=place([-.145,1.188,.494+depth])
    const ClawHammer=place(add(socket(CaseNail,[0,0,-.079]),arc(t)),[pitch(t),-11*wind,21*wind])
    actor.hand('R',socket(ClawHammer,[0,-.245,0]),[-1,-.65,-.4])
    actor.hand('L',blend([.169,1.104,.438],[.212,1.192,.56],arch(t,0,.137,.921,1)))
    return {actor,nodes:{ClawHammer,CaseNail}}
  },{pitch:18,focus:[0,.939,.378]})
// A037. The wrench is seated over the flats before the coupled turn begins.
// The valve on the parallel pipe supports the other hand through the torque.
const torque=curve([0,0],[.268,0],[.343,10],[.433,18],[.57,63],[.696,104],[.767,101],[1,101])
const seat=path([0,[-.124,-.125,-.173]],[.148,[0,0,-.123]],[.241,[0,0,0]],
  [.816,[0,0,0]],[.9,[0,0,-.112]],[1,[-.146,-.049,-.16]])
const tighten=work('workshop',['coupling','관 이음쇠 조이기',englishOverrides.A037,3.04,false,.334,36,
  [[0,'렌치 들기'],[.241,'끼우기'],[.433,'지지하기'],[.696,'조이기'],[.923,'분리']],
  ['배관','렌치','밸브']],plumbing,t=>{
    const turn=torque(t),engaged=arch(t,.073,.235,.825,.977),force=arch(t,.415,.707,.981)
    const actor=new Actor({x:.037-.083*force,y:.855-.149*force,z:.005+.033*engaged,
      lean:8+17*force,turn:-4+16*force,bank:12*force-4*engaged,scan:6-10*force,look:31+15*force,feet:squat})
    const Coupling=place([.066,1.16,.436],[0,0,-58+turn])
    const Spanner=place(add(Coupling.pos,seat(t)),[0,0,-58+turn+16*(1-arch(t,0,.148,.9,1))])
    actor.hand('R',socket(Spanner,[-.334,0,0]),[-.8,-.89,-.16])
    actor.hand('L',blend([.335,.964,.261],[.303,1.267,.406],arch(t,0,.171,.898,1)))
    return {actor,nodes:{Coupling,Spanner}}
  },{pitch:23,focus:[0,.919,.242]})

// A038. Feet stay either side of the pump's footplate. A delayed rebound in
// the pressure gauge is independent of the long linear plunger stroke.
const pressure=curve([0,0],[.12,.069],[.347,.85],[.458,1],[.512,.984],[.755,.332],[1,0])
const inflate=work('workshop',['inflate','타이어에 바람 넣기',englishOverrides.A038,1.63,true,.307,-48,
  [[0,'손잡이 들기'],[.262,'눌러 내리기'],[.458,'압축'],[.643,'끌어 올리기']],
  ['타이어','공기 펌프','공기압']],inflator,t=>{
    const u=pressure(t),push=arch(t,.202,.462,.709)
    const actor=new Actor({x:-.04+.029*wave(t),y:.87-.273*u,z:-.035-.111*u,
      lean:9+39*u,look:39+23*u,bank:4*wave(t,.02),scan:8*push,turn:-3*wave(t),
      feet:{...squat,poleL:[.434,.42,.696]}})
    const Plunger=place([-.037,1.142-.483*u,.346])
    const PressureNeedle=place([-.037,.511,.45],[0,0,21-106*arch(t,.23,.51,.813)+12*arch(t,.748,.851,.97)])
    actor.hand('L',socket(Plunger,[.142,0,0]))
    actor.hand('R',socket(Plunger,[-.142,0,0]))
    return {actor,nodes:{Plunger,PressureNeedle}}
  },{pitch:10,focus:[.095,.872,.217]})

// A039. The offset crank follows the bit. The cap slides with it without
// spinning, so the left hand can bear down on the swivel throughout the cut.
const startBit=curve([0,0],[.162,14],[.334,225],[.597,614],[.777,875],[.859,900],[1,839])
const feed=curve([0,.937],[.162,.85],[.66,.787],[.807,.736],[.841,.736],[1,.941])
const drill=work('workshop',['brace','수동 드릴로 구멍 뚫기',englishOverrides.A039,3.92,false,.617,-41,
  [[0,'위치 맞추기'],[.162,'드릴 날 대기'],[.334,'손잡이 돌리기'],[.807,'관통'],[.973,'드릴 빼기']],
  ['드릴','목공','회전']],brace,t=>{
    const y=feed(t),theta=startBit(t),drift=Math.sin(rad(theta)),steady=arch(t,0,.196,.809,1)
    const actor=new Actor({x:-.033-.043*Math.cos(rad(theta)),y:.858-.07*steady-.015*drift,
      z:.003+.024*steady+.02*drift,lean:10+8*steady+4*drift,turn:6+7*drift,
      bank:4*Math.cos(rad(theta)),look:38+10*steady,scan:-12*steady,feet:squat})
    const BraceBit=place([-.044,y,.523],[0,180+theta,0])
    const BraceCap=place([-.044,y+.493,.523])
    const BoreMark=place([-.044,.846+.005*ramp(t,.162,.258),.523])
    actor.hand('L',socket(BraceCap,[0,.052,0]),[.94,.59,-.34])
    actor.hand('R',socket(BraceBit,[.137,.312,0]),[-.92,-.63,-.39])
    return {actor,nodes:{BraceBit,BraceCap,BoreMark}}
  },{pitch:19,focus:[0,.855,.293]})

// A040. First yaw the plank clear of its cradle. Lift it over the orange
// catches, guide both ends down into the brackets, then release the handles.
const crossbarPath=path([0,[0,.318,.58]],[.258,[0,.318,.58]],[.362,[.027,.541,.522]],
  [.516,[-.058,1.033,.403]],[.663,[0,1.394,.457]],[.744,[0,1.376,.579]],
  [.815,[0,1.236,.579]],[1,[0,1.236,.579]])
const barricadeBoard=work('workshop',['crossbar','바리케이드 판자 걸기',englishOverrides.A040,4.17,false,.598,111,
  [[0,'몸 낮추기'],[.236,'양손 잡기'],[.416,'들어 올리기'],[.663,'걸쇠 넘기기'],[.815,'끼우기'],[.93,'놓기']],
  ['바리케이드','판자','양손']],barricade,t=>{
    const low=arch(t,0,.216,.276,.62),heave=arch(t,.283,.412,.627),high=arch(t,.473,.674,.726,.927)
    const actor=new Actor({x:.03*heave-.006*low,y:.865-.457*low+.025*high,z:-.054-.002*low+.041*high,
      lean:12+39*low-10*high,turn:5*low-13*heave,bank:-4*heave+3*high,
      look:24+38*low-17*high,scan:9*arch(t,.571,.726,.852)-12*arch(t,.848,.926,1),feet:squat})
    const Crossbar=place(crossbarPath(t),[0,6*arch(t,.26,.429,.62),6*arch(t,.284,.506,.678)])
    for(const s of [-1,1]){
      const leave=arch(t,0,.236,.851,1)
      const rest=actor.world([s*.285,-.276,.187])
      const arc=arch(t,0,.151,.236)
      actor.hand(s===1?'L':'R',add(blend(rest,socket(Crossbar,[s*.238,0,-.113]),leave),[s*.061*arc,.161*arc,.081*arc]))
    }
    return {actor,nodes:{Crossbar}}
  },{pitch:14,focus:[0,.876,.237]})

const workshop:Motion[]=[bend,sharpen,saw,nail,tighten,inflate,drill,barricadeBoard]
export default workshop
