import type {V} from '../types'
import {wave} from '../pose'
import {Actor,arch,blend,curve,ramp,squat} from './action'
import {place,socket,work} from './scene'
import {type Build,tar,tire,iron,steel,tin,bark,oak,pine,brass,ivory,red,orange,blue,jade,glow} from './kit'
import {englishOverrides} from './lang'

const sides=[-1,1]
const tableY=.77,bagZ=.497
const prepTable:Build=b=>{
  const z=bagZ
  for(const s of sides){
    for(const k of sides){
      b.rod([s*.36,.016,z+k*.181],[s*.306,.735,z-k*.159],.016,steel)
      b.box(s*.36,.014,z+k*.181,.068,.028,.067,tire,.01)
      b.rod([s*.352,.383,z],[s*.289,.383,z],.022,brass)
    }
    b.rod([-.35,.707,z+s*.149],[.35,.707,z+s*.149],.022,iron)
  }
  for(let i=0;i<4;i++)b.box(0,tableY-.024,z+.111*(i-1.5),.808,.048,.108,i%2?pine:oak,.013,bark)
  for(const s of sides)b.box(.374*s,tableY-.029,z,.029,.053,.454,iron,.006)
  // Spare wrapped portions stacked beside the pouch.
  for(let i=0;i<3;i++){
    const y=tableY+.025+i*.051
    b.box(.289,y,z+.019,.119,.05,.188,i===1?red:blue,.019)
    b.box(.289,y,z+.012,.123,.051,.045,ivory,.012)
  }
}
const pouch:Build=b=>{
  b.deck([[-.189,-.067],[.189,-.067],[.195,0],[.189,.067],[-.189,.067],[-.195,0]],.123,.246,blue)
  for(const s of sides){
    b.box(.189*s,.13,0,.014,.254,.133,tire,.005)
    b.box(0,.039,.068*s,.376,.014,.004,jade)
    b.box(0,.202,.068*s,.376,.014,.004,jade)
    b.face([[-.101,.069],[-.115,.087],[-.115,.159],[-.101,.177],[.1,.177],[.115,.159],
      [.115,.087],[.1,.069]],.071*s,.007,ivory)
    b.face([[-.092,.097],[-.052,.097],[-.038,.123],[-.052,.15],[-.092,.15],[-.075,.123]],s*.076,.004,red)
    for(let i=0;i<3;i++)b.box(.036,.094+.028*i,s*.076,i===0?.082:.116,.011,.008,blue)
  }
  b.box(0,.245,0,.357,.014,.108,bark,.006)
  for(let i=0;i<7;i++)b.box(-.133+.044*i,.254,.016*wave(i*.328),.039,.018,.03,i%3?pine:orange,.009)
}
const lip:Build=b=>{
  b.box(0,.059,0,.39,.127,.013,blue,.004)
  b.box(0,.088,0,.395,.012,.016,ivory,.005)
  b.box(0,.118,0,.41,.017,.018,tire,.006)
  b.box(0,.119,0,.403,.006,.02,brass,.005)
}
const clasp:Build=b=>{
  b.box(0,0,0,.048,.036,.063,tin,.006)
  b.rod([0,.003,0],[0,.073,0],.014,brass)
  b.ring([-.009,.069,0],[.009,.069,0],.028,.009,red,10)
}
const drag=curve([0,.115],[.346,.115],[.448,.022],[.564,-.171],[1,-.171])
export const seal=work('camp',['seal','식량 주머니 밀봉하기',englishOverrides.A052,3.67,false,.496,42,
  [[.181,'입구 모으기'],[.344,'잠금쇠 잡기'],[.564,'밀봉'],[.848,'봉인 확인']],['식량','보관','주머니']],
  {PrepTable:prepTable,RationPouch:pouch,FrontSeal:lip,RearSeal:lip,ZipClip:clasp},t=>{
    const close=ramp(t,.046,.212),slide=arch(t,.237,.33,.606,.722)
    const lift=arch(t,.676,.842,.889,1),lean=arch(t,.05,.28,.49,.72)
    const actor=new Actor({x:-.053+.088*lean-.117*ramp(t,.364,.571),z:.044+.031*lean,y:.875-.056*lean,
      lean:11+12*lean-5*lift,turn:-4+12*lean-11*ramp(t,.329,.584),bank:4*lean-5*lift,
      look:41-12*lift,scan:-10*lean+15*ramp(t,.329,.564),tilt:-10*lift})
    const bag=place([-.017-.054*lift,tableY+.153*lift,bagZ-.082*lift],[0,-14*lift,0])
    const edge=(s:number)=>place(socket(bag,[0,.246,.06*s]),[-s*26.3*close,bag.rot[1],0])
    const front=edge(1),back=edge(-1)
    const zip=place(socket(front,[drag(t),.118,0]),[0,bag.rot[1],0])
    actor.hand('L',socket(front,[.18,.094,0]),[1.07,-.76,-.41])
    const right=blend(socket(back,[-.179,.096,0]),socket(zip,[0,.067,0]),slide)
    actor.hand('R',right,[-1.32,-.38,-.66])
    return {actor,nodes:{RationPouch:bag,FrontSeal:front,RearSeal:back,ZipClip:zip}}
  },{pitch:16,focus:[0,.878,.193]})

const stoveZ=.54
const wheelHub:V=[-.215,.464,stoveZ]
const stabilizer:V=[.205,.485,stoveZ]
const burnerBase:Build=b=>{
  // Salvaged wheel under the camp stove. The hub is capped with a steel disk.
  const z=stoveZ
  b.lathe([0,0,z],[0,.241,z],[[0,0,tar],[0,.239,tar],[.13,.287,tire],
    [.84,.287,tire],[.97,.248,tar],[1,.202,steel],[1,0,steel]],20)
  for(let i=0;i<22;i++){
    const a=i*2*Math.PI/22,x=.286*Math.cos(a),d=z+.286*Math.sin(a)
    b.rod([x,.042,d],[x,.207,d],.014,tar,6)
  }
  b.rod([0,.24,z],[0,.26,z],.223,iron,18)
  b.lathe([0,.26,z],[0,.487,z],[[0,0,iron],[0,.135,steel],[.06,.133,red],[.165,.141,red],
    [.41,.141,ivory],[.579,.141,red],[.799,.137,red],[.926,.113,red],[.974,.065,tar],[1,.037,tar],[1,0,tar]],16)
  b.box(0,.375,z+.139,.071,.043,.009,orange,.004)
  b.box(0,.374,z+.145,.047,.012,.007,tar)
  b.rod([-.137,.464,z],[0,.464,z],.025,brass,9)
  b.rod([-.14,.464,z],[-.14,.464,z+.058],.022,iron)
  b.rod([-.132,.464,z],[-.184,.464,z],.026,steel)
  for(const s of sides){
    b.rod([.102,.423,z+s*.077],[.205,.485,z+s*.077],.013,steel)
    b.rod([.094,.418,z+s*.077],[.138,.443,z+s*.077],.017,brass)
  }
  b.rod([.205,.485,z-.087],[.205,.485,z+.087],.019,bark)
  b.lathe([0,.481,z],[0,.637,z],[[0,0,tire],[0,.046,brass],[.31,.053,iron],[.36,.094,iron],
    [.853,.101,steel],[.935,.106,iron],[.997,.101,tire],[1,0,tire]],16)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a),d=Math.sin(a)
    b.rod([x*.087,.536,z+d*.087],[x*.149,.631,z+d*.149],.012,steel,7)
    b.rod([x*.149,.628,z+d*.149],[x*.126,.676,z+d*.126],.013,iron,7)
    b.rod([x*.126,.675,z+d*.126],[x*.084,.675,z+d*.084],.013,iron,7)
  }
}
const knob:Build=b=>{
  b.rod([-.022,0,0],[.077,0,0],.018,brass)
  b.ring([-.015,0,0],[.015,0,0],.068,.014,red,12)
  for(let i=0;i<3;i++){
    const a=i*Math.PI/3,y=.062*Math.cos(a),z=.062*Math.sin(a)
    b.rod([0,-y,-z],[0,y,z],.009,iron,6)
  }
  b.rod([0,.058,0],[-.086,.058,0],.016,red)
  b.rod([-.068,.058,0],[-.051,.058,0],.018,ivory)
}
const jets:Build=b=>{
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.cos(a),z=Math.sin(a)
    b.lathe([x*.061,0,z*.061],[x*.08,i%2?.107:.096,z*.08],[[0,0,blue],
      [0,.02,blue],[.67,.013,glow],[1,.001,glow]],6)
  }
  b.ring([0,.042,0],[0,.064,0],.079,.019,glow,14)
}

const valve=curve([0,-68],[.171,-68],[.361,38],[.633,38],[.723,17],[1,17])
export const burner=work('camp',['burner','휴대용 버너 점화',englishOverrides.A053,3.48,false,.647,-52,
  [[.169,'버너 잡기'],[.361,'밸브 열기'],[.5,'점화 누르기'],[.647,'불꽃 확인'],[.92,'손 떼기']],['버너','점화','취사']],
  {CampBurner:burnerBase,ValveWheel:knob,BurnerFlame:jets},t=>{
    const braced=arch(t,.012,.158,.768,.952),press=arch(t,.411,.501,.535,.586)
    const recoil=arch(t,.503,.602,.827),lit=ramp(t,.495,.54)
    const actor=new Actor({feet:squat,x:-.057*braced,y:.647-.121*braced+.026*recoil,
      z:.045+.042*braced,lean:18+21*braced-7*recoil,turn:-8*braced,bank:8*press,
      look:47+7*press-11*recoil,scan:-13*braced+19*lit,tilt:11*recoil})
    const regulator=place([wheelHub[0]+.029*press,wheelHub[1],wheelHub[2]],[valve(t),0,0])
    const fire=place([0,.524+lit*(.076+.028*recoil+.006*wave(13*t)),stoveZ],[0,70*lit+7*wave(6*t),0])
    actor.hand('R',blend(actor.world([-.334,-.101+.09*lit,.245]),socket(regulator,[-.046,.058,0]),braced),[-1.04,-.61,-.28])
    actor.hand('L',blend(actor.world([.334,-.169,.263]),stabilizer,braced),[1.1,-.65,-.39])
    return {actor,nodes:{ValveWheel:regulator,BurnerFlame:fire}}
  },{pitch:21,focus:[0,.718,.21]})
