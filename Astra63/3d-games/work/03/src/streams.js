import {STEP,islandTile,hypot,sin,cos,rng,TAU,abs} from './game.js'
import {tint} from './draw.js'

// Channel widths follow contiguous columns of the same walkable grid used
// by the character. Each column spills independently over its last tile.
function spring(island,left,width,source,radius,shift=0){
  const x=STEP*(left+(width-1)*.5)
  const channels=[]
  for(let j=0;j<width;j++){
    const px=(left+j)*STEP
    let end=0
    while(islandTile(island,px,(end+1)*STEP))end++
    // The two garden exits point diagonally across an inside bank.
    const trim=(island===2||island===3)&&abs(px)<6?.35:0
    channels.push({x:px+Math.sign(px)*trim*.5,z:(end+.5)*STEP,w:STEP-trim})
  }
  return {island,x,z:source,sx:x+shift,r:radius,channels}
}
export const streams=[
  spring(1,-4,2,3.57,1.15,-.31),
  spring(2,7,2,3.16,.96,.07),
  spring(3,-8,2,3.18,.98,-.04),
  spring(4,-6,3,9.37,1.36,.02),
  spring(4,5,2,9.4,1.11,-.09)
]
export function wet(i,x,z,extra=0){
  return streams.some(q=>q.island===i&&(hypot(x-q.sx,z-q.z)<=q.r+extra||
    z>=q.z-extra&&q.channels.some(ch=>z<=ch.z+extra&&abs(x-ch.x)<ch.w/2+extra)))
}
const foam=0xe3ffff
const water=[0x11b8e9,0x11cfed,0x35d9f4,0x67eafe,0x3cdaf3,0x2ebeea]
const rims=[0x829294,0xb0b5a3,0x869394,0xc5c298,0x71827f]
export function springs(m,i){
  const random=rng(379108+i*833)
  const pick=list=>list[Math.floor(random()*list.length)]
  const b=m.box.bind(m)
  for(const q of streams)if(q.island===i){
    const {r,sx,z}=q
    // Low stone ring around a little bubbling pool, open toward the outlet.
    for(let j=-5;j<=5;j++){
      const dx=j/5,a=.2*r,depth=r*Math.sqrt(1-dx*dx*.88)
      b(sx+r*dx,.004,z,a,.079,depth*2,Math.abs(j)>3?0x5ce9ee:0x24cde8,0,0,0,3)
    }
    for(let j=0;j<16;j++){
      const a=1.12+j*(TAU-2.24)/15,x=sx+r*1.03*sin(a),zz=z+r*1.04*cos(a)
      const h=(.12+random()*.22)*(1.03-.27*cos(a))
      b(x,h*.43,zz,.19+r*.24,h,.33+random()*.18,pick(rims))
      if(j%3===1)b(x,h,zz,.34,.069,.34,0x89bd3f)
    }
    for(let n of [-1,1]){
      const x=sx+n*r*.59,zz=z-r*.79
      for(let j=0;j<6;j++){
        const h=.15+random()*.41,dx=random()*.4-.2,dz=random()*.3-.14
        b(x+dx,h*.5,zz+dz,.056,h,.065,j%2?0x63b53d:0x44883a,0,-dx)
        if(j===0||j===3)b(x+dx,h,zz+dz,.115,.174,.102,j===3?0xf19a28:0xffe275)
      }
    }
    // A small rock cleft feeds the water into the pool.
    for(let j=-1;j<=1;j++){
      const h=(j===0?.63:.43)+random()*.22
      b(sx+j*.37,h*.46,z-r*.81,.476,h,.55,pick(rims))
      b(sx+j*.37,h*.965,z-r*.81,.51,.079,.584,0x7db744)
    }
    b(sx,.224,z-r*.81+.3,.371,.41,.126,0x56e6fe,0,0,0,4)
    b(sx,.104,z-r*.81+.36,.534,.172,.29,foam,0,0,0,1)
    for(const ch of q.channels){
      const len=ch.z-z
      // A continuous lip, stair-stepped overhang and irregular filaments.
      b(ch.x,-.033,z+len*.5+.072,ch.w,.171,len+.196,0x2ad5ec,0,0,0,3)
      b(ch.x,.012,ch.z-.19,ch.w,.097,.34,0x78ecfb,0,0,0,3)
      for(let j=0;j<4;j++){
        const x=ch.x+ch.w*(j-1.5)*.25
        const w=ch.w*.25,h=22+random()*11,d=random()*.18
        const c=pick(water)
        b(x,-.13,ch.z+.126,w,.365,.414,tint(c,1.16),0,0,0,4)
        b(x,-.43,ch.z+.193+d*.58,w,.425,.477,c,0,0,0,4)
        b(x,-h*.5-.46,ch.z+.235+d,w,h,.451,c,0,0,0,4)
        if(random()>.32)b(x,-h*.45-.9,ch.z+.444+d,.072,h*.83,.136,0x93f6ff,0,0,0,4)
        const white=random()>.28
        b(x,.074+random()*.032,ch.z+random()*.24-.116,w,white?.124:.074,.24+random()*.23,white?foam:0x90faff,0,0,0,1)
      }
    }
  }
}
// Small cubic droplets follow short arcs, with independent phases across
// each lip. The main sheets and pool highlights animate in the shader.
export function spray(m,q,t){
  for(let j=0;j<q.channels.length;j++){
    const ch=q.channels[j]
    for(let k=0;k<11;k++){
      const seed=j*11+k+q.x,phase=(t*(.89+.14*sin(seed*43))+k*.38+j*.41)%1
      const s=(.07+.043*cos(seed*13))*(1-phase*.4)
      const x=ch.x+ch.w*.53*sin(seed*57)+.114*phase*cos(seed*19)
      const z=ch.z+.046+phase*(.82+.52*sin(seed*79))
      const y=.086+(1.72+.82*cos(seed*11))*phase-6.35*phase*phase
      m.box(x,y,z,s,s*(1+phase*.95),s,k%3===0?0x8cffff:0xf0ffff,0,phase*2,0,1)
    }
  }
  for(let k=0;k<8;k++){
    const a=t*.73+k*TAU*.125,h=(t*1.53+k*.415)%1
    const scale=.099*(1-h*.69)
    m.box(q.sx+sin(a)*h*.45,.064+h*.83*(1-h),q.z-q.r*.41+h*.34*cos(a),scale,scale,scale,foam,0,a,0,1)
  }
}
