import * as T from 'three'
import {topics,nearby,objectives,angle,distance,dir} from './game.js'
import {floorY,river,ways,clamp} from './land.js'
export const $=id=>document.getElementById(id)
const {PI,abs,cos,sin,round}=Math
const ctx=$('compass').getContext('2d')
const pins=[0,1].map(i=>{
 const d=document.createElement('div');d.className='way'+(i?' extra':'');$('markers').append(d);return d
})
const point=new T.Vector3()
function ring(r,stroke,w,fill){
 ctx.beginPath();ctx.arc(0,0,r,0,2*PI)
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()
}
function path(v,color,width){
 ctx.beginPath()
 for(const a of v)ctx.lineTo(a[0],a[1])
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function map(s,yaw,targets){
 const ink='#362618',gold='#f0cd88'
 ctx.setTransform(1,0,0,1,207,207);ctx.clearRect(-207,-207,414,414)
 ring(191,ink,6,'#1f1a14ee');ring(182,gold,2)
 ctx.save();ctx.rotate(-yaw)
 ring(151,'#b09367',3,'#dbbf87')
 ctx.save();ctx.clip()
 ctx.scale(2.18,2.18);ctx.translate(-s.x,-s.z)
 const points=[]
 for(let i=-150;i<=150;i+=2)points.push([i,river(i)])
 path(points,'#776e50',11);path(points,'#6e9390',9)
 for(const line of ways){path(line,'#9e794f',2.9);path(line,'#ffe0a2',1.52)}
 path([[30,-300],[30,300]],ink,1.7)
 ctx.setLineDash([1,2]);path([[30,-300],[30,300]],ink,3.2);ctx.setLineDash([])
 ctx.fillStyle='#71523b'
 for(let i=0;i<6;i++)for(const x of [-19,9])ctx.fillRect(x,101+i*13,10,9)
 ctx.fillRect(-16,-193,19,13)
 for(const k of ['stable','law','print','proof','witness']){
  ctx.save();ctx.translate(...topics[k].slice(0,2));ring(2,'#f5db9d',.7,ink);ctx.restore()
 }
 ctx.restore()
 ctx.fillStyle=gold;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 23px Georgia'
 for(let i=0;i<48;i++){
  if(i%12===0)ctx.fillText('NESW'[i/12],0,-166)
  else path([[0,-154],[0,-(i%3?159:166)]],gold,1.8)
  ctx.rotate(PI/24)
 }
 targets.forEach((k,i)=>{
  const a=dir(s,topics[k]),r=clamp(distance(s,topics[k])*2.18,19,138)
  ctx.save();ctx.translate(sin(a)*r,-cos(a)*r);ctx.rotate(.785);ctx.fillStyle=i?'#8c3021':'#ffe494';ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.fillRect(-9,-9,18,18);ctx.strokeRect(-9,-9,18,18);ctx.restore()
 })
 ctx.rotate(s.yaw);ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(12,14);ctx.lineTo(0,9);ctx.lineTo(-12,14);ctx.closePath();ctx.fillStyle=ink;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff2d3';ctx.stroke()
 ctx.restore()
}
function set(id,text){if($(id).textContent!==text)$(id).textContent=text}
function html(id,text){if($(id).innerHTML!==text)$(id).innerHTML=text}
export function hud(s,world,yaw,ui){
 $('hud').hidden=!!(ui.hide||ui.talk||ui.pause||ui.fail||ui.book||world.inspecting)
 if($('hud').hidden)return
 const [title,goal,...targets]=objectives(s),k=nearby(s),chase=s.phase==='chase'
 set('title',title);set('goal',goal)
 set('act',s.ending?'EPILOGUE':s.phase==='choose'?'THE VERDICT':chase?'THE PURSUIT':'MERCY CREEK')
 map(s,yaw,targets)
 pins.forEach((el,i)=>{
   const id=targets[i]
   el.hidden=true
   if(!id)return
   const target=topics[id],d=distance(s,target)
   if(d<6||abs(angle(yaw,dir(s,target)))>1.25)return
   point.set(target[0],floorY(...target)+1.93,target[1]).project(world.camera)
   if(abs(point.x)>.9||abs(point.y)>.78||point.z>1)return
   el.hidden=false;el.style.left=(50+point.x*50)+'%';el.style.top=(50-point.y*50)+'%'
   const label=target[2]+'　'+round(d)+' m<i></i>'
   if(el.innerHTML!==label)el.innerHTML=label
 })
 const a=abs(s.speed)
 set('pace',s.z>=89?'MERCY':s.z< -156?'MILL':s.x>21&&abs(s.z)<28?'RAIL':abs(s.z)<18?'CREEK':'PRAIRIE')
 set('gait',s.mounted?(a>8?'전력 질주':a>5?'구보':a>3?'속보':s.speed<0?'후진':a>.12?'평보':'클로버'):'넬')
 $('energy').style.width=(100*s.stamina)+'%'
 $('energy').style.background=s.stamina<.2?'#d25028':''
 html('mountHint',chase?'마을까지 '+round(distance(s,topics.home))+' m':s.mounted?'<kbd>F</kbd> 내리기':Math.hypot(s.x-s.horseX,s.z-s.horseZ)<3.8?'<kbd>F</kbd> 말 타기':'<kbd>H</kbd> 말 부르기')
 $('danger').hidden=!chase
 if(chase){$('danger').querySelector('span').textContent=round(3+(1-s.danger)*19)+' m';$('danger').querySelector('.meter div').style.width=(100*s.danger)+'%'}
 html('context',k?'<kbd>E</kbd>'+(s.phase==='read'&&k==='proof'?'마을로 출발':topics[k][2]+(['ink','cloth','tracks','print'].includes(k)?' 조사':' 대화')):'')
 html('tips',chase?'<kbd>Shift</kbd> 질주　<kbd>S</kbd> 제동':s.travel<35?'<kbd>W</kbd> 전진　<kbd>A</kbd><kbd>D</kbd> 회전　<kbd>Shift</kbd> 질주　드래그로 둘러보기':'')
}
