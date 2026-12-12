import {TAU,cos,sin,wrap,heading,dist,islands,obstacles,inside,clamp,respawn} from './game.js'

// The calf only dives in after even an open glider has passed its minimum
// altitude. A rescue never changes which pad, journal entry or ring is tracked.
const ease=u=>u*u*(3-2*u)
export function catchFall(s,emit){
  const o=islands[s.island],a=heading(s,o)
  // A long glide may already be beneath another island. Draw back into
  // the gap during the catch, before the calf starts climbing.
  const near=islands.some(b=>b!==o&&dist(s,b)<b.r+5)
  const out=o.r+3.29-dist(s,o),move=near?out:Math.max(0,out)
  const backX=sin(a)*Math.max(0,-move),backZ=-cos(a)*Math.max(0,-move)
  const x=s.x+cos(a)*3.27-sin(a)*move,z=s.z+sin(a)*3.27+cos(a)*move
  const home=s.checkpoint
  let height=1.24
  // Clear the treetops and the keep even on a long return from the far cliff.
  for(let j=1;j<128;j++){
    const q=j/128,u=ease(q)
    for(const b of obstacles)if(b.i===s.island&&inside(x+(home.x-x)*u,z+(home.z-z)*u,b,.39)){
      height=Math.max(height,(b.y+.67-o.y-4.23*(1-q*q))/(4*q*(1-q)))
    }
  }
  const duration=1.17+Math.min(.84,height*.074+Math.max(0,dist({x,z},home)-10)*.031)
  s.rescue={x,z,y:o.y+4.23,a,time:0,q:0,spin:false,fromX:s.x+backX,fromZ:s.z+backZ,backX,backZ,low:s.y-1.97,
    face:s.face,height,duration}
  s.yaw=a
  s.fox=s.leap=s.follow=s.call=null
  s.jumpBuffer=s.run=s.autoTurn=s.vx=s.vy=s.vz=0
  s.ground=s.glide=false
  s.falls++
  emit('rescue')
}
export function rise(s,input,dt,emit){
  const r=s.rescue,c=s.checkpoint
  if(input.jump&&!r.spin&&r.time<1.54){
    r.spin=true
    emit('spin')
  }
  const t=r.time+=dt*(r.spin&&r.time<1.54?1.64:1)
  const q=r.q=clamp((t-1.54)/r.duration,0,1)
  if(q>=1){
    respawn(s)
    emit('return')
    return
  }
  const u=ease(q),v=clamp((t-.32)/1.22,0,1),turn=ease(Math.min(1,q*1.58))
  const l=clamp(t/1.54,0,1),f=l*(1.4-.4*l)
  const catchUp=Math.max(0,1-t/.32)**2
  s.x=r.fromX+(r.x-r.fromX)*f+(c.x-r.x)*u-r.backX*catchUp
  s.z=r.fromZ+(r.z-r.fromZ)*f+(c.z-r.z)*u-r.backZ*catchUp
  s.y=q?c.y+4.23*(1-q*q)+4*q*(1-q)*(r.height+(r.spin?2.07:0)):
    r.low+1.97*catchUp+(r.y-r.low)*v*v*(2-v)
  s.yaw=r.a+wrap(c.yaw-r.a)*u
  const ride=r.a+2.12
  s.face=ride+wrap(r.face-ride)*(1-ease(Math.min(1,t/.36)))+
    wrap(c.yaw-ride)*turn+(r.spin?TAU*ease(Math.min(1,q*2.32)):0)
  s.glide=q>(r.spin?.36:.14)&&q<.94
  for(const f of s.friends){
    const side=f.bird.side,d=side*((s.narrow?1.4:2.43)+.62*sin(Math.PI*q))
    f.age+=dt
    f.x=s.x+cos(s.yaw)*d
    f.z=s.z+sin(s.yaw)*d
    f.y=s.y+1.72+(1-u)*(.56+.28*sin(6*t+side))
    f.yaw=s.yaw+side*.42
  }
}
