// Imported only by the in-memory promo bundle. The simulation still receives
// the normal movement, automatic fire, dash and pulse keys.
function ease(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export function inputs(shot,f){
  if(shot===1)return {
    x:f<0?0:f<22?1:f>=52&&f<70?-1:f>=115&&f<137?1:0,
    z:f>=94&&f<108?-1:0,
    fire:f>=2&&f<=11||f>=27&&f<=32||f>=59&&f<=72||f>=97&&f<101||f>=145,
    pulse:f===115
  }
  if(shot===2)return {
    x:f<26?1:f>=64&&f<71?-1:f>=114&&f<134?1:0,
    z:0,fire:f>=2&&f<13||f>=26&&f<37||f>=51&&f<55||f>=82&&f<101||f>=144,
    dash:f===64,pulse:f===109
  }
  return {
    x:f<0?0:f<21?-1:f>=46&&f<55?1:f>=113&&f<127?-1:0,
    z:0,fire:f<0||f<71||f>=83,
    dash:f===46,pulse:f===97
  }
}
export function reframe(camera,run,frame,shot,dt,kick){
  const p=run.player
  if(frame<0)return
  const info=camera.userData
  const delta=1-Math.exp(-dt*6.4)
  const lead=info.fx=info.fx==null?p.x:info.fx+(p.x-info.fx)*delta
  const depth=info.fz=info.fz==null?p.z:info.fz+(p.z-info.fz)*delta
  let x,y,z,tilt,yaw,fov
  const t=frame/149
  if(shot===1){
    // The sun and evac craft are visible to the left. The reverse shoulder
    // puts the marine in the right third as the attackers close in.
    const sweep=ease(3,89,frame),blast=ease(100,130,frame)
    x=lead-2.6+.84*sweep-.6*blast;y=2.7+1.45*sweep+1.3*blast
    z=depth+3.75+.57*sweep+1.3*blast
    yaw=-.17+.06*sweep;tilt=.155+.157*sweep+.1*blast;fov=53+4*blast
  }else if(shot===2){
    const high=ease(18,56,frame)-ease(81,133,frame)
    x=lead-2.65+.82*high;y=3.76+3.32*high
    z=depth+4.24+2.28*high
    yaw=-.114+.065*high;tilt=.282+.317*high;fov=56+7*high
  }else{
    const q=run.enemies.find(e=>e.kind==='q')
    const boom=ease(3,46,frame)-ease(69,108,frame)
    const close=ease(102,158,frame)
    x=lead-2.6+.33*boom-.4*close;y=3.09+2.49*boom-.42*close
    z=depth+4.66+1.62*boom-3.56*close
    const aim=info.eye=info.eye==null?q.x:info.eye+(q.x-info.eye)*delta
    yaw=Math.atan2(x-aim,z-q.z)+.025
    tilt=.122+.243*boom-.106*close;fov=49+9*boom-16*close
  }
  camera.fov=fov;camera.updateProjectionMatrix()
  camera.position.set(x,y,z)
  camera.rotation.set(-tilt,yaw,0,'YXZ')
  camera.updateMatrixWorld()
}
