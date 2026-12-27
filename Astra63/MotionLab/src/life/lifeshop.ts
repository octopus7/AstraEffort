import type { Motion, Pose, V } from '../types'
import { wave } from '../pose'
import { add, at, ease, hold, mixV, on, path, pulse, reach, stand, take } from './motion'
import { C, part, scene } from './art'
import * as art from './lifeshopArt'

const group='lifeshop'
const zero:V=[0,0,0]

// L033. Lead with the bell, then offer the way in with the opposite hand.
const bellPath=path(
  [0,[-.32,-.231,.207]],[.12,[-.39,.23,.31]],[.2,[-.44,.39,.321]],
  [.28,[-.36,.24,.43]],[.36,[-.45,.371,.308]],[.46,[-.387,.209,.434]],
  [.57,[-.347,.108,.325]],[.72,[-.275,-.074,.303]],[.88,[-.31,-.172,.256]],
  [1,[-.32,-.231,.207]])
const invite=path(
  [0,[.3,-.373,.154]],[.21,[.241,-.032,.26]],[.38,[.33,.124,.43]],
  [.56,[.669,.115,.378]],[.715,[.597,.032,.334]],[.895,[.41,-.178,.294]],
  [1,[.3,-.373,.154]])
function greet(t:number):Pose {
  const lift=hold(t,0,.17,.46,.74),open=hold(t,.23,.56,.69,.98),bow=pulse(t,.52,.724,.917)
  const p=stand(0,0,-11,.055,.17,.087)
  p.move=[-.048*lift+.071*open,-.056+.021*lift-.039*bow,-.033*bow]
  p.spine=[1+13*bow,4+14*open,4*lift-5*open]
  p.chest=[-5*lift+12*bow,1+7*open,-2*open]
  p.head=[2+6*bow-6*lift,7-18*open,6*lift]
  return p
}
const bellRoll=(t:number)=>hold(t,.1,.192,.449,.564)*wave(t*6.25,-.5)
const welcome=take(group,'welcome-bell','손종 울려 손님맞이',4.15,true,t=>{
  const p=greet(t)
  reach(p,'R',at(p,bellPath(t)),1,[-.8,-1,-.42],undefined,14*bellRoll(t))
  reach(p,'L',at(p,invite(t)),1,[.48,-1,-.53],undefined,-48*hold(t,.24,.5,.733,.91))
  return p
},[[.12,'손종 들기'],[.28,'첫 울림'],[.46,'두 번째 울림'],[.56,'입구 안내'],[.724,'허리 숙여 인사']],
['환영','손종','가게 인사','안내'],{
  preview:.438,yaw:-14,pitch:8,height:2.17,focus:[0,.941,.092],
  contacts:[['R','ServiceBell',zero]],
  prop:scene('lifeshop-bell',
    part('ServiceBell',art.bell,t=>at(greet(t),bellPath(t)),
      t=>[10+23*bellRoll(t),0,-9+38*bellRoll(t)]),
    part('Clapper',b=>{
      b.rod([0,0,0],[0,-.108,0],.006,C.cocoa)
      b.ball([0,-.113,0],[.023,.023,.023],C.gold)
    },[0,-.094,0],t=>[0,0,-24*bellRoll(t-.027)],'ServiceBell')),
})

// L034. The platform and the fruit sink together under load. The dial
// overshoots a little, settles, then unwinds as the basket is lifted.
const scaleBase:V=[.11,0,.481]
const load=(t:number)=>hold(t,.246,.301,.685,.735)
const trayPath=path(
  [0,[-.184,1.135,.363]],[.1,[-.099,1.224,.416]],[.193,[.11,1.124,.481]],
  [.246,[.11,1.035,.481]],[.735,[.11,1.035,.481]],[.798,[.11,1.162,.481]],
  [.91,[-.119,1.208,.397]],[1,[-.184,1.135,.363]])
const tray=(t:number)=>add(trayPath(t),[0,-.019*load(t),0])
const trayL:V=[.202,.088,0],trayR:V=[-.202,.088,0]
const dial=(t:number)=>112-166*load(t)-15*pulse(t,.291,.325,.361)+5*pulse(t,.33,.362,.42)
const weigh=take(group,'fruit-scale','저울에 과일 달기',5.1,true,t=>{
  const place=hold(t,.018,.222,.778,.979),read=pulse(t,.308,.49,.67)
  const p=stand(-.041,0,1,.06,.182,.076)
  p.move=[-.093+.15*place,-.058-.093*read,.022*place-.039*read]
  p.spine=[5+8*place+13*read,-8+9*place,4-5*place]
  p.chest=[2+6*read,-4+8*place,-6*read]
  p.head=[7+15*place+4*read,-3+5*place,-5*read]
  const release=hold(t,.292,.385,.564,.671)
  reach(p,'L',add(tray(t),trayL),1-release,undefined,[.361,-.194,.211])
  reach(p,'R',add(tray(t),trayR),1-release,undefined,[-.344,-.267,.126])
  return p
},[[.1,'바구니 들기'],[.246,'저울에 올리기'],[.49,'눈금 확인'],[.685,'손잡이 잡기'],[.798,'들어 내리기']],
['시장','과일','무게 측정','저울'],{
  preview:.32,yaw:33,pitch:11,height:2.16,focus:[0,.899,.19],
  contacts:[['L','FruitTray',trayL,0,.292],['R','FruitTray',trayR,0,.292],
    ['L','FruitTray',trayL,.671,1],['R','FruitTray',trayR,.671,1]],
  prop:scene('lifeshop-scale',
    part('MarketScale',art.marketScale,scaleBase),
    part('ScalePan',b=>{
      b.rod([0,-.121,0],[0,-.012,0],.036,C.silver)
      b.rod([0,-.014,0],[0,0,0],.145,C.teal,18,.161)
      b.ring([0,-.008,0],[0,0,0],.162,.012,C.gold,18)
    },t=>[0,1.035-.019*load(t),0],zero,'MarketScale'),
    part('ScalePointer',b=>{
      for(const z of [-.166,.166]) {
        b.rod([0,-.018,z],[0,.081,z],.008,C.red,7,.003)
        b.rod([0,0,z-.009],[0,0,z+.009],.013,C.cocoa)
      }
    },[0,.882,0],t=>[0,0,dial(t)],'MarketScale'),
    part('FruitTray',art.fruitTray,tray)),
})

// L035. The guest pushes one vane, releases it, and watches the pinwheel
// coast exactly two revolutions. Position and angular velocity close the loop.
const stick=path([0,[-.234,1.036,.244]],[.18,[-.066,1.14,.22]],
  [.286,[-.011,1.079,.192]],[.56,[-.026,1.145,.19]],[.762,[-.101,1.206,.22]],
  [.903,[-.207,1.098,.26]],[1,[-.234,1.036,.244]])
const wheelHub:V=[0,.346,.043],blade:V=[.165,.022,.016]
function spin(t:number):V {
  const a=.27,b=.35,c=.87
  const u=Math.min(b-a,Math.max(0,t-a)),v=Math.min(c-b,Math.max(0,t-b))
  return [0,0,-1440/(c-a)*(u*u/(2*(b-a))+v-v*v/(2*(c-b)))]
}
function pinwheelGuest(t:number) {
  const push=hold(t,.035,.258,.324,.52),watch=hold(t,.399,.535,.72,.96)
  const p=stand(.565,-.018,-64,.059,.146,.086)
  p.move=[.565-.047*push+.016*watch,-.048-.009*push+.012*watch,-.018]
  p.spine=[3+4*push-6*watch,-5+2*push,2*push]
  p.chest=[3*push,3-4*watch,-4*watch]
  p.head=[4+6*push-10*watch,5-4*push-5*watch,8*watch]
  const tip=on(add(stick(t),wheelHub),spin(t),blade)
  // Follow the fast-moving tip only for the push. The hand continues
  // down and away before the next blade sweeps past.
  const contact=hold(t,.081,.254,.316,.418)
  const release=hold(t,.316,.391,.542,.72)
  const free:V=[.307-.054*watch,-.379+.419*release+.436*watch-.23*release*watch,.147+.166*release+.109*watch]
  const follow=Math.min(.036,Math.max(0,t-.316))
  const target=t<.316?tip:on(add(stick(t),wheelHub),spin(.316+follow-follow*follow/.072),blade)
  target[2]+=.132*pulse(t,.316,.364,.426)
  target[1]-=.124*ease(t,.316,.395)
  reach(p,'L',target,contact,[.71,-.93,-.34],free)
  reach(p,'R',at(p,[-.295+.112*watch,-.38+.496*watch,.151+.099*watch]))
  return p
}
const demo=take(group,'pinwheel-demo','바람개비 시연',4.9,true,t=>{
  const offer=hold(t,0,.26,.558,.917),look=hold(t,.363,.517,.727,.93)
  const p=stand(-.526,0,62,.053,.168,-.073)
  p.move=[-.526+.04*offer,-.054-.012*offer+.016*look,.011*look]
  p.spine=[3+3*offer,3-5*look,-3*offer]
  p.chest=[2*offer,4*offer-6*look,-4*look]
  p.head=[5-9*look,4-9*offer+17*look,5*look]
  reach(p,'R',stick(t))
  const guide=hold(t,.007,.177,.307,.598)
  reach(p,'L',at(p,[.33-.206*guide,-.337+.44*guide,.15+.249*guide]),
    1,undefined,undefined,-49*guide)
  return p
},[[.18,'바람개비 내밀기'],[.27,'손님이 날개 밀기'],[.35,'회전 시작'],[.762,'눈높이로 들기'],[.87,'회전 멈춤']],
['장난감','시연','바람개비','손님'],{
  preview:.28,yaw:8,pitch:6,height:2.21,focus:[0,.937,.062],
  contacts:[['R','ToyStick',zero],['partnerL','ToyWheel',blade,.254,.316]],
  partner:{role:'손님',sample:pinwheelGuest},
  prop:scene('lifeshop-pinwheel',
    part('ToyStick',art.pinwheelStick,stick),
    part('ToyWheel',art.pinwheel,wheelHub,spin,'ToyStick')),
})

// L036. The read line rises just above the printed label while scanning.
const box=path(
  [0,[.302,.991,.223]],[.192,[.213,1.173,.315]],[.351,[.109,1.291,.331]],
  [.647,[.095,1.209,.343]],[.777,[.185,1.159,.359]],[1,[.354,.965,.302]])
const boxAngle=path([0,[-17,14,-7]],[.27,[-8,-16,6]],[.65,[-7,-14,2]],[1,[-4,9,-2]])
const boxGrip:V=[.048,-.126,0]
const lineY=(t:number)=>.027-.069*ease(t,.36,.586)
const scan=(t:number)=>hold(t,.024,.331,.628,.961)
function scannerAim(t:number):V {
  // The scanner's +X is its optical axis. Follow the label's roll and yaw
  // so the ray actually hits the moving line as the clerk turns the carton.
  const [x,y,z]=on(zero,boxAngle(t),[.298,0,-.094])
  return [0,Math.atan2(-z,x)*180/Math.PI,Math.atan2(y,Math.hypot(x,z))*180/Math.PI]
}
function scanGrip(t:number) {
  const stripe=on(box(t),boxAngle(t),[0,lineY(t),.09])
  const target=on(stripe,scannerAim(t),[-.312,-.102,0])
  return mixV([-.373,.974,.24],target,scan(t))
}
const scanParcel=take(group,'barcode-scan','상품 바코드 읽기',3.3,false,t=>{
  const turn=scan(t),look=hold(t,.17,.309,.548,.797),release=ease(t,.624,.966)
  const p=stand(0,0,9,.059,.18,.092)
  p.move=[.049-.071*turn+.057*release,-.065+.017*turn-.039*release,.033*turn+.023*release]
  p.spine=[3+6*look+10*release,5-14*turn+9*release,-4+5*turn]
  p.chest=[3*release,4-10*turn,-2+3*look]
  p.head=[13+3*look-6*release,-8+12*look+9*release,3-8*look]
  reach(p,'L',on(box(t),boxAngle(t),boxGrip),1,[.87,-.96,-.41],undefined,-58)
  reach(p,'R',scanGrip(t),1,[-.68,-.96,-.39],undefined,17*turn)
  return p
},[[.192,'상품 들기'],[.331,'스캐너 조준'],[.455,'바코드 훑기'],[.628,'인식 확인'],[.961,'상품 옮기기']],
['계산원','바코드','스캐너','상품'],{
  preview:.446,yaw:-24,pitch:9,height:2.12,focus:[0,.927,.091],
  contacts:[['L','Parcel',boxGrip],['R','Scanner',zero]],
  prop:scene('lifeshop-scanner',
    part('Parcel',art.parcel,box,boxAngle),
    part('ReadLine',b=>b.box(0,0,0,.167,.008,.002,0xff174a),
      t=>[0,lineY(t),.078+.012*hold(t,.327,.36,.591,.622)],zero,'Parcel'),
    part('Scanner',art.scanner,scanGrip,t=>mixV([12,15,-27],scannerAim(t),scan(t)))),
})

// L037. The guest tilts a card down onto the reader and waits for the
// indicator. Both hands use the same moving reader space during the tap.
const reader=path(
  [0,[-.268,1.166,.241]],[.178,[-.136,1.248,.202]],[.35,[-.038,1.143,.213]],
  [.47,[-.033,1.122,.202]],[.632,[-.045,1.139,.2]],[.848,[-.217,1.175,.239]],
  [1,[-.258,1.134,.218]])
const readerTilt=path([0,[13,24,8]],[.337,[7,0,-4]],[.627,[7,0,-4]],[1,[16,21,11]])
const cardSocket:V=[.051,.067,0],cardGrip:V=[.026,.087,0]
const tap=(t:number)=>hold(t,.124,.396,.553,.842)
const cardFree=path(
  [0,[.411,.894,.267]],[.178,[.234,1.362,.276]],[.359,[.129,1.368,.211]],
  [.577,[.177,1.382,.227]],[.718,[.238,1.317,.264]],[1,[.444,.906,.263]])
const card=(t:number)=>mixV(cardFree(t),on(reader(t),readerTilt(t),cardSocket),tap(t))
const cardTilt=(t:number):V=>[7,18*(1-tap(t)),-37+33*tap(t)]
const tapGrip=(t:number)=>on(card(t),cardTilt(t),cardGrip)
function shopper(t:number):Pose {
  const lean=hold(t,.1,.337,.592,.882),nod=pulse(t,.592,.726,.843)
  const p=stand(.558,.011,-71,.059,.159,.065)
  p.move=[.558-.066*lean,-.054-.017*lean-.015*nod,.011+.013*lean]
  p.spine=[3+6*lean+7*nod,-7*lean,3*lean]
  p.chest=[6*lean+2*nod,-3,-2*lean]
  p.head=[13+5*lean+7*nod-12*ease(t,.662,.839),-8+5*lean,-3]
  reach(p,'L',tapGrip(t),1,[.71,-.99,-.34],undefined,24+29*lean)
  reach(p,'R',at(p,[-.294+.107*lean,-.376+.261*lean,.158+.011*lean]))
  return p
}
const payment=take(group,'card-payment','카드 결제 받기',4.65,false,t=>{
  const extend=hold(t,0,.339,.631,.951),nod=pulse(t,.682,.849,.998)
  const p=stand(-.552,0,69,.058,.163,-.083)
  p.move=[-.552+.071*extend,-.058-.02*extend-.024*nod,.021*extend]
  p.spine=[4+7*extend+10*nod,5*extend,-3*extend]
  p.chest=[2+3*extend+3*nod,3*extend,-3]
  p.head=[13+4*extend-13*ease(t,.526,.756)+7*nod,-6+8*extend,2+3*nod]
  reach(p,'R',reader(t),1,[-.78,-1,-.38],undefined,57)
  const show=pulse(t,.022,.198,.388)
  reach(p,'L',at(p,[.24-.126*show,-.298+.301*show,.168+.235*show]),1,undefined,undefined,-48*show)
  return p
},[[.198,'단말기 안내'],[.396,'카드 대기'],[.515,'승인 표시'],[.718,'카드 회수'],[.849,'감사 인사']],
['계산','카드 결제','단말기','손님'],{
  preview:.367,yaw:14,pitch:17,height:2.24,focus:[0,.923,.083],
  contacts:[['R','CardReader',zero],['partnerL','CustomerCard',cardGrip],
    ['partnerL','CardReader',add(cardSocket,cardGrip),.396,.553]],
  partner:{role:'손님',sample:shopper},
  prop:scene('lifeshop-payment',
    part('CardReader',art.reader,reader,readerTilt),
    part('ApprovalLight',b=>b.box(0,0,0,.065,.014,.009,0x80ff65),
      t=>[.049,.042,.066+.008*ease(t,.494,.516)],zero,'CardReader'),
    part('CustomerCard',art.paymentCard,card,cardTilt)),
})

// L038. Side grips guide the lid onto its rim. Hands rise above the parcel
// before turning in to take the ribbon loops and straighten the bow.
const lid=path([0,[-.185,1.245,.333]],[.182,[-.069,1.343,.423]],
  [.321,[0,1.194,.44]],[.436,[0,1.0555,.44]],[1,[0,1.0555,.44]])
const lidTilt=path([0,[-19,-13,5]],[.183,[-12,-5,-4]],[.33,[0,0,0]])
const knot:V=[0,.063,0]
const tie=(s:number)=>(t:number):V=>[0,0,s*(37-34*pulse(t,.636,.758,.91)-21*ease(t,.777,.96))]
const loopTip=(s:number):V=>[s*.087,.019,0]
const lidEdge=(s:number):V=>[s*.193,0,0]
const gift=take(group,'gift-wrap','선물 상자 포장',5.25,false,t=>{
  const center=ease(t,0,.268),press=pulse(t,.239,.459,.58),tidy=hold(t,.484,.608,.771,.992)
  const p=stand(-.048,0,0,.057,.156,.095)
  p.move=[-.109+.105*center,-.054-.044*press-.014*tidy,.028*center]
  p.spine=[5+9*press+8*tidy,-11+11*center,5-4*center]
  p.chest=[-2+5*center+3*press,-4+6*center,4*tidy]
  p.head=[15+7*press+11*tidy,-7+8*center,-5*tidy]
  for(const s of [-1,1]) {
    const edge=on(lid(t),lidTilt(t),lidEdge(s))
    const top=on(add(lid(t),knot),tie(s)(t),loopTip(s))
    const hand=mixV(edge,top,ease(t,.486,.631))
    hand[1]+=.099*pulse(t,.484,.556,.629)+.089*pulse(t,.791,.846,.976)
    reach(p,s>0?'L':'R',hand,1-ease(t,.796,.995),[s*.74,-1,-.43],[s*.31,-.267,.191],s*28*tidy)
  }
  return p
},[[.182,'뚜껑 맞추기'],[.436,'상자 닫기'],[.636,'리본 잡기'],[.758,'매듭 다듬기'],[.96,'포장 확인']],
['선물','포장','리본','상자'],{
  preview:.559,yaw:-32,pitch:17,height:2.15,focus:[0,.899,.15],
  contacts:[['R','GiftLid',lidEdge(-1),0,.483],['L','GiftLid',lidEdge(1),0,.483],
    ['R','BowRight',loopTip(-1),.636,.791],['L','BowLeft',loopTip(1),.636,.791]],
  prop:scene('lifeshop-wrap',
    part('GiftStand',art.giftStand,[0,0,.44]),
    part('GiftLid',art.giftLid,lid,lidTilt),
    part('BowRight',art.bowLoop(-1),knot,tie(-1),'GiftLid'),
    part('BowLeft',art.bowLoop(1),knot,tie(1),'GiftLid')),
})

// L039. Both actors briefly carry the full bag. The customer takes the
// handle before the clerk lets go, and the loaded bag settles below the hand.
const bag=path(
  [0,[-.264,1.162,.218]],[.146,[-.196,1.338,.211]],[.351,[-.021,1.309,.156]],
  [.51,[.008,1.281,.147]],[.608,[.035,1.309,.17]],[.813,[.218,1.213,.239]],
  [.921,[.267,1.098,.297]],[1,[.26,1.114,.287]])
const swing=path([0,[-4,13,-6]],[.184,[5,6,6]],[.386,[0,0,-2]],[.546,[0,0,1]],
  [.747,[-5,-7,7]],[.915,[4,-16,-6]],[1,[0,-14,-2]])
const handle=(s:number):V=>[s*.077,0,.066]
const support=(s:number):V=>[s*.165,-.246,-.063]
const bagPoint=(t:number,v:V)=>on(bag(t),swing(t),v)
function receiver(t:number) {
  const lean=hold(t,.079,.378,.578,.866),thank=pulse(t,.615,.756,.931)
  const p=stand(.538,-.012,-67,.056,.175,.071)
  p.move=[.538-.081*lean,-.057-.027*lean-.03*thank,-.012+.025*lean]
  p.spine=[3+9*lean+9*thank,-5*lean,4*lean]
  p.chest=[4*lean+6*thank,-5*lean+10*ease(t,.631,.989),-4*thank]
  p.head=[5+10*lean+6*thank-5*ease(t,.662,.925),-6+8*lean,3]
  reach(p,'L',bagPoint(t,handle(1)),ease(t,.111,.365),[.61,-1,-.45],[.34,-.342,.177],21)
  reach(p,'R',bagPoint(t,support(1)),hold(t,.167,.457,.689,.836),[-.71,-1,-.45],[-.312,-.355,.158],51)
  return p
}
const handover=take(group,'bag-handover','장바구니 건네기',5.35,false,t=>{
  const give=hold(t,.026,.33,.573,.771),bow=pulse(t,.618,.827,1)
  const p=stand(-.544,0,67,.054,.163,-.098)
  p.move=[-.544+.081*give,-.054-.03*give-.036*bow,.016*give]
  p.spine=[3+9*give+13*bow,6*give,-4*give]
  p.chest=[4*give+9*bow,5+3*give,-2*bow]
  p.head=[8+8*give+5*bow-6*ease(t,.541,.762),-4+6*give,-3*give]
  reach(p,'R',bagPoint(t,handle(-1)),1-ease(t,.576,.764),[-.71,-1,-.39],[-.159,-.135,.239],-17)
  reach(p,'L',bagPoint(t,support(-1)),1-ease(t,.508,.683),[.72,-1,-.46],[.152,-.172,.228],-53)
  return p
},[[.146,'장바구니 들기'],[.365,'손잡이 건네기'],[.457,'양쪽에서 받치기'],[.576,'손 놓기'],[.827,'배웅 인사']],
['장보기','가방 전달','손님','배웅'],{
  preview:.424,yaw:-12,pitch:7,height:2.2,focus:[0,.937,.086],
  contacts:[['R','MarketBag',handle(-1),0,.576],['L','MarketBag',support(-1),0,.508],
    ['partnerL','MarketBag',handle(1),.365,1],['partnerR','MarketBag',support(1),.457,.689]],
  partner:{role:'손님',sample:receiver},
  prop:scene('lifeshop-bag',part('MarketBag',art.shoppingBag,bag,swing)),
})

// L040. A half-turn of the hand crank replaces the sun with a crescent.
const mount:V=[.159,1.17,.207],crank:V=[-.418,.121,0],rail:V=[-.332,.227,0]
const flip=path([0,[0,0,0]],[.238,[0,0,0]],[.31,[-8,0,0]],
  [.496,[94,0,0]],[.68,[185,0,0]],[.745,[180,0,0]])
const close=take(group,'closing-sign','마감 팻말 뒤집기',4.6,false,t=>{
  const brace=hold(t,0,.229,.717,.94),turn=pulse(t,.304,.522,.764),inspect=pulse(t,.709,.847,1)
  const p=stand(-.531,-.055,47,.055,.169,.086)
  p.move=[-.531+.014*brace-.033*inspect,-.055-.056*turn-.014*inspect,-.055+.031*turn]
  p.spine=[3+4*brace+10*turn,8*brace-6*inspect,-3*brace]
  p.chest=[4*turn,7*brace-6*turn,-4*turn]
  p.head=[4+12*turn+7*inspect,9-6*brace+16*inspect,5*inspect]
  reach(p,'L',add(mount,rail),hold(t,0,.193,.782,.971),[.67,-.8,-.68],[.294,-.331,.088])
  reach(p,'R',on(mount,flip(t),crank),hold(t,.021,.235,.752,.949),
    [-.84,-.95,-.36],[-.339,-.349,.149],-35*turn)
  return p
},[[.193,'틀 받치기'],[.238,'손잡이 잡기'],[.496,'팻말 돌리기'],[.745,'달 그림 고정'],[.847,'마감 확인']],
['폐점','영업 종료','팻말','손잡이'],{
  preview:.666,yaw:-12,pitch:8,height:2.19,focus:[-.082,.924,.076],
  contacts:[['L','ShopFrame',rail,.193,.782],['R','HoursSign',crank,.235,.752]],
  prop:scene('lifeshop-sign',
    part('ShopFrame',art.signFrame,mount),part('HoursSign',art.signBoard,zero,flip,'ShopFrame')),
})

const clips:Motion[]=[welcome,weigh,demo,scanParcel,payment,gift,handover,close]
export default clips
