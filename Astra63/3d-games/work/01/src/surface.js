import {road,smooth,rng,clamp} from './physics.js'

// A single terrain grid serves drawing and world placement. The narrow inner
// strip stays flat across the road while the verge rises into the badlands.
export const bands=[-52,-38,-29,-22,-17,-14,-11,-9,-7,-6,-3,0,3,6,7,9,11,14,17,22,29,38,52]
const rows=new Map()
export function sampleRow(s){
  if(rows.has(s))return rows.get(s)
  const rand=rng(1732+Math.imul(s,12839))
  const row=bands.map(d=>{
    const b=Math.abs(d),t=smooth((b-8)/22)
    const q=road(s,d+(rand()-.5)*t*.52)
    const variation=Math.sin(s*.073+d*.034)*1.9+Math.cos(d*.5+s*.11)*1.1+Math.sin(s*.34+d*.3)*.46+rand()*.37+2.91
    q.y+=t*variation-smooth((b-30)/22)*9
    return q
  })
  rows.set(s,row)
  return row
}
export function onGround(s,d){
  const lo=Math.floor(s*.5)*2
  let b=1
  while(b<bands.length-1&&bands[b]<d)b++
  const along=(s-lo)*.5,across=clamp((d-bands[b-1])/(bands[b]-bands[b-1]),0,1)
  const r0=sampleRow(lo),r1=sampleRow(lo+2)
  // Diagonal of each cell goes from its near-left to far-right vertex.
  const a=r0[b-1],c=r1[b],m=along>across?r1[b-1]:r0[b]
  const wa=1-Math.max(along,across),wc=Math.min(along,across),wm=1-wa-wc
  return [wa*a.x+wm*m.x+wc*c.x,wa*a.y+wm*m.y+wc*c.y,wa*a.z+wm*m.z+wc*c.z]
}

// The vehicle is rigid in world XZ. Road coordinates give a good cell hint,
// but are stretched in corners, so intersect the two actual terrain triangles.
function intersect(a,b,c,x,z){
  const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z
  const rx=x-a.x,rz=z-a.z,det=ux*vz-uz*vx
  const u=(rx*vz-rz*vx)/det,v=(ux*rz-uz*rx)/det
  if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return a.y+u*(b.y-a.y)+v*(c.y-a.y)
}
const near=[0,-1,1]
export function groundY(x,z,s,d){
  const lo=Math.floor(s/2)*2
  let k=1
  while(k<bands.length-1&&bands[k]<d)k++
  for(const i of near){
    const r=sampleRow(lo+i*2),n=sampleRow(lo+i*2+2)
    for(const j of near){
      const b=k+j
      if(b<=0||b>=bands.length)continue
      const y=intersect(r[b-1],r[b],n[b],x,z)??intersect(r[b-1],n[b],n[b-1],x,z)
      if(y!==undefined)return y
    }
  }
}
