import map from './city.json' with {type:'json'}
import {bankAt,crossing} from './waterway.js'
import {pillars,cores} from './valley.js'
import {fixtures,fountain,overhead} from './officePlan.js'
export {map}
export const stops=[
 ['판교역',66,13,1.59,.04],['엔씨소프트',-229,-449,.24,.33],['위메이드',8,-727,-1.19,.42],
 ['넥슨',-687,-749,.383,.358],['네오위즈',-632,-542,.325,.346],['한화비전',-131,-1015,.24,.265],
 ['운중천 보행교',-29,-373,.046,.106],['중앙광장',-18,-13,2.19,.018],['운중천 산책로',12,-448,1.646,.075],
 ['스마일게이트',10,-951,-2.39,.375],['분수광장',-43,-783,-2.09,.15],
 ['W스퀘어',30,-704,2.32,.35],['카페거리',-66,-768,1.48,.12],['동편 육교',77,-767,-1.57,.144],
 ['개나리교 남단',-29,-334,-.34,.177],['판교역 북편',-29,-139,-.24,.059],
 ['광동주유소',-25,-559,-.55,.226],['서일주유소',-207,-944,-.28,.138]
]
// Eastbound at the north curb of the station block. The coach moves only in X.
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
for(const p of map.water)add(p,'water',.15)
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
export function barrier(x,z,bus=coachStop.x,level=0){
 if(x<=-800||x>=200||z<=-1150||z>=150)return 'edge'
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
export function free(x,z,bus=coachStop.x){
 for(let i=0;i<70;i++)for(let j=0;j<=i*6;j++){
  const a=j/Math.max(1,i*6)*6.283,u=x+i*Math.cos(a),v=z+i*Math.sin(a)
  if(!barrier(u,v,bus))return [u,v]
 }
 return [66,13]
}
