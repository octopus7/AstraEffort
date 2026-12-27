// Street survey coordinates are in the same east/south metre grid as city.json.
// Key anonymous footprints by their northwest extent, independent of OSM ordering.
const sites=new Map([
 ['39.5,-715.5','wemix'],['39.5,-667','hancom'],['39.5,-625.5','dtc'],
 ['40.5,-813.5','idis'],['35,-884','smileSouth'],
 ['27,-910','smile'],['78,-880','annex'],['-22,-678','square'],
 ['-99.5,-323.5','hotel'],['-13.5,-360.5','pangyoTower'],['-18.5,-309','restaurants'],
 ['-13,-605.5','skOffice'],['-248,-1019','terrace'],['-216.5,-980.5','carwash'],
 ['-245,-1015','terraceTop'],['-82,-662','westGlass']
])
export function siteAt(id,a,b){return id||sites.get(a+','+b)}
// The library wraps an open court. The roof finish, soffit and collision
// share the same opening, including the offset of the outer fascia.
export const ncCourt=[-264.65,-523.75,-244.75,-510.85]
export function ncRoof(l,t,r,s){
 const [a,b,c,d]=ncCourt
 return [[l,t,a,s],[c,t,r,s],[a,t,c,b],[a,d,c,s]]
}
export const fountain=[-28,-773]
export const parkWalk=[-32.5,-692.5,-32.5,-725,-35,-746,-37,-769,-37,-792,-39,-820,-35,-849]
export const crossings=[
 {start:-207,a:-191,b:-136,end:-120,z:-774,arch:true},
 {start:87,a:103,b:149,end:149,z:-767,closed:true}
]
export const rail=2.54, rise=6.12
export function deckHeight({start,a,b,end},x){
 if(x<a)return rise*Math.max(0,x-start)/(a-start)
 if(x>b)return end===b?rise:rise*Math.max(0,end-x)/(end-b)
 return rise+.48*Math.sin(Math.PI*(x-a)/(b-a))
}
// Keep road traffic and the raised walks on separate layers. Only the foot of
// a staircase can admit a ground-level pedestrian onto the deck.
export function overhead(x,z,level){
 if(z< -778||z> -763)return
 for(const span of crossings){
  const {start,a,b,end,closed}=span,offset=Math.abs(z-span.z)
  if(x<start||x>end+(closed?.36:0)||offset>rail+.4)continue
  if(x>=a&&x<=b&&level<3)return
  const height=deckHeight(span,x)
  if(closed&&x>=end-.5)return level>3?{block:'closed',height}:undefined
  const blocked=offset>rail-.41||Math.abs(height-level)>.59
  return {block:blocked?'prop':'',height}
 }
}
export const benches=[[-9,-780],[-9,-770],[-38,-787],[-38,-759]]
// Leave the front door of the coach accessible from the plaza.
export const ranks=[[-16,-154,1,7.4],[-43,-175.8,-1,10.6],[-51,-154,1,6,true]]
export const cafeTables=[]
for(const [a,b,n,s] of [[-311,-200,-787,-758],[-132,-55,-801,-746]]){
 for(let i=0,x=a+4;x<b;x+=12,i++)for(const z of [n,s]){
  if(x> -81&&z===n)continue
  cafeTables.push([x,z,i])
 }
}
export const lifts=[[-187,-778.5],[-140,-778.5],[107,-771.5],[146,-771.5]]
export const pylons=[[-181,-774],[-144,-774],[111,-767],[144,-767]]
export const stations=[
 {name:'스타팅광동',x:-5,z:-590,w:18,d:17,h:6.42,islands:[-4,4],booth:-2.31},
 {name:'판교서일',x:-191,z:-971.5,w:34,d:21,h:6.83,islands:[-10,0,10],gs:true}
]
export const mast=[11,-388]
export const fixtures=[
 ...stations.flatMap(({x,z,islands,gs})=>islands.map(u=>[x+u,z,1.44,gs?11.9:9])),
 ...stations.filter(s=>s.booth!=null).map(({x,z,booth})=>[x+booth,z+4,1.52,1.53]),
 [-23,-578.6,.67,2.34],[-36.6,-581,5.82,1.02],[-20.41,-579.53,.22,.22],
 ...lifts.map(([x,z])=>[x,z,3.15,3.5]),
 ...pylons.map(([x,z])=>[x,z,1.45,3.1]),
 ...ranks.map(([x,z,d,len])=>[x,z+d,len,.2]),
 ...benches.map(([x,z])=>[x,z,.64,3.75]),
 ...cafeTables.map(([x,z])=>[x,z,2.26,2.26]),
 [-704,-781.6,17.8,4.32],[...mast,1.3,1.3],[-6,-819,5,11],
 [-23,-821,4.5,6],[-24,-806,8,2.9],[-30,-819,4,4],[-26,-820,4.1,3.51],
 [-23,-825,1.58,5.35],[-23,-817,1.69,4.19],
 [42,-732,3.3,2.7],[42,-707,3.3,2.7],[59,-719,2.3,23],
 [49,-875,6.45,5.7],[47,-862,5.3,5.05],
 [57.5,-719,1,17],[-20,-303,.73,.82],[-15.4,-331,.73,.82]
]
