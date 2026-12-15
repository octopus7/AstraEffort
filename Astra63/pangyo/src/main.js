import * as T from 'three'
import {blocks} from './blocks.js'
import {atmosphere} from './weather.js'
import {plaza} from './plaza.js'
import {actors} from './actors.js'
import {newGame,tick,goal,interact,travel,tip} from './game.js'
import {stops} from './streets.js'
import {interfaceLayer} from './ui.js'
import {audio} from './audio.js'

export function create(canvas,prefs,ctx,open,save,lock){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'WebGL 2'
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.036,1950)
 cam.rotation.order='YXZ';scene.add(cam)
 scene.fog=new T.FogExp2(0x748c9e,.0045)
 const hemi=new T.HemisphereLight(0xd3edff,0x817d81,1.74)
 const sun=new T.DirectionalLight(0xffd9b5,1.43)
 sun.position.set(-130,130,100);scene.add(sun,hemi)
 const sky=atmosphere(scene,renderer)
 blocks(scene)
 const animate=plaza(scene),cast=actors(scene,cam),ui=interfaceLayer(),sound=audio(ctx)
 const hud=document.getElementById('hud'),saveMessage=document.getElementById('save')
 const held=new Set(),frames=[]
 let pressed=false
 let active=false,low=false,pointer=null,fire=false,s=newGame(),raf=0,last=0,saveTime=0,hideUI=false,quality=''
 function settings(){
  const next=prefs.quality==='low'||(prefs.quality==='auto'&&/SwiftShader|llvmpipe|Intel.*UHD/i.test(gpu))
  if(next!==low||!quality){low=next;resize()}
  if(active)sound.volume(prefs.volume)
 }
 function resize(){
  const ratio=Math.min(devicePixelRatio,low?.86:1.5,(low?1152:1920)/innerWidth,Math.sqrt((low?850000:2073600)/(innerWidth*innerHeight)))
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();quality=low?'low':'high'
 }
 settings();window.addEventListener('resize',resize)
 function render(dt=0){
  const k=Math.min(1,s.speed/4)
  cam.position.set(s.x,1.68+s.y+.027*Math.cos(s.stride*2)*k+Math.sin(s.time*2)*.008,s.z)
  cam.rotation.set(s.pitch+s.flash*.069,s.yaw,Math.sin(s.stride)*.01*k+s.damage*Math.sin(s.time*50)*.04,'YXZ')
  cam.updateMatrixWorld()
  for(const e of s.fx)if(e.kind==='sound')sound.play(e.id)
  saveMessage.hidden=s.time>=saveTime
  animate(s);cast(s,dt,s.fx);s.fx.length=0
  // Reflect only the world, never the first-person hands.
  cam.visible=false;sky(cam,s.time,low);cam.visible=true
  renderer.setRenderTarget(null);renderer.render(scene,cam)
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
  if(active)return
  active=true;last=performance.now();clear();sound.volume(prefs.volume);hud.hidden=hideUI;raf=requestAnimationFrame(loop)
 }
 function reset(stage=0,explore=false){
  s=newGame(stage,explore);saveTime=0;frames.length=0;hideUI=false
 }
 return {reset,resume,pause,stop:pause,render,settings,state:()=>s,frames,stops,
  objective:()=>goal(s)?.text||'임무 완료',paintMap:c=>ui.paint(c,s),travel:i=>travel(s,i),
  stats:()=>({gpu,quality,width:canvas.width,height:canvas.height,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})}
}
