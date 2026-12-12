// The warning, path preview and contact test all use the same moving sphere.
export const chargeTime=.65,hitRadius=1.04
export function intercept(p,o,dx=0,dz=0){
  const x=p.x-o.x,y=1.1-o.y,z=p.z-o.z
  const d=x*x+y*y+z*z-hitRadius*hitRadius
  if(d<=0)return 0
  const vx=o.vx-dx,vz=o.vz-dz
  const b=x*vx+y*o.vy+z*vz
  if(b<=0)return Infinity
  const speed2=vx**2+o.vy**2+vz**2
  const root=b*b-speed2*d
  return root<=0?Infinity:d/(b+Math.sqrt(root))
}
// Forecast from the current position. Also warn on imminent crossings
// when walking back into a path. Never extrapolate through a map edge.
export function wisps(run){
  const shots=[],p=run.player
  let time=Infinity,span=0,crossing=false
  function track(o,delay){
    let eta=intercept(p,o)+delay,entering=false
    if(eta===Infinity&&o.z>p.z+hitRadius)return
    if(!delay&&eta===Infinity&&(p.vx||p.vz)){
      const t=intercept(p,o,p.vx,p.vz)
      if(t<.62&&Math.abs(p.x+p.vx*t)<=7.6&&p.z+p.vz*t<=5.6&&p.z+p.vz*t>=-6){
        eta=t;entering=true
      }
    }
    shots.push({o,delay,eta})
    if(eta<time){time=eta;span=o.flight+chargeTime;crossing=entering}
  }
  for(const e of run.enemies)if(e.air&&e.lock)track(e.lock.bolt,e.warn)
  for(const o of run.orbs)if(!o.queen)track(o,0)
  return shots.length?{shots,time,span,crossing,urgent:time<Infinity}:null
}
