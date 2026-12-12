import {TAU,sin,cos,clamp,trace,ringTime,ringOffset,ringAligned} from './game.js'

// Three nested bands give the ring a bright inner lip and a bronze outer rim.
function hoop(m,t,ready){
  const b=(x,y,z,w,h,d,col,a=0)=>m.box(x,y,z,w,h,d,col,0,a,0,1)
  const rim=ready?0x047269:0x972f0e,band=ready?0x30ffcc:0xffbc15
  const n=28
  for(let j=0;j<n;j++){
    const a=TAU*j/n,x=cos(a),y=sin(a),len=10.6/n
    b(x*1.55,y*1.55,0,.244,len,.22,rim,a)
    b(x*1.53,y*1.53,.082,.19,len,.137,j%7===1?0xfffbba:band,a)
    b(x*1.463,y*1.463,.166,.066,len*.95,.05,0xfffee2,a)
  }
  for(const d of [-1,1]){
    for(let j=0;j<3;j++){
      const len=.99-.22*j,x=d*(1.52+len*.44),y=.19-j*.216+.15*len
      b(x,y,0,len+.067,.298,.15,ready?rim:0xbd5318,d*.34)
      b(x,y+.033,.081,len,.212,.129,j===2?band:0xffffdf,d*.34)
    }
    for(const z of [0,1]){
      const x=z?1.53*d:0,y=z?0:1.53*d
      b(x,y,.201,.441,.441,.14,0xb05414,.785)
      b(x,y,.25,.361,.361,.115,0xffe568,.785)
      b(x,y,.31,.258,.258,.067,0x0f5384,.785)
      b(x,y,.35,.163,.163,.05,0x3affff,.785)
    }
  }
  for(let j=0;j<14;j++){
    const a=TAU*j/14+t*.95,r=1.76+.22*sin(3*a+t)
    b(r*cos(a),r*sin(a),.04,.068,.11,.073,j%2?0xffffff:band,a)
  }
  const k=.43+.04*sin(6*t)
  for(let j=0;j<2;j++){
    b(0,0,.04,.32,k*2.36,.16,0xcf631e,j*1.571)
    b(0,0,.13,.23,k*2.12,.16,0xffde22,j*1.571)
    b(0,0,.239,k*.68,k*.69,.09,0xfffee2,.785)
  }
}
// Leave a broken, expanding ring at the plane the traveler crossed.
function ripple(m,u){
  const scale=(1-u)**2,r=1.65+1.61*(1-scale)
  for(let j=0;j<32;j++){
    const a=TAU*j/32+.32*u,x=cos(a),y=sin(a)
    const bar=(rad,z,w,h,col,rot=a)=>m.box(x*rad,y*rad,z,w*scale,h*scale,.062*scale,col,0,rot,0,1)
    bar(r,.03,.158,.284,0xffb225)
    bar(r-.08,.073,.091,.264,0xfffbd7)
    bar(r+.31,.16,.086,.15,0x54ffdc)
    if(j%4===0){
      const d=r+.52+u*(1+.41*sin(j*3))
      bar(d,.16,.276,.276,0xffba1d,.785)
      bar(d,.22,.084,.56,0xfffce4,0)
      bar(d,.22,.44,.086,0xfffce4,0)
    }
  }
}
export function windRing(m,s,t){
  const p=s.flight
  if(!p.open)return
  const phase=s.flightTime/p.duration
  const q=trace(p,ringTime,p.side*ringOffset)
  if(s.rings.has(p.ring)){
    const age=s.flightTime-p.duration*ringTime
    if(age<.34){
      m.frame(q.x,q.y+1.25,q.z,p.yaw)
      ripple(m,age/.34)
    }
    return
  }
  const scale=clamp(Math.min(phase*9,(ringTime+.13-phase)*7.7),0,1)
  if(scale<=0)return
  m.frame(q.x,q.y+1.25,q.z,p.yaw,scale)
  hoop(m,t,ringAligned(p))
}
