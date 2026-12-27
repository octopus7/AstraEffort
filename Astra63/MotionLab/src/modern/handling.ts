import { Euler, Vector3 } from 'three'
import { clamp, rad, track, wave } from '../pose'
import type { Motion, Pose, V } from '../types'
import { clip, hold } from './common'

const zero:V=[0,0,0]
const guard:V=[0,.05,.30]
const add = (a:V,b:V):V => [a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const lerp = (a:V,b:V,t:number):V => a.map((v,i)=>v+(b[i]-v)*t) as V
function ramp(t:number,from:number,to:number) {
  const u=clamp((t-from)/(to-from))
  return u*u*(3-2*u)
}
const arch = (t:number,a:number,b:number,c:number,d:number) => ramp(t,a,b)*(1-ramp(t,c,d))
function curve(...keys:[number,V][]) {
  const read=track(keys.map(([t,move])=>[t,{move}]))
  return (t:number)=>read(t).move!
}

// Move the centre of the right glove in the chest frame. During part contact
// the left glove travels on the same local curve as the actual moving mesh.
function carry(p:Pose,orientation:V,grip:V,left:V=guard) {
  const [x,y,z]=orientation
  const rest=new Vector3(0,-.075,.245).applyEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'))
    .add(new Vector3(-.116,.25,.032))
  return hold(p,'rifle',orientation,new Vector3(...grip).sub(rest).toArray(),undefined,left)
}
function base(move:V,body:V,look:V):Pose {
  const [x,y,z]=body
  return {move,root:[0,-11,0],spine:[x*.43,(y+11)*.42,z*.47],chest:[x*.57,(y+11)*.58,z*.53],
    neck:lerp(zero,look,.42),head:lerp(zero,look,.58),
    ankleL:[.191,.08,.153],ankleR:[-.192,.08,-.132],footL:[0,7,0],footR:[0,-24,0],
    poleL:[.34,.46,.8],poleR:[-.48,.46,.72]}
}
const low:V=[-.057,.043,.31]
const port:V=[17,23,-11]

const magTravel=curve([0,zero],[.267,zero],[.339,[0,-.10,.011]],
  [.457,[.15,-.205,.038]],[.535,[.164,-.167,.073]],[.638,[.013,-.083,.012]],
  [.711,zero],[.746,[0,-.004,0]],[.77,zero],[1,zero])
const magazine=clip('handling','rifle','handling-magazine','탄창 분리·결합','Magazine Reseat',3.22,false,t=>{
  const lift=arch(t,.034,.209,.793,.974)
  const take=arch(t,.099,.254,.776,.91)
  const pull=arch(t,.267,.42,.52,.695)
  const jolt=arch(t,.662,.706,.708,.776)
  const p=base([.028*pull,-.097-.036*pull,-.018-.013*lift],
    [7+4*pull,-10-19*lift,2*lift-5*pull],[20*lift-7,8+15*pull,-8*lift])
  const left=add(lerp(guard,[.037,-.073,.138],take),magTravel(t))
  left[0]+=.048*Math.sin(take*Math.PI)
  return carry(p,lerp(port,[-17+4*pull-4*jolt,41-13*pull,-24+14*pull],lift),
    lerp(low,[-.082-.044*pull,.111+.017*jolt,.321],lift),left)
},[[0,'준비'],[.249,'잡기'],[.34,'분리'],[.507,'확인'],[.711,'결합'],[.91,'복귀']],
['소총','재장전','탄창 교체'],{yaw:48,part:{name:'rifleMagazine',position:magTravel}})

const boltTravel=(t:number):V=>[0,0,-.092*arch(t,.336,.497,.541,.596)]
const charge=clip('handling','rifle','handling-charge','장전 손잡이','Charging Handle Pull',1.84,false,t=>{
  const pivot=arch(t,.035,.229,.684,.972)
  const take=arch(t,.113,.317,.552,.807)
  const draw=arch(t,.325,.489,.524,.705)
  const snap=arch(t,.538,.599,.607,.737)
  const p=base([-.021-.027*draw,-.092-.035*pivot,.012+.039*draw],
    [10+6*draw,-7-22*pivot,4*pivot],[11*pivot-8,6+7*pivot,-6*pivot])
  const tip=add(lerp(guard,[.079,.091,-.04],take),boltTravel(t))
  tip[0]+=.092*Math.sin(take*Math.PI)
  tip[1]+=.042*Math.sin(take*Math.PI)
  return carry(p,lerp(port,[-24+5*draw-4*snap,31-10*draw,-38+7*draw],pivot),
    lerp(low,[-.068,.024-.028*draw,.357+.046*draw-.027*snap],pivot),tip)
},[[0,'준비'],[.318,'손잡이 잡기'],[.497,'당기기'],[.545,'놓기'],[.81,'회수']],
['소총','장전','손잡이'],{yaw:37,part:{name:'rifleHandle',position:boltTravel}})

const stockTravel=(t:number):V=>[0,0,.071*arch(t,.304,.407,.539,.682)]
const stock=clip('handling','rifle','handling-stock','개머리판 조절','Stock Adjustment',2.79,false,t=>{
  const present=arch(t,.023,.235,.773,.982)
  const take=arch(t,.079,.288,.718,.918)
  const compress=arch(t,.303,.422,.539,.752)
  const p=base([.045*present,-.094-.029*compress,-.014-.055*present],
    [8-5*present,-13+25*present,-7*present],[22*present-7,11-9*present,9*present])
  const hand=add(lerp(guard,[.037,.055,-.181],take),stockTravel(t))
  hand[0]+=.09*Math.sin(take*Math.PI)
  hand[1]+=.114*Math.sin(take*Math.PI)
  return carry(p,lerp(port,[39-8*compress,3+8*compress,32-9*compress],present),
    lerp(low,[-.073-.034*compress,.099+.015*compress,.408-.054*compress],present),hand)
},[[0,'준비'],[.282,'뒤축 잡기'],[.409,'줄이기'],[.682,'늘리기'],[.92,'복귀']],
['길이 조절','접기','소총'],{yaw:58,part:{name:'rifleStock',position:stockTravel}})

const doorway=clip('handling','rifle','handling-door','총구 세워 통과','Vertical Port Passage',2.46,false,t=>{
  const upright=arch(t,.058,.26,.728,.971)
  const turn=arch(t,.128,.343,.633,.87)
  const a=ramp(t,.215,.457), b=ramp(t,.52,.779)
  const step=(u:number)=>Math.sin(Math.PI*u)
  const d=ramp(t,.17,.827)
  const p=base([.078*(step(b)-step(a)),-.108-.061*turn+.022*(step(a)+step(b)),.465*d-.232],
    [8-4*upright,-9-55*turn,6*turn],[-5,10+34*turn+16*arch(t,0,.111,.208,.315),-3*turn])
  p.root=[0,-11-35*turn,0]
  p.ankleL=[.187-.052*step(a),.08+.11*step(a),-.108+.465*a]
  p.ankleR=[-.188+.04*step(b),.08+.096*step(b),-.351+.465*b]
  p.poleL=[.35-.5*turn,.4,.83]
  p.poleR=[-.47-.34*turn,.4,.54]
  return carry(p,lerp(port,[-78,39,-17],upright),
    lerp(low,[-.14,.011,.263],upright))
},[[0,'접근'],[.24,'총구 들기'],[.455,'통과'],[.78,'뒷발 정렬'],[.98,'경계']],
['출입구','좁은 통로','이동'],{yaw:-33,height:2.56})

const circle=clip('handling','rifle','handling-rally','집결 신호','Rifle Rally Signal',3.3,false,t=>{
  const lower=arch(t,.051,.294,.758,.942)
  const free=arch(t,.103,.338,.68,.881)
  const turn=arch(t,.035,.27,.617,.895)
  const cycle=2*ramp(t,.324,.686)
  const p=base([-.046*turn,-.094+.045*free,-.012-.05*free],
    [7-8*free,-8+57*turn,-6*free],[-7,8+38*arch(t,0,.159,.65,.809),3*free])
  const gun=lerp(port,[39,-6,-5],lower)
  const grip=lerp(low,[-.279,-.081,.24],lower)
  const [x,y,z]=gun
  const socket=new Vector3(...guard).applyEuler(new Euler(rad(x),rad(y),rad(z),'YXZ')).add(new Vector3(...grip))
  const signal:V=[.264+.169*wave(cycle),.704-.048*wave(cycle,.23),.046+.17*wave(cycle,.25)]
  const left=lerp(socket.toArray(),signal,free)
  left[0]+=.187*Math.sin(Math.PI*free)
  const pivot=new Vector3(0,-.075,.245).applyEuler(new Euler(rad(x),rad(y),rad(z),'YXZ')).add(new Vector3(-.116,.25,.032))
  return hold(p,'rifle',gun,new Vector3(...grip).sub(pivot).toArray(),left)
},[[0,'확인'],[.22,'뒤돌기'],[.34,'팔 들기'],[.51,'원 그리기'],[.79,'경계 복귀']],
['수신호','집결','한 손'],{yaw:5,height:2.65,focus:[0,1.1,.06]})

const crouch=clip('handling','rifle','handling-overwatch','쪼그려 경계','Squat Overwatch',4.12,true,t=>{
  const scan=wave(t), breath=wave(2*t,.16)
  const look=wave(t,.09)
  const p=base([.059*scan,-.41+.014*breath,-.142+.023*wave(2*t)],
    [24+1.4*breath,-8+24*scan,-3*look],[-20,9+16*look,5])
  p.ankleL=[.263,.08,.107]
  p.ankleR=[-.245,.08,-.089]
  p.footL=[0,24,0]
  p.footR=[0,-34,0]
  p.poleL=[.67,.45,.73]
  p.poleR=[-.74,.43,.64]
  return carry(p,[-18+3*breath,12+6*look,-9+2*scan],[-.077,.152+.008*breath,.283])
},[[0,'정면'],[.25,'왼쪽 감시'],[.5,'중앙'],[.75,'오른쪽 감시']],
['경계','저자세','방어'],{yaw:-38,focus:[0,.681,.13],height:1.82})

const sky=clip('handling','rifle','handling-sky','상공 추적','Aerial Tracking',3.61,false,t=>{
  const raise=arch(t,.105,.29,.76,.941)
  const scan=-41*arch(t,.056,.237,.272,.549)+47*arch(t,.42,.735,.79,.975)
  const peak=arch(t,.264,.504,.533,.736)
  const p=base([-.012+.00135*scan,-.103-.073*raise,-.035+.103*peak],
    [9-21*raise-11*peak,-10+scan,.07*scan],[-8-14*raise-16*peak,11+11*wave(t,-.4)*raise,12*raise])
  p.root=[-3*peak,-11+.17*scan,0]
  return carry(p,lerp(port,[-22-19*peak,9+5*wave(t),-4*peak],raise),
    lerp(low,[-.073,.249+.045*peak,.247-.057*peak],raise))
},[[0,'대기'],[.133,'발견'],[.281,'들어 올리기'],[.511,'머리 위'],[.746,'추적'],[.949,'내리기']],
['하늘','이동 표적','탐색'],{yaw:-53,height:2.71,focus:[0,1.14,.16]})

const retain=clip('handling','rifle','handling-retain','소총 빼앗김 저지','Rifle Retention',1.98,false,t=>{
  const tug=arch(t,.066,.221,.244,.437)
  const twist=arch(t,.218,.393,.524,.801)
  const release=arch(t,.389,.498,.531,.73)
  const reset=arch(t,.56,.657,.694,.946)
  const p=base([.079*tug-.142*twist,-.094-.106*tug-.172*twist+.04*reset,.147*tug-.122*twist],
    [7+18*tug+11*twist-13*release,-9+22*tug-49*twist+27*reset,11*twist-7*tug],
    [-6-13*tug,9+14*twist,-5*twist])
  const retract=ramp(t,.32,.523)*(1-ramp(t,.583,.774))
  return carry(p,[17-24*tug+27*twist-20*reset,23-17*tug+27*twist,-11+56*twist-26*reset],
    [-.057-.041*twist,.043+.155*tug-.081*twist+.067*reset,.31+.062*tug-.094*retract])
},[[0,'경계'],[.22,'당겨짐'],[.39,'버티기'],[.52,'몸쪽으로 회수'],[.677,'재정렬']],
['근접','무기 보호','반응'],{yaw:-13})

const handling:Motion[]=[magazine,charge,stock,doorway,circle,crouch,sky,retain]
export default handling
