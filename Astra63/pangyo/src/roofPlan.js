import {map,bounds,inside,shelters,vending,airLimit} from './streets.js'
import {siteAt,stations,crossings,deckHeight,rail,ncRoof} from './officePlan.js'
import {halfDeck,walk} from './valley.js'
import {rand} from './citySeed.js'
import {roofKit} from './roofKit.js'
import {stationRoofs} from './roofStation.js'
import {eastRoofs} from './roofEast.js'
import {entrance,circlePlan} from './gardenPlan.js'
import {riverRoofs} from './roofRiver.js'
import {westRoofs} from './roofWest.js'
import {campusRoofs} from './roofCampus.js'
import {kakaoShell,kakaoRoofs} from './roofKakao.js'

export const buildings=[],roofs=[]
const grid=new Map(),anchors=[]
function surface(p,h,base=0,finish=false,attach=false){
 const [a,b,c,d]=bounds(p)
 const tile={a,b,c,d,p,h,base,finish}
 for(let i=Math.floor((a-1)/32);i<=Math.floor((c+1)/32);i++){
  for(let j=Math.floor((b-1)/32);j<=Math.floor((d+1)/32);j++){
   const key=i*4096+j
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push(tile)
  }
 }
 if(finish)roofs.push(tile)
 if(!attach||h<9)return
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  const x=p[i],z=p[i+1],dx=p[j]-x,dz=p[j+1]-z
  const n=Math.ceil(Math.hypot(dx,dz)/13)
  for(let k=0;k<n;k++){
   const u=x+dx*k/n,v=z+dz*k/n
   if(!airLimit(u,v))anchors.push({x:u,z:v,y:h-.38})
  }
 }
}
function rect(a,b,c,d,h,base=0,attach=false){
 surface([a,b,c,b,c,d,a,d],h,base,false,attach)
}
// A footprint can contain a tower, a low lobby and a second wing. Use the
// elevations of the rendered slabs for these, not the parcel's floor count.
for(const [id,levels,apt,p] of map.buildings){
 const [a,b,c,d]=bounds(p),x=(a+c)/2,z=(b+d)/2
 const h=levels?(levels*(apt?3.04:3.92)+2):Math.min(52,Math.sqrt((c-a)*(d-b))*(.6+rand()*.92)+1.5)
 const style=id==='neowiz'?.89:apt?.24+.53*(Math.abs(x*.71+z*.43)%1):rand()*.76+.015
 const site=siteAt(id,a,b)
 buildings.push({id,apt,p,a,b,c,d,x,z,h,style,site})
 switch(site){
 case 'kakao':kakaoShell({p,h},surface);break
 case 'nc':
  rect(a,b,c,d,9.5)
  rect(a,b,-260,-508,40.55)
  rect(-236,-527,c,d,40.55)
  for(const section of ncRoof(a,b,-209,-508))rect(...section,51.15,40.55,true)
  rect(-287,-508,c,d,51.15,40.55,true)
  break
 case 'wemade':case 'wemix':case 'hancom':case 'dtc':{
  const t=site==='wemix'?-701:site==='dtc'?-610:b
  const s=site==='wemade'?-737.5:site==='hancom'?-648:d
  rect(a,t,66.5,s,43.2,0,true)
  rect(66.5,b,c,d,43,0,true)
  if(site==='wemade')rect(59.2,-737.4,66.45,-701.1,10.55)
  if(site==='hancom')rect(59.2,-647.9,66.45,-610.6,6.63)
  break
 }
 case 'smile':case 'smileSouth':
  rect(a,site==='smile'?b:-853.5,c,d,44.79,0,true)
  if(site==='smileSouth')rect(60,-883.95,78,-853.56,40.11)
  break
 case 'neowiz':rect(a+.64,b+.64,c-.64,d-.64,42,0,true);break
 case 'nexon':rect(a,b,c,d-.63,42.6,0,true);break
 case 'pangyoTower':case 'restaurants':{
  const t=site==='pangyoTower'?-353:b,r=site==='pangyoTower'?1.16:c
  rect(a,t,r,d,h+.19,0,true)
  rect(a+4,t+4,r-3,d-5,h+2.475,h)
  break
 }
 case 'hotel':rect(a,b+1.11,c,d,h+.215,0,true);break
 case 'westGlass':rect(a,b,-52.3,d,h,0,true);break
 case 'carwash':rect(a,b,c,d,11.57,0,true);break
 case 'skOffice':rect(a,b,c,d,9.67,0,true);break
 case 'terrace':case 'terraceTop':surface(p,site==='terrace'?16.31:22.46,0,true,true);break
 case 'square':case 'annex':case 'idis':
  rect(a,b,c,d,h,0,true);break
 default:surface(p,h,0,true,!apt)
 }
}
surface(circlePlan(entrance.x,entrance.z,entrance.r),entrance.h,entrance.h-.64)
const fixtures=roofKit(buildings,surface)
stationRoofs(fixtures)
kakaoRoofs(fixtures)
eastRoofs(fixtures)
westRoofs(fixtures)
campusRoofs(fixtures)
riverRoofs(fixtures)
export const equipment=fixtures.pieces

rect(vending.x-.48,vending.z-.77,vending.x+.48,vending.z+.77,2.23)
for(const [x,z] of shelters)rect(x-4.95,z-2.38,x+4.95,z+2.38,3.65)
for(const {x,z,w,d,h} of stations)rect(x-w/2,z-d/2,x+w/2,z+d/2,h+.25,h-.85)
for(let i=1;i<walk.length;i++){
 const u=walk[i-1],v=walk[i]
 const ends=[u,v].map(f=>[f.x+halfDeck*f.nx,f.z+halfDeck*f.nz,f.x-halfDeck*f.nx,f.z-halfDeck*f.nz])
 surface([...ends[0].slice(0,2),...ends[1],...ends[0].slice(2)],14.1,7.84)
}

// The player has some width. This also closes narrow seams between adjoining slabs.
export function surfaceAt(x,z,level,pad=.46){
 const tiles=grid.get(Math.floor(x/32)*4096+Math.floor(z/32))
 let hit
 if(!tiles)return
 for(const tile of tiles){
  const {a,b,c,d,p,h,base}=tile
  if(x<a-pad||x>c+pad||z<b-pad||z>d+pad||level+1.6<base||hit&&h<=hit.h)continue
  if(inside(x,z,p)){hit=tile;continue}
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const dx=p[i]-p[j],dz=p[i+1]-p[j+1],u=x-p[j],v=z-p[j+1]
   const f=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz||1)))
   if((u-dx*f)**2+(v-dz*f)**2<pad*pad){hit=tile;break}
  }
 }
 return hit
}
export function deckBelow(x,z,y){
 for(const span of crossings){
  if(x<span.start||x>span.end||Math.abs(z-span.z)>rail)continue
  const h=deckHeight(span,x)
  if(y>=h-.45)return h
 }
}
// Only permanent cornices are attachment points. Prefer buildings above and
// to either side of the travel direction so the line swings past the facade.
export function hook(s,dx,dz){
 let target,best=Infinity
 for(const a of anchors){
  const x=a.x-s.x,z=a.z-s.z,y=a.y-s.level-1.4
  const along=x*dx+z*dz
  if(along<3||along>254||y< -41)continue
  const side=Math.abs(x*dz-z*dx)
  if(side>128||along+35<side*.84)continue
  const score=Math.abs(along-56)+Math.abs(side-19)*1.15+Math.max(0,26-y)*1.45+Math.max(0,y-65)*.8
  if(score<best){target=a;best=score}
 }
 return target
}
