import {corners,gates} from './physics.js'

// Distances and orientation come from the driving spline. The chevrons point
// into a turn, with the rail on its outside edge and a clear run through gates.
export const bends=corners.flatMap(([a,b,heading],i)=>{
  const delta=heading-(corners[i-1]?.[2]||0)
  if(Math.abs(delta)<22)return []
  const dir=Math.sign(delta), finish=b-2
  const count=Math.min(5,Math.max(3,Math.round((b-a)*.76/17)+1))
  const spacing=(b-a)*.76/(count-1)
  const arrows=Array.from({length:count},(_,k)=>finish-(count-k-1)*spacing)
    .filter(s=>gates.every(g=>Math.abs(s-g)>7))
  return [{a,b,dir,arrows,from:a+7,to:b+3}]
})
