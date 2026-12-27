import type { V } from '../types'
import { type Art, C, bench } from './art'

const pair = [-1, 1]
const enamel = 0x199eae, honey = 0xd58a32, straw = 0xffce75

export function broom(b:Art) {
  b.lathe([0,0,0],[0,1.27,0],[
    [0,0,C.oak],[0,.036,C.teal],[.047,.026,C.gold],[.055,.02,C.maple],
    [.49,.018,C.cocoa],[.50,.019,C.teal],[.63,.019,C.cocoa],[.64,.018,C.maple],
    [.915,.018,C.gold],[.926,.023,C.teal],[.993,.023,C.mint],[1,.016,C.mint],[1,0,C.mint],
  ])
  b.ring([0,1.298,-.008],[0,1.298,.008],.035,.009,C.teal,10)
}

// The narrow end turns at the binding while the broad edge follows the floor.
export function broomFan(b:Art) {
  for(let i=-6;i<=6;i++) {
    b.rod([i*.007,.003,0],[i*.027,-.213,.013],.011,
      [honey,straw,0xe4a645,0xfaba4d][(i+6)%4],6,.021)
  }
  b.box(0,-.044,0,.158,.061,.055,C.teal,.018)
  b.box(0,-.024,0,.154,.011,.057,C.gold,.015)
  b.box(0,-.064,0,.17,.009,.058,C.mint,.015)
  b.box(0,-.106,.006,.231,.012,.055,C.oak,.018)
}

export function leaf(b:Art,i:number) {
  const shade=[C.coral,C.gold,0xb76022,C.leaf,C.red][i%5]
  b.ball([0,0,0],[.063,.011,.034],shade,7)
  b.rod([-.077,.001,0],[.046,.013,0],.004,C.cocoa,5,.001)
}

export function washPail(b:Art) {
  bench(b,.49,.475,.489,.424,0,0x8c4432)
  b.lathe([0,.49,.475],[0,.814,.475],[
    [0,0,C.ink],[0,.139,C.teal],[.04,.148,enamel],[.15,.152,C.white],
    [.195,.154,enamel],[.755,.18,C.white],[.806,.183,enamel],[.929,.187,C.teal],
    [.929,.198,C.mint],[1,.198,C.mint],[1,.174,C.teal],[.51,.147,C.teal],[.51,0,C.teal],
  ],20)
  b.rod([0,.726,.475],[0,.73,.475],.17,0x66ceec,20)
  for(const s of pair) {
    b.rod([s*.179,.755,.475],[s*.205,.755,.475],.024,C.gold,8)
    b.pipe(.006,C.silver,[s*.195,.755,.475],[s*.171,.659,.552],[s*.11,.605,.619],[s*.064,.604,.636])
  }
  b.rod([-.069,.604,.636],[.069,.604,.636],.015,C.cocoa)
  for(let i=0;i<7;i++) {
    const r=.015+.006*(i%3)
    b.ball([.118*Math.sin(i),.732,.475+.107*Math.cos(i)],[r,r*.65,r],C.white,7)
  }
}

/** Overlapping rolls with a bias stripe. Each cuff rotates with its hem. */
export function washRag(b:Art,side:number) {
  const x=side ? .073 : .087
  b.rod([-x,0,0],[x,0,0],.039,0xda5366,10)
  for(let i=0;i<3;i++) {
    const strand=(u:number):V=>{
      const a=u*.62+i*Math.PI*2/3
      return [u*x,.033*Math.cos(a),.033*Math.sin(a)]
    }
    b.pipe(.011,i===2?C.plum:C.cream,strand(-1),strand(0),strand(1))
  }
  if(side) {
    b.face([[.035,-.005],[.068,.028],[.104,-.02],[.123,-.096],[.055,-.082]]
      .map(([a,y])=>[side*a,y]),0,.045,C.coral)
    b.box(side*.088,-.067,0,.065,.015,.047,C.cream,.008)
  }
}

export function scrubBrush(b:Art) {
  for(let j=-3;j<=3;j++) for(const s of pair) {
    b.rod([s*.025,.046,j*.028],[s*.028,.0035,j*.03],.016,
      (j+3)%2?0x64a8aa:0xa5e2d8,6,.022)
  }
  b.box(0,.054,0,.121,.036,.222,C.maple,.034,C.oak)
  b.box(0,.074,0,.118,.012,.211,C.coral,.033)
  for(const s of pair) b.rod([0,.075,s*.084],[0,.151,s*.061],.017,C.coral,8)
  b.rod([0,.151,-.071],[0,.151,.071],.022,C.red)
  b.rod([0,.151,-.051],[0,.151,.051],.023,C.white)
}

export function suds(b:Art) {
  b.ball([-.229,.006,.459],[.248,.005,.262],0xa8dfed,18)
  for(let i=0;i<17;i++){
    const a=i*2*Math.PI/17, r=.017+.008*(i%3)
    b.ball([-.229+.23*Math.cos(a),r*.6,.459+.254*Math.sin(a)],
      [r*1.36,r*.6,r],i%4?C.white:0xdaf8ff,8)
  }
}

export function pane(b:Art) {
  // Short corner glints suggest glass, keeping a clear view of the actor
  // without relying on transparency or special extensions in the GLB.
  for(const x of [-.717,.35]) {
    b.box(x,.984,.661,.061,1.968,.068,C.oak,.008)
    b.box(x,.03,.661,.134,.06,.392,C.cocoa,.016)
    b.box(x,.89,.661,.074,.122,.082,C.teal,.008)
    b.box(x,1.875,.661,.074,.122,.082,C.teal,.008)
    b.rod([x,.91,.69],[x,.91,.71],.016,C.gold,8)
  }
  for(const y of [.869,1.949]) b.box(-.183,y,.661,1.153,.067,.091,C.maple,.01,C.oak)
  b.box(-.183,.836,.661,1.24,.045,.176,C.teal,.017)
  for(const [x,y,d] of [[-.646,1.625,.204],[-.647,1.75,.126],[.169,.972,.107],[.143,.956,.062]]) {
    b.rod([x,y,.661],[x+d*.6,y+d,.661],.009,0xb6e3f6,6)
  }
}

export function squeegee(b:Art) {
  b.box(0,0,-.018,.371,.033,.037,C.ink,.004)
  b.box(0,.013,-.041,.382,.038,.024,C.mint,.004)
  b.box(0,.026,-.023,.383,.012,.049,C.silver,.004)
  b.face([[-.074,.018],[.074,.018],[.025,-.047],[-.025,-.047]],-.057,.027,C.teal)
  b.rod([0,-.022,-.049],[0,-.194,-.177],.017,C.teal,10,.024)
  b.rod([0,-.084,-.096],[0,-.192,-.177],.024,C.lemon)
  b.ball([0,-.194,-.177],[.025,.025,.025],C.teal)
}

export function books(b:Art) {
  for(const x of [-.91,.226]) {
    b.box(x,.892,.773,.068,1.784,.089,C.oak,.009)
    b.box(x,.037,.773,.111,.074,.322,C.cocoa,.015)
    b.box(x,1.724,.773,.079,.085,.102,C.teal,.009)
    b.box(x,.87,.773,.079,.085,.102,C.teal,.009)
  }
  for(const y of [.938,1.784]) {
    b.box(-.342,y,.735,1.249,.058,.279,C.maple,.018,C.oak)
    b.box(-.342,y,.873,1.204,.021,.008,C.cream)
  }
  for(let i=0;i<5;i++) {
    const x=-.815+i*.078, h=[.22,.268,.209,.223,.242][i]
    b.box(x,.967+h/2,.734,.074,h,.187,[C.teal,C.coral,C.gold,C.blue,C.green][i],.008)
    b.box(x,1.008,.734,.075,.014,.19,C.cream)
    b.box(x,.942+h,.734,.075,.009,.19,C.cream)
  }
  b.lathe([.115,.967,.725],[.115,1.115,.725],[
    [0,0,C.coral],[0,.071,C.coral],[.81,.087,C.white],[.81,.098,C.coral],[1,.098,C.coral],
    [1,.082,C.cocoa],[.91,.076,C.cocoa],[.91,0,C.cocoa],
  ])
  for(let i=0;i<6;i++){
    const tip:V=[.115+.119*Math.cos(i),1.209+.035*(i%3),.725+.095*Math.sin(i)]
    b.rod([.115,1.096,.725],tip,.038,i%2?C.green:C.leaf,7,.007)
  }
  b.ball([.11,1.282,.725],[.056,.048,.053],C.gold)
}

export function duster(b:Art) {
  b.lathe([0,-.061,-.107],[0,.139,.244],[
    [0,0,C.red],[0,.025,C.coral],[.465,.02,C.red],[.496,.019,C.maple],
    [.893,.014,C.gold],[.907,.024,C.teal],[1,.029,C.teal],[1,0,C.teal],
  ])
}

export function plume(b:Art) {
  for(let i=0;i<10;i++) {
    const x=Math.sin(i*2.4)*.058, y=Math.cos(i*2.4)*.041
    b.rod([0,0,0],[x,y,.131],.015,i%2?C.teal:enamel,7,.028)
    b.ball([x,y,.138],[.036,.035,.096],
      [C.mint,0x8bdbea,0x55cfdd,0x3ba6cd,C.white][i%5],8)
  }
  b.ball([0,.006,.223],[.054,.05,.06],C.white)
}

// A ribbed weave with contrasting selvedges and a short tasseled hem.
export const panelLength=.122
export function towelRow(b:Art,row:number) {
  const vertex=(i:number,v:number):V=>[(i-6)*.054,-v*panelLength,.008*Math.sin(i*1.91)*Math.sin(Math.PI*v)]
  const field=[0,.18,.31,.65,.85,1]
  for(let i=0;i<12;i++) for(let j=0;j<field.length-1;j++){
    const c=i===0||i===11||row===4&&j===4 ? 0x287b91 :
      i===1||i===10||row===0&&j===1||row===4&&(j===0||j===2) ? C.cream :
        row===4&&j===1?C.coral:i%2?0x64d4c8:0x58cfc9
    const u=field[j],v=field[j+1]
    b.quad(vertex(i,u),vertex(i,v),vertex(i+1,v),vertex(i+1,u),c)
    b.quad(vertex(i,u),vertex(i,v),vertex(i+1,v),vertex(i+1,u),c,true)
  }
  if(row===4) for(let i=0;i<=12;i++){
    const a=vertex(i,1)
    b.rod(a,[a[0],a[1]-.031,a[2]],.007,C.cream,6,.005)
  }
}

export function bin(b:Art) {
  b.lathe([0,.003,0],[0,.614,0],[
    [0,0,C.ink],[0,.192,C.teal],[.051,.199,0x51bba2],[.842,.215,0x51bba2],
    [.91,.216,C.teal],[.91,.235,C.teal],[.978,.235,C.mint],[1,.23,C.mint],
    [1,.205,C.teal],[.077,.177,0x235955],[.077,0,C.teal],
  ],24)
  for(const s of pair) {
    b.pipe(.016,C.teal,[s*.201,.501,0],[s*.258,.501,0],[s*.258,.553,0],[s*.212,.553,0])
  }
  b.rod([0,.316,.195],[0,.316,.219],.109,C.cream,16)
  b.face([[-.068,.266],[-.011,.266],[.053,.308],[.069,.389],[.008,.377],[-.045,.34]],
    .223,.012,C.green)
  b.rod([-.061,.251,.231],[.024,.342,.231],.007,C.leaf)
}

export function sack(b:Art) {
  const blue=0x495972
  b.lathe([0,-.519,0],[0,0,0],[
    [0,0,C.ink],[0,.095,C.ink],[.066,.157,blue],[.263,.18,blue],[.534,.168,blue],
    [.716,.131,blue],[.864,.051,C.ink],[.88,.043,C.coral],[.954,.044,C.coral],
    [.954,.028,blue],[1,.035,blue],[1,0,blue],
  ],13)
  for(let i=0;i<7;i++) {
    const x=Math.cos(i*2*Math.PI/7), z=Math.sin(i*2*Math.PI/7)
    b.rod([x*.145,-.247,z*.145],[x*.044,-.073,z*.044],.028,0x5d728a,6,.013)
  }
  for(const s of pair) {
    b.pipe(.022,blue,[0,-.057,0],[s*.066,-.017,0],[s*.059,.022,0],[0,.015,0])
    b.ball([s*.062,.001,0],[.028,.034,.024],blue,7)
  }
}

export function dustpan(b:Art) {
  b.box(.134,.011,0,.268,.016,.31,C.mint,.015,C.teal)
  b.box(.009,.012,0,.026,.021,.318,C.ink,.005)
  b.box(.26,.062,0,.019,.114,.304,C.teal,.009)
  for(const s of pair){
    b.face([[.006,.009],[.259,.009],[.259,.117],[.172,.117],[.079,.054]],
      s*.149,.015,C.teal)
  }
  b.rod([.248,.091,0],[.364,.295,0],.024,C.teal)
  b.rod([.302,.186,0],[.363,.294,0],.03,C.gold)
  b.ball([.365,.297,0],[.029,.029,.029],C.coral)
}

export function handBrush(b:Art) {
  for(let i=-4;i<=4;i++) {
    b.rod([-.017,.088,i*.018],[.006,.008,i*.024],
      .014,i%2===0?straw:honey,7,.02)
  }
  b.box(-.019,.093,0,.061,.045,.199,C.oak,.015)
  b.box(-.019,.119,0,.058,.014,.187,C.maple,.009)
  b.rod([-.017,.101,0],[-.136,.278,0],.017,C.oak,9,.024)
  b.rod([-.077,.191,0],[-.136,.278,0],.025,C.coral,9)
}
