import {islands,clamp,dist,wrap,sin,cos,heading,TAU,floorAt,obstacles,inside} from './game.js'

const curve=n=>{const k=clamp(n,0,1);return k*k*(3-2*k)}
// Try both sides of the line to the coin. Keep the smallest bow that
// threads around the pillars, trunks and mill, including the return leg.
function bend(x,z,p,d){
  const a=heading({x,z},p),c=cos(a),b=sin(a)
  const walls=obstacles.filter(o=>o.i===p.island)
  for(const r of [.63,-.63,0,1.4,-1.4,2.3,-2.3,3.4,-3.4,4.7,-4.7,6,-6]){
    const dx=c*r*d,dz=b*r*d
    let ok=true
    for(let j=1;j<57&&ok;j++){
      const f=j/57,u=curve(f),w=sin(f*Math.PI)
      const X=x+(p.x-x)*u+dx*w,Z=z+(p.z-z)*u+dz*w
      if(walls.some(o=>inside(X,Z,o,.176)))ok=false
    }
    if(ok)return [dx,dz]
  }
  return [0,0]
}
// Only the final hand-off counts. Departing, returning to a checkpoint or
// reloading while a bird is out leaves the island's coin in its old place.
export function whistle(s){
  if(!s.ground||s.flight||s.rescue||s.won||!s.friends.length||s.call&&!s.call.done)return false
  const targets=islands[s.island].coins.filter(c=>!s.taken.has(c.coin))
    .sort((a,b)=>dist(s,a)-dist(s,b)).slice(0,s.friends.length)
  const jobs=s.friends.map(f=>{
    let coin=targets[0]
    if(targets.length===2&&dist(f,targets[1])<dist(f,coin))coin=targets[1]
    if(coin)targets.splice(targets.indexOf(coin),1)
    return {f,coin,x:f.x,y:f.y,z:f.z,bow:coin&&bend(f.x,f.z,coin,f.bird.side)}
  })
  s.call={time:0,jobs,hands:s.call?.hands||0,done:false}
  return true
}
export function carrying(s,i){
  return s.call&&s.call.time>=.88&&!s.call.done&&s.call.jobs.some(j=>j.coin?.coin===i)
}
export function fetchStep(s,dt,collect,emit){
  const r=s.call
  if(!r)return
  if(s.flight||s.rescue){s.call=null;return}
  const t=r.time+=dt
  if(t>4.36){s.call=null;return}
  const c=cos(s.yaw),a=sin(s.yaw)
  const hands=curve((t-1.27)/.71)*curve((4.36-t)/.55)
  const rest=s.ground&&!s.follow&&s.run<.25
  r.hands=clamp(rest?hands:0,r.hands-dt*4.8,r.hands+dt*3.27)
  for(const j of r.jobs){
    const {f,coin:p}=j,d=f.bird.side
    const isCoin=p&&!s.taken.has(p.coin)
    const out=t<.88,part=out?t/.88:(t-.88)/1.13
    const u=curve(part),arc=Math.sin(Math.PI*clamp(part,0,1))
    const x=s.x+c*d*.873-a*.07,z=s.z+a*d*.873+c*.07
    if(t<2.31){
      const toX=rest?x:s.x+c*d*1.3,toZ=rest?z:s.z+a*d*1.3
      if(p){
        const k=out?u:1-u
        const fromX=out?j.x:toX,fromZ=out?j.z:toZ
        const [dx,dz]=out?j.bow:(j.back??=bend(fromX,fromZ,p,d))
        f.x=fromX+(p.x-fromX)*k+dx*arc
        f.z=fromZ+(p.z-fromZ)*k+dz*arc
        const end=out?j.y:s.y+1.87
        f.y=end+(p.y+.48-end)*k+arc*(out?1.21:1.52)
        f.y=Math.max(f.y,floorAt(f.x,f.z)+.41)
      }else{
        // A bird without an errand circles the traveler's outstretched hand.
        const v=clamp(t/2,0,1),lift=sin(v*Math.PI)
        f.x=j.x+(toX-j.x)*curve(v)+lift*(c*d*.86+a*.95)
        f.z=j.z+(toZ-j.z)*curve(v)+lift*(a*d*.86-c*.95)
        f.y=j.y+(s.y+1.87-j.y)*curve(v)+lift*(1.13+.38*sin(t*TAU))
      }
      const toward=out&&p?heading(f,p)+Math.PI:s.yaw+d*.22
      f.yaw+=wrap(toward-f.yaw)*Math.min(1,dt*11)
      if(!out&&isCoin)j.holding=true
    }else if(r.hands){
      const k=r.hands
      f.x+=(x-f.x)*k;f.z+=(z-f.z)*k
      f.y+=(s.y+1.438+.432*(1-curve((t-2.31)/.19))-f.y)*k
      f.yaw=s.yaw+d*.19
    }
    if(!isCoin)j.holding=false
  }
  if(t>=2.31&&!r.done){
    r.done=true
    const found=r.jobs.filter(j=>j.holding)
    emit('greet',found.length)
    for(const j of found)collect(s,j.coin,emit,j.f)
  }
}
