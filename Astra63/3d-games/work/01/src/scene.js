import * as T from 'three'
import {road,clamp,mix,length,smooth} from './physics'
import {reflections} from './reflections'
import {makeCar} from './vehicle'
import {sunlight,sunTint} from './daylight'
import {ghostCar} from './ghost'
import {createRide} from './ride'
import {sky,ground,footprint,ringPose,tex,cloudShade} from './shaders'
import {ranges} from './ranges'
import {tracks} from './tracks'
import {glints,mountGlints} from './glints'
import {dustTrail} from './dust'
import {dress} from './props'
import {shadowPass} from './solar'
import {carShadow} from './contact'
import {gravel} from './gravel'
import {skyRays} from './rays'

import {bands,sampleRow} from './surface'
function terrain(start,end){
  const pos=[],uv=[],ix=[],normal=[]
  const u=new T.Vector3(),v=u.clone()
  for(let s=start;s<=end;s+=2){
    const row=sampleRow(s),prev=sampleRow(s-2),next=sampleRow(s+2)
    for(let k=0;k<bands.length;k++){
      const q=row[k],d=bands[k]
      pos.push(q.x,q.y,q.z)
      uv.push(d,s)
      // Use the adjacent tile's row even at an end vertex.
      u.subVectors(row[k+1]||q,row[k-1]||q)
      v.subVectors(next[k],prev[k])
      u.cross(v).normalize()
      if(u.y<0)u.negate()
      normal.push(u.x,u.y,u.z)
      let a=pos.length/3-1
      if(s>start&&d!==bands[0])ix.push(a-bands.length-1,a-bands.length,a,a-bands.length-1,a,a-1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setIndex(ix)
  const roadbed=new T.Mesh(geo,ground(start))
  roadbed.layers.enable(1)
  return roadbed
}

export function createScene(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.08,7200)
  const haze=new T.FogExp2(0xbc617c,.006)
  scene.fog=haze
  const hemi=new T.HemisphereLight(0xeceaff,0xff9d78,1.83)
  const sun=new T.DirectionalLight(sunTint,3.5)
  sun.position.fromArray(sunlight)
  scene.add(hemi,sun,sky,...ranges(tex))
  cloudShade(renderer)
  const reflect=reflections(renderer,scene,sky),cast=shadowPass(renderer,scene)
  const pieces=[]
  let next=-100,frames=0,rays
  function prepare(){
    const i=next
    next+=100
    if(i===1000){rays=skyRays();scene.add(rays.group)}
    const group=new T.Group()
    group.add(terrain(i,i+100))
    dress(group,i)
    for(const o of group.children)if(o.isMesh&&!o.layers.isEnabled(3))o.layers.enable(2)
    mountGlints(group)
    pieces.push({group,i,mirrored:group.children.filter(o=>o.layers.isEnabled(1))})
    scene.add(group)
  }
  // Build only the opening vista now. At one slice per frame the other 29
  // finish within the 35-frame minimum countdown, even on immediate starts.
  while(next<420)prepare()
  const car=makeCar(),ghost=ghostCar(car)
  const project=carShadow(renderer,car.root)
  const dust=dustTrail(tex,footprint),pebbles=gravel(dust.stones)
  const trail=tracks(renderer),ride=createRide()
  function sample(c,dt){
    rays?.sample(c)
    ride.sample(c,dt)
    trail.sample(c,ride)
    dust.sample(c,ride,dt)
  }
  scene.add(car.root,dust.group,ghost.root,pebbles.mesh)
  let w=0,h=0,clearance=0
  function resize(){
    w=innerWidth;h=innerHeight
    const scale=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2900000/(w*h)))
    renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
    cam.aspect=w/h
    // Short, upright touch screens keep navigation in one row under the car.
    // Reserve space for it without shifting a tall phone or landscape view.
    clearance=w<=720&&w<=h&&matchMedia('(pointer:coarse)').matches?clamp((cam.aspect-.57)*2.33+Math.max(0,550-h)/700,0,1):0
  }
  resize()
  const from=new T.Vector3(),target=new T.Vector3(),start=new T.Vector3(),point=new T.Vector3()
  let idle=false
  function show(c,view,dt,time,frozen=false,other=null){
    const resized=w!==innerWidth||h!==innerHeight
    if(resized)resize()
    if(++frames>2&&next<=length+100)prepare()
    if(frozen&&idle&&!resized)return
    idle=frozen
    cast(c.s,pieces)
    for(const {group,i,mirrored} of pieces){
      group.visible=i<c.s+420&&i>c.s-200
      if(group.visible)for(const o of mirrored){
        if(i<c.s+144)o.layers.enable(1)
        else o.layers.disable(1)
      }
    }
    if(!c.t)ride.sample(c,0,-.245*(1-view))
    const {path:p,angle:a}=ride
    car.root.position.set(p.x,ride.base,p.z)
    car.root.rotation.y=-a
    footprint.set(p.x,p.z,Math.cos(a),Math.sin(a))
    const shade=rays?.update(c)??0
    sun.intensity=3.5*(1.-shade)
    hemi.intensity=1.83-.55*shade
    car.update(c,ride,time)
    project(ride.heave)
    ghost.update(c,other)
    const shift=clamp(c.x*.21,-1.5,1.5)
    let yaw=p.a-.012*c.vx+c.yaw*.22
    const wake=clamp(c.v*.02,0,1)
    const shake=(c.hit*.10+c.off*.035)*wake
    const chase=6.5+wake+clearance*(.8-.46*wake)+Math.max(0,1-cam.aspect)*3.5
    from.set(p.x-Math.sin(yaw)*chase+shift*.21,p.y+2.82+shake*Math.sin(98*time)-chase*p.grade*.74,p.z+Math.cos(yaw)*chase)
    let focus=road(c.s+14,c.x*.85)
    target.set(focus.x,p.y+1.35+14*p.grade*.61+(focus.y-p.y)*.25,focus.z)
    const portrait=cam.aspect<=1
    const aspect=clamp(cam.aspect,1,2.25)
    const fov=portrait?60:43
    const distance=portrait?Math.max(10.2,5.28/cam.aspect):Math.max(h<=540?8.9:7.45,13.35/aspect)
    let side=portrait?.54:.4
    start.set(p.x-Math.sin(side)*distance,p.y+2.34+(distance-8)*.13,p.z+Math.cos(side)*distance)
    let az=side-(portrait?-.012:(w<670?.137:.119)*aspect)
    point.set(start.x+Math.sin(az)*distance,p.y+(portrait?3.1:(h<=540?1.42:1.64)+(distance-8)*.115),start.z-Math.cos(az)*distance)
    cam.station=c.s
    cam.position.copy(start).lerp(from,view)
    point.lerp(target,view)
    cam.fov=mix(fov,(portrait?69:56)+wake*8+4.8*c.drift+6*c.surge,view)
    cam.updateProjectionMatrix()
    cam.lookAt(point)
    // Preserve the side view, then keep the diffuser inside the launch frame.
    // The normal chase horizon takes over as the camera pulls back at speed.
    if(!portrait)cam.rotateX(-.092*smooth((view-.07)/.48)*(1-smooth(c.v/27)))
    if(clearance)cam.rotateX(-clearance*smooth(view)*(.173-.106*wake))
    cam.rotateZ(-c.roll*.19+shake*Math.cos(time*65)*.1)
    // Frame the planet in the title vista, easing into its fixed race
    // coordinates during the countdown camera sweep.
    ringPose.set(mix(portrait?.596:.265,.476,view),mix(portrait?.444:.111,.146,view),mix(portrait?.047:.061,.115,view))
    trail.update(c,ride)
    dust.update(c,cam)
    pebbles.update(c.s,cam)
    reflect(car.root.position,c.s,view)
    sky.position.copy(cam.position)
    glints(time,canvas)
    renderer.render(scene,cam)
  }
  return {show,sample,repaint:car.repaint}
}
