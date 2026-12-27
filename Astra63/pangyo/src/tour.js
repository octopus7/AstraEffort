import {barrier,inside,stops,coachStop,walkingLevel,vending,airLimit} from './streets.js'
import {art,artStops} from './sculptures/plan.js'
import {roofStops,nearbyRoof,inVisit} from './roofVisits.js'
import {surfaceAt,hook,deckBelow,buildings} from './roofPlan.js'
const garden=buildings.find(b=>b.site==='hanwha')

export const dist=(s,x,z)=>Math.hypot(s.x-x,s.z-z)
const limits={edge:'투어 구역의 끝입니다',closed:'주거단지  ·  진입 불가',water:'하천  ·  다리를 이용하세요'}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export function newTour(){
 const s={time:0,bus:coachStop.x,powered:false,shots:0}
 travel(s,0)
 return s
}

export function travel(s,stop,collection=false,aspect=1){
 const rooftop=collection==='roof'
 const places=rooftop?roofStops:collection?artStops:stops
 if(!Number.isInteger(stop)||!places[stop])return
 let [,x,z,yaw,pitch]=places[stop]
 const item=collection&&!rooftop?art[stop]:null
 const onRoof=rooftop||!!item?.roof
 // Move back along the sight line on narrow phones, especially for the horses.
 if(item&&!onRoof&&aspect<1){
  const d=Math.hypot(x-item.x,z-item.z)
  const span=Math.max(item.w,item.d)
  const offset=clamp(span*.65/Math.max(.42,aspect)-d,0,19-d)
  const u=x+offset*Math.sin(yaw),v=z+offset*Math.cos(yaw)
  if(!barrier(u,v)){x=u;z=v;pitch=Math.atan(Math.tan(pitch)*d/(d+offset))}
  pitch-=Math.min(.082,(1-aspect)*.19)
 }
 const index=collection?stops.reduce((best,[,u,v],i)=>
  Math.hypot(x-u,z-v)<Math.hypot(x-stops[best][1],z-stops[best][2])?i:best,0):stop
 const level=rooftop?places[stop][7]:onRoof?surfaceAt(x,z,garden.h).h:walkingLevel(x,z)
 const [safeX,safeZ]=onRoof?stops[index].slice(1,3):[x,z]
 Object.assign(s,{index,art:item?stop:-1,roof:rooftop?stop:-1,x,z,yaw,pitch,level,speed:0,stride:0,step:false,tip:'',tipTime:0,
  vx:0,vy:0,vz:0,grounded:true,onRoof,climbing:false,line:null,delay:0,jumpHeld:false,
  coyote:0,buffer:0,fireHeld:false,launch:false,boost:0,safeX,safeZ,safeLevel:walkingLevel(safeX,safeZ)})
}
function note(s,text,seconds=1.1){s.tip=text;s.tipTime=seconds}
export function canDrink(s){
 return !s.powered&&s.grounded&&Math.abs(s.level)<.5&&dist(s,vending.x,vending.z)<12
}
export function drink(s){
 if(!canDrink(s))return false
 s.powered=true
 note(s,'발사를 길게 눌러 날아보세요',2.8)
 return true
}

function launch(s,fx,fz){
 const a=hook(s,fx,fz)
 if(!a){
  s.delay=.32
  if(s.grounded)note(s,'건물이 있는 쪽으로 시선을 돌려보세요')
  return
 }
 const distance=Math.hypot(a.x-s.x,a.z-s.z)
 s.line={...a,age:0,length:Math.hypot(distance,a.y-s.level-1.35),duration:clamp(distance/37,.62,1.38)}
 s.shots++;s.grounded=s.onRoof=s.climbing=false
 s.launch=true;s.tipTime=0
 const speed=clamp(Math.hypot(s.vx,s.vz)+13,22,40)
 s.vx=fx*speed;s.vz=fz*speed
 s.vy=Math.max(s.vy*.65,clamp(16+(a.y-s.level)*.15,4,25))
}
function release(s){
 s.line=null;s.delay=.17
 const kick=clamp(12-s.level*.14,0,10)
 s.vy=clamp(s.vy+kick,-15,26)
 s.vx*=1.08;s.vz*=1.08
}

function walk(s,dt,vx,vz){
 const ox=s.x,oz=s.z
 for(const [k,v] of [['x',vx*dt],['z',vz*dt]])if(v){
  const x=s.x+(k==='x'?v:0),z=s.z+(k==='z'?v:0)
  if(s.onRoof){
   const block=airLimit(x,z,s.level)
   if(block){note(s,limits[block]);continue}
   const h=surfaceAt(x,z,s.level)?.h
   if(h>s.level+.45)continue
   s[k]+=v
   if(h===undefined||h<s.level-.6){
    s.grounded=s.onRoof=false;s.vx=vx;s.vz=vz;s.coyote=.16
    break
   }
   s.level=h
  }else{
   const block=barrier(x,z,s.bus,s.level)
   if(!block){
    const height=walkingLevel(x,z,s.level)
    if(Math.abs(height-s.level)<.6){s[k]+=v;s.level=height}
   }else if(limits[block])note(s,limits[block])
  }
 }
 if(s.grounded&&s.jumpHeld&&dist(s,ox,oz)<.6*dt*Math.hypot(vx,vz)){
  const wall=surfaceAt(s.x+vx*.15,s.z+vz*.15,s.level)
  if(wall&&wall.h>s.level+.45){
   s.grounded=s.onRoof=false;s.climbing=true;s.vy=17;s.vx=vx;s.vz=vz
  }
 }
 const prev=s.stride
 s.speed=dist(s,ox,oz)/dt;s.stride+=s.speed*dt*2.8
 if(Math.floor(prev/Math.PI)!==Math.floor(s.stride/Math.PI))s.step=true
}

function land(s,h,roof){
 s.step=s.vy< -7
 s.grounded=true;s.onRoof=roof;s.level=h
 s.line=null;s.climbing=false;s.vx=s.vy=s.vz=0
 if(!roof){
  s.safeX=s.x;s.safeZ=s.z;s.safeLevel=h
 }
}
// Search outwards from a blocked landing before using the last safe street.
function recover(s){
 for(let r=.8;r<=14;r+=.8)for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  const x=s.x+r*Math.cos(a),z=s.z+r*Math.sin(a)
  if(airLimit(x,z)||barrier(x,z,s.bus)||surfaceAt(x,z,0))continue
  s.x=x;s.z=z
  land(s,walkingLevel(x,z),false)
  return
 }
 s.x=s.safeX;s.z=s.safeZ;land(s,s.safeLevel,false)
}
function fly(s,dt,fx,fz,mx,mz,jump,fire){
 // Short taps still produce a visible swing. While held the line winds in,
 // then detaches at the crest so the next anchor can take over.
 const line=s.line
 s.vy=Math.max(-39,s.vy-23*dt)
 const aim=Math.hypot(mx,mz)>.1
 if(line){
  line.age+=dt
  const dx=line.x-s.x,dz=line.z-s.z,dy=line.y-s.level-1.35
  const d=Math.max(.1,Math.hypot(dx,dy,dz))
  const wind=clamp(1-line.age/line.duration,0,1)
  line.length=Math.max(5,line.length-dt*(32+wind*13))
  const tension=clamp(16+wind*24+(d-line.length)*5,0,62)
  s.vx+=dx/d*tension*dt;s.vz+=dz/d*tension*dt;s.vy+=dy/d*tension*dt
  const turn=Math.min(1,dt*3.5)
  s.vx+=(36*(aim?mx:fx)-s.vx)*turn
  s.vz+=(36*(aim?mz:fz)-s.vz)*turn
  s.vy=clamp(s.vy,-25,32)
  if((!fire&&line.age>.22)||line.age>=line.duration||d<5||dx*fx+dz*fz<1)release(s)
 }else if(aim){
  const speed=Math.max(11,Math.hypot(s.vx,s.vz))
  const turn=Math.min(1,dt*4.1)
  s.vx+=(speed*mx-s.vx)*turn;s.vz+=(speed*mz-s.vz)*turn
 }else{
  const drag=Math.exp(-.16*dt)
  s.vx*=drag;s.vz*=drag
 }
 if(s.level>81)s.vy=Math.min(s.vy,Math.max(0,90-s.level))
 let wall=false
 for(const [k,v] of [['x',s.vx],['z',s.vz]]){
  if(!v)continue
  const x=s.x+(k==='x'?v*dt:0),z=s.z+(k==='z'?v*dt:0)
  const block=airLimit(x,z,s.level)
  if(block){
   note(s,limits[block]);s.line=null;s['v'+k]=0
   continue
  }
  const tile=surfaceAt(x,z,s.level)
  if(tile&&tile.h>s.level+.22){
   wall=true
   // Keep a little inward velocity to maintain contact during a wall run.
   s['v'+k]=(jump||fire)?Math.sign(v)*5:0
  }else s[k]+=v*dt
 }
 const before=s.level
 const wasClimbing=s.climbing
 s.climbing=wall&&(jump||fire)
 if(s.climbing){
  s.vy=Math.max(s.vy,fire?26:17)
 }else if(wasClimbing){
  s.vy=fire?Math.max(9,s.vy*.6):5.4
  if(!fire){s.vx=fx*9;s.vz=fz*9}
 }
 s.level+=s.vy*dt
 const slab=surfaceAt(s.x,s.z,Math.max(before,s.level))
 if(slab&&slab.base>before+1.6&&s.level+1.6>=slab.base){
  s.level=slab.base-1.61;s.vy=Math.min(s.vy,0);s.line=null
 }
 const h=slab?.h
 if(h!==undefined&&before>=h-.23&&s.level<=h&&s.vy<=0)land(s,h,true)
 else{
  const deck=deckBelow(s.x,s.z,before)
  const floor=deck??walkingLevel(s.x,s.z,before)
  if(s.level<=floor&&s.vy<=0){
   const block=barrier(s.x,s.z,s.bus,floor)
   if(block){
    recover(s)
    note(s,'가까운 보행로에 착지했어요')
   }else land(s,floor,false)
  }
 }
 s.speed=Math.hypot(s.vx,s.vz)
}

export function tick(s,dt,{f=0,r=0,run=false,jump=false,fire=false}={}){
 s.time+=dt;s.tipTime=Math.max(0,s.tipTime-dt)
 s.delay=Math.max(0,s.delay-dt);s.coyote=Math.max(0,s.coyote-dt)
 s.buffer=jump&&!s.jumpHeld ? .16 : Math.max(0,s.buffer-dt)
 s.jumpHeld=jump
 fire=!!(s.powered&&fire)
 if(fire&&!s.fireHeld)s.delay=0
 s.fireHeld=fire
 const fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw)
 const scale=1/Math.max(1,Math.hypot(f,r))
 const mx=(f*fx-r*fz)*scale,mz=(f*fz+r*fx)*scale
 if(s.grounded&&!s.onRoof){s.safeX=s.x;s.safeZ=s.z;s.safeLevel=s.level}
 if(fire&&!s.line&&!s.delay)launch(s,fx,fz)
 if(s.buffer&&(s.grounded||s.coyote>0)&&!s.line){
  s.buffer=0;s.coyote=0;s.grounded=s.onRoof=false
  const speed=run?15:11
  s.vx=(f||r?mx:fx)*speed;s.vz=(f||r?mz:fz)*speed;s.vy=11.8
 }
 s.speed=0
 if(!s.grounded)fly(s,dt,fx,fz,mx,mz,jump,fire)
 else if(f||r){
  const speed=run?7.7:4.75
  walk(s,dt,mx*speed,mz*speed)
 }
 const goal=s.grounded?0:clamp((Math.hypot(s.speed,s.vy)-10)/30,0,1)
 s.boost+=(goal-s.boost)*(1-Math.exp(-6*dt))
 // Keep a selected piece in view while circling it. Walk-up visitors also
 // get the title, without switching the route while flying overhead.
 const selected=art[s.art]
 const onCampus=s.level>=garden.h-.2&&s.x>=garden.a&&s.x<=garden.c&&s.z>=garden.b&&s.z<=garden.d&&inside(s.x,s.z,garden.p)
 if(selected&&(selected.roof?!onCampus:dist(s,selected.x,selected.z)>21))s.art=-1
 if(s.grounded){
  s.roof=nearbyRoof(s)
  for(const [i,a] of art.entries()){
   if(a.roof?onCampus:!s.onRoof&&dist(s,a.x,a.z)<Math.max(5,a.w*.55))s.art=i
  }
 }else if(s.roof>=0&&!inVisit(s,s.roof,2))s.roof=-1
 // Hysteresis keeps the caption stable at the midpoint of two stops.
 let best=dist(s,stops[s.index][1],stops[s.index][2])-5
 stops.forEach(([,x,z],i)=>{
  const d=dist(s,x,z)
  if(d<best){s.index=i;best=d}
 })
}
