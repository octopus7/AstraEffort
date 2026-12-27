import type { V } from '../types'
import { rad } from '../pose'
import { bench, C, type Art } from './art'

const PAIR = [-1, 1] as const
const brass = 0xd68937, enamel = 0x18666d, rubber = 0x283346

export function rest(b:Art) {
  bench(b,.728,.558,.697,.333,.032,C.teal)
}

function spindle(b:Art,x:number,z:number) {
  b.lathe([x,0,z],[x,.413,z],[
    [0,0,C.oak],[0,.042,C.oak],[.085,.042,C.maple],[.1,.039,C.cream],[.126,.039,C.maple],
    [.2,.032,C.maple],[.71,.026,C.maple],[.83,.031,C.oak],[.88,.031,C.maple],
    [.92,.024,rubber],[1,.024,rubber],[1,0,rubber],
  ],10)
}

export function chair(b:Art) {
  // In chair-local coordinates the empty mortise is the origin.
  b.box(.18,-.126,.18,.457,.062,.447,C.teal,.033,enamel)
  b.box(.18,-.079,.18,.473,.054,.468,C.maple,.025,C.oak)
  for (const x of [0,.36]) {
    b.box(x,-.026,.18,.073,.052,.44,C.maple,.009,C.oak)
    b.box(.18,-.026,x,.287,.049,.073,C.maple,.004,C.oak)
    b.rod([x,-.055,.36],[x,-.532,.428],.032,C.oak,9,.027)
    spindle(b,x,.36)
  }
  b.box(.18,-.478,.421,.424,.121,.048,C.maple,.012,C.oak)
  for (const x of [.09,.18,.27]) b.rod([x,-.105,.359],[x,-.451,.42],.014,C.oak,7)
  spindle(b,.36,0)
  b.rod([0,0,0],[0,.001,0],.027,C.cocoa)
  b.ring([0,.001,0],[0,.004,0],.036,.01,brass,12)
}

export function leg(b:Art) {
  spindle(b,0,0)
  b.rod([0,-.04,0],[0,0,0],.021,C.oak,8)
}

export function glue(b:Art) {
  b.lathe([0,0,0],[0,.225,0],[
    [0,0,C.coral],[0,.006,C.coral],[.22,.019,C.red],[.22,.032,C.red],[.32,.032,C.white],
    [.33,.028,C.white],[.4,.043,C.white],[.44,.047,C.gold],[.82,.047,C.white],
    [.94,.047,C.white],[1,.04,C.white],[1,0,C.white],
  ],12)
  for (const s of PAIR) {
    b.rod([0,.14,.041*s],[0,.14,.048*s],.027,C.teal,10)
    b.ball([0,.14,.049*s],[.013,.019,.005],C.white,7)
  }
}

export function wallpaper(b:Art) {
  const paper=0xffdf9e
  b.box(.289,.835,.571,.944,1.66,.089,paper,.006)
  for(const x of [-.185,.761]) {
    b.box(x,.827,.558,.032,1.65,.091,C.cocoa,.004)
    b.box(x,.033,.551,.085,.066,.403,C.cocoa,.009)
  }
  // Border and repeating sprigs contrast with the smooth air pocket.
  for (let i=0;i<5;i++) {
    const x=-.107+i*.194
    b.box(x,.321,.517,.172,.569,.024,C.teal,.004)
    b.box(x,.3,.502,.129,.485,.012,enamel,.003)
    for (let j=0;j<4;j++) {
      const y=.771+j*.246
      b.face([[x-.028,y],[x,y-.048],[x+.028,y],[x,y+.048]],.524,.004,0xe99958)
      for(const s of PAIR) b.face([[x+s*.031,y+.006],[x+s*.049,y+.041],[x+s*.069,y+.026],[x+s*.051,y-.009]],.524,.004,0xeeb663)
    }
  }
  for(const y of [.044,.624,1.64]) b.box(.289,y,.535,.965,.049,.093,C.maple,.004,C.oak)
  b.box(.289,.673,.523,.914,.016,.006,brass)
}

export function smoother(b:Art) {
  // The thin straight edge is the contact line, local X=Z=0.
  for(const x of [-.002,-.026]) b.box(x,0,-.009,.027,.214,.018,x<-.01?C.blue:C.ink,.005)
  b.rod([-.027,0,-.014],[-.107,0,-.11],.032,C.blue,8,.02)
  for (const s of PAIR) {
    b.rod([-.026,s*.077,-.01],[-.102,s*.042,-.109],.017,C.blue,7)
  }
  b.rod([-.102,-.072,-.11],[-.102,.072,-.11],.022,C.coral,9)
}

export function bubble(b:Art) {
  b.ball([0,0,0],[.086,.071,.043],0xffce7d,12)
  b.ball([.015,.028,-.037],[.033,.01,.005],C.white,8)
}

export function basin(b:Art) {
  const x=.012,z=.652
  b.lathe([x,0,z],[x,.431,z],[
    [0,0,enamel],[0,.194,enamel],[.063,.194,C.teal],[.084,.153,C.teal],[.137,.103,C.teal],
    [.53,.093,C.teal],[.615,.126,C.cream],[.671,.222,C.white],[.807,.284,C.white],
    [.915,.287,C.teal],[.931,.302,C.teal],[1,.302,C.white],[1,.267,C.white],[.802,.261,C.white],
    [.704,.208,C.white],[.704,0,C.white],
  ],24)
  b.rod([x,.35,z],[x,.359,z],.261,C.sky,24)
  b.rod([x,.355,z],[x,.372,z],.141,0xb13132,18,.129)
  b.lathe([x,.37,z],[x,.463,z],[
    [0,0,C.red],[0,.129,C.red],[.59,.109,C.red],[.7,.101,0xb13132],
    [.78,.114,C.red],[.98,.114,C.red],[1,.086,C.red],[1,0,C.red],
  ],18)
  b.pipe(.022,C.steel,[.192,.318,.863],[.192,.576,.863],[.169,.624,.832],
    [.104,.624,.781],[.104,.577,.781])
  b.rod([.192,.408,.863],[.192,.447,.863],.041,enamel)
  b.rod([.104,.567,.781],[.104,.602,.781],.028,C.slate)
  b.rod([.153,.522,.863],[.237,.522,.863],.014,C.coral,8)
}

export function bellows(b:Art) {
  b.lathe([0,-.151,0],[0,.012,0],[
    [0,0,C.red],[0,.097,0xb13132],[.349,.095,C.red],[.378,.102,C.red],[.525,.102,C.red],
    [.565,.086,0xb13132],[.642,.086,C.red],[.653,.103,C.red],[.749,.103,C.red],
    [.815,.091,C.red],[.976,.052,C.red],[1,.048,C.red],[1,0,C.red],
  ],16)
}

export function handle(b:Art) {
  b.rod([0,0,0],[0,.569,0],.024,C.maple,10,.026)
  b.rod([0,.006,0],[0,.052,0],.034,0xaf3035)
  b.rod([0,.244,0],[0,.55,0],.026,C.oak)
  b.rod([0,.396,0],[0,.417,0],.029,C.gold)
  b.ball([0,.57,0],[.039,.034,.039],C.coral)
}

export function lamp(b:Art) {
  const x=.299,z=.369
  b.lathe([x,0,z],[x,.138,z],[
    [0,.164,enamel],[.17,.164,C.teal],[.37,.14,C.teal],[.52,.056,brass],[.69,.042,brass],[1,.026,brass],
  ],18)
  b.rod([x,.12,z],[x,1.993,z],.022,enamel)
  for (const y of [.21,1.35,1.499,1.87]) b.rod([x,y,z],[x,y+.024,z],.031,C.gold)
  b.pipe(.024,enamel,[x,1.961,z],[x,2.069,z],[.268,2.129,.365],[.2,2.166,.348],[-.079,2.166,.299],[-.143,2.141,.29],[-.163,2.087,.289])
  b.rod([-.163,2.09,.289],[-.163,1.966,.289],.037,brass)
  b.lathe([-.163,2.107,.289],[-.163,1.982,.289],[
    [0,.044,brass],[.18,.054,enamel],[.3,.076,C.teal],[.83,.151,C.teal],[.92,.163,C.gold],[1,.161,C.cream],[1,.151,C.cream],[.31,.068,C.cream],
  ],18)
  b.rod([-.163,1.991,.289],[-.163,1.957,.289],.044,C.ink)
}

export function bulb(b:Art) {
  b.lathe([0,-.072,0],[0,.076,0],[
    [0,.012,0xffcf64],[.06,.034,C.lemon],[.2,.056,0xffeb8b],[.42,.066,0xfff4ac],
    [.57,.063,0xfff9ce],[.76,.045,C.white],[.86,.032,C.white],[1,.026,C.steel],
  ],14)
  b.rod([0,.073,0],[0,.115,0],.024,C.slate)
  for (let i=0;i<4;i++) {
    const y=.076+.009*i
    b.rod([0,y,0],[0,y+.005,0],.027,C.steel,10)
  }
  b.ball([.038,.022,.041],[.011,.019,.012],0xffffff)
}

export function shelving(b:Art) {
  // The near left upright is accessible even with the driver held square.
  for (const x of [-.117,.421]) {
    for (const z of [.717,.984]) {
      b.box(x,.731,z,.075,1.462,.058,C.maple,.005,C.oak)
      b.box(x,.027,z,.086,.054,.072,enamel,.007)
      for (const y of [.283,.772,1.29]) {
        if (x<0&&y>1&&z<.8) continue
        b.rod([x,y,z-.033],[x,y,z+.033],.012,C.steel,7)
      }
    }
  }
  for (const y of [.283,.772,1.288]) {
    b.box(.152,y,.85,.646,.05,.207,C.maple,.008,C.oak)
    b.box(.152,y-.022,.85,.629,.017,.215,C.teal,.006)
  }
  b.rod([-.115,.258,1.017],[.422,1.303,1.017],.018,C.teal,6)
  b.rod([.415,.268,1.017],[-.12,1.302,1.017],.018,C.teal,6)
}

export function drill(b:Art) {
  b.profile([[-.062,.095],[.049,.095],[.037,-.024],[.005,-.115],[-.082,-.114],[-.049,-.003]],0,.072,C.gold,brass)
  b.rod([0,.064,-.026],[0,-.085,-.051],.036,rubber,9)
  b.rod([0,.038,.035],[0,.054,.054],.019,C.red,8)
  b.box(0,-.117,-.017,.105,.081,.173,rubber,.018)
  b.box(0,-.091,-.017,.113,.022,.177,C.gold,.016)
  b.lathe([0,.113,-.099],[0,.113,.17],[
    [0,0,rubber],[0,.054,rubber],[.09,.071,C.gold],[.21,.076,C.gold],[.65,.073,C.gold],
    [.78,.068,rubber],[.85,.068,C.slate],[.94,.064,C.ink],[1,.052,C.slate],[1,0,C.slate],
  ],12)
  for (const s of PAIR) {
    b.box(.074*s,.123,-.006,.01,.051,.103,C.gold,.001)
    for (const z of [-.03,-.01,.01]) b.box(.08*s,.12,z,.008,.032,.007,rubber)
    b.box(.056*s,-.122,-.017,.003,.025,.069,C.slate)
  }
}

export function bit(b:Art) {
  b.rod([0,0,0],[0,0,.067],.049,C.slate,12,.029)
  b.rod([0,0,.055],[0,0,.079],.034,rubber,9,.024)
  b.rod([0,0,.076],[0,0,.178],.011,C.steel,6)
  b.rod([0,0,.178],[0,0,.185],.011,C.ink,6,.007)
  b.rod([0,.048,.004],[0,.035,.041],.004,C.silver,6)
}

export function screw(b:Art) {
  b.rod([0,0,0],[0,0,.014],.021,C.slate,8,.011)
  b.rod([0,0,.009],[0,0,.077],.008,C.steel,7,.006)
  for (let i=0;i<7;i++) b.rod([0,0,.012+i*.007],[0,0,.015+i*.007],.011,C.silver,7,.008)
}

export function jig(b:Art) {
  const x=-.026
  for (const z of [.348,.673]) {
    b.box(x,.042,z,.776,.083,.108,C.teal,.022,enamel)
    for (const s of PAIR) b.box(x+s*.35,.026,z,.086,.052,.116,rubber,.012)
    b.rod([x,.068,z],[x,.732,z],.034,C.teal,8)
    b.rod([x,.28,z],[x,.322,z],.04,C.gold,8)
    b.rod([x,.432,z],[x+.207,.065,z],.015,enamel,6)
  }
  b.rod([x,.735,.311],[x,.735,.692],.029,C.steel,8)
  for (const z of [.303,.662]) b.rod([x,.735,z],[x,.735,z+.052],.047,C.gold,6)
  b.pipe(.023,enamel,[.313,.056,.348],[.352,.65,.348],[.352,.655,.402])
}

export function wheel(b:Art) {
  b.lathe([0,0,-.038],[0,0,.038],[
    [0,.303,rubber],[.16,.334,rubber],[.32,.345,rubber],[.68,.345,rubber],
    [.84,.334,rubber],[1,.303,rubber],[1,.293,rubber],[0,.293,rubber],[0,.303,rubber],
  ],32)
  b.ring([0,0,-.039],[0,0,.039],.305,.016,C.maple,32)
  b.ring([0,0,-.032],[0,0,.032],.294,.015,C.silver,32)
  b.rod([0,0,-.102],[0,0,.102],.045,C.slate,12)
  for(let i=0;i<16;i++) {
    const a=rad(i*22.5),s=i%2===0?1:-1
    const at=(r:number,z:number,angle=a):V=>[r*Math.cos(angle),r*Math.sin(angle),z]
    b.rod(at(.034,s*.055,a+s*.39),at(.284,0),.004,C.steel,6)
    b.rod(at(.057,s*.032,a+s*.16),at(.279,0,a+.28),.003,C.steel,5)
    b.rod(at(.345,-.015),at(.345,.014),.006,C.slate,5)
    if (i===2||i===10) b.rod(at(.219,-.018),at(.219,.018),.039,C.gold,6)
  }
  b.rod([0,-.279,0],[0,-.239,0],.009,rubber,8)
  b.rod([0,-.242,0],[0,-.229,0],.01,C.red,8)
}

export function brake(b:Art) {
  b.rod([0,0,-.019],[0,0,.036],.037,C.slate,8)
  b.rod([0,0,0],[0,.176,0],.020,C.red,8)
  b.rod([0,.083,0],[0,.185,0],.026,C.coral,8)
  b.rod([0,.077,0],[0,.077,.111],.014,C.steel,7)
  b.box(-.009,.077,.116,.047,.054,.068,rubber,.009)
}

const fresh = 0x41c8b5

export function panel(b:Art) {
  b.box(-.288,1,.704,.568,1.974,.088,C.white,.012)
  b.box(-.288,.471,.642,.568,.94,.065,C.teal,.008)
  for (let i=-2;i<=2;i++) b.box(-.288+i*.109,.479,.61,.094,.833,.01,enamel,.002)
  for (const x of [-.586,.01]) {
    b.box(x,1.009,.689,.053,2.018,.153,C.maple,.01,C.oak)
    b.box(x,.033,.685,.091,.066,.441,C.oak,.012)
  }
  b.box(-.288,1.996,.693,.662,.062,.136,C.maple,.012,C.oak)
  b.box(-.288,.928,.622,.56,.044,.062,C.maple,.006)
}

export function paint(b:Art) {
  b.box(0,0,0,.254,.959,.006,fresh)
  for(const s of PAIR) {
    for (let i=0;i<4;i++) b.box(s*.129,-.342+i*.224,0,.006,.183,.005,0x52d2be)
  }
}

export function roller(b:Art) {
  b.pipe(.011,C.steel,[.107,0,0],[.172,0,0],[.172,-.09,-.042],[0,-.141,-.084],[0,-.205,-.15])
  b.rod([0,-.168,-.111],[0,-.306,-.253],.024,C.coral,9,.032)
  b.rod([0,-.271,-.217],[0,-.311,-.26],.033,rubber,9)
}

export function sleeve(b:Art) {
  b.rod([-.127,0,0],[.127,0,0],.053,fresh,14)
  b.rod([-.134,0,0],[.136,0,0],.041,C.white,12)
  b.rod([-.139,0,0],[.141,0,0],.018,C.steel,9)
  for (const s of PAIR) b.rod([-.119,s*.05,0],[.11,s*.05,0],.005,C.mint,6)
}

export function pail(b:Art) {
  b.lathe([0,-.309,0],[0,-.117,0],[
    [0,0,C.slate],[0,.094,C.slate],[.059,.094,C.white],[.24,.096,C.teal],[.75,.104,C.white],
    [.9,.107,C.steel],[.9,.111,C.steel],[1,.112,C.white],[1,.102,C.white],[.89,.102,fresh],[.89,0,fresh],
  ],14)
  b.pipe(.007,C.steel,[-.106,-.14,0],[-.108,-.086,0],[-.078,-.014,0],[-.043,0,0],[.043,0,0],
    [.078,-.014,0],[.108,-.086,0],[.106,-.14,0])
  b.rod([-.052,0,0],[.052,0,0],.015,C.oak)
  for (const s of PAIR) b.ball([.106*s,-.148,0],[.015,.018,.018],C.slate,8)
}

export function easel(b:Art) {
  const x=-.039
  for(const s of PAIR) {
    b.rod([x+s*.294,.014,.552],[x+s*.041,1.578,.628],.031,C.oak,6)
    b.box(x+s*.293,.027,.555,.083,.054,.089,C.cocoa,.004)
  }
  b.rod([x,.011,.937],[x,1.526,.644],.034,C.oak,6)
  b.box(x,.876,.6,.889,.06,.162,C.maple,.006,C.oak)
  for (const y of [.938,1.491]) b.box(x,y,.565,.835,.057,.062,brass,.007,C.oak)
  for (const s of PAIR) b.box(x+.387*s,1.217,.565,.058,.533,.062,brass,.006,C.oak)
  b.box(x,1.219,.571,.735,.515,.034,C.cream)
  b.box(x,1.219,.552,.673,.452,.01,C.sky)
  // A tiny print inset into the measured frame, on the actor-facing side.
  b.rod([.138,1.355,.54],[.138,1.355,.55],.059,C.lemon,16)
  b.face([[-.374,1.154],[-.238,1.335],[-.142,1.21],[-.034,1.387],[.15,1.188],[.297,1.293],[.297,1.137],[-.374,1.137]],
    .54,.008,C.blue)
  b.face([[-.374,1.143],[-.132,1.196],[.021,1.153],[.209,1.224],[.297,1.214],[.297,.992],[-.374,.992]],
    .533,.008,enamel)
  b.face([[-.374,1.076],[-.173,1.127],[.032,1.033],[.297,1.124],[.297,.992],[-.374,.992]],.527,.006,C.mint)
}

export function tapeCase(b:Art) {
  b.box(0,0,0,.123,.114,.085,C.gold,.021,brass)
  b.box(0,-.039,0,.128,.05,.089,rubber,.017)
  b.rod([-.007,.008,-.048],[-.007,.008,.049],.042,rubber,12)
  b.rod([-.007,.008,-.05],[-.007,.008,.051],.029,C.coral,10)
  b.box(0,.062,0,.052,.018,.06,C.red,.007)
}

export function hook(b:Art) {
  b.box(0,0,.031,.019,.064,.09,C.slate,.004)
  b.box(-.026,0,0,.052,.047,.018,C.coral,.005)
  b.rod([-.031,0,-.011],[-.031,0,.011],.008,C.steel,8)
}

export function tape(b:Art) {
  b.box(0,0,0,.176,.047,.001,C.lemon)
  for (let i=-4;i<=4;i++) {
    const big=i%3===0
    b.box(i*.019,.009,0,.004,big?.028:.015,.0013,big?C.red:C.ink)
  }
}
