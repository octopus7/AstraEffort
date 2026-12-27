import type {V} from '../types'
import {type Build,tar,tire,iron,steel,tin,bark,oak,pine,brass,ivory,red,blue,ember,light} from './kit'

const sides=[-1,1]
const tau=2*Math.PI
const ash=0x62584d, basalt=0x464044, coal=0x291e1a,sap=0xe9b96b
const soup=0x9c4722, pepper=0xd64622

// Hearth, stones and charred billets are fixed. Three separate flame pivots
// are buried in the coals and can flicker independently in a standard GLB.
export const hearthZ=.625
export const hearth:Build=b=>{
  const z=hearthZ
  b.rod([0,.002,z],[0,.024,z],.292,coal,14,.27)
  b.rod([0,.024,z],[0,.031,z],.19,red,11)
  for(let i=0;i<13;i++){
    const a=tau*i/13,x=.276*Math.sin(a),d=z+.276*Math.cos(a)
    const height=.083+.018*Math.sin(i*2.5)
    b.lathe([x,.001,d],[x,height,d],[[0,0,basalt],[0,.058,basalt],[.42,.076,i%3?ash:iron],
      [.78,.063,i%3?ash:steel],[1,.04,i%3?ash:steel],[1,0,ash]],6+i%3)
  }
  for(const s of sides){
    b.rod([-.202,.07,z-.103*s],[.215,.072,z+.11*s],.04,bark,8)
    b.rod([-.203,.07,z-.103*s],[-.209,.07,z-.107*s],.032,oak,8)
    b.rod([s*.199,.057,z+.07],[s*.013,.174,z-.04],.037,coal,8,.032)
    b.rod([s*.21,.06,z-.044],[s*.093,.085,z+.005],.025,bark,7)
  }
  for(let i=0;i<9;i++){
    const a=tau*i/9,x=.143*Math.cos(a),d=z+.149*Math.sin(a)
    b.rod([x,.031,d],[x,.061,d],.033,ember,5,.017)
  }
}
function flame(s:number,h:number):Build{
  return b=>{
    b.lathe([0,0,0],[.052*s,h,.024],[[0,0,red],[0,.047,red],[.39,.061,ember],
      [.69,.039,ember],[1,.001,ember]],7)
    b.lathe([.024*s,.006,.061],[-.033*s,h*.72,.037],[[0,0,ember],[0,.04,ember],
      [.4,.036,light],[1,.001,light]],6)
    b.rod([.036*s,.031,-.045],[.081*s,h*.77,-.027],.043,ember,6,.001)
  }
}
export const flames={CampFlameLeft:flame(-1,.207),CampFlameRight:flame(1,.184),CampFlameCore:flame(1,.257)}

export const sling:V=[.19,-.16,-.032]
export const woodpile:Build=b=>{
  const logs=[[-.036,-.092,.05,.327],[-.046,.009,.052,.361],[-.032,.11,.05,.301],
    [.053,-.04,.052,.345],[.056,.064,.054,.316],[.136,.014,.044,.294]]
  for(const [y,z,r,x] of logs){
    b.rod([-x,y,z],[x,y,z],r,bark,8)
    for(const s of sides){
      b.rod([s*x,y,z],[s*(x+.003),y,z],r*.89,pine,8)
      b.rod([s*(x+.003),y,z],[s*(x+.005),y,z],r*.46,oak,8)
      b.rod([s*(x+.005),y,z],[s*(x+.006),y,z],r*.28,sap,8)
    }
  }
  for(const s of sides){
    const x=s*sling[0]
    for(const d of [-.008,.008]){
      const p=x+d
      b.pipe(.009,ivory,[p,-.092,.139],[p,.023,.164],[p,.112,.104],[p,.18,.034],
        [p,.18,-.018],[p,.088,-.099],[p,.016,-.146],[p,-.084,-.133],[p,-.098,.014],[p,-.092,.139])
    }
    b.pipe(.012,oak,[x,-.077,.124],[x,-.16,.05],[x,-.16,-.102],[x,-.079,-.101])
    b.rod([x,-.16,.041],[x,-.16,-.092],.018,bark)
  }
}

export const stoveTop=.612
export function stove(x:number,z:number):Build{
  return b=>{
    b.lathe([x,0,z],[x,stoveTop,z],[[0,0,tire],[0,.214,tire],[.04,.223,iron],[.07,.204,blue],
      [.79,.207,blue],[.82,.212,iron],[.865,.215,tar],[.95,.201,steel],[.967,.2,tar],
      [.969,.167,tar],[.955,.127,ember],[.956,0,ember]],18)
    for(const y of [.123,.323,.445])b.ring([x,y,z],[x,y+.019,z],.214,.017,steel,18)
    b.box(x,.221,z+.204,.225,.18,.038,iron,.009)
    b.box(x,.221,z+.225,.197,.146,.018,tar,.006)
    for(let i=0;i<5;i++)b.box(x-.071+.035*i,.226,z+.236,.015,.089,.005,i%2?ember:light)
    b.rod([x-.134,.321,z+.226],[x+.134,.321,z+.226],.009,brass,10)
    for(const s of sides){
      b.box(x+s*.173,.418,z+.102,.026,.104,.074,red,.01)
      b.rod([x+s*.225,.35,z-.054],[x+s*.225,.35,z+.053],.014,tire,8)
      for(const d of sides)b.rod([x+s*.19,.345,z+d*.06],[x+s*.23,.35,z+d*.06],.013,steel,8)
    }
    for(let i=0;i<8;i++){
      const x0=x+.163*Math.sin(i*tau/8),z0=z+.163*Math.cos(i*tau/8)
      b.rod([x0,.58,z0],[x0,stoveTop,z0],.024,tire,8)
    }
  }
}

export const potHandle:V=[.252,.147,0]
export const kettle:Build=b=>{
  b.lathe([0,0,0],[0,.224,0],[[0,0,tar],[0,.142,tire],[.083,.164,iron],[.27,.179,blue],
    [.77,.184,blue],[.794,.185,ivory],[.83,.185,iron],[.911,.185,tin],[.914,.194,tin],
    [1,.194,steel],[1,.181,tar],[.96,.174,iron],[.6,.17,tire],[.59,0,tire]],20)
  for(const s of sides){
    const x=potHandle[0]*s,h=potHandle[1]
    for(const d of sides){
      b.rod([x*.631,h-.012,.082*d],[x*.734,h-.012,.082*d],.021,brass)
      b.rod([x*.72,h-.012,.082*d],[x,h,.082*d],.013,iron)
    }
    b.rod([x,h,-.096],[x,h,.096],.019,tire,10)
    for(const d of sides)b.rod([x,h,d*.068],[x,h,d*.078],.021,brass)
  }
  b.rod([0,.164,0],[0,.177,0],.172,soup,20)
}
export const coveredPot:Build=b=>{
  kettle(b)
  b.lathe([0,.219,0],[0,.287,0],[[0,0,tire],[0,.19,steel],[.19,.192,iron],
    [.59,.135,steel],[.82,.044,tire],[1,.041,tire],[1,0,tire]],18)
  b.rod([0,.268,0],[0,.313,0],.023,tire)
  b.rod([0,.302,0],[0,.321,0],.04,bark)
}
export const canGrip:V=[.147,-.004,0],canHinge:V=[0,.103,.079],tabGrip:V=[0,.078,-.125]
export const rationTin:Build=b=>{
  b.pipe(.011,steel,[.072,.078,0],[.147,.066,0],[.147,-.069,0],[.072,-.079,0])
  b.rod([.147,.049,0],[.147,-.054,0],.014,tire)
  b.lathe([0,-.107,0],[0,.107,0],[[0,0,tire],[0,.082,tin],[.044,.082,steel],[.056,.077,red],
    [.24,.077,ivory],[.764,.077,red],[.87,.077,steel],[.928,.078,tin],[.935,.083,tin],
    [.98,.083,tin],[.98,.075,iron],[.83,.073,tar],[.827,.07,soup],[.828,0,soup]],18)
  for(let i=0;i<7;i++){
    const x=.042*Math.cos(i*tau/7),z=.042*Math.sin(i*tau/7)
    b.rod([x,.069,z],[x+.008,.077,z],.012,i%2?oak:pepper,6)
  }
  for(const s of sides){
    b.face([[-.035,.001],[-.016,-.015],[.014,-.015],[.034,0],[.014,.015],[-.016,.015]],s*.078,.005,blue)
    b.face([[-.028,.001],[-.048,.016],[-.048,-.014]],s*.074,.006,blue)
    b.rod([.018,.003,s*.078],[.018,.003,s*.082],.004,tin)
  }
}
export const canLid:Build=b=>{
  b.rod([0,-.002,-.079],[0,.002,-.079],.074,steel,20)
  b.ring([0,.002,-.079],[0,.004,-.079],.059,.005,tin,18)
  b.rod([0,.002,-.089],[0,.011,-.089],.013,brass)
  b.rod([0,.009,-.089],[0,.056,-.104],.009,brass)
  b.ring([-.006,tabGrip[1],-.125],[.006,tabGrip[1],-.125],.032,.008,brass,14)
}

export function chest(x:number,z:number,h:number,w:number,d:number):Build{
  return b=>{
    b.box(x,h/2,z,w-.03,h-.018,d-.03,bark,.015)
    for(let i=0;i<4;i++){
      b.box(x,(i+.5)*h/4,z,w-.016,h/4-.008,d-.012,i%2?oak:pine,.008)
      b.box(x,h-.015,z+(i-1.5)*(d-.018)/4,w-.028,.03,(d-.018)/4-.004,i%2?pine:oak)
    }
    for(const s of sides){
      const a=x+s*(w*.5-.055),end=s*d/2
      b.box(a,h/2,z,.067,h-.002,d,tire,.009)
      b.box(a,h-.013,z,.072,.026,d+.008,iron,.006)
      b.box(a,.029,z,.072,.058,d+.006,iron,.006)
      for(const k of sides){
        for(const y of [.037,h-.053])b.rod([a,y,z+k*end],[a,y,z+k*(end+.007)],.009,brass,7)
      }
      b.box(x+s*(w*.5-.009),h*.58,z,.024,.071,d*.46,iron,.007)
      b.box(x+s*(w*.5+.004),h*.58,z,.018,.04,d*.32,tire,.007)
      // Painted supply chevrons on both front and rear slats.
      for(const k of sides){
        const c=x+k*w*.07,y=h*.48
        b.face([[c-.037,y-.038],[c-.009,y-.038],[c+.034,y],[c-.009,y+.038],
          [c-.037,y+.038],[c+.004,y]],z+end,.008,ivory)
      }
      b.box(x,h-.032,z+end,.092,.066,.021,blue,.004)
      b.box(x,h-.042,z+end+s*.011,.034,.041,.014,brass,.003)
    }
  }
}
