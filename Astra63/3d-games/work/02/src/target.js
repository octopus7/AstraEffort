import {inBite} from './combat.js'
import {intercept} from './wisp.js'

// The camera is offset, so line-of-sight limits use projected coordinates.
// Cache button positions on layout, never read the DOM in the aim loop.
export function sight(width,height,controls=[]){
  const margin=21*Math.max(.64,Math.min(width/1280,height/720))
  const zones=controls.map(el=>{
    const b=el.getBoundingClientRect()
    return {x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2+margin}
  })
  return (x,y)=>{
    if(x<margin||x>width-margin||y<margin||y>height-margin)return false
    for(const z of zones)if((x-z.x)**2+(y-z.y)**2<z.r**2)return false
    return true
  }
}
export function priority(e,p,s,visible){
  if(e.z>=p.z||!visible(s.x,s.y))return Infinity
  const urgent=e.warn>0&&(e.air?intercept(p,e.lock.bolt)<Infinity:!e.bite||inBite(p,e.bite))
  return Math.hypot(p.x-e.x,p.z-e.z)+(urgent?-2:e.bite?1:0)
}
