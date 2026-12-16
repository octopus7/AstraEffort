// Pointer capture keeps the walking finger and the look finger independent.
export function controls(canvas,stick,turn,canMove,tap){
 const knob=stick.querySelector('.knob')
 const held=new Set(),pointers=new Map(),pressed=new Set()
 function press(e,button,code){
  if(!canMove())return
  e.preventDefault()
  button.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{code,x:e.clientX,y:e.clientY});pressed.add(code)
 }
 function release(e){
  if(e.type==='pointercancel')pressed.delete(pointers.get(e.pointerId)?.code)
  pointers.delete(e.pointerId)
 }
 function aim(e,prev){
  const k=e.pointerType==='touch'?2.55/Math.min(620,canvas.clientWidth):.0036
  const x=e.clientX-prev.x,y=e.clientY-prev.y
  prev.path=(prev.path||0)+Math.hypot(x,y)
  turn(x*k,y*k)
  prev.x=e.clientX;prev.y=e.clientY
 }
 // A thumb can hold the line and steer without a second gesture.
 window.addEventListener('pointermove',e=>{
  const drag=pointers.get(e.pointerId)
  if(drag?.code==='KeyF'&&canMove())aim(e,drag)
 })
 for(const [id,code] of [['jump','Space'],['fire','KeyF']]){
  const button=document.getElementById(id)
  button.addEventListener('pointerdown',e=>{if(e.button===0)press(e,button,code)})
  button.oncontextmenu=e=>e.preventDefault()
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,release)
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 let walk=null,look=null,f=0,r=0,quick=false
 const setStick=(x,z)=>{
  const length=Math.hypot(x,z)
  const scale=Math.min(1,length)/Math.max(.001,length)
  x*=scale;z*=scale
  r=Math.abs(x)<.1?0:x
  f=Math.abs(z)<.1?0:-z
  quick=length>1.33
  knob.style.transform='translate('+x*31+'%,'+z*31+'%)'
 }
 function move(e){
  const b=stick.getBoundingClientRect(),m=b.width*.36
  setStick((e.clientX-b.left-b.width/2)/m,(e.clientY-b.top-b.height/2)/m)
 }
 function clear(){
  walk=look=null
  held.clear();pointers.clear();pressed.clear()
  setStick(0,0)
  canvas.classList.remove('dragging')
  stick.classList.remove('moving')
 }
 stick.addEventListener('pointerdown',e=>{
  if(!canMove()||walk!==null||e.button!==0)return
  walk=e.pointerId
  stick.setPointerCapture(walk)
  stick.classList.add('moving')
  move(e)
 })
 stick.addEventListener('pointermove',e=>{if(e.pointerId===walk)move(e)})
 canvas.addEventListener('pointerdown',e=>{
  if(e.button===2)return press(e,canvas,'KeyF')
  if(!canMove()||look||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  look={id:e.pointerId,x:e.clientX,y:e.clientY,path:0}
  canvas.classList.add('dragging')
 })
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==look?.id)return
  aim(e,look)
 })
 for(const event of ['pointercancel','lostpointercapture','pointerup']){
  stick.addEventListener(event,e=>{
   if(e.pointerId!==walk)return
   setStick(0,0);walk=null;stick.classList.remove('moving')
  })
  canvas.addEventListener(event,e=>{
   release(e)
   if(e.pointerId!==look?.id)return
   if(event==='pointerup'&&look.path<5)tap(e.clientX,e.clientY)
   look=null;canvas.classList.remove('dragging')
  })
 }
 const codes=['Space','KeyF','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
 window.addEventListener('keydown',e=>{
  if(!canMove()||e.ctrlKey||e.metaKey||e.altKey||!codes.includes(e.code))return
  e.preventDefault();held.add(e.code)
  if(!e.repeat)pressed.add(e.code)
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',clear)
 window.addEventListener('resize',clear)
 const key=k=>Number(held.has(k))
 return {clear,read(dt){
  turn((key('ArrowRight')-key('ArrowLeft'))*dt*1.87,(key('ArrowDown')-key('ArrowUp'))*dt*1.28)
  const action=code=>held.has(code)||pressed.has(code)||[...pointers.values()].some(a=>a.code===code)
  const jump=action('Space'),fire=action('KeyF')
  pressed.clear()
  return {jump,fire,f:f+key('KeyW')-key('KeyS'),r:r+key('KeyD')-key('KeyA'),run:quick||key('ShiftLeft')||key('ShiftRight')}
 }}
}
