import { makeView,NoGraphics,MissingAtlas } from './renderer.js'
import {walls} from './mesh.js'
import {walkTo} from './street.js'
import {Ambience} from './audio.js'
import {Rest,seats} from './rest.js'
import {loadSpot,store,quiet,place} from './bookmark.js'

const $=id=>document.getElementById(id),body=document.body
const canvas=$('view'),btn=$('start'),keys=new Set(),audio=new Ambience()
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<900
body.classList.toggle('touch',mobile)
const entry={x:-.34,z:16.07,y:1.61,pitch:.059,yaw:.053},p={...entry}
const rest=new Rest(p,$('sit'),mobile,audio)
let playing=false,timer,held,joystick,dx=0,dz=0
const clamp=(v,l,r)=>Math.max(l,Math.min(r,v))
const look=(x,y,f=.00235)=>{if(rest.motion)return;p.yaw-=x*f;p.pitch=clamp(p.pitch-y*f,-1.36,1.36)}
let low=false,bend=0
function pose(value){
  low=value
  body.classList.toggle('low',low)
  $('crouch').setAttribute('aria-pressed',String(low))
  $('crouch').textContent=low?'Rise':'Crouch'
}
function crouch(){
  if(!playing||rest.motion||rest.seated)return
  pose(!low)
  audio.shift(.31)
}
function notice(msg){
  const el=$('message');el.textContent=msg;el.style.opacity=1
  clearTimeout(timer);timer=setTimeout(()=>el.style.opacity=0,1700)
}
function showSound(value){
  audio.muted=value;audio.apply()
  body.classList.toggle('muted',audio.muted)
  $('sound').setAttribute('aria-label',audio.muted?'Enable sound':'Mute sound')
  $('sound').title=audio.muted?'Enable sound (M)':'Mute sound (M)'
}
showSound(quiet)
function mute(){
  showSound(!audio.muted)
  store(':muted',audio.muted)
  if(playing)notice(audio.muted?'Sound off':'Sound on')
}
let lastSaved='',lastCheck=0
function remember(){
  const {x,z}=rest.seated?rest.anchor:p
  const value=[x,z,p.yaw,p.pitch,low&&!rest.seated]
  const signature=value.join()
  if(lastSaved!==signature){
    lastSaved=signature
    const home=Math.hypot(x-entry.x,z-entry.z)<.01&&!low&&Math.abs(p.pitch-entry.pitch)+Math.abs(p.yaw-entry.yaw)<.01
    store(':spot',home?null:value)
  }
}
function showResume(){
  $('place').lastElementChild.textContent=place(p)
  btn.firstChild.textContent='Resume walk'
  body.classList.add('returning')
}
function home(){
  if(playing||btn.disabled||body.classList.contains('failed'))return
  rest.seated=false;rest.motion=null;rest.ready=false;rest.hint('')
  body.classList.remove('resting')
  soda.order=soda.hover=null;soda.age=99
  pose(false);bend=0;steps=.35;sway=travel=0
  audio.soles.fill(0)
  Object.assign(p,entry)
  lastSaved='';remember()
  start()
}
function start(){
  if(playing||btn.disabled||body.classList.contains('failed'))return
  playing=true;body.classList.add('playing');btn.blur();$('home').blur()
  try{audio.start()}catch{notice('Audio unavailable')}
  if(!mobile){
    try{canvas.requestPointerLock?.()?.catch(()=>notice('Drag to look'))}catch{notice('Drag to look')}
  }
}
function reset(){
  keys.clear();held=joystick=null;dx=dz=0;$('joy').style.display='none'
}
function pause(){
  if(!playing)return
  playing=false;reset();body.classList.remove('playing')
  clearTimeout(timer);$('message').style.opacity=0
  remember();showResume()
  if(document.pointerLockElement===canvas)document.exitPointerLock()
  audio.pause()
}
let soda
function use(){
  if(playing&&!rest.motion&&(rest.seated||!soda?.use(p,audio)))rest.toggle()
}
btn.onclick=start
$('home').onclick=home
addEventListener('pagehide',pause)
for(const [target,action] of [[$('sound'),mute],[$('pause'),pause],[$('crouch'),crouch],[$('sit'),use]]){
  // The pause control disappears on release. Suppress the compatibility click
  // before layout can send that same touch to the speaker underneath.
  target.addEventListener('touchend',e=>{
    e.preventDefault()
    action()
  },{passive:false})
  target.addEventListener('click',action)
}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();audio.apply()})
window.addEventListener('blur',pause)
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(!e.repeat&&e.code=='KeyM')mute()
  if(playing&&!e.repeat&&e.code=='KeyE')use()
  if(!e.repeat&&e.code=='KeyC')crouch()
  if(e.code=='Escape'||e.code=='KeyP')pause()
  if(!playing&&!e.repeat&&['KeyW','KeyA','KeyS','KeyD','Enter'].includes(e.code)&&
     (e.code!=='Enter'||!['sound','home'].includes(document.activeElement.id)))start()
  if(playing)keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
canvas.addEventListener('pointerdown',e=>{
  if(!playing||document.pointerLockElement)return
  const {clientX:x,clientY:y,pointerId:id}=e
  canvas.setPointerCapture(id)
  if(e.pointerType=='touch'&&x<innerWidth*.5){
    joystick={id,x,y}
    Object.assign($('joy').style,{left:x+'px',top:y+'px',display:'block'})
  }else held={id,x,y}
})
document.addEventListener('pointermove',e=>{
  if(!playing)return
  if(document.pointerLockElement===canvas)look(e.movementX,e.movementY)
  else if(held?.id===e.pointerId){
    look(e.clientX-held.x,e.clientY-held.y,.0055);held.x=e.clientX;held.y=e.clientY
  }else if(joystick?.id===e.pointerId){
    dx=(e.clientX-joystick.x)/43;dz=(e.clientY-joystick.y)/43
    const len=Math.max(1,Math.hypot(dx,dz))
    dx/=len;dz/=len;$('joy').firstChild.style.transform='translate('+dx*38+'px,'+dz*38+'px)'
  }
})
for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
  if(held?.id===e.pointerId)held=null
  if(joystick?.id===e.pointerId){joystick=null;dx=dz=0;$('joy').style.display='none'}
})
let travel=0,steps=.35,sway=0,elapsed=0
function update(dt,view){
  const on=k=>+keys.has(k)
  look((on('ArrowRight')-on('ArrowLeft'))*dt,(on('ArrowDown')-on('ArrowUp'))*dt,1.55)
  const u=on('KeyD')-on('KeyA')+dx,v=on('KeyS')-on('KeyW')+dz
  if(rest.update(dt,Math.hypot(u,v)>.08,rest.seated?'':soda.option(p))){
    if(low)pose(false)
    bend=0;sway=0;audio.update(p,elapsed)
    return
  }
  bend=clamp(bend+(low?1:-1)*dt/.53,0,1)
  const depth=bend*bend*(3-2*bend)
  const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),speed=dt*(2.02-depth*1.14)/Math.max(1,Math.hypot(u,v))
  const {x,z}=p
  walkTo(p,x+(cos*u+sin*v)*speed,z+(cos*v-sin*u)*speed,walls)
  const dist=Math.hypot(p.x-x,p.z-z)
  travel+=dist;steps+=dist*(.98/(.98-.427*depth))
  if(steps>=.98){
    const side=audio.count%2?.093:-.093
    const fx=p.x+side*cos,fz=p.z-side*sin
    audio.step(fx,fz,depth,elapsed)
    view.footfall(fx,fz,elapsed,audio,p.yaw,side,(p.x-x)/dist,(p.z-z)/dist)
    steps-=.98
  }
  sway+=(Math.min(1,dist/(dt*1.5+.001))-sway)*Math.min(1,dt*8)
  // Keep the lens clear of the ears when our paths cross.
  const clearance=clamp((1-Math.hypot(p.x-view.cat.x,p.z-view.cat.y))/.52,0,1)
  p.y=1.61-depth*(.986-.413*clearance*clearance*(3-2*clearance))+.025*sway*(1-.66*depth)*Math.sin(travel*6.41)
  audio.update(p,elapsed)
}

function issue(title,hint){
  btn.disabled=true
  if(title){$('reason').textContent=title;$('hint').textContent=hint}
  body.classList.add('failed')
}
function failure(err){
  console.error(err)
  if(err instanceof NoGraphics)issue('WebGL 2 unavailable','Enable graphics acceleration or try another browser.')
  else if(err instanceof MissingAtlas)issue('Game art didn’t load','Check your connection, then reload the game.')
  else issue('Unable to start','Reload this page to try again.')
}

let lost=false,restoring=false
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  lost=true
  pause()
  audio.ctx?.suspend().catch(()=>{})
  issue('Graphics interrupted','Wait to resume here, or reload the game.')
})
canvas.addEventListener('webglcontextrestored',()=>{
  lost=false
  restoring=true
})
makeView(canvas).then(view=>{
  soda=view.soda
  const point=loadSpot(walls)
  if(point){
    const {low:down,...pos}=point
    pose(down);bend=Number(down)
    Object.assign(p,pos,{y:down?.624:1.61})
    showResume()
  }
  let last=performance.now(),frame=0
  addEventListener('resize',()=>{if(!lost)view.size()})
  function tick(now){
    if(lost){last=now;requestAnimationFrame(tick);return}
    const dt=Math.min(.09,(now-last)*.001)
    last=now;elapsed+=dt
    if(playing){
      update(dt,view)
      if(elapsed-lastCheck>5){remember();lastCheck=elapsed}
    }
    if(restoring){
      try{view.size();view.draw(p,elapsed,audio,playing?dt:0)}
      catch(err){failure(err);return}
      restoring=false
      body.classList.remove('failed')
      btn.disabled=false
    }else view.draw(p,elapsed,audio,playing?dt:0)
    if(++frame===1){btn.disabled=false;if(!point)btn.firstChild.textContent='Start walking'}
    requestAnimationFrame(tick)
  }
  tick(last)
  if(location.hostname=='127.0.0.1'&&location.search.includes('inspect'))window.walkTest={p,audio,soda,walls,rest,seats,impacts:view.impacts,paws:view.paws,get crouched(){return low},get samples(){return view.samples},get frame(){return frame},get playing(){return playing},get travel(){return travel}}
}).catch(failure)

