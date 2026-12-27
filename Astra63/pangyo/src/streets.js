import map from './city.json' with {type:'json'}
import {bankAt,crossing} from './waterway.js'
import {pillars,cores} from './valley.js'
import {fixtures,fountain,overhead} from './officePlan.js'
import {entrance,posts,circlePlan} from './gardenPlan.js'
import {artBases} from './sculptures/plan.js'
export {map}
// [name, x, z, yaw, pitch, neighbourhood, short guide]. Ordered for the tour.
export const stops=[
 ['판교역',66,13,1.61,.085,'판교역 일대','1번 출구 옆 자판기에서 거미음료를 마시면 하늘을 날 수 있어요.'],
 ['중앙광장',-18,-13,2.19,.075,'판교역 일대','광장을 감싸는 유리 회랑 위로 빛의 행렬이 지나갑니다.'],
 ['판교역 북편',-29,-139,-.24,.059,'판교역 일대','버스와 택시 승강장을 지나 북쪽 상점가로 이어집니다.'],
 ['개나리교 남단',-31,-391,3.115,.48,'운중천 일대','다리 위에서 판교타워와 호텔 사이로 이어지는 길을 바라보세요.'],
 ['운중천 보행교',-29,-373,.046,.106,'운중천 일대','나무 데크를 따라 건너면 테크노밸리로 이어집니다.'],
 ['운중천 산책로',12,-448,1.646,.075,'운중천 일대','물가를 따라 걸으며 보행교 아래를 지나보세요.'],
 ['엔씨소프트',-229,-449,.24,.48,'테크노밸리','두 건물 위를 잇는 긴 유리 구조물을 올려다보세요.'],
 ['네오위즈',-632,-542,.325,.346,'테크노밸리','밝은 석재와 세로로 긴 창이 교차하는 건물입니다.'],
 ['넥슨',-687,-749,.383,.358,'테크노밸리','입구의 흰 글자와 주변을 비추는 금속 구를 찾아보세요.'],
 ['카페거리',-66,-768,1.48,.12,'테크노밸리','야외 테이블이 놓인 골목 끝에 아치형 육교가 있습니다.'],
 ['분수광장',-19,-781,2.29,.155,'테크노밸리','흐르는 물과 금속 조형물에 비친 하늘을 감상하세요.'],
 ['동편 육교',77,-767,-1.57,.144,'테크노밸리','육교 위에서 대로를 내려다보세요. 주거단지 앞에서 길이 끝납니다.'],
 ['위메이드',-1,-719,-1.57,.44,'판교역로','두 타워 사이의 저층 로비가 위메이드와 위믹스를 잇습니다.'],
 ['한컴타워',11,-635,-1.07,.48,'판교역로','한컴타워의 두 벽면 위로 같은 흰 글자가 보입니다.'],
 ['DTC타워',41,-561,-.48,.61,'판교역로','남쪽 출입구와 대로 쪽의 서로 다른 표기를 살펴보세요.'],
 ['W스퀘어',30,-704,2.32,.35,'판교역로','곡선으로 휘어진 금빛 외벽이 판교역로를 따라 이어집니다.'],
 ['광동주유소',-25,-559,-.55,.226,'판교역로','낮은 주유소 지붕 너머로 W스퀘어의 외벽이 보입니다.'],
 ['스마일게이트',10,-867,-.85,.74,'테크노밸리 북부','두 유리 건물 사이의 안마당과 입구를 둘러보세요.'],
 ['스마일게이트 북편',61,-951,-2.91,.43,'테크노밸리 북부','판교로에서 캠퍼스의 북쪽 유리벽이 한눈에 들어옵니다.'],
 ['한화비전',-131,-1015,.24,.265,'테크노밸리 북부','투어의 북쪽 끝에서 테크노밸리의 풍경을 둘러보세요.'],
 ['서일주유소',-207,-944,-.28,.138,'테크노밸리 북부','테라스 앞 길을 따라 푸른 지붕의 주유소가 자리합니다.']
]
// A city bus at the north curb of the station block.
export const coachStop={x:-13,z:-159.9}
export const boarding=[coachStop.x+4,coachStop.z+3.55]
export const skylight={x:-32,z:1,w:22,d:20}
export function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  if((p[i+1]>z)!==(p[j+1]>z) && x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])hit=!hit
 }
 return hit
}
function near(x,z,ax,az,bx,bz,r) {
 const dx=bx-ax,dz=bz-az
 const u=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
 return (x-ax-u*dx)**2+(z-az-u*dz)**2<r*r
}
export function bounds(p){
 let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
 for(let i=0;i<p.length;i+=2){
  a=Math.min(a,p[i]);b=Math.min(b,p[i+1]);c=Math.max(c,p[i]);d=Math.max(d,p[i+1])
 }
 return [a,b,c,d]
}
export function onBridge(x,z){
 const deck=crossing(x,z)
 if(deck)return !deck.rail
 for(const [width,p] of map.bridges)for(let i=2;i<p.length;i+=2)if(near(x,z,p[i-2],p[i-1],p[i],p[i+1],width*.47))return true
 return false
}
export const vending={x:55.65,z:16.05}
export const shelters=[[48,19],[-87,-19],[73,-19],[-103,18]]
export const trees=[]
for(const z of [-9.4,9.4])for(let x=-148;x<118;x+=13){
 if(Math.abs(x+32)>14&&Math.abs(x-30)>10&&Math.abs(x-54)>6&&Math.abs(x)>6)trees.push([x,z])
}
export const parked=[[-49,-160,0],[-56,-160,0],[98,-160,0],[-119,113,1],[71,114,1],[84,114,0]]
// Planters flank the footpath. Leave the open centre and the shop doors clear.
export const beds=[]
for(const d of [-1,1]){
 for(const z of [-51,-68,-86,-105,-123])beds.push([-27+12*d,z,3.3,10])
 for(const z of [-198,-219,-245,-294,-333,-589,-613,-643,-670]){
  const center=z< -573?-32.5:z< -280?-29:-27.5
  beds.push([center+d*(z===-294?6.4:8.1),z,2.17,9.7])
 }
 for(const x of [-58,-5])beds.push([x,18.6*d,9.5,2.7])
 for(const z of [42,65,86])beds.push([-30+16*d,z,4.5,11])
}
for(const d of [-1,1])for(const z of [48,65,82])beds.push([-32+29*d,z,5.2,13])
beds.push([-33,62,9.8,5.5],[-29,75,3.8,12])
const grid=new Map()
function add(p,type,rad=.38){
 const [a,b,c,d]=bounds(p)
 for(let x=Math.floor((a-rad)/32);x<=Math.floor((c+rad)/32);x++)
  for(let z=Math.floor((b-rad)/32);z<=Math.floor((d+rad)/32);z++){
   const key=x*4096+z
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push({a:a-rad,b:b-rad,c:c+rad,d:d+rad,p,type,rad})
  }
}
function box(x,z,w,d,type='prop'){
 add([x-w/2,z-d/2,x+w/2,z-d/2,x+w/2,z+d/2,x-w/2,z+d/2],type)
}
for(const p of map.closed)add(p,'closed',.85)
for(const [id,,,p] of map.buildings)add(p,'building')
// Kakao Agit's four-storey projection under the eastern terrace.
box(-56.52,-93.35,12.98,8.3,'building')
box(-62.2,-79.4,2.34,15.96,'building')
for(const s of [-1,1])box(-122.25+s*5.74,141.15,.235,.235)
box(-131.38,142.09,2.66,1.74)
for(const p of map.water)add(p,'water',.15)
box(vending.x,vending.z,.96,1.54)
for(const [x,z] of shelters)box(x,z,9,4.2)
for(const [x,z] of parked)box(x,z,4.6,1.9)
for(const [x,z] of trees)box(x,z,1.35,1.35)
for(const [x,z] of pillars)box(x,z,1.34,1.62)
for(const [x,z] of cores)add(Array.from({length:24},(_,i)=>{
 const a=i*Math.PI/12
 return [x+4.1*Math.cos(a),z+4.1*Math.sin(a)]
}).flat(),'prop')
for(const bed of beds)box(...bed)
for(const item of fixtures)box(...item)
for(const base of artBases)box(...base)
for(const [x,z] of posts)box(x,z,.44,.44)
add(circlePlan(entrance.x,entrance.islandZ,3.52),'prop')
add(Array.from({length:32},(_,i)=>[fountain[0]+4.62*Math.cos(i*Math.PI/16),fountain[1]+4.62*Math.sin(i*Math.PI/16)]).flat(),'prop')
box(skylight.x,skylight.z,skylight.w,skylight.d)
box(3,-17,1.5,.8)
// A walker arriving from the lower path stays underneath the deck.
export function walkingLevel(x,z,previous=0){
 const upper=overhead(x,z,previous)
 if(upper)return upper.height
 const bank=bankAt(x,z)
 if(!bank)return 0
 return previous> -1.8&&crossing(x,z)?0:bank.level
}
function edge(x,z){return x<=-800||x>=200||z<=-1150||z>=150}
// The hotel and department store straddle the south limit. Only their
// elevated slabs extend the route. Keep the streets underneath closed.
export const southRoofs=[]
for(const [id,levels,,p] of map.buildings){
 const [a,b,c,d]=bounds(p)
 if(a===-142.5&&b===143.5||a>=-6&&c<=95&&b>=129&&d<=304)
  southRoofs.push({p,h:2+levels*3.92})
}
// The housing boundary and the closed end of the east walk extend above street level.
export function airLimit(x,z,level=0){
 if(edge(x,z)&&!(z>=150&&southRoofs.some(({p,h})=>level>=h-.22&&inside(x,z,p))))return 'edge'
 if(x>=148.5&&x<=160&&Math.abs(z+767)<3.1)return 'closed'
 for(const item of grid.get(Math.floor(x/32)*4096+Math.floor(z/32))||[]){
  const {a,b,c,d,p,type,rad}=item
  if(type!=='closed'||x<a||x>c||z<b||z>d)continue
  if(inside(x,z,p))return type
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(near(x,z,p[j],p[j+1],p[i],p[i+1],rad))return type
 }
 return ''
}
export function barrier(x,z,bus=coachStop.x,level=0){
 if(edge(x,z))return 'edge'
 const upper=overhead(x,z,level)
 if(upper)return upper.block
 const bank=bankAt(x,z),deck=crossing(x,z)
 if(deck){
  if(level> -1.8)return deck.rail?'prop':''
  if(!bank||bank.level> -2.53)return 'prop'
 }
 if(bank?.band==='water')return 'water'
 const list=grid.get(Math.floor(x/32)*4096+Math.floor(z/32))
 if(list)for(const {a,b,c,d,p,type,rad} of list){
  if(x<a||x>c||z<b||z>d)continue
  if(type==='water'&&(bank||onBridge(x,z)))continue
  if(inside(x,z,p))return type
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(near(x,z,p[j],p[j+1],p[i],p[i+1],rad))return type
 }
 if(Math.abs(x-bus)<6.1&&Math.abs(z-coachStop.z)<1.7)return 'prop'
 return ''
}
