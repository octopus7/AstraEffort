import type { Motion, V } from '../types'
import { wave } from '../pose'
import { add, at, ease, frameTime, hold, mixV, on, path, pulse, reach, stand, take } from './motion'
import { bench, C, part, scene } from './art'
import { animal } from './lifepetsArt'

const group='lifepets'
const zero:V=[0,0,0]
const signs=[-1,1] as const

// Rounded push-off and landing, parabolic through the airborne part.
function flight(t:number,launch:number,peak:number,land:number){
  if(t<=launch||t>=land)return 0
  const u=t<peak?(t-launch)/(peak-launch):(land-t)/(land-peak)
  return u*(2-u)*(1-Math.max(0,1-u/.22)**2)
}

function pawTrick(){
  const lift=(t:number)=>hold(t,.215,.365,.743,.902)
  const puppy=animal('corgi',true,'smile',t=>{
    const up=lift(t)
    return {
      pos:[.199,.265,.687],turn:[0,-144,0],
      frontL:[-up*(79+7*wave(t*6,.14)),0,up*3],
      head:[-24-9*pulse(t,.12,.23,.4)+5*up,19+8*wave(t),13*wave(2*t)+4],
      nuzzle:[0,.027*up,-.008*up],
      tail:[4*wave(9*t),36*wave(8*t),17*wave(8*t,.13)],perk:-12*pulse(t,.1,.19,.31),
    }
  })
  const pad:V=[0,-.230,-.011]
  return take(group,'paw-trick','강아지와 손 맞잡기',3.5,false,t=>{
    const bow=hold(t,.105,.298,.76,.993), cue=pulse(t,0,.145,.34)
    const p=stand()
    p.move=[.017-.047*bow,-.444-.011*bow,-.133+.052*bow]
    p.ankleL=[.299,.08,.213]
    p.ankleR=[-.169,.176,-.469]
    p.footL=[0,22,0]
    p.footR=[61,-9,0]
    p.poleL=[.49,.3,.714]
    p.poleR=[-.144,.086,.25]
    p.root=[10+9*bow,0,0]
    p.spine=[14+26*bow,3,1]
    p.chest=[8+13*bow,2,3*bow]
    p.head=[3-26*bow+4*wave(t*6)*bow,10,-7+6*cue]
    const wait:V=[-.16,.376-.04*bow,.464]
    const offer=mixV(wait,puppy.atPaw(t,'L',pad),hold(t,.304,.377,.721,.802))
    reach(p,'R',offer,hold(t,.087,.26,.78,.98),[-.87,-.52,-.76],[-.31,-.19,.23],-59)
    reach(p,'L',[.38+.05*cue-.091*bow,.70+.369*cue-.158*bow,.435-.096*bow],
      1,[1,-.86,-.68+1.32*bow])
    return p
  },[[.146,'손 신호'],[.298,'앞발 들기'],[.392,'손바닥에 착'],[.573,'함께 흔들기'],[.882,'앞발 내리기']],
  ['강아지','악수','훈련','교감'],{
    preview:.513,yaw:-81,pitch:9,height:1.91,focus:[.096,.569,.201],
    prop:scene('lifepets-paw',...puppy.pieces),contacts:[['R','PetFrontL',pad,.377,.721]],
  })
}

function chinScratch(){
  const rub=(t:number)=>wave(t*6)
  const cat=animal('calico',true,'sleepy',t=>({
    pos:[.579,1.118,.455],turn:[0,-109,0],
    head:[-19-6*rub(t)-9*wave(t),14+18*wave(t,.11),11*wave(2*t,.08)],
    nuzzle:[0,.012*rub(t),.02*wave(t,.18)],
    tail:[18,20+30*wave(t),-26+17*wave(t,.16)],perk:9*wave(2*t,.23),
  }))
  const perch=part('SisalPerch',b=>{
    b.rod([0,0,0],[0,.066,0],.247,C.oak,20)
    b.rod([0,.057,0],[0,.097,0],.213,C.maple,20)
    b.rod([0,.095,0],[0,.793,0],.084,C.cream)
    for(let i=0;i<18;i++){
      const y=.122+.037*i
      b.rod([0,y,0],[0,y+.015,0],.087,C.maple,12)
    }
    b.rod([0,.414,0],[.163,.444,.095],.063,C.oak)
    b.rod([.163,.426,.095],[.163,.477,.095],.167,C.teal,16)
    b.rod([0,.78,0],[0,.824,0],.253,C.oak,20)
    b.rod([0,.824,0],[0,.898,0],.264,C.mint,20,.249)
    b.ring([0,.842,0],[0,.857,0],.263,.009,C.teal,20)
  },[.579,0,.455])
  const chin:V=[0,-.108,.073]
  return take(group,'chin-scratch','고양이 턱 긁어 주기',3.1,true,t=>{
    const sway=wave(t), p=stand(-.02,0,24,.053,.186,.033)
    p.move![0]+=.032+.041*sway
    p.move![1]-=.015*wave(2*t)
    p.spine=[8+4*sway,11,-5+2*sway]
    p.chest=[7+1.7*rub(t),8,-4]
    p.neck=[4,6,-7]
    p.head=[10-4*wave(t,.12),5+4*wave(t),9*wave(2*t)]
    reach(p,'L',cat.atHead(t,chin),1,[1,-.79,-.62],undefined,44+9*rub(t))
    reach(p,'R',at(p,[-.234,-.135,-.035]),1,[-1,.04,-1])
    return p
  },[[.034,'손끝 대기'],[.247,'턱 들기'],[.439,'살살 긁기'],[.74,'고개 비비기']],
  ['고양이','쓰다듬기','캣타워','애정'],{
    preview:.17,yaw:-36,pitch:7,height:2.12,focus:[.267,.914,.178],
    prop:scene('lifepets-chin',perch,...cat.pieces),contacts:[['L','PetHead',chin]],
  })
}

function coatBrush(){
  const dog=animal('retriever',false,'smile',t=>({
    pos:[.025,.985,.469],turn:[0,86,0],
    head:[-6+6*wave(2*t),-31+13*wave(t),-6-7*wave(t,.35)],
    tail:[-24,17+26*wave(5*t),16*wave(5*t,.12)],perk:6*wave(t*2),
  }))
  const table=part('GroomingTable',b=>{
    bench(b,.704,.465,.923,.478,.016,C.blue)
    b.box(.016,.712,.465,.914,.016,.47,C.sky,.044,C.blue)
    for(const s of signs){
      b.box(.016+s*.388,.722,.465,.014,.005,.405,C.white,.002)
    }
  })
  const brushPos=path([0,[.041,1.247,.453]],[.097,[.035,1.204,.454]],
    [.305,[-.122,1.18,.468]],[.379,[-.164,1.222,.465]],
    [.491,[.039,1.281,.412]],[.591,[.037,1.204,.433]],
    [.811,[-.137,1.174,.438]],[.876,[-.159,1.226,.425]],[1,[.041,1.247,.453]])
  const brush=part('BristleBrush',b=>{
    b.box(0,-.059,0,.126,.031,.102,C.coral,.024,C.red)
    b.pipe(.013,C.oak,[-.043,-.052,0],[-.043,0,0],[.043,0,0],[.043,-.052,0])
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      b.rod([i*.021,-.073,j*.016],[i*.021,-.096,j*.016],.007,C.cream,6)
    }
  },brushPos,t=>[-5,4+13*wave(t),6+13*wave(2*t,-.34)])
  const steady:V=[.112,.014,.118]
  return take(group,'coat-brush','강아지 털 빗기',2.94,true,t=>{
    const pull=wave(2*t,-.183), sway=wave(t,.076)
    const p=stand(-.012,-.014,3,.082,.185,.061)
    p.move![0]-=.054*pull
    p.move![1]-=.018*wave(2*t,-.047)
    p.spine=[12+3*pull,7*pull,-3*sway]
    p.chest=[9+3*wave(2*t),4*pull,2.1*pull]
    p.head=[16-4*pull,8+9*sway-20*pull,6*sway]
    reach(p,'R',brushPos(t),1,[-1,-.27,-.57],undefined,-20)
    reach(p,'L',dog.toWorld(t,steady))
    return p
  },[[.097,'어깨에 빗 대기'],[.304,'등 쓸어내리기'],[.493,'빗 들기'],[.7,'옆으로 한 번 더']],
  ['강아지','빗질','미용','그루밍'],{
    preview:.285,yaw:35,pitch:12,height:2.13,focus:[.02,.892,.185],
    prop:scene('lifepets-brush',table,...dog.pieces,brush),
    contacts:[['R','BristleBrush',zero],['L','PetBody',steady]],
  })
}

function foodBowl(){
  const crouch=(t:number)=>hold(t,.096,.489,.638,.963)
  const dog=animal('collie',false,'alert',t=>{
    const eat=ease(t,.659,.817)
    return {
      pos:[.298,.265,.907],turn:[0,-138,0],
      head:[-31+20*crouch(t)+eat*(65+4*wave(t*12)),9*(1-eat)+13*pulse(t,.22,.357,.542),8*wave(2*t)*(1-eat)],
      nuzzle:[0,-eat*(.184+.009*wave(12*t)),.068*eat],
      tail:[-12*eat,36*wave(7*t),wave(7*t,.14)*16],perk:-12*pulse(t,.13,.29,.41),
    }
  })
  const left:V=[.169,.065,0],right:V=[-.169,.065,0]
  const place=path([0,[0,1.004,.353]],[.112,[0,1.035,.401]],[.295,[-.022,.55,.401]],
    [.366,[-.012,.249,.456]],[.421,[0,.081,.546]],[.497,[0,0,.577]])
  const retreat=path([.532,[.169,.065,.577]],[.625,[.318,.208,.447]],
    [.704,[.339,.349,.359]],[.823,[.318,.73,.196]],[.962,[.32,.869,.121]],[1,[.305,.869,.132]])
  const bowl=part('KibbleBowl',b=>{
    b.lathe(zero,[0,.108,0],[[0,0,C.teal],[0,.143,C.teal],[.14,.152,C.red],
      [.87,.135,C.coral],[1,.134,C.white],[1,.115,C.white],[.3,.103,C.cocoa],[.3,0,C.cocoa]],20)
    for(const s of signs){
      b.box(s*.153,.065,0,.083,.024,.068,C.teal,.013)
    }
    for(let i=0;i<31;i++){
      const a=i*2.4, r=Math.sqrt(i/31)*.104
      b.ball([Math.sin(a)*r,.104-r*.317,Math.cos(a)*r],[.022,.018,.022],i%3?C.oak:C.maple,7)
    }
    b.rod([0,.058,.14],[0,.058,.15],.015,C.white,9)
    for(let i=-1;i<=1;i++) b.ball([.023*i,i ? .076 : .086,.142],[.008,.01,.007],C.white,8)
  },place)
  return take(group,'food-bowl','밥그릇 내려놓기',4.05,false,t=>{
    const low=crouch(t), watch=ease(t,.76,.96)
    const p=stand(0,0,0,.068,.293,.046)
    p.move=[.04*watch,-.068-.492*low,-.145*low]
    p.poleL=[.928,.24,.446]
    p.poleR=[-.928,.24,.446]
    p.footL=[0,34,0]
    p.footR=[0,-34,0]
    p.root=[30*low,0,0]
    p.spine=[9+38*low+8*watch,0,0]
    p.chest=[7+10*low+6*watch,7*watch,0]
    p.head=[17-47*low+7*watch,17-15*low,-6*watch]
    const [x,y,z]=retreat(t)
    reach(p,'R',t<=.532?add(place(t),right):[-x,y,z],1,[-.88,-.85,-.61+.76*low])
    reach(p,'L',t<=.532?add(place(t),left):[x,y,z],1,[.88,-.85,-.61+.76*low])
    return p
  },[[.108,'밥그릇 들기'],[.302,'무릎 굽히기'],[.497,'바닥에 놓기'],[.654,'손 떼기'],[.866,'먹는 모습 지켜보기']],
  ['강아지','사료','밥 주기','쪼그려 앉기'],{
    preview:.373,yaw:-55,pitch:15,height:2.27,focus:[.057,.832,.374],
    prop:scene('lifepets-bowl',...dog.pieces,bowl),
    contacts:[['R','KibbleBowl',right,0,.532],['L','KibbleBowl',left,0,.532]],
  })
}

function featherWand(){
  const grip=path([0,[-.38,.991,.256]],[.159,[-.17,.95,.302]],[.302,[-.229,1.102,.28]],
    [.418,[-.391,.989,.297]],[.524,[-.241,.947,.265]],[.687,[-.368,1.186,.275]],
    [.824,[-.359,1.021,.305]],[.921,[-.223,.93,.273]],[1,[-.38,.991,.256]])
  const turn=path([0,[26,4,0]],[.168,[26,6,0]],[.302,[26,13,0]],[.416,[19,-8,0]],
    [.534,[26,13,0]],[.687,[6,17,0]],[.821,[19,-9,0]],[.92,[28,17,0]],[1,[26,4,0]])
  const rod=part('TeaserRod',b=>{
    b.rod([0,0,-.11],[0,0,.075],.018,C.teal)
    b.rod([0,0,.075],[0,0,.476],.012,C.lemon,8,.006)
    b.ball([0,0,.476],[.014,.014,.014],C.coral)
    for(let i=0;i<=3;i++)b.rod([0,0,-.11+.05*i],[0,0,-.102+.05*i],.019,C.mint)
  },grip,turn)
  const tip:V=[0,0,.476], joint:V=[0,-.35,0]
  const lag=(t:number)=>12*wave(4*t,.28)
  const lure=part('CatLure',b=>{
    b.rod(zero,joint,.0035,C.slate,6)
    b.ball(joint,[.035,.035,.035],C.pink)
    b.rod([0,-.312,0],[0,-.33,0],.017,C.gold,8)
    for(const s of signs){
      b.face([[0,-.345],[s*.059,-.376],[s*.075,-.435],[s*.025,-.412]],0,.013,
        s>0?C.coral:C.sky)
      b.rod([0,-.345,.009],[s*.057,-.406,.009],.003,C.cream,6)
    }
  },tip,t=>[-turn(t)[0]+lag(t),0,0],'TeaserRod')
  // Match the projected tip of the paw to the lure at each jump apex.
  function strike(t:number):V {
    const angle=turn(t)
    const bob=on(on(grip(t),angle,tip),[lag(t),angle[1],0],joint)
    const paw=on([.061,-.009,.095],[-59,0,0],[0,-.179,.023])
    const [x,y,z]=on(zero,[-47,-112,0],paw)
    return add(bob,[-x,-y,-z])
  }
  const first=strike(.302), second=strike(.687), rest:V=[.211,.22,.775]
  const jump1=(t:number)=>pulse(t,.234,.302,.374),jump2=(t:number)=>pulse(t,.591,.687,.785)
  const kitten=animal('ginger',false,'alert',t=>{
    const a=jump1(t), b=jump2(t), up=a+b, prep=pulse(t,.157,.213,.259)+pulse(t,.487,.562,.634)
    return {
      pos:mixV(mixV(rest,first,flight(t,.234,.302,.374)),second,flight(t,.591,.687,.785)),
      turn:[-47*up,-112,0],
      head:[-21+18*up-6*wave(3*t),9+15*wave(t*3),8*wave(3*t,.08)],
      frontL:[-59*up,0,0],frontR:[-43*up-18*pulse(t,.662,.736,.791),0,-8*up],
      rearL:[40*up,0,0],rearR:[25*up,0,0],
      tail:[36*up,31*wave(4*t),18*wave(3*t)],nuzzle:[0,-.029*prep,.012*prep],perk:17*prep,
    }
  })
  return take(group,'feather-wand','낚싯대로 고양이 놀아 주기',3.85,true,t=>{
    const up=jump1(t)+jump2(t), s=wave(3*t,-.21)
    const p=stand(.012,-.048,-5,.121,.217,-.13)
    p.move![0]-=.059*s
    p.move![1]+=.046*up-.028*wave(3*t,.21)
    p.spine=[16-8*up,7*s,4*s]
    p.chest=[9-6*up,6*s,-3*s]
    p.head=[20-9*up,-7-9*s,6*wave(t*2)]
    reach(p,'R',grip(t),1,[-.92,-.68,-.63],undefined,-10)
    reach(p,'L',at(p,[.332+.127*up,-.292,-.105+.117*s]),1,[1,-.3,-1])
    return p
  },[[.161,'깃털 흔들기'],[.302,'첫 앞발 터치'],[.538,'바닥으로 유인'],[.687,'높이 뛰어 낚아채기'],[.819,'착지']],
  ['고양이','낚싯대','장난감','점프'],{
    preview:.687,yaw:-48,pitch:10,height:2.17,focus:[-.048,.865,.293],
    prop:scene('lifepets-wand',...kitten.pieces,rod,lure),contacts:[['R','TeaserRod',zero]],
  })
}

function flyingDisc(){
  const release=.448, catchAt=.571
  const leap=(t:number)=>pulse(t,.443,.568,.704)
  const dogHead=(t:number):V=>[-9-13*pulse(t,.054,.372,.56)+11*pulse(t,.62,.721,.848),
    7*wave(t)-24*ease(t,.709,.91),0]
  const dog=animal('collie',false,'alert',t=>{
    const up=leap(t), land=pulse(t,.65,.71,.799)
    return {
      pos:[-1.666+.09*up,.265+.415*flight(t,.443,.568,.704),.36],turn:[0,75,0],
      head:dogHead(t),nuzzle:[0,-.03*land,.014*up],
      frontL:[-72*up,0,11*up],frontR:[-41*up,0,-14*up],
      rearL:[43*up,0,0],rearR:[28*up,0,0],
      tail:[7+24*up,41*wave(7*t),17*wave(t*7,.15)],perk:24*up,
    }
  })
  const swing=path([0,[-.254,1.013,.39]],[.21,[.013,1.223,.46]],[.301,[-.017,1.18,.512]],
    [.395,[-.406,1.094,.433]],[release,[-.717,1.056,.304]],[.55,[-1.046,.996,.26]])
  const spin=path([0,[-4,60,8]],[.214,[7,29,22]],[.352,[11,64,11]],[release,[-2,80,2]])
  const mouth:V=[0,-.077,.272], rim:V=[0,0,.109]
  function discPos(t:number):V{
    if(t<release)return swing(t)
    if(t>=catchAt)return dog.atHead(t,mouth)
    const u=(t-release)/(catchAt-release)
    const p=mixV(swing(release),dog.atHead(catchAt,mouth),u)
    p[1]+=.076*4*u*(1-u)
    return p
  }
  function discRot(t:number):V{
    if(t<release)return spin(t)
    const [pitch,yaw]=dogHead(t)
    return mixV(spin(release),[pitch,75+yaw,0],ease(t,release,catchAt))
  }
  const disc=part('FlyingDisc',b=>{
    b.rod([0,-.005,0],[0,.007,0],.135,C.coral,24,.126)
    b.ring([0,-.016,0],[0,.001,0],.137,.017,C.red,24)
    b.ring([0,.006,0],[0,.009,0],.111,.014,C.cream,24)
    b.rod([0,.007,0],[0,.009,0],.077,C.gold,18)
    b.rod([0,.009,-.018],[0,.011,-.018],.03,C.white,9)
    for(const s of [-1,0,1]){
      const z=s ? .024 : .042
      b.rod([s*.036,.009,z],[s*.036,.011,z],.014,C.white,8)
    }
  },discPos,discRot)
  return take(group,'flying-disc','강아지와 원반 던지기',3.04,false,t=>{
    const wind=pulse(t,0,.231,.409), throwArm=hold(t,.28,.49,.61,.905), see=ease(t,.302,.619)
    const p=stand(.005,0,-17,.074,.234,-.123)
    p.move=[.005+.072*wind-.086*throwArm,-.077-.081*wind-.046*throwArm,.053*throwArm]
    p.root=[0,-17+15*wind-11*throwArm,0]
    p.spine=[8+6*wind,14*wind-14*throwArm,6*throwArm]
    p.chest=[6,13*wind-13*throwArm,6*throwArm]
    p.head=[9+8*see-8*leap(t),-36-23*wind+23*throwArm-16*see,6*see]
    const rimGrip=on(discPos(Math.min(t,release)),discRot(Math.min(t,release)),rim)
    const follow=mixV(rimGrip,[-.72,1.086,.193],ease(t,release,.538))
    reach(p,'R',follow,1-ease(t,.55,.899),[-1,-1,-.63],[-.31,-.36,.148],-32)
    reach(p,'L',at(p,[.297+.136*throwArm,-.351+.19*wind+.041*throwArm,.122+.216*wind-.237*throwArm]),
      1,[.75,-1,-.64])
    return p
  },[[.218,'원반 당기기'],[release,'손에서 놓기'],[catchAt,'뛰어올라 받기'],[.706,'네 발로 착지'],[.91,'꼬리 흔들기']],
  ['강아지','원반','던지기','공중 캐치'],{
    preview:.569,yaw:8,pitch:8,height:2.55,focus:[-.762,.872,.18],
    prop:scene('lifepets-disc',...dog.pieces,disc),contacts:[['R','FlyingDisc',rim,0,release]],
  })
}

function bubbleBath(){
  const duration=4.19, arc=frameTime(.21,duration)
  const shake=(t:number)=>hold(t,.51,.588,.775,.887)
  const dog=animal('retriever',true,'smile',t=>{
    const dry=shake(t)
    return {
      pos:[.023,.579,.489],turn:[0,70,0],
      head:[-7+8*wave(3*t),-32+35*dry*wave(10*t),9*wave(t)+18*dry*wave(10*t,.157)],
      tail:[12,23*wave(6*t),14*wave(6*t,.087)],perk:28*dry*wave(10*t,.122),
    }
  })
  const tub=part('PuppyBath',b=>{
    for(const s of signs){
      b.box(.318*s,.158,.487,.071,.316,.326,C.oak,.023)
      b.box(.318*s,.029,.487,.1,.058,.37,C.teal,.024)
    }
    b.box(0,.421,.487,.728,.212,.425,C.teal,.089)
    b.box(0,.479,.487,.812,.165,.487,C.sky,.102,C.sky)
    b.box(0,.548,.487,.847,.049,.511,C.mint,.097,C.teal)
    b.box(0,.563,.487,.789,.031,.461,0x9debf5,.105)
    for(let i=0;i<34;i++){
      const a=2.4*i, r=.023+.018*(i%4)/3
      b.ball([.335*Math.cos(a),.573+.007*(i%3),.487+.17*Math.sin(a)],[r*1.36,r,r],
        i%3?0xf6ffff:0xd9f6fc,8)
    }
    b.pipe(.022,C.teal,[.365,.529,.332],[.365,.603,.332],[.248,.603,.332],[.248,.532,.332])
  })
  const suds=part('SudsHat',b=>{
    for(let i=0;i<11;i++){
      const a=2.4*i
      b.ball([.066*Math.cos(a),.124+.015*(i%3),.037*Math.sin(a)],[.047,.042,.038],
        i%3?0xf7ffff:0xcceffa,8)
    }
    b.ball([0,.185,0],[.066,.05,.057],0xf7ffff,10)
  },zero,zero,'PetHead')
  const wash=path([0,[-.19,.816,.417]],[.103,[-.07,.795,.471]],[.214,[.069,.801,.482]],
    [.322,[-.116,.77,.505]],[.439,[.041,.793,.491]],[.513,[-.091,.824,.456]],
    [.631,[-.395,1.179,.247]],[.813,[-.346,1.145,.275]],[1,[-.14,.861,.438]])
  const sponge=part('BathSponge',b=>{
    b.box(0,-.025,0,.153,.072,.119,C.lemon,.031,C.gold)
    for(let i=0;i<6;i++){
      const a=i*2.4
      b.ball([.063*Math.cos(a),-.041,.056*Math.sin(a)],[.025,.025,.025],0xf3ffff,8)
    }
  },wash,t=>[-8,31*wave(3*t),13*wave(t*4)+32*shake(t)])
  const splashes=Array.from({length:4},(_,i)=>part('Splash'+i,b=>{
    b.ball(zero,[.018,.027,.018],C.sky,8)
    b.ball([.006,.005,.013],[.006,.009,.006],0xffffff,6)
  },t=>{
    const u=(t-frameTime(.514+.049*i,duration))/arc, a=2.4*i, up=u>0&&u<1 ? 4*u*(1-u) : 0
    return [.164*Math.cos(a),.527+(.47+.032*i)*up,.482+.116*Math.sin(a)]
  }))
  const handle:V=[.314,.603,.332]
  return take(group,'bubble-bath','거품 목욕 시키기',duration,false,t=>{
    const startle=hold(t,.524,.635,.788,.988), scrub=wave(t*4)*(1-startle)
    const p=stand(0,-.057,0,.251,.297,.044)
    p.move=[-.015+.043*scrub,-.251+.122*startle,-.094-.045*startle]
    p.poleL=[.85,.361,.505]
    p.poleR=[-.85,.361,.505]
    p.spine=[24-21*startle,4*scrub,6*startle]
    p.chest=[20-24*startle,6*scrub,4*scrub]
    p.head=[-1+24*startle,18-11*startle,9*startle-7*scrub]
    reach(p,'R',wash(t),1,[-1,-.47,-.71],undefined,-21)
    reach(p,'L',handle,1-hold(t,.52,.637,.773,.99),[1,-.86,-.49],[.231,.284,.239])
    return p
  },[[.101,'거품 내기'],[.318,'등 문지르기'],[.555,'몸 털기'],[.661,'물방울 피하기'],[.945,'다시 다가가기']],
  ['강아지','목욕','스펀지','물장난'],{
    preview:.67,yaw:11,pitch:12,height:2.14,focus:[.037,.792,.242],
    prop:scene('lifepets-bath',tub,...dog.pieces,suds,sponge,...splashes),
    contacts:[['R','BathSponge',zero],['L','PuppyBath',handle,0,.52]],
  })
}

function catCuddle(){
  const rise=(t:number)=>ease(t,.176,.526), hug=(t:number)=>hold(t,.483,.672,.783,.948)
  const pos=path([0,[0,.78,.473]],[.176,[0,.78,.473]],[.36,[0,1.081,.454]],
    [.531,[.048,1.264,.352]],[.696,[.278,1.285,.276]],
    [.79,[.262,1.27,.271]],[1,[.012,1.217,.334]])
  const cat=animal('tuxedo',false,'sleepy',t=>{
    const carry=rise(t), snug=hug(t)
    return {
      pos:pos(t),turn:[-16*carry-8*snug,-74+12*carry,-5*snug],
      head:[-9+11*snug,-3+14*carry,11*wave(t*2)+7*snug],
      frontL:[-21*carry+8*wave(3*t)*carry,0,0],frontR:[-37*carry,0,-6*carry],
      rearL:[17*carry,0,0],rearR:[-11*carry,0,0],
      tail:[14-37*carry,23+20*wave(2*t),14*wave(2*t,.22)],perk:9*snug,
    }
  })
  const stool=part('KittyOttoman',b=>{
    for(const s of signs)for(const d of signs){
      b.rod([s*.171,0,d*.125],[s*.171,.025,d*.125],.031,C.cocoa,9)
      b.rod([s*.171,.017,d*.125],[s*.132,.427,d*.093],.027,C.oak,9,.036)
    }
    b.box(0,.429,0,.486,.063,.365,C.maple,.082,C.oak)
    b.box(0,.502,0,.53,.116,.389,C.coral,.088,C.red)
    b.box(0,.515,0,.536,.013,.395,C.cream,.087)
  },[0,0,.473])
  const rear:V=[.038,-.081,-.069], chest:V=[.038,-.067,.098]
  return take(group,'cat-cuddle','고양이 안아 올리기',4.26,false,t=>{
    const up=rise(t), snug=hug(t), stoop=1-up, ready=pulse(t,0,.147,.314)
    const p=stand(.007,0,-2,.064,.183,.085)
    p.move=[.007+.022*snug,-.064-.204*stoop-.029*ready,-.071*stoop-.028*snug]
    p.root=[11*stoop,0,0]
    p.spine=[4+23*stoop+8*snug,0,-3*snug]
    p.chest=[-2+19*stoop+2*ready+6*snug,-3*up+4*snug,-4*snug]
    p.neck=[6+2*snug,-2,-3*snug]
    p.head=[14*up-11*snug,-9*up-17*snug,9*snug+3*wave(t)]
    const embrace=ease(t,.013,.147)
    reach(p,'L',cat.toWorld(t,rear),embrace,[1,-.67,-.38],[.331,-.158,.275],47)
    reach(p,'R',cat.toWorld(t,chest),embrace,[-1,-.61,-.42],[-.327,-.13,.281],-42)
    return p
  },[[.148,'가슴과 엉덩이 받치기'],[.327,'안아 올리기'],[.534,'품에 안기'],[.709,'볼 비비기'],[.974,'편히 받치기']],
  ['고양이','포옹','안기','애정'],{
    preview:.69,yaw:-49,pitch:8,height:2.09,focus:[.018,.903,.193],
    prop:scene('lifepets-cuddle',stool,...cat.pieces),
    contacts:[['L','PetBody',rear,.147],['R','PetBody',chest,.147]],
  })
}

const clips:Motion[]=[
  pawTrick(), chinScratch(), coatBrush(), foodBowl(),
  featherWand(), flyingDisc(), bubbleBath(), catCuddle(),
]
export default clips
