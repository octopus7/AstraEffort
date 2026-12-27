import {art,artStops} from './sculptures/plan.js'
import {roofStops} from './roofVisits.js'
import {canDrink} from './tour.js'
import {map,stops,skylight,coachStop,bounds,southRoofs} from './streets.js'
import {sections,walkingRoute,spans} from './waterway.js'
import {outline,halfDeck} from './valley.js'
import {crossings,fountain,stations,siteAt,parkWalk} from './officePlan.js'
const directions=['북','북동','동','남동','남','남서','서','북서']
export function heading(yaw){
 const degree=(Math.round(-yaw*180/Math.PI)%360+360)%360
 return [directions[Math.round(degree/45)%8],degree]
}
const $=id=>document.getElementById(id)
const put=(el,t)=>{if(el.textContent!==t)el.textContent=t}
export function interfaceLayer(){
 const bg=document.createElement('canvas');bg.width=1230;bg.height=1570
 const c=bg.getContext('2d')
 c.fillStyle='#13232e';c.fillRect(0,0,bg.width,bg.height)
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
  if(w>5)stroke(p,'#6e828f',w*.8)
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
 for(const [name,,,p] of map.buildings)face(p,siteAt(name,...bounds(p))?'#668190':'#394f60')
 for(const {x,z,w,d} of stations){
  c.fillStyle='#e8b263'
  c.fillRect(x-w/2,z-d/2,w,d)
 }
 stroke(outline(),'#91bec48c',2*halfDeck)
 for(const p of map.closed)face(p,'#3f4d5999')
 c.strokeStyle='#93b7be';c.lineWidth=2;c.setLineDash([7,6]);c.strokeRect(-800,-1150,1000,1300)
 c.fillStyle='#ffd462';c.fillRect(coachStop.x-6,coachStop.z-2.2,12,4.4)
 function paint(canvas,s,mini=false,collection=false){
  const gc=canvas.getContext('2d'),{width:w,height:h}=canvas
  gc.save();gc.fillStyle='#13232e';gc.fillRect(0,0,w,h)
  gc.translate(w/2,h/2)
  const [span,center]=mapFrame(collection)
  const zoom=mini?w/222:w/span,dx=mini?-s.x:286,dz=mini?-s.z:center
  gc.scale(zoom,zoom);gc.translate(dx,dz)
  gc.drawImage(bg,-855,-1220)
  if(!mini){
   gc.lineWidth=2.5;gc.strokeStyle='#f1df98'
   if(collection==='roof')for(const {p} of southRoofs){
    gc.fillStyle='#7ce6b32e';gc.beginPath()
    for(let i=0;i<p.length;i+=2)gc.lineTo(p[i],p[i+1])
    gc.fill()
   }
   const points=collection==='roof'?roofStops:collection?art:stops
   points.forEach((point,i)=>{
    const [x,z]=collection===true?[point.x,point.z]:point.slice(1,3)
    const [u,v]=mapPoint(i,collection)
    gc.beginPath();gc.moveTo(x,z);gc.lineTo(u,v);gc.stroke()
   })
  }
  gc.translate(s.x,s.z);gc.rotate(-s.yaw)
  const size=mini?15:19
  gc.scale(size,size)
  const g=gc.createRadialGradient(0,0,.23,0,0,3.2)
  g.addColorStop(0,'#ffd55cb8');g.addColorStop(1,'#ffd55c00')
  gc.beginPath();gc.moveTo(0,0);gc.arc(0,0,3.2,-2.15,-1);gc.closePath();gc.fillStyle=g;gc.fill()
  gc.lineWidth=.11;gc.strokeStyle='#fff';gc.fillStyle='#ffc238'
  gc.beginPath();gc.moveTo(0,-.86);gc.lineTo(.53,.58);gc.lineTo(0,.32);gc.lineTo(-.53,.58);gc.closePath()
  gc.fill();gc.stroke();gc.restore()
 }
 const mini=$('mini'),tip=$('tip')
 const needle=$('needle'),dial=$('heading'),bearing=$('bearing'),direction=$('direction')
 const compact=matchMedia('(max-width:1080px), (pointer:coarse), (max-height:565px)')
 let last=-1,index=-1,previous=-1,route
 function update(s,force=false){
  const places=s.roof>=0?roofStops:s.art>=0?artStops:stops
  const selected=s.roof>=0?s.roof:s.art>=0?s.art:s.index
  if(force||route!==places||selected!==index){
   route=places;index=selected
   const [name,,,,,area,info]=places[selected]
   put($('total'),String(places.length))
   put($('place'),name);put($('area'),area);put($('guide'),places===stops&&index===0&&s.powered?'발사를 길게 눌러 유리 회랑과 옥상 위를 날아보세요.':info)
   put($('count'),String(selected+1).padStart(2,'0'))
   $('placeInfo').classList.toggle('long',name.length>8)
  }
  $('drink').hidden=!canDrink(s)
  $('fire').hidden=!s.powered
  $('fire').classList.toggle('linked',!!s.line)
  $('jump').classList.toggle('linked',s.climbing)
  put($('jump').lastElementChild,s.climbing?'오르기':'점프')
  const showFlight=!s.grounded||s.onRoof
  const flight=$('flight')
  flight.hidden=!showFlight
  if(showFlight){
   put(flight.firstElementChild,s.climbing?'벽 오르기':s.line?'스윙':s.onRoof?'옥상':'공중')
   put(flight.lastElementChild,Math.max(0,Math.round(s.level))+' m')
  }
  tip.hidden=s.tipTime<=0
  if(!tip.hidden)put(tip,s.tip)
  if(document.body.classList.contains('clean'))return
  if(compact.matches){
   const [name,degree]=heading(s.yaw)
   if(degree!==previous){
    previous=degree
    // The yellow tip points to geographic north relative to the view.
    needle.style.transform='rotate('+(-degree)+'deg)'
    put(direction,name);put(bearing,degree+'°')
    dial.setAttribute('aria-label','바라보는 방향 '+name+'쪽 '+degree+'도, 노란 바늘은 북쪽')
   }
   last=-1
  }else if(force||s.time<last||s.time-last>.095){
   paint(mini,s,true);last=s.time
  }
 }
 return {paint,update}
}

// Move only the numbered pins, leaving the guide line anchored at street level.
const offsets={
 '현대백화점 하늘정원':[52,-18],'그래비티 조선 부스트':[-42,-32],
 '카카오 판교아지트':[65,15],'모모카페 테라스':[-58,-30],
 '엔씨 하늘정원':[-52,15],'NHN 플레이뮤지엄':[-55,40],
 '넥슨 옥상 트랙':[-59,-47],'SK케미칼 에코가든':[-44,-44],
 '스마일팜':[48,-49],'위믹스타워 풋살장':[82,-58],
 '한컴타워 한샘':[120,48],'W스퀘어 채플 정원':[-68,-35],
 '사이버 호스':[-108,47],'노래하는 꽃들':[-3,-87],'그곳':[89,34],
 '거대한 평온':[6,47],'여행을 꿈꾸는 자':[32,-40],'시작':[32,24],
 '판교역':[58,60],'중앙광장':[-51,-3],'판교역 북편':[3,-8],
 '개나리교 남단':[28,68],'운중천 보행교':[-99,-44],'운중천 산책로':[93,-30],
 '스마일게이트 북편':[74,-48],'스마일게이트':[91,-18],
 '분수광장':[-83,-74],'카페거리':[-148,15],'동편 육교':[143,-8],
 '위메이드':[78,13],'한컴타워':[147,36],'DTC타워':[204,85],
 'W스퀘어':[-64,88],'광동주유소':[-93,57],'한화비전':[0,-47],'서일주유소':[-53,10]
}
function mapFrame(collection){
 return collection==='roof'?[1270,436]:[1190,498]
}
function mapPoint(i,collection){
 const [name,x,z]=collection==='roof'?roofStops[i]:collection?[art[i].name,art[i].x,art[i].z]:stops[i]
 const [dx,dz]=offsets[name]||[0,-39]
 return [x+dx,z+dz]
}
export function pinPosition(i,collection=false){
 const [x,z]=mapPoint(i,collection)
 const [span,center]=mapFrame(collection)
 return [50+100*(x+286)/span,50+100*(z+center)/span*1190/1460]
}
