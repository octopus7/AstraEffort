import {rng} from './physics.js'

const rand=rng(31)
export const heights=Uint8Array.from({length:256*256},()=>rand()*256)

// Bilinear lookup matching the road's repeat-wrapped red channel. The
// shader, embedded stones and player tyre tracks share the same profile.
const texel=(x,y)=>heights[((y&255)<<8)+(x&255)]
export function soil(s){
  const u=.0213*s+41.2-.5,v=.0127*s+9.8-.5
  const x=Math.floor(u),y=Math.floor(v),f=u-x,g=v-y
  const a=texel(x,y)*(1-f)+texel(x+1,y)*f
  const b=texel(x,y+1)*(1-f)+texel(x+1,y+1)*f
  return (a*(1-g)+b*g)/255
}
