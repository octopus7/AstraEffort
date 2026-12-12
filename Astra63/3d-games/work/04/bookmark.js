// A single local return point for the alley, independent of the other arcade entries.
const key='astra:neon-walk:1'
function read(name){
  try{return JSON.parse(localStorage.getItem(key+name))}catch{return null}
}
export function store(name,value){
  try{
    if(value===null)localStorage.removeItem(key+name)
    else localStorage.setItem(key+name,JSON.stringify(value))
  }catch{} // Embedded browsers may disable storage. In-memory pause still works.
}
export const quiet=read(':muted')===true
export function loadSpot(walls){
  const state=read(':spot')
  if(!Array.isArray(state))return
  const [x,z,yaw,pitch,low]=state
  if(![x,z,yaw,pitch].every(Number.isFinite)||Math.abs(pitch)>1.36||typeof low!=='boolean')return
  if(x< -31.275||x>31.28||z< -28.17||z>27.31)return
  // A seat is inside its own collision box. Never restore an old position in solid scenery.
  if(walls.some(([l,t,r,b])=>Math.hypot(Math.max(l-x,x-r,0),Math.max(t-z,z-b,0))<.25999))return
  return {x,z,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),pitch,low}
}
export function place({x,z}){
  if(x< -24.45)return 'Night market'
  if(x>24.45)return 'East pier'
  if(z< -22.74)return 'Canal walk'
  if(z>20.5)return 'Lantern garden'
  if(Math.abs(x)<3.6)return 'Central alley'
  return x<0?'West alley':'East alley'
}

