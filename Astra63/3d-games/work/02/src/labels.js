import {clamp} from './combat.js'

// A short-lived label keeps its place unless the player aims through it.
// Rectangles use half extents in CSS pixels, the same units as the reticle.
export function labelSpace(w,h,u,wide,port){
  const occupied=[]
  const top=u*(wide?81:153),bottom=h-u*(port?231:138)
  function guard(x,y,a,b){
    occupied.push({x,y,a,b})
  }
  function place(x,y,a,b){
    const dx=a+5*u,dy=b*2+5*u
    x=clamp(x,a+6*u,w-a-6*u)
    y=clamp(y,top+b,Math.max(top+b,bottom-b))
    let best=Infinity,bx,by
    for(let row=0;row<=16;row++){
      const j=(row%2?-1:1)*Math.ceil(row/2)
      const yy=clamp(y+j*dy,top+b,Math.max(top+b,bottom-b))
      for(const i of [0,-1,1,-2,2]){
        const xx=clamp(x+i*dx,a+6*u,w-a-6*u)
        const cost=(xx-x)**2+(yy-y)**2
        if(cost>=best)continue
        if(occupied.some(r=>Math.abs(r.x-xx)<r.a+a+2*u&&Math.abs(r.y-yy)<r.b+b+2*u))continue
        best=cost;bx=xx;by=yy
        if(!cost)break
      }
      if(best<((Math.floor(row/2)+1)*dy)**2)break
    }
    if(bx===undefined)return
    guard(bx,by,a,b)
    return {x:bx,y:by}
  }
  return {guard,place}
}
