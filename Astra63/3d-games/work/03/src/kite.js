import {sin,cos,clamp,hypot,TAU,reel} from './game.js'
import {camera} from './draw.js'
import {traveler} from './actors.js'

const red=0xfb3541,ruby=0xac1739,cream=0xfff1c6,gold=0xffbe17,navy=0x113652,cyan=0x0ee9e3
export const targets=[[.18,.346],[.328,.594],[.476,.256],[.631,.493],[.805,.296]]
export function startKite(mask){
  return {x:.437,y:.437,vx:0,vy:0,mask,time:0,hit:[],aim:null}
}
function drift(i,t){
  const [x,y]=targets[i]
  return [x+.015*sin(1.02*t+i*5),y+.024*cos(1.43*t+i)]
}
export function flyKite(k,x,y,dt,aspect,height=720){
  k.time+=dt
  if(x||y)k.aim=null
  if(k.aim){
    x=(k.aim.x-k.x)*10*aspect
    y=(k.aim.y-k.y)*10
  }
  // A steady pull on the bridle, with a short, damped settling time.
  const speed=.82*Math.min(1,aspect*1.54)/Math.max(1,hypot(x,y))
  const f=1-Math.exp(-dt*17),wind=.022*sin(k.time*2.33)
  k.vx+=((x*speed+wind)/aspect-k.vx)*f
  k.vy+=(y*speed+.019*cos(k.time*2.78)-k.vy)*f
  const edge=Math.min(.184,.16/aspect)
  k.x=clamp(k.x+k.vx*dt,edge,1-edge)
  k.y=clamp(k.y+k.vy*dt,height<=410?.269:.218,.684)
  for(let j=0;j<5;j++)if(!(k.mask&1<<j)){
    const [u,v]=drift(j,k.time)
    if(hypot((u-k.x)*aspect,v-k.y)<.1*Math.min(1,aspect*1.45)){
      k.mask|=1<<j
      k.hit[j]=k.time
      return true
    }
  }
  return false
}
function line(m,a,b,w,c){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  m.box(a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,hypot(x,y,z)+w*.38,w,w,c,Math.atan2(z,x),Math.atan2(y,hypot(x,z)),0,1)
}
function spool(m,a,b,t,w){
  m.frame()
  let last=a
  for(let j=1;j<=16;j++){
    const r=j/16,sag=4*r*(1-r)
    const pt=[a[0]+(b[0]-a[0])*r+.088*sag*sin(t*2+r*4),a[1]+(b[1]-a[1])*r-sag*.317,a[2]+(b[2]-a[2])*r]
    line(m,last,pt,w,cream);last=pt
  }
}
// The center spar bows toward the viewer. The two folds catch the wind at
// different angles, and the tails follow their attachment points with a lag.
export function kite(m,pos,yaw,pitch,t,k,lean,lit){
  const c=cos(lean),s=sin(lean),u=cos(pitch),v=sin(pitch)
  m.frame(...pos,yaw,k)
  function p(x,y,z=0){
    const l=s*x+c*y
    return [c*x-s*y,u*l-v*z,v*l+u*z]
  }
  function silk(a,b,c,d,col){
    m.facet(a,b,c,d,col,1)
    m.facet(c,b,a,d,col,1)
  }
  const base=p(0,-.641,.093),peak=p(0,.779),mid=p(0,.038,.218)
  for(const side of [-1,1]){
    const flap=.107*sin(t*4.35+side)-.11
    const edge=p(side,.109,flap)
    const top=p(side*.561,.257,flap*.29)
    const low=p(side*.298,-.249,.118)
    silk(peak,edge,top,null,gold)
    silk(top,edge,mid,null,side===1?red:0xe8203b)
    silk(peak,top,mid,null,side===1?0xff5a36:red)
    silk(mid,edge,low,null,ruby)
    silk(low,edge,base,null,side===1?red:0xdf1639)
    silk(mid,low,base,null,side===1?0xff7620:0xf04017)
    for(let j=0;j<3;j++){
      const x=.32+j*.176,h=.257-j*.054
      silk(p(side*x,h,.169),p(side*(x+.118),h-.04,.17),
        p(side*(x-.025),h-.189,.184),p(side*(x-.108),h-.166,.183),j===2?gold:cream)
    }
    line(m,peak,edge,.028,ruby);line(m,edge,base,.026,gold)
    let a=p(side*.377,-.357,.014)
    for(let i=1;i<=17;i++){
      const r=i/17,f=t*4.5-r*5.1,x=side*(.377+.29*r)+r*(.141*sin(f)+1.06*lean)
      const b=p(x,-.357-r*(1.079-.122*sin(f*.72+side)),.071*r*cos(f))
      line(m,a,b,.054,i%5===0?cream:side===1?cyan:red)
      if(i%5===0){
        for(const d of [-1,1])line(m,b,[b[0]+d*.093,b[1]+.061*d*sin(f),b[2]],.091,gold)
      }
      a=b
    }
  }
  const diamond=(r,z,col)=>silk(p(0,r,z),p(r,0,z),p(0,-r,z),p(-r,0,z),col)
  diamond(.284,.244,gold);diamond(.201,.251,navy);diamond(.133,.26,lit?cream:cyan)
  if(lit)for(let j=0;j<12;j++){
    const a=j*TAU/12+t*.6
    m.box(...p(1.24*sin(a),.83*cos(a),.062),.051,.051,.051,j%2?gold:cream,t,.785,0,1)
  }
}
export function fieldKite(m,s,t){
  const {x,z}=reel
  m.frame(x,1.65,z,.62)
  m.box(0,.862,0,.143,1.72,.145,0x813c2a)
  m.box(0,.496,0,.491,.216,.455,0xad5026)
  for(let j=0;j<3;j++)m.box(0,.733+.112*j,0,.267,.105,.267,j===1?red:cream)
  if(s.stars===31){
    const point=[15.42+1.15*sin(.95*t),12.28+.69*cos(1.16*t),-.49+.82*sin(.92*t)]
    m.box(0,1.878,0,.578,.578,.133,gold,0,.785,0,1)
    m.box(0,1.878,.092,.359,.359,.113,red,0,.785,0,1)
    m.box(0,1.878,.167,.197,.197,.105,cream,0,.785,0,1)
    spool(m,[x,3.37,z],point,t,.032)
    kite(m,point,-.23,0,t,1.73,.19*sin(t*2),true)
  }else{
    kite(m,[x,3.63+.083*sin(2*t),z],.62,.14,t,.881,.13*sin(2.7*t),false)
  }
}
export function star(m,x,y,z,yaw,w,t){
  m.frame(x,y,z,yaw,w)
  for(const [r,h,col] of [[1.12,0,0xbe5d00],[1,.036,0xffbf12],[.75,.058,0xffed58],[.38,.076,0xffffd5]]){
    const vertex=j=>{
      const a=j*TAU/10+.138*sin(t*2.65),q=j%2?r*.55:r
      return [sin(a)*q,cos(a)*q,h]
    }
    for(let j=0;j<10;j++)m.facet([0,0,h],vertex(j+1),vertex(j),null,col,1)
  }
  for(let i=0;i<3;i++){
    const a=t*2.71+i*2.095
    m.box(1.294*sin(a),1.294*cos(a),0,.126,.126,.126,cream,0,.785,0,1)
  }
}
export function festival(m,s,k,aspect){
  const t=k.time,narrow=aspect<.95,yaw=narrow?.22:-.09
  const cam=camera(15.69,3.09,8.84,yaw,-.357,narrow?1.34:1.207,aspect)
  const sky=(x,y,d)=>cam.eye.map((v,i)=>v+d*(cam.look[i]+(2*x-1)*cam.right[i]/cam.lens[0]+(1-2*y)*cam.up[i]/cam.lens[1]))
  const depth=4.62,h=2*depth/cam.lens[1],size=h*Math.min(1,aspect*1.16)
  const tx=narrow?16.62:14.61,angle=yaw+.25+.41*(k.x-.5)
  traveler(m,tx,1.723,2.4,angle,t,{ground:true,run:0,taken:s.taken,blue:s.blue,kite:true})
  const pos=sky(k.x,k.y,depth)
  spool(m,[tx+.714*cos(angle),2.977+.012*sin(t*2),2.4+.714*sin(angle)],pos,t,.014)
  const won=k.mask===31
  kite(m,pos,yaw,.31,t,.145*size,-.351*k.vx*aspect+.106*sin(t*2.36),won)
  if(won)for(let j=0;j<53;j++){
    const u=(.214*t+j*.618)%1
    const pt=sky((.582*j+.046*sin(3*u+j)+1)%1,.79-u*.74,5.7+sin(j))
    const w=.015*size*sin(u*Math.PI)
    m.frame(...pt,t+j)
    m.box(0,0,0,w,w*1.64,w,j%3?gold:cream,t,j+t*2,0,1)
  }
  for(let i=0;i<5;i++){
    const [x,y]=drift(i,t)
    if(!(k.mask&1<<i))star(m,...sky(x,y,depth+.44),yaw,.059*size,t+i)
    else{
      const u=(t-k.hit[i])/.84
      if(!(u>=0&&u<1))continue
      m.frame(...sky(x,y,depth),yaw,.101*size)
      for(let j=0;j<22;j++){
        const a=j*2.4,r=u*(.81+j%5*.32),w=.158*(1-u)
        m.box(sin(a)*r,cos(a)*r-u*u*.8,.44,w,w*1.31,w,j%3?gold:cream,t,a,0,1)
      }
    }
  }
  return cam
}
