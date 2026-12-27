import {Euler} from 'three'
import type {Motion,V} from '../types'
import {wave} from '../pose'
import {Actor,add,arch,blend,curve,path,q,ramp,rot,sub,wide} from './action'
import {place,socket,work,type Placement} from './scene'
import {searchKit,mapKit,radioKit,lanternKit,flagKit,detectorKit,stormKit,trekKit} from './roamingProps'
import {englishOverrides} from './lang'

// Scene nodes are siblings in the exported GLB. Evaluate linked joints from
// their parent frame each time, so reverse seeks never inherit a previous fold.
function hinge(parent:Placement,offset:V,turn:V){
  const e=new Euler().setFromQuaternion(q(parent.rot).multiply(q(turn)),'YXZ')
  const k=180/Math.PI
  return place(socket(parent,offset),[e.x*k,e.y*k,e.z*k])
}
function byHead(actor:Actor,p:V):V{
  const neck=q(actor.p.neck!)
  const head=add([0,.26,0],rot([0,.09,0],neck))
  return actor.world(add(head,rot(p,neck.multiply(q(actor.p.head!)))))
}

const sweep=curve([0,-14],[.27,-66],[.49,-31],[.635,-30],[.85,16],[1,-14])
const aim=curve([0,8],[.228,38],[.46,15],[.563,-14],[.76,3],[.86,21],[1,8])
const search=work('roaming',[
  'flashlight','손전등으로 폐허 수색',englishOverrides.A057,5.64,true,.558,-53,
  [[0,'난간 잡기'],[.228,'바닥 수색'],[.46,'멈칫'],[.563,'위쪽 확인'],[.85,'주변 살피기']],
  ['손전등','경계','수색'],
],searchKit,t=>{
  const low=arch(t,0,.255,.479),high=arch(t,.449,.557,.77),side=arch(t,.62,.836,1)
  const yaw=sweep(t),pitch=aim(t)
  const actor=new Actor({
    x:.033-.077*low+.067*side,y:.819-.174*low+.029*high+.006*wave(3*t),
    z:.026+.06*low,lean:16+9*low-7*high,turn:yaw*.42,scan:yaw*.56+3*wave(t,.16),
    look:pitch*.85,bank:5+6*low-9*side,tilt:9*high,feet:wide,
  })
  const hand=actor.world([-.148+.125*side-.062*low,.129-.173*low+.068*high,.462+.058*low])
  const SearchLight=place(hand,[pitch,yaw,-11+23*wave(t,.2)])
  actor.hand('R',hand)
  actor.hand('L',[.416,1.054,.392],[.87,-.78,-.31])
  return {actor,nodes:{SearchLight}}
},{pitch:14})

const readLook=curve([0,33],[.28,17],[.47,27],[.57,17],[.682,24],[.793,-2],[1,29])
const map=work('roaming',[
  'map','접이식 지도 펼쳐 보기',englishOverrides.A058,4.38,false,.463,-28,
  [[0,'지도 꺼내기'],[.27,'펼치기'],[.47,'경로 확인'],[.79,'방향 확인'],[.97,'접기']],
  ['지도','경로','길 찾기'],
],mapKit,t=>{
  const view=arch(t,.043,.277,.648,.963),open=arch(t,.124,.306,.813,.987)
  const read=arch(t,.29,.446,.618)-arch(t,.46,.605,.751)
  const horizon=arch(t,.665,.787,.892,.975)
  const actor=new Actor({
    x:-.032+.062*view,y:.895-.027*view,z:.018*view,lean:10+6*view-6*horizon,
    turn:-16+19*view+26*horizon,scan:-16*read+23*horizon,look:readLook(t),tilt:-7*read,
  })
  const TrailMap=place(actor.world([.02*read,-.051+.236*view,.345+.093*view]),
    [17+15*view, -15+16*view+23*horizon-5*read,7-6*view+3*read])
  const MapWest=hinge(TrailMap,[-.091,0,0],[0,96-99*open,0])
  const MapEast=hinge(TrailMap,[.091,0,0],[0,91-87*arch(t,.075,.321,.748,.938),0])
  actor.hand('R',socket(MapWest,[-.164,-.036,0]))
  actor.hand('L',socket(MapEast,[.164,-.036,0]))
  return {actor,nodes:{TrailMap,MapWest,MapEast}}
})

const radioLift=path([0,[-.277,-.274,.144]],[.116,[-.067,-.052,.324]],
  [.195,[-.053,-.079,.327]],[.29,[-.077,-.048,.351]],[.343,[-.127,.028,.365]],
  [.479,[-.172,.107,.38]],[.767,[-.203,.158,.358]],[.851,[-.22,.211,.31]],
  [.955,[-.291,-.068,.33]],[1,[-.299,-.189,.159]])
const radioSignal=path([0,[.281,-.212,.167]],[.116,[.191,.131,.33]],
  [.308,[.237,.371,.41]],[.399,[.333,.236,.374]],
  [.535,[.487,.279,.526]],[.618,[.472,.264,.514]],[.694,[.327,.301,.238]],
  [.747,[.269,.318,.166]],[.838,[.263,.323,.167]],[.892,[.354,.212,.291]],
  [.96,[.381,-.078,.261]],[1,[.296,-.227,.141]])
const call=work('roaming',[
  'radio','구조 무전 보내기',englishOverrides.A059,6.21,false,.769,-11,
  [[0,'무전기 들기'],[.132,'안테나 잡기'],[.304,'안테나 펼치기'],
    [.466,'구조 요청'],[.577,'위치 알리기'],[.742,'응답 대기']],
  ['구조','무전기','교신','안테나'],
],radioKit,t=>{
  const extend=arch(t,0,.127,.314,.425),speak=arch(t,.352,.466,.83,.931)
  const point=arch(t,.435,.535,.618,.699),listen=arch(t,.655,.742,.823,.951)
  const breath=wave(t*6)*speak
  const actor=new Actor({
    x:-.023+.106*point-.024*listen+.036*extend,y:.89-.076*point-.136*listen+.004*breath,
    lean:5+8*point+18*listen+breath+8*extend,turn:-12+31*point-18*listen+14*extend,scan:23*point-3*listen,
    look:17-19*speak+14*listen-16*arch(t,.128,.305,.438),bank:-8*point+8*listen,tilt:-13*listen,
    feet:wide,
  })
  const right=blend(actor.world(radioLift(t)),byHead(actor,[-.109,-.108,.229]),speak)
  const RescueRadio=place(right,[28-23*speak-21*extend,-32+12*point+22*extend,8+10*speak+5*listen-19*extend])
  // Pull the two-stage aerial in sequence, then release before lifting the radio
  // to the mask. The left glove follows the end cap, including the body's recoil.
  const lower=.266+.078*ramp(t,.198,.304)
  const upper=lower+.018+.09*ramp(t,.145,.222)
  const AerialSleeve=place(socket(RescueRadio,[.032,lower,0]),RescueRadio.rot)
  const AerialTip=place(socket(RescueRadio,[.032,upper,0]),RescueRadio.rot)
  const left=blend(actor.world(radioSignal(t)),AerialTip.pos,arch(t,.058,.132,.316,.391))
  actor.hand('R',right,[-.822,-1,-.6])
  actor.hand('L',blend(left,byHead(actor,[.165,.047,.04]),listen),[1,-.65,-.31])
  return {actor,nodes:{RescueRadio,AerialSleeve,AerialTip}}
})

const charge=work('roaming',[
  'crank','비상 랜턴 충전',englishOverrides.A060,2.42,true,.295,-48,
  [[0,'손잡이 잡기'],[.25,'아래로 돌리기'],[.5,'위로 당기기'],[.75,'한 번 더 돌리기']],
  ['비상등','손잡이','충전'],
],lanternKit,t=>{
  // Vary the rate through the two turns. The hand takes a wider orbit
  // than the spindle, while the other grip damps the lamp's rocking.
  const theta=720*t-11*wave(2*t,.04)+7*wave(t),pull=wave(2*t,-.14)
  const actor=new Actor({
    x:-.031+.029*wave(t),y:.865+.018*wave(2*t,.15),lean:14+3*pull,
    turn:5+5*wave(2*t,.19),scan:-12,look:29+4*pull,bank:3+3*wave(2*t),
  })
  const HandLamp=place(actor.world([.052,.053+.019*pull,.388+.015*wave(2*t)]),
    [5+6*pull,-4+4*wave(2*t),4*wave(2*t,.14)])
  const LampCrank=hinge(HandLamp,[-.118,-.06,0],[theta,0,0])
  actor.hand('L',socket(HandLamp,[.177,0,0]))
  actor.hand('R',socket(LampCrank,[-.093,.103,0]))
  return {actor,nodes:{HandLamp,LampCrank}}
},{pitch:14})

const signal=work('roaming',[
  'signal','구조 깃발 흔들기',englishOverrides.A061,2.92,true,.195,-19,
  [[0,'머리 위로'],[.247,'크게 흔들기'],[.53,'손목 돌리기'],[.765,'반대편 신호']],
  ['깃발','구조 신호','조난'],
],flagKit,t=>{
  const arc=wave(t),turn=wave(t,-.077),lift=wave(2*t,.24)
  const actor=new Actor({
    x:-.112*arc,y:.856+.038*lift,z:.019-.022*turn,lean:3-8*lift,
    bank:10*arc,turn:-18*turn,scan:6*turn,look:-25+5*arc,tilt:8*arc,feet:wide,
  })
  const SignalPole=place(actor.world([-.196-.316*arc,.547+.087*lift,.318-.077*arc]),
    [5+13*wave(2*t,.1),-11+12*turn,41*wave(t,.039)])
  const SignalBanner=hinge(SignalPole,[0,.407,0],[0,24*wave(2*t,-.025),-20-20*wave(t,-.097)])
  const SignalTail=hinge(SignalBanner,[-.22,0,0],[0,31*wave(2*t,-.17),11*wave(t,-.196)])
  actor.hand('R',SignalPole.pos,[-1,-.71,-.83])
  actor.hand('L',actor.world([.404+.099*turn,-.125+.086*lift,.229+.091*turn]))
  return {actor,nodes:{SignalPole,SignalBanner,SignalTail}}
},{pitch:6})

const probePose=path([0,[-.188,-.101,.296]],[.239,[-.197,.018,.398]],[.446,[-.19,-.074,.469]],
  [.559,[-.23,-.047,.436]],[.63,[-.22,-.051,.433]],[.729,[-.327,.183,.308]],
  [.84,[-.337,.16,.29]],[1,[-.198,.111,.367]])
const meterPitch=curve([0,26],[.217,12],[.441,49],[.554,36],[.623,42],[.737,-21],[1,1])
const detect=work('roaming',[
  'meter','오염원 측정 후 후퇴',englishOverrides.A062,4.08,false,.45,-61,
  [[0,'측정기 확인'],[.208,'몸 낮추기'],[.45,'오염원 측정'],[.617,'경보'],[.762,'물러서기']],
  ['방사선','측정기','오염'],
],detectorKit,t=>{
  const crouch=arch(t,.05,.386,.637,.808),jump=arch(t,.636,.724,.837)
  const retreat=ramp(t,.665,.833),follow=ramp(t,.813,.986)
  const actor=new Actor({
    x:-.079*crouch+.071*jump,y:.863-.274*crouch-.12*jump,
    z:.039*crouch-.215*retreat-.126*follow,lean:8+28*crouch-22*jump,
    turn:-4-14*crouch+28*jump,look:29+15*crouch-21*jump,bank:5*crouch-16*jump,
    feet:{...wide,ankleL:[.211,.08+.093*arch(t,.813,.911,.986),.16-.344*follow],
      ankleR:[-.192,.08+.142*arch(t,.665,.751,.833),-.132-.43*retreat]},
  })
  // Keep the detector face just clear of the cap as the actor sinks into a squat.
  const angles:V=[meterPitch(t),-14+12*crouch+19*jump,5-18*jump]
  const face:V=[-.291+.073*wave(2*t,.16),.62+.009*wave(3*t),.716+.04*wave(2*t)]
  const reading=arch(t,.224,.332,.648,.745)
  const grip=sub(face,rot([0,.089,.332],q(angles)))
  const RadMeter=place(blend(actor.world(probePose(t)),grip,reading),angles)
  const RadNeedle=hinge(RadMeter,[0,.145,.034],[0,-31+62*arch(t,.251,.456,.711,.971)+3*wave(18*t),0])
  actor.hand('R',RadMeter.pos)
  actor.hand('L',actor.world([.323+.191*jump,-.237+.128*crouch+.528*jump,.135+.173*crouch+.151*jump]))
  return {actor,nodes:{RadMeter,RadNeedle}}
},{pitch:17})

const progress=curve([0,0],[.155,.066],[.413,.337],[.591,.47],[.773,.658],[1,.782])
const storm=work('roaming',[
  'squall','모래바람을 뚫고 전진',englishOverrides.A063,3.51,false,.376,37,
  [[0,'돌풍'],[.149,'얼굴 가리기'],[.361,'오른발 디딤'],[.532,'바람 버티기'],[.805,'왼발 디딤']],
  ['모래바람','가방','이동'],
],stormKit,t=>{
  const shield=arch(t,.013,.151,.825,.998),gust=arch(t,.329,.516,.76)
  const first=ramp(t,.134,.361),second=ramp(t,.57,.805)
  const actor=new Actor({
    x:.085*wave(t,.018),y:.831-.053*shield-.13*gust+.025*wave(t*2,.35),
    z:progress(t)-.398,lean:16+19*shield+16*gust,bank:-9*shield+8*wave(t),
    turn:8-27*shield+9*wave(t),look:12+22*shield+11*gust,tilt:-14*shield,
    feet:{...wide,ankleR:[-.167,.08+.127*arch(t,.134,.241,.361),-.561+.779*first],
      ankleL:[.183,.08+.119*arch(t,.57,.683,.805),-.178+.718*second]},
  })
  const hand=blend(actor.world([-.295,-.219,.176]),byHead(actor,[.083,.091,.221]),shield)
  actor.hand('R',hand,[-1,-.21,.21])
  const clear=arch(t,.433,.734,.891,1)
  const shoulder=actor.world([.205,.2,0])
  const carry:V=[.442+.032*wave(t)+.077*clear,shoulder[1]-.507+.086*gust+.041*clear,
    actor.p.move![2]+.078+.103*wave(t,.217)]
  const TrailBag=place(carry,
    [-12-16*wave(t,.13),-9*shield+7*wave(t),11+4*gust])
  actor.hand('L',TrailBag.pos,[.41,-.44,-1])
  return {actor,nodes:{TrailBag}}
},{cues:[{at:.36,end:.475,kind:'dust',anchor:'footR',scale:.33},{at:.804,end:.956,kind:'dust',anchor:'footL',scale:.42}]})

const trekBody=path([0,[-.021,.851,-.421]],[.2,[.01,.802,-.391]],[.318,[-.087,.789,-.336]],
  [.51,[-.031,.729,-.097]],[.612,[.058,.742,.062]],[.716,[.1,.787,.24]],
  [.857,[.049,.854,.379]],[1,[.011,.863,.467]])
const strideL=path([0,[.155,.08,-.331]],[.292,[.155,.08,-.331]],
  [.386,[.161,.352,-.264]],[.456,[.162,.373,-.019]],[.537,[.17,.304,.201]],[.61,[.16,.08,.36]])
const strideR=path([0,[-.156,.08,-.478]],[.596,[-.156,.08,-.478]],
  [.679,[-.168,.327,-.316]],[.742,[-.179,.372,-.012]],[.826,[-.17,.238,.329]],[.921,[-.154,.08,.587]])
const shaft=curve([0,3],[.114,-9],[.257,-23],[.559,-4],[.81,13],[1,4])
const tip=path([0,[-.371,0,-.316]],[.122,[-.523,.226,-.096]],[.195,[-.538,.191,.198]],
  [.256,[-.476,0,.329]],[.819,[-.476,0,.329]],[.93,[-.418,.118,.532]],[1,[-.382,0,.68]])
const trek=work('roaming',[
  'staff','지팡이 짚고 잔해 넘기',englishOverrides.A064,3.84,false,.462,-65,
  [[0,'지팡이 들기'],[.256,'바닥 짚기'],[.456,'잔해 넘기'],[.61,'왼발 착지'],[.921,'오른발 착지']],
  ['지팡이','장애물','등반'],
],trekKit,t=>{
  const [x,y,z]=trekBody(t),load=arch(t,.203,.462,.779),swing=wave(t,-.123)
  const actor=new Actor({
    x,y,z,lean:10+17*load+4*wave(2*t),turn:13*swing,bank:6*load-7*wave(t,.2),
    look:11+29*arch(t,.006,.249,.576,.907),
    feet:{ankleL:strideL(t),ankleR:strideR(t),footL:[-12*arch(t,.4,.502,.608),8,0],
      footR:[17*arch(t,.596,.688,.768)-12*arch(t,.761,.851,.917),-6,0]},
  })
  const TrekkingStaff=place(tip(t),[shaft(t),0,-2+3.5*load])
  actor.hand('R',socket(TrekkingStaff,[0,1.03,0]),[-.75,-1,-.51])
  actor.hand('L',actor.world([.299+.194*load,-.193+.141*load+.061*swing,.233-.167*swing]))
  return {actor,nodes:{TrekkingStaff}}
},{pitch:14})

const roaming:Motion[]=[search,map,call,charge,signal,detect,storm,trek]
export default roaming
