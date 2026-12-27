import type { V } from '../types'
import { C, type Art } from './art'
import { add, mixV } from './motion'

const earth=0x815039, loam=0x55382a, ochre=0xc87d45
const fern=0x40884b, lime=0xa2cf48, berry=0xbd3940
const circle=Math.PI*2
const radial=(r:number,a:number,y:number):V=>[r*Math.cos(a),y,r*Math.sin(a)]

// Folded leaves have a light-catching ridge. The vein curves from the
// stem through that fold, tapering to a different silhouette from each side.
function leaf(b:Art,base:V,delta:V,width:number,color:number,highlight:number) {
  const mid=add(add(base,[delta[0]*.5,delta[1]*.5,delta[2]*.5]),[0,width*.74,0])
  const end=add(base,delta)
  const a=Math.atan2(delta[2],delta[0])
  const ridge=add(mid,[0,width*.46,0]), keel=add(mid,[0,-width*.23,0])
  for(const s of [-1,1]) {
    const edge=add(mid,radial(width,a+s*Math.PI/2,0))
    b.quad(base,edge,ridge,ridge,color,s<0)
    b.quad(ridge,edge,end,end,s>0?highlight:color,s<0)
    b.quad(base,edge,keel,keel,color,s>0)
    b.quad(keel,edge,end,end,color,s>0)
  }
}

function scatter(b:Art,x:number,y:number,z:number,w:number,d:number,n:number) {
  for(let i=1;i<=n;i++) {
    const r=.009+(i%5)*.002
    b.ball([x+w*(i*.618%1-.5),y,z+d*(i*.371%1-.5)], [r*1.4,r*.77,r], [loam,0xb77a51,0x996344][i%3],6)
  }
}

export function flowerBox(b:Art) {
  b.box(0,.063,.955,.97,.126,.385,0x9b5136,.039,0xc66d47)
  b.box(0,.107,.955,.997,.049,.404,0xe99566,.039,0xf2a675)
  b.box(0,.130,.955,.925,.021,.336,earth,.034)
  for(let i=-2;i<=2;i++) b.box(i*.163,.049,1.148,.018,.073,.009,0xc66d47,.003)
  scatter(b,0,.14,.96,.87,.288,15)
}

export function bloom(b:Art,h:number,tone:number,lean:number) {
  const center:V=[lean,h,.005]
  b.pipe(.008,fern,[0,0,0],[lean*.32,.48*h,-.012],center)
  leaf(b,[0,h*.27,0],[-.104,.064,.02],.035,C.green,C.leaf)
  leaf(b,[lean*.4,h*.43,-.005],[.092,.058,.046],.039,fern,lime)
  for(let j=0;j<7;j++) {
    const a=circle*j/7
    const petal:V=[.055*Math.cos(a),.041*Math.sin(a),-.026*Math.sin(a)]
    b.ball(add(center,petal),[.035,.034,.025],tone,7)
  }
  b.ball(add(center,[0,.016,.025]),[.047,.033,.029],C.gold,8)
  b.ball(add(center,[0,.027,.045]),[.035,.021,.015],C.lemon,8)
}

export function can(b:Art) {
  b.lathe([0,-.123,0],[0,.128,0],[
    [0,0,C.teal],[0,.13,C.teal],[.048,.143,0x359c96],[.93,.146,C.teal],
    [.985,.134,0x174956],[.985,.079,0x174956],[.99,0,0x174956],
  ],18)
  for(const y of [-.1,.098]) b.rod([0,y,0],[0,y+.015,0],.15,C.mint,18)
  b.pipe(.017,C.teal,[0,.095,-.101],[0,.131,-.176],[0,.096,-.218],[0,-.037,-.218],[0,-.074,-.119])
  b.rod([0,-.015,-.218],[0,.087,-.218],.024,C.gold)
  b.pipe(.016,C.teal,[-.117,.076,0],[-.117,.217,0],[-.087,.25,0],[.087,.25,0],[.117,.217,0],[.117,.076,0])
  b.rod([-.084,.25,0],[.09,.25,0],.023,C.gold)
  b.rod([0,-.043,.106],[0,.126,.414],.055,C.teal,12,.025)
  b.rod([0,.119,.396],[0,.144,.465],.029,C.gold,12,.068)
  b.rod([0,.144,.465],[0,.15,.481],.069,C.lemon,12)
  for(let j=0;j<7;j++) {
    const a=circle*j/7
    b.ball([.047*Math.cos(a),.15+.043*Math.sin(a),.482-.017*Math.sin(a)],[.006,.006,.006],C.oak,5)
  }
  // Small enamel daisy badge on both sides.
  for(const s of [-1,1]) {
    for(let j=0;j<6;j++) {
      const a=circle*j/6
      b.ball([s*.139,.036*Math.sin(a),.036*Math.cos(a)],[.012,.022,.022],C.white,6)
    }
    b.ball([s*.151,0,0],[.012,.025,.025],C.gold,7)
  }
}

export function hoe(b:Art) {
  b.rod([0,0,-.088],[0,0,1.076],.022,C.maple,10,.019)
  for(const z of [0,.281]) {
    b.rod([0,0,z-.073],[0,0,z+.073],.024,C.oak)
    for(const a of [-.07,.06]) b.rod([0,0,z+a],[0,0,z+a+.013],.025,C.teal)
  }
  b.rod([0,0,.981],[0,0,1.079],.035,C.slate,10)
  b.rod([0,-.05,1.046],[0,.036,1.046],.033,C.steel,10)
  b.face([[-.029,0],[.029,0],[.045,-.059],[.102,-.101],[.11,-.168],[-.11,-.168],[-.102,-.101],[-.045,-.059]],1.046,.027,C.slate,C.steel)
  b.face([[-.11,-.155],[.11,-.155],[.104,-.187],[-.104,-.187]],1.046,.03,C.silver,C.steel)
}

export function ridge(b:Art) {
  b.box(.089,.034,.882,.60,.068,.654,earth,.093)
  b.ball([.099,.073,.883],[.278,.063,.30],0x986448,12)
  scatter(b,.072,.084,.874,.53,.532,16)
  for(const z of [.66,.86,1.051]) {
    leaf(b,[-.119,.084,z],[-.095,.114,-.031],.031,C.green,C.leaf)
    leaf(b,[-.119,.093,z],[.038,.072,.061],.023,fern,lime)
  }
}

export function seedBag(b:Art) {
  b.lathe([0,-.188,0],[0,0,0],[
    [0,0,C.oak],[0,.089,C.maple],[.12,.115,0xebb986],[.64,.119,C.cream],
    [.84,.104,0xecad63],[1,.117,C.cream],[1,.092,C.cocoa],[.7,.088,C.cocoa],[.7,0,C.cocoa],
  ])
  b.ring([0,-.043,0],[0,-.023,0],.113,.012,C.red)
  b.box(0,-.098,.116,.097,.08,.009,C.white,.004)
  b.rod([0,-.127,.124],[0,-.09,.124],.006,fern,6)
  leaf(b,[0,-.097,.126],[-.044,.016,.006],.015,C.green,C.leaf)
  leaf(b,[0,-.105,.126],[.031,.018,.009],.012,C.leaf,lime)
  for(let i=0;i<20;i++) {
    const r=.072*Math.sqrt(i/20)
    b.ball(radial(r,2.4*i,-.03),[.016,.014,.021],i%2?C.gold:C.lemon,6)
  }
}

export function seedBed(b:Art) {
  b.box(0,.034,.897,1.018,.068,.497,loam,.055)
  for(let i=-1;i<=1;i++) {
    b.box(0,.064,.897+i*.158,.963,.062,.115,earth,.046)
    scatter(b,0,.094,.897+i*.158,.936,.095,9)
  }
  for(const x of [-.448,.448]) {
    b.rod([x,.045,1.08],[x,.265,1.08],.012,C.maple,7)
    b.box(x,.241,1.087,.111,.07,.019,C.cream,.008)
    b.ball([x,.233,1.097],[.019,.019,.014],C.red,7)
    b.ball([x+.006,.254,1.097],[.015,.01,.009],C.leaf,6)
  }
}

export function nursery(b:Art) {
  const pot=(x:number,r:number,h:number,tone:number,lip:number)=>{
    b.lathe([x,0,.57],[x,h,.57],[
      [0,0,tone],[0,r*.71,tone],[.78,r*.94,tone],[.78,r,lip],[1,r,lip],
      [1,r-.024,loam],[.94,r-.024,earth],[.94,0,earth],
    ],14)
    b.ring([x,h*.63,.57],[x,h*.7,.57],r*.92,.015,C.cream)
    b.rod([x,h*.94,.57],[x,h*.95,.57],.081,loam,12)
  }
  pot(-.254,.137,.232,C.teal,0x62beb3)
  pot(.222,.193,.245,0xc56640,0xec8854)
  for(let i=0;i<14;i++) b.ball(add([.222,.23,.57],radial(.122,i*2.39,0)),[.018,.016,.022],i%2?earth:ochre,6)
}

export function plug(b:Art) {
  b.rod([0,-.119,0],[0,0,0],.069,earth,10,.087)
  b.rod([0,-.013,0],[0,.031,0],.089,0xa86c40,10)
  b.ball([0,.021,0],[.089,.037,.088],earth,9)
}

export function seedling(b:Art) {
  b.pipe(.009,fern,[0,0,0],[-.01,.12,0],[.013,.205,.008],[0,.286,0])
  for(let i=0;i<6;i++) {
    const a=i*2.305
    const from:V=[0,.048+i*.038,0]
    const shoot=add(from,radial(.04,a,.024))
    b.rod(from,shoot,.006,fern,6)
    leaf(b,shoot,radial(.128-i*.012,a,.06),.046-i*.003,fern,i<3?C.leaf:lime)
  }
  leaf(b,[0,.267,0],[.017,.064,.023],.024,C.leaf,lime)
}

export function apple(b:Art,c:V=[0,0,0],r=.084,color=C.red) {
  b.ball(c,[r,r*.91,r],color,11)
  b.ball(add(c,[-r*.3,r*.4,r*.74]),[r*.18,r*.19,r*.087],C.coral,6)
  const stem=add(c,[r*.09,r*1.39,0])
  b.rod(add(c,[0,r*.64,0]),stem,.008,C.cocoa,7,.006)
  leaf(b,mixV(c,stem,.79),[r*.91,r*.29,r*.36],r*.32,fern,lime)
}

export function orchard(b:Art) {
  const base:V=[-.678,.006,.437], knee:V=[-.719,.78,.425], fork:V=[-.603,1.533,.431]
  b.rod(base,knee,.107,C.cocoa,10,.073)
  b.rod(knee,fork,.078,C.oak,10,.048)
  b.rod([-.672,1.106,.421],[-.847,1.634,.343],.049,C.cocoa,9,.031)
  for(let i=0;i<6;i++) {
    const v=radial(.177,i*circle/6,.025)
    b.rod(add(base,v),add(base,[0,.22,0]),.022,C.cocoa,7,.047)
    leaf(b,add(base,v),radial(.065,i*circle/6,.137),.043,fern,lime)
  }
  b.ball([-.68,1.778,.381],[.338,.242,.298],C.green,10)
  b.ball([-.867,1.713,.396],[.221,.195,.228],fern,10)
  b.ball([-.707,1.91,.426],[.306,.214,.261],C.leaf,10)
  b.ball([-.72,1.808,.576],[.24,.164,.146],0x69a743,9)
  apple(b,[-.935,1.679,.561],.072)
  apple(b,[-.678,1.811,.688],.077,berry)
  apple(b,[-.819,1.575,.336],.071)
}

export function bough(b:Art) {
  b.rod([0,0,0],[.29,.354,0],.044,C.oak,9,.016)
  b.ball([.175,.43,.004],[.213,.151,.193],0x7ab63c,10)
  leaf(b,[.272,.335,0],[.128,.066,.079],.055,fern,lime)
  leaf(b,[.25,.312,.01],[-.058,.063,.153],.052,C.green,C.leaf)
}

export function appleBasket(b:Art) {
  b.lathe([0,-.16,0],[0,0,0],[
    [0,0,C.oak],[0,.116,ochre],[.14,.138,C.maple],[.86,.17,ochre],
    [1,.173,C.cream],[1,.151,C.oak],[.17,.113,ochre],[.17,0,C.oak],
  ],16)
  for(let i=0;i<16;i++) {
    const a=i*circle/16
    b.rod(radial(.134,a,-.134),radial(.169,a,-.015),.007,C.oak,6)
  }
  for(let i=0;i<3;i++) {
    const y=-.102+i*.044
    b.ring([0,y,0],[0,y+.012,0],.151+.012*i,.011,i===2?C.red:C.cream)
  }
  b.pipe(.014,C.oak,[.147,-.039,-.089],[.183,.04,-.059],[.183,.04,.059],[.147,-.039,.089])
  b.rod([.183,.04,-.056],[.183,.04,.056],.021,C.teal,9)
  apple(b,[.077,-.057,.022],.066,berry)
}

export function radishBed(b:Art) {
  b.box(0,.046,.566,.646,.092,.386,earth,.073)
  b.ball([0,.114,.566],[.313,.111,.186],0x9f6641,14)
  b.ball([0,.218,.566],[.083,.011,.078],loam,9)
  scatter(b,0,.098,.565,.625,.364,18)
  for(const s of [-1,1]) {
    b.ball([s*.243,.171,.573],[.052,.056,.053],C.white,8)
    for(let i=0;i<5;i++) leaf(b,[s*.243,.212,.573],radial(.077,i*2.39,.086),.03,fern,lime)
  }
}

export function radish(b:Art) {
  b.lathe([0,-.244,0],[0,.052,0],[
    [0,0,C.cream],[.084,.015,C.cream],[.44,.074,C.white],[.67,.096,C.white],
    [.791,.093,0xcee69e],[.917,.074,0x9ec557],[1,.032,fern],[1,0,fern],
  ])
  for(let i=0;i<3;i++) {
    const y=-.138+i*.037,r=.07+i*.011
    b.rod([-.018,y,r],[.026,y+.002,r],.004,C.cream,6)
  }
}

export function greens(b:Art) {
  for(let i=0;i<9;i++) {
    const a=i*2.39, mid=radial(.049,a,.079)
    b.rod([0,0,0],mid,.006,C.leaf,6)
    leaf(b,mid,radial(.109-i*.008,a,.075+i*.014),.047,i%2?fern:C.green,i%2?lime:C.leaf)
  }
}

export function hedge(b:Art) {
  b.box(0,.173,.856,.87,.346,.372,C.teal,.037)
  b.box(0,.321,.856,.918,.082,.42,0x55b1a7,.034)
  b.box(0,.364,.856,.842,.03,.345,earth,.028)
  for(let i=-2;i<=2;i++) {
    b.box(.161*i,.164,1.041,.088,.189,.023,0x3b948e,.009)
    b.rod([.161*i,.342,.855],[.161*i,.661,.847],.026,C.cocoa,8)
    b.ball([.152*i,.632,.845],[.161,.222,.202],i%2?C.green:0x498a42,9)
    b.ball([.156*i,.787,.826],[.166,.159,.198],i%2?0x69ad46:0x78b74d,9)
    b.ball([.154*i,.751,1.007],[.121,.122,.079],i%2?0x4d9647:C.leaf,8)
    leaf(b,[.144*i,.789,1.045],[.079,.085,.043],.038,fern,lime)
    leaf(b,[.144*i,.789,1.055],[-.048,.058,.047],.026,C.green,C.leaf)
  }
}

export function tuft(b:Art) {
  for(let i=0;i<6;i++) {
    const a=i*2.39
    const end=radial(.058,a,.102-i*.008)
    b.rod([0,0,0],end,.005,C.green,6)
    leaf(b,end,radial(.045,a,.065),.035,C.leaf,lime)
  }
}

export function clipping(b:Art) {
  leaf(b,[-.033,0,0],[.068,.012,.016],.024,fern,lime)
  leaf(b,[-.033,0,0],[.026,.024,-.028],.017,C.green,C.leaf)
}

export function shear(b:Art,s:number) {
  const x=s*.064
  b.pipe(.017,C.slate,[x,0,-.359],[x,0,-.143],[0,0,0])
  b.rod([x,0,-.374],[x,0,-.153],.025,s>0?C.coral:C.red,9)
  for(const z of [-.358,-.163]) b.rod([x,0,z],[x,0,z+.024],.027,C.ink,9)
  b.profile([[-.05,-.014],[.236,-.018],[.371,.002],[.064,.019],[-.05,.014]],0,.029,C.silver,C.steel)
  b.rod([0,-.018,0],[0,.018,0],.039,C.slate,12)
  if(s>0) b.rod([0,.016,0],[0,.03,0],.021,C.gold,8)
}

export function trug(b:Art) {
  b.box(0,-.188,0,.439,.026,.252,C.oak,.024)
  for(const s of [-1,1]) {
    for(let i=0;i<3;i++) {
      const y=-.151+i*.055
      b.box(0,y,s*(.125+.01*i),.456+.03*i,.049,.022,i%2?ochre:C.maple,.01)
      b.box(s*(.211+.015*i),y,0,.024,.049,.243+i*.02,C.oak,.009)
    }
    for(const q of [-1,1]) {
      b.rod([s*.197,-.19,q*.129],[s*.229,-.019,q*.151],.016,C.oak,7)
      b.rod([s*.227,-.045,q*.153],[s*.227,-.045,q*.171],.01,C.gold,7)
    }
    b.pipe(.018,C.oak,[s*.222,-.062,-.086],[s*.26,.024,-.065],[s*.26,.024,.065],[s*.222,-.062,.086])
    b.rod([s*.26,.024,-.065],[s*.26,.024,.065],.022,C.teal,10)
  }
  // The fluted squash projects above the slats. Carrot tops lean away
  // from the carrier, leaving a visible gap between produce and chest.
  for(let i=0;i<8;i++) b.ball(add([-.103,-.01,0],radial(.054,i*circle/8,0)),[.076,.105,.073],i%2?0xe97425:0xf28f2a,9)
  b.rod([-.103,.049,0],[-.123,.137,0],.024,C.green,8,.013)
  leaf(b,[-.11,.094,0],[-.047,.026,.088],.044,fern,lime)
  apple(b,[.064,-.015,.056],.071)
  apple(b,[.165,-.023,.056],.067,berry)
  for(let i=0;i<3;i++) {
    const x=.036+.063*i
    const end:V=[x,.109+.016*(i%2),-.049]
    b.rod([x-.025,-.154,-.102],end,.011,0xfb8737,9,.034)
    for(let j=0;j<3;j++) leaf(b,end,radial(.061,j*2.39,.087+.036*(i%2)),.023,fern,lime)
  }
}
