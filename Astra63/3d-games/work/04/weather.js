import { laneEdge } from './street.js'

// The same slowly changing shower drives the stereo mix, streaks and surface rings.
const ease=t=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u)}
export function rainAt(time){
  return .795+.179*Math.sin(.153*time+.41)+.092*Math.sin(.309*time-1.1)+.044*Math.cos(.711*time)
}
export function gardenAt(z){return ease((z-19.34)/3.53)}
export function marketAt(x,z){return ease((-23.696-x)/3.316)*ease((z+28.32)/1.478)*ease((21.13-z)/1.99)}
// Only the two facing shops on the entry lane have deep fabric awnings.
export const lip=1.813,half=2.763
export const shadeGLSL=`float fabric(vec2 p){
  vec2 q=vec2(abs(p.x),abs(p.y-10.));
  return smoothstep(${lip-.025},${lip+.025},q.x)*(1.-smoothstep(3.54,3.61,q.x))*(1.-smoothstep(${half-.025},${half+.025},q.y));
}
// The two piers share a canopy footprint. The audio uses a softer falloff at its lip.
float pierRoof(vec2 p){
  return smoothstep(26.84,26.94,p.x)*(1.-smoothstep(28.41,28.52,p.x))*(1.-smoothstep(7.03,7.135,abs(abs(p.y+4.)-10.5)));
}`
export function clothAt(x,z){
  const u=Math.abs(x)
  return ease((u-lip+.18)/.38)*ease((3.72-u)/.23)*ease((half+.14-Math.abs(z-10))/.38)
}
export function coverAt(x,z){
  if(x< -24.2)return .87*marketAt(x,z)
  if(x>24.42)return ease((28.538-x)/1.511)*ease((7.12-Math.abs(Math.abs(z+4)-10.5))/.81)
  const lane=laneEdge(x,z)
  const awning=Math.max(clothAt(x,z),ease((lane-1.82)/1.376))
  const tree=ease((z-24.48)/2.653)*ease((Math.abs(x)-3.76)/3)
  return (1-gardenAt(z))*awning+gardenAt(z)*(.14+.49*tree)
}
// The wind arrives at the three mouth hoops in turn. Both cloth and audio use the same lift.
export function gust(time,i){
  const t=time-[0,.42,.17][i]
  return ease((Math.sin(1.34*t+.51*Math.sin(.47*t))+.21*Math.sin(2.45*t+.6)-.27)*1.31)
}
