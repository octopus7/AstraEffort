// Horizontal section of Culture Valley in the station's local metre grid.
// The north crossing sweeps towards Tech One. The south one bows out above
// the pedestrian axis. Offsets follow the curve normal, positive to the street.
export const halfDeck=3.6
const spans=[
 // End, two handles and number of curtain-wall bays, clockwise from the NW.
 [[-6,-52],[-37,-43],[-20,-52],34],
 [[10,-28],[9,-52],[11,-43],22],
 [[10,23],[8.8,-10],[8.5,9],34],
 [[2,36],[10.8,30.5],[10,34],11],
 [[-66,36],[-14,40],[-52,40],46,true],
 [[-73,23],[-72,34.5],[-73.6,30],11],
 [[-68,-23],[-72,11],[-69,-11],31],
 [[-56,-39],[-67,-34],[-65,-37],15]
]

// Subdivide by distance, not by Bezier parameter. Each bay has two panels
// so the rolled corners and the tapered silver reveal stay smooth.
export const walk=[]
let start=spans.at(-1)[0]
for(const [end,a,b,count,silver] of spans){
 const samples=[],n=count*8
 for(let j=0;j<=n;j++){
  const t=j/n,q=1-t
  const [x,z]=start.map((v,k)=>v*q**3+3*a[k]*q*q*t+3*b[k]*q*t*t+end[k]*t**3)
  const p=samples[j-1]
  samples.push({x,z,s:p?p.s+Math.hypot(x-p.x,z-p.z):0})
 }
 const len=samples[n].s
 let j=1
 for(let i=0;i<count*2;i++){
  const s=i*len/(count*2)
  while(samples[j].s<s)j++
  const p=samples[j-1],q=samples[j],k=(s-p.s)/(q.s-p.s)
  walk.push({x:p.x+(q.x-p.x)*k,z:p.z+(q.z-p.z)*k,
   silver:!!silver,tip:silver?Math.min(s,len-s):0,joint:i===0})
 }
 start=end
}
for(const [i,f] of walk.entries()){
 const a=walk.at(i-1),b=walk[(i+1)%walk.length],dx=b.x-a.x,dz=b.z-a.z
 const l=Math.hypot(dx,dz)
 f.nx=dz/l;f.nz=-dx/l
 f.at=(d,h)=>[f.x+d*f.nx,h,f.z+d*f.nz]
}
walk.push({...walk[0]})
// Silver shoulders flare around the two landings and blend into glass.
const joints=walk.filter((f,i)=>i&&walk[i-1].silver!==f.silver)
for(const f of walk){
 const d=Math.min(...joints.map(g=>Math.hypot(f.x-g.x,f.z-g.z)))
 f.flare=(1+Math.cos(Math.PI*Math.min(1,d/(f.silver?14:5.8))))*.51
}
walk[0].inner=0
for(let i=1;i<walk.length;i++){
 const a=walk[i-1],b=walk[i]
 b.inner=a.inner+Math.hypot(b.x-a.x-halfDeck*(b.nx-a.nx),b.z-a.z-halfDeck*(b.nz-a.nz))
}

export const downlights=walk.filter((_,i)=>i%8===4)
export const cores=[[-74,32],[11,32]]
export const pillars=[[-61,-37],[9,-39],[-68,-23],[10,-23],[-73,22],[10,22],[-64,36],[1,36]]
export const outline=(offset=0)=>walk.flatMap(f=>[f.x+offset*f.nx,f.z+offset*f.nz])
