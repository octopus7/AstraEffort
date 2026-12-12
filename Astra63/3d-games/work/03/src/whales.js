import {telescope,islands,TAU,sin,cos,clamp,withCalf} from './game.js'
import {camera} from './draw.js'
import {traveler} from './actors.js'

const brass=0xea9729,gold=0xffd750,cream=0xfff8d6,midnight=0x173261
export function spyglass(m){
  const b=m.box.bind(m)
  m.frame(telescope.x,0,telescope.z-islands[0].z,telescope.yaw-.52)
  for(let i=-3;i<=3;i++){
    const w=2.54-.19*Math.abs(i)
    b(0,.041,i*.315,w,.114,.302,i%2?0xc2773b:0xd59055)
    for(const d of [-1,1])b((w*.5-.11)*d,.107,i*.315,.071,.034,.071,midnight)
  }
  for(const d of [-1,1]){
    b(.295*d,.749,0,.129,1.46,.138,0x723d28,0,d*.41)
    b(.566*d,.172,0,.186,.214,.218,brass)
    b(.322*d,.68,0,.171,.122,.173,gold,0,d*.41)
  }
  b(0,.768,.277,.128,1.425,.144,0x874127,0,0,.39)
  b(0,1.349,0,.32,.32,.298,brass)
  const tube=(z,w,d,c)=>b(0,1.603-z*.279,z,w,w,d,c,0,0,-.272)
  tube(0,.387,1.45,midnight)
  tube(-.33,.524,.889,0x236887)
  for(const z of [-.766,-.627,.085])tube(z,.589,.099,gold)
  tube(-.842,.611,.117,brass);tube(-.92,.499,.105,0x093361)
  tube(-.968,.389,.083,0x37f5ff)
  tube(.638,.451,.143,brass);tube(.796,.237,.203,midnight);tube(.9,.264,.078,gold)
  for(const d of [-1,1])b(.27*d,1.5,-.33,.105,.226,.226,gold,0,0,.785)
  m.frame()
}
function sparkle(m,x,y,z,k,c){
  m.box(x,y,z,.31*k,k,.2*k,c,0,0,0,1)
  m.box(x,y,z,k*.79,k*.27,.23*k,c,0,0,0,1)
}
// A traveling wave passes down the spine. The tail lobes and paired
// flippers share the phase but lag behind the head and shoulders.
const girth=[.49,.75,.89,.97,1,1,1,.98,.95,.91,.86,.77,.65,.53,.43,.36,.31,.26,.218,.196,.175]
export function whale(m,t,calf,detail,jump=0){
  const ink=0x12224b,blue=calf?0x119cb7:0x255ec1,top=calf?0x32dee0:0x399fff
  const belly=0xfff9df,rim=0x79efff,beat=t*2.18
  const b=(x,y,z,w,h,d,c,r=0,p=0,lit=0)=>{
    const a=cos(jump),v=sin(jump)
    m.box(x*a-y*v,x*v+y*a,z,w,h,d,c,0,r+jump,p,lit)
  }
  let tail
  for(let j=0;j<girth.length;j++){
    const k=girth[j],x=4.59-.485*j,u=Math.max(0,(j-6)/14)
    const h=.08*cos(j*.64+beat)+u*u*(.68+1.14*sin(beat-.225*j))
    const w=3.95*k
    tail=h
    b(x,h+.214*k,0,.509,1.954*k,w,blue)
    b(x,h+.87*k,0,.507,1.18*k,w*.856,top)
    b(x,h+1.41*k,0,.505,.449*k,w*.55,top)
    b(x,h-.887*k,0,.507,.648*k,w*.949,belly)
    b(x,h-1.25*k,0,.505,.476*k,w*.74,belly)
    if(j<4)b(x,h-.557*k+.028*j+(j===3?.085:0),0,.52,.084,w+.028,ink)
    for(const d of [-1,1]){
      if(j>=7&&j<17){
        b(x,h+k*(.54+.34*sin(j*5)),d*w*.5,.2,.156,.065,rim,.785,0,1)
        if(detail&&j%2===0)b(x-.176,h+k*1.12,d*w*.426,.14,.122,.066,cream,.785,0,1)
      }
      if(j===4){
        b(x,h-.12,d*1.983,.536,.502,.13,ink)
        b(x,h+.004,d*2.06,.179,.182,.055,0xffffff,0,0,1)
        b(x+.15,h-.252,d*2.052,.109,.108,.052,0x76e5ff,0,0,1)
        b(x+.139,h-.491,d*1.987,.43,.108,.057,0xff8e91)
      }
    }
  }
  for(const d of [-1,1]){
    for(let i=0;i<7;i++){
      const f=i/6,flap=.48*sin(beat-1.41-f*.72)
      const x=.67-1.76*f,y=-.179-1.125*f+f*flap
      b(x,y,d*(1.759+f*1.74),1.36-.99*f,.405-.112*f,.46,i>=5?rim:blue,.33,d*(.53-flap*.44))
      b(x-.068,y+.107,d*(1.78+f*1.74),1.08-.853*f,.314-.118*f,.45,i>=5?cream:top,.33,d*(.53-flap*.44))
      b(-5.1-f*1.36,tail+.519*f+.14*sin(beat)*f,d*(.19+f*2.02),1.337-.88*f,.43-.185*f,.52,i>4?rim:top,-.23,d*-.26)
    }
    if(detail)for(let j=0;j<3;j++)b(1.51-j*.293,.578-j*.041,d*(1.994-.02*j),.091,.36-j*.06,.095,gold,.54,0,1)
  }
  b(-1.21,1.363,0,.957,.746,.46,blue,-.49)
  b(-1.53,1.751,0,.521,.426,.286,top,-.49)
  if(!calf&&detail){
    const phase=t%5.8
    for(let i=0;i<55;i++){
      const u=(phase-i*.016)/1.51
      if(u<0||u>1)continue
      const a=i*2.4,r=u*(.71+1.2*(i%5)/5),w=.177*(1-.61*u)
      b(2.02+r*cos(a),1.615+u*(8.1-8.1*u),r*sin(a),w,w*1.51,w,i%3?0xe9ffff:0x96efff,a,0,1)
    }
  }
}
export function passing(m,s,t,cam){
  const a=s.elapsed*.095+.35
  m.frame(-36+17*sin(a),16.66+.73*sin(t*.97),-32+12*cos(a),-a,1.18)
  whale(m,t,false,false)
  const p=s.flight,friend=s.bells===15
  if(withCalf(s)){
    // Come up out of the mist opposite the wind ring and dive before landing.
    const u=s.flightTime/p.duration,d=-p.side
    const v=clamp((u-.12)/.84,0,1),h=sin(v*Math.PI)
    const reach=s.narrow?2.65:5.81,song=p.swell||0,beat=(p.song||0)*3.7
    const offset=d*(reach+2.7*(1-h)),lead=1.5-v*2.6-1.03*song
    const x=s.x+cos(p.yaw)*offset+sin(p.yaw)*lead,z=s.z+sin(p.yaw)*offset-cos(p.yaw)*lead
    const y=s.y+(s.narrow?3.42:2.16)-11*(1-h)+song*(1.17+.52*sin(beat))
    if(h>.01){
      // Keep the calf's tail in frame, even on narrow glider approaches.
      const q=cam.project(x,y,z),span=q.depth/cam.lens[0]
      if(span<.32)return
      const margin=.183+song*.035
      const slide=(clamp(q.x,margin,1-margin)-q.x)*2*span
      m.frame(x+cam.right[0]*slide,y,z+cam.right[2]*slide,p.yaw+(d>0?Math.PI+.294:-.294),
        Math.min(.354+.078*song,(.046+.007*song)*span)*Math.min(1,h*3.6))
      whale(m,t*1.87,true,true,.85*cos(v*Math.PI)+song*.25*cos(beat))
      if(song)for(let j=0;j<24;j++){
        const f=(j/24+p.song*.73)%1,a=j*2.4,k=sin(Math.PI*f)*song
        const x=1.97+f*3.3*cos(a)-f*3,y=1.42+4.3*k,z=2.5*f*sin(a)
        if(j%5===0)sparkle(m,x,y,z,.84*k,gold)
        else m.box(x,y,z,.19*k,.39*k,.19*k,j%2?0x68faff:cream,0,a,0,1)
      }
      if(friend)for(let j=0;j<9;j++)sparkle(m,-4-j*.76,1.54*sin(j*1.98+t*4),cos(j)*1.22,.57,gold)
    }
  }
  if(s.island===0&&!s.flight){
    m.frame(telescope.x,0,telescope.z,telescope.yaw)
    sparkle(m,0,2.51+.11*sin(3*t),0,.496,gold)
    for(let j=0;j<7;j++){
      const a=j*TAU/7+t*.57
      sparkle(m,.93*sin(a),1.19+.74*sin(3*a+t),.87*cos(a),.131,cream)
    }
  }
}
export function crossing(m,s,time,song,aspect){
  const a=telescope.yaw,r=cos(a),f=sin(a),narrow=aspect<.95
  const d=narrow?6.65:5.52
  const x=telescope.x-f*d-.71*r,z=telescope.z+r*d-.71*f
  const cam=camera(x,2.03+.042*sin(time),z,a,narrow?-.137:-.074,narrow?1.29:1.029,aspect)
  const span=Math.min(33.5,35/cam.lens[0]),k=span*(narrow?.05:.042)
  const place=(q,y,depth,yaw,size)=>m.frame(x+r*q+f*depth,y,z+f*q-r*depth,a+yaw,size)
  const u=clamp((time-song)/2.7,0,1),jump=4*u*(1-u)
  const drift=.037*sin(time*.37-.77)
  place(span*((narrow?.089:.167)+drift),(narrow?10.15:6.52)+.39*sin(time*.73),17.9+.69*cos(.35*time),.264+.113*sin(.33*time),k)
  whale(m,time,false,true)
  place(span*((narrow?-.194:-.176)+drift-.026*jump),(narrow?5.18:4.48)+.246*sin(time*1.23)+jump*(narrow?1.98:1.68),13.78,.34,k*(narrow?.406:.413))
  whale(m,time*1.28+.428,true,true,.49*sin(TAU*u))
  if(jump>0)for(let i=0;i<28;i++){
    const a=i*2.4,h=2.3+.9*sin(i*32)
    sparkle(m,cos(a)*(5.2+h*jump),sin(a)*(1.8+h*jump),sin(i*31),(.23+.56*(i%3)/3)*jump,i%2?gold:cream)
  }
  place(0,0,15,0,1)
  for(let j=0;j<27;j++){
    const u=(time*.097+j*.618)%1
    sparkle(m,(u-.5)*span,3.4+(j%11)*.754+.35*sin(j+time),cos(j)*1.67,.19*sin(Math.PI*u),cream)
  }
  traveler(m,telescope.x-f*.75-r*1.35,.072,telescope.z+r*.75-f*1.35,a+.14,time,{taken:s.taken,blue:s.blue,ground:true,run:0})
  return cam
}
