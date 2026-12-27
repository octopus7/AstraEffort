import type { Motion, Pose, V } from '../types'
import { clamp, rad, wave } from '../pose'
import { add, ease, frameTime, hold, mixV, on, path, pulse, reach, stand, take } from './motion'
import { C, part, scene } from './art'
import * as field from './lifefarmArt'

const group='lifefarm'
const sides=['L','R'] as const
const sign=(side:'L'|'R')=>side==='L'?1:-1

function waterFlowers() {
  const duration=4.25
  const center=path(
    [0,[-.025,.928,.449]],[.112,[-.06,.996,.46]],[.248,[-.094,.935,.442]],
    [.471,[.007,.916,.45]],[.667,[.094,.923,.434]],[.78,[.067,.949,.446]],
    [.879,[.008,1.001,.483]],[1,[.008,.934,.451]],
  )
  const angle=path([0,[4,-8,0]],[.106,[-3,-15,-5]],[.23,[51,-25,-3]],[.46,[54,0,1]],
    [.692,[52,25,4]],[.772,[50,21,2]],[.888,[1,7,-2]],[1,[4,4,0]])
  const rose:V=[0,.136,.45], rear:V=[0,.037,-.218], top:V=[.05,.25,0]
  // A packet of three drops starts inside the rose. At emission its
  // trajectory becomes independent of the can and stops inside the soil.
  const spray=Array.from({length:32},(_,i)=>{
    const release=frameTime(.226+i*.0175,duration)
    const a=angle(release)
    const origin=on(center(release),a,rose)
    const advance=.132+.022*wave(i*.314)
    const landing:V=[origin[0]+advance*Math.sin(rad(a[1]))+.042*wave(i*.395),.105,
      origin[2]+advance*Math.cos(rad(a[1]))]
    const flight=frameTime(Math.sqrt(2*(origin[1]-.105)/9.81)/duration,duration)
    return part('Rain'+i,b=>{
      b.ball([0,0,0],[.014,.03,.014],0x49c9ff,6)
      b.ball([.024,.017,.012],[.011,.018,.011],0xb2f3ff,6)
      b.ball([-.025,-.017,.011],[.011,.02,.011],0x65dcff,6)
    },t=>{
      if(t<=release) return on(center(t),angle(t),rose)
      const k=clamp((t-release)/flight)
      const v=mixV(origin,landing,k)
      v[1]=origin[1]+(landing[1]-origin[1])*(.85*k*k+.15*k)
      return v
    })
  })
  const flowers=[C.coral,C.lemon,C.pink,C.white].map((color,i)=>{
    const at=.297+i*.149
    return part('Flower'+i,b=>field.bloom(b,[.208,.298,.225,.266][i],color,i%2?.014:-.023),
      [-.347+.231*i,.137,i%2?.978:.924],t=>{
        const wet=hold(t,at-.047,at+.038,at+.075,at+.177)
        return [wet*11+wave(t*2,.18*i)*2,-7+i*6,wet*(i%2?-8:9)+wave(t*3,i*.28)*2]
      })
  })
  return take(group,'water-flowers','꽃밭에 물 주기',duration,false,t=>{
    const lean=hold(t,.05,.277,.734,.975), turn=angle(t)[1]/25
    const p=stand(0,0,-3,.068,.184,.091)
    p.move=[.039*turn,-.062-.055*lean,.033*lean]
    p.root=[4+4*lean,-3+5*turn,-2*turn]
    p.spine=[5+7*lean,4*turn,3*turn]
    p.chest=[3+5*lean,4*turn,2*turn]
    p.neck=[5-6*lean,3*turn,0]
    p.head=[6-10*lean+2*wave(t*2),angle(t+.044)[1]*.4,-3]
    reach(p,'R',on(center(t),angle(t),rear),1,[-.93,-.68,-.64],undefined,-14)
    reach(p,'L',on(center(t),angle(t),top),1,[.75,-.25,-.8],undefined,26)
    return p
  },[[.108,'물뿌리개 들기'],[.226,'물줄기 내기'],[.49,'꽃을 따라 이동'],[.77,'물줄기 멈추기']],
  ['물뿌리개','물주기','꽃밭','정원'],{
    preview:.461,yaw:-50,pitch:12,focus:[0,.86,.376],height:2.34,
    prop:scene('lifefarm-water',part('WateringCan',field.can,center,angle),part('FlowerBox',field.flowerBox),
      ...flowers,...spray),
    contacts:[['R','WateringCan',rear],['L','WateringCan',top]],
  })
}

function hoeFurrow() {
  const shaft=path(
    [0,[-.146,1.101,.28]],[.175,[-.19,1.26,.21]],[.296,[-.131,1.155,.324]],
    [.403,[-.088,.994,.352]],[.47,[-.093,.998,.328]],[.681,[-.134,1.064,.252]],
    [.802,[-.169,1.084,.245]],[1,[-.146,1.101,.28]],
  )
  const angle=path([0,[26,18,-5]],[.184,[-5,24,3]],[.276,[9,19,5]],
    [.41,[51,15,1]],[.46,[52,15,0]],[.69,[63,19,2]],[.804,[50,21,3]],[1,[26,18,-5]])
  const lead:V=[0,0,.281]
  const soil=Array.from({length:5},(_,i)=>{
    const strike=.399+.016*i
    return part('Soil'+i,b=>b.ball([0,0,0],[.023,.02,.026],i%2?0x815039:0xbd8157,6),
      path([0,[.037,.041,.86]],[strike,[.037,.09,.86]],
        [strike+.102,[.033+.032*(i-2),.187+.038*(i%3),.796]],
        [strike+.216,[.087+.062*(i-2),.105,.701]],[.828,[.047,.038,.695]],[1,[.037,.041,.86]]))
  })
  return take(group,'hoe-furrow','괭이로 고랑 파기',2.54,true,t=>{
    const wind=pulse(t,.008,.188,.355), chop=pulse(t,.201,.424,.839), rake=pulse(t,.461,.729,.98)
    const p=stand(0,0,-7,.09,.211,.118)
    p.move=[-.045*wind+.061*chop-.021*rake,-.087+.023*wind-.072*chop-.022*rake,-.044*wind+.072*chop-.01*rake]
    p.root=[6+6*chop,-7-6*wind+5*chop,2*wind-2*chop]
    p.spine=[9-9*wind+8*chop,-6*wind+6*chop,4*wind]
    p.chest=[5-6*wind+4*chop,-8*wind+5*chop,2+2*chop+3*rake]
    p.neck=[1+8*wind-5*chop,5,0]
    p.head=[3+11*wind-10*chop,4+7*wind,-4]
    reach(p,'R',shaft(t),1,[-.94,-.51,-.84],undefined,-21)
    reach(p,'L',on(shaft(t),angle(t),lead),1,[.88,-.74,-.77],undefined,17)
    return p
  },[[.185,'괭이 들어 올리기'],[.4,'날 박기'],[.675,'흙 끌어당기기'],[.812,'괭이 빼기']],
  ['괭이','밭갈이','고랑','흙'],{
    preview:.414,yaw:-49,pitch:10,focus:[.018,.893,.435],height:2.39,
    prop:scene('lifefarm-hoe',part('FieldHoe',field.hoe,shaft,angle),part('Ridge',field.ridge),...soil),
    contacts:[['R','FieldHoe',[0,0,0]],['L','FieldHoe',lead]],
  })
}

function sowSeeds() {
  const duration=3.47
  const bag=path([0,[.131,1.015,.359]],[.188,[.091,1.063,.37]],[.326,[.178,1.038,.311]],
    [.522,[.227,.938,.263]],[.704,[.176,.976,.302]],[1,[.16,1.004,.327]])
  const bagAngle=path([0,[0,0,-4]],[.174,[-8,-14,0]],[.54,[6,5,-7]],[1,[0,6,-5]])
  const tuck:V=[.107,-.076,-.029], scoop:V=[-.032,.021,0]
  const hand=path([0,[-.285,.922,.264]],[.097,[-.086,1.145,.363]],
    [.171,on(bag(.171),bagAngle(.171),scoop)],[.211,on(bag(.211),bagAngle(.211),scoop)],
    [.286,[-.092,1.204,.384]],[.388,[-.451,.967,.275]],
    [.46,[-.317,1.05,.579]],[.547,[.073,1.148,.646]],
    [.627,[.198,1.083,.532]],[.805,[-.152,.926,.353]],[1,[-.294,.899,.204]])
  const grainAt=(t:number):V=>t>=.171&&t<=.211 ? on(bag(t),bagAngle(t),scoop) : hand(t)
  const grains=Array.from({length:12},(_,i)=>{
    const release=frameTime(.408+.0121*i,duration)
    const a=grainAt(release)
    const b:V=[-.422+.076*i,.108,.608+.158*(i%3)]
    const height=.177+.086*(i%4)
    const flight=frameTime(Math.sqrt((a[1]-b[1]+height)/4.905)/duration,duration)
    return part('Grain'+i,art=>{
      art.ball([0,0,0],[.016,.014,.02],i%2?C.lemon:C.cream,6)
      art.ball([.023,-.007,.021],[.01,.01,.012],0xfcc158,6)
    },t=>{
      if(t<=.171) return on(bag(t),bagAngle(t),add(scoop,[0,-.046,0]))
      if(t<=release) return on(grainAt(t),bagAngle(t),[0,-.046*(1-ease(t,.171,.239)),0])
      const k=clamp((t-release)/flight), p=mixV(a,b,k)
      p[1]=a[1]+height*k-(a[1]-b[1]+height)*k*k
      return p
    })
  })
  return take(group,'sow-seeds','씨앗 흩뿌리기',duration,false,t=>{
    const dip=pulse(t,.017,.18,.316), swing=pulse(t,.219,.396,.491), cast=pulse(t,.395,.567,.867)
    const p=stand(0,0,3,.068,.184,.113)
    p.move=[.033*dip-.063*swing+.038*cast,-.065-.053*dip-.043*swing-.028*cast,.061*cast+.02*dip]
    p.root=[5+4*dip,3+5*dip-16*swing+13*cast,3*swing-2*cast]
    p.spine=[6+8*dip,7*dip-13*swing+10*cast,4*swing-3*cast]
    p.chest=[4+4*dip,8*dip-12*swing+14*cast,5*swing]
    p.neck=[3+3*dip,-6*swing,0]
    p.head=[6+6*dip-5*cast,-6*dip+15*swing-14*cast,-2+3*cast]
    reach(p,'L',on(bag(t),bagAngle(t),tuck),1,[.75,-.84,-.64],undefined,12)
    reach(p,'R',grainAt(t),1,[-.92,-.69,-.8],undefined,18*dip-45*cast)
    return p
  },[[.173,'씨앗 집기'],[.387,'팔 뒤로 빼기'],[.476,'부채꼴로 뿌리기'],[.702,'씨앗 착지']],
  ['파종','씨앗','텃밭','씨앗 주머니'],{
    preview:.533,yaw:24,pitch:13,focus:[0,.882,.297],height:2.35,
    prop:scene('lifefarm-seed',part('SeedBag',field.seedBag,bag,bagAngle),part('SeedBed',field.seedBed,[0,0,-.131]),...grains),
    contacts:[['L','SeedBag',tuck],['R','SeedBag',scoop,.171,.211]],
  })
}

function transplant() {
  const plug=path([0,[-.254,.229,.57]],[.25,[-.254,.229,.57]],[.36,[-.254,.457,.57]],
    [.479,[-.052,.512,.607]],[.584,[.222,.444,.57]],[.694,[.222,.244,.57]])
  const tilt=path([.255,[0,0,0]],[.363,[-4,-6,3]],[.461,[3,2,-4]],[.566,[-3,5,-6]],[.676,[0,0,0]])
  const right:V=[-.091,.022,-.014],left:V=[.091,.022,-.014]
  return take(group,'transplant','모종 옮겨 심기',5.18,false,t=>{
    const down=hold(t,0,.218,.832,1), across=hold(t,.269,.414,.547,.678)
    const turn=-hold(t,0,.202,.326,.472)+hold(t,.445,.589,.823,1)
    const pat=pulse(t,.698,.756,.786)+pulse(t,.788,.826,.873)
    const p=stand(0,0,0,.141,.256,.036)
    p.poleL=[.615,.408,.54]
    p.poleR=[-.615,.408,.54]
    p.move=[.119*turn,-.161-.35*down+.106*across-.017*pat,.033*down-.027*across]
    p.root=[8+15*down-7*across,turn*7,-turn*2]
    p.spine=[8+17*down-10*across,turn*7,-turn*3]
    p.chest=[5+10*down-5*across+2*pat,turn*5,turn*3]
    p.neck=[6-20*down,0,0]
    p.head=[8-23*down+3*across,turn*3+10*pulse(t,.318,.428,.573),-3+turn*3]
    for(const side of sides) {
      const s=sign(side)
      const grip=on(plug(t),tilt(t),side==='L'?left:right)
      const release=ease(t,.701,.744)
      const target=mixV(grip,[.222+s*.139,.303-.025*pat,.529],release)
      const approach=hold(t,.006,.117,.926,1)
      reach(p,side,target,hold(t,.019,.226,.846,.994),[s*.95,-.18,-.84],
        [s*.354,-.185+.253*approach,.281+.063*approach],s*15)
    }
    return p
  },[[.227,'모종 감싸기'],[.346,'흙째 들어 올리기'],[.548,'큰 화분으로 옮기기'],[.694,'모종 심기'],[.825,'흙 다지기']],
  ['모종','분갈이','화분','원예'],{
    preview:.451,yaw:26,pitch:9,focus:[0,.738,.292],height:2.27,
    prop:scene('lifefarm-transplant',part('Pots',field.nursery),part('RootPlug',field.plug,plug,tilt),
      part('Seedling',field.seedling,[0,.035,0],t=>[
        5*pulse(t,.291,.377,.446)-4*pulse(t,.629,.705,.764),
        0,11*pulse(t,.319,.401,.484)-13*pulse(t,.485,.574,.654)+4*pulse(t,.661,.72,.789),
      ],'RootPlug')),
    contacts:[['R','RootPlug',right,.226,.701],['L','RootPlug',left,.226,.701]],
  })
}

function pickApple() {
  const basket=path([0,[.234,.924,.343]],[.278,[.199,.951,.334]],[.43,[.189,.935,.337]],
    [.658,[.115,.99,.371]],[.78,[.108,.99,.377]],[.842,[.103,.964,.368]],[1,[.149,.936,.312]])
  const basketTilt=path([0,[0,-9,-3]],[.343,[3,-4,3]],[.751,[0,-3,-2]],[1,[1,-12,-4]])
  const handle:V=[.183,.04,0], palm:V=[.05,-.017,-.042], branch:V=[-.603,1.533,.431]
  const bend=path([.275,[0,0,0]],[.379,[0,0,-5]],[.442,[0,0,3]],[.505,[0,0,-1]],[.587,[0,0,0]])
  const spin=path([.279,[0,0,0]],[.379,[0,49,0]],[.519,[8,21,-16]],
    [.739,[-4,-15,8]],[.817,[5,-11,11]],[.864,[0,-12,9]])
  const hanging=(t:number)=>on(on(branch,bend(t),[.29,.354,0]),spin(t),[-.00756,-.11676,0])
  const inBasket=(t:number)=>on(basket(t),basketTilt(t),[-.057,-.051,-.035])
  const picked=path([.379,hanging(.379)],[.467,[-.322,1.545,.501]],[.586,[-.211,1.299,.457]],
    [.713,[.047,1.144,.341]],[.759,[.051,1.112,.344]])
  const fruit=(t:number):V=>{
    if(t<.379) return hanging(t)
    if(t<=.759) return picked(t)
    const v=mixV(picked(.759),inBasket(t),clamp((t-.759)/.046)**2)
    v[1]+=.028*pulse(t,.805,.823,.851)
    return v
  }
  const grip=(t:number)=>on(fruit(t),spin(t),palm)
  const free=path([0,[-.353,.963,.186]],[.115,[-.411,1.36,.32]],[.257,grip(.257)],
    [.759,grip(.759)],[.817,[-.02,1.169,.276]],[.913,[-.233,1.074,.265]],[1,[-.28,.937,.207]])
  return take(group,'pick-apple','사과 따기',4.07,false,t=>{
    const rise=hold(t,.055,.258,.362,.555), pluck=pulse(t,.353,.46,.546)
    const offer=hold(t,.439,.687,.821,1), catchFruit=pulse(t,.788,.846,.916)
    const p=stand(0,0,-9,.078,.181,-.095)
    p.move=[-.049*rise+.015*offer,-.079+.046*rise-.028*pluck-.028*offer-.018*catchFruit,.052*rise+.018*offer]
    p.root=[3-3*rise+4*offer,-9-4*rise+12*offer,2*rise]
    p.spine=[4-5*rise+5*offer,-6*rise+8*offer,3*rise-2*offer]
    p.chest=[3-7*rise+6*offer,-8*rise+11*offer,4*rise]
    p.neck=[-7*rise-3*offer,-7+9*offer,0]
    p.head=[-14-8*rise+24*ease(t,.4,.67),-8+12*offer,-4+6*rise]
    const pick=t>=.257&&t<=.759
    reach(p,'R',pick?grip(t):free(t),1,[-1,-.87+.65*rise,-.93],undefined,-19+spin(t)[1])
    reach(p,'L',on(basket(t),basketTilt(t),handle),1,[.85,-.89,-.69],undefined,18)
    return p
  },[[.26,'사과 잡기'],[.379,'비틀어 따기'],[.587,'열매 살피기'],[.759,'손 놓기'],[.805,'바구니에 담기']],
  ['사과','과수원','수확','바구니'],{
    preview:.305,yaw:28,pitch:9,focus:[-.185,1.042,.198],height:2.57,
    prop:scene('lifefarm-apple',part('AppleTree',field.orchard),part('Bough',field.bough,branch,bend),
      part('PickedApple',b=>field.apple(b),fruit,spin),part('AppleBasket',field.appleBasket,basket,basketTilt)),
    contacts:[['R','PickedApple',palm,.257,.759],['L','AppleBasket',handle]],
  })
}

function pullRadish() {
  const bulb=path([.267,[0,.251,.566]],[.344,[-.014,.276,.543]],[.419,[0,.252,.566]],
    [.492,[.014,.289,.558]],[.567,[0,.263,.56]],[.637,[-.018,.531,.558]],
    [.737,[-.043,1.213,.463]],[.791,[.002,1.301,.426]],[.893,[.032,1.021,.448]],[1,[.047,1.074,.428]])
  const tilt=path([.263,[0,0,0]],[.345,[-6,-11,8]],[.415,[0,0,0]],
    [.491,[-4,15,-7]],[.57,[0,0,0]],[.66,[3,3,1]],[.789,[19,-17,13]],[.902,[-3,-26,-6]],[1,[2,-21,-7]])
  const left:V=[.067,.064,-.019],right:V=[-.067,.064,-.019]
  const crumbs=Array.from({length:6},(_,i)=>{
    const x=(i%2?1:-1)*(.065+.024*i), z=.515+.081*wave(.395*i)
    const release=.579+.007*i
    return part('Crumb'+i,b=>b.ball([0,0,0],[.026,.019,.018],i%2?C.oak:C.cocoa,6),
      path([release,[.03,.181,.566]],[release+.063,[x*.45,.313+.051*(i%3),z]],
        [release+.14,[x,.193,z]],[release+.188,[x,.156,z]]))
  })
  return take(group,'pull-radish','무 뽑기',4.33,false,t=>{
    const bend=hold(t,.006,.244,.569,.746), tug=pulse(t,.246,.351,.413)+pulse(t,.412,.495,.565)
    const pop=pulse(t,.592,.776,.873), settle=pulse(t,.796,.89,1)
    const p=stand(0,0,0,.093,.247,.053)
    p.poleL=[.649,.41,.596]
    p.poleR=[-.649,.41,.596]
    p.move=[-.015*bend+.022*tug+.039*settle,-.088-.396*bend+.045*tug+.021*pop-.083*settle,
      .057*bend-.029*tug-.05*pop+.014*settle]
    p.root=[4+16*bend-3*tug-9*pop+3*settle,3*wave(t)*bend+3*settle,1.5*tug]
    p.spine=[8+18*bend-5*tug-12*pop+5*settle,-4*tug-6*pop,3*tug]
    p.chest=[5+11*bend-2*tug-9*pop+5*settle,4*tug+5*settle,-5*pop]
    p.neck=[5-17*bend-4*settle,0,0]
    p.head=[9-20*bend-4*tug+8*pop-9*settle,1+4*settle,-2-5*tug+7*settle]
    for(const side of sides) {
      const s=sign(side)
      reach(p,side,on(bulb(t),tilt(t),side==='L'?left:right),ease(t,.025,.248),
        [s*.94,-.34-.45*pop,-.76],[s*.332,-.185,.228],s*(13-9*tug))
    }
    return p
  },[[.248,'무청 잡기'],[.346,'한 번 당기기'],[.492,'흔들어 풀기'],[.609,'무 뽑기'],[.892,'중심 잡기']],
  ['무','뿌리채소','수확','힘쓰기'],{
    preview:.721,yaw:-37,pitch:12,focus:[0,.858,.224],height:2.36,
    prop:scene('lifefarm-radish',part('RadishBed',field.radishBed),part('Radish',field.radish,bulb,tilt),
      part('Greens',field.greens,[0,.042,0],t=>[11*pulse(t,.618,.73,.79)-13*pulse(t,.775,.862,.956),0,
        -9*pulse(t,.304,.376,.43)+9*pulse(t,.454,.541,.607)],'Radish'),...crumbs),
    contacts:[['L','Radish',left,.248,1],['R','Radish',right,.248,1]],
  })
}


function trimHedge() {
  const hinge=path([0,[0,1.077,.539]],[.153,[-.144,.998,.617]],[.255,[-.164,.978,.643]],
    [.364,[-.135,1.053,.582]],[.466,[.016,1.071,.544]],[.632,[.156,.995,.611]],
    [.729,[.169,.974,.643]],[.853,[.109,1.056,.588]],[1,[0,1.077,.539]])
  const opening=path([0,[13,0,0]],[.141,[32,-6,1]],[.253,[.7,-3,0]],[.405,[17,-4,-1]],
    [.614,[28,4,-1]],[.729,[.7,4,0]],[.872,[21,3,1]],[1,[13,0,0]])
  const mount=(s:number,t:number):V=>add(hinge(t),[0,.015*s,0])
  const blade=(s:number,t:number):V=>{
    const [gap,yaw,roll]=opening(t)
    return [0,yaw-s*gap,roll]
  }
  const handle=(s:number):V=>[.064*s,0,-.281]
  const scissors=sides.map(side=>{
    const s=sign(side)
    return part('Shear'+side,b=>field.shear(b,s),t=>mount(s,t),t=>blade(s,t))
  })
  const shoots=sides.map(side=>{
    const s=sign(side), cut=s<0?.25:.725
    return part('Sprig'+side,field.tuft,[s*.175,.879,.847],
      t=>[26*pulse(t,cut-.041,cut+.028,cut+.092)-8*pulse(t,cut+.092,cut+.134,cut+.194),0,
        s*(12*pulse(t,cut-.053,cut,cut+.08)-6*pulse(t,cut+.08,cut+.123,cut+.176))])
  })
  // Each cutting settles back into the dense foliage before the next
  // pass. The return to the hidden starting point stays inside the hedge.
  const clippings=sides.map(side=>{
    const s=sign(side), cut=s<0?.25:.725
    const start:V=[s*.175,.899,.847]
    return part('Clipping'+side,field.clipping,
      path([cut-.046,start],[cut,[s*.175,.984,.847]],[cut+.053,[s*.201,1.084,.876]],
        [cut+.132,[s*.26,.823,.905]],[cut+.2,start]),
      path([cut,[0,0,0]],[cut+.105,[103,83*s,23]],[cut+.133,[117,96*s,31]],[cut+.209,[0,0,0]]))
  })
  return take(group,'trim-hedge','생울타리 다듬기',3.08,true,t=>{
    const sweep=hinge(t)[0]/.169
    const close=pulse(t,.118,.249,.407)+pulse(t,.587,.725,.88)
    const p=stand(0,0,0,.072,.212,.047)
    p.move=[.079*sweep,-.074-.047*close,.045*close]
    p.root=[6+2*close,6*sweep,-3*sweep]
    p.spine=[6+5*close,6*sweep,-2*sweep]
    p.chest=[6+3*close,5*sweep,3*sweep]
    p.neck=[-2-3*close,3*sweep,0]
    p.head=[1-6*close,6*hinge((t+.058)%1)[0],-3-2*sweep]
    for(const side of sides) {
      const s=sign(side)
      reach(p,side,on(mount(s,t),blade(s,t),handle(s)),1,[s,-.61,-.82],undefined,14*s)
    }
    return p
  },[[.142,'가위 벌리기'],[.251,'첫 가지 자르기'],[.476,'옆으로 옮기기'],[.727,'다음 가지 자르기']],
  ['전정가위','생울타리','가지치기','정원'],{
    preview:.612,yaw:41,pitch:17,focus:[0,.91,.411],height:2.31,
    prop:scene('lifefarm-trim',part('Hedge',field.hedge),...scissors,...shoots,...clippings),
    contacts:[['L','ShearL',handle(1)],['R','ShearR',handle(-1)]],
  })
}

function carryHarvest() {
  const z=path([0,[0,0,-.545]],[.112,[0,0,-.545]],[.287,[0,0,-.365]],[.462,[0,0,-.005]],
    [.637,[0,0,.355]],[.812,[0,0,.535]],[1,[0,0,.535]])
  const sway=path([0,[0,0,0]],[.18,[-1,0,0]],[.357,[1,0,0]],[.537,[-1,0,0]],
    [.71,[1,0,0]],[.874,[-.19,0,0]],[1,[0,0,0]])
  const stride=(t:number,n:number)=>clamp((t-.112-.175*n)/.166)
  const lift=(t:number)=>Math.sin(Math.PI*stride(t,0))**2+Math.sin(Math.PI*stride(t,1))**2+
    Math.sin(Math.PI*stride(t,2))**2+Math.sin(Math.PI*stride(t,3))**2
  const brace=(t:number)=>pulse(t,0,.071,.176)+pulse(t,.738,.85,.996)
  const load=(t:number):V=>[.049*sway(t-.017)[0],.956+.027*lift(t-.019)-.054*brace(t-.018),
    .409+z(t-.007)[2]+.024*brace(t)]
  const tilt=(t:number):V=>[-3+2*lift(t-.027)+5*brace(t),4*sway(t-.028)[0],-4*sway(t-.016)[0]]
  const left:V=[.26,.024,0],right:V=[-.26,.024,0]
  // Each foot travels only during its swing. Toe-off and heel strike
  // flatten as the sole approaches the ground, including the last half-step.
  function feet(p:Pose,t:number,side:'L'|'R') {
    const s=sign(side), n=s>0?0:1
    const a=stride(t,n), b=stride(t,n+2), u=a<1?a:b
    const arch=Math.sin(Math.PI*u)**2
    const dist=(s>0?.36:.72)*ease(a,0,1)+(s>0?.72:.36)*ease(b,0,1)
    p[`ankle${side}`]=[s*(.131+.022*arch),.08+.107*arch,-.545+dist]
    p[`foot${side}`]=[14*wave(u)*Math.sin(Math.PI*u),s*(7-4*arch),0]
  }
  return take(group,'carry-harvest','수확 바구니 나르기',3.96,false,t=>{
    const weight=sway(t)[0], spring=lift(t), squat=brace(t)
    const p=stand()
    p.move=[.064*weight,-.077+.036*spring-.044*squat,z(t)[2]]
    p.root=[3+3*squat,6*weight,3*weight]
    p.spine=[6+4*squat,-8*weight,-5*weight]
    p.chest=[3+2*squat,-4*weight,2*weight]
    p.neck=[3,3*weight,0]
    p.head=[5+11*(1-hold(t,.016,.201,.719,.962)),3*weight,-3*weight]
    feet(p,t,'L')
    feet(p,t,'R')
    reach(p,'L',on(load(t),tilt(t),left),1,[1,-.42,-.9],undefined,17)
    reach(p,'R',on(load(t),tilt(t),right),1,[-1,-.42,-.9],undefined,-17)
    return p
  },[[.073,'바구니 고쳐 들기'],[.198,'첫발 내딛기'],[.458,'무게 옮기기'],[.813,'발 모으기'],[.884,'짐 추스르기']],
  ['수확','바구니','운반','걷기'],{
    preview:.611,yaw:-51,pitch:12,focus:[0,.87,.161],height:2.38,
    prop:scene('lifefarm-carry',part('HarvestBasket',field.trug,load,tilt)),
    contacts:[['L','HarvestBasket',left],['R','HarvestBasket',right]],
  })
}

const farm:Motion[]=[
  waterFlowers(), hoeFurrow(), sowSeeds(), transplant(),
  pickApple(), pullRadish(), trimHedge(), carryHarvest(),
]
export default farm
