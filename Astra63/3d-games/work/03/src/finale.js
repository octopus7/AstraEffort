import {Mesh,camera} from './draw.js'
import {sin,cos,islands,TAU} from './game.js'
import {chick} from './friends.js'
import {mount,sockets} from './relics.js'
import {castleMotion,crystal,sails,traveler} from './actors.js'

const blue=0x19457a,gold=0xffb530,ivory=0xfff9cf
const palette=[0xfd4f85,0xffbe20,0x28e8ff,ivory,gold]
// Built only on reaching the gate. Reuse both island meshes and their moving pieces.
function plinth(){
  const m=new Mesh(),b=m.box.bind(m)
  b(0,-.806,0,8.1,.47,4.8,0xf7d089)
  b(0,-.573,0,7.94,.11,4.65,ivory)
  for(let i=-5;i<=5;i++)b(.69*i,-.485,.11,.687,.135,4.08,i%2?0xffe7ae:0xfff1c7)
  b(0,-.24,-.18,3.41,.498,2.41,blue)
  b(0,-.378,-.18,3.57,.085,2.54,gold)
  b(0,-.055,-.18,3.55,.089,2.49,gold)
  b(0,-.004,-.18,3.46,.061,2.43,0x2566a7)
  for(let j=0;j<18;j++){
    const a=j*TAU/18
    b(.83*sin(a),.033,.83*cos(a),.249,.035,.054,ivory,-a)
    if(j%3===0)b(.64*sin(a),.033,.64*cos(a),.11,.034,.222,gold,-a)
  }
  mount(m,-.211,1.05,.36)
  for(const d of [-1,1]){
    b(d*2.58,-.41,.12,.64,.032,4.16,0xcc323c)
    for(const n of [-1,1])b(d*2.58+.332*n,-.41,.12,.095,.04,4.16,gold)
    for(let j=0;j<4;j++){
      const x=d*(1.72+.82*j)
      b(x,-.086,-1.74,.33,.843,.38,0xffdf96)
      b(x,.335,-1.74,.435,.132,.465,gold)
      b(x,.58,-1.74,.29,.29,.29,ivory,0,.785,0,1)
    }
    for(const h of [-.193,.142])b(3*d,h,-1.74,2.58,.128,.145,ivory)
    for(let j=0;j<14;j++){
      const x=d*(1.98+j*.071),z=1.21+sin(12*j)*.29,h=.24+.18*cos(j*2.7)
      b(x,-.359,z,.39,.306,.356,j%2?0x419338:0x87cc3f)
      b(x,h*.52-.24,z,.05,h,.067,0x248955)
      b(x,h-.219,z,.17,.159,.17,palette[(j*3)%5])
    }
  }
  return m
}
export function celebration(isle,far,sky,render){
  const castle={mesh:isle(4),ox:16.8,oy:-2.9,oz:-42,size:.884,turn:-.31}
  const mill={mesh:isle(3),ox:-18.3,oy:.45,oz:-41,size:.89}
  const stage=[plinth(),castle,mill,far,sky]
  return (m,s,t,w,h,panel)=>{
    const stack=panel.left+panel.width*.5<w*.56
    const wide=stack?w:panel.left,high=stack?panel.top-12:h
    // Shift the optical centre into the free space without stretching the world.
    const focal=Math.min(high,wide*.97)
    const cam=camera(.054*sin(t*.57),1.825,5.5+.04*cos(t*.66),0,.137,2*Math.atan(h*.5/focal),w/h)
    cam.ox=wide/w-1;cam.oy=1-high/h
    m.frame(castle.ox,castle.oy,castle.oz,castle.turn,castle.size)
    castleMotion(m,t,s)
    m.frame(mill.ox,mill.oy,mill.oz-1.3*mill.size,0,mill.size)
    sails(m,t)
    m.frame();sockets(m,s,-.211,1.05,.36)
    traveler(m,0,.043,0,Math.PI+.14*sin(t*1.13),t,s,1.02)
    for(const {bird:b} of s.friends){
      const d=b.side
      chick(m,b,t+.54*d,{x:d*(1.35+.06*sin(t*2.1)),y:.84+.076*d,z:.17,yaw:d*.32,age:5})
    }
    for(const [j,i] of [2,1,3].entries()){
      m.frame((j-1)*.795,2.831-Math.abs(j-1)*.216+.068*sin(3*t+j),-.43,t*1.26+j)
      crystal(m,islands[i].gem,j===1?.428:.334,t)
    }
    m.frame()
    // A looping shower of folded paper behind the party with bright sparks above it.
    for(let j=0;j<138;j++){
      const f=(t*(.22+.028*(j%4))+j*.618)%1
      const x=sin(j*31.74)*(1.1+3.5*f)+.28*cos(j+t*2.3)
      const y=4.28-5.7*f*f,z=-1.03-(j%13)*.23
      const k=(1-f*.5)*(.063+.048*sin(j*3.44))
      m.box(x,y,z,k,k*1.83,.027,palette[j%5],j+t*3.28,t*4+j,j,1)
    }
    for(let j=0;j<28;j++){
      const a=TAU*j/28+t*.27,r=1.96+.34*sin(j*81+t*.42)
      const k=.048+.036*sin(4*t+j*3)
      for(let n=0;n<2;n++)m.box(r*cos(a),1.81+.86*r*sin(a),-.74,.025,k*(n?1.17:2),.027,ivory,0,n*1.571,0,1)
    }
    render(cam,stage,m,t,'finish',true)
    return cam
  }
}
