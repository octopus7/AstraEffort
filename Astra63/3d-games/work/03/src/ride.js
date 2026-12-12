import {sin,cos,TAU,clamp,islands} from './game.js'
import {camera} from './draw.js'
import {traveler} from './actors.js'
import {whale} from './whales.js'

const interval=4.5,quarter=TAU/4,start=3.6,radius=38
const ports=[3,4,2,0],inks=[0xff7535,0x4761ef,0xff4f90,0x17be8d]
const gold=0xffbc13,cream=0xfff6c1
export function board(mask=0){
  const bits=mask===15?0:mask,first=ports.findIndex((_,i)=>!(bits&1<<i))
  return {bits,first,index:first,next:start,time:0,jump:-4,struck:-9}
}
export function leap(r){
  if(r.time-r.jump<1.48)return false
  r.jump=r.time
  return true
}
function arc(r){
  const u=clamp((r.time-r.jump)/1.55,0,1)
  return 4*u*(1-u)
}
export function ferry(r,dt){
  r.time+=dt
  const d=r.next-r.time
  if(d<-.6){
    r.next+=interval
    r.index=(r.index+1)%4
  }else if(d<.16&&d>-.25&&arc(r)>.52&&!(r.bits&1<<r.index)){
    r.bits|=1<<r.index
    r.struck=r.time
    return true
  }
  return false
}
export function rideHud(r){
  const done=r.bits===15,left=r.next-r.time,lit=!!(r.bits&1<<r.index)
  const ready=!lit&&left<1.32&&left>.1
  const count=ports.filter((_,i)=>r.bits&1<<i).length
  const title=document.querySelector('#watch h2'),isle=document.querySelector('#watch header span')
  const status=done?'Cloudwhale friend!':'Sky Bells  '+count+' / 4'
  const name=done?'4 / 4 bells  ·  Joins your flights':islands[ports[r.index]].name
  const button=document.getElementById('sing'),label=button.firstElementChild
  const prompt=done?'Ride again':r.time-r.struck<.82?'Bell rung!':lit?'Bell lit':left<-.2?'Next lap!':r.time-r.jump<1.48?'Soaring!':ready?'Jump now!':'Jump to ring the bells'
  if(title.textContent!==status)title.textContent=status
  if(isle.textContent!==name)isle.textContent=name
  if(label.textContent!==prompt)label.textContent=prompt
  button.classList.toggle('calling',ready||done)
}
function bell(m,r,i,base){
  const a=(i+1)*quarter,t=r.time,age=t-r.struck
  const lit=r.bits&1<<i,hit=i===r.index&&age<1.05
  const tilt=hit?-.66*sin(age*12)*(1-age):.068*cos(3*t)
  m.frame((radius-1.29)*sin(a),base+8.58+(hit?.68*sin(age*3):0),1+(radius-1.29)*cos(a),-a,.91)
  const b=(x,y,z,w,h,d,col,rot=0)=>m.box(x*cos(tilt)-y*sin(tilt),x*sin(tilt)+y*cos(tilt),z,w,h,d,col,0,rot+tilt,0,1)
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const w=1.19-j*.27
      b(side*(.63+w*.5),-.03-.285*j,0,w,.293,.24,j?0xffde82:cream,side*.24)
    }
    b(side*.37,.41,0,.61,.44,.59,inks[i],side*.35)
    b(side*.59,.18,.22,.28,.88,.18,inks[i],side*.48)
  }
  b(0,.51,0,.53,.54,.41,gold,.785)
  b(0,.53,.22,.285,.29,.16,cream,.785)
  for(let j=0;j<6;j++){
    const w=[.79,1.18,1.49,1.52,1.82,2.08][j]
    b(0,.15-.258*j,0,w,.273,w*.76,lit?0x48f7dc:[cream,0xffda44,gold,0xffae13,0xeb8416,gold][j])
  }
  b(0,-1.27,0,2.13,.108,1.64,cream)
  b(.24*sin(tilt*4),-1.51,0,.425,.424,.49,lit?cream:0xe05c18,.785)
  b(0,-.57,.644,.471,.471,.162,0x7b401b,.785)
  b(0,-.57,.74,.324,.324,.131,lit?0x43ebff:inks[i],.785)
  b(-.49,-.39,.6,.112,.49,.086,cream)
  if(hit)for(let j=0;j<32;j++){
    const a=j*2.4,d=(2+j%6)*Math.sqrt(age),w=(1-age)*.22
    b(cos(a)*d,sin(a)*d-1,1+sin(j)*d*.51,w,w*1.5,w,j%3===0?inks[i]:j%2?cream:gold,a+t*6)
  }
}
// Both rides share the seat pivot so the rider's feet always meet the saddle.
function seat(tilt){
  return [1.35*cos(tilt)-1.687*sin(tilt),1.35*sin(tilt)+1.687*cos(tilt)]
}
function saddle(m,s,t,tilt,dx,dy){
  whale(m,t*1.41,true,true,tilt)
  m.box(dx,dy,0,1.53,.19,1.95,0x824126,0,tilt)
  m.box(dx,dy+.126,0,1.647,.126,1.95,0xffc445,0,tilt)
  m.box(dx,dy+.215,0,1.54,.088,1.92,s.blue?0x215ed4:0xe43537,0,tilt)
}
// A single orbit around the playable islands, slowing near the bell towers.
export function ride(m,s,r,aspect){
  const t=r.time,narrow=aspect<.95
  const q=quarter*(1+r.first+(t-start)/interval)
  const a=q-.137*sin(4*q),u=sin(a),v=cos(a)
  const base=4.78-2*v+.29*sin(a*3),rise=arc(r),jump=rise*3.64
  const x=radius*u,z=1+radius*v,y=base+jump+.244*sin(3*t)
  const angle=-a+.26,tilt=.037*sin(t*3)+.32*sin(TAU*clamp((t-r.jump)/1.55,0,1))
  const d=narrow?10.1:12.67
  const width=Math.max(1.08,1.13/Math.max(.43,aspect))
  const fov=2*Math.atan(.5*width)
  const cam=camera(x+u*d,y-jump*.76+4.72,z+v*d,-a+(narrow?.046:.157),.144,fov,aspect)
  for(let i=0;i<4;i++){
    const b=(i+1)*quarter
    if(cos(b-a)>.51)bell(m,r,i,4.78-2*cos(b)+.29*sin(b*3))
  }
  const k=narrow?.66:.756
  m.frame(x,y,z,angle,k)
  const [dx,dy]=seat(tilt)
  saddle(m,s,t,tilt,dx,dy)
  if(r.bits===15){
    for(let j=0;j<3;j++){
      const u=(t*.57+j/3)%1,h=sin(u*3.14),c=j%2?0xff5583:0xff335c
      const x=-1.4-u*5,y=3.1+u*2.36
      for(const d of [-1,1])m.box(x+d*.179*h,y+.2*h,1,.38*h,.38*h,.18*h,c,0,0,0,1)
      m.box(x,y,1,.533*h,.533*h,.19*h,c,0,.785,0,1)
    }
  }
  for(let j=0;j<40;j++){
    const p=(j/40+t*.6)%1,h=.157*(1-p)
    m.box(-4-p*10,1.68*sin(p*6-t*3)+sin(j*73)*1.26,cos(j*4)*1.36,h*2,h,h,j%3?0xbaf8ff:cream,0,.785,0,1)
  }
  traveler(m,x+k*dx*cos(angle),y+k*(dy+.23),z+k*dx*sin(angle),angle+2.14,t,
    {blue:s.blue,ground:true,run:0,taken:s.taken,portrait:true,ride:true,tilt,lift:.22+rise*.78},narrow?1.06:1.15)
  return cam
}

// The rescue takes place at the actual cliff. Fly in under the boots, carry
// the player clear of the lip, and dive away on a separate arc at takeoff.
export const calfTilt=r=>.29+.167*sin(5*r.time)-1.39*r.q
export function rescueView(m,s,cam,aspect){
  const r=s.rescue,{time:t,q,a}=r
  const k=aspect<.95?.481:.628
  if(q<.55){
    const approach=Math.max(0,1-t/.32)**2
    const tilt=calfTilt(r),angle=a+.223
    const [dx,dy]=seat(tilt),along=10*q-4.43*approach-k*dx
    const x=(q?r.x:s.x)+cos(angle)*along,z=(q?r.z:s.z)+sin(angle)*along
    const y=(q?r.y:s.y)+.058-k*(dy+.23)-5.21*approach+4*q-52*q*q
    m.frame(x,y,z,angle,k)
    saddle(m,s,t,tilt,dx,dy)
    for(let j=0;j<48;j++){
      const v=(t*1.43+j*.618)%1,w=.218*(1-v)
      m.box(-3.1-v*6+cos(j)*1.73,1.76*sin(j*3.7)-v*v*6,cos(j*21)*1.5,
        w,w*1.8,w,j%2?0x9dfaff:cream,0,.57,0,1)
    }
  }
  if(r.spin&&q<.68){
    const phase=clamp((t-1.54)*1.6,-.5,1)
    m.frame(s.x,s.y,s.z,s.yaw)
    for(let j=0;j<56;j++){
      const u=j/56,w=(1-u)*.164*Math.min(1,(.68-q)*6)
      const a=t*11-u*5,h=1.48+phase-.36*u
      m.box(h*cos(a),.83-u*1.19+.67*sin(a*2)-1.81*phase,h*sin(a),
        w*1.8,w,w,[0xff3875,0xffa91f,0xfff876,0x66ffc8,0x33ddff,0xb196ff,cream][j>>3],a,.45,0,1)
    }
  }
  const v=clamp((q-.16)/.84,0,1),w=1-v*v*(3-2*v)
  const u=1-w,d=9.54,offset=aspect<.95?.47:.71
  const pitch=.083+.097*clamp((s.y+3)/8,0,1)
  const c=cos(s.yaw),b=sin(s.yaw)
  const x=s.x-b*d-c*offset,z=s.z+c*d-b*offset
  const fov=2*Math.atan(Math.max(.465,.396/aspect))
  const aim=s.y-.14-.87*sin(Math.min(1,q*3.1)*Math.PI)
  return camera(x*w+cam.eye[0]*u,(aim+d*Math.tan(pitch))*w+cam.eye[1]*u,z*w+cam.eye[2]*u,s.yaw,
    pitch*w+cam.pitch*u,fov*w+u*2*Math.atan(1/cam.lens[1]),aspect)
}
