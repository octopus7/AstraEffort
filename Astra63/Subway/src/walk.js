import {stair,deck} from './station.js'
export const presets=[
  {title:'승강장 중앙',x:0,z:7.62,yaw:0,pitch:-.035,zoom:.94,level:'deck'},
  {title:'1번 선로',x:-5.44,z:8.16,yaw:-.115,pitch:-.114,zoom:1.06,level:'deck'},
  {title:'2번 선로',x:5.43,z:7.08,yaw:.185,pitch:-.104,zoom:1.04,level:'deck'},
  {title:'계단 입구',x:3.04,z:2.85,yaw:-.143,pitch:-.37,zoom:1.04,level:'deck'},
  {title:'아래층 대합실',x:-3.82,z:-9.84,yaw:1.45,pitch:-.105,zoom:1,level:'hall'}
]
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function eyeHeight(v){
  const drop=v.level==='deck'?0:v.level==='hall'?stair.drop:clamp((stair.start-v.z)/(stair.start-stair.end),0,1)*stair.drop
  return 1.635-drop
}
// The concourse overlaps the deck in plan. Only a stair landing changes floors.
function attempt(v,x,z){
  const a=Math.abs(x)
  const onStair=a>stair.inner+.34&&a<stair.outer-.34
  let level=v.level
  if(level==='stairs'){
    if(!onStair)return false
    if(z>=stair.start)level='deck'
    else if(z<=stair.end)level='hall'
  }
  if(level==='hall'){
    if(z< -11.035||a>5.53)return false
    if(z>stair.end-.28&&!onStair)return false
    if(z>stair.end)level='stairs'
  }
  if(level==='deck'){
    if(z>deck.max-.91||z<deck.min+.91||a>deck.edge-.30)return false
    if(z>stair.end-.35&&z<stair.start+.34&&a>stair.inner-.39&&a<stair.outer+.39){
      if(z<stair.start&&v.z>=stair.start&&onStair)level='stairs'
      else if(!onStair||z<stair.start)return false
    }
    if(Math.abs(a-deck.post)<.416&&Math.abs(z-1.66-6.4*Math.round((z-1.66)/6.4))<.434)return false
    if(z>-.991&&z<.4&&a>.584&&a<2.234)return false
    if(z> -2.585&&z<-.56&&a<1.338)return false
    if(a<2.02&&[-3.55,22,-24].some(c=>Math.abs(z-c)<.344))return false
    if(a<1.02&&[15,-15,-35,30].some(c=>Math.abs(z-c)<1.59))return false
  }
  Object.assign(v,{x,z,level})
  return true
}
export function move(view,dx,dz) {
  const n=Math.ceil(Math.hypot(dx,dz)/.065)
  for(let i=0;i<n;i++) {
    attempt(view,view.x+dx/n,view.z)
    attempt(view,view.x,view.z+dz/n)
  }
  view.y=eyeHeight(view)
}
export function spawn(n=0){
  const p=presets[n]
  return {...p,y:eyeHeight(p)}
}
