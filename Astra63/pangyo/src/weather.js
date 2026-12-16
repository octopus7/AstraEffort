import * as T from 'three'
import {noiseTexture} from './kit.js'
import {districtSurface} from './district.js'
import {pavement} from './pavement.js'
import {createSky} from './sky.js'
import {skyline} from './horizon.js'
import {streetSurface,districtLighting} from './pavementLight.js'
import {rainfall} from './rain.js'
import {section,waterLevel} from './waterway.js'

export function atmosphere(scene,renderer,lights,hdr){
 const noiseMap={value:noiseTexture()},time={value:0}
 const sky=createSky(scene,renderer,lights.uniforms)
 skyline(scene,noiseMap)
 const mirror=new T.WebGLRenderTarget(1,1,{
  type:hdr?T.HalfFloatType:T.UnsignedByteType,
  generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 const streamMirror=mirror.clone()
 const reflected=new T.PerspectiveCamera()
 const streets=streetSurface(districtSurface(),pavement(),mirror,streamMirror,time,noiseMap,lights,scene.fog.color)
 const rain=rainfall(scene,time,lights)
 scene.add(streets)
 let banks
 function populate(district){
  banks=district.banks
  streets.material.uniforms.districtLights.value=districtLighting(district)
  lights.populate(district)
 }
 let frame=0
 const lastPosition=new T.Vector3()
 const lastRotation=new T.Quaternion()
 function resize(w,h,mode){
  const ratio=mode==='low'?.48:mode==='ultra'?.83:.62
  mirror.setSize(Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)))
  streamMirror.setSize(Math.max(1,Math.round(w*ratio*.71)),Math.max(1,Math.round(h*ratio*.71)))
  streets.material.uniforms.economy.value=mode==='low'
  streets.material.uniforms.ultra.value=mode==='ultra'
  rain.resize(w,h,mode)
  frame=0
 }
 let ready=false
 function bake(){
  lights.capture(probe=>probe.update(renderer,scene))
  ready=true
 }
 async function prepare(cam,low,report){
  if(ready)return
  const restore=lights.diffuseProxy()
  const target=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(mirror)
   const pending=renderer.compileAsync(scene,cam)
   sky.update(cam,0,low)
   await pending
   if(renderer.getContext().isContextLost())return
   rain.mesh.visible=streets.visible=false
   bake()
  }finally{
   rain.mesh.visible=streets.visible=true
   restore()
   renderer.setRenderTarget(target)
  }
  report('유리와 거리의 반사를 준비하고 있어요')
  try{
   renderer.setRenderTarget(mirror)
   await renderer.compileAsync(scene,cam)
  }finally{renderer.setRenderTarget(target)}
 }
 function lose(){
  ready=false;frame=0;mirror.dispose();streamMirror.dispose()
 }
 function render(cam,t,low){
  time.value=t
  banks.visible=cam.position.z< -100&&cam.position.z> -840&&cam.position.x> -540
  sky.update(cam,t,low)
  rain.mesh.visible=false
  streets.visible=false
  if(!ready){
   const restore=lights.diffuseProxy()
   try{bake()}finally{restore()}
  }
  const moved=cam.position.distanceToSquared(lastPosition)>.16||Math.abs(cam.quaternion.dot(lastRotation))<.99996
  if(!low||frame++%2===0||moved){
   lastPosition.copy(cam.position);lastRotation.copy(cam.quaternion)
   reflected.copy(cam)
   reflected.position.y*=-1
   reflected.rotation.x*=-1;reflected.rotation.z*=-1
   reflected.zoom=.88
   reflected.updateProjectionMatrix()
   renderer.setRenderTarget(mirror)
   renderer.render(scene,reflected)
   // Reflect the lower channel from its own plane, only near the floodplain.
   const {x,z}=cam.position
   const reach=section(x)
   if(reach&&Math.abs(z-reach.z[6])<118){
    reflected.position.y=2*waterLevel-cam.position.y
    renderer.setRenderTarget(streamMirror)
    renderer.render(scene,reflected)
   }
   renderer.setRenderTarget(null)
  }
  lights.bindShadow()
  streets.visible=true
  rain.update()
 }
 return {resize,render,prepare,lose,populate,relight(){lights.releaseProbe();ready=false},refresh(){frame=0;rain.update()}}
}
