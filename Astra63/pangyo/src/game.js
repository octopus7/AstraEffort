import {barrier,stops,free,coachStop,boarding,walkingLevel} from './streets.js'
export const tasks=[
 ['동료와 합류','윤 하사',53,12,'대화'],
 ['대피 안내 복구','안내 단말',3,-17,'전원 복구'],
 ['고립된 승객 찾기','서편 상가',-121,-15,'합류 요청'],
 ['승객과 판교역 북편으로','북편 대피 버스',...boarding,'탑승 지원'],
 ['버스 출발 승인','운전기사',coachStop.x+5.7,coachStop.z+2.9,'출발 신호'],
 ['마지막 버스','승객 탑승 완료',0,0,'']
]
const intro=[
 ['무전  /  윤 하사','박대박 병장, 여기야. 역 출구 앞으로 와.'],
 ['윤 하사','중앙광장 북쪽 안내판이 꺼졌어. 대피 안내부터 살리자.'],
 ['안내 방송','대피 버스가 곧 출발합니다.  •  서편 상가에서 구조 신호 수신.'],
 ['승객','버스가 역 북편에 있대요. 광장 가운데 유리 지붕을 끼고 왼쪽으로 가면 돼요.'],
 ['운전기사','두 분 모두 탔습니다. 박 병장님, 출발해도 될까요?'],
 ['윤 하사','마지막 차가 떠났다. 너 덕분에 두 사람 다 집에 가겠네.']
]
const spawns=[[66,13,1.61],[51,12,1.1],[4,-13,1.57],[-119,-13,-1.57],[...boarding,-.54]]
const waves=[[],[[-3,-5],[5,-12],[-9,-14],[2,1]],[[-110,-4],[-123,-10],[-114,-12],[-103,0],[-125,-17]],[[-36,-143],[-30,-145],[-24,-138],[-20,-150],[-9,-146],[-14,-140]]]
export const dist=(o,x,z)=>Math.hypot(o.x-x,o.z-z)
// Only cleared encounters preceding the checkpoint count on a retry.
const completed=[0,0,4,9,15]
export function newGame(stage=0,explore=false){
 const [x,z,yaw]=spawns[stage]||spawns[0]
 return {x,z,yaw,pitch:.025,level:0,y:0,vy:0,speed:0,stride:0,stage,explore,time:0,hp:100,damage:0,regen:0,flash:0,pulse:0,hit:0,heat:0,overheat:false,
  bus:coachStop.x,foes:[],cleared:stage>=4,started:false,dead:false,talk:explore?['판교역','자유 탐색  ·  M 키로 지도에서 방문할 장소를 선택하세요.']:intro[stage],speech:6,
  convoy:stage===3?[{x:-121,z:-15},{x:-122.2,z:-14}]:[],trail:[],waited:false,far:false,elapsed:0,fx:[],score:completed[stage]??0,ending:0,tip:'',tipTime:0}
}
export function travel(s,index){
 if(!s.explore||!stops[index])return
 const [name,x,z,yaw,pitch]=stops[index]
 ;[s.x,s.z]=free(x,z);Object.assign(s,{yaw,pitch,level:walkingLevel(s.x,s.z),y:0,vy:0,speed:0})
 say(s,'위치',name+' 일대',2)
}
export function say(s,name,text,duration=5){s.talk=[name,text];s.speech=duration}
export function tip(s,str,t=2){s.tip=str;s.tipTime=t}
const tone=(s,id)=>s.fx.push({kind:'sound',id})
const next=(s)=>{
 s.stage++;s.cleared=s.stage>=4;s.started=false
 say(s,...intro[s.stage]);tone(s,'confirm')
 if(s.stage===3){s.convoy=[{x:-121,z:-15},{x:-122.2,z:-14}];s.trail=[{x:s.x,z:s.z}]}
 if(s.stage===4){
  s.convoy=[]
  if(s.waited)say(s,'운전기사','뒤에 오시는 분까지 기다려 주셔서 고맙습니다. 출발할까요?')
 }
}
export function goal(s){
 if(s.explore||s.stage>=5)return null
 const [title,label,x,z,action]=tasks[s.stage]
 const far=s.stage===3&&s.convoy.some(p=>dist(p,s.x,s.z)>10)
 const escort=s.stage===3&&s.convoy.some(p=>dist(p,x,z)>8)
 const range=dist(s,x,z)
 const text=s.foes.length?'교란 드론 해제  ·  '+s.foes.length:far?'뒤처진 승객 기다리기':title
 // Direct the escort around the corner of the west block before pointing north.
 if(s.stage===3&&s.x< -43&&s.x> -144&&s.z> -37){
  return {x:-32,z:-15,range:dist(s,-32,-15),text,label:'중앙광장 북쪽 길',ready:false}
 }
 return {x,z,range,text,label,action,ready:range<4.3&&!s.foes.length&&(!s.stage||s.cleared)&&!escort,escort}
}
export function interact(s){
 const g=goal(s)
 if(!g||s.dead)return
 if(g.ready)next(s)
 else if(s.foes.length)tip(s,'붉은 드론을 조준하고 마우스 왼쪽 버튼을 누르세요.')
 else if(g.escort&&g.range<5)tip(s,'승객이 도착할 때까지 기다려 주세요.')
 else tip(s,g.label+'까지 '+Math.ceil(g.range)+' m')
}
function wave(s){
 const group=waves[s.stage]
 s.started=true
 s.foes=group.map(([x,z],i)=>({x,z,ox:x,oz:z,y:3+i*.3,hp:3+Number(i%3===1),cycle:3+i*1.1,id:i}))
 tone(s,'alarm');say(s,'윤 하사','교란 드론이다! 붉은 빛을 따라가. 장갑의 펄스로 꺼 버려.',4)
}
export function aimTarget(s){
 const c=Math.cos(s.pitch),ax=-Math.sin(s.yaw)*c,ay=Math.sin(s.pitch),az=-Math.cos(s.yaw)*c
 let best=Infinity,target=null
 for(const d of s.foes){
  const x=d.x-s.x,y=d.y-s.y-1.68,z=d.z-s.z,l=x*ax+y*ay+z*az
  if(l<.1||l>75)continue
  const offset=Math.hypot(x-l*ax,y-l*ay,z-l*az)
  if(offset<1.05+l*.033&&offset<best){best=offset;target=d}
 }
 return target
}
function shoot(s){
 if(s.pulse>0||s.overheat)return
 s.pulse=.155;s.flash=.11;s.heat=Math.min(1,s.heat+.11);tone(s,'pulse')
 if(s.heat>=1){s.overheat=true;tip(s,'펄스 냉각 중',1.6)}
 const d=aimTarget(s)
 if(!d){s.fx.push({kind:'miss'});return}
 s.hit=.15;d.hp--;d.blink=.13
 s.fx.push({kind:'arc',x:d.x,y:d.y,z:d.z,down:d.hp<=0})
 if(d.hp<=0){
  s.score++;s.foes.splice(s.foes.indexOf(d),1);tone(s,'break')
  if(!s.foes.length){s.cleared=true;say(s,'윤 하사',['','안내판에 전원이 들어왔어. 복구를 진행해.','이제 두 분한테 다가가서 말을 걸어 봐.','정류장으로 오세요. 버스가 기다리고 있습니다.'][s.stage])}
 }
}
function escort(s,dt){
 if(!s.convoy.length)return
 const last=s.trail.at(-1)
 if(!last||dist(last,s.x,s.z)>.5)s.trail.push({x:s.x,z:s.z})
 for(const [i,p] of s.convoy.entries()){
  p.cursor??=0
  const max=Math.max(0,s.trail.length-1-i*2)
  const t=s.trail[Math.min(p.cursor,max)]
  const r=dist(p,t.x,t.z)
  p.speed=0
  if(r<.18&&p.cursor<max)p.cursor++
  else if(r>.05&&(dist(p,s.x,s.z)>1.6+i*.65||p.cursor<max-3)){
   const move=Math.min(r,dt*(dist(p,s.x,s.z)>8?5.9:4.7))
   p.x+=(t.x-p.x)*move/r;p.z+=(t.z-p.z)*move/r
   p.angle=Math.atan2(t.x-p.x,t.z-p.z);p.speed=move/dt
  }
 }
 const far=s.convoy.some(p=>dist(p,s.x,s.z)>10)
 if(far&&!s.far&&!s.foes.length)say(s,'승객','조금만 천천히 가 주세요.',3)
 if(!far&&s.far){s.waited=true;if(!s.foes.length)say(s,'승객','고마워요. 이제 바로 뒤에 있어요.',3)}
 s.far=far
}
export function tick(s,dt,input={}){
 if(s.dead||s.ending>7)return
 s.time+=dt;s.elapsed+=dt
 for(const k of ['damage','regen','flash','pulse','hit','speech','tipTime'])s[k]=Math.max(0,s[k]-dt)
 if(s.stage===5){
  s.ending+=dt;s.bus+=dt*Math.min(s.ending*4,18);s.speed=0
  s.yaw=-Math.atan2(s.bus-s.x,s.z-coachStop.z)
  s.pitch=.01;return
 }
 const f=input.f||0,r=input.r||0,rate=(input.run?7.7:4.75)/Math.max(1,Math.hypot(f,r))
 const dx=(r*Math.cos(s.yaw)-f*Math.sin(s.yaw))*rate*dt
 const dz=(-r*Math.sin(s.yaw)-f*Math.cos(s.yaw))*rate*dt
 const ox=s.x,oz=s.z
 for(const [k,v] of [['x',dx],['z',dz]])if(v){
  const x=s.x+(k==='x'?v:0),z=s.z+(k==='z'?v:0)
  const block=barrier(x,z,s.bus,s.level)
  if(!block){
   const height=walkingLevel(x,z,s.level)
   if(Math.abs(height-s.level)<.6){s[k]+=v;s.level=height}
  }
  else if(['closed','edge','water'].includes(block))tip(s,{closed:'주거단지  ·  진입 불가',edge:'작전 구역 경계',water:'하천  ·  다리를 이용하세요'}[block],.7)
 }
 if(input.jump&&s.y===0)s.vy=4.7
 s.vy-=dt*13.5;s.y=Math.max(0,s.y+dt*s.vy);if(!s.y)s.vy=0
 const prev=s.stride
 s.speed=dist(s,ox,oz)/dt;s.stride+=s.speed*dt*2.8
 if(!s.y&&Math.floor(prev/Math.PI)!==Math.floor(s.stride/Math.PI))tone(s,'step')
 if(s.stage&&!s.explore&&!s.started&&waves[s.stage]){
  if(dist(s,tasks[s.stage][2],tasks[s.stage][3])<43)wave(s)
 }
 for(const d of s.foes){
  const i=d.id,t=s.time*1.2+i*2.3
  d.blink=Math.max(0,(d.blink||0)-dt)
  d.x=d.ox+Math.cos(t*.65)*3.8;d.z=d.oz+Math.sin(t*.75)*2.1
  d.y=3.15+i*.58+Math.sin(t*1.4)*.55
  if(dist(s,d.x,d.z)>50)continue
  d.cycle-=dt
  if(d.cycle<=0){
   d.cycle=5.2+i*.31;s.fx.push({kind:'shock',x:d.x,y:d.y,z:d.z})
   s.hp=Math.max(0,s.hp-9);s.damage=.48;s.regen=3;tone(s,'hurt')
   if(!s.hp){s.dead=true;return}
  }
 }
 if(!s.regen)s.hp=Math.min(100,s.hp+dt*9)
 if(input.fire)shoot(s)
 s.heat=Math.max(0,s.heat-dt*(input.fire&&!s.overheat?.16:.42))
 if(s.heat<.18)s.overheat=false
 escort(s,dt)
}
