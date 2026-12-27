import { wave } from '../pose'
import type { Motion, V } from '../types'
import { C, part, scene } from './art'
import { add, ease, hold, mixV, on, path, pulse, reach, stand, take } from './motion'
import * as art from './lifefixArt'

const group = 'lifefix'
const origin:V = [0,0,0]

function chairGlue() {
  const seat:V=[-.095,.861,.437], bottleHand:V=[0,.142,0], legHand:V=[0,.198,0]
  // The upside-down chair rests on its cushion. Apply a bead around the
  // mortise, withdraw the nozzle, then push and twist the loose tenon home.
  const nozzle=path([0,[-.303,1.083,.294]],[.123,[-.112,.897,.425]],[.173,[-.115,.868,.437]],
    [.217,[-.095,.868,.457]],[.26,[-.075,.868,.437]],[.302,[-.095,.868,.417]],
    [.339,[-.115,.868,.437]],[.408,[-.188,.968,.374]],[.551,[-.344,.941,.257]],
    [.791,[-.375,.85,.218]],[1,[-.342,.863,.24]])
  const tilt=path([0,[-28,-6,36]],[.148,[-16,-4,28]],[.331,[-18,4,22]],
    [.514,[-49,9,16]],[.855,[-12,6,14]],[1,[-16,2,18]])
  const foot=path([0,[.157,.913,.323]],[.337,[.138,.933,.388]],
    [.47,[.066,1.028,.423]],[.587,[-.072,.996,.429]],
    [.663,[-.095,.92,.437]],[.775,seat],[1,seat])
  const fit=path([0,[-8,0,-12]],[.311,[2,3,-9]],[.465,[11,8,-5]],[.632,[0,16,0]],
    [.714,[0,-13,0]],[.784,[0,10,0]],[.863,origin])
  return take(group,'chair-glue','의자 다리 접착하기',4.26,false,t=>{
    const bend=hold(t,.018,.129,.347,.524),press=pulse(t,.615,.793,.991)
    const p=stand(0,.012,-6,.086,.177,-.095)
    p.move=[.011-.037*bend-.044*press,-.079-.038*bend-.065*press,.012+.046*bend+.021*press]
    p.spine=[12+9*bend+6*press,-4+6*bend,3*press]
    p.chest=[7+3*bend,-7+13*bend-8*press,4*bend-5*press]
    p.head=[14-5*bend,4-12*bend+16*pulse(t,.299,.446,.647),-7*bend+7*press]
    reach(p,'R',on(nozzle(t),tilt(t),bottleHand),1,[-.75,-.54,-.71])
    reach(p,'L',on(foot(t),fit(t),legHand),1,[.63,-.94,-.32],undefined,fit(t)[1])
    return p
  },[[.123,'홈 겨누기'],[.26,'접착제 바르기'],[.587,'의자 다리 맞추기'],[.775,'꾹 눌러 끼우기'],[.863,'비틀어 고정']],
  ['가구','목공','접착제','의자'],{
    preview:.269,yaw:-46,pitch:17,height:2.22,focus:[0,.924,.216],
    prop:scene('lifefix-chair-glue',
      part('Support',art.rest),part('Chair',art.chair,seat,[0,-15,0]),
      part('GlueBottle',art.glue,nozzle,tilt),
      part('LooseLeg',art.leg,foot,fit),
      part('GlueBead',b=>b.ring([0,0,0],[0,.008,0],.031,.016,C.white,14),
        t=>add(seat,[0,-.012+.011*ease(t,.169,.337),0]))),
    contacts:[['R','GlueBottle',bottleHand],['L','LooseLeg',legHand]],
  })
}

function wallpaper() {
  const brace:V=[-.032,1.376,.48], hand:V=[-.102,0,-.11]
  // The trapped air travels with the edge of the spatula, becoming shallower
  // with each pass until the bulge vanishes under the outer seam.
  const stroke=path([0,[.094,1.028,.363]],[.13,[.152,1.119,.525]],
    [.378,[.462,1.153,.525]],[.441,[.459,1.127,.467]],
    [.536,[.251,1.086,.46]],[.62,[.295,1.103,.525]],
    [.865,[.669,1.149,.525]],[.92,[.664,1.132,.496]],[1,[.516,1.01,.357]])
  const tilt=path([0,[13,4,-19]],[.129,origin],[.378,origin],[.479,[10,8,-9]],
    [.62,origin],[.865,origin],[1,[21,9,9]])
  const air=path([0,[.301,1.128,.534]],[.205,[.301,1.128,.534]],
    [.378,[.516,1.15,.548]],[.747,[.516,1.15,.548]],[.845,[.672,1.149,.582]])
  return take(group,'wallpaper','벽지 기포 밀어내기',3.86,false,t=>{
    const extend=hold(t,.12,.376,.399,.539)*.69+hold(t,.59,.857,.885,1)
    const check=pulse(t,.371,.485,.608)
    const p=stand(.097,.004,16,.102,.203,.084)
    p.move=[.055+.145*extend,-.106-.039*extend+.028*check,.021+.028*extend]
    p.spine=[10+6*extend,-7+6*extend,-4*extend]
    p.chest=[7-2*check,-7+9*extend,-3*extend]
    p.head=[9-8*extend,17+12*extend+6*check,5+6*extend]
    reach(p,'L',on(stroke(t),tilt(t),hand),1,[.68,-.92,-.44],undefined,-22*extend)
    reach(p,'R',brace)
    return p
  },[[.13,'헤라 대기'],[.378,'기포 모으기'],[.536,'다시 짚기'],[.865,'가장자리로 밀기'],[.952,'표면 확인']],
  ['도배','벽지','기포','헤라'],{
    preview:.288,yaw:123,pitch:10,height:2.21,focus:[.198,.874,.257],
    prop:scene('lifefix-wallpaper',
      part('Wallpaper',art.wallpaper),part('Smoother',art.smoother,stroke,tilt),part('Bubble',art.bubble,air)),
    contacts:[['L','Smoother',hand],['R','Wallpaper',brace]],
  })
}

function plunger() {
  const upper:V=[0,.479,0],lower:V=[0,.306,0]
  // Three unequal strokes compress a telescoping rubber bellows. Keep the
  // bottom lip planted on the drain while the handle rocks under pressure.
  const pump=path([0,origin],[.129,[.77,0,0]],[.154,[.82,0,0]],[.274,[.09,0,0]],
    [.428,[.97,0,0]],[.488,[1,0,0]],[.601,[.024,0,0]],
    [.773,[.89,0,0]],[.807,[.9,0,0]],[.935,origin],[1,origin])
  const press=(t:number)=>pump(t)[0]
  const base=(t:number):V=>[.012,.601-.141*press(t),.652]
  const tilt=(t:number):V=>[-13+4*press(t)+1.6*wave(3*t),0,3+4*wave(t)]
  return take(group,'plunger','막힌 배수구 펌프질',3.34,true,t=>{
    const push=press(t), load=press((t+.022)%1)
    const p=stand(.004,0,1,.182,.225,-.113)
    p.move=[.017+.027*wave(t),-.168-.097*load,.028+.05*push]
    p.spine=[19+9*load,-8,1+3*wave(t)]
    p.chest=[11+5*push,5-4*push,3+3*push]
    p.head=[4-9*push,3-3*wave(t),-5]
    reach(p,'L',on(base(t),tilt(t),upper),1,[.84,-.64,-.42])
    reach(p,'R',on(base(t),tilt(t),lower),1,[-.91,-.64,-.54])
    return p
  },[[0,'배수구 밀착'],[.154,'눌러 압축하기'],[.274,'당겨 올리기'],[.488,'힘껏 누르기'],[.935,'압력 풀기']],
  ['배관','배수구','뚫어뻥','펌프'],{
    preview:.313,yaw:-54,pitch:16,height:2.08,focus:[0,.771,.263],
    prop:scene('lifefix-plunger',
      part('Basin',art.basin),part('Bellows',art.bellows,base),
      part('Handle',art.handle,base,tilt),
      part('Ripple',b=>b.ring([0,0,0],[0,.005,0],.204,.012,C.white,24),
        t=>[.012,.348+.013*press(t),.652])),
    contacts:[['L','Handle',upper],['R','Handle',lower]],
  })
}

function bulb() {
  const left:V=[.299,1.455,.369], right:V=[0,-.033,0]
  const bulbAt=path(
    [0,[-.32,1.113,.277]],[.106,[-.357,1.257,.347]],
    [.291,[-.263,1.701,.398]],[.374,[-.163,1.813,.289]],
    [.413,[-.163,1.843,.289]],[.715,[-.163,1.872,.289]])
  const screw=(t:number)=>88*ease(t,.413,.504)+84*ease(t,.539,.625)+59*ease(t,.657,.735)
  const turn=(t:number):V=>[17*(1-ease(t,.066,.364)),screw(t),10*(1-ease(t,.074,.294))]
  const retreat=path([.744,[-.163,1.839,.289]],[.815,[-.248,1.707,.327]],
    [.926,[-.381,1.256,.291]],[1,[-.318,1.006,.114]])
  return take(group,'bulb','전등에 전구 끼우기',4.18,false,t=>{
    const lift=hold(t,.104,.393,.747,.973)
    const gaze=hold(t,.03,.254,.909,1)
    const p=stand(0,-.015,-5,.075,.147,-.102)
    p.move=[-.026*lift,-.076+.044*lift,-.015+.039*lift]
    p.spine=[4-8*lift,2-4*lift,-4*lift]
    p.chest=[4-10*lift,7*lift,-5*lift]
    p.neck=[-13*gaze,0,0]
    p.head=[24-49*gaze,-17+7*lift,5+4*lift]
    const twist=35*pulse(t,.416,.509,.544)+37*pulse(t,.542,.623,.664)+27*pulse(t,.655,.737,.83)
    reach(p,'R',t<.744?on(bulbAt(t),turn(t),right):retreat(t),1,[-.97,-.26,-.92],undefined,twist)
    reach(p,'L',left)
    return p
  },[[.08,'전구 살피기'],[.289,'머리 위로 들기'],[.413,'소켓에 맞추기'],[.625,'돌려 끼우기'],[.814,'손 떼기']],

  ['조명','전등','전구 교체'],{
    preview:.347,yaw:-51,pitch:3,height:2.5,focus:[0,1.09,.138],
    prop:scene('lifefix-bulb',part('Lamp',art.lamp),part('Bulb',art.bulb,bulbAt,turn)),
    contacts:[['R','Bulb',right,0,.744],['L','Lamp',left]],
  })
}

function drill() {
  const brace:V=[.051,.092,.105]
  const seat=(t:number)=>ease(t,.344,.698)
  const motor=(t:number)=>hold(t,.324,.375,.678,.721)
  const screw=(t:number):V=>[-.117,1.288,.632+.056*seat(t)]
  const spin=(t:number):V=>[0,0,1440*seat(t)]
  const pull=path([0,[-.094,-.212,-.071]],[.136,[-.075,-.039,-.074]],
    [.266,[0,0,-.024]],[.321,origin],[.763,origin],
    [.844,[-.035,-.013,-.123]],[1,[-.116,-.199,-.085]])
  const grip=(t:number):V=>add(add(screw(t),[0,-.113,-.354]),pull(t))
  const turn=path([0,[24,5,-7]],[.128,[6,4,-3]],[.26,origin],[.806,origin],[1,[25,-7,8]])
  return take(group,'drill','전동 드릴로 선반 고정',3.18,false,t=>{
    const set=hold(t,.061,.271,.821,.962)
    const push=hold(t,.28,.51,.702,.847), buzz=motor(t)*wave(15*t)
    const p=stand(.013,-.019,-7,.061,.171,-.119)
    p.move=[-.019-.055*set,-.077-.042*push-.002*buzz,-.02+.055*push]
    p.spine=[6+6*push,-4,1+3*set]
    p.chest=[4+3*push+.52*buzz,-7+5*set,-4*set]
    p.head=[15-14*set-6*push,3,2+11*set]
    reach(p,'R',grip(t),1,[-.73,-.89,-.54],undefined,6*buzz)
    reach(p,'L',on(grip(t),turn(t),brace),1,[.73,-1,-.15],undefined,-33)
    return p
  },[[.127,'드릴 들기'],[.321,'나사에 맞추기'],[.478,'눌러 돌리기'],[.698,'나사 머리 밀착'],[.849,'드릴 빼기']],
  ['선반','나사','전동 공구','조립'],{
    preview:.415,yaw:-73,pitch:8,height:2.25,focus:[-.036,.895,.246],
    prop:scene('lifefix-drill',
      part('Shelving',art.shelving),part('Driver',art.drill,grip,turn),
      part('Chuck',art.bit,[0,.113,.169],spin,'Driver'),part('Screw',art.screw,screw,spin)),
    contacts:[['R','Driver',origin],['L','Driver',brace]],
  })
}

function wheel() {
  const axle:V=[-.026,.735,.51], rim:V=[-.242,.215,-.024]
  const brake:V=[.352,.655,.393], knob:V=[0,.13,0]
  // A single push followed by a free spin and a gentle brake. The valve
  // returns exactly to the same spoke at the end for a seamless second test.
  const spin=path([0,origin],[.069,origin],[.235,[0,0,62]],[.443,[0,0,184]],
    [.639,[0,0,293]],[.764,[0,0,348]],[.843,[0,0,360]],[1,[0,0,360]])
  const lever=(t:number):V=>[0,0,-24+24*hold(t,.59,.815,.867,.98)]
  const free=path([.239,[-.366,.625,.428]],[.358,[-.398,.553,.269]],
    [.565,[-.391,.637,.265]],[.749,[-.386,.855,.263]],[.888,[-.29,.968,.42]])
  return take(group,'wheel','자전거 바퀴 점검',3.58,true,t=>{
    const lean=hold(t,.12,.326,.539,.772), stop=pulse(t,.563,.814,.981)
    const p=stand(.006,-.012,6,.228,.219,-.098)
    p.move=[.001-.069*lean+.019*stop,-.228-.074*lean-.033*stop,-.012+.041*lean]
    p.spine=[21+8*lean,4-8*lean,6*lean]
    p.chest=[10+5*lean,2-8*lean+6*stop,4*lean-2*stop]
    p.head=[6-9*lean,-21+17*lean+28*stop,-4-10*lean]
    const grip=mixV(on(axle,spin(t),rim),free(t),hold(t,.234,.302,.846,.94))
    reach(p,'R',grip,1,[-.82,-.5,-.67])
    reach(p,'L',on(brake,lever(t),knob))
    return p
  },[[.069,'타이어 짚기'],[.235,'바퀴 돌리기'],[.496,'흔들림 살피기'],[.815,'제동 걸기']],
  ['자전거','바퀴','브레이크','정비'],{
    preview:.153,yaw:-35,pitch:10,height:2.03,focus:[0,.766,.214],
    prop:scene('lifefix-wheel',
      part('Jig',art.jig),part('Wheel',art.wheel,axle,spin),part('Brake',art.brake,brake,lever)),
    contacts:[['R','Wheel',rim,0,.234],['R','Wheel',rim,.94,1],['L','Brake',knob]],
  })
}

function roller() {
  // The dry bottom panel conceals the unused part of a single paint strip.
  // Its wet edge only advances on the first pass. The roller spins by arc length.
  const height=path([0,[0,1.034,0]],[.073,[0,.982,0]],[.319,[0,1.807,0]],
    [.392,[0,1.902,0]],[.676,[0,1.06,0]],[.907,[0,1.753,0]],[1,[0,1.596,0]])
  const axis=(t:number):V=>[-.288,height(t)[1],.607]
  const grip:V=[0,-.233,-.179]
  const bucket=(t:number):V=>{
    const y=height(t)[1]-.978
    return [.43-.068*y,.794+.235*y,.062+.105*wave(1.5*t+.227)]
  }
  return take(group,'roller','롤러로 벽 칠하기',4.64,false,t=>{
    const lift=(height(t)[1]-.982)/.92
    const p=stand(.017,.03,-11,.173,.208,-.119)
    p.move=[.022-.059*lift,-.258+.203*lift,.021+.045*lift]
    p.spine=[24-19*lift,-2,3+2*lift]
    p.chest=[10-13*lift,2-8*lift,2-7*lift]
    p.head=[3-25*lift,-11+9*lift,-4]
    reach(p,'R',add(axis(t),grip),1,[-.88,-.56,-.69])
    reach(p,'L',bucket(t),1,[.74,-.51,-.87])
    return p
  },[[.073,'아래쪽에 대기'],[.319,'길게 밀어 올리기'],[.392,'윗단 덮기'],[.676,'아래로 쓸기'],[.907,'결 고르기']],
  ['페인트','도색','인테리어'],{
    preview:.332,yaw:-136,pitch:6,height:2.48,focus:[-.066,1.007,.31],
    prop:scene('lifefix-roller',
      part('Panel',art.panel),
      part('Paint',art.paint,t=>[-.288,height(Math.min(t,.392))[1]-.468,.655]),
      part('Roller',art.roller,axis),
      part('Sleeve',art.sleeve,origin,t=>[(height(t)[1]-.982)/.053*180/Math.PI,0,0],'Roller'),
      part('PaintPail',art.pail,bucket,t=>[7*wave(t*1.5),0,6*wave(t*1.5+.16)])),
    contacts:[['R','Roller',grip],['L','PaintPail',origin]],
  })
}

function measure() {
  // The overlapping printed blades wind into the case together. Keep their
  // faces just apart so no two sheets fight for the same pixel in the GLB.
  const right=path([0,[-.13,1.02,.279]],[.18,[-.253,1.203,.403]],
    [.327,[-.454,1.227,.449]],[.733,[-.454,1.227,.449]],
    [.897,[-.203,1.168,.347]],[1,[-.131,1.049,.309]])
  const span=path([0,[.228,0,0]],[.177,[.367,0,0]],[.327,[.595,0,0]],
    [.466,[.831,0,0]],[.728,[.831,0,0]],[.903,[.299,0,0]],[1,[.228,0,0]])
  const hook=(t:number)=>add(right(t),span(t))
  const blade=(i:number)=>(t:number):V=>add(right(t),[.047+.088+(span(t)[0]-.223)*i/4,0,.001*i])
  return take(group,'measure','줄자로 액자 폭 재기',3.84,false,t=>{
    const open=(span(t)[0]-.228)/.603
    const read=hold(t,.451,.598,.687,.835), sweep=hold(t,.05,.263,.34,.578)
    const p=stand(.003,-.012,-4,.064,.166,.046)
    p.move=[.004-.078*sweep-.029*open,-.075-.036*read,-.008+.029*open+.02*read]
    p.spine=[7+5*read,-8*sweep+4*read,3*sweep-4*read]
    p.chest=[6+3*read,-7*sweep+7*read,3*read]
    p.head=[13-10*open,-15*sweep+19*read,8*read]
    reach(p,'R',right(t),1,[-.57,-1,-.25])
    reach(p,'L',hook(t),1,[.57,-1,-.25])
    return p
  },[[.109,'줄자 펼치기'],[.327,'한쪽 모서리 맞추기'],[.466,'끝까지 당기기'],[.625,'눈금 읽기'],[.902,'줄자 감기']],
  ['측정','줄자','액자','치수'],{
    preview:.515,yaw:-128,pitch:8,height:2.26,focus:[0,.876,.227],
    prop:scene('lifefix-measure',
      part('Easel',art.easel),part('Case',art.tapeCase,right),part('Hook',art.hook,hook),
      ...[0,1,2,3,4].map(i=>part('Blade'+i,art.tape,blade(i)))),
    contacts:[['R','Case',origin],['L','Hook',origin]],
  })
}

const motions:Motion[]=[chairGlue(),wallpaper(),plunger(),bulb(),drill(),wheel(),roller(),measure()]
export default motions
