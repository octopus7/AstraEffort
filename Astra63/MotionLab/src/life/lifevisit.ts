import { Euler, Quaternion } from 'three'
import type { Motion, Pose, V } from '../types'
import { rad, wave } from '../pose'
import { add, at, ease, hold, mixV, on, path, pulse, reach, stand, take, type Side } from './motion'
import { C, part, scene } from './art'
import * as art from './lifevisitArt'

const group='lifevisit'
const zero:V=[0,0,0]
const neighbour=(sample:(t:number)=>Pose)=>({role:'이웃',sample})
const sides:Side[]=['L','R']
const sign=(side:Side)=>side==='L'?1:-1

// The giver holds the rim while the receiver takes the weight from below.
// A short interval with all four hands in contact lets the flowerpot settle.
const pot=path(
  [0,[-.282,1.061,.012]],[.095,[-.307,1.022,.012]],[.246,[-.154,1.221,.034]],
  [.38,[-.023,1.207,.022]],[.474,[.006,1.182,.02]],[.55,[.03,1.185,.018]],
  [.72,[.259,1.099,.02]],[.794,[.228,1.059,.015]],[1,[.293,1.118,.01]])
function potGrip(guest:boolean,side:Side):V {
  return guest?[.057,-.071,sign(side)*.117]:[-.053,.014,-sign(side)*.144]
}
function give(t:number,guest:boolean) {
  const f=guest?-1:1
  const lend=guest?hold(t,.116,.38,.534,.722):hold(t,.08,.288,.552,.751)
  const nod=guest?pulse(t,.682,.79,.944):pulse(t,.755,.86,.989)
  const p=stand(-.61*f,0,90*f,.052,.159,guest?.083:-.054)
  p.move=add(p.move!,[f*(lend*.062+nod*.024),-.035*lend-.029*nod-.014*pulse(t,0,.09,.23),.013*wave(t)])
  p.spine=[4+7*lend+10*nod,2*f*wave(t),-1.8*f]
  p.chest=[1+3*lend+7*nod,-3*f,1.6*f]
  p.head=[6+16*hold(t,.088,.26,.59,.773)+5*nod,3*f,4*f*wave(t,.16)]
  for(const side of sides) {
    const weight=guest?ease(t,.117,.38):1-ease(t,.55,.763)
    const release=side==='L'?.91:.67
    const rest=mixV([sign(side)*.297,-.367,.139],[sign(side)*.16,.08,.212],guest?0:release)
    const target=add(pot(t),potGrip(guest,side))
    reach(p,side,target,weight,[sign(side)*.68,-1,-.366],rest,sign(side)*(guest?63:24))
  }
  return p
}

const handle:V=[0,.002,.139]
const drink=path(
  [0,[-.304,1.092,.109]],[.08,[-.318,1.065,.11]],[.189,[-.215,1.328,.136]],
  [.3,[-.082,1.438,.13]],[.343,[-.115,1.411,.123]],[.431,[-.286,1.348,.097]],
  [.538,[-.311,1.524,.067]],[.63,[-.308,1.566,.061]],[.692,[-.31,1.579,.058]],
  [.784,[-.274,1.363,.09]],[.92,[-.33,1.083,.105]],[1,[-.304,1.092,.109]])
function sipClock(t:number,guest:boolean) {
  return t-(guest?.046*hold(t,.323,.519,.754,.983):.031*hold(t,.009,.069,.146,.272))
}
function cup(t:number,guest:boolean):V {
  const u=sipClock(t,guest),[x,y,z]=drink(u)
  const p=drinker(t,guest)
  const mouth=at(p,on([0,.26,0],p.neck!,on([0,.09,0],p.head!,[0,-.026,.113])))
  const lipContact=on(mouth,tilt(t,guest),[guest?-.082:.082,-.089,0])
  return mixV([guest?-x:x,y,z],lipContact,hold(u,.419,.543,.71,.792))
}
function tilt(t:number,guest:boolean):V {
  const h=hold(sipClock(t,guest),.52,.65,.7,.802)
  return [-7*h,(guest?-1:1)*3*h,(guest?-1:1)*35*h]
}
function drinker(t:number,guest:boolean) {
  const f=guest?-1:1, u=sipClock(t,guest)
  const toast=pulse(u,.076,.3,.484), sip=hold(u,.514,.649,.697,.816)
  const laugh=pulse(u,.798,.886,.985)
  const p=stand(-.597*f,0,72*f,.051,.137,-.036*f)
  p.move=add(p.move!,[f*(.052*toast-.009*sip),.018*toast-.024*laugh-.008*wave(u*2),.018*f*wave(u)])
  p.spine=[3+7*toast-5*sip,2*f*wave(u),2*wave(u)]
  p.chest=[2+2*toast-4*sip,-4*toast*f,0]
  p.neck=[-5*sip,6*f,0]
  p.head=[5+7*toast-12*sip-10*laugh,8*f,4*f*wave(u,.23)]
  return p
}
function cheers(t:number,guest:boolean) {
  const p=drinker(t,guest), f=guest?-1:1,u=sipClock(t,guest)
  reach(p,guest?'L':'R',on(cup(t,guest),tilt(t,guest),handle),1,[-f*.84,-1,-.32],undefined,-26*f)
  const free=guest?'R':'L'
  const hand=mixV([f*.287,-.374,.17],[f*.125,-.027,.21],(guest?.87:.42)+.13*wave(u,.18))
  reach(p,free,at(p,hand))
  return p
}

// The trailing foot stays planted until the other shoe takes the weight.
// The departing passenger lets the suitcase roll ahead of the leading shoe.
function sidle(p:Pose,t:number,dx:number,dz:number,a:number,b:number,c:number,d:number) {
  const inner=ease(t,a,b),outer=ease(t,c,d)
  const both=(inner+outer)*.5
  const settle=pulse(t,a,b,d)
  p.move=add(p.move!,[dx*both,-.053*settle,dz*both])
  p.ankleR=add(p.ankleR!,[dx*inner,.074*pulse(t,a,(a+b)*.5,b),dz*inner])
  p.ankleL=add(p.ankleL!,[dx*outer,.061*pulse(t,c,(c+d)*.5,d),dz*outer])
}
// The pen, the receiving hand and the ink all live in the courier's moving
// board frame. A stroke rises from beneath the paper just as the tip passes it.
const signerGrip:V=[-.148,-.125,.004],courierGrip:V=[-.17,.089,-.025]
const boxGrip:V=[0,.228,0],nibGrip:V=[.02,-.02,.08]
const paper=path(
  [0,[.091,1.229,.077]],[.14,[.039,1.232,.112]],[.261,[.013,1.207,.146]],
  [.474,[.018,1.19,.144]],[.638,[.023,1.201,.141]],[.729,[.031,1.217,.139]],
  [.86,[.074,1.231,.097]],[1,[.107,1.234,.086]])
const paperTurn=path(
  [0,[-77,-69,11]],[.178,[-73,-78,2]],[.362,[-76,-81,-4]],
  [.667,[-75,-80,-2]],[.844,[-83,-68,9]],[1,[-87,-65,12]])
const parcel=path(
  [0,[.426,.773,.444]],[.197,[.384,.754,.453]],[.565,[.403,.759,.448]],
  [.714,[.415,.78,.432]],[.877,[.41,.754,.451]],[1,[.422,.777,.44]])
const parcelTurn:V=[1,-8,-2]
const ink:[number,V][]=[
  [.364,[-.106,-.086,.02]],[.411,[-.05,-.051,.02]],[.451,[-.072,-.116,.02]],
  [.502,[-.008,-.068,.02]],[.53,[.018,-.107,.02]],[.561,[.042,-.071,.02]],
  [.585,[.047,-.101,.02]],[.63,[.109,-.075,.02]]]
const writing=path(
  [0,[.036,-.447,.164]],[.156,[.117,-.284,.137]],[.261,[.04,-.102,.113]],
  [.326,[-.106,-.086,.075]],...ink,[.684,[.134,-.061,.098]],
  [.793,[.096,-.269,.172]],[1,[.083,-.439,.128]])
function penAt(t:number):V {
  return on(paper(t),paperTurn(t),writing(t))
}
function receipt() {
  return scene(group+'-parcel-sign',
    part('Parcel',art.parcel,parcel,parcelTurn),
    part('Form',art.form,paper,paperTurn),
    part('Pen',art.pen,penAt,paperTurn),
    ...ink.slice(1).map(([end,v],i)=>{
      const [start,u]=ink[i]
      return part('Stroke'+i,b=>b.rod(u,v,.0035,C.slate,6),
        t=>[0,0,-.013*(1-ease(t,start,end))],zero,'Form')
    }))
}
function accept(t:number,guest:boolean) {
  const read=hold(t,.03,.248,.69,.844)
  const nod=pulse(t,guest?.755:.821,guest?.875:.927,1)
  const p=stand(guest?.423:-.459,guest?-.025:.025,guest?-57:58,.058,.14,guest?-.059:.048)
  p.move=add(p.move!,[(guest?-.027:.026)*read,-.026*read-.029*nod,.009*wave(t)])
  if(guest) {
    p.spine=[3+4*read+6*nod,-6*read,2+2*wave(t)]
    p.chest=[1+3*read,-2,1]
    p.head=[7+23*read+12*nod,-10-5*read,-5*read]
    reach(p,'R',on(paper(t),paperTurn(t),courierGrip),1,[-.702,-1,-.44],undefined,-46)
    reach(p,'L',on(parcel(t),parcelTurn,boxGrip),1,[1,-.522,-.4],undefined,64)
  } else {
    p.spine=[3+8*read+7*nod,2-7*read,-3*read]
    p.chest=[3+4*read,-3*read,3*read]
    p.head=[8+24*read+8*nod,11+6*wave(t)*read,-4*read]
    reach(p,'L',on(paper(t),paperTurn(t),signerGrip),hold(t,.093,.261,.729,.886),
      [.882,-1,-.435],[.278,-.374,.16],45)
    reach(p,'R',on(penAt(t),paperTurn(t),nibGrip),1,[-1,-.66,-.379],undefined,-34)
  }
  return p
}

// Both hands pull one continuous tail beneath each pulley. The middle span
// is supported by two pegs, so its towel stays level as the slack disappears.
const tension=path(
  [0,[0,0,0]],[.102,[-.038,0,0]],[.257,[.128,0,0]],[.481,[.829,0,0]],
  [.566,[.758,0,0]],[.681,[1,0,0]],[.753,[.933,0,0]],[.855,[.963,0,0]],[1,[.955,0,0]])
const pull=(t:number,guest:boolean)=>tension(t-(guest?.02:-.02)*hold(t,.038,.206,.74,.948))[0]
const pulley=(s:number):V=>[s*art.postX,art.postY,art.postZ]
function handleAt(t:number,s:number):V {
  const k=pull(t,s>0)
  return [s*(.782+.206*k),1.318-.327*k,.131+.149*k]
}
function direction(a:V,b:V):V {
  const [x,y,z]=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
  return [Math.atan2(Math.hypot(x,z),y)*180/Math.PI,Math.atan2(x,z)*180/Math.PI,0]
}
const handleAngle=(t:number,s:number)=>direction(handleAt(t,s),pulley(s))
function foldLine(t:number):V {
  const height=.955+.666*(pull(t,true)+pull(t,false))*.5
  return [0,height,art.postZ]
}
function laundry() {
  // The ends slide into each other along a common axis. This avoids scaling
  // a node in the GLB and keeps the rope visibly attached to the moving hand.
  const cord=(name:string,a:(t:number)=>V,b:(t:number)=>V,length:number)=>
    [0,.5,1].map((u,i)=>part(name+i,
      m=>m.rod([0,-length*.5,0],[0,length*.5,0],.011+i*.0002,C.cream,8),
      t=>{
        const from=a(t),to=b(t)
        const distance=Math.hypot(to[0]-from[0],to[1]-from[1],to[2]-from[2])
        return mixV(from,to,u+(.5-u)*length/distance)
      },t=>direction(a(t),b(t))))
  return scene(group+'-clothesline',
    part('Posts',art.poles),
    part('Towel',b=>{
      b.rod([-.191,0,0],[.191,0,0],.012,C.cream)
      art.drying(b,0)
    },foldLine,t=>[6*wave(t*3)*hold(t,.074,.423,.732,1),0,0]),
    ...[-1,1].flatMap(s=>{
      const name=s<0?'West':'East'
      const end=(t:number)=>add(foldLine(t),[.19*s,0,0])
      return [
        part(name,art.knot,t=>handleAt(t,s),t=>handleAngle(t,s)),
        ...cord(name+'Tail',t=>handleAt(t,s),()=>pulley(s),.319),
        ...cord(name+'Rope',end,()=>pulley(s),.351),
        part(name+'Sock',b=>art.drying(b,s),t=>mixV(end(t),pulley(s),.492),
          t=>[4*wave(2*t),s*21,16*wave(3*t,.19*s)*hold(t,.095,.422,.68,.999)])]
    }))
}
function tug(t:number,guest:boolean) {
  const s=guest?1:-1, k=pull(t,guest)
  const brace=pulse(t,.035,.257,.503)
  const check=pulse(t,.708,.912,1)
  const p=stand(1.123*s,.132,-76*s,.077,.173,.144*s)
  p.move=add(p.move!,[s*(.069*k-.072*brace),-.072*brace-.072*k,.012*wave(t)])
  p.spine=[8+8*brace-18*k,-3*s*brace,2*s*wave(t)]
  p.chest=[4+2*brace-7*k,-3*s,-3*s*brace]
  p.head=[9-12*k-12*check,-12*s-11*s*check,2*wave(t)]
  for(const side of sides) {
    const target=on(handleAt(t,s),handleAngle(t,s),[0,-sign(side)*s*.08,0])
    reach(p,side,target,1,[sign(side)*.839,-1,-.561],undefined,sign(side)*31)
  }
  return p
}

const seatGrip:V=[-.709,.48,.147]
const lap:V=[-.163,.617,.352]
function chat(t:number,guest:boolean) {
  const x=guest?.446:-.446, yaw=guest?-21:21
  const p=stand(x,0,yaw,.427)
  p.ankleL=on([x,.08,0],[0,yaw,0],[.137,0,guest?.527:.45])
  p.ankleR=on([x,.08,0],[0,yaw,0],[-.145,0,guest?.411:.521])
  const story=hold(t,.067,.306,.39,.586)
  const laugh=hold(t,.327,.45,.751,.922)
  const chuckle=laugh*wave(t*8,guest?.282:.032)
  if(guest) {
    p.spine=[6+7*story-9*laugh-3*chuckle,-8-9*story,3*wave(t,.192)]
    p.chest=[2-8*story-2*chuckle,-9+6*story,6*story]
    p.neck=[4*story,-7,0]
    p.head=[4-13*story-12*laugh+4*chuckle,-18-11*story+8*wave(t),5+4*wave(t,.16)]
    for(const side of sides) {
      const s=sign(side),spread=hold(t,.11-.049*s,.314-.031*s,.418,.587+.039*s)
      const rest:V=[s*.172,-.151,.346]
      const size:V=[s*(s>0?.541:.401),.235+s*.063,s>0?.335:.39]
      const tease=mixV(mixV(rest,size,spread),[s*.119,.065+.043*chuckle,.205],.77*laugh)
      reach(p,side,at(p,tease),1,[s*.714,-1,-.517],undefined,s*(25+32*spread))
    }
  } else {
    const slap=pulse(t,.568,.686,.8)
    p.spine=[4+9*story-12*laugh+28*slap+4*chuckle,9+6*story,-2*story+4*laugh]
    p.chest=[3-8*laugh+5*slap+3*chuckle,8+7*story-7*slap,-4*laugh]
    p.neck=[-2*story,7,1]
    p.head=[-4-13*laugh+19*slap+6*chuckle,19+10*story-26*slap,-5+6*laugh]
    reach(p,'R',seatGrip,1,[-1,-.368,-.789],undefined,-12)
    const mouth=at(p,[.075,.325+.016*chuckle,.178])
    const cover=hold(t,.22,.446,.52,.686)+.51*pulse(t,.686,.778,.947)
    reach(p,'L',mixV(lap,mouth,cover),1,[.88,-1,-.57],undefined,31*cover)
  }
  return p
}

// Integrate the tangent of ten fixed-length strips. The middle of the cloth
// lags the lift and rises after the snap. Grip sockets are on its two hems.
const gust=path(
  [0,[1.113,.69,-.042]],[.112,[.963,.446,.037]],[.207,[1.326,1.132,.104]],
  [.256,[1.472,.985,.033]],[.327,[1.293,-.117,-.094]],[.393,[.953,-.73,-.053]],
  [.47,[1.004,.27,.065]],[.552,[.99,.661,.026]],[.659,[1.389,1.043,-.076]],
  [.705,[1.309,.139,-.018]],[.794,[.965,-.625,.086]],[.888,[1.141,.411,-.074]],
  [1,[1.113,.69,-.042]])
type Fold={center:V,rotation:V}
function fabric(t:number):Fold[] {
  const [height,curve,slope]=gust(t)
  let x=0,y=0
  const strips:Fold[]=[]
  for(let i=0;i<art.panels;i++) {
    const u=(2*i+1)/art.panels-1
    const a=curve*u+slope+.064*wave(2*t+u*.5)
    const dx=art.span*Math.cos(a),dy=art.span*Math.sin(a)
    strips.push({center:[x+dx*.5,y+dy*.5,0],rotation:[0,0,a*180/Math.PI]})
    x+=dx
    y+=dy
  }
  for(const strip of strips) strip.center=add(strip.center,[-.5*x,height-.5*y,.014*wave(t)])
  return strips
}
function corner(guest:boolean,side:Side):V {
  const f=guest?-1:1
  return [-f*art.span*.485,0,-f*sign(side)*(art.border-.029)]
}
function shake(t:number,guest:boolean) {
  const f=guest?-1:1, {center,rotation}=fabric(t)[guest?art.panels-1:0]
  const low=(1.54-center[1])*1.49
  const bounce=wave(2*t,guest?.085:.148)
  const p=stand(-.932*f,0,90*f,.059,.186,.096*f)
  p.move=add(p.move!,[f*(low*.08-.014),-.112*low,.026*bounce])
  p.spine=[-4+18*low,3*bounce,1.9*f*wave(2*t)]
  p.chest=[-1+8*low,1.74*f*wave(2*t),0]
  p.head=[3+4*low+6*wave(2*t,.45),3*f*wave(t),2*bounce]
  for(const side of sides) {
    reach(p,side,on(center,rotation,corner(guest,side)),1,[sign(side)*.8,-1,-.66],undefined,sign(side)*34)
  }
  return p
}

// The first two taps alternate across the pair. Each player claps their own
// hands between taps, then both pairs meet high for the final accent.
function rhythm(near:boolean) {
  const single:V=[.265,1.321,.041],ready:V=[.282,1.157,.272]
  const tap:V=[.451,1.529,.207],other:V=[.229,1.223,.367]
  return path(
    [0,ready],[.066,[.248,1.301,.244]],[.12,single],
    [.17,[.296,1.386,.171]],[.245,near?other:tap],[.311,[.306,1.358,.187]],
    [.369,single],[.423,[.296,1.386,.171]],[.492,near?tap:other],
    [.555,[.305,1.351,.18]],[.62,single],[.691,[.254,1.41,.295]],
    [.744,[.343,1.628,.237]],[.786,[.451,1.707,.215]],[.829,[.327,1.647,.223]],
    [.917,[.175,1.207,.346]],[1,ready])
}
const nearHand=rhythm(true),farHand=rhythm(false)
function palm(t:number,guest:boolean,side:Side):V {
  const f=guest?-1:1, near=sign(side)*f<0
  const [x,y,z]=(near?nearHand:farHand)(t)
  return [f*(x-.49),y,near?z:-z]
}
function clap(t:number,guest:boolean) {
  const f=guest?-1:1
  const high=pulse(t,.682,.786,.906), dip=pulse(t,.839,.917,.999)
  const bounce=wave(t*4,guest?.173:.124)
  const turn=pulse(t,.12,.245,.369)-pulse(t,.369,.492,.62)
  const p=stand(-f*.49,0,f*90,.069,.151,f*.052)
  p.move=add(p.move!,[f*(.017*bounce+.025*high),.026*bounce+.022*high-.04*dip,-.035*turn])
  p.spine=[3+4*bounce-6*high+7*dip,f*turn*7,-3*f*turn]
  p.chest=[2*bounce-2*high,f*turn*4,1.3*f*wave(t*2)]
  p.head=[5-18*high+4*bounce,7*turn*f,5*wave(t*2,guest?.49:.12)]
  for(const side of sides) {
    reach(p,side,palm(t,guest,side),1,[sign(side)*.924,-1,-.487],undefined,sign(side)*49)
  }
  return p
}
function bracelet(side:Side,guest:boolean) {
  return part((guest?'Moon':'Sun')+side,b=>art.jingle(b,guest?C.teal:C.coral),t=>palm(t,guest,side),
    t=>{
      const p=clap(t,guest),q=new Quaternion()
      const links=[p.root,p.spine,p.chest,p[`upperArm${side}`],p[`forearm${side}`],p[`hand${side}`]]
      for(const [x,y,z] of links as V[]) q.multiply(new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ')))
      const r=new Euler().setFromQuaternion(q,'YXZ')
      return [r.x*180/Math.PI,r.y*180/Math.PI,r.z*180/Math.PI]
    })
}

const caseGrip:V=[.025,.91,-.04]
function casePosition(t:number):V {
  const roll=ease(t,.364,.676)
  return [-.783-.548*roll,0,.072+.128*roll]
}
function caseYaw(t:number):V {
  return [0,7-24*ease(t,.276,.756),0]
}
function farewell(t:number,guest:boolean) {
  const f=guest?-1:1, bow=guest?pulse(t,.08,.195,.307):pulse(t,0,.105,.222)
  const raise=guest?hold(t,.19,.326,.874,1):hold(t,.16,.302,.766,.957)
  const answer=pulse(t,.571,.738,.851)
  const swing=raise*wave((guest?4.3:4.96)*t,guest?.466:.03)
  const p=stand(guest?.582:-.342,0,guest?-42:14,.063,.136,guest?.054:0)
  if(!guest) {
    sidle(p,t,-.56,.144,.418,.655,.616,.852)
    p.move=add(p.move!,[-.071*pulse(t,.415,.608,.79),0,0])
    p.root=[0,14-39*ease(t,.673,.984),0]
    p.footR=[0,5-42*ease(t,.425,.647),0]
    p.footL=[0,23-38*ease(t,.622,.84),0]
  }
  p.move=add(p.move!,[.012*swing,-.036*bow,.021*bow])
  p.spine=[3+12*bow,5*f*(1-ease(t,.801,.973)),3*swing]
  p.chest=[2+7*bow,guest?-5:9-16*ease(t,.764,1),-5*f*raise]
  p.neck=[0,9*f,0]
  p.head=[12*bow-6*raise+7*answer,guest?-21:28+16*answer-34*ease(t,.813,1),3*swing]
  const raised:V=[f*(.211+.103*swing),.509+.039*answer-.04*swing*swing,.197+.077*ease(t,.38,.565)]
  const rest:V=guest?[-.269,-.352,.137]:[.13,.004,.215]
  reach(p,guest?'R':'L',at(p,mixV(rest,raised,raise)),1,[f*.917,-.488,-.81],undefined,31*f*swing)
  if(guest) {
    reach(p,'L',at(p,[.142+.071*raise,.017+.014*swing,.185]),1,[.899,-1,-.456],undefined,31)
  } else {
    reach(p,'R',on(casePosition(t),caseYaw(t),caseGrip),1,[-.84,-.63,-.816],undefined,-21)
  }
  return p
}

const visits:Motion[]=[
  take(group,'flowerpot','울타리 너머 화분 선물',4.7,false,t=>give(t,false),
    [[.1,'화분 들어 올리기'],[.38,'밑동 받치기'],[.55,'두 손 놓기'],[.79,'감사 인사']],
    ['집들이','꽃','선물','울타리'],{
      yaw:19,pitch:12,height:2.21,preview:.451,
      prop:scene(group+'-flowerpot',part('Fence',art.pickets),part('Flowerpot',art.flowerpot,pot)),
      partner:neighbour(t=>give(t,true)),
      contacts:[['L','Flowerpot',potGrip(false,'L'),0,.55],['R','Flowerpot',potGrip(false,'R'),0,.55],
        ['partnerL','Flowerpot',potGrip(true,'L'),.38],['partnerR','Flowerpot',potGrip(true,'R'),.38]],
    }),
  take(group,'lemon-toast','레몬차 건배',4.8,true,t=>cheers(t,false),
    [[.12,'잔 들어 올리기'],[.3,'찻잔 맞대기'],[.48,'한 모금 준비'],[.64,'고개 젖혀 마시기'],[.89,'잔 내리기']],
    ['찻잔','건배','축하','차 마시기'],{
      yaw:-16,pitch:9,height:2.23,preview:.3,
      prop:scene(group+'-lemon-toast',
        part('Apricot',b=>art.teacup(b,C.coral),t=>cup(t,false),t=>tilt(t,false)),
        part('Seafoam',b=>art.teacup(b,C.teal),t=>cup(t,true),t=>tilt(t,true))),
      partner:neighbour(t=>cheers(t,true)),
      contacts:[['R','Apricot',handle],['partnerL','Seafoam',handle]],
    }),
  take(group,'parcel-sign','이웃 택배 대신 서명하기',5.4,false,t=>accept(t,false),
    [[.14,'수령증 내밀기'],[.261,'서명판 받치기'],[.364,'펜촉 대기'],[.63,'서명 마무리'],[.875,'확인 인사']],
    ['택배','대리 수령','서명','배달원'],{
      yaw:12,pitch:27,height:2.26,focus:[0,.945,.105],preview:.538,
      prop:receipt(),
      partner:{role:'배달원',sample:t=>accept(t,true)},
      contacts:[['R','Pen',nibGrip],['L','Form',signerGrip,.261,.729],
        ['partnerR','Form',courierGrip],['partnerL','Parcel',boxGrip]],
    }),
  take(group,'clothesline','빨랫줄 함께 당기기',4.35,false,t=>tug(t,false),
    [[.101,'양손으로 줄 잡기'],[.257,'다리로 버티기'],[.481,'줄 당겨 올리기'],[.681,'팽팽하게 조이기'],[.91,'빨래 확인']],
    ['빨랫줄','건조','도르래','협동'],{
      yaw:-13,pitch:8,height:2.86,focus:[0,.97,.018],preview:.513,
      prop:laundry(),
      partner:neighbour(t=>tug(t,true)),
      contacts:[['L','West',[0,.08,0]],['R','West',[0,-.08,0]],
        ['partnerR','East',[0,.08,0]],['partnerL','East',[0,-.08,0]]],
    }),
  take(group,'bench-laugh','벤치에서 웃음 터지기',5.65,true,t=>chat(t,false),
    [[.11,'이야기 시작'],[.315,'두 팔 벌려 과장하기'],[.49,'입 가리고 웃기'],[.686,'무릎 치기'],[.89,'숨 고르기']],
    ['벤치','수다','웃음','공원'],{
      yaw:-17,pitch:15,height:2.09,focus:[0,.72,.05],preview:.457,
      prop:scene(group+'-bench-laugh',part('Seat',art.parkBench)),
      partner:neighbour(t=>chat(t,true)),
      contacts:[['R','Seat',seatGrip]],
    }),
  take(group,'quilt','둘이서 이불 털기',3.65,true,t=>shake(t,false),
    [[.112,'첫 박자 준비'],[.256,'이불 펼쳐 들기'],[.393,'힘껏 털기'],[.659,'다시 들어 올리기'],[.794,'잔먼지 털기']],
    ['이불','빨래','협동','먼지 털기'],{
      yaw:22,pitch:22,height:2.66,focus:[0,.93,0],preview:.283,
      prop:scene(group+'-quilt',...Array.from({length:art.panels},(_,i)=>
        part('Quilt'+i,b=>art.patch(b,i),t=>fabric(t)[i].center,t=>fabric(t)[i].rotation))),
      partner:neighbour(t=>shake(t,true)),
      contacts:[['L','Quilt0',corner(false,'L')],['R','Quilt0',corner(false,'R')],
        ['partnerL','Quilt9',corner(true,'L')],['partnerR','Quilt9',corner(true,'R')]],
    }),
  take(group,'clap-game','마주 보고 손뼉놀이',4,true,t=>clap(t,false),
    [[.12,'혼자 손뼉'],[.245,'한 손 맞대기'],[.492,'반대 손 맞대기'],[.786,'두 손 높이 짝'],[.91,'리듬 타기']],
    ['손뼉','놀이','방울','박자'],{
      yaw:28,pitch:11,height:2.22,preview:.786,
      prop:scene(group+'-clap-game',...sides.flatMap(side=>[bracelet(side,false),bracelet(side,true)])),
      partner:neighbour(t=>clap(t,true)),
      contacts:[['L','SunL',zero],['R','SunR',zero],['partnerL','MoonL',zero],['partnerR','MoonR',zero]],
    }),
  take(group,'sendoff','정류장에서 배웅하기',5.25,false,t=>farewell(t,false),
    [[.105,'작별 인사'],[.3,'손 흔들기'],[.51,'가방 끌고 출발'],[.738,'돌아보며 답하기'],[.92,'끝인사']],
    ['버스 정류장','여행 가방','배웅','손 흔들기'],{
      yaw:-8,pitch:10,height:2.72,focus:[-.123,.97,0],preview:.547,
      prop:scene(group+'-sendoff',part('BusStop',art.stop,[1.027,0,-.161],[0,-17,0]),
        part('Case',art.suitcase,casePosition,caseYaw)),
      partner:neighbour(t=>farewell(t,true)),
      contacts:[['R','Case',caseGrip]],
    }),
]
export default visits
