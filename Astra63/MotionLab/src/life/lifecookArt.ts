import { C, bench, type Art } from './art'

const copper=0xd06a36, toast=0xc87532, butter=0xffce77, porcelain=0xfff5d6
const carrot=0xf07a24, zucchini=0x4c9448, berry=0x47477b

function disk(b:Art,x:number,y:number,z:number,r:number,h:number,color:number,n=14) {
  b.rod([x,y,z],[x,y+h,z],r,color,n)
}

function plate(b:Art,x:number,y:number,z:number,size:number) {
  b.lathe([x,y,z],[x,y+.038,z],[
    [0,0,C.teal],[0,.55*size,C.teal],[.16,.6*size,porcelain],[.7,.97*size,porcelain],
    [.9,size,C.teal],[1,size,C.teal],[1,.925*size,porcelain],[.46,.72*size,porcelain],[.46,0,porcelain],
  ],22)
}

export function skillet(b:Art) {
  b.lathe([0,0,-.102],[0,0,.143],[
    [0,0,C.ink],[0,.019,C.ink],[.025,.026,C.gold],[.09,.026,C.cocoa],
    [.64,.021,C.cocoa],[.69,.024,C.gold],[.76,.024,C.ink],[1,.019,C.ink],[1,0,C.ink],
  ],10)
  b.lathe([0,-.047,.29],[0,.019,.29],[
    [0,0,C.ink],[0,.131,C.ink],[.115,.152,copper],[.24,.161,copper],
    [.87,.187,C.ink],[1,.187,C.steel],[1,.175,C.ink],[.26,.151,C.ink],[.26,0,C.ink],
  ],26)
  for(const x of [-.014,.014]) b.ball([x,-.012,.13],[.007,.007,.007],C.steel,6)
}

export function pancake(b:Art) {
  b.lathe([0,-.014,0],[0,.014,0],[
    [0,0,toast],[0,.109,toast],[.12,.125,butter],[.36,.128,butter],[.67,.126,butter],
    [.9,.119,C.gold],[1,.103,0xd78b40],[1,0,toast],
  ],24)
  // A paler mottled side and a dark toasted side make the half flip legible.
  for(let i=0;i<7;i++){
    const x=.079*Math.cos(2.4*i), z=.061*Math.sin(2.4*i)
    disk(b,x,.013,z,.011+.004*(i%3),.002,0xe8994d,8)
    disk(b,z,-.015,x,.015-.003*(i%2),.002,0xa95b2a,8)
  }
}

export function breakfast(b:Art) {
  plate(b,0,.034,.056,.165)
  for(let i=0;i<3;i++) {
    disk(b,0,.052+.024*i,.056,.108,.022,butter,18)
    disk(b,0,.070+.024*i,.056,.108,.006,toast,18)
  }
  disk(b,0,.124,.056,.082,.003,0x9f4b21)
  b.box(.017,.138,.043,.055,.022,.043,C.lemon,.007)
  for(let i=0;i<5;i++) {
    const a=i*.44-.2
    b.ball([-.117*Math.cos(a),.086,.056+.117*Math.sin(a)],[.021,.019,.021],berry,7)
  }
  b.ball([.092,.083,.128],[.028,.03,.026],C.red,8)
  b.ball([.092,.11,.128],[.023,.007,.021],C.leaf,6)
}

export function block(b:Art) {
  bench(b,.864,.474,.935,.401,.012,C.teal)
  b.box(-.044,.885,.473,.683,.042,.318,0xeab37b,.025,C.oak)
  for(const x of [-.343,.26]) b.box(x,.906,.473,.009,.002,.31,0xd58c51,.001)
  // A thumb notch and the two stripes distinguish the chopping block from the worktop.
  disk(b,-.342,.907,.588,.018,.001,C.cocoa,12)
  b.lathe([.376,.865,.523],[.376,.982,.523],[
    [0,0,C.teal],[0,.056,C.teal],[.2,.062,C.teal],[.91,.087,C.mint],
    [1,.087,C.cream],[1,.079,C.teal],[.32,.05,C.teal],[.32,0,C.teal],
  ])
  for(let i=0;i<4;i++){
    const a=i*2.35, x=.376+.036*Math.cos(a), z=.523+.034*Math.sin(a)
    b.ball([x,.984,z],[.037,.036,.036],i===3?C.coral:C.red,8)
    b.ball([x,1.015,z],[.021,.009,.02],C.green,6)
  }
}

export function carrotTop(b:Art) {
  b.lathe([-.025,.944,.471],[.206,.946,.471],[
    [0,0,carrot],[0,.036,carrot],[.5,.043,carrot],[.81,.045,carrot],
    [.95,.039,carrot],[1,.019,carrot],[1,0,carrot],
  ])
  for(let i=-1;i<=1;i++){
    b.rod([.194,.946,.471],[.306,.985+i*.022,.47+i*.046],.006,C.green,6,.015)
    b.ball([.3,.983+i*.022,.47+i*.046],[.047,.017,.024],i===0?C.leaf:C.green,7)
  }
}

export function slice(b:Art,r:number) {
  b.rod([-.018,0,0],[.018,0,0],r,carrot,12)
  b.rod([-.019,0,0],[.019,0,0],r*.63,0xffad45,10)
}

export function chefKnife(b:Art) {
  b.box(0,0,-.01,.041,.046,.173,C.ink,.01,C.cocoa)
  b.box(0,0,.067,.047,.055,.021,C.gold,.006)
  for(const z of [-.065,.038]) b.rod([-.021,0,z],[.021,0,z],.006,C.gold,8)
  b.profile([[.072,.022],[.249,.022],[.296,.008],[.271,-.042],[.242,-.07],[.073,-.07]],
    0,.011,C.steel,C.silver)
  b.profile([[.073,-.081],[.073,-.069],[.239,-.069],[.274,-.044],[.244,-.077],[.222,-.081]],
    0,.012,C.silver)
}

export function bakery(b:Art) {
  bench(b,.814,.481,.888,.438,.025,0xad6341)
  b.box(-.025,.82,.474,.565,.014,.367,0xe7ac75,.026,C.oak)
  for(let i=1;i<=21;i++){
    const a=i*2.4, r=.132+.073*(i%5)/5
    b.ball([-.01+r*Math.cos(a),.828,.468+.74*r*Math.sin(a)],
      [.013+.005*(i%3),.0018,.009+.004*(i%4)],porcelain,6)
  }
  // Pleated open flour sack and folded paper cuff.
  b.lathe([.348,.815,.531],[.348,1.063,.531],[
    [0,0,C.cream],[0,.085,C.cream],[.2,.099,porcelain],[.55,.102,C.cream],
    [.78,.08,porcelain],[.82,.094,porcelain],[1,.1,0xd4a979],[1,.079,0xb77e54],
    [.72,.07,C.cream],[.72,0,C.cream],
  ],9)
  b.ball([.348,1.021,.531],[.078,.033,.078],porcelain,10)
  b.rod([.365,1.019,.503],[.411,1.182,.553],.011,C.oak,8,.017)
  b.box(.348,.933,.632,.119,.083,.006,C.teal,.002)
  b.rod([.348,.9,.637],[.348,.966,.637],.003,C.gold,5)
  for(let i=0;i<3;i++) for(const sign of [-1,1]) {
    b.rod([.348,.916+.016*i,.637],[.348+sign*.023,.929+.016*i,.637],.007,C.lemon,6,.002)
  }
  b.box(-.349,.829,.398,.099,.025,.21,0x467f8d,.008)
  for(const x of [-.38,-.369]) b.box(x,.842,.398,.005,.002,.199,porcelain)
}

export function crock(b:Art) {
  const z=.548
  for(const x of [-1,1]) for(const d of [-1,1]){
    b.rod([x*.205,.015,z+d*.164],[x*.151,.492,z+d*.132],.028,C.ink,8,.036)
    b.rod([x*.205,0,z+d*.164],[x*.201,.033,z+d*.16],.035,copper,8)
  }
  b.lathe([0,.328,z],[0,.689,z],[
    [0,0,C.slate],[0,.161,C.slate],[.19,.212,C.ink],[.31,.214,C.ink],[.34,.215,copper],
    [.45,.215,C.slate],[.81,.182,C.ink],[.87,.219,C.ink],[1,.222,C.ink],[1,0,C.ink],
  ],18)
  for(let i=-2;i<=2;i++){
    const a=i*.28
    b.rod([.208*Math.sin(a),.506,z+.208*Math.cos(a)],
      [.189*Math.sin(a),.588,z+.189*Math.cos(a)],.013,i%2?copper:C.gold,6,.01)
  }
  b.lathe([0,.662,z],[0,1.014,z],[
    [0,0,0x943f2a],[0,.147,0x943f2a],[.13,.196,copper],[.42,.243,copper],
    [.71,.243,copper],[.84,.231,0xa0472c],[.87,.23,copper],[.93,.241,C.gold],
    [1,.245,C.gold],[1,.225,0x843723],[.83,.214,0x843723],[.24,.168,0x843723],[.24,0,C.cocoa],
  ],24)
  for(const s of [-1,1]) {
    b.pipe(.019,C.ink,[s*.219,.929,z-.064],[s*.307,.946,z-.064],
      [s*.307,.946,z+.064],[s*.219,.929,z+.064])
    for(const d of [-1,1]) b.ball([s*.228,.928,z+d*.064],[.024,.028,.027],C.gold,8)
  }
}

export function stew(b:Art) {
  disk(b,0,-.013,0,.22,.013,0xe28539,24)
  for(let i=0;i<15;i++){
    const a=2.4*i, r=.116+.022*(i%4)
    b.ball([r*Math.cos(a),.002,r*Math.sin(a)],[.023,.015,.015],
      [carrot,C.leaf,butter,C.red,zucchini][i%5],7)
  }
}

export function ladle(b:Art) {
  b.ball([0,0,0],[.06,.068,.029],C.oak)
  b.rod([0,.02,0],[0,.576,0],.019,C.maple,9,.023)
  b.rod([0,.519,0],[0,.577,0],.024,C.teal,9)
  b.ball([0,.58,0],[.027,.024,.027],C.teal)
}

export function dining(b:Art) {
  const z=.447, tableZ=.535
  b.lathe([0,0,tableZ],[0,.885,tableZ],[
    [0,0,C.cocoa],[0,.241,C.cocoa],[.04,.237,C.teal],[.071,.178,C.teal],
    [.19,.057,C.teal],[.23,.06,C.gold],[.25,.06,C.teal],[.29,.05,C.teal],
    [.84,.05,C.gold],[.86,.062,C.teal],[.88,.063,C.teal],[1,.178,C.teal],[1,0,C.teal],
  ],14)
  disk(b,0,.87,tableZ,.341,.053,C.oak,22)
  disk(b,0,.92,tableZ,.335,.008,C.maple,22)
  b.box(0,.931,tableZ,.218,.005,.632,0xc75043,.007)
  for(const x of [-.094,.094]) b.box(x,.934,tableZ,.006,.001,.62,porcelain)
  plate(b,0,.936,z,.225)
  // The pepper lands on a broad omelette, with seared tomato and asparagus at the rim.
  b.ball([0,.978,z],[.143,.042,.104],0xffbf43,16)
  for(const s of [-1,1]) {
    b.ball([s*.11,.978,z+.098],[.04,.039,.04],C.red,9)
    b.ball([s*.11,1.012,z+.098],[.022,.009,.023],zucchini,6)
  }
  for(let i=0;i<3;i++){
    const x=.011*(i-1), h=i*.004
    b.rod([-.086+x,.977+h,z-.117],[.076+x,.973+h,z-.121],.012,C.leaf,8)
    b.rod([.076+x,.973+h,z-.121],[.108+x,.973+h,z-.122],.016,C.green,8,.003)
  }
}

export function mill(b:Art) {
  b.lathe([0,0,0],[0,.274,0],[
    [0,0,C.ink],[0,.046,C.ink],[.03,.047,C.gold],[.086,.054,C.cocoa],
    [.15,.051,C.oak],[.2,.043,C.cocoa],[.37,.034,C.oak],[.52,.047,C.oak],
    [.65,.061,C.cocoa],[.75,.063,C.gold],[.79,.058,C.ink],[.82,.054,C.oak],
    [.9,.057,C.oak],[.965,.043,C.gold],[1,.013,C.gold],[1,0,C.gold],
  ])
}

export function crank(b:Art) {
  b.box(-.068,.272,0,.161,.014,.026,C.steel,.007)
  disk(b,0,.261,0,.022,.03,C.gold,10)
  disk(b,-.128,.27,0,.012,.088,C.ink,10)
  b.ball([-.128,.323,0],[.027,.044,.027],C.red,10)
}

export function brazier(b:Art) {
  const z=.549
  for(const s of [-1,1]) {
    for(const d of [-1,1]){
      b.rod([s*.317,.014,z+d*.201],[s*.254,.777,z+d*.116],.026,C.ink,8)
      b.rod([s*.317,0,z+d*.201],[s*.314,.045,z+d*.197],.032,C.slate,8)
    }
    b.rod([s*.297,.235,z-.171],[s*.297,.235,z+.171],.019,C.ink,8)
    b.box(0,.801,z+s*.162,.71,.154,.028,C.red,.005,0xaa392d)
    b.box(0,.882,z+s*.162,.719,.024,.032,C.silver,.007,C.steel)
    b.box(s*.346,.809,z,.024,.164,.347,C.ink,.003,C.slate)
    b.pipe(.014,C.ink,[s*.34,.846,z-.076],[s*.423,.846,z-.076],
      [s*.423,.846,z+.076],[s*.34,.846,z+.076])
    for(let i=-4;i<=4;i++) {
      b.rod([i*.068,.78,z+s*.175],[i*.068,.78,z+s*.179],.014,C.ink,8)
    }
  }
  b.box(0,.728,z,.69,.045,.314,C.slate,.008)
  b.box(0,.812,z,.675,.026,.309,0xff8532,.008)
  for(let i=-4;i<=4;i++) for(let j=-1;j<=1;j++) {
    b.box(.073*i,.823+.005*((i+j)%2),z+.092*j,.061,.045,.079,
      i===j?copper:C.ink,.01,i%2===0?C.red:0x813735)
  }
  b.box(0,.243,z,.596,.032,.26,C.slate,.018)
}

export function skewer(b:Art) {
  b.rod([0,0,-.084],[0,0,.086],.023,C.oak,10,.018)
  b.rod([0,0,.072],[0,0,.098],.022,C.gold,10,.019)
  b.rod([0,0,.085],[0,0,.566],.009,C.steel,7)
  b.rod([0,0,.565],[0,0,.604],.009,C.silver,7,.001)
  for(const z of [.206,.307,.408]) {
    b.box(0,0,z,.099,.086,.068,0xba532b,.014,0xec834d)
    for(const sign of [-1,1]) {
      b.box(.016*sign,.043,z,.008,.003,.043,0x803e28)
      b.box(-.017*sign,-.043,z+.012*sign,.008,.003,.048,C.cocoa)
    }
    b.rod([0,0,z+.036],[0,0,z+.057],.05,z===.307?C.gold:zucchini,9)
    b.rod([0,0,z+.056],[0,0,z+.064],.042,z===.307?C.red:C.leaf,9)
  }
}

export function pot(b:Art) {
  const x=.184
  b.pipe(.019,C.teal,[.103,.051,0],[.02,.075,0],[0,.042,0],[0,-.048,0],
    [.022,-.083,0],[.110,-.083,0])
  b.lathe([x,-.137,0],[x,.074,0],[
    [0,0,C.teal],[0,.068,C.teal],[.076,.073,porcelain],[.23,.111,porcelain],
    [.52,.127,porcelain],[.74,.112,porcelain],[.925,.076,C.gold],
    [.975,.076,C.teal],[1,.079,C.teal],[1,0,C.teal],
  ],20)
  b.ball([x,.076,0],[.082,.027,.082],C.teal,14)
  disk(b,x,.092,0,.018,.018,C.gold,10)
  b.ball([x,.113,0],[.026,.015,.026],C.teal)
  for(let i=0;i<12;i++){
    const a=2*Math.PI*i/12
    b.ball([x+.124*Math.cos(a),-.027,.124*Math.sin(a)],[.012,.018,.012],i%2?C.teal:C.gold,6)
  }
  b.rod([.27,-.064,0],[.333,.023,0],.042,porcelain,12,.029)
  b.rod([.323,.013,0],[.365,.034,0],.032,porcelain,12,.022)
  b.rod([.354,.03,0],[.393,.031,0],.022,C.teal,12,.027)
  b.rod([.393,.031,0],[.394,.031,0],.017,C.ink,12)
}

export function teaCup(b:Art) {
  b.lathe([-.117,-.068,0],[-.117,.067,0],[
    [0,0,C.teal],[0,.049,C.teal],[.09,.051,porcelain],[.33,.069,porcelain],
    [.8,.082,porcelain],[.9,.083,C.teal],[.96,.084,C.gold],[1,.084,C.gold],
    [1,.073,porcelain],[.35,.06,porcelain],[.12,.042,porcelain],[.12,0,porcelain],
  ],18)
  b.pipe(.012,C.teal,[-.051,.031,0],[.012,.036,0],[.019,.004,0],
    [.007,-.036,0],[-.061,-.034,0])
  for(const s of [-1,1]) {
    b.ball([-.117,0,s*.075],[.023,.018,.006],C.teal,8)
    b.ball([-.117,0,s*.081],[.008,.008,.003],C.gold,7)
  }
}

export function soupBowl(b:Art) {
  b.lathe([0,0,0],[0,.121,0],[
    [0,0,C.teal],[0,.063,C.teal],[.12,.065,C.teal],[.29,.096,C.teal],
    [.87,.127,C.teal],[.94,.128,C.gold],[1,.127,C.gold],[1,.117,porcelain],
    [.59,.099,porcelain],[.24,.06,porcelain],[.24,0,porcelain],
  ],20)
  disk(b,0,.097,0,.116,.01,0xe27932,20)
  for(let i=0;i<9;i++){
    const a=2.4*i
    b.ball([.084*Math.cos(a),.108,.084*Math.sin(a)],[.012,.004,.008],i%2?butter:C.leaf,6)
  }
}

export function spoon(b:Art) {
  b.rod([-.054,.005,0],[.046,0,0],.017,C.cocoa,10,.012)
  b.rod([.043,0,0],[.121,-.019,0],.009,C.gold,8,.007)
  b.ball([.144,-.019,0],[.043,.013,.031],C.silver,12)
}
