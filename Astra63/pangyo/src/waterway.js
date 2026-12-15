import map from './city.json' with {type:'json'}

// Use the two mapped shores as controls for the floodplain. The wet channel,
// vertical section, deck widths and transitions are artistic estimates in metres.
const clamp=t=>Math.min(1,Math.max(0,t))
const blend=(a,b,t)=>a+(b-a)*t
const west=-260,east=268,step=2
const river=map.water.find(p=>{
 const xs=p.filter((_,i)=>i%2===0)
 return Math.min(...xs)<west&&Math.max(...xs)>east
})
export const waterLevel=-4.75
export const sections=[]
export const bands=['slope','verge','path','verge','grass','stone','water','stone','grass','slope']
for(let x=west;x<=east;x+=step){
 const cuts=[]
 for(let i=0,j=river.length-2;i<river.length;j=i,i+=2){
  if((river[i]>x)!==(river[j]>x))cuts.push(blend(river[i+1],river[j+1],(x-river[i])/(river[j]-river[i])))
 }
 const north=Math.min(...cuts),south=Math.max(...cuts)
 const fade=clamp(Math.min(x-west,east-x)/64)
 const center=(north+south)*.5+fade*(1.3*Math.sin(.071*x)+1.13*Math.cos(.037*x))
 const half=blend((south-north)*.5,Math.min(7.65,(south-north)*.247),fade)
 const n=center-half,s=center+half
 const margin=clamp((x+170)/110)*clamp((120-x)/95)
 const top=north-16-margin*6,bottom=south+14+margin*12
 const z=[top,n-10,n-9.78,n-6.05,n-5.83,n-1.28,n,s,s+1.14,s+5,bottom]
 const y=[0,-3.76,-3.71,-3.71,-3.76,-4,waterLevel,waterLevel,-4,-3.38,0].map(v=>v*fade)
 sections.push({x,z,y})
}

// The same piecewise-linear banks drive the terrain, physics and planting.
export function section(x){
 const i=(x-west)/step
 if(i<0||i>=sections.length-1)return null
 const a=sections[Math.floor(i)],b=sections[Math.floor(i)+1],f=i%1
 return {x,z:a.z.map((v,k)=>blend(v,b.z[k],f)),y:a.y.map((v,k)=>blend(v,b.y[k],f))}
}
export function bankAt(x,z){
 if(z> -325||z< -515||x<=west||x>=east)return null
 const row=section(x)
 if(z<=row.z[0]||z>=row.z.at(-1))return null
 const i=row.z.findIndex(v=>v>z)-1
 const t=(z-row.z[i])/(row.z[i+1]-row.z[i])
 return {level:blend(row.y[i],row.y[i+1],t),band:bands[i]}
}

// Follow the station footway over the stream, then the path drawn across
// the separate park basin. Neither one follows a straight north-south line.
const byStart=(x,z)=>p=>p[0]===x&&p[1]===z
const footway=map.bridges.find(([,p])=>byStart(-32.5,-471.5)(p))[1]
const boardwalk=map.roads.find(([,p])=>byStart(-23,-489.5)(p)&&p.length>10)[1]
function span(id,path,half){
 return {id,path,half,min:Math.min(path[1],path.at(-1)),max:Math.max(path[1],path.at(-1))}
}
export const mainSpan=span('pedestrian',footway,3.05)
export const parkSpan=span('timber',boardwalk,1.97)
export const spans=[mainSpan,parkSpan]
for(const [width,p] of map.bridges){
 if(p[0]< -200||p[0]>155||p===footway||Math.abs(p[1]-p.at(-1))<50)continue
 spans.push(span(width>5?'avenue':'side',p,width>5?width*.5+1.73:1.65))
}
export function spanX(span,z){
 const p=span.path
 for(let i=2;i<p.length;i+=2){
  if((z-p[i-1])*(z-p[i+1])<=0)return blend(p[i-2],p[i],(z-p[i-1])/(p[i+1]-p[i-1]))
 }
 return Math.abs(z-p[1])<Math.abs(z-p.at(-1))?p[0]:p.at(-2)
}
export function widthAt(span,z){
 if(span!==mainSpan)return span.half
 const flare=clamp((Math.abs(z+424)-39)/8)
 return span.half+1.71*flare*flare+.93*clamp(1-Math.abs(z+431)/9)
}
export function crossing(x,z){
 if(z< -560||z> -350)return null
 for(const span of spans)if(z>=span.min&&z<=span.max){
  const offset=Math.abs(x-spanX(span,z))-widthAt(span,z)
  if(offset<.27)return {span,rail:offset>-.42}
 }
 return null
}
export const greenway=[-27,-70,-27.5,-165.5,-27.5,-270.5,-32,-362.5,-28.5,-376.5]
export const northLink=[-32.5,-471.5,-30,-476.5,-23,-489.5]
export const officeWalk=[-22.5,-558.5,-22.5,-560,-28,-569.5,-28,-578,-32.5,-692.5]
export const walkingRoute=[greenway,footway,northLink,boardwalk,officeWalk]
