import { C, bench, type Art } from './art'

// The tiny market's brass trim and two-leaf fruit stamp recur on the packaging.
const brass=0xc17b31, apricot=0xff9c31, darkTeal=0x154e57, paper=0xffedca
const edges=[-1,1]
function stamp(b:Art,x:number,y:number,z:number,r:number) {
  b.rod([x,y,z],[x,y,z+.004],r,apricot,16)
  b.ball([x-r*.31,y+r*.96,z+.005],[r*.57,r*.24,.006],C.green,8)
  b.ball([x+r*.28,y+r*1.23,z+.005],[r*.26,r*.39,.006],C.leaf,8)
}

export function bell(b:Art) {
  b.lathe([0,-.19,0],[0,-.051,0],[
    [0,.088,brass],[0,.098,C.gold],[.08,.098,C.lemon],[.14,.084,C.gold],
    [.29,.073,brass],[.34,.072,C.gold],[.72,.055,C.lemon],[.9,.037,C.gold],
    [1,.024,brass],[1,0,brass],[.89,0,brass],[.65,.045,brass],[.25,.06,brass],[0,.088,brass],
  ],20)
  b.rod([0,-.062,0],[0,.078,0],.021,C.cocoa)
  b.ball([0,.079,0],[.034,.03,.034],C.gold)
  b.ring([0,.052,0],[0,.065,0],.026,.008,C.coral)
}

export function marketScale(b:Art) {
  bench(b,.75,0,.56,.42,0,C.red)
  b.box(0,.773,0,.34,.046,.29,C.cocoa,.052)
  b.box(0,.808,0,.316,.04,.276,C.teal,.05)
  b.rod([0,.814,0],[0,.934,0],.119,C.teal,14,.083)
  b.ring([0,.919,0],[0,.941,0],.094,.038,darkTeal)
  // Dials on both sides let the clerk and the customer see the same load.
  for(const s of edges) {
    b.rod([0,.882,s*.078],[0,.882,s*.146],.118,darkTeal,24)
    b.ring([0,.882,s*.145],[0,.882,s*.163],.112,.012,C.gold,24)
    b.rod([0,.882,s*.146],[0,.882,s*.157],.101,paper,24)
    for(let i=-6;i<=6;i++) {
      const a=i*Math.PI/9,x=Math.sin(a),y=Math.cos(a)
      const r=i%3?.078:.065
      b.rod([x*r,.882+y*r,s*.159],[x*.09,.882+y*.09,s*.159],i%3?.002:.004,i>4?C.red:C.slate,6)
    }
    b.box(0,.828,s*.16,.06,.013,.003,C.teal,.001)
  }
}

export function fruitTray(b:Art) {
  b.lathe([0,0,0],[0,.087,0],[
    [0,0,C.oak],[0,.111,C.oak],[.13,.123,C.maple],[.57,.151,C.oak],
    [.68,.156,C.maple],[.84,.166,C.cream],[1,.166,C.oak],[1,.156,C.oak],
    [.18,.117,C.maple],[.18,0,C.maple],
  ],16)
  for(const s of edges)
    b.pipe(.012,C.cocoa,[s*.145,.067,-.063],[s*.202,.088,-.051],
      [s*.202,.088,.051],[s*.145,.067,.063])
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3,x=Math.sin(a)*.097,z=Math.cos(a)*.097
    b.ball([x,.081,z],[.051,.052,.051],i%3===0?C.red:apricot)
    b.ball([x,.131,z],[.024,.009,.013],C.leaf,7)
  }
  b.ball([0,.122,0],[.061,.058,.061],C.gold)
  b.rod([0,.175,0],[.018,.207,0],.006,C.cocoa,7)
  b.ball([-.014,.19,0],[.033,.012,.017],C.green,8)
}

export function pinwheelStick(b:Art) {
  b.rod([0,-.131,0],[0,.346,0],.013,C.maple)
  b.rod([0,-.077,0],[0,.074,0],.02,C.teal)
  b.ball([0,-.133,0],[.02,.02,.02],C.coral)
  b.rod([0,.346,-.012],[0,.346,.055],.027,C.gold)
}

export function pinwheel(b:Art) {
  const shades=[C.red,C.gold,C.mint,C.sky,C.plum]
  const folds=[C.coral,C.lemon,C.teal,C.blue,C.pink]
  for(let i=0;i<5;i++) {
    const c=Math.cos(i*Math.PI*.4),s=Math.sin(i*Math.PI*.4)
    const xy=(x:number,y:number):[number,number]=>[x*c-y*s,x*s+y*c]
    b.face([xy(0,0),xy(.087,-.042),xy(.193,.01),xy(.145,.073),xy(.066,.058)],0,.018,shades[i],folds[i])
    b.face([xy(0,0),xy(.193,.01),xy(.145,.073),xy(.066,.058)],.012,.009,folds[i])
  }
  b.rod([0,0,-.019],[0,0,.024],.049,C.white,14)
  b.ball([0,0,.024],[.034,.034,.021],C.gold)
}

export function parcel(b:Art) {
  b.box(0,0,0,.236,.246,.164,paper,.012,C.maple)
  b.box(0,.075,0,.239,.057,.167,C.teal,.011)
  b.box(0,-.067,0,.238,.022,.166,C.coral,.01)
  b.box(0,.122,0,.057,.006,.165,C.oak,.003)
  stamp(b,0,.066,.085,.028)
  b.box(0,-.009,.084,.185,.079,.005,C.white)
  for(let i=0;i<20;i++) {
    b.box((i-9.5)*.008,-.008,.087,.002+(i%3)*.002,.053+(i%4===0?.012:0),.001,C.ink)
  }
}

export function scanner(b:Art) {
  b.rod([0,-.062,0],[0,.082,0],.025,C.ink,8,.029)
  b.box(0,-.062,0,.07,.024,.066,C.teal,.01)
  b.box(.025,.047,0,.018,.04,.028,C.coral,.005)
  b.box(.008,.103,0,.149,.079,.106,C.teal,.02)
  b.box(.073,.103,0,.038,.081,.109,C.ink,.009)
  b.box(.093,.102,0,.004,.046,.078,C.red)
  b.box(.096,.102,0,.003,.009,.07,C.pink)
  b.box(-.064,.105,0,.012,.048,.076,C.silver,.004)
  b.box(-.07,.105,0,.006,.016,.042,C.mint)
}

export function reader(b:Art) {
  b.box(0,.01,0,.206,.048,.135,C.ink,.019)
  b.box(0,.044,0,.222,.029,.148,C.teal,.02)
  b.box(.045,.061,0,.098,.006,.117,C.ink,.006)
  b.box(.046,.064,0,.083,.004,.098,C.sky,.005)
  b.ring([.046,.066,0],[.046,.067,0],.024,.004,C.white,14)
  for(const z of [-1,0,1]) for(const x of [0,1,2]) {
    const color=x===2&&z!==0?(z>0?C.red:C.mint):C.white
    b.box(-.082+x*.027,.061,.032*z,.021,.008,.022,color,.004)
  }
  b.box(.049,.042,.074,.076,.018,.003,C.ink)
}

export function paymentCard(b:Art) {
  b.face([[-.03,0],[.03,0],[.038,.008],[.038,.104],[.03,.112],[-.03,.112],[-.038,.104],[-.038,.008]],
    0,.006,C.red,C.gold)
  b.box(0,.025,.003,.076,.018,.003,C.cocoa)
  b.box(-.016,.055,.003,.022,.016,.004,C.lemon)
  b.box(.012,.055,.003,.021,.004,.004,C.white)
  b.box(0,.021,-.003,.076,.011,.003,C.gold)
}

export function giftStand(b:Art) {
  b.lathe([0,0,0],[0,.86,0],[
    [0,0,C.cocoa],[0,.226,C.oak],[.024,.226,C.maple],[.035,.194,C.teal],
    [.12,.072,C.teal],[.29,.059,C.gold],[.31,.059,C.teal],[.80,.055,C.gold],
    [.82,.062,C.teal],[.92,.157,C.cocoa],[.932,.29,C.oak],[.965,.29,C.maple],
    [.98,.29,C.gold],[1,.285,C.maple],[1,0,C.maple],
  ],20)
  b.box(0,.875,0,.36,.03,.277,C.red,.009)
  for(const s of edges) {
    b.box(s*.174,.974,0,.012,.173,.277,C.red,.004)
    b.box(0,.974,s*.133,.35,.173,.012,C.red,.004)
    b.box(0,.969,s*.14,.057,.212,.005,C.gold)
    b.box(s*.182,.969,0,.005,.212,.051,C.gold)
  }
  // The small bear's ears just clear the inside of the lid.
  b.ball([0,.958,0],[.078,.07,.065],C.maple)
  for(const s of edges) {
    b.ball([s*.065,1.007,0],[.039,.039,.023],C.oak,8)
    b.ball([s*.065,1.007,.017],[.025,.023,.011],C.coral,8)
    b.ball([s*.029,.969,.054],[.009,.01,.008],C.ink,7)
    b.ball([s*.105,.919,0],[.041,.038,.044],C.maple,8)
  }
  b.ball([0,.94,.054],[.037,.024,.019],C.cream)
  b.ball([0,.948,.071],[.011,.008,.006],C.cocoa,8)
}

export function giftLid(b:Art) {
  b.box(0,.017,0,.378,.024,.299,C.coral,.012,C.red)
  for(const s of edges) {
    b.box(0,-.011,s*.145,.37,.035,.009,C.coral,.003)
    b.box(s*.185,-.011,0,.009,.035,.285,C.coral,.003)
    b.box(0,0,s*.15,.058,.058,.004,C.gold)
    b.box(s*.19,0,0,.004,.058,.051,C.gold)
  }
  b.box(0,.03,0,.376,.006,.051,C.gold)
  b.box(0,.03,0,.057,.006,.299,C.gold)
  b.ball([0,.061,0],[.037,.034,.036],C.lemon)
}

export const bowLoop=(s:number)=>(b:Art)=>{
  b.face([[0,0],[s*.074,-.006],[s*.108,.009],[s*.108,.031],[s*.083,.046],[s*.034,.034]],
    0,.044,C.gold,C.lemon)
  b.face([[s*.024,.01],[s*.083,.003],[s*.098,.013],[s*.09,.031],[s*.067,.034]],
    .023,.003,brass)
}

export function shoppingBag(b:Art) {
  b.box(0,-.447,0,.31,.028,.21,darkTeal,.013)
  for(const s of edges) {
    b.box(s*.151,-.314,0,.013,.264,.207,C.teal,.005)
    b.box(0,-.314,s*.099,.299,.264,.012,C.teal,.004)
    b.box(0,-.19,s*.102,.307,.025,.014,C.mint,.004)
    b.box(s*.153,-.19,0,.014,.025,.213,C.mint,.004)
    b.pipe(.013,C.cream,[-.124,-.192,s*.101],[-.112,-.041,s*.071],[-.081,0,s*.066],
      [.081,0,s*.066],[.112,-.041,s*.071],[.124,-.192,s*.101])
    for(const x of [-.124,.124]) b.ball([x,-.193,s*.109],[.014,.014,.008],C.gold,8)
  }
  b.rod([0,-.325,.103],[0,-.325,.108],.089,paper,16)
  stamp(b,0,-.337,.11,.052)
  b.rod([-.054,-.247,0],[-.102,-.089,-.016],.042,C.maple,10,.039)
  b.ball([-.102,-.089,-.016],[.039,.044,.039],C.maple)
  for(let i=0;i<3;i++) b.ball([-.092+i*.009,-.101-i*.029,.021],[.022,.007,.004],C.cream,7)
  for(let i=0;i<4;i++) {
    const x=.033+i*.025
    b.rod([.064,-.217,0],[x,-.103-.022*(i%2),-.006],.011,i%2?C.leaf:C.green,8,.019)
    b.ball([x,-.118-.022*(i%2),-.005],[.019,.041,.02],i%2?C.leaf:C.green,8)
  }
}

export function signFrame(b:Art) {
  for(const s of edges) {
    const x=s*.305
    b.box(x,-1.142,0,.109,.056,.378,C.cocoa,.031)
    b.box(x,-.447,0,.054,1.342,.059,C.oak,.01)
    b.box(x,-1.054,0,.064,.134,.064,C.teal,.011)
    b.box(x,0,0,.064,.114,.066,C.teal,.009)
    b.ball([x,.259,0],[.048,.048,.048],C.gold)
  }
  b.box(0,.226,0,.665,.047,.053,C.maple,.012)
  b.box(0,-.811,0,.601,.044,.042,C.oak,.009)
  b.rod([-.414,0,0],[.35,0,0],.017,C.ink)
}

export function signBoard(b:Art) {
  const night=0x334074
  b.box(0,0,0,.523,.319,.048,C.teal,.014)
  b.box(0,0,.024,.483,.282,.009,paper,.004)
  b.box(0,0,-.024,.483,.282,.009,night,.004)
  b.rod([0,0,.028],[0,0,.039],.071,apricot,20)
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5,x=Math.cos(a),y=Math.sin(a)
    b.rod([x*.084,y*.084,.032],[x*.116,y*.116,.032],.009,C.gold,7)
  }
  b.rod([0,0,-.029],[0,0,-.038],.104,C.lemon,22)
  b.rod([.041,-.029,-.038],[.041,-.029,-.041],.089,night,22)
  for(const [x,y,r] of [[-.164,-.043,.029],[.149,.057,.028],[.092,-.065,.017],[-.142,.081,.015]]) {
    b.face([[x-r,y],[x,y-r*1.45],[x+r,y],[x,y+r*1.45]],-.033,.01,C.white)
  }
  b.rod([-.374,0,0],[-.374,.121,0],.018,C.gold,10)
  b.rod([-.355,.121,0],[-.472,.121,0],.024,C.cocoa,10)
  b.ball([-.467,.121,0],[.027,.027,.027],C.gold)
}
