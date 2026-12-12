import * as T from 'three'

export const depots = [
  {name:'Sweetwater', kind:'farm', title:'Sweetwater Farm', goods:'Grain', rate:14, through:35},
  {name:'Copper Bend', kind:'town', title:'Copper Bend', goods:'Mail', rate:16, through:39},
  {name:'Blackridge', kind:'mine', title:'Blackridge Mine', goods:'Coal', rate:19, through:43},
  {name:'Iron Creek', kind:'works', title:'Iron Creek Works', goods:'Tools', rate:22, through:42}
]
export const route = new T.CatmullRomCurve3([
 [0,0],[42,0],[91,-4],[143,-25],[162,-68],[162,-116],[162,-164],[128,-197],
 [68,-227],[30,-232],[-13,-232],[-56,-232],[-116,-211],[-159,-176],[-164,-136],
 [-164,-94],[-164,-48],[-135,-14],[-93,-14],[-48,-1]
].map(([x,z])=>new T.Vector3(x,0,z)),true)
route.arcLengthDivisions=3200
export const length=route.getLength()
export function at(s){
  const u=T.MathUtils.euclideanModulo(s,length)/length
  const p=route.getPointAt(u), d=route.getTangentAt(u)
  return {x:p.x,z:p.z,yaw:Math.atan2(-d.z,d.x),dx:d.x,dz:d.z}
}
const marks=route.getLengths(3200)
depots.forEach((d,i)=>Object.assign(d,{s:marks[i*800]}, at(marks[i*800])))
// The simulation follows the train's centre. The signs line up with its engine.
export const engineOffset=8.57
export const boards=depots.map((d,i)=>{
  const span=(depots[i+1]?.s??length)-d.s
  return {start:d.s+.34*span,end:d.s+.72*span}
})
export const point=(p,x,z)=>({x:p.x+x*p.dx-z*p.dz,z:p.z+x*p.dz+z*p.dx})
export const flow=z=>63+Math.sin(z*.046)*10+Math.sin(z*.013)*16
export const clamp=T.MathUtils.clamp
export function seed(n) {
  return ()=> ((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
}

// The railway runs over water on two trestles. Away from the roadbed the
// prairie undulates freely. This small distance field is shared by all props.
const grid=new Float32Array(281*261).fill(4096)
for(let s=0;s<length;s+=2){
  const p=at(s), i=Math.round((p.x+280)/2), j=Math.round((p.z+380)/2)
  for(let b=j-29;b<=j+29;b++)for(let a=i-29;a<=i+29;a++) {
    const k=b*281+a
    grid[k]=Math.min(grid[k],(a*2-280-p.x)**2+(b*2-380-p.z)**2,1e6)
  }
}
export function railDist(x,z){
  const a=(x+280)/2,b=(z+380)/2,i=Math.floor(a),j=Math.floor(b)
  if(i<0||i>=280||j<0||j>=260)return 56
  const h=j*281+i
  return Math.sqrt(T.MathUtils.lerp(T.MathUtils.lerp(grid[h],grid[h+1],a-i),T.MathUtils.lerp(grid[h+281],grid[h+282],a-i),b-j))
}
export function height(x,z) {
  const r=Math.abs(x-flow(z)),dist=Math.min(...depots.map(p=>Math.hypot(p.x-x,p.z-z)))
  const h=4.8+Math.sin(x*.044+z*.027)*3.5+Math.cos(z*.094+x*.02)*2.45+Math.sin(.14*x+.056*z)*.85
  const rise=T.MathUtils.smoothstep(railDist(x,z),4,40)*T.MathUtils.smoothstep(dist,40,74)
  return -.46+h*rise*T.MathUtils.smoothstep(r,12,30) - (1-T.MathUtils.smoothstep(r,5.4,15))*6
}
