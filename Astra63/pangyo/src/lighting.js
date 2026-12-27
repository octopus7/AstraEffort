import * as T from 'three'
import {shelters,coachStop} from './streets.js'
import {downlights} from './valley.js'

// Lights shared by the pavement irradiance atlas, volumetric mist and actors.
export const lamps=[]
for(let x=-142;x<=115;x+=22)if(Math.abs(x+32)>=9){
 for(const s of [-1,1])lamps.push([x,6.72,s*6.93])
}
export const sunDirection=new T.Vector3(-1,.32,.126).normalize()
const probePosition=new T.Vector3(-32,11,0)
const clamp=T.MathUtils.clamp

// Three r180 uses an RGBA-packed depth attachment for directional shadows.
export const shadowGLSL=`
uniform sampler2D casterDepth;
uniform mat4 lightVP;
uniform float shadowStep;
uniform vec3 keyDir;
float sunDepth(vec2 uv) {
 return dot(textureLod(casterDepth,uv,0.),vec4(.99609375,.00389099121,.00001519918,.0000000596));
}
float shadowCoverage(vec3 p) {
 vec2 fade=smoothstep(vec2(0.),vec2(.085),min(p.xy,1.-p.xy));
 return fade.x*fade.y*step(0.,p.z)*step(p.z,1.);
}
`

export function cityLights(renderer,scene,camera,hdr){
 scene.fog=new T.FogExp2(0x617e94,.0041)
 const skyFill=new T.HemisphereLight(0xc8e4ff,0x8b7a76,1.48)
 const sun=new T.DirectionalLight(0xffcb97,2.5)
 const rim=new T.DirectionalLight(0x93cbff,.56)
 rim.position.set(3,1.8,-2.5)
 sun.name='Last sunlight'
 sun.castShadow=true
 scene.add(sun,sun.target,rim,skyFill)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const shadow=sun.shadow
 shadow.bias=-.00019;shadow.normalBias=.036
 shadow.intensity=.85
 const sc=shadow.camera
 const radius=59
 Object.assign(sc,{left:-radius,right:radius,top:radius,bottom:-radius,near:.5,far:440})
 sc.updateProjectionMatrix()
 // Snap the light-space axes, not the world axes, to avoid crawling shadows.
 const east=new T.Vector3().crossVectors(sc.up,sunDirection).normalize()
 const up=new T.Vector3().crossVectors(sunDirection,east).normalize()
 const anchor=new T.Vector3(1e5,0,1e5)
 const center=new T.Vector3()
 const uniforms={
  casterDepth:{value:null},lightVP:{value:shadow.matrix},shadowStep:{value:0},
  keyDir:{value:sunDirection},busX:{value:coachStop.x},busZ:{value:coachStop.z},
  daylight:{value:0},overcast:{value:0},wetness:{value:0},precip:{value:0},density:{value:scene.fog.density}
 }
 let quality='high',captured=false,lastShadow=-1,probeMap=null
 function resize(mode){
  quality=mode
  const res=Math.min(renderer.capabilities.maxTextureSize,mode==='low'?1024:mode==='ultra'?3072:2048)
  if(shadow.mapSize.width!==res){
   shadow.map?.dispose()
   shadow.map=null
   shadow.mapSize.set(res,res)
   uniforms.shadowStep.value=1/res
   lastShadow=-1
  }
 }
 const sources=[],sectors=new Map()
 let candidates=sources,sector=NaN
 // Keep a 64 m grid with a halo wider than each lamp's selection distance.
 // Crossing a cell boundary never drops a light still contributing to the view.
 function populate({lamps,entries,gardenLights}){
  function insert(x,y,z,color,cd,radius){
   const source={x,y,z,color,cd,radius,weight:0}
   for(let a=Math.floor((x-40)/64);a<=Math.floor((x+40)/64);a++)
    for(let b=Math.floor((z-40)/64);b<=Math.floor((z+40)/64);b++){
     const key=a*4096+b
     if(!sectors.has(key))sectors.set(key,[])
     sectors.get(key).push(source)
    }
  }
  for(const [x,z,,,h] of lamps)insert(x,h??6.42,z,0xffdaaf,h===undefined?73:34,h===undefined?14:9)
  for(const [x,y,z,cd,radius] of gardenLights)insert(x,y,z,0xffd29c,cd,radius)
  for(const [x,z] of entries)insert(x,3.65,z,0xffd7a2,28,8.2)
  sector=NaN
 }
 function add(x,y,z,color,cd,radius){
  const lamp={x,y,z,color,cd,radius,weight:0}
  sources.push(lamp)
  return lamp
 }
 for(const [x,y,z] of lamps)add(x,y-1.14,z,0xffc281,56,12.5)
 for(const [x,z] of shelters){
  for(const side of [-1,1])add(x+5.28*side,3.05,z,0xffdcaa,31,8.5)
 }
 for(const {x,z} of downlights)add(x,7.65,z,0xffdcac,55,12)
 for(const x of [-93,16,82])for(const z of [-11.2,11.2])add(x,1.72,z,0x69dff2,2.8,3.9)
 add(3,2,-16.22,0x58eddb,3,5.4)
 const head=new T.SpotLight(0xffdfb3,116,22,.44,.72,2)
 scene.add(head,head.target)
 add(coachStop.x-6.65,1.1,coachStop.z,0xff421c,1.18,4.8)
 add(coachStop.x+2.5,2,coachStop.z+1.6,0xffd68e,3.9,7)
 head.position.set(coachStop.x+5.96,1.12,coachStop.z)
 head.target.position.set(coachStop.x+18,.38,coachStop.z)
 const local=Array.from({length:5},()=>new T.PointLight(0xffd993,0,10,2))
 scene.add(...local)
 function climate({day,cloud,wet,rain,mist,density,light}){
  uniforms.daylight.value=day;uniforms.overcast.value=cloud
  uniforms.precip.value=rain;uniforms.wetness.value=wet
  scene.fog.density=uniforms.density.value=density
  scene.fog.color.setRGB(.125+.36*day+.24*mist,.205+.425*day+.23*mist,.283+.54*day+.21*mist)
  sun.color.setRGB(1,.55+.38*day,.3+.51*day)
  sun.intensity=(3.7+1.6*day)*light
  rim.intensity=.48+.3*day
  skyFill.intensity=1.44+1.25*day+.22*mist
  shadow.intensity=.9-.41*cloud
  // Share fog and glass parameters with custom station surfaces.
  scene.traverse(o=>{
   const u=o.material?.uniforms
   if(u?.density)u.density.value=density
   if(u?.wetness)u.wetness.value=wet
  })
 }
 function update(cam,s){
  const {x,z,time}=s
  // Bring the local shadow frustum up with the visitor. The 19F terrace
  // otherwise lies entirely above its upper edge at sunset.
  const y=Math.max(9,cam.position.y)
  const moved=(x-anchor.x)**2+(y-anchor.y)**2+(z-anchor.z)**2
  const low=quality==='low'
  if(lastShadow<0||time<lastShadow||time-lastShadow>(low?.14:.024)||moved>(low?3:.16)){
   anchor.set(x,y,z);lastShadow=time
   const texel=radius*2*uniforms.shadowStep.value
   center.set(x,y,z)
   for(const axis of [east,up]){
    const offset=center.dot(axis)
    center.addScaledVector(axis,Math.round(offset/texel)*texel-offset)
   }
   sun.target.position.copy(center)
   sun.position.copy(center).addScaledVector(sunDirection,245)
   renderer.shadowMap.needsUpdate=true
  }
  // A bounded light set keeps the material program stable. The first rejected
  // contribution defines a smooth fade at the cutoff, even when walking fast.
  const key=Math.floor(x/64)*4096+Math.floor(z/64)
  if(key!==sector){
   sector=key
   candidates=sectors.has(key)?sources.concat(sectors.get(key)):sources
  }
  for(const p of candidates){
   const r2=(p.x-x)**2+(p.z-z)**2+(p.y-cam.position.y)**2
   p.weight=p.cd/(r2+3)*clamp(1-r2/(2.65*p.radius)**2,0,1)
  }
  candidates.sort((a,b)=>b.weight-a.weight)
  const cutoff=candidates[local.length].weight
  local.forEach((light,i)=>{
   const p=candidates[i]
   light.position.set(p.x,p.y,p.z);light.color.setHex(p.color)
   light.distance=p.radius
   light.intensity=p.cd*T.MathUtils.smoothstep(p.weight,cutoff,cutoff*1.38+.015)
  })
 }
 function prepare(){
  scene.traverse(o=>{
   if(!o.isMesh||o.userData.unlit)return
   const m=o.material
   const solid=m.depthWrite&&(!m.transparent||m.alphaTest>0)
   if(solid&&!m.isMeshBasicMaterial){
    o.castShadow=true
    o.receiveShadow=true
   }
  })
  camera.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 }
 // Capture the wet street and skyline before binding the cube to any material.
 // The raw cube is used by the glass shader. Three prefilters it for PBR surfaces.
 function capture(renderProbe){
  if(captured)return
  const cube=probeMap=new T.WebGLCubeRenderTarget(quality==='low'?128:256,{
   type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  const probe=new T.CubeCamera(.35,1900,cube)
  probe.position.copy(probePosition)
  const updateShadow=renderer.shadowMap.needsUpdate
  renderer.shadowMap.needsUpdate=false
  try{renderProbe(probe)}finally{renderer.shadowMap.needsUpdate=updateShadow}
  // Three's PBR prefilter uses a half-float render target even for an 8-bit
  // source. On LDR-only devices keep the raw reflections on the glass.
  if(hdr){scene.environment=cube.texture;scene.environmentIntensity=.8}
  scene.traverse(o=>{
   const u=o.material?.uniforms
   if(u?.cityReflection)u.cityReflection.value=cube.texture
  })
  captured=true
 }
 // The skyline probe is only used as a reflection. Use the diffuse colour of
 // metal and plastic while baking it; compiling their PBR shaders twice also
 // attempts to reflect a light probe that has not yet been populated.
 function diffuseProxy(){
  const proxies=new Map(),replaced=[]
  scene.traverse(o=>{
   const m=o.material
   if(!o.isMesh||!m?.isMeshStandardMaterial)return
   let proxy=proxies.get(m)
   if(!proxy){
    proxy=new T.MeshBasicMaterial({color:m.color.clone().multiplyScalar(.52),map:m.map,
     side:m.side,vertexColors:m.vertexColors,transparent:m.transparent,
     opacity:m.opacity,alphaTest:m.alphaTest,depthWrite:m.depthWrite})
    proxies.set(m,proxy)
   }
   replaced.push([o,m]);o.material=proxy
  })
  return ()=>{
   for(const [o,m] of replaced)o.material=m
   for(const proxy of proxies.values())proxy.dispose()
  }
 }
 function releaseProbe(){
  scene.traverse(o=>{
   const u=o.material?.uniforms
   if(u?.cityReflection)u.cityReflection.value=null
  })
  scene.environment=null;probeMap?.dispose();probeMap=null;captured=false
 }
 function lose(){
  releaseProbe()
  shadow.map?.dispose();shadow.map=null;lastShadow=-1;uniforms.casterDepth.value=null
 }
 function bindShadow(){
  uniforms.casterDepth.value=shadow.map?.texture??null
 }
 return {uniforms,climate,prepare,resize,update,capture,bindShadow,diffuseProxy,lose,populate,releaseProbe}
}
