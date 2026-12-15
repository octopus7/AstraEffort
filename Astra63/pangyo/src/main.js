import * as T from 'three'
import {blocks} from './blocks.js'
import {atmosphere} from './weather.js'
import {cityLights} from './lighting.js'
import {film} from './film.js'
import {plaza} from './plaza.js'
import {actors} from './actors.js'
import {newGame,tick,goal,interact,travel} from './game.js'
import {stops} from './streets.js'
import {interfaceLayer} from './ui.js'
import {audio} from './audio.js'

export function create(canvas,prefs,ctx,open,save,lock){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'WebGL 2'
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.036,1950)
 cam.rotation.order='YXZ';scene.add(cam)
 const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
 renderer.info.autoReset=false
 const lights=cityLights(renderer,scene,cam,hdr)
 const sky=atmosphere(scene,renderer,lights,hdr)
 const post=film(renderer,cam,lights,hdr)
 const district=blocks(scene,lights.uniforms)
 sky.populate(district)
 const animate=plaza(scene),cast=actors(scene,cam),ui=interfaceLayer(),sound=audio(ctx)
 lights.prepare()
 const hud=document.getElementById('hud'),saveMessage=document.getElementById('save')
 const held=new Set(),frames=[]
 let pressed=false
 let active=false,low=false,pointer=null,fire=false,s=newGame(),raf=0,last=0,saveTime=0,hideUI=false,quality=''
 function settings(){
  const next=prefs.quality==='auto'?(!hdr||/SwiftShader|llvmpipe|Intel.*UHD/i.test(gpu)?'low':'high'):prefs.quality
  if(next!==quality){quality=next;low=quality==='low';resize()}
  if(active)sound.volume(prefs.volume)
 }
 function resize(){
  if(!innerWidth||!innerHeight||gl.isContextLost())return
  const ultra=quality==='ultra'
  const maxWidth=low?1152:ultra?3200:1920
  const pixels=low?850000:ultra?5760000:2073600
  const ratio=Math.min(ultra?Math.max(1.25,devicePixelRatio):devicePixelRatio,low?.86:1.5,maxWidth/innerWidth,Math.sqrt(pixels/(innerWidth*innerHeight)))
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  lights.resize(quality);sky.resize(canvas.width,canvas.height,quality);post.resize(canvas.width,canvas.height,quality)
 }
 settings();window.addEventListener('resize',resize)
 canvas.addEventListener('webglcontextlost',()=>{
  pause()
  sky.lose();lights.lose();post.lose()
 })
 canvas.addEventListener('webglcontextrestored',resize)
 async function prepare(report){
  cam.position.set(s.x,1.68,s.z);cam.rotation.set(s.pitch,s.yaw,0,'YXZ')
  cam.updateMatrixWorld()
  animate(s,low);cast(s,0,[]);lights.update(cam,s)
  cam.visible=false
  try{await sky.prepare(cam,low,report)}finally{cam.visible=true}
 }
 function render(dt=0){
  if(gl.isContextLost())return
  renderer.info.reset()
  const k=Math.min(1,s.speed/4)
  cam.position.set(s.x,1.68+s.level+s.y+.027*Math.cos(s.stride*2)*k+Math.sin(s.time*2)*.008,s.z)
  cam.rotation.set(s.pitch+s.flash*.069,s.yaw,Math.sin(s.stride)*.01*k+s.damage*Math.sin(s.time*50)*.04,'YXZ')
  cam.updateMatrixWorld()
  for(const e of s.fx)if(e.kind==='sound')sound.play(e.id)
  saveMessage.hidden=s.time>=saveTime
  animate(s,low);cast(s,dt,s.fx);s.fx.length=0
  // Reflect only the world, never the first-person hands.
  lights.update(cam,s)
  cam.visible=false
  district.update(s.time,cam.position)
  sky.render(cam,s.time,low)
  cam.visible=true
  post.render(scene,prefs.exposure,s.time,prefs.rain)
  if(!hideUI)ui.hud(s,cam)
 }
 function clear(){
  held.clear();fire=pressed=false;pointer=null
 }
 const key=k=>held.has(k)?1:0
 function loop(now){
  if(!active)return
  const ms=now-last;last=now
  if(ms>0&&ms<5000){frames.push(ms);if(frames.length>900)frames.shift()}
  const dt=Math.max(.001,Math.min(.12,ms*.001))
  const input={f:key('KeyW')-key('KeyS'),r:key('KeyD')-key('KeyA'),fire:pressed||fire||key('KeyF'),run:key('ShiftLeft')||key('ShiftRight'),jump:key('Space')}
  pressed=false
  turn((key('ArrowRight')-key('ArrowLeft'))*dt*1.87,(key('ArrowDown')-key('ArrowUp'))*dt*1.28)
  const steps=Math.ceil(dt*60)
  for(let i=0;i<steps;i++)tick(s,dt/steps,input)
  render(dt)
  if(s.dead)return open('dead')
  if(s.ending>7)return open('end')
  raf=requestAnimationFrame(loop)
 }
 function turn(dx,dy){
  s.yaw-=dx;s.pitch=Math.max(-1.28,Math.min(1.34,s.pitch-dy))
 }
 window.addEventListener('keydown',e=>{
  if(!active||e.ctrlKey||e.metaKey||e.altKey)return
  held.add(e.code)
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  if(e.code==='KeyF')pressed=true
  if(e.code==='KeyE'){
   const previous=s.stage
   interact(s)
   // Persist before the next animation frame so an immediate reload is safe.
   if(s.stage!==previous){
    saveMessage.textContent=save(s.stage)?'◇   체크포인트 저장됨':'저장할 수 없습니다'
    saveTime=s.time+2.6
    if(s.stage===5)sound.play('bus')
   }
  }
  if(e.code==='KeyV'){hideUI=!hideUI;hud.hidden=hideUI}
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 document.addEventListener('mousedown',e=>{
  if(!active||e.target!==canvas&&document.pointerLockElement!==canvas)return
  pointer=[e.clientX,e.clientY];if(e.button===0)fire=pressed=true
  if(!document.pointerLockElement)lock()
 })
 document.addEventListener('mousemove',e=>{
  if(!active)return
  const locked=document.pointerLockElement===canvas
  if(!pointer&&!locked)return
  const dx=locked?e.movementX:e.clientX-pointer[0],dy=locked?e.movementY:e.clientY-pointer[1]
  if(pointer)pointer=[e.clientX,e.clientY]
  turn(dx*.000022*prefs.sensitivity,dy*.000022*prefs.sensitivity)
 })
 document.addEventListener('mouseup',()=>{pointer=null;fire=false})
 document.addEventListener('contextmenu',e=>{if(active)e.preventDefault()})
 function pause(){active=false;clear();cancelAnimationFrame(raf);sound.volume(0)}
 function resume(){
  if(active||gl.isContextLost())return
  active=true;last=performance.now();clear();sound.volume(prefs.volume);hud.hidden=hideUI;raf=requestAnimationFrame(loop)
 }
 function reset(stage=0,explore=false){
  post.invalidate();s=newGame(stage,explore);saveTime=0;frames.length=0;hideUI=false
 }
 return {reset,resume,pause,stop:pause,render,prepare,settings,state:()=>s,frames,stops,
  objective:()=>goal(s)?.text||'임무 완료',paintMap:c=>ui.paint(c,s),travel:i=>{post.invalidate();travel(s,i)},
  stats:()=>({gpu,quality,hdr,width:canvas.width,height:canvas.height,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})}
}
