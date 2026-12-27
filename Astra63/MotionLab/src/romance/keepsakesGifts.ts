import { Paper, rect, ring, type Knot } from './keepsakesArt'
const gold=0xffc466,rose=0xf35764,ivory=0xffedc9

// The loops have a visible opening along Z. The underside turns back under
// the knot, with a pinched centre and lighter selvedges along both edges.
export function bow(p:Paper,satin:number,trim:number){
  for(const s of [-1,1]){
    const loop:Knot[]=[
      [0,11,0,.82],[23,33,1],[42,40,1],[52,36,0],[55,28,0],
      [50,16,0],[33,10,-2,.7],[16,8,-1,.62],[0,12,0,.55],
    ]
    const strip=(u:number,i:number):Knot=>{
      const [x,y,z,t=1]=loop[i]
      return [x*s,y+u*3*s,z+u*(6+.12*x),t*(1+.1*u)]
    }
    for(const [a,b,color] of [[-1,-.83,trim],[-.83,.83,satin],[.83,1,trim]])
      p.sheet(color,loop.map((_,i)=>[strip(a,i),strip(b,i)]))
    const end=s>0?50:40
    p.sheet(satin,[
      [[0,10,1,.68],[s*2,10,2,.65],[s*5,10,3,.6]],
      [[s*24,7,10],[s*20,10,17],[s*15,8,25]],
      [[s*(end+16),2,32],[s*end,4,34],[s*end,2,49]],
    ])
  }
  p.block(satin,[0,14,1],[26,23,26],7,4)
  p.block(trim,[0,14,1],[7,24,27],2,1)
}

export function gift(p:Paper,teal:boolean){
  const paper=teal?0x16606b:0xe96278, lid=teal?0x249289:0xff9396
  const satin=teal?0xffae52:ivory, trim=teal?0xffebad:gold
  p.block(paper,[0,-12.5,0],[172,97,147],6,2.4)
  p.block(teal?0x11313f:0x98384f,[0,35,0],[173,4,148],4,1)
  p.block(lid,[0,49,0],[176,24,151],5,2)
  p.block(trim,[0,40.5,0],[176.4,2,151.4],5)
  // The two bands leave the ends of each box unobstructed for the exchange.
  p.block(satin,[0,0,0],[24,125,153],2,1)
  p.block(satin,[0,0,0],[178,124,23],2,1)
  for(const s of [-1,1]){
    p.at([0,0,0],[0,s===1?0:Math.PI,0],()=>{
      for(const x of [-1,1]){
        p.star(trim,x*52,-10,73.8,12)
        p.disc(ivory,x*35,7,73.8,2.3,8)
        p.disc(ivory,x*69,-27,73.8,2.3,8)
        p.paint(trim,x*9,-1,76.58,1.9,120)
      }
    })
  }
  p.at([0,62,0],[0,teal?-.17:.15,0],()=>bow(p,satin,trim))
}

export function proposal(p:Paper) {
  const velvet=0x76263e, berry=0xb33351, wine=0x411833
  // Base spans ±46.5 mm in X and ±41 mm in Z, with an inset velvet tray.
  p.block(velvet,[0,-1,0],[93,50,82],15,6)
  p.block(gold,[0,20,0],[93,2.6,82],15,.5)
  p.block(berry,[0,23,0],[90,6,79],14,2)
  p.block(wine,[0,25.5,0],[81,3,70],11,1.2)
  p.block(gold,[0,17,40.1],[18,10,2.2],1,.55)
  p.heart(rose,0,17,41.35,4)
  // A narrow slot separates the two velvet rolls holding the lower arc of the band.
  for(const s of [-1,1]){
    p.block(0x511836,[0,26.5,7+s*12],[62,5,19],8,2)
  }
  // Recess the open lid behind the stone. Its gilded lining faces the recipient.
  p.at([0,26.37,-32],[-.32,0,0],()=>{
    p.cut(velvet,7,rect(0,45,92,90,14),18)
    p.cut(gold,8,rect(0,45,89,87,13),1.5)
    p.cut(berry,9.5,rect(0,45,86,84,12),2)
    p.cut(ivory,10.4,rect(0,45,74,72,10),1.7)
    p.heart(0xd99c58,0,61,10.6,8.3)
    for(const s of [-1,1])p.star(0xbc7254,17*s,57,10.6,3)
    p.at([0,0,-11.1],[0,Math.PI,0],()=>p.star(gold,0,46,0,11))
  })
  // A tilted gold hoop, four prongs and a faceted two-tone solitaire.
  p.at([0,37,6],[-.19,0,0],()=>{
    const tube=ring(24,a=>ring<Knot>(8,b=>[
      (13.4+2.1*Math.cos(b))*Math.cos(a),
      (13.4+2.1*Math.cos(b))*Math.sin(a),-2.1*Math.sin(b),1-.25*Math.sin(b*2),
    ]))
    p.sheet(gold,[...tube,tube[0]],true)
    for(const s of [-1,1]){
      p.bead(ivory,[s*11,9,0],[3,3,3])
      for(const z of [-3,3])p.wire(gold,[s*4,12,z],[s*7,20,z],1.2)
    }
    p.turned(gold,[[11,4],[16,7],[16.8,7,.67]],8)
    for(let i=0;i<8;i++){
      const side=(k:number,y:number,r:number):Knot=>[r*Math.sin(k*Math.PI/4),y,r*Math.cos(k*Math.PI/4)]
      p.sheet([0x68ddfa,0xceeefa,0x91badc,0xffffff][i%4],[
        [side(i,15,3),side(i+1,15,3)],
        [side(i,21,9),side(i+1,21,9)],
      ])
      p.sheet(i%2?0xacfff8:0xffffff,[
        [side(i,21,9),side(i+1,21,9)],
        [side(i,26,5.1),side(i+1,26,5.1)],
      ])
    }
    p.turned(0xffffff,[[25.7,5],[26.1,5]],8)
  })
}
