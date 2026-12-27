import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import {
  add, ease, hold, lerp, local, orientation, point, pulse, rad, reach, rotate, stand,
  sub, take, wave, type Frame, type Motion, type Pose, type Side, type V,
} from './direction'

const group='romanceAffection'
const motions:Motion[]=[
  take(group,'welcome-embrace','반가운 포옹',4.4,[
    [0,'눈 맞추기'],[.18,'두 팔 벌리기'],[.32,'성큼 다가가기'],[.61,'마주 안기'],[.84,'힘 풀기'],
  ],welcome,{pair:true,preview:.69,tags:['포옹','재회','끌어안기'],yaw:-32,pitch:10}),
  take(group,'stroke-hair','머리 쓰다듬기',3.8,[
    [0,'눈길 주기'],[.23,'손 올리기'],[.39,'머리 쓰다듬기'],[.65,'한 번 더'],[.85,'손 내리기'],
  ],hair,{pair:true,preview:.48,tags:['머리','쓰다듬기','토닥임'],yaw:1,pitch:6}),
  take(group,'rest-on-shoulder','어깨에 기대기',4.6,[
    [0,'곁눈질'],[.22,'어깨 내어주기'],[.49,'살며시 기대기'],[.72,'눈 감기'],
  ],shoulder,{pair:true,preview:.76,tags:['어깨','기대기','평온'],yaw:-7,pitch:5}),
  take(group,'hesitant-handhold','망설이다 손잡기',4.8,[
    [0,'눈 맞추기'],[.19,'손 내밀기'],[.4,'잠시 망설이기'],[.59,'손 맞잡기'],[.8,'미소 짓기'],
  ],hands,{pair:true,preview:.74,tags:['손잡기','망설임','설렘'],yaw:-8,pitch:12}),
  take(group,'cheek-caress','뺨 어루만지기',4.1,[
    [0,'서로 바라보기'],[.22,'다가가기'],[.36,'뺨 감싸기'],[.56,'손목 받치기'],[.82,'볼 쓰다듬기'],
  ],cheek,{pair:true,preview:.63,tags:['뺨','볼','어루만지기'],yaw:-18,pitch:6}),
  take(group,'link-arms','나란히 팔짱 끼기',4.2,[
    [0,'나란히 서기'],[.19,'팔 내어주기'],[.38,'한 걸음 다가가기'],[.6,'상대 팔에 팔짱 끼기'],[.81,'시선 나누기'],
  ],arms,{pair:true,preview:.79,tags:['커플 팔짱','나란히','동행'],yaw:14,pitch:10}),
  take(group,'touch-foreheads','이마 맞대기',4.5,[
    [0,'두 손 맞잡기'],[.24,'고개 숙이기'],[.43,'이마 맞대기'],[.73,'숨 고르기'],[.9,'눈 뜨기'],
  ],foreheads,{pair:true,loop:true,preview:.54,tags:['이마','교감','두 손'],yaw:-10,pitch:5}),
  take(group,'heart-together','둘이 만드는 하트',3.6,[
    [0,'신호 보내기'],[.26,'팔로 곡선 그리기'],[.53,'손끝 맞대기'],[.68,'하트 완성'],[.86,'활짝 웃기'],
  ],heart,{pair:true,preview:.81,tags:['하트','커플 포즈','손끝'],yaw:0,pitch:4}),
]
export default motions

const v=(p:V)=>new Vector3(...p)
const q=([x,y,z]:V)=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
function angles(rotation:Quaternion):V {
  const a=new Euler().setFromQuaternion(rotation,'YXZ')
  return [a.x/rad(1),a.y/rad(1),a.z/rad(1)]
}
const sign=(side:Side)=>side==='L'?1:-1
const palm=(side:Side):V=>[-sign(side)*.016,-.068,0]
const grasp=(side:Side):V=>[-sign(side)*.026,-.09,.009]
type Touch = {
  at:V
  fingers:V
  normal:V
  pole:V
  weight?:number
  orient?:number
  arc?:V
  rest?:V
  socket?:V
}

/** Target the inner palm, not the centre of the hand. First fit the elbow
 * triangle to the wrist. Extending this forearm by 75 mm gives reach() its
 * natural grip goal even when the hand must bend to lie flat on a surface. */
function touch(p:Pose,side:Side,{at,fingers,normal,pole,weight=1,orient=weight,arc,rest,socket=palm(side)}:Touch) {
  const s=sign(side)
  const x=v(normal).normalize().multiplyScalar(-s)
  const z=x.clone().cross(v(fingers).negate()).normalize()
  const y=z.clone().cross(x)
  const rotation=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
  const wrist=v(at).sub(v(socket).applyQuaternion(rotation))
  wrist.lerp(v(local(p,rest??[.269*s,-.337,.083])),1-weight)
  if(arc)wrist.addScaledVector(v(arc),4*weight*(1-weight))

  const shoulder=v(point(p,`upperArm${side}`))
  const axis=wrist.clone().sub(shoulder)
  const d=Math.min(.563,Math.max(.066,axis.length()))
  axis.normalize()
  wrist.copy(shoulder).addScaledVector(axis,d)
  const along=(d*d+.30**2-.265**2)/(2*d)
  const offset=v(rotate(pole,orientation(p,'chest')))
  offset.addScaledVector(axis,-axis.dot(offset)).normalize()
  const elbow=shoulder.addScaledVector(axis,along)
    .addScaledVector(offset,Math.sqrt(Math.max(0,.30**2-along**2)))
  const goal=wrist.clone().addScaledVector(wrist.clone().sub(elbow),.075/.265)
  reach(p,side,goal.toArray(),1,pole)
  const forearm=q(orientation(p,`forearm${side}`))
  const relative=forearm.invert().multiply(rotation)
  const hand=new Quaternion().slerp(relative,orient)
  // Share pronation with the forearm. Its longitudinal rotation leaves the
  // wrist fixed and keeps the cuff from folding back into itself.
  const axisTwist=new Quaternion(0,hand.y,0,hand.w).normalize()
  const share=new Quaternion().slerp(axisTwist,.68)
  p[`forearm${side}`]=angles(q(p[`forearm${side}`]!).multiply(share))
  p[`hand${side}`]=angles(share.invert().multiply(hand))
}

// The lead's first step carries more of the approach. The arriving partner
// takes a shorter, later step. Heel and toe return to the same flat sole.
function approach(t:number,b:boolean) {
  const s=b?-1:1
  const start=b?.428:.566
  const a=b?.17:.087
  const foot=ease(t,a,a+.216)
  const follow=ease(t,a+.224,a+.408)
  const shift=ease(t,a+.016,a+.39)
  const lift=pulse(t,a,a+.107,a+.216)
  const rear=pulse(t,a+.224,a+.316,a+.408)
  const push=pulse(t,a-.04,a+.076,a+.22)
  const squeeze=pulse(t,.452,.623,.906)
  const open=ease(t,b?.166:.012,b?.374:.221)
  const p=stand(-s*start,-s*.069,90*s,.035,.157,.035)
  p.ankleL=[-s*((start-.035)*(1-foot)+.151*foot),.08+.087*lift,-s*.226]
  p.ankleR=[-s*((start+.035)*(1-follow)+.276*follow),.08+.071*rear,s*.088]
  p.footL=[7*lift,90*s+7,0]
  p.footR=[10*rear,90*s-7,0]
  p.move=[-s*(start*(1-shift)+.191*shift+.018*push-.012*squeeze),
    -.019-.024*push-.02*lift-.017*rear-.011*squeeze-(b?.004:.026)*hold(t,a+.11,a+.196,a+.25,a+.308),
    -s*(.069-.028*lift+.026*rear)]
  p.spine=[6*shift+4*push,3*s*lift,-3*open]
  p.chest=[5*shift+2*squeeze,-4*s*rear,-2*open]
  p.neck=[-3*shift,0,-8*shift]
  p.head=[-4*open+5*squeeze,-s*(7+6*open),-6*shift+3*push]
  return p
}

function welcome(t:number):Frame {
  const lead=approach(t,false),mate=approach(t,true)
  function wrap(p:Pose,other:Pose,b:boolean) {
    const s=b?-1:1
    const open=ease(t,b?.145:.014,b?.397:.236)
    const loop=ease(t,b?.39:.296,b?.645:.575)
    const snug=pulse(t,.566,.713,.91)
    const high=local(other,[.087-.013*snug,.187-.014*snug,b?-.117:-.124])
    const low=local(other,[-.091+.01*snug,-.033,b?-.116:-.127])
    const turn=orientation(other,'chest')
    const highArc=local(p,[-.59,.244,.215])
    const lowArc=local(p,[.518,-.071,.298])
    const over=lerp(highArc,high,loop)
    over[1]+=.105*4*loop*(1-loop)
    over[2]+=s*.113*4*loop*(1-loop)
    const under=lerp(lowArc,low,loop)
    under[0]+=s*.096*4*loop*(1-loop)
    touch(p,'R',{at:over,normal:rotate([-.15,0,1],turn),
      fingers:rotate([-.86,-.49,-.11],turn),pole:[-1,.73-.46*(1-open),-.04],
      weight:open,orient:loop,arc:[0,.018,s*.114]})
    touch(p,'L',{at:under,normal:rotate([.15,0,1],turn),
      fingers:rotate([.95,.05,-.13],turn),pole:[1,-.61,-.14],
      weight:open,orient:loop,arc:[0,.009,-s*.093]})
  }
  wrap(lead,mate,false)
  wrap(mate,lead,true)
  const close=hold(t,.417,.55,.803,.966)
  const surprise=pulse(t,.009,.128,.282)
  return {lead,mate,
    face:{smile:.23+.71*ease(t,.012,.218),blink:close,shy:.74*ease(t,.412,.655),
      curlL:.13,curlR:.16,lookL:.24*(1-close)},
    other:{surprise:.63*surprise,smile:.87*ease(t,.139,.39),blink:hold(t,.52,.632,.745,.884),
      curlL:.14,curlR:.14,lookR:.31*(1-close)}}
}



// The second pass follows the crown as it tips down under the first pat.
function hair(t:number):Frame {
  const glance=hold(t,.02,.19,.281,.492)
  const stoop=hold(t,.205,.39,.766,.951)
  const reachUp=hold(t,.085,.383,.756,.986)
  const stroke=ease(t,.379,.557)
  const lift=pulse(t,.552,.607,.661)
  const pass=ease(t,.65,.765)
  const nod=pulse(t,.389,.484,.607)+.57*pulse(t,.665,.742,.847)
  const beam=ease(t,.428,.748)
  const lead=stand(-.302,.045,15,.026+.054*stoop+.017*nod,.111,.053)
  lead.move![0]+=.053*stoop
  lead.spine=[5*stoop,7*glance,-4*stoop]
  lead.chest=[4*stoop,5*glance,-2*stoop]
  lead.neck=[2*stoop-8*glance,9*glance,2*nod]
  lead.head=[-7*glance+5*nod,13+15*glance+17*beam,7*stoop+4*beam]
  reach(lead,'R',local(lead,[-.035,.118,.161]),hold(t,.286,.517,.782,.982),[-.75,-1,-.15],-16)
  lead.upperArmL=[-2-6*nod,0,8+3*stoop]
  lead.forearmL=[-25-20*stoop,0,0]

  const mate=stand(.303,-.005,-56,.014+.012*reachUp,.14,-.084)
  mate.move![0]-=.071*reachUp
  mate.spine=[5*reachUp,-3*reachUp,4*reachUp]
  mate.chest=[3*reachUp,-6*reachUp,1.2*wave(t)]
  mate.neck=[-5*reachUp,-6,2]
  mate.head=[1+5*stoop+3*nod,-9+7*reachUp,-4+7*beam]
  mate.upperArmL=[3+12*reachUp,0,10+5*reachUp]
  mate.forearmL=[-17-14*reachUp-7*nod,0,0]
  const z=.027-.051*stroke+.049*ease(t,.547,.661)-.052*pass
  const x=.016-.014*stroke+.013*lift
  const arc=.023*pulse(t,.278,.342,.382)+.028*pulse(t,.756,.811,.886)
  const crown=point(lead,'head',[x,.226-5.3*x*x-4.3*(z+.008)**2+.048*lift+arc,z])
  touch(mate,'R',{at:crown,normal:rotate([-9*x,-1,-7*(z+.008)],orientation(lead,'head')),
    fingers:[-1,-.12,.21],weight:reachUp,pole:[-.66,-.3,-.63],arc:[-.083,.193,-.247]})
  return {lead,mate,
    face:{lookL:.67*glance+.5*beam,blink:hold(t,.34,.408,.75,.853),smile:.18+.71*beam,
      shy:.94*ease(t,.304,.578),curlL:.18,curlR:.2+.37*stoop},
    other:{lookR:.53,smile:.28+.46*reachUp+.14*beam,curlL:.23,curlR:.08}}
}

function shoulder(t:number):Frame {
  const invite=ease(t,.094,.358)
  const look=pulse(t,.007,.149,.34)
  const lean=ease(t,.183,.514)
  const settle=pulse(t,.481,.64,.841)
  const breathe=wave(1.44*t)
  const mate=stand(.266,-.032,-4,.012+.006*invite+.003*breathe,.136,-.052)
  mate.move![0]-=.029*invite
  mate.spine=[-1,-4*invite,2*lean]
  mate.chest=[2*lean,5*invite,-2.5*invite]
  mate.neck=[3*invite,-8*invite,6*lean]
  mate.head=[8*invite-4*settle,-16*invite-9*look,8*lean]
  mate.upperArmL=[7-5*invite,0,8+3*lean]
  mate.forearmL=[-22-8*lean-3*breathe,0,0]

  const lead=stand(-.309,.065,-23,.039,.119,-.056)
  lead.spine=[1+2*lean,-4*lean,-9*lean]
  lead.chest=[1*lean,4*look,-6*lean]
  lead.neck=[-3*lean,14*look+19*lean,-19*lean]
  lead.head=[1-4*look+2*settle,13+17*look+14*lean,-15*lean-3*settle]
  const rest=local(mate,[-.223,.248,.046])
  const cheek=point(lead,'head',[.091,.061,.001])
  lead.move=add(lead.move!,lerp([0,0,0],sub(rest,cheek),lean))
  const fold=ease(t,.076,.492)
  reach(lead,'L',local(lead,[.011,-.177,.193]),.71+.29*fold,[.7,-1,-.03],-23)
  reach(lead,'R',local(lead,[-.021,-.13,.206]),.85+.15*fold,[-.81,-1,.02],19)
  const cradle=ease(t,.037,.506)
  touch(mate,'R',{at:local(lead,[-.123,.047,-.085]),
    normal:rotate([.39,0,1],orientation(lead,'chest')),fingers:[-.56,-.79,.11],
    pole:[-.4,.05,-1],weight:cradle,arc:[-.04,.087,-.224]})
  return {lead,mate,
    face:{smile:.21+.4*lean,lookL:.81*look,blink:ease(t,.49,.713),shy:.77*lean,
      curlL:.36,curlR:.27},
    other:{lookR:.64*invite,smile:.13+.48*lean,blink:hold(t,.67,.742,.835,.927),
      curlL:.25,curlR:.13}}
}

// One palm waits, face up. The answering hand draws back once, then both
// palms follow the same contact point, rising together after the squeeze.
function hands(t:number):Frame {
  const offer=ease(t,.013,.238)
  const hesitate=pulse(t,.231,.361,.468)
  const answer=ease(t,.427,.59)
  const accept=ease(t,.579,.782)
  const squeeze=pulse(t,.615,.732,.924)
  const returnLook=ease(t,.593,.815)
  const lead=stand(-.477,.005,46,.013+.016*offer-.01*accept,.12,.075)
  lead.move![0]+=.045*offer-.016*squeeze
  lead.spine=[4*offer-2*accept,3*offer,1.8*offer]
  lead.chest=[3*offer-2*accept,-8*offer,2*hesitate]
  lead.neck=[4*offer-5*accept,10,0]
  lead.head=[9*offer-15*returnLook,18+4*offer,-6*offer+4*squeeze]
  reach(lead,'R',local(lead,[-.059,.079,.155]),.63+.27*hesitate+.36*answer,
    [-.65,-1,-.22],12)

  const mate=stand(.473,-.032,-43,.013+.013*hesitate+.021*answer-.014*accept,.134,-.058)
  mate.move![0]+=.016*hesitate-.058*answer
  mate.spine=[-3*hesitate+7*answer-3*accept,-4,1*answer]
  mate.chest=[1+2*answer,6*answer+7*hesitate,-1.6*answer]
  mate.neck=[5*offer-6*returnLook,-7,1.2*hesitate]
  mate.head=[13*offer-16*returnLook+5*hesitate,-22+10*hesitate,3*offer-4*returnLook]
  mate.upperArmL=[8+13*answer-7*accept,0,9+3*hesitate]
  mate.forearmL=[-21-22*hesitate-4*accept,0,0]
  const clasp:V=[-.022+.037*accept,1.107+.113*accept+.022*squeeze,.147+.025*accept]
  const tangent:V=[1,.18*accept,.24]
  const normal:V=[-.18*accept,1,.04]
  touch(lead,'L',{at:clasp,normal,socket:grasp('L'),fingers:tangent,weight:offer,pole:[.62,-1,-.32],
    arc:[-.043,.059,.073]})
  const lift=ease(t,.237,.391)*.34+.2*hesitate+.66*answer
  const target=add(clasp,[0,.101*(1-answer),0])
  touch(mate,'R',{at:target,socket:grasp('R'),normal:normal.map(n=>-n) as V,fingers:[-1,-.18*accept,.27],
    weight:lift,pole:[-.56,-1,-.48],arc:[.013,.101,-.014]})
  return {lead,mate,
    face:{smile:.28-.15*hesitate+.59*accept,shy:.28*offer+.57*accept,
      lookL:.55-.33*offer+.33*returnLook,curlR:.47+.25*hesitate,curlL:.12*(1-offer)+.32*accept},
    other:{surprise:.38*pulse(t,.133,.258,.405),smile:.1+.68*accept,shy:.76*accept,
      lookR:.25+.24*offer-.29*hesitate+.1*returnLook,curlR:.24*(1-answer)+.23*accept,curlL:.26+.43*hesitate}}
}


function cheek(t:number):Frame {
  const near=ease(t,.018,.29)
  const lift=ease(t,.064,.36)
  const soften=ease(t,.28,.51)
  const support=ease(t,.352,.56)
  const stroke=ease(t,.607,.842)
  const sigh=pulse(t,.49,.632,.795)
  const lead=stand(-.307,.026,64,.015+.007*near,.131,.059)
  lead.move![0]+=.053*near
  lead.spine=[4*near,3*lift,-1.8*lift]
  lead.chest=[3*near,8*lift,-3*lift]
  lead.neck=[-4*near,6-4*lift,3*near]
  lead.head=[2-4*near+2*sigh,10-3*lift,3*near+5*stroke]
  lead.upperArmL=[2+9*lift,0,7+4*near]
  lead.forearmL=[-17-19*lift-9*sigh,0,0]
  const mate=stand(.326,-.042,-61,.015+.015*soften+.004*sigh,.142,.041)
  mate.move![0]-=.032*soften
  mate.spine=[2*near+3*soften,0,-1.8*soften]
  mate.chest=[2*soften,-5,2*lift]
  mate.neck=[4*soften,-5,-6*soften]
  mate.head=[1+2*soften-4*stroke,-12+4*stroke,-4*soften-3*sigh]
  mate.upperArmR=[6-5*support,0,-8-2*soften]
  mate.forearmR=[-16-12*support-3*stroke,0,0]
  const turn=orientation(mate,'head')
  const cheek=point(mate,'head',[.085-.003*stroke,.035-.022*stroke,.064+.006*stroke])
  touch(lead,'R',{at:cheek,normal:rotate([-.89,.06,-.43],turn),
    fingers:rotate([.36,.51,-.78],turn),pole:[-.77,-1,-.28],weight:lift,arc:[.047,.124,.135]})
  const wrist=point(lead,'forearmR',[0,-.164,0])
  touch(mate,'L',{at:add(wrist,[.014,-.018,.063]),normal:[-.24,.27,-.932],
    fingers:[-.47,.85,.38],pole:[1,-.91,-.14],weight:support,arc:[-.048,.023,.125]})
  return {lead,mate,
    face:{lookL:.32-.14*lift,smile:.26+.44*soften,shy:.79*stroke,curlL:.22,curlR:.035},
    other:{lookR:.44*(1-soften),blink:hold(t,.357,.457,.789,.937),smile:.2+.52*soften,
      shy:.78*support,curlR:.25,curlL:.12+.25*support}}
}

function arms(t:number):Frame {
  const invite=ease(t,.019,.247)
  const arrive=ease(t,.218,.539)
  const left=ease(t,.181,.381)
  const right=ease(t,.386,.61)
  const through=ease(t,.237,.589)
  const lean=ease(t,.558,.78)
  const turn=hold(t,.47,.731,.849,.981)
  const weight=pulse(t,.354,.475,.637)
  const sway=.012*wave(1.19*t)*lean
  const mate=stand(.277,.038,-6,.014+.014*invite-.006*lean,.128,.053)
  mate.move![0]+=.022*weight-.011*lean+sway
  mate.spine=[-2*invite+3*lean,-2*through,2*lean]
  mate.chest=[2*invite,-4*lean,-2*arrive]
  mate.neck=[4*invite-5*lean,-7*invite,4*turn]
  mate.head=[3+6*invite-7*through,-13*invite-11*turn,3*lean]
  const crook=hold(t,.13,.347,.517,.716)
  reach(mate,'R',local(mate,[-.115-.019*crook,.027-.031*crook,.34+.034*crook]),
    invite,[-1,-.36+.315*crook,.05],16)
  mate.upperArmL=[3+9*invite-8*through,0,9+4*weight]
  mate.forearmL=[-18-14*invite+6*lean,0,0]

  const lead=stand(-.49,-.065,4,.018+.022*weight+.006*lean,.113,.037)
  lead.move![0]+=.174*arrive+.013*weight+sway
  lead.ankleL![0]+=.174*left
  lead.ankleR![0]+=.169*right
  lead.ankleL![1]+=.059*pulse(t,.181,.283,.381)
  lead.ankleR![1]+=.052*pulse(t,.386,.498,.61)
  lead.spine=[2*through,3*through,-1.7*arrive]
  lead.chest=[3*weight,6*through,-2.5*lean]
  lead.neck=[6*weight,8*turn,-3*lean]
  lead.head=[3+8*invite-13*through,14*invite+15*turn,-5*lean]
  lead.upperArmR=[4+21*weight-6*lean,0,-8-9*weight]
  lead.forearmR=[-17-9*through-8*weight,0,0]
  const sleeve=add(point(mate,'forearmR',[0,-.185,0]),[.026,.067,.003])
  const thread=lerp(local(mate,[-.232,.077,.183]),sleeve,ease(t,.532,.651))
  thread[1]+=.025*pulse(t,.524,.601,.651)
  touch(lead,'L',{at:thread,normal:[.16,-.916,.36],
    fingers:[.13,.32,.94],pole:[.47,-1,-1],weight:through,
    arc:[.011,.061,-.148],rest:[.248,-.311,.132]})
  return {lead,mate,
    face:{smile:.18+.34*through+.37*turn,shy:.83*lean,lookL:.65*invite-.34*weight-.16*turn,
      curlR:.26,curlL:.23+.37*through},
    other:{smile:.22+.4*arrive+.19*turn,lookR:.55*invite+.21*turn-.34*lean,shy:.68*turn,
      curlR:.19+.51*invite,curlL:.23}}
}

// Both heads approach the same plane. Solve the forehead contact after
// the chin tuck so that breathing moves the pair together, not through it.
function foreheads(t:number):Frame {
  const bow=hold(t,.062,.433,.719,.979)
  const squeeze=hold(t,.115,.381,.755,.921)
  const breath=wave(2*t+.09)
  const blink=hold(t,.274,.418,.767,.894)
  const meet=hold(t,.272,.43,.737,.915)
  const clasp=(s:number):V=>[0,1.073-.076*bow+.009*breath,s*(.239+.025*squeeze)]
  function person(b:boolean) {
    const s=b?-1:1
    const p=stand(-.31*s,0,s*90,.017+.008*bow-.004*breath,.133,-.051)
    p.move![0]+=s*.042*bow
    p.spine=[6*bow,0,0]
    p.chest=[4.5*bow+breath,0,0]
    p.neck=[6*bow,0,0]
    p.head=[-2+3.5*bow,0,0]
    const plane=point(p,'head',[0,.165,.117])
    p.move![0]-=plane[0]*meet
    for(const side of ['R','L'] as const) {
      const out=-sign(side)
      touch(p,side,{at:clasp(s*out),socket:grasp(side),
        normal:[0,out,-s*.36],fingers:[s,-.18,-s*out*.5],
        pole:[-.73*out,-1,-.69]})
    }
    return p
  }
  return {lead:person(false),mate:person(true),
    face:{smile:.34+.19*bow,shy:.7+.17*bow,blink,curlL:.17+.21*squeeze,curlR:.19+.17*squeeze},
    other:{smile:.22+.3*bow,blink:hold(t,.33,.459,.712,.878),shy:.73*bow,
      curlL:.21+.18*squeeze,curlR:.2+.23*squeeze}}
}

function heart(t:number):Frame {
  const up=ease(t,.483,.687)
  const bounce=pulse(t,.561,.686,.831)
  const pose=ease(t,.569,.797)
  function half(b:boolean) {
    const s=b?-1:1
    const inner=b?'R':'L'
    const outer=b?'L':'R'
    const wink=pulse(t,b?.091:.019,b?.224:.149,b?.43:.32)
    const top=ease(t,b?.184:.093,.53)
    const base=ease(t,b?.117:.201,.614)
    const p=stand(-s*.363,0,s*23,.021+.019*wink-.011*bounce,.144,s*.055)
    p.move![0]+=.028*s*base
    p.spine=[1+3*wink,-s*(2*base),s*3*pose]
    p.chest=[-2*up,-s*base,s*2*pose]
    p.neck=[-2*wink,s*(13*wink-10*base),-s*3*pose]
    p.head=[4*wink-3*bounce,s*(16*wink-10*base),-s*6*pose]
    // With the thumbs facing each other above and outward below, the
    // index fingers meet at the notch and the ring fingers form the point.
    const topTip:V=[-.013*sign(inner),-.159,.03]
    const bottomTip:V=[-.024*sign(outer),-.155,-.013]
    touch(p,inner,{at:[0,1.387+.043*up+.014*bounce,.341],
      normal:[0,0,1],fingers:[.70*s,-.715,0],socket:topTip,weight:top,
      pole:lerp([.48*s,-1,-.62],[-s,.245,.39],ease(top,.26,.915)),arc:[-.023*s,.025,.258]})
    touch(p,outer,{at:[0,1.006+.041*up+.014*bounce,.291],
      normal:[0,0,1],fingers:[.72*s,-.69,0],socket:bottomTip,weight:base,orient:ease(base,.438,.98),
      pole:lerp([-.25*s,-.6,-1],[-.23*s,-.6,1],ease(base,.01,.74)),arc:[-.021*s,.045,.131]})
    return p
  }
  return {lead:half(false),mate:half(true),
    face:{lookL:.81*pulse(t,.02,.134,.343),smile:.18+.38*up+.4*pose,shy:.8*up},
    other:{lookR:.72*pulse(t,.091,.21,.418),smile:.22+.16*up+.47*pose,shy:.67*pose}}
}
