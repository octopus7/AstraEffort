import * as T from 'three'
import {traces} from './traces.js'
import {loadHorse,makeHorse} from './horse.js'
import {loadPerson,makePerson} from './person.js'
import {floorY,clamp,mix,smooth} from './land.js'
import {topics,dir,distance,angle} from './game.js'
import {createBridge} from './bridge.js'
import {createValley} from './valley.js'
import {createSky} from './sky.js'
import {createFlora} from './flora.js'
const {sin,cos,abs,hypot,min,max,PI}=Math
const v=new T.Vector3(),look=new T.Vector3()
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
  horse.root.visible=nell.root.visible=!ui.photo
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
  effects(dt,s,citizens,pack,nell)
  return {stridePhase:horse.root.userData.stride,pursuer: [pack[1].mare.root.position.x,pack[1].mare.root.position.z]}
 }
}
export async function createWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'unknown'
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.05,1800)
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 renderer.setPixelRatio(min(devicePixelRatio,1.5,1920/innerWidth));renderer.setSize(innerWidth,innerHeight,false)}
 addEventListener('resize',resize);resize()
 const assets=Promise.all([loadHorse(),loadPerson()])
 scene.background=new T.Color(0xffdfb9);scene.fog=new T.FogExp2(0xffdfb9,.0034)
 const hemi=new T.HemisphereLight(0xfff5ee,0xb89984,1.65), sun=new T.DirectionalLight(0xffdfaa,3.25)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:185})
 sun.shadow.normalBias=.027;sun.shadow.bias=-.00015;sun.shadow.camera.updateProjectionMatrix()
 scene.add(hemi,sun,sun.target)
 const sky=createSky(scene),valley=createValley(scene),flora=createFlora(scene),bridge=createBridge(scene)
 const blocks=flora.blocks.concat(bridge.blocks.map(([a,b,c,d,h])=>[a,c,b,d,h]))
 await Promise.all([sky.ready,assets])
 const actors=cast(scene,camera)
 let town, yaw=1.02,pitch=.13,hold=0,zoom=1
 function preload(){return import('./town.js').then(({createTown})=>createTown(scene)).then(o=>{town=o;blocks.push(...o.blocks)})}
 const daylight=new T.Color(0xffdfb9),drizzle=new T.Color(0x84969d)
 function draw(dt,s,ui){
  const {wet,time}=s,x=ui.climb?mix(ui.climb.x,s.horseX,ui.climb.lift):s.x,z=ui.climb?mix(ui.climb.z,s.horseZ,ui.climb.lift):s.z,y=floorY(x,z),gallop=clamp(abs(s.speed)/12)
  const seatHeight=ui.climb?ui.climb.lift:Number(s.mounted)
  const anchor=1.28+.64*seatHeight
  sun.position.set(x+78,39,z-49);sun.target.position.set(x,0,z)
  renderer.toneMappingExposure=1+.26*wet
  sun.intensity=3.25-2.71*wet
  sun.color.setHex(0xffdfaa).lerp(drizzle,wet*.8)
  hemi.intensity=1.65+.18*wet;hemi.color.setHex(0xfff5ee).lerp(drizzle,wet*.75)
  hemi.groundColor.setHex(0xb89984).lerp(drizzle,wet*.58)
  scene.fog.color.copy(daylight).lerp(drizzle,wet);scene.fog.density=.0034+wet*.0029
  sky.update(dt,s);valley(dt,s);flora.update(dt,s);bridge.update(dt,s);town?.update(dt,s)
  const sound=actors(dt,s,ui)
  const moving=abs(s.speed)>.18||abs(s.turn)>.1
  hold-=dt
  if(hold<=0&&moving){
    yaw+=angle(yaw,s.yaw)*(1-Math.exp(-dt*6))
    pitch=mix(pitch,.185+gallop*.046,1-Math.exp(-dt*2.2))
  }
  let a=yaw,b=pitch
  const f=3.3+1.5*seatHeight
  const focus=ui.talk&&topics[ui.talk]
  if(focus){a=dir(s,focus)+.42;b=.31}
  const right=focus?1.03:.84
  const fx=sin(a),fz=-cos(a),rx=-fz,rz=fx
  const d=focus?f*.77:(f+1.8*gallop)*zoom
  const base=y+anchor
  v.set(x+rx*right,base,z+rz*right)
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
  camera.fov=54+gallop*7
  if(focus&&['proof','stable','law','witness'].includes(ui.talk)){
    const [nx,nz]=focus
    const facing=dir(s,focus)
    const ax=Math.sin(facing),az=-Math.cos(facing)
    const range=clamp(distance(s,focus)-.65,1.48,2.46)
    const h=floorY(nx,nz)
    camera.position.set(nx-ax*range-az*.36,h+1.54,nz-az*range+ax*.36)
    camera.lookAt(nx,h+1.13,nz)
    camera.fov=42
  }
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  return {...sound,yaw:a}
 }
 return {draw,preload,blocks,gpu,camera,renderer,
  orbit(dx,dy){yaw+=dx;pitch=clamp(pitch+dy,-.2,1.07);hold=1.12},
  zoom(d){zoom=clamp(zoom+d,.68,1.6)},
  reset(a,b=.18){yaw=a;pitch=b;hold=0;zoom=1},
  info(){return {yaw,pitch,zoom,camera:camera.position.toArray(),fov:camera.fov,triangles:renderer.info.render.triangles,draws:renderer.info.render.calls}}}
}
