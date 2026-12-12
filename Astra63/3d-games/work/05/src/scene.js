import * as T from 'three'
import { at,clamp,depots,engineOffset,height,point,seed } from './line.js'
import { landscape,railroad } from './land.js'
import { district } from './districts.js'
import { makeTrain } from './train.js'
import {reflectPrairie} from './patina.js'
import { stockShade } from './earth.js'
import { westernSky } from './horizon.js'
import { clearanceProfile } from './clearance.js'
import {sightline,zoomLimit,engineFit} from './trackside.js'
import { railLighting } from './lamps.js'
import { yards } from './yard.js'
import {breeze} from './wheat.js'
import {exhaust} from './steam.js'

const tau=Math.PI*2
const delta=(x,y)=>Math.atan2(Math.sin(y-x),Math.cos(y-x))

// Keep full shadow resolution. At rest the only continuously moving caster
// is the 3.07-unit windmill. Refresh before its tip can travel two texels.
export function shadowRefresh(){
  const eye=new T.Vector3(),light=new T.Vector3()
  let distance,bell,attachment,upgrade,blade
  return ({camera,sun,freight,train,coupling,sites,yardChanged},detail)=>{
    const current=train.fittings.bell.rotation.z,angle=sites[0].fan.rotation.z
    if(!detail&&!yardChanged&&distance===freight.miles&&bell===current&&
       attachment===coupling&&upgrade===freight.upgrades&&
       eye.distanceToSquared(camera.position)<.000025&&light.distanceToSquared(sun.position)<.000025&&
       Math.abs(angle-blade)*3.07<2*(sun.shadow.camera.right-sun.shadow.camera.left)/sun.shadow.mapSize.x)return false
    eye.copy(camera.position);light.copy(sun.position)
    distance=freight.miles;bell=current;attachment=coupling;upgrade=freight.upgrades;blade=angle
    return true
  }
}

function factorySmoke(scene,source){
  const count=10,period=4,scale=1.53,paint=0x817567
  const model=new T.IcosahedronGeometry(1,2),r=seed(9842)
  const opacity=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage)
  model.setAttribute('vaporAlpha',opacity)
  const material=new T.MeshLambertMaterial({color:paint,transparent:true,depthWrite:false})
  material.onBeforeCompile=s=>{
    s.vertexShader='attribute float vaporAlpha; varying float vFade;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFade=vaporAlpha;')
    s.fragmentShader='varying float vFade;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vFade*smoothstep(.1,.99,dot(normal,normalize(vViewPosition)));\n#include <opaque_fragment>')
  }
  const cloud=new T.InstancedMesh(model,material,count),m=new T.Object3D()
  cloud.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(cloud)
  const last=source.getWorldPosition(new T.Vector3()),next=last.clone()
  const pieces=Array.from({length:count},(_,i)=>({
    age:i*period/count,base:last.clone(),factor:.76+r()*.6,shift:r()-.5,angle:r()*tau
  }))
  return dt=>{
    source.getWorldPosition(next)
    cloud.count=0
    for(const p of pieces){
      const {factor,angle,shift,base}=p
      p.age+=dt
      if(p.age>=period){
        p.age%=period
        // Interpolate the release point even when several puffs leave in one frame.
        base.lerpVectors(last,next,1-p.age/Math.max(.00001,dt))
      }
      const t=p.age/period
      m.position.copy(base)
      m.position.x-=scale*(t*t*6.5+shift*t*2.4)
      m.position.z+=(Math.sin(angle+t*4)+shift)*t*1.7*scale
      m.position.y+=(t*6.43+t*shift*2.6)*scale
      m.scale.setScalar((.26+Math.pow(t,.77)*1.86)*factor*scale)
      m.scale.y*=1.07
      m.rotation.set(angle+t,angle-2*t,t)
      m.updateMatrix()
      opacity.setX(cloud.count,.65*(1-t**1.33))
      cloud.setMatrixAt(cloud.count++,m.matrix)
    }
    last.copy(next)
    cloud.visible=cloud.count>0
    if(cloud.visible){
      opacity.needsUpdate=cloud.instanceMatrix.needsUpdate=true
      cloud.computeBoundingSphere()
    }
  }
}
export class Prairie {
  constructor(canvas,freight) {
    this.canvas=canvas;this.freight=freight
    const renderer=this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false})
    renderer.setClearColor(0xf7dcb5)
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate=false
    this.shadowDirty=shadowRefresh()
    const scene=this.scene=new T.Scene()
    scene.fog=new T.FogExp2(0xf0deca,.00385)
    this.dome=westernSky(scene)
    const sun=this.sun=new T.DirectionalLight(0xffe6b8,2.53)
    sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
    Object.assign(sun.shadow.camera,{left:-43,right:43,bottom:-43,top:43,near:2,far:226})
    sun.shadow.normalBias=.034;sun.shadow.bias=-.00032
    const light=new T.DirectionalLight(0xffedda,.81)
    light.position.set(-26,38,57)
    const hemi=new T.HemisphereLight(0xc8e3ff,0xc0b7c7,1.13)
    scene.add(sun,sun.target,light,hemi)
    reflectPrairie(scene,hemi)
    this.camera=new T.PerspectiveCamera(36,1,.33,900)
    this.view={x:0,z:0,y:0,dist:47,yaw:0,tilt:.51,fit:0}
    this.dest={...this.view}
    this.following=true;this.scenic=false;this.riding=false;this.orbit=.43;this.time=0;this.keys=new Set()
    this.coupling=freight.caboose?1:0
    this.surface=landscape(scene);railroad(scene)
    const sites=this.sites=depots.map((d,i)=>district(scene,i))
    this.sightline=sightline(scene,renderer)
    this.yard=yards(scene,sites)
    this.clearance=clearanceProfile(scene)
    this.train=makeTrain()
    stockShade(this.train.cars)
    scene.add(...this.train.cars,this.train.gear.group)
    this.illuminate=railLighting(scene,sites,this.train,sun,light,hemi,this.dome)
    this.moveCars()
    this.exhaust=exhaust(scene,this.train)
    this.jetTime=0
    this.fumes=[1,2,3].map(i=>{
      const chimney=new T.Object3D()
      chimney.position.set(-22+i*9.13,14.1+2.26*i,-21)
      sites[3].group.add(chimney)
      return factorySmoke(scene,chimney)
    })
    this.resize(true)
    this.cameraTarget(1)
    Object.assign(this.view,this.dest)
    this.input()
    window.addEventListener('resize',()=>this.resize())
  }
  resize(start=false) {
    const w=innerWidth,h=innerHeight
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2400000/(w*h))))
    this.renderer.setSize(w,h,false)
    this.camera.aspect=w/h
    this.camera.fov=w/h<1?46:36
    this.camera.updateProjectionMatrix()
    if(this.riding)this.ride()
    else if(start||this.following){
      this.view.fit=0
      this.view.dist=this.dest.dist=w/h<1?Math.min(68,33*h/w):47
    }
  }
  blow(){this.jetTime=1.1;this.train.fittings.blow()}
  ring(arrival=false){this.train.fittings.ring(arrival)}
  get tail(){return this.freight.capacity===12?21.4:15.24}
  moveCars(){
    const train=this.train,f=this.freight
    train.cars.forEach((m,i)=>{
      if(i===5&&!f.caboose)return
      const p=train.place(i,f.s+[engineOffset,2.39,-2.92,-9.08,-15.24,-this.tail-6*(1-this.coupling)**2][i])
      if(i===0)this.loco=p
    })
    const lifting=f.phase==='loading'||f.phase==='unloading'
    train.update(this.time,f.miles,f.batch?f.origin.goods.toLowerCase():null,lifting?0:f.amount,f.upgrades,f.caboose)
    this.yardChanged=this.yard(f)
  }
  visit(i) {
    const d=depots[i],p=point(d,0,-6.2)
    this.following=false;this.scenic=false;this.riding=false
    Object.assign(this.dest,{x:p.x,z:p.z,y:2.8,yaw:d.yaw+.42,tilt:.56,dist:this.camera.aspect<1?72:[56,56,63,66][i]})
  }
  panTo(x,z) {
    if(this.following&&this.view.fit>.01){
      this.view.dist+=this.view.fit;this.view.fit=0
      this.dest.dist=this.view.dist
    }
    this.following=false;this.scenic=false;this.riding=false
    Object.assign(this.dest,{x,z,y:Math.max(height(x,z),0)+1.2})
  }
  track(reset=true){
    this.following=true;this.scenic=false;this.riding=false
    if(reset){
      this.orbit=.43;this.dest.tilt=.51
      this.dest.dist=this.camera.aspect<1?Math.min(68,33/this.camera.aspect):47
    }
  }
  panorama(){
    this.following=true;this.scenic=true;this.riding=false;this.orbit=.34
    this.guided=true
    this.dest.tilt=.192
    this.dest.dist=this.camera.aspect<1?Math.min(73,31/this.camera.aspect):42.5
  }
  ride(){
    if(!this.freight.caboose)return
    this.following=true;this.riding=true;this.scenic=false
    this.orbit=this.camera.aspect<1?-1.25:-1.08;this.dest.tilt=.209
    this.dest.dist=this.camera.aspect<1?38:25.2
  }
  cameraTarget(k) {
    const d=this.dest
    if(this.scenic&&this.guided)d.tilt=this.clearance(this.freight.s)
    const ordinary=this.following&&!this.riding&&!this.scenic
    const minimum=zoomLimit(this.camera.aspect,ordinary)
    d.dist=clamp(d.dist,minimum,168);d.tilt=clamp(d.tilt,.154,1.495)
    const detail=ordinary?1-T.MathUtils.smoothstep(d.dist,15,36):0
    const close=ordinary?1-T.MathUtils.smoothstep(d.dist,10.65,15):0
    let tailDetail=0
    if(this.riding){
      // At full zoom keep the rear platform and the adjoining gondola in view.
      const narrow=this.camera.aspect<1,mix=T.MathUtils.lerp
      tailDetail=1-T.MathUtils.smoothstep(d.dist,15,narrow?38:25.2)
      const end=at(this.freight.s-this.tail)
      const p=point(end,mix(9.75,narrow?1.39:3.78,tailDetail),mix(narrow?-2.36:-3.45,narrow?-.52:-1.47,tailDetail))
      d.x=p.x;d.z=p.z;d.y=1.49+.44*tailDetail;d.yaw=end.yaw+this.orbit
    }else if(this.following) {
      const narrow=1-T.MathUtils.smoothstep(this.camera.aspect,.95,1.56)
      const offset=T.MathUtils.lerp(-(this.freight.capacity===12?2.85:.5)-this.coupling*3,engineOffset+T.MathUtils.lerp(.58-.42*close,.267,narrow),detail)
      const center=at(this.freight.s+offset),p=point(center,0,-2.4*(1-detail))
      d.x=p.x;d.z=p.z;d.y=this.scenic?3.44:1.2+.64*detail-.06*close-.35*narrow*detail
      d.yaw=center.yaw+this.orbit
    }
    d.x=clamp(d.x,-236,233);d.z=clamp(d.z,-315,85)
    const v=this.view
    const three=this.freight.capacity===12,portrait=this.camera.aspect<1
    const frame=this.following&&!this.riding?(three?(portrait?1.29:1.102):1)+this.coupling*(portrait?.24:.084):1
    for(const key of ['x','y','z']) v[key]+=(d[key]-v[key])*k
    v.tilt+=(clamp(d.tilt-.188*detail+.088*tailDetail,.154,1.495)-v.tilt)*k
    const margin=portrait?tailDetail*clamp(7.1/this.camera.aspect-14.3,1.2,5):0
    const nose=close*1.72*T.MathUtils.smoothstep(Math.abs(Math.sin(this.orbit)),.33,1)
    v.dist+=(d.dist*T.MathUtils.lerp(frame,1,detail)+margin+nose-v.dist)*k
    v.yaw+=delta(v.yaw,d.yaw)*k
    // The clearance plane and follow damping use the wheel/pinch distance,
    // independent of this extra framing allowance on tall screens.
    const fit=ordinary?Math.max(0,engineFit(this.camera.aspect,v.yaw-this.loco.yaw,v.tilt)-minimum):0
    v.fit+=(fit*(1-T.MathUtils.smoothstep(d.dist,minimum,49))-v.fit)*k
  }
  pan(dx,dy) {
    const v=this.dest,s=Math.sin(v.yaw),c=Math.cos(v.yaw),rate=v.dist*.67/innerHeight
    const x=v.x+rate*(s*dy+c*dx),z=v.z+rate*(c*dy-s*dx)
    this.panTo(x,z)
  }
  turn(a,b){
    if(a||b)this.guided=false
    if(this.following)this.orbit+=a
    else this.dest.yaw+=a
    this.dest.tilt+=b
  }
  input() {
    const el=this.canvas,touches=new Map()
    const pointerDistance=()=>{
      const [a,b]=touches.values()
      return Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))
    }
    el.oncontextmenu=e=>e.preventDefault()
    el.onpointerdown=e=>{
      el.setPointerCapture(e.pointerId)
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY,rotate:e.button===2||e.shiftKey})
    }
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>touches.delete(e.pointerId)
    el.onpointermove=e=>{
      const prev=touches.get(e.pointerId)
      if(!prev)return
      const dx=e.clientX-prev.x,dy=e.clientY-prev.y
      const last=touches.size===2?pointerDistance():0
      prev.x=e.clientX;prev.y=e.clientY
      if(last){
        this.dest.dist*=last/pointerDistance()
        this.turn(-dx*.003,dy*.002)
      }else if(prev.rotate)this.turn(-dx*.006,dy*.004)
      else if(dx||dy)this.pan(-dx,-dy)
    }
    el.addEventListener('wheel',e=>{
      e.preventDefault()
      this.guided=false
      this.dest.dist*=Math.exp(clamp(e.deltaY,-180,180)*.00116)
    },{passive:false})
  }
  draw(dt,simDt) {
    this.time+=simDt
    breeze.value=this.time
    if(this.freight.caboose)this.coupling=Math.min(1,this.coupling+Math.min(simDt,dt)*.83)
    const pressed=(...codes)=>codes.some(k=>this.keys.has(k))?1:0
    const dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),dy=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')
    if(dx||dy)this.pan(dx*innerHeight*dt,dy*innerHeight*dt)
    this.turn((pressed('KeyQ')-pressed('KeyE'))*dt*1.9,0)
    const last=this.loco,ordinary=this.following&&!this.riding&&!this.scenic
    this.moveCars()
    if(ordinary&&this.view.dist<15){
      const amount=1-T.MathUtils.smoothstep(this.view.dist,12.4,15)
      this.view.x+=(this.loco.x-last.x)*amount
      this.view.z+=(this.loco.z-last.z)*amount
    }
    this.train.fittings.step(Math.min(dt,simDt))
    this.train.express.pump.step(Math.min(dt,simDt),this.freight.speed)
    this.cameraTarget(1-Math.exp(-dt*(this.following?Math.max(11,simDt/dt*10):7)))
    const {x,y,z,yaw,tilt}=this.view,dist=this.view.dist+this.view.fit
    const c=this.camera,d=dist*Math.cos(tilt)
    const targetFov=this.riding?50:this.scenic?(c.aspect<1?55:47):(c.aspect<1?46:36)
    if(Math.abs(c.fov-targetFov)>.005){
      c.fov+=(targetFov-c.fov)*(1-Math.exp(-dt*9))
      if(Math.abs(c.fov-targetFov)<.005)c.fov=targetFov
      c.updateProjectionMatrix()
    }
    c.position.set(x+Math.sin(yaw)*d,y+dist*Math.sin(tilt),z+Math.cos(yaw)*d)
    c.position.y=Math.max(c.position.y,height(c.position.x,c.position.z)+2.65)
    const nearest=Math.max(1,c.position.distanceTo(this.train.cars[0].position)-3.4)
    const changed=this.train.wheelDetail(.756*this.canvas.height*c.projectionMatrix.elements[5]/(2*nearest))
    c.lookAt(x,y,z)
    this.sightline(this.view,this.loco,ordinary)
    this.illuminate(this.view,c,this.time,this.freight.hour)
    this.sites[0].fan.rotation.z=this.time*.54
    for(const site of this.sites)site.warehouse.visible=!!(this.freight.upgrades&4)
    this.surface(this.time,c)
    this.exhaust.step(simDt,this.freight.speed,this.freight.miles,this.jetTime>0)
    this.jetTime=Math.max(0,this.jetTime-Math.min(simDt,dt))
    for(const plume of this.fumes)plume(simDt)
    if(this.shadowDirty(this,changed))this.renderer.shadowMap.needsUpdate=true
    this.renderer.render(this.scene,c)
  }
}
