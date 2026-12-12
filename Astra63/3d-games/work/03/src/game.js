// Physics and level layout, in metres. The renderer reads these same platforms,
// launch pads and pickups. Positive Z points back towards the starting isle.
import {followTrail} from './trail.js'
import {catchFall,rise} from './rescue.js'
import {fetchStep} from './flock.js'
export const TAU = Math.PI * 2, { sin, cos, hypot, abs, max, min, atan2, sqrt } = Math
export const clamp = (x, a, b) => max(a, min(x, b))
export const wrap = a => atan2(sin(a), cos(a))
export const heading = (a,b) => atan2(b.x-a.x, a.z-b.z)
export const dist = (a,b) => hypot(a.x-b.x, a.z-b.z)
export function rng(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const islands = [
  {name:'Windward Point', x:0, y:0, z:24, r:7.6},
  {name:'Sunwell Ruins', x:0, y:0.2, z:4, r:6.45, gem:0x24deff, crystal:'Azure'},
  {name:'Blossom Grove', x:-20, y:1.2, z:1, r:8.0, gem:0xff5e93, crystal:'Rose'},
  {name:'Goldleaf Mill', x:20, y:1.65, z:1, r:8.0, gem:0xffaf14, crystal:'Amber'},
  {name:'Crownspire', x:0, y:3.0, z:-21, r:11.6}
]
export const gate = {x:0,y:3,z:-18.75,island:4}
export const telescope={x:6.08,z:23.64,yaw:1.21}
export const reel={x:17.31,z:-.23}
export const pond={x:-3.285,z:7.57}
export const lanternPost={x:4.25,z:-17.45}
export const nightReady=s=>s.sights===1&&s.verse===3&&s.blooms===7&&s.stars===31
export function atNight(s){
  return s.island===4&&nightReady(s)&&!s.flight&&s.ground&&!s.follow&&!s.hunt&&!s.windRoute&&s.course==null&&dist(s,lanternPost)<1.58
}
export function atSpring(s){
  return s.island===1&&!s.flight&&s.ground&&!s.follow&&!s.hunt&&!s.windRoute&&s.course==null&&dist(s,pond)<1.72
}
export function atKite(s){
  return s.island===3&&!s.flight&&s.ground&&!s.follow&&!s.hunt&&!s.windRoute&&s.course==null&&dist(s,reel)<1.87
}
export function canWatch(s){
  return s.island===0&&!s.flight&&s.ground&&!s.follow&&!s.hunt&&!s.windRoute&&s.course==null&&dist(s,telescope)<2.15
}
export const gems = [
  {x:0, y:2.05, z:3.65, h:0.7, island:1},
  {x:-22.25, y:3.95, z:-0.3, h:1.6, island:2},
  {x:23.0, y:4.2, z:1.7, h:1.4, island:3}
]
export const pads = [], coins = [], blocks = [], obstacles = []
export const STEP=.85
export function islandTile(i,x,z) {
  const {r}=islands[i]
  const a=atan2(z,x)
  const edge=r*(1+.044*sin(4*a+i*7)+.046*cos(7*a+i*4)+.018*sin(a*13))
  return hypot(x,z) <= edge
}
function addPad(id,to) {
  const src=islands[id], dst=islands[to]
  const yaw=heading(src,dst)
  const x=src.x+sin(yaw)*(src.r-1.52), z=src.z-cos(yaw)*(src.r-1.52)
  const len=dist(src,dst)-(src.r-1.52)-(dst.r-3.55)
  const duration=clamp(len/10,1.16,1.9)
  const ring=pads.length>>1,side=(id<to?-1:1)*(ring%2?-1:1)
  pads.push({id,to,ring,side,x,z,y:src.y,yaw,len,duration,dx:sin(yaw)*len,dz:-cos(yaw)*len,
    dy:dst.y-src.y,arc:3.6+(duration-1.16)*2.3})
}
for(const [a,b] of [[0,1],[1,2],[1,3],[2,4],[3,4],[1,4],[0,2],[0,3]]) {
  addPad(a,b);addPad(b,a)
}
export const ringTime=.71,ringOffset=2.68,ringCount=pads.length/2
export const withCalf=(s,p=s.flight)=>!!p&&(s.bells===15||p.id===0&&p.to===1&&!s.found.size)
export const canSing=s=>withCalf(s)&&s.flight.song==null&&s.flightTime/s.flight.duration<.65
export const ringAligned=p=>abs(p.shift-ringOffset*p.side)<1.27
export function trace(p,t,offset=0) {
  return {x:p.x+p.dx*t+cos(p.yaw)*offset, y:p.y+p.dy*t+4*p.arc*t*(1-t), z:p.z+p.dz*t+sin(p.yaw)*offset}
}
for(const [i,g] of gems.entries()){
  const y=islands[g.island].y
  if (i) blocks.push({x:g.x,y:y+0.54,z:g.z,w:4.35,d:4.35,i:g.island})
  blocks.push({x:g.x,y:y+g.h,z:g.z,w:2.52,d:2.52,i:g.island})
}
function scatter(i,points) {
  const s=islands[i]
  for (const [x,z,h=0.72] of points) coins.push({x:s.x+x,y:s.y+h,z:s.z+z,island:i,coin:coins.length})
}
scatter(0,[[0,.3],[0,-1.7],[0,-3.7],[-4,2],[-4.9,3.2],[4.4,-.8]])
scatter(1,[[-3.15,.35],[-2.1,2.25],[2.1,2.25],[3.15,.35],[0,-3.55]])
scatter(2,[[2.75,.25],[1.3,-1.1],[-.5,1.4,1.2],[-4.0,1.4,1.2],[-4.9,3.1],[-3.4,-4.1],[-1.65,-4.7]])
scatter(3,[[-2.6,.3],[-.8,1.15],[1.1,2.2,1.3],[2.8,3.4,1.3],[4.55,-2.05],[.9,-6.2],[-3.75,2.8]])
scatter(4,[[0,6.7],[0,4.9],[-5.8,2.3],[5.8,2.3],[7.3,3.5]])
for(const [i,o] of islands.entries())o.coins=coins.filter(c=>c.island===i)
export const birds=[
  {island:2,name:'Pip',side:-1,plume:0xff719d,tip:0xd93166},
  {island:3,name:'Sunny',side:1,plume:0xffce2c,tip:0xf97717}
]
for(const bird of birds){
  const i=bird.island,o=islands[i]
  bird.x=o.x-bird.side*4.25;bird.z=o.z-1.79;bird.y=o.y+1.86
  bird.coins=o.coins
  o.bird=bird
}
export function solid(i,x,z,w,d,h) {
  const s=islands[i]; obstacles.push({i,x:s.x+x,z:s.z+z,w,d,h,y:s.y+h})
}
// Collision footprints match the handmade structures in scenery.js.
export const westOak=[-5.68,-1.05],eastOak=[3.68,5.26],millPine=[.96,6.49],groveTrees=[[-4.6,-2.65,1.18],[.12,-5.94,.99],[-1.9,4.65,.89]]
export const orchard=[[...westOak,.68],[...eastOak,.61],[-3.4,4.4,.69]]
export const buds=[[-.43,3.44],[-5.73,-1.21],[.08,-4.03]].map(([x,z],i)=>({
  x:x+islands[2].x,z:z+islands[2].z,y:islands[2].y,island:2,bit:1<<i
}))
// Stop beside the solid telescope. The pond and kite reel can be approached
// directly. In the grove the next unlit bud replaces the previous waypoint.
export const stops=[{x:telescope.x-.86,z:telescope.z},pond,null,reel,lanternPost].map((p,island)=>
  p?[{...p,island,y:islands[island].y}]:buds)
function visitTarget(s){
  return stops[s.island].find(p=>!(p.bit&s.blooms))
}
for(const [x,z,k] of orchard)solid(0,x,z,k*.86,k*.86,k*5.1)
solid(0,telescope.x,telescope.z-islands[0].z,.62,.6,1.98)
for(const x of [-2.16,2.16]) solid(1,x,-1.73,.84,.84,4.8)
for(const [x,z] of groveTrees) solid(2,x,z,.8,.85,4.6)
solid(3,1.25,-3.85,3.22,3.38,7.6)
solid(3,...millPine,.6,.6,4)
for(const b of birds)solid(b.island,-b.side*4.25,-1.79,.66,.66,1.6)
solid(4,0,-3.3,9.8,8.9,17)
for(const x of [-5.65,5.65]) solid(4,x,-1.0,3.15,3.15,10.5)
for(const x of [-8.65,8.65]) solid(4,x,1,.8,.8,5.6)

export function inside(x,z,b,margin=0) {
  return abs(x-b.x)<b.w*.5+margin && abs(z-b.z)<b.d*.5+margin
}
export function baseAt(x,z){
  for(let i=0;i<islands.length;i++) {
    const s=islands[i]
    if(abs(x-s.x)>s.r+1.5 || abs(z-s.z)>s.r+1.5) continue
    if(islandTile(i,Math.round((x-s.x)/STEP)*STEP,Math.round((z-s.z)/STEP)*STEP)) return i
  }
  return -1
}
export function floorAt(x,z) {
  const i=baseAt(x,z)
  if(i<0)return -40
  let f=islands[i].y
  for(const b of blocks) if(b.i===i&&inside(x,z,b,.13)) f=max(f,b.y)
  return f
}
export function newRun() {
  return { x:0,y:0,z:26.45,yaw:0,face:0, pitch:.255, vx:0,vy:0,vz:0,ground:true,
    blooms:0,bloomAt:[],fox:null,stars:0,verse:0,visit:false,bells:0,shells:0,
    island:0, checkpoint:{x:0,y:0,z:26.45,yaw:0}, flight:null,glide:false, flightTime:0,
    coyote:.1, jumpBuffer:0, run:0, stride:0, elapsed:0,
    taken:new Set(), found:new Set(), rings:new Set(), friends:[], sights:0, hunt:false, course:null, windRoute:null, won:false, falls:0,gateHint:false, padLock:0, autoTurn:0,
    turnTo:0, stepTimer:0, litAt:[0,0,0,0], gateOpen:0 }
}
export function respawn(s) {
  s.fox=s.rescue=s.call=null
  Object.assign(s,s.checkpoint,{ground:true,vx:0,vy:0,vz:0,flight:null,glide:false,
    coyote:.12,jumpBuffer:0,autoTurn:0,padLock:.48,pitch:.255,follow:null,leap:null})
  s.face=s.yaw
  setCourse(s,s.course,trackedRing(s),s.visit)
}
export function keepExploring(s){
  if(!s.won)return
  s.won=false
  s.visit=false
  s.course=null
  s.windRoute=null
  respawn(s)
}
function moveAxis(s,axis,amount){
  const x=s.x+(axis==='x'?amount:0), z=s.z+(axis==='z'?amount:0)
  for(const b of obstacles) if(s.y<b.y-.03&&inside(x,z,b,.22))return
  for(const b of blocks) if(s.y<b.y-.57&&inside(x,z,b,.13))return
  s[axis]+=amount
}
// Store a first hop, not a compass bearing through empty sky. Breadth-first
// search prefers the central transfer when two routes have the same length.
const routes=islands.map((_,source)=>{
  const hops=[],queue=[source]
  for(const at of queue){
    for(const p of pads){
      if(p.id!==at||p.to===source||hops[p.to])continue
      hops[p.to]={first:hops[at]?.first||p,count:1+(hops[at]?.count||0)}
      queue.push(p.to)
    }
  }
  return hops
})
export function birdTask(s){
  const b=islands[s.island].bird
  return !s.flight&&b&&!s.friends.some(f=>f.bird===b)?b:null
}
export function petalTarget(s){
  if(s.island!==2||!s.blooms||s.blooms===7||s.flight||s.hunt||s.follow||s.lookPad||s.course!=null||s.windRoute)return
  // A fixed order keeps the stream steady even when two buds are equally close.
  return buds[!(s.blooms&2)?1:!(s.blooms&4)?2:0]
}
function groveStep(s,dt,emit){
  if(s.island!==2||s.flight){s.fox=null;return}
  if(s.ground)for(const p of buds)if(!(s.blooms&p.bit)&&dist(s,p)<1.37&&s.y<p.y+.64){
    s.blooms|=p.bit;s.bloomAt[p.bit]=s.elapsed
    emit('bloom',p)
  }
  if(s.blooms!==7)return
  // Keep the grove spirit on the grass, clear of the shrine, trunks and cliff.
  const c=cos(s.yaw),a=sin(s.yaw),d=s.narrow?1.04:1.66
  let best=Infinity,x=s.x,z=s.z,sign=1
  for(const side of [1,-1])for(const forward of [-.17,.92,-.93,1.65]){
    const u=s.x+c*side*d+a*forward,v=s.z+a*side*d-c*forward
    if(baseAt(u,v)!==2)continue
    const score=abs(forward)+Number(s.fox?.side!==side)*.83+
      6*Number(obstacles.some(o=>o.i===2&&inside(u,v,o,.57)))+
      3*Number(buds.some(p=>hypot(u-p.x,v-p.z)<1.24))+
      2*abs(floorAt(u,v)-s.y)
    if(score<best){best=score;x=u;z=v;sign=side}
  }
  const f=s.fox??={x,z,y:floorAt(x,z),side:sign,yaw:s.yaw+sign*.48,born:s.elapsed,hop:-5}
  const k=1-Math.exp(-dt*9)
  f.side=sign
  f.x+=(x-f.x)*k;f.z+=(z-f.z)*k
  const floor=max(islands[2].y,floorAt(f.x,f.z))
  f.y=max(floor,f.y-5.5*dt)
  const yaw=s.run>.35?s.face+Math.PI:s.yaw+sign*.51
  f.yaw+=wrap(yaw-f.yaw)*k
}
export const localCount=(s,i)=>islands[i].coins.reduce((n,c)=>n+Number(s.taken.has(c.coin)),0)
// Search the island and ring inventory together. A specific ring takes the
// shortest approach from either end. Auto mode minimises all remaining flights.
export function ringRoute(s,goal=-1){
  if(s.rings.size===ringCount)return null
  const start=s.flight?.to??s.island,all=(1<<ringCount)-1
  const want=goal>=0&&!s.rings.has(goal)
  let mask=0
  for(const n of s.rings)mask|=1<<n
  const seen=new Set([start<<ringCount|mask]),queue=[[start,mask,[]]]
  for(const [i,bits,path] of queue)for(const p of pads){
    if(p.id!==i)continue
    const next=bits|1<<p.ring,key=p.to<<ringCount|next
    if(want&&goal===p.ring)return [...path,p]
    if(seen.has(key))continue
    const hops=[...path,p]
    if(!want&&next===all)return hops.slice(0,hops.findIndex(q=>!s.rings.has(q.ring))+1)
    seen.add(key)
    queue.push([p.to,next,hops])
  }
  return null
}
export const trackedRing=s=>s.windRoute?s.windRoute[s.windRoute.length-1].ring:null
export function setCourse(s,i,ring=null,visit=false){
  if(visit&&i===4&&!nightReady(s))return
  s.follow=null
  s.returnPad=null
  s.leftGate=false
  s.lookPad=false
  s.hunt=false
  s.windRoute=ring==null?null:ringRoute(s,ring)
  s.course=s.windRoute?null:i
  s.visit=visit&&s.course!=null
  if(!s.windRoute&&i===s.island&&!s.flight){
    if(s.visit){
      if(!visitTarget(s)){s.course=null;s.visit=false}
      return
    }
    s.hunt=localCount(s,i)<islands[i].coins.length
    if(!s.hunt)s.course=null
  }
}
// A closed gate offers the missing shrines in the same left-to-right order
// as its sockets. Keep these one-hop choices independent of optional hunts.
export function atSeal(s){
  return s.island===4&&!s.flight&&s.ground&&s.found.size<3&&s.course==null&&!s.windRoute&&!s.hunt&&dist(s,gate)<2.47
}
export function chooseCrystal(s,id){
  if(!atSeal(s)||s.found.has(id)||![1,2,3].includes(id))return false
  s.returnPad=routes[4][id].first
  s.follow=null
  return true
}
export function destination(s){
  if(s.follow?.target.to!=null)return s.follow.target
  if(s.windRoute)return s.windRoute[0]
  // A player can ask to return to the grove after all buds are open.
  // Resolve the return hop from the landing island, once it is reached.
  if(s.visit&&s.flight)return s.flight
  if(s.course!=null&&s.island!==s.course)return routes[s.island][s.course].first
  if(s.visit)return visitTarget(s)
  if(s.hunt){
    if(s.follow)return s.follow.target
    let close
    for(const c of islands[s.island].coins)if(!s.taken.has(c.coin)&&(!close||dist(c,s)<dist(close,s)))close=c
    if(close)return close
  }
  if(s.found.size===3)return s.island===4?gate:routes[s.island][4].first
  if(s.returnPad&&s.island===4&&!s.found.has(s.returnPad.to))return s.returnPad
  let best=null,score=Infinity
  for(const g of gems){
    if(s.found.has(g.island))continue
    if(g.island===s.island)return g
    const {first,count}=routes[s.island][g.island]
    // Among equally direct routes prefer the nearer shrine. At the starting
    // fork the outer pad is closer, even though its island is much farther.
    const cost=count*100+dist(g,s)
    if(cost<score){best=first;score=cost}
  }
  return best
}
// The prompt and assisted jump must agree, including near the stone arch.
// Sweep the same player footprint as moveAxis along this short approach.
export function leapTarget(s,g){
  if(!s.ground||s.manual||!g?.h||s.island!==g.island||dist(s,g)>3.65||abs(wrap(heading(s,g)-s.yaw))>.48)return
  for(const b of obstacles)if(b.i===s.island)for(let n=1;n<24;n++){
    if(inside(s.x+(g.x-s.x)*n/24,s.z+(g.z-s.z)*n/24,b,.25))return
  }
  return g
}
function startFlight(s,p,emit) {
  // Take off smoothly from the actual contact rather than snapping sideways
  // to the centre of the pad. Preserve the authored safe landing spot.
  const flight={...p,x:s.x,z:s.z,dx:p.x+p.dx-s.x,dz:p.z+p.dz-s.z,lane:0,bank:0,shift:0,trail:[],open:!s.rings.has(p.ring)}
  Object.assign(s,{flight,flightTime:0,hunt:false,follow:null,lookPad:false,ground:false,glide:false,face:p.yaw,
    jumpBuffer:0,turnTo:s.yaw+wrap(p.yaw-s.yaw),autoTurn:p.duration+.05,coyote:0})
  if(s.windRoute)s.windRoute=ringRoute(s,trackedRing(s))
  emit('launch',p)
}
function collect(s,c,emit,carrier){
  if(s.taken.has(c.coin))return
  if(s.follow?.target.coin!=null&&(!carrier||s.follow.target===c)){s.follow=null;s.autoTurn=0}
  s.taken.add(c.coin);emit('coin',carrier||c)
  if(!s.visit&&s.course===c.island&&localCount(s,c.island)===islands[c.island].coins.length)setCourse(s,null)
  const bird=islands[c.island].bird
  if(bird&&bird.coins.every(q=>s.taken.has(q.coin))){
    s.hunt=false
    s.friends.push({bird,x:bird.x,y:bird.y,z:bird.z,yaw:s.yaw,age:0})
    emit('friend',bird)
  }
  if(s.taken.size===coins.length)emit('crown')
}
export function update(s,input,dt,emit=()=>{}) {
  if(s.won) return
  s.elapsed+=dt
  s.padLock-=dt
  if(s.rescue)return rise(s,input,dt,emit)
  if(s.gateHint&&dist(s,gate)>2.7)s.gateHint=false
  if(s.returnPad&&dist(s,gate)>3)s.leftGate=true
  if(s.leftGate&&atSeal(s)){
    s.returnPad=null;s.leftGate=false
  }
  let steer=followTrail(s,input,dt)
  if(s.autoTurn>0) {
    s.autoTurn-=dt
    s.yaw+=wrap(s.turnTo-s.yaw)*(1-Math.exp(-dt*5.6))
    // Look up on the castle approach so all three sockets stay beneath
    // the quest label. The lower shrine landings benefit from a steeper view.
    const aim=s.lookPad?(s.island===0&&cos(s.turnTo)>.93?.35:.68):s.hunt?.61:s.flight?.to===4||(!s.flight&&s.island===4&&s.found.size===3)?.19:.36
    s.pitch+=(aim-s.pitch)*(1-Math.exp(-dt*4.1))
  }
  s.manual=!!(input.x||input.y)
  if(s.manual)s.leap=null
  if(input.jump)s.jumpBuffer=.16
  if(!s.flight){
    if(s.ground)s.coyote=.105
    if(s.jumpBuffer>0&&s.coyote>0){
      s.leap=leapTarget(s,destination(s))
      if(s.fox)s.fox.hop=s.elapsed
      s.vy=9.35;s.ground=false;s.coyote=s.jumpBuffer=0;emit('jump')
    }
    if(s.leap)steer=heading(s,s.leap)
  }
  s.jumpBuffer-=dt;s.coyote-=dt
  const run=steer!=null?1:min(1,hypot(input.x,input.y)), ac=sin(s.yaw), bc=cos(s.yaw)
  const dx=steer!=null?sin(steer):input.x*bc+input.y*ac, dz=steer!=null?-cos(steer):input.x*ac-input.y*bc
  if(s.flight) {
    const p=s.flight
    // The calf slows progress along the arc. Steering and the world clock
    // keep running in real time, preserving the ring and landing positions.
    if(input.jump&&canSing(s)){p.song=0;s.jumpBuffer=0;emit('whale')}
    const e=p.song==null?0:clamp(min((p.song+=dt)/.18,(.88-s.flightTime/p.duration)/.24),0,1)
    p.swell=e*e*(3-2*e)
    const rate=1/(1+4.74*p.swell/p.duration)
    const t=min(1,(s.flightTime+=dt*rate)/p.duration)
    // A short stick or key press selects a line. The return curve has zero
    // lateral speed at both ends and always lands at the original checkpoint.
    if(t>.08&&t<ringTime&&abs(input.x)>.12)p.lane=clamp(p.lane+input.x*dt*5,-1,1)
    p.bank+=(p.lane-p.bank)*(1-Math.exp(-dt*13))
    const u=clamp((t-ringTime)/(1-ringTime),0,1)
    const prev=p.shift
    p.shift=p.bank*ringOffset*(1-u*u*(3-2*u))
    p.trail[Math.floor(s.flightTime*60)]=p.shift
    Object.assign(s,trace(p,t,p.shift))
    const lateral=(p.shift-prev)/dt
    s.vx=rate*p.dx/p.duration+lateral*cos(p.yaw);s.vz=rate*p.dz/p.duration+lateral*sin(p.yaw);s.vy=rate*(p.dy+4*p.arc*(1-2*t))/p.duration
    s.glide=t>.15
    if(t>=ringTime&&!p.passed){
      p.passed=true
      if(!s.rings.has(p.ring)&&ringAligned(p)){
        s.rings.add(p.ring)
        if(s.windRoute)s.windRoute=ringRoute(s,trackedRing(s))
        emit('ring',p)
      }else if(p.open&&trackedRing(s)===p.ring)emit('miss',p)
    }
    if(t>=1) {
      s.flight=null;s.vx=s.vz=s.vy=0;s.ground=true;s.glide=false;s.padLock=.48
      s.island=p.to;s.coyote=.1
      setCourse(s,s.course,trackedRing(s),s.visit)
      s.checkpoint={x:s.x,y:s.y,z:s.z,yaw:p.yaw}
      emit('land',p)
    }
  } else {
    s.glide=!s.ground&&s.vy<0&&input.held&&s.y>-2
    const a=1-Math.exp(-dt*(steer!=null?30:s.ground?18:8))
    const speed=s.leap?min(6.15,dist(s,s.leap)*8):steer!=null?5.42:s.glide?7.7:6.15
    s.vx+=(dx*speed-s.vx)*a; s.vz+=(dz*speed-s.vz)*a
    if(run>.025)s.face+=wrap(atan2(dx,-dz)-s.face)*(1-Math.exp(-dt*17))
    moveAxis(s,'x',s.vx*dt);moveAxis(s,'z',s.vz*dt)
    const floor=floorAt(s.x,s.z)
    s.vy-=dt*(s.glide?7:23.6)
    if(s.glide)s.vy=max(-2.15,s.vy)
    const next=s.y+s.vy*dt
    if(next<=floor&&s.y>=floor-(s.ground?.575:.13)&&s.vy<=0){
      if(!s.ground&&s.vy<-3)emit('touch')
      s.y=floor;s.vy=0;s.ground=true;s.glide=false;s.leap=null
      const index=baseAt(s.x,s.z)
      if(index>=0&&index!==s.island){s.island=index;setCourse(s,s.course,trackedRing(s),s.visit);s.checkpoint={x:s.x,y:s.y,z:s.z,yaw:s.yaw};emit('land')}
    } else {s.y=next;s.ground=false}
    if(s.ground&&s.padLock<=0){
      for(const p of pads) if(p.id===s.island&&dist(s,p)<1.16&&(dx*sin(p.yaw)-dz*cos(p.yaw)>.13||dist(s,p)<.6)){
        startFlight(s,p,emit);break
      }
    }
    if(s.y<-6.3) {s.falls++;respawn(s);emit('return')}
    else if(s.y<-2.08)return catchFall(s,emit)
    s.run+=(run-s.run)*(1-Math.exp(-dt*13))
    s.stride+=dt*13*s.run
    if(s.ground&&s.run>.35&&(s.stepTimer-=dt)<0){s.stepTimer=.245;emit('step')}
  }
  groveStep(s,dt,emit)
  if(s.visit&&s.ground&&s.course===s.island){
    const target=visitTarget(s)
    if(!target||!target.bit&&dist(s,target)<.84){
      setCourse(s,null)
      s.autoTurn=0
      emit('arrived')
    }else if(s.follow&&s.follow.target!==target){
      s.follow=null;s.autoTurn=0
    }
  }
  for(let i=0;i<coins.length;i++){
    const c=coins[i]
    if(!s.taken.has(i)&&dist(s,c)<1&&abs(s.y+.75-c.y)<1.55) {
      collect(s,c,emit)
    }
  }
  for(const f of s.friends){
    f.age+=dt
    // Two independent slots follow camera turns slowly and spread when the glider opens.
    const side=f.bird.side,k=1-Math.exp(-dt*6)
    const d=side*(s.narrow?1.23:s.glide?2.87:1.5)
    const lead=s.glide?.91:s.narrow?.15:-.14
    const x=s.x+bc*d+ac*lead,z=s.z+ac*d-bc*lead
    const lift=s.narrow?1.98:1.73
    const y=max(s.y+lift+(s.glide?(s.narrow?1.15:.64)+.12*s.vy:0),floorAt(x,z)+.62)
    const a=min(1,f.age*1.8)
    f.x+=(x-f.x)*k*a;f.z+=(z-f.z)*k*a
    f.y+=(y+sin(a*Math.PI)*1.92-f.y)*k
    const aim=s.flight||run>.1?s.face+Math.PI:s.yaw+side*.42
    f.yaw+=wrap(aim-f.yaw)*k
  }
  if(s.call)fetchStep(s,dt,collect,emit)
  for(const g of gems) if(!s.found.has(g.island)&&dist(s,g)<1.17&&abs(g.y-s.y-.85)<1.45){
    s.found.add(g.island);s.litAt[g.island]=s.elapsed;emit('gem',g)
  }
  if(s.found.size===3&&s.gateOpen<1&&(s.gateOpen>0||((s.island===4||s.flight?.to===4)&&dist(s,gate)<17.8))){
    if(s.gateOpen===0)emit('opening')
    s.gateOpen=min(1,s.gateOpen+dt/1.26)
  }
  if(dist(s,gate)<(s.found.size===3?.89:1.85)&&abs(s.y-gate.y)<1.8){
    if(s.found.size===3){s.won=true;emit('win')}
    else if(!s.gateHint){s.gateHint=true;emit('locked')}
  }
}
