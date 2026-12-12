import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Test-only browser harness. Read the vehicle depth shader on a regular
// ground grid and compare with rays against the original visible meshes.
const source=`
import * as T from 'three'
import {makeCar} from './src/vehicle.js'
import {carState} from './src/physics.js'
import {createRide} from './src/ride.js'
import {sunlight} from './src/daylight.js'
import {carShadow,bodyGL,carLight,contactPose} from './src/contact.js'
import {gravel} from './src/gravel.js'
import {tracks} from './src/tracks.js'
window.compare=()=>{
  const renderer=new T.WebGLRenderer()
  const draw=renderer.render.bind(renderer)
  let depthMesh
  renderer.render=(o,cam)=>{
    const g=o.geometry
    if(g?.attributes.joint)depthMesh={
      positions:g.attributes.position.count,indices:g.index.count,
      bytes:g.attributes.position.array.byteLength+g.attributes.joint.array.byteLength+g.index.array.byteLength
    }
    return draw(o,cam)
  }
  const car=makeCar(),ride=createRide(),project=carShadow(renderer,car.root)
  const w=31,h=39,coords=new Float32Array(w*h*4)
  const map=new T.DataTexture(coords,w,h,T.RGBAFormat,T.FloatType)
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const shader=new T.ShaderMaterial({
    uniforms:{...carLight,samples:{value:map}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:bodyGL+'uniform highp sampler2D samples;void main(){vec3 p=texelFetch(samples,ivec2(gl_FragCoord.xy),0).xyz;gl_FragColor=vec4(vec3(bodySun(p,1.74)),1.);}'
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader)
  quad.frustumCulled=false
  const pixels=new Uint8Array(w*h*4),target=new T.WebGLRenderTarget(w,h)
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(...sunlight)),hit=new T.Vector3()
  const report=[]
  for(const [s,yaw,steer] of [[0,-.245,0],[80,.59,1],[2198,-.36,-.85]]){
    const c=Object.assign(carState(),{s,yaw,steer})
    ride.sample(c,0)
    const p=ride.path
    car.root.position.set(p.x,ride.base,p.z)
    car.root.rotation.y=-ride.angle
    car.update(c,ride,.4)
    project(ride.heave)
    const tris=[]
    car.root.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return
      const g=o.geometry
      for(let j=0;j<(g.index?.count||g.attributes.position.count);j++)
        tris.push(new T.Vector3().fromBufferAttribute(g.attributes.position,g.index?g.index.getX(j):j).applyMatrix4(o.matrixWorld))
    })
    const truth=[]
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const p=ride.point((i-15)*.217,(j-16)*.211,[])
      ray.origin.fromArray(p)
      ray.origin.toArray(coords,4*(j*w+i))
      let light=1
      for(let k=0;k<tris.length;k+=3){
        if(ray.intersectTriangle(tris[k],tris[k+1],tris[k+2],false,hit)){light=0;break}
      }
      truth.push(light)
    }
    map.needsUpdate=true
    renderer.setRenderTarget(target)
    renderer.render(quad,camera)
    renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
    renderer.setRenderTarget(null)
    let wrong=0,edge=0,shadow=0
    for(let j=0;j<truth.length;j++){
      const v=pixels[4*j]
      if((v>=128?1:0)!==truth[j])wrong++
      if(v>0&&v<255)edge++
      if(!truth[j])shadow++
    }
    report.push({s,yaw,steer,triangles:tris.length/3,samples:truth.length,shadow,wrong,edge,
      steeringError:Math.abs(Math.atan2(contactPose.y,contactPose.x)+steer*.3)})
  }
  const g=gravel()
  g.update(0)
  const a=g.mesh.geometry.attributes.anchor
  const copy=a.array.slice()
  g.update(3200)
  const changed=copy.some((v,i)=>a.array[i]!==v)
  g.update(0)
  const repeated=copy.every((v,i)=>v===a.array[i])
  const chase=new T.PerspectiveCamera(60,16/9,.08,7200)
  chase.position.set(0,4,7)
  chase.lookAt(0,1,0)
  g.update(0,chase)
  const visible=g.mesh.geometry.instanceCount
  const interior=new Set()
  for(let j=0;j<a.count;j++){
    const p=new T.Vector3().fromArray(copy,j*4)
    if(Math.hypot(p.x,p.z-7)>=28)continue
    p.project(chase)
    if(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1)interior.add(copy[j*4+3])
  }
  const inside=interior.size
  for(let j=0;j<visible;j++)interior.delete(a.getW(j))
  const trail=tracks(),c=carState()
  for(let j=0;j<60;j++){
    Object.assign(c,{v:33,s:100+.37*j,drift:j<25?0:.96})
    ride.sample(c,1/120)
    trail.sample(c,ride)
  }
  trail.update(c)
  const mark=trail.mesh.geometry.attributes.mark
  const trace={newSlip:mark.getW(0),oldSlip:mark.getW(59*4),pitchError:Math.abs(mark.getY(0)+.48*ride.rear)}
  trail.update(carState())
  trace.reset=trail.mesh.geometry.drawRange.count===0
  return {report,depthMesh,gravel:{instances:a.count,changed,repeated,visible,inside,missing:interior.size},trace,webglError:renderer.getContext().getError()}
}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const folder='review/round-'+(process.argv[2]||'current')
mkdirSync(folder,{recursive:true})
const errors=[],browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:outputFiles[0].text})
  const result=await page.evaluate(()=>compare())
  Object.assign(result,{utc:new Date().toISOString(),errors})
  console.log(result)
  writeFileSync(folder+'/contact.json',JSON.stringify(result,null,2))
  assert.deepEqual(errors,[])
  assert.equal(result.webglError,0)
  assert.equal(result.report.length,3)
  for(const x of result.report){
    assert(x.shadow>110&&x.shadow<x.samples*.65)
    assert(x.wrong/x.samples<.018)
    assert(x.steeringError<1e-6)
  }
  assert(result.gravel.changed&&result.gravel.repeated)
  assert(result.gravel.visible<result.gravel.instances&&result.gravel.inside>0&&result.gravel.missing===0)
  assert.equal(result.depthMesh.indices,result.report[0].triangles*3)
  assert(result.depthMesh.positions<result.depthMesh.indices/2)
  assert(result.trace.pitchError<1e-5&&result.trace.oldSlip===0&&result.trace.newSlip>.8&&result.trace.reset)
}finally{await browser.close()}
