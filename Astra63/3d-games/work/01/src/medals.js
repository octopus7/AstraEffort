import {millis} from './pace.js'

// Evaluate on the same rounded milliseconds as the finish clock and the PB.
export const medals=[
  {name:'Bronze',ms:105000,color:'#ffab7a'},
  {name:'Silver',ms:82000,color:'#e0e6fa'},
  {name:'Gold',ms:68000,color:'#ffda58'},
  {name:'Platinum',ms:64500,color:'#7ffaff'}
]
export function rank(time){
  if(time==null)return 0
  const ms=millis(time)
  let i=0
  while(i<medals.length&&ms<=medals[i].ms)i++
  return i
}
export function target(best,elapsed){
  // Start one medal above the PB. When the limit passes, show the best
  // remaining achievable target, without changing the saved result.
  return medals[Math.min(rank(best),rank(elapsed)-1)]
}
