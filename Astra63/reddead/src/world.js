import * as T from 'three'
import {traces} from './traces.js'
import {loadHorse,makeHorse} from './horse.js'
import {loadPerson,makePerson} from './person.js'
import {floorY,clamp,mix,smooth} from './land.js'
import {topics,dir,distance,angle} from './game.js'
import {createBridge} from './bridge.js'
import {createValley} from './valley.js'
import {createSky} from './sky.js'
import {daylight} from './daylight.js'
import {cinema} from './cinema.js'
import {reflection} from './reflection.js'
import {createFlora} from './flora.js'
const {sin,cos,abs,hypot,min,max,PI}=Math
const v=new T.Vector3(),look=new T.Vector3()
const portrait=k=>['proof','stable','law','witness'].includes(k)
function actor(scene,m){scene.add(m.root);return m}
function place(m,x,z,yaw,y=floorY(x,z)){
 m.root.position.set(x,y,z);m.root.rotation.y=-yaw
}
function cast(scene,camera){
 const horse=actor(scene,makeHorse()),nell=actor(scene,makePerson('nell'))
 const citizens=[['sheriff','law'],['stable','stable'],['citizen','witness'],['merchant',-5,108],['citizen',4,126],['merchant',-3,131],['citizen',6,157],['citizen',-2,158],['merchant',4,149]].map(([role,k,z])=>({person:actor(scene,makePerson(role)),k,x:z?k:topics[k][0],z:z??topics[k][1]}))
 const pack=[1,2,2].map((h,i)=>({mare:actor(scene,makeHorse(h)),person:actor(scene,makePerson(i?'pursuer':'printer'))}))
 const history=[], effects=traces(scene,horse), seat=new T.Vector3()
 let prevPhase, rain=0
 return (dt,s,ui)=>{
  const {horseX:x,horseZ:z,horseYaw:a,time,wet,mounted,ending}=s
  const high=floorY(x,z)
  // Keep the foreground clear when cutting to a conversation. At short
  // distances the mare's nose can otherwise obscure the speaker and page.
  horse.root.visible=nell.root.visible=!ui.photo&&!portrait(ui.talk)
  place(horse,x,z,a,high)
  const near=abs(z)<9&&high<.98
  horse.update(dt,{...s,speed:mounted?s.speed:s.call?5:0,drink:near&&abs(s.speed)<.12,tag:ending!=='law',ear:time>5&&time<12,
    ground:(u,w)=>floorY(x+cos(a)*u-sin(a)*w,z+sin(a)*u+cos(a)*w)-high})
  const climb=ui.climb
  const p=mounted&&!climb?horse.seat:scene
  if(nell.root.parent!==p)p.add(nell.root)
  if(climb){
    const t=climb.lift
    horse.seat.getWorldPosition(seat)
    const u=smooth(.04,.86,t)
    const rise=smooth(.11,.9,t)
    const height=mix(climb.ground,seat.y,rise)+.24*sin(PI*t)
    place(nell,mix(climb.x,seat.x,u),mix(climb.z,seat.z,u),climb.yaw+angle(climb.yaw,a)*u,height)
   }else if(mounted)place(nell,0,0,0,0)
  else place(nell,s.x,s.z,s.yaw)
  nell.update(dt,{...s,mounted:mounted&&!climb,lift:climb?.lift,talk:!!ui.talk,paper:ui.book})
  rain=mix(rain,wet,clamp(dt*1.8))
  citizens.forEach(({person,x,z,k},i)=>{
   person.root.visible=s.z>35
   if(!person.root.visible)return
   const old=i>2, idle=old&&!ending?sin(time*.37+i*13):0
   let px=x,pz=z
   const reading=ending==='print'&&i>=2
   if(old){
    px=mix(x,Math.sign(x)*7.15,rain)
    if(ending&&i===5){px=-5.5;pz=134}
    pz+=idle*3*(1-rain)
    if(ending==='law'&&i===8)px=4+3*cos(time*.61)
   }
   if(old&&hypot(camera.position.x-px,camera.position.z-pz)<1.06){person.root.visible=false;return}
   const near=hypot(s.x-px,s.z-pz)<5
   const yaw=near?Math.atan2(s.x-px,pz-s.z):old&&!ending&&rain<.5?(cos(time*.37+i*13)>0?PI:0):px<0?1.57:-1.57
   place(person,px,pz,yaw,2+(abs(px)>6.65?.103:0))
   person.update(dt,{time:time+i*3,wet,talk:ui.talk===k,paper:reading,speed:old&&!ending&&!near?abs(cos(time*.37+i*13))*(1-rain)*1.1:0})
  })
  if(prevPhase!==s.phase||hypot((history[0]?.x??s.x)-s.x,(history[0]?.z??s.z)-s.z)>5)history.length=0
  prevPhase=s.phase
  if(!history.length||hypot(history[0].x-s.x,history[0].z-s.z)>.27){
   history.unshift({x:s.x,z:s.z,a:s.yaw});if(history.length>155)history.pop()
  }
  for(let i=0;i<pack.length;i++){
   const {mare,person}=pack[i],riding=s.phase==='chase'||!i&&s.phase==='choose'
   const visible=riding||!i&&(ending==='print'||!ending&&s.z< -92)
   person.root.visible=visible;mare.root.visible=visible
   if(!visible) continue
   if(!riding){
     if(person.root.parent!==scene)scene.add(person.root)
     const px=ending?6.6:-5,pz=ending?146:-175
     place(person,px,pz,Math.atan2(s.x-px,pz-s.z))
     place(mare,ending?4.62:px+3,ending?151:pz+1,2.3)
     person.update(dt,{time,wet,talk:ui.talk==='proof',paper:ui.talk==='proof'||s.proof})
     mare.update(dt,{time,wet,mounted:false})
     continue
   }
   const spacing=i?3+(1-s.danger)*19+(i-1)*2:1.38
   let pos=history[0],offset=spacing
   for(const next of history){
     if(offset<=0)break
     offset-=hypot(pos.x-next.x,pos.z-next.z)
     pos=next
   }
   const side=i===1?-1.13:i===2?1.26:-1.84
   let px=pos.x+cos(pos.a)*side-sin(pos.a)*max(0,offset),pz=pos.z+sin(pos.a)*side+cos(pos.a)*max(0,offset)
   if(Math.abs(pz)<26&&Math.abs(pos.x-30)<3.45)px=clamp(px,27.35,32.65)
   if(pz>96&&Math.abs(pos.x)<3.3)px=clamp(px,-3.1,3.1)
   place(mare,px,pz,pos.a)
   if(person.root.parent!==mare.seat){mare.seat.add(person.root);place(person,0,0,0,0)}
   const opts={time:time+i,wet,mounted:true,speed:s.speed}
   person.update(dt,opts);mare.update(dt,opts)
  }
  const impacts=effects(dt,s,citizens,pack,nell)
  return {impacts,muzzle:horse.root.visible?horse.muzzle:null,
    stridePhase:horse.root.userData.stride,pursuer: [pack[1].mare.root.position.x,pack[1].mare.root.position.z]}
 }
}
export async function createWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'unknown'
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.095,1800)
 const assets=Promise.all([loadHorse(),loadPerson()])
 scene.background=new T.Color(0xffdfb9);scene.fog=new T.FogExp2(0xffdfb9,.0034)
 const mirror=reflection(renderer)
 const sky=createSky(scene),flora=createFlora(scene),valley=createValley(scene,{...mirror.uniforms,...flora.uniforms}),bridge=createBridge(scene)
 const blocks=flora.blocks.concat(bridge.blocks.map(([a,b,c,d,h])=>[a,c,b,d,h]))
 await Promise.all([sky.ready,assets])
 const actors=cast(scene,camera)
 const light=daylight(scene,renderer,sky.cloud)
 light.illuminate(scene)
 const lens=cinema(renderer,camera,light)
 const groom=scene.getObjectByName('Clove guard hairs')
 const mareHead=groom.parent.skeleton.getBoneByName('head')
 const riderHead=scene.getObjectByName('nell').getObjectByName('Head')
 const coat=groom.geometry
 lens.stats.coat=coat.userData
 const modes=['light','balanced','high']
 let quality=modes.indexOf(localStorage.getItem('mc-quality'))
 if(quality<0)quality=/SwiftShader|llvmpipe/i.test(gpu)?0:2
 if(!light.hdr)quality=0
 function resize(){
   camera.aspect=innerWidth/innerHeight
   camera.updateProjectionMatrix()
   const cap=[1440,1920,2560][quality]
   renderer.setPixelRatio(min(devicePixelRatio,1.75,cap/innerWidth,Math.sqrt((cap*cap*.625)/(innerHeight*innerWidth))))
   renderer.setSize(innerWidth,innerHeight,false)
   groom.visible=quality>0
   coat.setDrawRange(0,quality===2?coat.index.count:coat.userData.longIndices)
   lens.resize(quality)
 }
 addEventListener('resize',resize);resize()
 let town, yaw=1.02,pitch=.13,hold=0,zoom=1,inspection=null
 async function preload(note){
   // Start linking the landscape and cast together. Asking for their first
   // uniforms one draw at a time would serialize shader compilation.
   const shops=import('./town.js').then(({createTown})=>createTown(scene,mirror.glass))
   lens.prepare(scene)
   town=await shops
   blocks.push(...town.blocks);light.illuminate(scene);mirror.include(scene)
   note('빛과 그림자를 준비합니다')
   lens.prepare(scene)
 }
 async function present(){
   // First submit the HDR frame, then allow the compositor to present the
   // canvas, compass and HUD together before starting the simulation.
   const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   gl.flush()
   try{
     for(let i=0;i<120;i++){
       await new Promise(resolve=>requestAnimationFrame(resolve))
       if(i>=4&&(!fence||gl.clientWaitSync(fence,0,0)!==gl.TIMEOUT_EXPIRED))break
     }
   }finally{if(fence)gl.deleteSync(fence)}
 }
 function draw(dt,s,ui){
  const {wet,time}=s,x=ui.climb?mix(ui.climb.x,s.horseX,ui.climb.lift):s.x,z=ui.climb?mix(ui.climb.z,s.horseZ,ui.climb.lift):s.z,y=floorY(x,z),gallop=clamp(abs(s.speed)/12)
  const seatHeight=ui.climb?ui.climb.lift:Number(s.mounted)
  const anchor=1.28+.64*seatHeight
  light.update(x,y,z,s)
  sky.update(dt,s);flora.update(dt,s,quality);bridge.update(dt,s);town?.update(dt,s)
  const sound=actors(dt,s,ui)
  valley(dt,s,sound)
  lens.stats.muzzle=sound.muzzle?.toArray()
  const moving=abs(s.speed)>.18||abs(s.turn)>.1
  if(moving||ui.climb||ui.talk||ui.photo||s.call||s.phase==='chase')inspection=null
  hold-=dt
  if(hold<=0&&moving){
    yaw+=angle(yaw,s.yaw)*(1-Math.exp(-dt*6))
    pitch=mix(pitch,.185+gallop*.046,1-Math.exp(-dt*2.2))
  }
  let a=yaw,b=pitch
  const f=3.3+1.5*seatHeight
  const focus=ui.talk&&topics[ui.talk]
  if(focus){a=dir(s,focus)+.42;b=.31}
  const close=focus?0:1-smooth(.397,.68,zoom)
  const right=focus?1.03:.84-.56*close
  if(inspection){a=inspection.yaw;b=inspection.pitch}
  const fx=sin(a),fz=-cos(a),rx=-fz,rz=fx
  let d=focus?f*.77:(f+1.8*gallop)*zoom
  let base=y+anchor+close*(.119+.204*seatHeight)
  v.set(x+rx*right,base,z+rz*right)
  const rider=inspection?.subject==='nell'
  if(rider){
    // Frame the animated head in the same bind space on foot or in the saddle.
    riderHead.localToWorld(v.set(0,.034,.087))
    base=v.y
    d=inspection.distance
  }else if(inspection){
    // Follow the animated poll, including the dip to the creek. Orbiting
    // behind the saddle moves the subject from the muzzle to the croup.
    mareHead.getWorldPosition(v)
    const rear=smooth(-.095,.806,cos(a-s.horseYaw))
    const offset=.084+rear*.48
    v.x=mix(v.x+sin(s.horseYaw)*.073,s.horseX-sin(s.horseYaw)*.65,rear)
    v.z=mix(v.z-cos(s.horseYaw)*.073,s.horseZ+cos(s.horseYaw)*.65,rear)
    base=v.y=mix(v.y-.163,floorY(s.horseX,s.horseZ)+1.253,rear)
    d=inspection.distance+offset
    // Include the rider's hat in the initial portrait. Zooming towards the
    // eye keeps the poll fixed, even when the horse dips down to drink.
    const together=(1.-rear)*smooth(1.34,1.68,inspection.distance)*seatHeight
    base+=.119*together
    v.y=base
    d+=.287*together
  }
  let range=d
  for(let r=.32;r<=d;r+=.22){
    const u=v.x-fx*r,w=v.z-fz*r
    const hit=blocks.some(k=>u>k[0]-.12&&u<k[2]+.12&&w>k[1]-.12&&w<k[3]+.12&&floorY(u,w)+k[4]>base+Math.tan(b)*r)
    if(hit){range=max(.68,r-.23);break}
  }
  const cx=v.x-fx*range,cz=v.z-fz*range
  const cy=max(floorY(cx,cz)+.25,.31,base+Math.tan(b)*range+.036*sin(time*10)*gallop)
  camera.position.set(cx,cy,cz)
  look.set(v.x,base,v.z)
  camera.lookAt(look)
  camera.fov=inspection?38:54+gallop*7-9*close
  let focusDistance=camera.position.distanceTo(look)-(rider ? .033 : 0)
  if(focus&&portrait(ui.talk)){
    const [nx,nz]=focus
    const facing=dir(s,focus)
    const ax=Math.sin(facing),az=-Math.cos(facing)
    const range=clamp(distance(s,focus)-.65,1.48,2.46)
    const h=floorY(nx,nz)
    camera.position.set(nx-ax*range-az*.36,h+1.54,nz-az*range+ax*.36)
    look.set(nx,h+1.13,nz)
    camera.lookAt(look)
    focusDistance=camera.position.distanceTo(look)-.15
    camera.fov=42
  }
  camera.updateProjectionMatrix()
  lens.stats.planar=!!town&&!!light.far.map&&mirror.paint(scene,camera,s,quality)
  lens.stats.shopReflection=mirror.glass.shopSide.value.y
  const aperture=portrait(ui.talk)?1:inspection?.7:.48*close
  lens.render(scene,s,focusDistance,aperture,ui.photo)
  return {...sound,yaw:a}
 }
 return {draw,preload,present,blocks,gpu,camera,renderer,
  get quality(){return modes[quality]},canHDR:light.hdr,
  setQuality(mode){
    const idx=modes.indexOf(mode)
    if(idx<0||idx===quality||!light.hdr)return
    quality=idx;localStorage.setItem('mc-quality',mode);resize()
  },
  get inspecting(){return !!inspection},
  inspect(s,subject){
    if(!subject||inspection?.subject===subject){inspection=null;return true}
    if(s.phase==='chase'||s.call||abs(s.speed)>.18||abs(s.turn)>.1)return false
    if(subject==='clove'&&hypot(s.horseX-s.x,s.horseZ-s.z)>3.8)return false
    inspection=subject==='nell'?
      {subject,yaw:(s.mounted?s.horseYaw:s.yaw)-2.64,pitch:-.032,distance:.72}:
      {subject,yaw:s.horseYaw-2.17,pitch:.053,distance:1.68}
    return true
  },
  orbit(dx,dy){
    if(inspection){
      inspection.yaw+=dx
      inspection.pitch=clamp(inspection.pitch+dy,-.43,.95)
    }else{yaw+=dx;pitch=clamp(pitch+dy,-.2,1.07);hold=1.12}
  },
  zoom(d){
    if(inspection?.subject==='nell'){inspection.distance=clamp(inspection.distance+.68*d,.36,1.28);return}
    if(inspection){inspection.distance=clamp(inspection.distance+1.38*d,.89,3.85);return}
    // Keep the old close framing as a detent. Scroll again for inspection.
    const next=clamp(zoom+d,.397,1.6)
    zoom=(zoom-.68)*(next-.68)<0?.68:next
  },
  reset(a,b=.18){yaw=a;pitch=b;hold=0;zoom=1;inspection=null},
  info(){return {yaw,pitch,zoom,inspection:inspection&&{...inspection},camera:camera.position.toArray(),fov:camera.fov,quality:modes[quality],...lens.stats}}}
}
