import {wave} from '../pose'
import type {V} from '../types'
import {Actor,arch,curve,ramp,squat} from './action'
import {place,socket,work,type Placement} from './scene'
import {type Build,tar,tire,steel,bark,oak,pine,brass,ivory,red,iron,tin} from './kit'
import {hearth,hearthZ,flames} from './campProps'
import {englishOverrides} from './lang'

const hinge:V=[0,.266,.456]
const nozzle:Build=b=>{
  b.rod([0,.008,-.01],[0,-.159,.191],.046,tire,10,.018)
  b.rod([0,-.133,.157],[0,-.147,.174],.026,brass)
  b.rod([-.078,0,0],[.078,0,0],.033,iron)
  for(const s of [-1,1])b.rod([s*.071,0,0],[s*.083,0,0],.022,brass)
}
function board(s:number):Build{
  return b=>{
    b.deck([[-.049,.005],[.049,.005],[.124,-.19],[.123,-.256],[.093,-.32],[-.094,-.32],
      [-.124,-.256],[-.124,-.19]],0,.027,oak,bark)
    b.rod([s*.067,0,-.246],[s*.107,0,-.492],.021,pine,9,.027)
    b.rod([s*.086,0,-.364],[s*.107,0,-.481],.025,bark)
    for(const k of [-1,1]){
      b.rod([.02*k,0,-.044],[.1*k,0,-.26],.018,bark)
      b.rod([.02*k,-.016,-.044],[.02*k,.016,-.044],.009,brass)
      b.rod([.097*k,-.019,-.237],[.097*k,.019,-.237],.009,brass)
    }
    b.box(0,0,-.289,.204,.031,.033,brass,.007)
    b.box(0,0,-.179,.086,.03,.055,tire,.012)
    b.box(0,0,-.179,.054,.031,.026,brass,.008)
  }
}
// The pleats fan through different angles around a shared pin. Their overlap
// closes the air chamber even on the fully compressed frame, with no scaling.
function pleat(i:number):Build{
  return b=>{
    const w=i%2?.106:.117
    const c=i%2?bark:red
    b.deck([[-.042,-.028],[.042,-.028],[w*.7,-.138],[-w*.7,-.138]],0,.021,c)
    b.deck([[-w*.7,-.137],[w*.7,-.137],[w,-.193],[w,-.222],[-w,-.222],[-w,-.193]],0,.034,c)
    b.deck([[-w,-.221],[w,-.221],[w,-.247],[w*.76,-.303],
      [-w*.76,-.303],[-w,-.247]],0,.046,c)
    if(!(i%2))for(const s of [-1,1]){
      b.rod([s*.052,0,-.042],[s*w,0,-.202],.006,ivory)
      b.rod([s*w,0,-.201],[s*w,0,-.246],.006,ivory)
      b.rod([s*w,0,-.246],[s*w*.75,0,-.302],.006,ivory)
    }
  }
}
const squeeze=curve([0,.54],[.13,0],[.26,1],[.32,.91],[.454,.22],[.528,.05],
  [.621,.92],[.731,.083],[.818,1],[.894,.68],[1,.54])
export const bellows=work('camp',['bellows','풀무로 불씨 살리기',englishOverrides.A049,4.74,true,.13,-56,
  [[.13,'풀무 벌리기'],[.26,'바람 넣기'],[.454,'불씨 확인'],[.818,'다시 누르기']],['풀무','모닥불','불씨']],
  {CampStones:hearth,...flames,AirNozzle:nozzle,LowerBoard:board(1),UpperBoard:board(-1),
    FoldA:pleat(0),FoldB:pleat(1),FoldC:pleat(2),FoldD:pleat(3),FoldE:pleat(4)},t=>{
    const a=squeeze(t),low=45+7*a,high=85-22*a,width=high-low
    const pin=(angle:number)=>place(hinge,[angle,0,0])
    const fold=(n:number)=>pin(low+4+n*(width-8)/4)
    const top=pin(high),bottom=pin(low)
    const actor=new Actor({feet:{...squat,ankleR:[-.262,.08,-.19]},x:.018-.048*a,y:.517-.041*a,
      z:-.15+.023*a,lean:28+12*a,bank:7-12*a,turn:-7+9*a,look:43+3*wave(2*t),
      tilt:8*arch(t,.324,.454,.601),scan:8*wave(t,.18)})
    actor.hand('L',socket(bottom,[.096,0,-.425]),[1,-.82,-.34])
    actor.hand('R',socket(top,[-.096,0,-.425]),[-1.23,-.47,-.61])
    // Short delay between compression and the response in the coals.
    const heat=squeeze((t+.954)%1),z=hearthZ+.066*heat
    return {actor,nodes:{AirNozzle:place(hinge),UpperBoard:top,LowerBoard:bottom,
      FoldA:fold(0),FoldB:fold(1),FoldC:fold(2),FoldD:fold(3),FoldE:fold(4),
      CampFlameLeft:place([-.072,.065+.067*heat+.014*wave(7*t),z-.012],[21*heat+6*wave(5*t),9*wave(3*t),18*wave(6*t)]),
      CampFlameRight:place([.078,.052+.078*heat+.016*wave(6*t),z+.024],[16*heat+9*wave(7*t),15*wave(5*t),21*wave(4*t)]),
      CampFlameCore:place([0,.047+.097*heat+.014*wave(5*t),z],[24*heat+7*wave(8*t),17*wave(4*t),14*wave(7*t)])}}
  },{pitch:14,focus:[0,.632,.227],height:1.94})

const restZ=.638
const fallenLog:Build=b=>{
  b.rod([-.406,.128,restZ],[.421,.128,restZ],.128,bark,12)
  for(const s of [-1,1]){
    const x=s>0?.421:-.406
    b.rod([x,.128,restZ],[x+s*.005,.128,restZ],.115,pine,12)
    for(let i=0;i<3;i++)b.ring([x+s*.005,.128,restZ],[x+s*.006,.128,restZ],.044+.022*i,.005,oak)
  }
  b.rod([.233,.19,restZ],[.293,.307,restZ+.03],.046,bark,8,.032)
  b.rod([.29,.302,restZ+.03],[.296,.315,restZ+.03],.028,pine,8)
  for(let i=0;i<4;i++){
    const a=(i+1)*Math.PI/6
    b.rod([-.351+.038*i,.128+.126*Math.cos(a),restZ+.126*Math.sin(a)],
      [.358-.021*i,.128+.126*Math.cos(a),restZ+.126*Math.sin(a)],.005,i%2?oak:tar,6)
  }
}
const branch:Build=b=>{
  b.rod([0,0,0],[0,.694,0],.033,oak,9,.027)
  b.rod([0,.434,0],[0,.697,0],.031,bark,9)
  b.rod([0,.697,0],[0,.7,0],.025,pine,9)
  b.rod([0,.619,0],[.083,.739,.014],.017,bark,8,.009)
  for(let i=0;i<5;i++){
    const a=i*.73-1.3,x=.028*Math.cos(a),z=.028*Math.sin(a)
    b.rod([x,.021,z],[x,.48,z],.005,bark,5)
  }
  b.rod([-.028,.094,-.004],[-.024,.41,-.004],.009,pine,6)
}
const knife:Build=b=>{
  b.rod([-.074,0,0],[.079,0,0],.021,bark,9)
  for(let i=0;i<4;i++)b.rod([-.062+.033*i,0,0],[-.054+.033*i,0,0],.022,tire,9)
  b.box(.072,0,0,.015,.067,.046,brass,.006)
  b.face([[.072,-.019],[.224,-.019],[.278,.009],[.201,.024],[.072,.024]],0,.01,steel,iron)
  b.face([[.078,-.02],[.224,-.02],[.266,.003],[.21,-.008],[.078,-.008]],0,.011,tin)
}
// Each thin strip starts flat against the branch. Successive sections
// curl away only once the edge passes them, from the free end to the base.
const curls=[
  [.059,15],[.045,46],[.037,92],[.035,145],[.032,205],[.029,270],[.025,338]
]
const strips:Record<string,Build>={}
const key=(i:number,j:number)=>'Shaving'+i+'Link'+j
for(let i=0;i<3;i++)for(const [j,[length]] of curls.entries()){
  strips[key(i,j)]=b=>b.box(0,length*.5,0,.009,length+.003,.014,ivory,.002,j===0?pine:ivory)
}
const draw=curve([0,.45],[.128,.394],[.295,.147],[.43,.39],[.57,.122],[.713,.38],[.842,.095],[1,.25])
const away=curve([0,.14],[.128,0],[.295,0],[.357,.129],[.43,0],[.57,0],[.642,.133],
  [.713,0],[.842,0],[.935,.203],[1,.18])
const chips=[.295,.57,.842]
export const tinder=work('camp',['tinder','나뭇가지에 부싯깃 깎기',englishOverrides.A050,4.48,false,.827,-46,
  [[.128,'가지 고정'],[.295,'껍질 벗기기'],[.57,'얇게 깎기'],[.941,'말린 조각 확인']],['부싯깃','나뭇가지','칼']],
  {CampLog:fallenLog,FeatherStick:branch,CampKnife:knife,...strips},t=>{
    const push=chips.reduce((v,e)=>v+arch(t,e-.159,e,e+.136),0)
    const rock=wave(3*t,.078),lift=ramp(t,.859,.979)
    const wood=place([-.05,.256,restZ],[-16+2*rock,0,-14+2*push])
    const blade=place(socket(wood,[-.219-away(t),draw(t)+.018,-.036-.022*lift]),
      [-16,0,wood.rot[2]+12*away(t)-27*lift])
    // The planted knee is also the IK pole. Solve pelvic height from that
    // contact to keep it from bobbing as the torso follows each stroke.
    const x=-.042*push,z=.047+.03*push,knee:V=[-.247,.0833,.092]
    const y=knee[1]+Math.sqrt(.44**2-(x-.103-knee[0])**2-(z-knee[2])**2)
    const actor=new Actor({x,y,z,hips:0,lean:31+18*push-7*lift,bank:4+6*push,
      turn:6-9*push,look:47+8*push,tilt:10*lift,scan:6*rock,
      feet:{poleR:knee,ankleR:[knee[0],.156,knee[2]-Math.sqrt(.44**2-(.156-knee[1])**2)],footR:[90,0,0],
        ankleL:[.346,.08,.21],footL:[0,25,0],poleL:[.715,.57,.65]}})
    actor.hand('L',socket(wood,[0,.531,0]),[.96,-.65,-.47])
    actor.hand('R',blade.pos,[-1.41,-.75,-.54])
    const nodes:Record<string,Placement>={FeatherStick:wood,CampKnife:blade}
    for(const [i,end] of chips.entries()){
      const start=.146-.026*i
      let base=socket(wood,[-.031,start,(i-1)*.016])
      for(const [j,[length,bend]] of curls.entries()){
        const tip=j/(curls.length-1)
        const u=ramp(t,end-.063-.072*tip,end-.003-.021*tip)
        const link=place(base,[wood.rot[0]+(i-1)*16*u,0,wood.rot[2]+(bend+i*7)*u])
        nodes[key(i,j)]=link
        base=socket(link,[0,length,0])
      }
    }
    return {actor,nodes}
  },{pitch:13,focus:[0,.626,.218],height:1.9})
