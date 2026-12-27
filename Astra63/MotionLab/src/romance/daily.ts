import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import {
  add, ease, hold, lerp, local, orientation, point, pulse, rad, reach, rotate,
  stand, sub, take, track, wave, type Motion, type Pose, type Side, type V,
} from './direction'

const group = 'romanceDaily'
const xyz = (v:V) => new Vector3(...v)
const rotation = ([x,y,z]:V) => new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
function angles(q:Quaternion):V {
  const e = new Euler().setFromQuaternion(q,'YXZ')
  return [e.x/rad(1),e.y/rad(1),e.z/rad(1)]
}
const at = (position:V, turn:V, offset:V) => add(position,rotate(offset,turn))
const finger:V = [-.003,-.163,.029]

/** Anchor an arbitrary point on a hand (palm, index fingertip or handle)
 * while allowing the wrist to flex. Extend the forearm to a virtual grip so
 * the usual 30 + 34 cm solver puts the actual wrist at the required socket. */
function place(p:Pose, side:Side, target:V, socket:V, fingers:V, handX:V, pole:V, weight=1) {
  const y=xyz(fingers).normalize().negate()
  const z=xyz(handX).cross(y).normalize()
  const x=y.clone().cross(z)
  const q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
  const wrist=xyz(target).sub(xyz(socket).applyQuaternion(q))
  if(weight<1) {
    wrist.lerp(xyz(point(p,`hand${side}`)),1-weight)
    q.slerp(rotation(orientation(p,`hand${side}`)),1-weight)
  }
  const start=xyz(point(p,`upperArm${side}`))
  const axis=wrist.clone().sub(start)
  const d=Math.max(.036, Math.min(.564,axis.length()))
  axis.normalize()
  const across=xyz(rotate(pole,orientation(p,'chest')))
  across.addScaledVector(axis,-across.dot(axis)).normalize()
  const along=(.3**2-.265**2+d*d)/(2*d)
  const elbow=start.addScaledVector(axis,along).addScaledVector(across,Math.sqrt(.3**2-along**2))
  const virtual=wrist.addScaledVector(wrist.clone().sub(elbow),.075/.265)
  reach(p,side,virtual.toArray(),1,pole)
  p[`hand${side}`]=angles(rotation(orientation(p,`forearm${side}`)).invert().multiply(q))
}

// Keep the palm on the case's back and the thumb just outside the long edge.
function phone(p:Pose,side:Side,position:V,turn:V,slant:number,pole:V) {
  const s=side==='L'?1:-1
  place(p,side,at(position,turn,[s*.029,-.034,.006]),[-s*.024,-.068,0],
    rotate([-s*slant,1,.03],turn),rotate([.31,0,s],turn),pole)
}

const scroll=take(group,'phone-scroll','스마트폰 보기',4.6,[
  [0,'알림 확인'],[.19,'화면 터치'],[.35,'위로 쓸기'],[.61,'메시지 열기'],[.79,'미소 짓기'],
],t=>{
  const lift=hold(t,.012,.18,.70,.95), read=pulse(t,.32,.45,.60)
  const touch=hold(t,.055,.19,.35,.47)+hold(t,.49,.61,.65,.77)
  const swipe=ease(t,.19,.35)-ease(t,.36,.51)
  const grin=pulse(t,.62,.80,.99), breath=wave(t)
  const lead=stand(0,0,3,.029+.006*lift-.004*breath,.115,.075)
  lead.move![0]=.014+.031*lift-.018*grin
  lead.spine=[3.5+2.8*lift-3*grin,-4+3*read,-2.5]
  lead.chest=[1.8+read,5-3*lift,2.4-2*read]
  lead.neck=[10+4*lift-5*grin,1,0]
  lead.head=[23-5*lift-5*swipe+2*read-9*grin,6+2*read-5*grin,-4-5*grin]
  const position=local(lead,[.057-.026*lift,.057+.073*lift+.012*breath,.365+.026*lift])
  const turn:V=[37-11*lift-3*swipe,10-4*lift,-6+4*read]
  phone(lead,'L',position,turn,.46,[.29,-1,-.25])
  // A drag and a shorter tap. The index tracks the same glass plane through
  // both strokes and clears the display on the return trip.
  const target=at(position,turn,[-.014+.015*swipe-.101*(1-touch),
    -.028+.073*swipe+.027*hold(t,.45,.56,.81,.98)-.075*(1-touch),-.00715-.045*(1-touch)])
  place(lead,'R',target,finger,rotate([.72,.56+.14*swipe,1],turn),
    rotate([0,-1,0],turn),[-.47,-1,-.24])
  return {lead,props:{Phone:{position,rotation:turn}},face:{
    pointR:.27+.73*touch,curlR:.34*(1-touch),curlL:.1,lookL:.21*lift,
    lookR:.35*grin,smile:.08+.81*grin,shy:.84*grin,
  }}
},{preview:.27,tags:['스마트폰','메시지','스크롤'],props:{Phone:'phone'},yaw:-32,loop:true})

const coffee=take(group,'coffee-sip','커피 한 모금',4.85,[
  [0,'컵 감싸기'],[.23,'향 맡기'],[.39,'입에 대기'],[.51,'한 모금'],[.82,'여운'],
],t=>{
  const lift=hold(t,.025,.25,.65,.94), sip=hold(t,.25,.39,.59,.74)
  const tilt=hold(t,.39,.505,.54,.605), inhale=pulse(t,.10,.225,.34)
  const swallow=pulse(t,.56,.638,.71), sigh=pulse(t,.65,.805,.966)
  const lead=stand(0,0,-5,.032-.012*inhale+.008*sigh,.12,-.058)
  lead.move![0]=-.026-.022*lift+.026*sigh
  lead.spine=[4*inhale-5*tilt+2*sigh,2-4*lift,2]
  lead.chest=[1-2*lift-2*tilt,-3+3*lift,2-3*sip]
  lead.neck=[6-5*sip-5*tilt-4*swallow,-2,0]
  lead.head=[7+7*inhale-8*sip-6*tilt+5*swallow-12*sigh,-5+2*lift+18*sigh,-3+3*sip-4*sigh]
  const turn:V=[-2-8*sip-20*tilt,-8+3*lift,-2+2*sip]
  const lips=point(lead,'head',[0,.030,.105])
  const base=local(lead,[-.03-.007*lift,.043+.178*lift+.012*inhale,.332-.035*lift])
  const position=lerp(base,sub(lips,rotate([0,.081,-.033],turn)),sip)
  // Both hands follow the cup. The left drops away before it reaches the
  // chin, then catches the base once the right hand lowers it again.
  lead.upperArmL=[1+6*tilt,0,8]; lead.forearmL=[-36-13*sip,0,0]
  const support=1-hold(t,.12,.34,.68,.875)
  for(const side of ['L','R'] as const) {
    const s=side==='L'?1:-1
    // Register the cup axis in palm space. The thumb rests on the near
    // side while the bent fingers curve around the opposite edge.
    const q=rotation(turn).multiply(rotation([-143.35,-s*(23-5.5*support),0]))
      .multiply(rotation([0,s*19.7,0]))
    place(lead,side,position,[-s*.058,-.0875,-.009],xyz([0,-1,0]).applyQuaternion(q).toArray(),
      xyz([1,0,0]).applyQuaternion(q).toArray(),[s*.52,-1,.1],s===1?support:1)
  }
  return {lead,props:{Cup:{position,rotation:turn}},face:{
    curlR:.295,curlL:.16+.135*support,blink:Math.max(.93*inhale,tilt,.96*sigh),
    smile:.13*(1-sip)+.55*sigh,lookR:.27*(1-lift),surprise:.10*swallow,
  }}
},{preview:.519,tags:['커피','마시기','카페'],props:{Cup:'coffee'},yaw:-51,loop:true})

const sweepKeys=track([
  [0,{move:[-.13,.12,.20]}],[.255,{move:[-.072,.131,.148]}],
  [.33,{move:[-.040,.146,.107]}],[.43,{move:[-.084,.136,.075]}],
  [.53,{move:[-.108,.118,.026]}],[.61,{move:[-.112,.105,-.024]}],
  [.68,{move:[-.114,.081,-.030]}],[.79,{move:[-.182,.045,.031]}],
  [1,{move:[-.21,-.10,.11]}],
])
const hair=take(group,'tuck-hair','머리카락 귀 뒤로 넘기기',3.55,[
  [0,'고개 기울이기'],[.33,'앞머리 쓸기'],[.61,'귀 뒤로 넘기기'],[.86,'눈 맞추기'],
],t=>{
  const prep=pulse(t,0,.154,.32), lift=hold(t,.07,.315,.735,.979)
  const tuck=hold(t,.32,.59,.735,.92), returnLook=ease(t,.70,.96)
  const lead=stand(0,0,6,.033+.009*prep-.013*lift,.117,.046)
  lead.move![0]=-.022+.067*lift+.008*returnLook
  lead.spine=[2+3*prep-3*lift,-6*lift,-4*lift]
  lead.chest=[2*prep,-7*prep+7*tuck,4*lift]
  lead.neck=[2+5*lift,6*tuck,-5*lift]
  lead.head=[4+8*prep-2*tuck-5*returnLook,-10+7*lift+5*tuck,-9*lift+4*returnLook]
  lead.upperArmL=[5+11*lift,0,9-3*lift]; lead.forearmL=[-15-13*lift,0,0]
  lead.upperArmR=[-3-18*prep,0,-10-22*lift]; lead.forearmR=[-22-38*prep,0,0]
  const turn=orientation(lead,'head')
  const contact=point(lead,'head',sweepKeys(t).move!)
  // Soft index pad follows the curved right temple, then lingers by the ear.
  place(lead,'R',contact,[.013,-.159,.030],rotate([.39-.15*tuck,.96,-.18-.33*tuck],turn),
    rotate([.54+.46*tuck,0,-.85+.80*tuck],turn),[-.89,-.86,.32],lift)
  return {lead,face:{
    curlR:.21*(1-lift),curlL:.16+.14*lift,lookR:.5*prep,lookL:.35*tuck,
    blink:.98*pulse(t,.27,.34,.43),smile:.11+.64*returnLook,shy:.78*returnLook,
  }}
},{preview:.52,tags:['헤어스타일','머리 정리','귀'],yaw:-35})

const watch=take(group,'wristwatch','손목시계 확인',3.66,[
  [0,'손목 들기'],[.31,'시간 확인'],[.49,'시계 톡톡'],[.73,'주변 살피기'],
],t=>{
  const raise=hold(t,.035,.278,.64,.88), glance=hold(t,.083,.296,.572,.72)
  const tap=hold(t,.19,.374,.56,.76), knock=pulse(t,.43,.46,.49)
  const clear=1-hold(t,.374,.419,.515,.56)
  const late=pulse(t,.5,.64,.82), search=hold(t,.575,.764,.866,1)
  const lead=stand(0,0,-6,.037+.014*raise-.016*late,.136,-.058)
  lead.move![0]=-.034+.072*raise-.032*search
  lead.spine=[6*glance-5*late,4*raise,3-6*raise]
  lead.chest=[5*glance,-8*raise+6*search,3*glance]
  lead.neck=[13*glance,-5*raise,0]
  lead.head=[18*glance-7*late,4+13*glance+28*search,-7*glance+4*search]
  reach(lead,'L',local(lead,[-.078,.054-.006*knock,.36]),raise,[.59,-1,-.23])
  const fore=orientation(lead,'forearmL')
  const position=point(lead,'forearmL',[0,-.252,0])
  const watchQ=rotation(fore).multiply(rotation([0,-86*raise,0]))
  const turn=angles(watchQ)
  lead.handL=[0,-86*raise,-7*raise]
  const target=add(at(position,turn,[.042+.027*knock+.073*clear,0,0]),[-.077*clear,0,0])
  place(lead,'R',target,finger,[.75,-.45,.5],[.05,-.48,-.87],[-.6,-1,-.36],tap)
  return {lead,props:{Watch:{position,rotation:turn}},face:{
    pointR:tap,curlL:.24+.29*raise,curlR:.17*(1-tap),lookL:.59*search,
    surprise:.68*late,frown:.25*glance,lookR:.26*glance,
  }}
},{preview:.43,tags:['손목시계','시간','약속 시간'],yaw:-22,pitch:15,props:{Watch:'watch'}})

const release=take(group,'wrist-shoulder-release','손목과 어깨 풀기',5.25,[
  [0,'팔 뻗기'],[.28,'팔꿈치 받치기'],[.41,'가슴 쪽으로 당기기'],[.635,'손 놓기'],[.809,'손목 돌리기'],
],t=>{
  const raise=hold(t,.044,.26,.625,.842), grasp=hold(t,.087,.28,.595,.743)
  const pull=hold(t,.28,.412,.505,.638), breathe=pulse(t,.357,.471,.574)
  const roll=hold(t,.675,.761,.88,.965), phase=(t-.682)*Math.PI*12
  const lead=stand(0,0,-5,.03+.013*raise-.011*breathe,.134,-.062)
  lead.move![0]=-.021-.036*pull+.034*roll
  lead.spine=[3*raise-4*breathe,-7*raise+7*roll,2+3*pull]
  lead.chest=[2-3*raise,-7*pull,3*raise]
  lead.neck=[3+5*roll,7*pull,-4*pull]
  lead.head=[3-12*pull+15*roll,17*pull+11*roll,-7*pull+5*roll]
  const arm=local(lead,[-.267-.070*pull,.108+.071*pull,.354-.073*pull])
  const rest:V=[.269,-.388+.214*roll,.114+.288*roll]
  reach(lead,'L',arm,raise,[.54,-1+.64*raise,-.63+1.60*raise],-31,rest)
  const wrist=lead.handL!
  wrist[0]=12*raise+22*roll*Math.sin(phase)
  wrist[1]+=31*roll*Math.cos(phase)
  wrist[2]=17*roll*Math.cos(phase)
  // Build a moving socket on the front of the sleeve, perpendicular to
  // the arm so that tightening the stretch never detaches the other hand.
  const fore=orientation(lead,'forearmL')
  const axis=xyz(rotate([0,-1,0],fore))
  const normal=xyz(rotate([0,-.28,1],orientation(lead,'chest')))
  normal.addScaledVector(axis,-axis.dot(normal)).normalize()
  const clearance=.033*pulse(t,.15,.23,.28)+.03*pulse(t,.595,.648,.705)
  const sleeve=xyz(point(lead,'forearmL',[0,-.051,0])).addScaledVector(normal,.067+clearance)
  lead.upperArmR=[-10*raise,0,-9-13*raise]
  lead.forearmR=[-18-37*raise,0,0]
  const palm=normal.negate().addScaledVector(axis,.273)
  place(lead,'R',sleeve.toArray(),[.016,-.068,0],[.23,1,.15],palm.toArray(),[-.87,-1,-.18],grasp)
  return {lead,face:{
    curlR:.23-.09*grasp,curlL:.12+.32*roll,lookL:.63*roll,blink:breathe,
    smile:.11+.52*pulse(t,.452,.60,.815),
  }}
},{preview:.43,tags:['스트레칭','어깨','손목'],yaw:26,pitch:8,loop:true})

const draft=take(group,'type-and-erase','메시지 쓰다 지우기',5.9,[
  [0,'두 엄지로 입력'],[.33,'보내기 전 멈칫'],[.43,'눈치 보기'],[.61,'지우기'],[.884,'가슴에 안기'],
],t=>{
  const hesitate=hold(t,.30,.387,.46,.574), glance=pulse(t,.328,.436,.561)
  const erase=hold(t,.548,.613,.685,.731), hug=ease(t,.734,.895)
  const squeeze=pulse(t,.828,.906,.995), breath=wave(t)
  const lead=stand(0,0,8,.028+.01*erase-.01*hesitate+.017*squeeze,.106,.088)
  lead.move![0]=.025-.067*hesitate-.038*hug
  lead.spine=[5-6*hesitate+3*squeeze,-5-9*hesitate+8*hug,2-5*hesitate]
  lead.chest=[3-3*glance+2*erase-7*hug,4+4*glance,4*hug]
  lead.neck=[9-8*glance-5*hug,-5*glance,0]
  lead.head=[22-26*glance+5*erase-12*hug,-4-25*glance+10*hug,3-8*hesitate+7*hug]
  const position=local(lead,lerp([.015*breath,.124-.057*hesitate+.013*erase,.363+.033*erase],
    [.003,.121,.131],hug))
  const turn=angles(rotation([41+11*hesitate-4*erase,14+5*breath,-4-7*glance])
    .slerp(rotation(orientation(lead,'chest')).multiply(rotation([0,0,-11])),hug))
  const keyL=pulse(t,.014,.053,.092)+pulse(t,.132,.171,.21)+pulse(t,.25,.289,.33)
  const keyR=pulse(t,.074,.113,.152)+pulse(t,.192,.231,.27)+erase
  const keys=[keyL,keyR].map(key=>.506+.10*key-.234*hug)
  for(const [i,side] of (['L','R'] as const).entries()) {
    const s=i===0?1:-1, key=i===0?keyL:keyR, curl=keys[i]
    const thumb:V=[-s*(.028+.038*curl),-.096+.012*curl,.048-.034*curl]
    const aim=lerp([s*(.0286-.003*key),-.047-.006*key,-.0088-.0042*(1-key)],
      [s*.046,.015,-.004],hug)
    place(lead,side,at(position,turn,aim),thumb,rotate([-s*(.31+.079*hug),1,.647-.716*hug],turn),
      rotate([.86,0,.51*s],turn),[.53*s,-1,-.28])
  }
  // The raised typing dots are a sloped strip. Drive it through the input
  // field from underneath, writing from the left and deleting from the right.
  const ink=(.35*ease(t,.036,.092)+.3*ease(t,.14,.21)+.35*ease(t,.249,.305))*
    (1-ease(t,.567,.702))
  const z=-.00574-.00052*(ink-.5)
  return {lead,props:{Phone:{position,rotation:turn},
    Draft:{position:at(position,turn,[0,-.061,z]),rotation:turn}},face:{
    curlL:keys[0],curlR:keys[1],lookR:.78*glance,lookL:.27*erase,
    smile:.38-.3*hesitate-.24*erase+.29*squeeze,frown:.46*erase,shy:.89*glance+.97*hug,
    blink:.89*squeeze,
  }}
},{preview:.365,tags:['스마트폰','문자 입력','삭제','망설임'],yaw:-114,pitch:25,
  props:{Phone:'phone',Draft:'draft'}})

const call=take(group,'answer-phone','전화 받기',5.35,[
  [0,'벨 소리'],[.196,'발신자 확인'],[.395,'귀에 대기'],[.55,'첫인사'],[.82,'대답하기'],
],t=>{
  const ring=pulse(t,.006,.073,.181), check=hold(t,.032,.17,.243,.38)
  const ear=ease(t,.237,.395), talk=hold(t,.411,.49,.56,.63)+hold(t,.743,.825,.898,.98)
  const nod=pulse(t,.565,.639,.701)+.56*pulse(t,.67,.713,.789)
  const greeting=pulse(t,.39,.534,.72), listen=hold(t,.553,.63,.736,.862)
  const lead=stand(0,0,7,.035+.01*ring-.013*ear+.009*nod,.124,.071)
  lead.move![0]=-.027+.067*ear-.018*listen
  lead.spine=[5*check+4*nod,-8*ear+7*listen,3*check-3*ear]
  lead.chest=[1+3*check-3*greeting,-5*check+8*ear,2*ear]
  lead.neck=[10*check+3*listen,-5*check,3*ear]
  lead.head=[22*check-6*ring-6*greeting+10*nod,-13*check+9*ear-15*listen,5*check+6*ear+7*listen]
  const look=local(lead,[-.18+.105*check,-.152+.26*check,.328+.051*check])
  const phoneQ=rotation([57-26*check,-17,-4]).slerp(
    rotation(orientation(lead,'head')).multiply(rotation([0,-90,51])),ear)
  const turn=angles(phoneQ)
  const receiver=point(lead,'head',[-.108,.073,.008])
  const position=lerp(look,sub(receiver,rotate([0,.05,-.006],turn)),ear)
  position[2]+=.118*pulse(t,.258,.333,.394)
  phone(lead,'R',position,turn,.37-.39*ear,[-.4,-1,-.07+.37*ear])
  const explain=pulse(t,.402,.521,.633)+.85*pulse(t,.737,.832,.969)
  lead.upperArmL=[7-29*explain,3*explain,9+19*explain]
  lead.forearmL=[-16-63*explain,0,0]
  lead.handL=[9*explain,-61*explain,0]
  return {lead,props:{Phone:{position,rotation:turn}},face:{
    smile:.12+.48*ear+.21*greeting-.34*listen,curlR:.1,curlL:.26-.21*explain,
    lookL:.39*ear*(1-listen),lookR:.50*(check+listen),
    surprise:.42*ring+talk*(.19+.18*wave(13*t)),
  }}
},{preview:.515,tags:['스마트폰','전화','통화'],yaw:-38,props:{Phone:'phone'}})

const bagPath=track([
  [0,{move:[-.32,.858,.067],root:[1,-77,1]}],
  [.118,{move:[-.361,.927,.166],root:[-8,-64,6]}],
  [.293,{move:[-.154,1.042,.341],root:[-6,-24,4]}],
  [.425,{move:[-.028,1.09,.362],root:[-1,-3,0]}],
  [.575,{move:[.037,1.072,.363],root:[1,3,2]}],
  [.739,{move:[.203,1.011,.321],root:[-2,32,-5]}],
  [.891,{move:[.346,.871,.108],root:[7,76,-2]}],
  [1,{move:[.321,.858,.079],root:[-1,81,0]}],
])
const bag=take(group,'switch-tote','가방 고쳐 들기',3.82,[
  [0,'가방 들기'],[.29,'앞으로 옮기기'],[.425,'두 손으로 잡기'],[.575,'오른손 놓기'],[.89,'옆에 내리기'],
],t=>{
  const up=hold(t,.021,.329,.645,.92), pass=ease(t,.19,.798)
  const dip=pulse(t,.031,.10,.219)+pulse(t,.801,.901,.988)
  const lead=stand(0,0,0,.025+.021*dip+.018*up,.131,.056)
  lead.move![0]=-.033+.066*pass
  lead.spine=[3.2*up+2.8*dip,-5+10*pass,4-8*pass]
  lead.chest=[3.8*up,-10+20*pass,-1+2*pass]
  lead.neck=[9*up,0,0]
  lead.head=[6+15*up-9*ease(t,.72,.928),-16+27*pass,4-6*pass]
  const pose=bagPath(t), position=pose.move!, turn=pose.root!
  const together=hold(t,.212,.396,.59,.803)
  const takeL=ease(t,.17,.425), giveR=1-ease(t,.575,.82)
  for(const side of ['L','R'] as const) {
    const s=side==='L'?1:-1, weight=side==='L'?takeL:giveR
    const lift=rad(7+54*up)
    const scoop=side==='L'?pulse(t,.245,.339,.425):pulse(t,.575,.664,.755)
    const grip=at(position,turn,[s*.044*together,-.009+.16*scoop,0])
    const direction=rotate([0,-Math.cos(lift),Math.sin(lift)],turn)
    const across=rotate([0,s*Math.sin(lift),s*Math.cos(lift)],turn)
    place(lead,side,grip,[-s*.030,-.075,0],direction,across,[s*.55,-1,-.45],weight)
  }
  return {lead,props:{Tote:{position,rotation:turn}},face:{
    curlR:1-.8*ease(t,.575,.66),curlL:.18+.82*ease(t,.36,.425),
    lookR:.43*(1-pass),lookL:.39*pass,
    smile:.47*ease(t,.65,.925),frown:.19*dip,
  }}
},{preview:.46,tags:['가방','손 바꾸기','쇼핑'],yaw:-21,pitch:9,props:{Tote:'tote'}})

export default [scroll,coffee,hair,watch,release,draft,call,bag] satisfies Motion[]
