// Promo-only entry. The game build imports none of these controls.
// Five renders across a 1/120 second exposure. Subdivide the simulation
// only during the take, keeping all driver decisions on the 120 Hz grid.
import {carState,drive,road,clamp,smooth} from './src/physics.js'
import {createScene} from './src/scene.js'
import {paints} from './src/paints.js'
import {synth,rpm} from './src/sound.js'

function driveLine(c,i,shot){
  const delta=(road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a)*c.v*c.v*.39/6
  const slide=shot===2&&c.s>=1015&&c.s<1077
  const steer=delta*(1-.26*c.drift)-2.05*c.x-.48*c.vx
  return {up:1,down:0,left:+(slide||steer< -5),right:+(!slide&&steer>5),hand:+slide}
}

const canvas=document.querySelector('canvas')
const game=createScene(canvas),gl=canvas.getContext('webgl2')
const w=canvas.width,h=canvas.height
let shot,first,frames,c,keys,tick
function aim(cam,ride,c){
  const p=ride.path
  const t=clamp((tick-first)/(frames*4),0,1),u=smooth(t)
  let angle,back,high,lens,offsetX,offsetY,roll,target
  if(shot===1){
    // A low tracking arm sweeps along the passenger door to the rear wing.
    angle=p.a+c.yaw*.46-(.76+.66*Math.sin(t*Math.PI)-.31*u)
    back=6.14+.83*Math.sin(t*Math.PI)+1.09*u
    high=1.15-.41*Math.sin(t*Math.PI)+1.21*u
    lens=39+3*u;offsetX=.074-.034*u;offsetY=.037+.053*u;target=.975
    roll=-.036+.063*u
  }else if(shot===2){
    // Stay on the inside of the left bend, then fall back as boost catches.
    const arc=smooth((t-.14)/.43)-smooth((t-.55)/.34)
    angle=p.a+.345*arc-.093
    back=8.1+.52*u+1.29*c.surge;high=2.59-.76*arc+.49*u
    lens=49+5*c.surge;offsetX=.044;offsetY=.126;target=1.025
    roll=.022-.07*arc
  }else{
    // Descend towards the first arch and run through its shadow.
    angle=p.a-.069+.133*Math.sin(t*4.77)
    back=12.3-5.02*u;high=3.28-1.77*u
    lens=51+10*u;offsetX=.029;offsetY=.191;target=1.02
    roll=.038*Math.sin(t*5.34-.5)
  }
  cam.position.set(p.x-Math.sin(angle)*back,ride.base+high-back*p.grade*Math.cos(angle-p.a)*.82,p.z+Math.cos(angle)*back)
  cam.fov=lens
  cam.setViewOffset(w,h,-offsetX*w,-offsetY*h,w,h)
  cam.lookAt(p.x,ride.base+target,p.z)
  cam.rotateZ(roll)
}
window.direct=aim

function simulate(stop,render){
  while(tick<stop){
    if(tick%6===0)keys=driveLine(c,tick,shot)
    const delta=tick>=first-24?.25:1
    drive(c,keys,delta/120)
    game.sample(c,delta/120)
    tick+=delta
  }
  if(render)game.show(c,1,1/480,c.t+3.45)
}
window.startShot=(id,n,seconds,paint)=>{
  shot=id;frames=n;first=Math.round(120*seconds);c=carState();tick=0
  game.repaint(paints[paint])
  // Fill the reflection faces from real pre-roll immediately before the take.
  game.show(c,1,0,3.45)
  for(let j=24;j>0;j-=2)simulate(first-j,true)
  return [w,h,gl.getError()]
}
const buffers=Array.from({length:5},()=>new Uint8Array(w*h*4))
function renderSample(t,i){
  simulate(t,true)
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buffers[i])
}
const meta=()=>({tick,s:+c.s.toFixed(3),speed:+(c.v*3.6).toFixed(1),x:+c.x.toFixed(2),yaw:+c.yaw.toFixed(3),
  drift:+c.drift.toFixed(3),charge:+c.charge.toFixed(2),boost:+c.surge.toFixed(2),hit:c.hit})
window.preview=frame=>{
  simulate(first+frame*4,true)
  return {state:meta(),image:canvas.toDataURL('image/png').split(',')[1]}
}
window.expose=async frame=>{
  const t=first+4*frame
  renderSample(t-.5,0);renderSample(t-.25,1);renderSample(t,2)
  const result=meta()
  renderSample(t+.25,3);renderSample(t+.5,4)
  // A 90-degree shutter. Half weight for the two endpoints.
  // Process packed pairs of channels. No temporal synthesis or repeated stills.
  const [a,b,d,e,f]=buffers.map(bytes=>new Uint32Array(bytes.buffer))
  const mask=0x00ff00ff
  for(let i=0;i<a.length;i++){
    const x=a[i],y=b[i],z=d[i],l=e[i],r=f[i]
    const lo=((x&mask)+2*((y&mask)+(z&mask)+(l&mask))+(r&mask)+0x40004)>>>3
    const hi=(((x>>>8)&mask)+2*(((y>>>8)&mask)+((z>>>8)&mask)+((l>>>8)&mask))+((r>>>8)&mask)+0x40004)>>>3
    a[i]=(lo&mask)|((hi&mask)<<8)
  }
  const err=gl.getError()
  if(err)throw Error('Readback error '+err)
  const r=await fetch('/frame/'+frame,{method:'POST',body:buffers[0]})
  if(!r.ok)throw Error('Encoder rejected frame '+frame)
  return result
}
// Reuse the game's engine, grit, tyre, air and boost buses offline. Schedule
// the normal HUD audio updates at 60 Hz from the very same driveLine().
window.engineTrack=async()=>{
  const rate=48000,lead=24,length=frames*rate/30
  window.offline=new OfflineAudioContext(1,length+lead*rate/120,rate)
  window.at=0
  const mix=synth(),cues=[],states=[]
  mix.unlock();mix.state('run')
  let lastGear=0,alerted=false,slide=false,power=false
  for(let i=-lead;i<frames*4;i+=2){
    simulate(first+i,false)
    if(i>=0&&i%4===0)states.push(meta())
    window.at=(i+lead)/120
    const speed=Math.round(c.v*3.6),gear=Math.min(6,1+Math.floor(speed/32))
    const gas=keys.up&&!keys.down?1:0
    mix.tick(c,gear,rpm(speed,gear,gas),gas)
    const mark=name=>{if(i>=0)cues.push({name,time:i/120})}
    if(lastGear!==gear)mark('gear '+gear)
    if(!slide&&keys.hand)mark('handbrake')
    if(!alerted&&c.charge===1)mark('charge')
    if(!power&&c.boost>0)mark('boost')
    lastGear=gear;slide=keys.hand;alerted=c.charge===1;power=c.boost>0
  }
  const rendered=await window.offline.startRendering()
  const data=rendered.getChannelData(0).subarray(lead*rate/120),samples=new Int16Array(length)
  let peak=0,sum=0
  for(let j=0;j<data.length;j++){
    const v=data[j]
    peak=Math.max(peak,Math.abs(v));sum+=v*v
    samples[j]=Math.round(clamp(v,-1,1)*32767)
  }
  const raw=new Uint8Array(samples.buffer)
  let pcm=''
  for(let i=0;i<raw.length;i+=8192)pcm+=String.fromCharCode(...raw.subarray(i,i+8192))
  return {cues,states,peak,rms:Math.sqrt(sum/data.length),pcm:btoa(pcm)}
}
