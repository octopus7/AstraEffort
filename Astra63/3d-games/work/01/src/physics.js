// Frenet frame in metres. Heading increases clockwise from -Z.
export const length = 3200
export const halfWidth = 6.4
export const gates = [800,1600,2400,length]
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const follow=(x,target,k,dt)=>mix(x,target,1-Math.exp(-k*dt))
export function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
// Alternating sweepers and chicanes. A and B are distance, C is exit heading.
export const corners=[[35,118,35],[137,237,-28],[271,362,-57],[400,527,24],[545,620,56],[650,724,7],[764,855,-8],[888,975,39],[990,1110,-38],[1142,1244,-62],[1244,1364,16],[1394,1473,49],[1473,1578,-21],[1620,1713,-49],[1745,1850,22],[1880,1960,64],[1995,2113,-15],[2113,2186,-49],[2212,2320,14],[2340,2446,38],[2452,2550,-30],[2560,2636,16],[2688,2792,62],[2811,2935,-32],[2955,3044,-57],[3044,3140,4]]
function heading(s){
  let last=0
  for(const [a,b,h] of corners){
    if(s<b)return mix(last,h,smooth((s-a)/(b-a)))*Math.PI/180
    last=h
  }
  return last*Math.PI/180
}
function height(s){
  return 6*Math.sin(s/102)+2.9*Math.sin(s/47+0.6)+1.3*Math.sin(s/28+3.45)+0.25*Math.sin(s/10.1)+.09*Math.sin(s/5.3)
}
let cx=0,cz=80
const path=[]
for(let s=-80;s<=length+250;s++){
  let a=heading(s),y=height(s),grade=(height(s+1)-height(s-1))*.5
  path.push({x:cx,z:cz,y,a,grade})
  cx+=Math.sin(heading(s+.5))
  cz-=Math.cos(heading(s+.5))
}
export function road(s,d=0){
  let n=clamp(s+80,0,path.length-1.001),i=n|0,f=n-i,l=path[i],r=path[i+1]
  let a=mix(l.a,r.a,f),grade=mix(l.grade,r.grade,f)
  return {x:mix(l.x,r.x,f)+d*Math.cos(a),y:mix(l.y,r.y,f),z:mix(l.z,r.z,f)+d*Math.sin(a),a,grade}
}
export function carState(){
  return {s:0,x:0,v:0,vx:0,steer:0,drift:0,tail:0,charge:0,boost:0,surge:0,lock:-1,
    yaw:0,roll:0,gas:0,brake:0,off:0,t:0,sector:0,hit:0,marks:[]}
}
// Steering controls slip angle. Partial self-centring follows the tangent,
// leaving the driver to counter lateral acceleration through bends.
export function drive(c,keys,dt){
  const k=(road(c.s+3).a-road(c.s-3).a)/6
  const off=smooth((Math.abs(c.x)-halfWidth+.55)/2.0)
  const turn=keys.right-keys.left
  const slide=keys.hand&&c.v>8?1:0
  // Only a loaded rear axle on a real bend charges an exit boost. Lifting the
  // handbrake spends the charge. Leaving the road or braking interrupts it.
  const spoiled=keys.down||Math.abs(c.x)>halfWidth||c.hit>0||c.v<15
  if(spoiled){c.charge=0;c.boost=0}
  if(!slide&&c.charge){
    if(c.charge>=1){c.boost=1.09;c.lock=c.s+45}
    c.charge=0
  }
  if(slide)c.boost=0
  c.boost=Math.max(0,c.boost-dt)
  c.surge=follow(c.surge,c.boost>0&&keys.up?1:0,c.boost?11:6,dt)
  c.steer=follow(c.steer,turn,turn?7.2:10,dt)
  c.drift=follow(c.drift,slide,slide?5.6:3.9,dt)
  c.tail=follow(c.tail,slide*c.steer,slide?8.6:4.85,dt)
  const loaded=slide&&!spoiled&&c.tail*Math.sign(k)>.26&&Math.abs(k)>.003&&c.s>c.lock
  if(loaded)c.charge=Math.min(1,c.charge+dt/.298)
  else if(slide&&c.charge<1)c.charge=Math.max(0,c.charge-dt*1.8)
  c.gas=keys.up
  c.brake=keys.down||slide
  c.off=off
  const grip=1-.44*c.drift-.27*off
  const boostPull=c.boost>0&&keys.up?14:0
  const force=boostPull+keys.up*(13.9-.096*c.v)-keys.down*25-1.3-.00275*c.v*c.v-6.65*c.drift-off*(4+.029*c.v*c.v)-4*road(c.s).grade
  // Let speed bleed away after a burst instead of snapping to the normal cap.
  c.v=clamp(c.v+force*dt,0,boostPull?62:Math.max(53,c.v-6*dt))
  const lateral=c.steer*Math.min(14,c.v*.49)*(1+.068*c.drift)
  const slip=k*c.v*c.v*.39*(1-.23*c.drift)
  c.vx=follow(c.vx,lateral-slip,5.3*grip,dt)
  c.vx=clamp(c.vx,-c.v*.7,c.v*.7)
  c.x+=c.vx*dt
  c.hit=Math.max(0,c.hit-dt)
  if(Math.abs(c.x)>9.15){
    c.x=Math.sign(c.x)*9.15
    c.vx*=-.35
    if(!c.hit&&c.v>8){c.hit=.5;c.v*=.78}
  }
  c.roll=follow(c.roll,(c.steer*.061+k*.8)*clamp(c.v*.06,0,1),7,dt)
  c.yaw=follow(c.yaw,(c.steer*.17+c.tail*.52+c.vx*.006)*Math.min(1,c.v*.12),6.8,dt)
  c.t+=dt
  const ds=c.v*dt*Math.cos(c.yaw*.85)
  c.s+=ds
  if(c.s>=gates[c.sector]){
    const crossed=gates[c.sector]
    c.marks.push(c.t-dt*(c.s-crossed)/Math.max(.000001,ds))
    c.sector++
    if(c.s>=length){c.s=length;c.t=c.marks[3]}
    return c.sector
  }
  return 0
}
export function format(t){
  if(t===null||!Number.isFinite(t))return '--:--.---'
  let m=Math.round(t*1000)
  return String(Math.floor(m/60000)).padStart(2,'0')+':'+String(Math.floor(m/1000)%60).padStart(2,'0')+'.'+String(m%1000).padStart(3,'0')
}
