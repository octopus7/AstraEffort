import type { V } from '../types'
import { wave } from '../pose'
import { C, type Art } from './art'

const signs=[-1,1]
type XY=[number,number]
function diamond(b:Art,x:number,y:number,z:number,w:number,h:number,color:number) {
  b.face([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],z,.002,color)
}

export function guitar(b:Art) {
  const chestnut=0x823831, edge=0x58322e, spruce=0xef9e44
  const top:XY[]=[[-.26,0],[-.251,.077],[-.219,.146],[-.165,.192],[-.103,.212],[-.033,.21],
    [.014,.185],[.054,.15],[.085,.14],[.117,.147],[.16,.162],[.196,.159],[.234,.135],
    [.257,.093],[.265,.038]]
  const body:XY[]=[...top,...top.slice(1).reverse().map(([x,y]):XY=>[x,-y])]
  b.face(body,0,.091,chestnut,edge)
  b.face(body,.046,.009,C.cream)
  b.face(body.map(([x,y])=>[x*.975,y*.969]),.052,.006,spruce,chestnut)
  b.face([[.009,-.067],[.073,-.03],[.179,-.041],[.173,-.086],[.12,-.11],[.043,-.114]],.056,.004,chestnut)
  for(const [i,r] of [.082,.077,.072,.069,.062].entries()) {
    b.rod([.034,0,.055+i*.001],[.034,0,.056+i*.001],r,[chestnut,C.cream,chestnut,C.cream,0x291d25][i],24)
  }
  b.box(-.133,0,.064,.036,.146,.016,edge,.004)
  b.box(-.125,0,.073,.006,.085,.004,C.white)
  b.box(.439,0,.027,.426,.066,.056,chestnut,.009)
  b.box(.389,0,.058,.504,.07,.011,edge,.004)
  b.face([[.624,-.035],[.664,-.05],[.762,-.043],[.778,0],[.762,.043],[.664,.05],[.624,.035]],.027,.041,chestnut,edge)
  for(let i=0;i<15;i++) {
    const x=.624-.04*i+.00064*i*i
    b.box(x,0,.065,i?.003:.01,.069,.005,i?C.maple:C.white)
    if([3,5,7,9,12].includes(i)) diamond(b,x+.014,0,.067,.004,.008,C.cream)
  }
  for(const s of signs) for(let i=0;i<3;i++){
    const x=.669+.033*i
    b.rod([x,s*.031,.028],[x,s*.06,.028],.005,C.steel,6)
    b.ball([x,s*.063,.028],[.012,.007,.009],C.cream,6)
    b.rod([x,s*.025,.043],[x,s*.025,.061],.007,C.gold,8)
    b.rod([-.136,s*(.005+.011*i),.077],[.638,s*(.004+.009*i),.069],.00145,C.white,5)
  }
}

export function easel(b:Art) {
  // Vanishing point and tree silhouettes are cut-paper shapes on the linen.
  for(const s of signs) b.rod([.324*s,-1.318,-.034],[.119*s,.309,-.074],.026,C.oak,8)
  b.rod([0,-1.2388,-.591],[0,.3,-.076],.029,C.oak,8)
  b.box(0,-.335,-.019,.782,.061,.167,C.maple,.013,C.oak)
  b.box(0,.021,-.079,.066,.994,.05,C.maple,.005)
  b.box(0,.333,-.022,.17,.045,.127,C.maple,.009,C.oak)
  b.rod([0,.333,.035],[0,.333,.054],.013,C.gold,9)
  b.box(0,0,-.017,.686,.612,.051,C.white,.01,C.cream)
  const bands=[0x417b86,0x77c4c7,0xefa485,0xff986c,0xea7c79,0x9c7baa,0x556d9c]
  for(let i=0;i<7;i++) b.box(0,-.237+.079*i,.01,.621,.08,.004,bands[i])
  b.rod([.057,.046,.012],[.057,.046,.014],.103,0xffdf91,24)
  b.face([[-.311,-.021],[-.311,.089],[-.254,.117],[-.178,.059],[-.11,.082],[-.003,.013],
    [.074,-.006],[.181,.059],[.22,.053],[.311,.138],[.311,-.021]],.015,.002,0x74566e)
  b.face([[-.311,-.279],[-.311,-.066],[-.219,-.102],[-.146,-.153],[-.023,-.217],
    [.107,-.196],[.226,-.116],[.311,-.072],[.311,-.279]],.016,.003,0x204c57)
  for(const s of signs) for(let i=0;i<3;i++) {
    const x=s*(.279-i*.056), y=-.142-i*.026, h=.191-.039*i
    b.face([[x-.04,y],[x,y+h],[x+.042,y]],.019,.002,0x18404d)
  }
  for(let i=0;i<3;i++) b.box(.06,-.094-.032*i,.019,.111-i*.026,.012,.002,C.cream)
  for(let i=0;i<2;i++) b.box(-.125-.06*i,.179-.02*i,.014,.12-.046*i,.009,.003,0xffb599)
  // A little unpainted linen and the two ends of the easel's shelf.
  b.box(-.206,-.293,.012,.046,.006,.003,C.cocoa)
}

export function palette(b:Art) {
  b.ball([0,0,0],[.207,.019,.142],C.maple,16)
  const colors=[C.lemon,C.coral,C.red,C.white,C.mint,C.blue,C.plum]
  for(const [i,c] of colors.entries()) {
    const f=-.169+i*.087
    b.ball([.144*wave(f),.016,.094*wave(f,.25)-.021],[.024,.011,.022],c,8)
  }
  b.ball([-.034,.018,-.043],[.052,.009,.027],0xffbd70)
  b.ball([.103,.017,-.044],[.038,.006,.028],C.cocoa)
}

export function brush(b:Art) {
  b.lathe([0,0,0],[0,0,.305],[
    [0,0,C.lemon],[.03,.018,C.lemon],[.09,.019,C.cream],[.143,.016,C.silver],
    [.237,.012,C.teal],[.79,.011,C.teal],[.95,.007,C.gold],[1,0,C.gold],
  ],9)
}

export function camera(b:Art) {
  b.box(0,-.002,0,.251,.138,.099,0x26676c,.018)
  b.box(0,.049,0,.253,.035,.102,C.silver,.012)
  b.box(0,-.062,0,.253,.017,.101,C.ink,.012)
  b.box(-.101,0,.024,.052,.133,.097,C.ink,.014)
  b.box(0,.074,0,.088,.042,.085,C.ink,.006)
  b.box(0,.076,.044,.068,.029,.004,C.white)
  b.box(-.008,.045,-.052,.045,.029,.026,C.ink,.002)
  b.box(.021,-.011,-.051,.137,.075,.007,C.ink,.002)
  b.box(.021,-.011,-.056,.119,.058,.006,0x7fb3ba)
  b.rod([-.098,.064,.017],[-.098,.08,.017],.021,C.red)
  b.rod([.084,.056,0],[.084,.078,0],.023,C.slate)
  b.rod([.082,.024,.046],[.082,.024,.053],.013,C.gold)
  b.lathe([0,0,.048],[0,0,.122],[[0,0,C.ink],[0,.079,C.steel],[.16,.079,C.ink],
    [.16,.07,C.ink],[.9,.068,C.slate],[1,.064,C.slate],[1,0,C.slate]],18)
}

export function focusRing(b:Art) {
  b.lathe([0,0,-.044],[0,0,.045],[[0,0,C.ink],[0,.061,C.ink],[.55,.064,C.ink],
    [.57,.069,C.gold],[.64,.069,C.ink],[.96,.069,C.steel],[1,.068,C.ink],[1,.059,C.ink],
    [.94,.056,0x315984],[.94,0,0x315984]],18)
  for(let i=0;i<14;i++) b.rod([.068*wave(i/14),.068*wave(i/14,.25),.017],
    [.068*wave(i/14),.068*wave(i/14,.25),.036],.003,C.slate,6)
  b.rod([0,0,.039],[0,0,.041],.036,0x1b344c,16)
  b.ball([-.023,.025,.043],[.017,.009,.003],C.sky)
  b.ball([.009,-.016,.044],[.006,.006,.004],C.white,8)
}

export function glint(b:Art) {
  const points:XY[]=Array.from({length:16},(_,i)=>{
    const r=i%2?.021:(i%4?.045:.063)
    return [r*wave(i/16),r*wave(i/16,.25)]
  })
  b.face(points,0,.002,0xffefa9)
  diamond(b,0,0,.002,.026,.052,C.white)
}

export function chair(b:Art) {
  b.box(0,.347,-.026,.544,.065,.457,C.oak,.041)
  b.box(0,.407,-.026,.51,.074,.423,0x4ca4a1,.061)
  b.box(0,.381,-.026,.514,.009,.427,0x91dbbb,.061)
  for(const s of signs) {
    for(const d of signs) b.rod([s*.237,.0044,d*.216-.022],[s*.201,.337,d*.172-.022],.026,C.oak,8,.036)
    b.rod([s*.21,.343,-.202],[s*.21,1.021,-.284],.032,C.oak,8)
    b.rod([s*.212,.342,.161],[s*.24,.632,.169],.022,C.maple,8)
    b.box(s*.24,.634,-.026,.059,.046,.464,C.oak,.022)
  }
  b.box(0,.852,-.256,.436,.319,.071,C.teal,.029)
  for(let i=-2;i<3;i++) b.box(i*.079,.858,-.211,.061,.281,.036,0x499e99,.013)
  b.box(0,1.014,-.267,.517,.055,.099,C.maple,.021,C.oak)
}

function print(b:Art,s:number,z:number) {
  b.box(.091*s,.083,z,.094,.01,.001,C.coral)
  for(let i=0;i<8;i++) {
    const w=i===7?.082:.127+.012*wave(i*.31)
    b.box(.089*s,.057-.016*i,z,w,.004,.001,C.slate)
  }
  diamond(b,.091*s,-.092,z,.009,.009,C.gold)
}

export function book(b:Art) {
  const cloth=0x345396
  for(const s of signs) {
    b.box(.1*s,0,.019,.199,.286,.009,cloth,.003)
    b.box(.097*s,0,0,.187,.271,.032,C.cream,.003)
    b.box(.097*s,0,-.016,.187,.271,.004,C.white,.001)
    print(b,s,-.0185)
    for(const i of signs) b.box(.1*s,.119*i,.024,.159,.005,.002,C.gold)
    diamond(b,.101*s,0,.025,.072,.098,0x5086b8)
    diamond(b,.101*s,0,.0265,.037,.058,C.gold)
    diamond(b,.101*s,0,.028,.019,.035,C.cream)
  }
  b.rod([0,-.147,.009],[0,.147,.009],.023,0x263964,10)
  b.box(.025,-.142,-.006,.019,.098,.003,C.red)
}

export function page(b:Art) {
  b.box(-.095,0,0,.19,.269,.003,C.white,.001)
  for(const s of signs) print(b,-1,s*.0021)
}

export function wheelStand(b:Art) {
  // A low three-leg stool, slip tray and weighted wheel base.
  b.rod([0,.354,0],[0,.398,0],.213,C.oak,18)
  b.rod([0,.396,0],[0,.405,0],.202,C.maple,18)
  for(let i=0;i<3;i++) {
    const x=wave(i/3), z=-wave(i/3,.25)
    b.rod([.188*x,.006,.188*z],[.139*x,.363,.139*z],.026,C.oak,8,.035)
  }
  b.lathe([0,0,.462],[0,.522,.462],[[0,0,C.ink],[0,.211,C.teal],[.054,.225,C.teal],
    [.102,.211,C.cream],[.12,.172,C.teal],[.768,.151,C.teal],[.806,.181,C.cream],
    [.842,.191,C.silver],[.861,.245,C.steel],[.97,.255,C.silver],[.97,.244,C.steel],
    [.882,.235,C.slate],[.882,0,C.slate]],20)
  b.rod([0,.444,.462],[0,.511,.462],.087,C.steel,12)
  b.box(0,.205,.635,.135,.073,.024,0x225757,.011)
  b.rod([-.029,.205,.642],[-.029,.205,.656],.018,C.coral,10)
  b.rod([.033,.205,.642],[.033,.205,.656],.018,C.mint,10)
}

export function wheel(b:Art) {
  const clay=0xc5724f, slip=0xdf9670
  b.rod([0,-.047,0],[0,0,0],.206,C.steel,20)
  b.rod([0,-.009,0],[0,.002,0],.207,C.silver,20)
  for(let i=0;i<8;i++) b.rod([.157*wave(i/8),.002,.157*wave(i/8,.25)],
    [.198*wave(i/8),.002,.198*wave(i/8,.25)],.005,i===1?C.gold:C.steel,6)
  b.lathe([0,0,0],[0,.164,0],[
    [0,0,clay],[0,.069,clay],[.067,.079,slip],[.102,.079,clay],[.181,.094,clay],
    [.341,.113,slip],[.403,.118,clay],[.49,.119,clay],[.58,.114,slip],[.608,.112,clay],
    [.78,.094,clay],[.94,.074,slip],[1,.07,clay],[1,.06,clay],[.81,.06,clay],[.74,0,clay],
  ],22)
}

export function vaseNeck(b:Art) {
  const clay=0xc5724f, slip=0xdf9670
  b.lathe([0,-.146,0],[0,.006,0],[
    [0,0,clay],[0,.065,clay],[.65,.065,slip],[.67,.065,clay],[.84,.065,slip],
    [.93,.076,slip],[.98,.077,slip],[1,.071,slip],[1,.062,clay],[.97,.057,clay],
    [.89,.055,0x8e4432],[.72,.055,0x874636],[.7,0,clay],
  ],22)
}

export function rod(b:Art) {
  b.lathe([0,-.326,0],[0,.793,0],[
    [0,0,C.ink],[0,.028,C.gold],[.018,.028,C.cocoa],[.021,.024,C.maple],[.205,.022,C.ink],
    [.24,.02,C.gold],[.251,.023,C.cocoa],[.34,.021,C.gold],[.349,.02,C.teal],
    [.698,.011,C.gold],[.71,.011,C.teal],[.932,.006,C.coral],[1,.005,C.coral],[1,0,C.coral],
  ],10)
  b.rod([0,-.076,0],[0,-.102,.076],.013,C.ink,9)
  b.rod([-.044,-.097,.077],[.044,-.097,.077],.052,C.slate,12)
  for(const s of signs) {
    b.rod([.036*s,-.097,.077],[.048*s,-.097,.077],.057,C.gold,14)
    b.rod([.048*s,-.097,.077],[.055*s,-.097,.077],.034,C.teal,12)
    b.rod([.055*s,-.097,.077],[.059*s,-.097,.077],.011,C.silver,10)
  }
  b.rod([-.058,-.097,.077],[-.062,-.138,.106],.006,C.silver,6)
  b.rod([-.063,-.138,.106],[-.094,-.138,.106],.009,C.ink,8)
  b.pipe(.0015,C.white,[0,-.062,.124],[0,.203,.038],[0,.523,.03],[0,.788,.021])
  for(const y of [.203,.523,.788]) {
    const z=.044-.03*y
    b.rod([0,y,0],[0,y,z-.006],.003,C.steel,6)
    b.ring([0,y-.004,z],[0,y+.004,z],.012,.004,C.gold,8)
  }
}

export function bobber(b:Art) {
  b.lathe([0,-.05,0],[0,.099,0],[
    [0,0,C.red],[0,.005,C.red],[.264,.005,C.red],[.295,.015,C.red],[.441,.037,C.red],
    [.593,.041,C.white],[.665,.04,C.white],[.765,.033,C.red],[.832,.02,C.red],[1,0,C.red],
  ],12)
}

function yarn(b:Art,x:number,y:number,z:number,color:number,dark:number) {
  b.ball([x,y,z],[.087,.091,.085],color,12)
  for(let i=-1;i<=1;i++){
    const dx=.018*i
    b.pipe(.004,dark,[x-.07+dx,y+.041,z+.018],[x-.046+dx,y+.058,z+.046],
      [x+.039+dx,y-.018,z+.077],[x+.046+dx,y-.054,z+.049])
  }
}

export const coralBall:V=[.562,.178,.469]
export function basket(b:Art) {
  b.ball([0,.085,.011],[.37,.085,.29],0x425381,18)
  b.ring([0,.066,.013],[0,.091,.013],.246,.012,0x709abe)
  b.box(0,.039,.013,.505,.074,.388,0x425381,.132)
  const x=.627,z=.446
  b.lathe([x,0,z],[x,.184,z],[
    [0,0,C.oak],[0,.127,C.oak],[.15,.132,C.maple],[.231,.137,C.oak],[.28,.139,C.maple],
    [.721,.161,C.oak],[.76,.162,C.maple],[.86,.171,C.oak],[.952,.176,C.maple],[1,.174,C.maple],
    [1,.156,C.oak],[.17,.12,C.cocoa],[.17,0,C.cocoa],
  ],18)
  for(let i=0;i<14;i++){
    const dx=wave(i/14), dz=wave(i/14,.25)
    b.rod([x+.134*dx,.02,z+.134*dz],[x+.173*dx,.161,z+.173*dz],.006,C.oak,6)
  }
  yarn(b,x+.068,.184,z+.036,C.gold,0xe48c43)
  yarn(b,...coralBall,C.coral,C.red)
  yarn(b,x+.007,.241,z-.069,C.mint,C.teal)
}

export function scarf(b:Art) {
  b.box(0,-.166,0,.221,.345,.019,C.red,.007)
  for(let i=0;i<8;i++) b.box(0,-.019-.041*i,0,.224,.033,.023,0xef6360,.005)
  for(const y of [-.051,-.197,-.314]) b.box(0,y,0,.224,.014,.025,C.white,.003)
  for(let i=-1;i<2;i++){
    diamond(b,.067*i,-.122,.013,.031,.044,C.cream)
    diamond(b,.067*i,-.122,.0145,.015,.024,C.red)
    diamond(b,.067*i,-.252,.013,.023,.021,C.lemon)
  }
  for(let i=-5;i<=5;i++) {
    const x=i*.02
    b.rod([x,-.326,0],[x+.006*wave(i*.41),-.374+.007*wave(i*.36),.007],.005,i%2?C.cream:C.coral,6,.008)
    b.ball([x,.002,0],[.01,.017,.012],C.coral,6)
  }

}

export function needle(b:Art) {
  b.rod([-.087,0,0],[-.038,0,0],.001,C.silver,8,.008)
  b.rod([-.038,0,0],[.232,0,0],.008,C.maple,8)
  b.ball([.232,0,0],[.014,.014,.014],C.teal,8)
}

export function ball(b:Art,color:number) {
  b.ball([0,0,0],[.071,.071,.071],color,16)
  b.lathe([0,-.018,0],[0,.018,0],[
    [0,.069,C.white],[.145,.071,C.white],[.332,.0715,color],[.668,.0715,C.white],
    [.855,.071,C.white],[1,.069,C.white],
  ],16)
  b.ball([-.021,.039,.053],[.014,.011,.009],C.cream,8)
}
