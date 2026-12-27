import type { Object3D } from 'three'
import { Paper, TAU, ring, type Knot } from './keepsakesArt'
import { bow, gift, proposal } from './keepsakesGifts'
import { letter, print, ticket } from './keepsakesPaper'

const ivory=0xfff1cb, gold=0xffc761, coral=0xf24b65, pine=0x14595b, fern=0x4da37a
const {sin,cos,PI}=Math

function rose(p:Paper,r:number,base:number,edge:number) {
  p.turned(base,[[-r*.84,.19*r,.55],[-r*.3,.71*r,.7],[.08*r,.72*r],[.37*r,.32*r],[.52*r,.14*r]],10)
  // Each overlapping petal curls outward at the edge and tapers at its base.
  for(const [layer,n] of [6,5,4].entries()){
    const radius=r*(1-.27*layer)
    for(let i=0;i<n;i++){
      const offset=TAU*i/n+layer*.36
      const lip=(u:number,v:number):Knot=>{
        const arch=1-u*u
        const a=offset+1.26*u*PI/n+.33*v
        const d=radius*(.38+.56*v+.12*arch*v-.08*u)
        const y=r*(-.55+.23*layer+v*(.59+.34*arch-.14*layer+.12*u))
        return [d*sin(a),y,d*cos(a),.51+.49*v+.09*arch]
      }
      p.sheet(layer===0||i%3===0?edge:base,[0,.65,1].map(v=>[-1,-.5,0,.5,1].map(u=>lip(u,v))))
    }
  }
}

function bouquet(p:Paper) {
  // Bare stems and a wrapped 64 mm grip allow both hands to hold it together.
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    p.wire(i%2?pine:fern,[19*sin(a),-134.29+i%3*3,19*cos(a)],[9*sin(a),-35,9*cos(a)],7)
  }
  p.turned(0x2d7170,[[-105,29,.74],[-88,31],[-45,31,.84],[51,32],[78,38]],16)
  for(const y of [-97,-90,38,46])p.turned(gold,[[y,32],[y+3,32]],16)
  // A cream inner wrap peeks out above alternating teal paper folds.
  for(const inside of [true,false]){
    const rim=(level:number)=>ring<Knot>(40,(a,i)=>{
      const flare=i%4===0?1:i%4===2?-.4:.5
      const radius=32+level*((inside?91:104)+flare*9)
      const top=193-27*cos(a)+13*cos(5*a)+(inside?25:0)
      return [radius*sin(a),51+level*(top-51),radius*cos(a),.82+.15*flare+.1*level]
    })
    if(inside)p.sheet(ivory,[rim(0),rim(1)],true)
    else {
      p.sheet(pine,[rim(0),rim(.92)],true)
      p.sheet(gold,[rim(.92),rim(.955)],true)
      p.sheet(pine,[rim(.955),rim(1)],true)
    }
  }
  p.at([0,47,40],[.88,0,0],()=>bow(p,coral,0xffb399))
  // Foliage extends slightly beyond the buds. The bevel along each blade
  // catches the key light from either side when the recipient takes the stems.
  for(let i=0;i<16;i++){
    const a=TAU*(i+.48)/16
    const y=i%2?267:244
    p.at([0,0,0],[0,a,0],()=>{
      const base:Knot[]=[[-7,158,81,.6],[0,164,88,.77],[7,158,81,.6]]
      const mid:Knot[]=[[-23,211,128,.83],[0,231,142],[21,207,124,.71]]
      const tip:Knot[]=[[-3,y-6,161],[3,y,165,1.12],[6,y-8,161,.87]]
      p.sheet(i%3?fern:0x92c27e,[base,mid,tip])
      if(i%2===0){
        p.wire(fern,[0,162,97],[-3,260,136],1.7,5)
        for(const s of [-1,1])p.bead(ivory,[s*5,261+6*s,135],[7,8,7],5)
      }
    })
  }
  roseAt(0,304.88,0,52,0,0,coral,0xff8b8d)
  function roseAt(x:number,y:number,z:number,r:number,tilt:number,turn:number,c:number,e:number){
    p.at([x,y,z],[tilt,turn,0],()=>rose(p,r,c,e))
  }
  for(let i=0;i<5;i++){
    const a=i*TAU/5+.37
    roseAt(66*sin(a),278,66*cos(a),42,.43,a,i%2?0xc42d59:0xff9477,i%2?0xff5874:0xffceb0)
  }
  for(let i=0;i<8;i++){
    const a=i*TAU/8-.02
    roseAt(103*sin(a),240+7*sin(a*3),103*cos(a),45,.82,a,i%2?coral:0xf0aa72,i%2?0xff8b8d:ivory)
  }
}

const candles=[
  [-31,-8,0xf25368],[31,-8,0x218789],[0,27,0xffae3e],
]
function cake(p:Paper) {
  p.turned(0xffeedc,[[-5,111,.79],[-3,140],[-1,150],[4,150],[6,145],[3,125]],40)
  p.turned(gold,[[2,150],[4,150]],40)
  p.turned(0xe79a5e,[[3,124,.7],[8,126],[100,126],[108,118]],32)
  p.turned(ivory,[[31,127],[46,127]],32)
  p.turned(0xed5a66,[[46,127],[57,127]],32)
  p.turned(ivory,[[57,127],[64,127]],32)
  const top=(level:number)=>ring<Knot>(96,a=>{
    const y=92-((1+cos(16*a))*.5)**1.7*(12+6*cos(8*a))
    const r=level===0?126:level===1?128:level===2?128:123
    return [r*sin(a),[y,y+3,109,115][level],r*cos(a),[.69,.95,1,1][level]]
  })
  p.sheet(0xfff2d9,[top(0),top(1),top(2),top(3)],true)
  p.turned(0xfff2d9,[[111,122],[115,123]],96)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    p.at([95*sin(a),115,95*cos(a)],[.26,a,0],()=>{
      p.turned(0xe73651,[[-5,13,.6],[7,19],[23,15],[35,8,1.12],[38,2,1.26]],12)
      for(let j=0;j<6;j++){
        const u=TAU*j/6
        // Keep seed positions on the berry's curved skin.
        p.at([0,0,0],[0,u,0],()=>{
          p.at([0,11,18.2],[-.24,0,0],()=>p.paint(ivory,0,0,.3,1.9,3))
          p.at([0,23,15],[-.35,0,0],()=>p.paint(ivory,0,0,.3,1.7,3))
        })
      }
      const leaf=(r:number,y:number)=>ring<Knot>(12,(u,j)=>[r*sin(u),y+(j%2?0:6),r*cos(u)])
      p.sheet(fern,[leaf(10,-4),leaf(20,1)],true)
    })
    const b=a+PI/8
    p.at([95*sin(b),115,95*cos(b)],[0,b,0],()=>{
      p.sheet(0xfff7e1,[[-2,14],[8,18],[17,13],[24,6],[30,1]].map(([y,r])=>
        ring<Knot>(12,(u,j)=>{
          const d=j%2?r*.68:r
          return [d*sin(u+y*.035)+.009*y*y,y,d*cos(u+y*.035),j%2?.83:1]
        })),true)
    })
  }
  for(const [x,z,tint] of candles){
    p.turned(tint,[[114,5],[163,5],[164,4]],10,x,z)
    p.turned(0x613344,[[164,1],[168,1]],5,x,z)
    const stripe=(a:number)=>[0,1].map<Knot>(k=>[x+5.15*sin(a),116+2.5*a+4*k,z+5.15*cos(a)])
    p.sheet(ivory,Array.from({length:31},(_,i)=>stripe(i*.55)))
  }
}

// The caller moves these three flames together relative to the plate during
// the exhale. All three fit inside the cake once lowered by 92 mm.
function flames(p:Paper) {
  for(const [x,z] of candles){
    p.turned(0xff8a28,[[167,1],[173,7.5],[179,5.5],[191,.35]],9,x,z)
    p.bead(0xfff6a5,[x,174,z],[7.9,6.5,7.9])
  }
}

const models={
  bouquet, giftRose:(p:Paper)=>gift(p,false), giftTeal:(p:Paper)=>gift(p,true),
  ringBox:proposal, letter, cake, flames, ticket, print,
}

export function keepsake(kind:keyof typeof models):Object3D {
  const p=new Paper()
  models[kind](p)
  const model=p.mesh()
  if(kind==='flames'){
    model.material.emissive.setHex(0xff9213)
    model.material.emissiveIntensity=.48
  }
  return model
}
