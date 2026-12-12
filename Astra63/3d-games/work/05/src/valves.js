import * as T from 'three'

// The wheel, main rod and crosshead already own the phase. Find the lower
// expansion link pin by intersecting arcs from the eccentric and trunnion.
// A second closed loop combines that rocking motion with the crosshead travel.
export const trunnionX=.212,trunnionY=1.278,throwLength=.475,block=.208
export const spindleY=1.358,lever=.693,lap=.115,radiusRod=1.049,union=.289,eccentricRod=1.16
export const returnLength=Math.hypot(.348,.129)

export function solveValve(side,out){
  const {bar,piston}=side
  const sin=(bar.position.y-.756)/.348,cos=(bar.position.x+.949)/.348
  const ex=-.949+.129*sin,ey=.756-.129*cos
  const dx=trunnionX-ex,dy=trunnionY-ey,d2=dx*dx+dy*dy
  const a=.5*(1+(eccentricRod**2-throwLength**2)/d2),b=Math.sqrt(eccentricRod**2/d2-a*a)
  const x=ex+a*dx+b*dy,y=ey+a*dy-b*dx
  const ax=trunnionX+(x-trunnionX)*block/throwLength,ay=trunnionY+(y-trunnionY)*block/throwLength
  const hx=piston.position.x-.142,hy=.681
  // The top of the combination lever is constrained to the spindle bore.
  // Solve the two rod lengths for the tilt without stretching either rod.
  let s=0,c=1,v
  for(let i=0;i<6;i++){
    const dr=spindleY-ay-lap*c,du=spindleY-hy-lever*c
    const r=Math.sqrt(radiusRod**2-dr*dr),u=Math.sqrt(union**2-du*du)
    v=ax+r
    s+=(hx+u-v-(lever-lap)*s)/(lever-lap+s/c*(lever*du/u-lap*dr/r))
    c=Math.sqrt(1-s*s)
  }
  const kx=v-lap*s
  // Store XY and the unit direction of each rigid piece, in assembly order.
  const set=(i,x,y,c,s)=>{out[i]=x;out[i+1]=y;out[i+2]=c;out[i+3]=s}
  set(0,bar.position.x,bar.position.y,(ex-bar.position.x)/returnLength,(ey-bar.position.y)/returnLength)
  set(4,ex,ey,(x-ex)/eccentricRod,(y-ey)/eccentricRod)
  set(8,trunnionX,trunnionY,(x-trunnionX)/throwLength,(y-trunnionY)/throwLength)
  set(12,ax,ay,(v-ax)/radiusRod,(spindleY-c*lap-ay)/radiusRod)
  set(16,kx,spindleY,s,-c)
  set(20,hx,hy,(kx+lever*s-hx)/union,(spindleY-lever*c-hy)/union)
  set(24,kx,spindleY,1,0)
}

// One shadow caster for both sides. Only XY changes. Store finish coordinates
// on the original metal so the wear follows a pin through the entire stroke.
export function valveMotion(engine,parts,ranges,rods){
  const mesh=parts.mesh(engine),g=mesh.geometry
  mesh.name='Outside valve gear'
  g.boundingSphere=new T.Sphere(new T.Vector3(.25,1,0),2.34)
  const p=g.attributes.position.setUsage(T.DynamicDrawUsage),n=g.attributes.normal.setUsage(T.DynamicDrawUsage)
  const base=p.array.slice(),normal=n.array.slice(),uv=new T.BufferAttribute(new Float32Array(2*p.count),2)
  g.setAttribute('uv',uv)
  for(const {start,end,len} of ranges)
    for(let j=start;j<end;j+=3)uv.setXY(j/3,base[j]/len,base[j+1])
  const poses=rods.map(()=>new Float64Array(28))
  let last
  return miles=>{
    if(miles===last)return
    last=miles
    for(let i=0;i<2;i++)solveValve(rods[i],poses[i])
    for(let i=0;i<ranges.length;i++){
      const {start,end}=ranges[i],r=poses[i<7?0:1],offset=i%7*4
      const x=r[offset],y=r[offset+1],c=r[offset+2],s=r[offset+3]
      for(let j=start;j<end;j+=3){
        p.array[j]=x+c*base[j]-s*base[j+1]
        p.array[j+1]=y+s*base[j]+c*base[j+1]
        n.array[j]=c*normal[j]-s*normal[j+1]
        n.array[j+1]=s*normal[j]+c*normal[j+1]
      }
    }
    p.needsUpdate=n.needsUpdate=true
  }
}
