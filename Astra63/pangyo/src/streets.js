import map from './city.json' with {type:'json'}
export {map}
export const stops=[
 ['판교역',66,13,1.59,.04],['엔씨소프트',-229,-449,.24,.33],['위메이드',37,-710,-.77,.38],
 ['넥슨',-673,-742,.52,.34],['네오위즈',-618,-543,.46,.28],['한화비전',-131,-1015,.24,.265]
]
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
 for(const [width,p] of map.bridges)for(let i=2;i<p.length;i+=2)if(near(x,z,p[i-2],p[i-1],p[i],p[i+1],width*.47))return true
 return false
}
export const shelters=[[48,19],[-87,-19],[73,-19],[-103,18]]
export const trees=[]
for(const z of [-9.4,9.4])for(let x=-148;x<118;x+=13){
 if(Math.abs(x+32)>14&&Math.abs(x-30)>10&&Math.abs(x-54)>6&&Math.abs(x)>6)trees.push([x,z])
}
export const parked=[[-61,4.6,1],[-110,5,0],[96,-4.5,0],[-19,-4.7,1],[74,4.8,1],[-136,-4.9,0]]
export const pillars=[]
for(let i=0;i<12;i++){
 const a=(i+.5)*Math.PI/6
 pillars.push([-32+40*Math.cos(a),36*Math.sin(a)])
}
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
for(const [x,z] of pillars)box(x,z,.88,.88)
box(3,-17,1.5,.8)
export function barrier(x,z,bus=24){
 if(x<=-800||x>=200||z<=-1150||z>=150)return 'edge'
 const list=grid.get(Math.floor(x/32)*4096+Math.floor(z/32))
 if(list)for(const {a,b,c,d,p,type,rad} of list){
  if(x<a||x>c||z<b||z>d)continue
  if(type==='water'&&onBridge(x,z))continue
  if(inside(x,z,p))return type
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(near(x,z,p[j],p[j+1],p[i],p[i+1],rad))return type
 }
 if(Math.abs(x-bus)<6.1&&Math.abs(z-4.4)<1.7)return 'prop'
 return ''
}
export function free(x,z,bus=24){
 for(let i=0;i<70;i++)for(let j=0;j<=i*6;j++){
  const a=j/Math.max(1,i*6)*6.283,u=x+i*Math.cos(a),v=z+i*Math.sin(a)
  if(!barrier(u,v,bus))return [u,v]
 }
 return [66,13]
}
