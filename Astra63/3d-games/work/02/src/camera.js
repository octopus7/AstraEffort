import {clamp,boostSpeed} from './combat.js'
import {animate} from './marine.js'

// Start before physics steps the marine. Keep the burst separate from any
// walking after landing, including partial frames at a short gate dash.
export function beginDash(camera,p){
  camera.userData.dash={x:p.x,z:p.z,duration:p.boost,age:0,dx:0,dz:0}
}
function shift(camera,p,dt){
  const d=camera.userData.dash
  if(!d)return 0
  d.age+=dt
  const length=Math.min(d.duration,d.age)*boostSpeed
  d.dx=clamp(d.x+length*p.dx,-7.6,7.6)-d.x
  d.dz=clamp(d.z+length*p.dz,-6,5.6)-d.z
  const t=clamp((d.age-d.duration)/.71,0,1)
  if(t===1)camera.userData.dash=null
  return d.dx*(1-t*t*(3-2*t))
}

// Pitch around the player as melee attackers close in. Looking down from
// above the right shoulder reveals attacks that would be behind the helmet.
export function frameCamera(camera,run,dt,rattle=0){
  const p=run.player
  let nearest=9
  if(run.index===2&&run.strikes.length)nearest=4.95
  for(const e of run.enemies){
    if(e.air||e.boss)continue
    nearest=Math.min(nearest,Math.hypot(e.x-p.x,e.z-p.z)/clamp(e.size,1,1.22))
  }
  const a=clamp((8.6-nearest)/5.2,0,1)
  const near=a*a*(3-2*a)
  const height=camera.userData.lift??0
  const lift=camera.userData.lift=height+(near-height)*(1-Math.exp(-dt*(near>height?9:3)))
  const portrait=camera.aspect<1
  // Give a ground warning room in front of the camera without pulling
  // the perspective back abruptly as a strike starts or is interrupted.
  // Frame both doorposts in the final wave without pulsing the camera
  // forward again between consecutive fast walls.
  const floor=run.index===4&&run.wave===2&&!run.wait ? .84 : run.index!==2&&run.strikes.length?1:0
  const prev=camera.userData.dolly||0
  const dolly=camera.userData.dolly=prev+(floor-prev)*(1-Math.exp(-dt*(floor?6.8:3.4)))
  const pull=dolly*(1-.4*lift)
  const wide=clamp((camera.aspect-1)/.72,0,1)
  // Budget the space between the steering thumb and the middle of the screen.
  // Pull back to fit the shoulder even on a left strafe. Raise the close
  // view so the marine's helmet stays below the approaching swarm.
  const room=camera.userData.room??1
  const tight=clamp((.74-room)/.34,0,1)
  const side=Math.max(.56,room*5.72-1.16+p.x*.032)+.65*tight*lift
  const offset=portrait?1.02+.9*lift:Math.min(2.15+1.06*wide,9.85-p.x,side)
  // Split the sidestep between player movement and camera movement. Allow
  // less travel towards the shoulder already close to the steering pad.
  const step=shift(camera,p,dt)*(.29+.71*lift)
  const pan=step*(step>0?portrait?.652:.71-.17*tight:portrait?.28:.39-.19*tight)
  const widen=Math.abs(step)*(portrait?.66:.427)
  // On a phone the two thumbs cover the near edge of a strike. Ease out
  // around the feet, keeping the pads fixed throughout a held gesture.
  const limit=camera.userData.padTop
  const lock=limit&&run.strikes.length?1:0
  const was=camera.userData.retreat||0
  const retreat=camera.userData.retreat=limit?was+(lock-was)*(1-Math.exp(-dt*(lock?10:4))):0
  const back=retreat*(1.92+.72*lift)
  const distance=(portrait?6.5+.97*pull+back:4.66-.7*wide+2.18*pull+.84*tight)+widen
  const cap=portrait?4.44:3.54+.33*tight
  // Keep the distant queen below the HUD on short portrait viewports.
  const low=run.index===3&&run.wave===1&&retreat?clamp((.75-limit)*19,0,1.6)*(1-lift)*retreat:0
  const y=cap+lift*(portrait?4.03:2.75+.92*tight)+pull*(portrait?.48:1.15)-low
  const yaw=Math.atan2(offset+p.x*(portrait?.043:.086),distance+11.3-(portrait?5*lift:0))
  const tilt=portrait?.226+lift*.278+.024*pull:.198+lift*.269+.077*pull+tight*(.02+.042*lift)
  camera.position.set(Math.min(9.85,p.x+offset-pan),y+.33*widen,p.z+distance)
  if(rattle>0){
    camera.position.x+=(Math.random()-.5)*rattle
    camera.position.y+=(Math.random()-.5)*rattle
  }
  let pitch=widen*(portrait?.014:.045*wide*(1-tight))
  if(retreat){
    const rim=Math.atan2(y,6.5+.97*pull+1.92+.72*lift-2.84)
    const angle=Math.atan((Math.max(.656,limit)-.5)*1.4)
    pitch+=retreat*clamp(rim-angle-tilt,0,.148)
  }
  camera.rotation.set(-tilt-pitch,yaw,0,'YXZ')
  camera.updateMatrixWorld()
}
export function poseMarine(hero,run,aim,dt=1/60){
  const p=run.player
  const x=aim.x-p.x-.458,z=Math.max(1.2,p.z-.27-aim.z)
  const yaw=clamp(Math.atan2(-x,z),-1.19,1.19)
  const pitch=clamp(Math.atan2(aim.y-1.595,Math.hypot(x,z)),-.55,.62)
  animate(hero,run,yaw,pitch,dt)
}
