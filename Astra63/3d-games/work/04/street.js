// Keep each axis inside its available interval before resolving the next one.
// Pushing away from one prop after another can leave the walker inside a narrow gap.
export function walkTo(p,x,z,rects){
  const radius=.26,r2=radius*radius
  x=Math.max(-31.275,Math.min(31.28,x))
  z=Math.max(-28.17,Math.min(27.31,z))
  for(const [l,t,r,b] of rects){
    const dz=Math.max(0,t-p.z,p.z-b)
    if(dz>=radius||x<l-radius||x>r+radius)continue
    const pad=Math.sqrt(r2-dz*dz)
    if(p.x<=l)x=Math.min(x,l-pad)
    else if(p.x>=r)x=Math.max(x,r+pad)
  }
  for(const [l,t,r,b] of rects){
    const dx=Math.max(0,l-x,x-r)
    if(dx>=radius||z<t-radius||z>b+radius)continue
    const pad=Math.sqrt(r2-dx*dx)
    if(p.z<=t)z=Math.min(z,t-pad)
    else if(p.z>=b)z=Math.max(z,b+pad)
  }
  p.x=x;p.z=z
}
// Coordinates in metres. These lane and wet-patch functions mirror the road shader.
export function laneEdge(x,z){
  return Math.min(Math.abs(x-21*Math.round(x/21)),Math.abs(z+4-21*Math.round((z+4)/21)))
}
// Centre and crest of each cast-iron storm inlet. Street shader and both soles share this list.
export const drains=[
  [-.59,12.43,0],[-1.34,-3.273,1],[-1.39,-14.992,2],
  [-10.57,16.382,2],[11.48,17.312,0],[-12.192,-4.416,1],[10.876,-3.428,1],
  [-20.21,7.62,2],[21.19,6.451,1],[-21.412,-12.41,0],[20.391,-14.662,2],
  [-11.07,-26.372,2],[11.07,-26.372,1]
]
export function waterAt(x,z){
  const value=.56*Math.sin(x*2.37+z*1.86)+.32*Math.sin(z*4.13-x*1.12)+.23*Math.cos(x*3.71-z*.72)
  return Math.min(1,Math.max(0,(value-.219)*1.48))
}
export function surfaceAt(x,z){
  if(drains.some(([u,v])=>(x-u)**2+(z-v)**2<.47**2))return 'iron'
  if(x< -24.41)return 'tile'
  if(x>24.47)return 'wood'
  if(z>20.35)return 'stone'
  if(z< -24.83||laneEdge(x,z)>2.18)return 'tile'
  return waterAt(x,z)>0?'puddle':'street'
}
// XZ line segment versus a block interior. Shrink slightly to keep tangent sound paths open.
export function obstruction(x,z,dx,dz,blocks){
  const u=1/(Math.abs(dx)<1e-6?1e-6:dx),v=1/(Math.abs(dz)<1e-6?1e-6:dz)
  for(const [left,top,right,bottom] of blocks){
    const a=(left+.06-x)*u,b=(right-.06-x)*u,c=(top+.06-z)*v,d=(bottom-.06-z)*v
    if(Math.max(0,Math.min(a,b),Math.min(c,d))<Math.min(1,Math.max(a,b),Math.max(c,d)))return true
  }
  return false
}

