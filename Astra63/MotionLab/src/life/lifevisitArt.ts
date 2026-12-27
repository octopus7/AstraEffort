import type { V } from '../types'
import { C, type Art } from './art'

const brass=0xed9840, thyme=0x438575, butter=0xffcb60, birch=0xe7bd89

// Three sun-facing blooms at different heights leave the gaze between the
// neighbours unobstructed. The little white pickets run between the two yards.
function daisy(b:Art,[x,y,z]:V,r:number,color:number) {
  for(let i=0;i<7;i++) {
    const a=i*2*Math.PI/7
    b.ball([x+Math.cos(a)*r*.63,y+Math.sin(a)*r*.63,z],[r*.4,r*.4,r*.24],color,8)
  }
  b.ball([x,y,z+r*.13],[r*.46,r*.46,r*.3],brass,8)
}

export function flowerpot(b:Art) {
  b.lathe([0,-.105,0],[0,.09,0],[
    [0,0,C.cocoa],[0,.091,0xb94e36],[.16,.099,0xdf6749],[.56,.112,C.cream],
    [.64,.114,0xdf6749],[.8,.119,0xb94e36],[.8,.133,C.coral],[.97,.133,0xffae73],
    [1,.129,C.cream],[1,.119,C.cocoa],[.91,.118,0x543b32],[.91,0,C.cocoa],
  ],18)
  for(let i=0;i<3;i++) {
    const x=(i-1)*.107, y=[.212,.299,.238][i], z=[.054,-.038,.024][i]
    b.pipe(.008,C.green,[.48*x,.064,0],[.6*x,.143,z*.4],[x,y,z])
    b.ball([x,.13+i*.01,z],[.068,.025,.045],i===1?C.green:C.leaf)
    b.ball([x*.64,.151,z-.054],[.029,.06,.04],C.green,8)
    daisy(b,[x,y,z],i===1?.077:.055,[C.white,butter,C.pink][i])
  }
}

export function pickets(b:Art) {
  for(const y of [.2,.62]) b.box(-.035,y,0,.05,.071,1.12,birch,.01,C.oak)
  for(let i=-3;i<=3;i++) {
    const z=i*.16
    b.profile([[z-.063,0],[z+.063,0],[z+.063,.706],[z,.789],[z-.063,.706]],.012,.054,C.white,C.cream)
    for(const y of [.2,.62]) b.rod([.037,y,z],[.046,y,z],.01,C.gold,8)
  }
  for(const side of [-1,1]) {
    const z=side*.615
    b.box(0,.4,z,.122,.8,.122,thyme,.015)
    b.box(0,.781,z,.15,.047,.15,C.cream,.022)
    b.rod([0,.8,z],[0,.87,z],.076,C.mint,8,.018)
    b.box(0,.074,z,.134,.148,.134,C.teal,.016)
  }
}

// Cup handles turn toward the camera so they never pass through a sipping face.
export function teacup(b:Art,glaze:number) {
  b.lathe([0,-.091,0],[0,.089,0],[
    [0,0,C.cream],[0,.056,glaze],[.06,.058,glaze],[.13,.07,glaze],[.68,.078,C.white],
    [.79,.079,glaze],[.93,.081,brass],[1,.082,C.cream],[1,.073,C.white],[.84,.071,0xbd5529],[.84,0,brass],
  ],20)
  b.pipe(.014,glaze,[0,.054,.073],[0,.047,.123],[0,.016,.14],[0,-.035,.137],[0,-.062,.073])
  b.rod([.021,.061,-.011],[.021,.065,-.011],.038,C.lemon,10)
  b.rod([.021,.065,-.011],[.021,.066,-.011],.03,brass,10)
  for(const s of [-1,1]) {
    b.ball([s*.074,-.021,.005],[.004,.021,.021],C.white,8)
    b.ball([s*.079,-.016,.006],[.002,.011,.011],butter,8)
  }
}

export function parcel(b:Art) {
  b.box(0,0,0,.387,.234,.294,birch,.016,0xcc8547)
  b.box(.056,0,0,.061,.237,.298,C.cream,.003,0xeec581)
  b.box(0,.119,0,.372,.005,.012,C.oak)
  b.box(-.081,.024,.149,.142,.091,.004,C.white)
  for(let i=0;i<9;i++) b.box(-.136+i*.013,.016,.152,.004+(i%3)*.002,.041,.003,C.ink)
  b.box(-.104,.049,.152,.075,.008,.003,C.teal)
  for(const x of [.119,.152]) {
    b.box(x,.001,.149,.006,.053,.004,C.cocoa)
    b.face([[x-.015,.022],[x+.015,.022],[x,.038]],.15,.006,C.cocoa)
  }
  b.box(.135,-.03,.149,.063,.006,.004,C.cocoa)
  b.pipe(.008,C.cocoa,[-.116,.119,0],[-.071,.228,0],[.071,.228,0],[.116,.119,0])
  b.rod([-.069,.228,0],[.069,.228,0],.015,C.teal)
}

export function form(b:Art) {
  b.face([[-.149,-.201],[.149,-.201],[.162,-.188],[.162,.188],[.149,.201],
    [-.149,.201],[-.162,.188],[-.162,-.188]],0,.019,C.teal,C.slate)
  b.box(0,0,.011,.285,.357,.005,C.white)
  b.box(0,.164,.022,.143,.046,.02,C.steel,.008)
  b.box(0,.162,.033,.098,.023,.006,C.silver)
  b.box(-.072,.102,.016,.107,.019,.003,C.teal)
  for(let i=0;i<4;i++) b.box(-.025,.068-.025*i,.016,.199-(i%2)*.048,.006,.003,C.steel)
  b.box(0,-.089,.015,.248,.097,.002,0xffe2b9)
  b.box(0,-.119,.017,.216,.004,.001,C.coral)
  b.rod([.097,.092,.014],[.097,.092,.018],.021,C.coral,8)
  b.pipe(.004,C.white,[.085,.092,.021],[.094,.084,.021],[.11,.103,.021])
}

export function pen(b:Art) {
  b.rod([0,0,0],[.007,-.007,.028],.002,C.gold,8,.011)
  b.rod([.007,-.007,.028],[.043,-.043,.172],.011,C.ink)
  b.rod([.03,-.03,.12],[.032,-.032,.128],.012,C.gold,8)
  b.rod([.042,-.042,.168],[.045,-.045,.18],.012,C.coral,8)
  b.rod([.05,-.043,.167],[.039,-.029,.113],.003,C.gold,6)
}

export const postX=.756,postY=1.73,postZ=-.175
export function poles(b:Art) {
  for(const s of [-1,1]) {
    const x=postX*s,z=postZ-.095
    b.rod([x,0,z],[x,1.858,z],.042,birch)
    b.rod([x,0,z],[x,.19,z],.104,thyme,10,.06)
    b.rod([x,1.62,z],[x,1.844,z],.048,C.teal)
    b.ball([x,1.858,z],[.057,.068,.057],butter,10)
    b.rod([x,postY,z],[x,postY,postZ+.027],.019,C.slate)
    b.rod([x,postY,postZ-.028],[x,postY,postZ+.027],.068,C.teal,14)
    b.rod([x,postY,postZ+.026],[x,postY,postZ+.036],.049,C.gold,14)
    b.rod([x,postY,postZ+.035],[x,postY,postZ+.053],.017,C.slate)
    b.ring([x,1.714,postZ+.016],[x,1.741,postZ+.016],.037,.012,C.cocoa,10)
  }
}

export function knot(b:Art) {
  b.rod([0,-.239,0],[0,.198,0],.014,C.cream,8)
  b.rod([0,-.19,0],[0,.157,0],.019,thyme,8)
  for(const y of [-.191,0,.164]) b.rod([0,y,0],[0,y+.014,0],.022,butter)
  b.ball([0,-.239,0],[.031,.032,.03],C.cocoa,8)
}

export function drying(b:Art,i:number) {
  const peg=(x:number)=>{
    b.box(x,0,.018,.023,.076,.028,birch,.005,C.oak)
    b.box(x,-.003,.019,.027,.011,.032,C.gold,.004)
  }
  if(i===0) {
    b.box(0,-.203,0,.36,.437,.018,0xfa9775,.004,C.coral)
    for(const y of [-.072,-.331,-.369]) b.box(0,y,0,.361,.021,.02,C.cream)
    daisy(b,[0,-.198,.014],.073,butter)
    peg(-.137)
    peg(.137)
  } else {
    const dye=i<0?0x49bfb3:0x709bda
    b.face([[-.101,.011],[.089,.011],[.091,-.204],[.148,-.243],[.146,-.311],
      [-.035,-.311],[-.092,-.275]],0,.016,dye,C.teal)
    b.box(-.004,-.035,0,.195,.021,.019,C.white)
    b.box(-.004,-.069,0,.195,.013,.019,butter)
    b.box(.123,-.278,0,.052,.068,.019,C.white)
    peg(0)
  }
}

export function parkBench(b:Art) {
  for(let n=0;n<4;n++) b.box(0,.414,.19-n*.124,1.86,.044,.114,n%2?birch:C.maple,.016,C.oak)
  for(const side of [-1,1]) {
    const x=side*.748
    b.box(x,.365,.018,.09,.058,.477,thyme,.012)
    for(const z of [-.159,.18]) {
      b.rod([x,0,z],[x,.36,z],.038,C.teal,8)
      b.box(x,.024,z,.108,.048,.116,thyme,.022)
    }
    b.rod([x,.35,-.192],[x,1.027,-.338],.03,C.teal)
    for(let n=0;n<3;n++) {
      const y=.692+n*.128,z=-.216-n*.028
      b.box(0,y,z,1.87,.114,.046,n===1?C.maple:birch,.016,C.oak)
      b.rod([x,y,z+.02],[x,y,z+.03],.013,brass)
    }
    b.box(x,.14,.015,.05,.042,.34,thyme,.004)
  }
  b.box(0,.268,-.167,1.51,.055,.042,C.teal,.009)
}

export const panels=10, span=.116, border=.371
export function patch(b:Art,i:number) {
  const hem=i===0||i===panels-1
  b.box(0,0,0,span+.003,.016,border*2,hem?C.teal:C.cream,0,thyme)
  for(const side of [-1,1]) {
    b.box(0,0,side*(border-.022),span+.002,.02,.044,thyme)
    b.box(0,0,side*(border-.045),span+.002,.021,.012,C.lemon)
    if(hem) b.box(side*.036,0,0,.008,.02,.65,C.white)
  }
  if(!hem) for(let j=0;j<5;j++) {
    const z=(j-2)*.125, color=[0xee7761,0xffc24e,0x4eb1a2,0x97d6bf][(i+j)%4]
    b.box(0,0,z,.108,.019,.117,color,.01)
    if((i+j)%2===0) b.box(0,0,z,.05,.021,.05,C.cream,.023)
  }
}

export function jingle(b:Art,dye:number) {
  // The origin is the hand socket. Positive local Y leads up to the wrist.
  b.ring([0,.078,0],[0,.119,0],.052,.018,dye,10)
  b.ring([0,.101,0],[0,.109,0],.053,.008,C.cream,10)
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2, x=.058*Math.cos(a),z=.058*Math.sin(a)
    b.ball([x,.097,z],[.014,.017,.014],C.gold,8)
    b.ball([x,.083,z],[.008,.006,.008],brass,6)
  }
}

export function suitcase(b:Art) {
  b.box(0,.322,0,.356,.516,.221,0xf69957,.05,C.coral)
  b.box(0,.322,0,.362,.526,.052,brass,.016)
  for(const x of [-.091,.091]) {
    b.box(x,.322,0,.031,.523,.227,C.cocoa,.008)
    b.box(x,.428,.119,.046,.056,.012,C.gold,.004)
    b.box(x,.428,.126,.029,.033,.006,C.oak)
    b.rod([x,.56,-.04],[x,.91,-.04],.014,C.silver)
  }
  b.rod([-.105,.91,-.04],[.105,.91,-.04],.024,C.cocoa)
  daisy(b,[0,.237,.116],.057,C.cream)
  for(const x of [-.119,.119]) for(const z of [-.072,.072]) {
    b.rod([x,.039,z-.02],[x,.039,z+.02],.039,C.ink,12)
    b.rod([x,.039,z+.019],[x,.039,z+.024],.018,C.gold,10)
  }
}

export function stop(b:Art) {
  b.rod([0,0,0],[0,1.872,0],.033,thyme)
  b.rod([0,0,0],[0,.088,0],.138,C.slate,10,.102)
  b.rod([0,.085,0],[0,.27,0],.071,C.teal,10,.041)
  b.rod([0,1.762,-.046],[0,1.762,.047],.197,C.teal,24)
  b.rod([0,1.762,.046],[0,1.762,.052],.171,butter,24)
  b.box(0,1.77,.055,.19,.173,.012,C.ink)
  b.box(0,1.79,.065,.155,.069,.011,C.sky)
  b.box(0,1.79,.071,.011,.071,.006,C.ink)
  for(const x of [-.063,.063]) {
    b.box(x,1.681,.06,.031,.04,.014,C.ink)
    b.rod([x,1.722,.063],[x,1.722,.07],.015,C.cream)
  }
  b.box(0,1.272,.012,.184,.311,.044,C.cream,.012,C.teal)
  for(let i=0;i<5;i++) b.box(-.009,1.37-i*.048,.039,.12-(i%2)*.039,.015,.007,i?thyme:C.coral)
}
