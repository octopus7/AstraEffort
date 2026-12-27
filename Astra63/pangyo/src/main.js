import * as T from 'three'
import {blocks} from './blocks.js'
import {atmosphere} from './weather.js'
import {cityLights} from './lighting.js'
import {film} from './film.js'
import {plaza} from './plaza.js'
import {pedestrians} from './actors.js'
import {dispenser,tether} from './swing.js'
import {newTour,tick,travel,drink,canDrink} from './tour.js'
import {stops,vending} from './streets.js'
import {artStops} from './sculptures/plan.js'
import {roofStops,roofTilt} from './roofVisits.js'
import {interfaceLayer,pinPosition} from './ui.js'
import {ambience} from './audio.js'
import {controls} from './controls.js'

export function create(canvas,prefs,climate,report){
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
 dispenser(scene)
 const silk=tether(scene)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 sky.populate(district)
 const animate=plaza(scene),people=pedestrians(scene),ui=interfaceLayer(),sound=ambience()
 lights.prepare()
 const frames=[],s=newTour()
 const mobile=matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
 let preset,baseFov=65,stationYaw=stops[0][3],tilt=0
 let framing
 let active=false,low=false,raf=0,last=0,quality='',weather,blocked=false
 const input=controls(canvas,document.getElementById('stick'),turn,()=>active&&!blocked,tap)
 function consume(){
  if(drink(s)){sound.fizz();ui.update(s,true)}
 }
 function tap(x,y){
  if(!canDrink(s))return
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},cam)
  const point=ray.ray.intersectBox(new T.Box3(
   new T.Vector3(vending.x-.55,0,vending.z-.86),new T.Vector3(vending.x+.65,2.3,vending.z+.86)),new T.Vector3())
  if(point)consume()
 }
 function settings(){
  const next=prefs.quality==='auto'?(mobile||!hdr||/SwiftShader|llvmpipe|Intel.*UHD/i.test(gpu)?'low':'high'):prefs.quality
  if(next!==quality){quality=next;low=quality==='low';resize()}
  const nextWeather=climate(prefs)
  if(!weather||Object.keys(nextWeather).some(k=>weather[k]!==nextWeather[k])){
   if(weather&&preset!==prefs.sky)sky.relight()
   preset=prefs.sky
   weather=nextWeather
   lights.climate(weather)
   sky.refresh()
   post.invalidate()
  }
  sound.adjust(active?prefs.volume:0,weather.rain)
 }
 function resize(){
  if(!canvas.clientWidth||!canvas.clientHeight||gl.isContextLost())return
  const w=canvas.clientWidth,h=canvas.clientHeight,ultra=quality==='ultra'
  const maxWidth=low?1152:ultra?3200:1920
  const pixels=low?(mobile?560000:850000):ultra?5760000:2073600
  const ratio=Math.min(ultra?Math.max(1.25,devicePixelRatio):devicePixelRatio,low?(mobile?1.45:.86):1.5,maxWidth/w,Math.sqrt(pixels/(w*h)))
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
  cam.aspect=w/h;baseFov=65+Math.max(0,1-cam.aspect)*35
  cam.fov=baseFov;cam.updateProjectionMatrix()
  const yaw=stops[0][3]+Math.min(.27,Math.max(0,.96-cam.aspect)*.62)
  if(s.x===stops[0][1]&&s.z===stops[0][2]&&s.yaw===stationYaw)s.yaw=yaw
  stationYaw=yaw
  // Only reframe an untouched gallery viewpoint on rotation. Keep the
  // visitor's position once they have moved or turned away from the work.
  if(framing&&framing.aspect!==cam.aspect){
   if(s.grounded&&framing.art===s.art&&s.x===framing.x&&s.z===framing.z&&s.yaw===framing.yaw&&s.pitch===framing.pitch){
    visit(s.art,true)
   }else framing=null
  }
  lights.resize(quality);sky.resize(canvas.width,canvas.height,quality);post.resize(canvas.width,canvas.height,quality)
  post.invalidate()
 }
 settings()
 new ResizeObserver(resize).observe(canvas)
 canvas.addEventListener('webglcontextlost',()=>{
  pause();sky.lose();lights.lose();post.lose()
 })
 canvas.addEventListener('webglcontextrestored',resize)
 function syncCamera(){
  cam.position.set(s.x,1.68+s.level,s.z);cam.rotation.set(s.pitch,s.yaw,0,'YXZ')
  cam.updateMatrixWorld()
 }
 async function prepare(){
  syncCamera()
  animate(s,low);people(s,0);lights.update(cam,s)
  await sky.prepare(cam,low,report)
 }
 function render(dt=0){
  if(gl.isContextLost())return
  renderer.info.reset()
  const k=s.grounded?Math.min(1,s.speed/4):0
  const boost=reduce.matches?0:s.boost
  const fov=baseFov+9*boost
  if(Math.abs(fov-cam.fov)>.04){cam.fov=fov;cam.updateProjectionMatrix()}
  const height=T.MathUtils.clamp((s.level-4)/48,0,1)
  const look=s.climbing?1.11:roofTilt(s.level)+height*Math.min(0,s.vy*.005)
  tilt+=(look-tilt)*(1-Math.exp(-dt*5))
  if(s.grounded&&s.level<5&&Math.abs(tilt)<.001)tilt=0
  cam.position.set(s.x,1.68+s.level+.016*Math.cos(s.stride*2)*k,s.z)
  cam.rotation.set(T.MathUtils.clamp(s.pitch+tilt,-1.49,1.49),s.yaw,0,'YXZ')
  cam.updateMatrixWorld()
  if(s.launch){sound.shoot();s.launch=false}
  sound.breeze(s.boost)
  if(s.step){sound.step();s.step=false}
  animate(s,low);people(s,dt)
  lights.update(cam,s)
  district.update(s.time,cam.position)
  silk(null,cam)
  sky.render(cam,s.time,low)
  silk(s,cam)
  post.render(scene,prefs.exposure,s.time,prefs.rain*.76)
  ui.update(s)
 }
 function loop(now){
  if(!active)return
  const ms=now-last;last=now
  if(ms>0&&ms<5000){frames.push(ms);if(frames.length>900)frames.shift()}
  const dt=Math.max(.001,Math.min(.12,ms*.001))
  const intent=input.read(dt)
  const steps=Math.ceil(dt*60)
  if(!blocked)for(let i=0;i<steps;i++)tick(s,dt/steps,intent)
  else s.time+=dt
  render(dt)
  raf=requestAnimationFrame(loop)
 }
 function turn(dx,dy){
  s.yaw-=dx*prefs.sensitivity/100
  s.pitch=Math.max(-1.28,Math.min(1.44,s.pitch-dy*prefs.sensitivity/100))
 }
 function pause(){active=false;input.clear();cancelAnimationFrame(raf);sound.adjust(0,0)}
 function resume(){
  if(active||gl.isContextLost())return
  active=true;last=performance.now();input.clear();settings();raf=requestAnimationFrame(loop)
 }
 function visit(i,collection=false){
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight)
  input.clear();travel(s,i,collection,aspect)
  framing=s.art>=0?{aspect,art:s.art,x:s.x,z:s.z,yaw:s.yaw,pitch:s.pitch}:null
  tilt=s.onRoof?roofTilt(s.level):0
  if(!collection&&i===0)s.yaw=stationYaw
  syncCamera();post.invalidate();ui.update(s,true)
 }
 return {resume,pause,render,prepare,settings,state:()=>s,frames,stops,artStops,roofStops,
  consume,
  enableSound:sound.enable,block(value){blocked=value;input.clear()},
  pinPosition,paintMap:(c,collection)=>ui.paint(c,s,false,collection),travel:visit,
  stats:()=>({gpu,quality,hdr,width:canvas.width,height:canvas.height,weather,
   calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})}
}
