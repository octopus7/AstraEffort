import {map,stops,skylight,coachStop,bounds} from './streets.js'
import {sections,walkingRoute,spans} from './waterway.js'
import {outline,halfDeck} from './valley.js'
import {goal,aimTarget} from './game.js'
import {crossings,fountain,stations,siteAt,parkWalk} from './officePlan.js'
import {Vector3} from 'three'
const $=id=>document.getElementById(id)
const put=(el,t)=>{if(el.textContent!==t)el.textContent=t}
export function interfaceLayer(){
 const bg=document.createElement('canvas');bg.width=1230;bg.height=1460
 const c=bg.getContext('2d')
 c.fillStyle='#0d202c';c.fillRect(0,0,bg.width,bg.height)
 c.translate(855,1220)
 const path=p=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
 const face=(p,col)=>{path(p);c.fillStyle=col;c.fill()}
 const stroke=(p,col,w)=>{path(p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 for(const p of map.parks)face(p,'#29463f')
 for(const p of map.water)face(p,'#275876')
 for(const [a,b,col] of [[0,10,'#2c5747'],[6,7,'#397da1']]){
  face([...sections.flatMap(s=>[s.x,s.z[a]]),...sections.slice().reverse().flatMap(s=>[s.x,s.z[b]])],col)
 }
 stroke(sections.flatMap(s=>[s.x,s.z[2]]),'#9ea88e',2.4)
 for(const [w,p] of map.roads){
  if(w>5)stroke(p,'#36505f',w*.8)
  else stroke(p,'#64817f',w*.64)
 }
 stroke([-152,0,112,0],'#365856',45)
 stroke([-28,-147,-28,93],'#365856',38)
 for(const span of spans)stroke(span.path,'#b3bdac',span.half*2)
 for(const p of walkingRoute)stroke(p,'#76ddc2',4.4)
 stroke(parkWalk,'#76ddc2',4.4)
 stroke([-307,-774,-42,-774,-35,-765,-18,-765,18,-768,87,-767],'#76ddc2',4.4)
 for(const {start,end,z,closed} of crossings){
  stroke([start,z,end,z],'#f2d189',6.2)
  if(closed)stroke([end,z-6,end,z+6],'#ff746b',4)
 }
 c.fillStyle='#67bbe8';c.beginPath();c.arc(...fountain,6,0,Math.PI*2);c.fill()
 for(const x of [-46,-18])stroke([x,76,x,-53,-27,-70],'#76ddc2',3.4)
 stroke([-151,-13,111,-13],'#76ddc2',3.4)
 c.fillStyle='#648da0';c.fillRect(skylight.x-skylight.w*.5,skylight.z-skylight.d*.5,skylight.w,skylight.d)
 for(const [name,,,p] of map.buildings)face(p,siteAt(name,...bounds(p))?'#879ba4':'#4a616d')
 for(const {x,z,w,d} of stations){
  c.fillStyle='#e8b263'
  c.fillRect(x-w/2,z-d/2,w,d)
 }
 stroke(outline(),'#91bec48c',2*halfDeck)
 for(const p of map.closed)face(p,'#a34939bb')
 c.strokeStyle='#93b7be';c.lineWidth=2;c.setLineDash([7,6]);c.strokeRect(-800,-1150,1000,1300)
 const ind=$('indicator'),caption=$('caption'),vp=new Vector3()
 const markers=[]
 function contacts(s,cam,focus){
  for(let i=0;i<Math.max(markers.length,s.foes.length);i++){
   const d=s.foes[i]
   if(!markers[i]){
    const m=document.createElement('div')
    m.className='contact';m.setAttribute('aria-hidden','true')
    $('hud').append(m);markers.push(m)
   }
   const m=markers[i]
   m.hidden=!d
   if(!d)continue
   vp.set(d.x,d.y+.5,d.z).project(cam)
   const behind=vp.z>1||vp.z< -1
   const off=behind||Math.abs(vp.x)>.95||Math.abs(vp.y)>.9
   const dx=behind?Math.sign(Math.sin(Math.atan2(d.x-s.x,s.z-d.z)+s.yaw)):vp.x
   const dy=behind?0:vp.y
   m.style.left=(50+Math.min(47,Math.max(-47,dx*50)))+'%'
   m.style.top=(50-Math.min(40,Math.max(-40,dy*50)))+'%'
   m.classList.toggle('focus',d===focus)
   m.classList.toggle('edge',off)
   const arrow=Math.abs(dx)>Math.abs(dy)?(dx>0?'›':'‹'):(dy>0?'⌃':'⌄')
   put(m,off?arrow:d===focus?'▪'.repeat(d.hp):'▾')
  }
 }
 function paint(canvas,s,mini=false){
  const gc=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  gc.save();gc.fillStyle='#09151f';gc.fillRect(0,0,w,h)
  gc.translate(w/2,h/2)
  const zoom=mini?2:.48
  gc.scale(zoom,zoom);gc.translate(mini?-s.x:254,mini?-s.z:495)
  gc.drawImage(bg,-855,-1220)
  if(!mini){
   gc.font='bold 25px "Malgun Gothic"';gc.textAlign='center';gc.lineWidth=6;gc.strokeStyle='#07141a';gc.fillStyle='#e2f1ee'
   stops.forEach(([n,x,z])=>{
    const [dx,dz]=({
     판교역:[0,40],'운중천 보행교':[-92,-13],'운중천 산책로':[50,-28],
     스마일게이트:[65,52],위메이드:[67,-1],분수광장:[-26,-29],W스퀘어:[-37,60],
     카페거리:[-136,-19],'동편 육교':[72,-23],엔씨소프트:[-48,-67],
     광동주유소:[60,-26],서일주유소:[-37,-53],
     '개나리교 남단':[76,23]
    })[n]??[0,-28]
    gc.strokeText(n,x+dx,z+dz);gc.fillText(n,x+dx,z+dz)
   })
  }
  gc.fillStyle='#ffce65';gc.fillRect(s.bus-6,coachStop.z-2.2,12,4.4)
  const g=goal(s)
  if(g){
   gc.strokeStyle='#ffcf62';gc.lineWidth=2.4/zoom
   const l=Math.hypot(s.x-g.x,s.z-g.z),f=mini?Math.min(1,57/l):1
   const x=s.x+(g.x-s.x)*f,z=s.z+(g.z-s.z)*f
   gc.save();gc.translate(x,z);gc.rotate(Math.PI/4);gc.fillStyle='#432f13'
   gc.fillRect(-7/zoom,-7/zoom,14/zoom,14/zoom);gc.strokeRect(-7/zoom,-7/zoom,14/zoom,14/zoom);gc.restore()
  }
  gc.fillStyle='#ff5849';gc.strokeStyle='#290e08';gc.lineWidth=1.4/zoom
  for(const d of s.foes){
   gc.beginPath();gc.arc(d.x,d.z,4.4/zoom,0,Math.PI*2);gc.fill();gc.stroke()
  }
  gc.translate(s.x,s.z);gc.rotate(-s.yaw);gc.scale(1/zoom,1/zoom)
  gc.beginPath();gc.moveTo(0,-14);gc.lineTo(10,12);gc.lineTo(0,7);gc.lineTo(-10,12);gc.closePath()
  gc.fillStyle='#f6ffff';gc.strokeStyle='#082735';gc.lineWidth=1.5;gc.fill();gc.stroke()
  gc.restore()
  gc.fillStyle='#d4e6ef';gc.textAlign='center';gc.font='bold 17px Arial';gc.fillText('N',w/2,23)
  if(!mini){gc.font='14px Arial';gc.fillText('© OpenStreetMap contributors · openstreetmap.org/copyright',w/2,h-10)}
 }
 let last=-10
 function hud(s,cam){
  const g=goal(s)
  put($('mission'),s.explore?'FREE ROAM  /  자유 탐색':'01   /   마지막 버스')
  let area='판교 테크노밸리'
  if(s.explore){
   if(s.level< -1.55)area='운중천 산책로'
   else if(s.z< -373&&s.z> -473&&Math.abs(s.x+32)<10)area='운중천 보행교'
   else if(s.z< -475&&s.z> -560&&Math.abs(s.x+24)<9)area='수변 공원 데크'
   else if(s.z> -147&&s.z<101&&s.x> -156&&s.x<114)area='판교역 중앙광장'
   else if(s.z> -365&&s.z<= -147&&Math.abs(s.x+27)<21)area='판교역 북편'
  }
  put($('task'),g?.text??(s.explore?area:'승객 탑승 완료'))
  put($('number'),Math.ceil(s.hp))
  $('health').style.width=s.hp+'%';$('power').style.width=(1-s.heat)*100+'%'
  $('power').style.background=s.overheat?'#ff7248':'#8feef1'
  $('injury').style.opacity=s.damage*1.8+Math.max(0,30-s.hp)*.01
  const focus=aimTarget(s)
  contacts(s,cam,focus)
  $('cross').style.color=focus?'#ff6940':'white';$('hit').style.opacity=s.hit*7
  $('toast').hidden=s.tipTime<=0;put($('toast'),s.tip)
  put(caption.firstElementChild,s.talk[0]);put(caption.lastElementChild,s.talk[1]);caption.hidden=s.speech<=0
  const deg=((Math.round(-s.yaw*180/Math.PI)%360)+360)%360
  put($('heading'),['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8]+'   '+String(deg).padStart(3,'0')+'°')
  ind.hidden=!g||g.ready||s.foes.length>0
  if(!ind.hidden){
   const delta=Math.atan2(g.x-s.x,s.z-g.z)+s.yaw
   vp.set(g.x,2.52,g.z).project(cam)
   const behind=vp.z>1||vp.z< -1
   const left=behind?Math.sign(Math.sin(delta))*1:(vp.x||0)
   ind.style.left=(50+Math.max(-40,Math.min(40,left*50)))+'%'
   ind.style.top=(behind?50:50+Math.min(31,Math.max(-26,-vp.y*50)))+'%'
   put(ind.firstElementChild,Math.abs(left)>.86?(left>0?'›':'‹'):'◇')
   put(ind.lastElementChild,g.label+'   '+Math.ceil(g.range)+' m')
  }
  $('use').hidden=!(g?.ready||g?.escort&&g.range<5)
  if(g?.ready)put($('use'),'[ E ]   '+g.action)
  else if(g?.escort)put($('use'),'승객이 도착할 때까지 기다리세요')
  if(s.time<last||s.time-last>.07){paint($('mini'),s,true);last=s.time}
 }
 return {hud,paint}
}
