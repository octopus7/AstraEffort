import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {pixels} from './png-reader.mjs'
import assert from 'node:assert/strict'

// Cast CPU rays through the actual prism shells at the centres of a subset
// of the covered shadow texels. Check Beer-Lambert transmission in WebGL,
// then put an opaque blocker on exactly the same light paths.
function measure(){
  const renderer=new T.WebGLRenderer(),stage=new T.Scene()
  let target
  const bind=renderer.setRenderTarget.bind(renderer)
  renderer.setRenderTarget=(rt,...args)=>{
    if(rt&&rt.texture===sunUniforms.sunFilter.value)target=rt
    return bind(rt,...args)
  }
  const shadow=shadowPass(renderer,stage),w=sunSize,n=512
  const raw=new Uint8Array(w*w*4),results=[],all=[]
  const pts=new Float32Array(n*4),texture=new T.DataTexture(pts,n,1,T.RGBAFormat,T.FloatType)
  const screen=new T.WebGLRenderTarget(n,1)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{...sunUniforms,queries:{value:texture}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:visibilityGL+'uniform highp sampler2D queries;void main(){vec3 p=texelFetch(queries,ivec2(gl_FragCoord.xy),0).xyz;gl_FragColor=vec4(sunlightAt(p),1.);}'
  }))
  quad.frustumCulled=false
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  function read(){
    const data=new Uint8Array(n*4)
    texture.needsUpdate=true
    renderer.setRenderTarget(screen)
    renderer.render(quad,camera)
    renderer.readRenderTargetPixels(screen,0,0,n,1,data)
    renderer.setRenderTarget(null)
    return data
  }
  const axis=new T.Vector3(...sunlight)
  const ray=new T.Ray(new T.Vector3(),axis.clone().negate()),point=new T.Vector3()
  const wall=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshBasicMaterial())
  wall.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis)
  wall.layers.set(2)
  let total=0,vertices=0,triangles=0,bytes=0
  for(let start=-100;start<=3300;start+=100){
    const data=formations(start)
    if(!data.shards.length)continue
    const mesh=filters(data.shards),geom=mesh.geometry
    const pos=geom.attributes.position
    total+=data.shards.length
    vertices+=pos.count
    triangles+=geom.index.count/3
    bytes+=pos.array.byteLength+geom.attributes.section.array.byteLength+geom.index.array.byteLength
    all.push({group:mesh,i:start})
    if(![100,1100,2100,2800].includes(start))continue
    stage.add(mesh)
    const zone=data.shards[0].zone
    const verts=Array.from(geom.index.array,i=>new T.Vector3().fromBufferAttribute(pos,i))
    const entries=[]
    for(let i=0;i<verts.length;i+=3){
      const cross=verts[i+1].clone().sub(verts[i]).cross(verts[i+2].clone().sub(verts[i]))
      entries.push(cross.dot(axis)>0?-1:1)
    }
    shadow(start,[])
    renderer.readRenderTargetPixels(target,0,0,w,w,raw)
    const inv=sunUniforms.sunMatrix.value.clone().invert()
    const covered=[]
    let saturated=0,wrongFamily=0
    for(let i=0;i<raw.length;i+=4)if(raw[i+2]){
      covered.push(i/4)
      if(raw[i+3]!==raw[i+2]*zone)wrongFamily++
      if(raw[i]===255||raw[i+1]===255)saturated++
    }
    const errors=[],layers=[],truth=[]
    for(let k=0;k<n;k++){
      const pixel=covered[Math.floor((k+.5)*covered.length/n)]
      const x=(pixel%w+.5)*2/w-1,y=(Math.floor(pixel/w)+.5)*2/w-1
      ray.origin.set(x,y,-1).applyMatrix4(inv)
      point.set(x,y,.6).applyMatrix4(inv).toArray(pts,k*4)
      let metres=0,hits=0
      for(let i=0;i<verts.length;i+=3)if(ray.intersectTriangle(verts[i],verts[i+1],verts[i+2],false,point)){
        metres+=entries[i/3]*point.distanceTo(ray.origin)
        hits++
      }
      if(hits&1)throw Error('Unpaired entry and exit')
      const chord=(raw[pixel*4]-raw[pixel*4+1])*16/255
      errors.push(Math.abs(metres-chord))
      layers.push(hits/2)
      truth.push(metres)
    }
    const rgb=read()
    shadow(start+32,[])
    const shifted=read()
    wall.position.set(0,0,-.45).applyMatrix4(inv)
    stage.add(wall)
    shadow(start+64,[])
    const blocked=read()
    renderer.readRenderTargetPixels(target,0,0,w,w,raw)
    let behindWall=0
    for(let i=0;i<raw.length;i+=4)if(raw[i+2])behindWall++
    stage.remove(wall,mesh)
    const sigma=[[1.59,.377,.18],[1.92,.58,.145],[.15,.895,1.85],[.672,1.34,.17]][zone]
    const delta=[],sum=[0,0,0]
    let leaked=0,shift=0
    for(let i=0;i<n;i++)for(let j=0;j<3;j++){
      const k=4*i+j
      const expected=255*Math.exp(-sigma[j]*truth[i]-.086*layers[i])
      delta.push(Math.abs(rgb[k]-expected))
      sum[j]+=rgb[k]/n
      if(blocked[k]>0)leaked++
      shift=Math.max(shift,Math.abs(shifted[k]-rgb[k]))
    }
    function stats(a){
      a.sort((u,v)=>u-v)
      return {mean:a.reduce((s,v)=>s+v,0)/a.length,p95:a[Math.floor(a.length*.95)],max:a.at(-1)}
    }
    results.push({start,zone,count:n,covered:covered.length,saturated,wrongFamily,
      overlap:layers.filter(l=>l>1).length,pathErrorsM:stats(errors),rgbErrors:stats(delta),
      transmittanceRGB:sum,leaked,behindWall,shift})
  }
  for(const {group} of all)stage.add(group)
  let maps=0,lit=0,clipped=0,peak=0,draws=0,maxDraws=0,maxTriangles=0
  for(let s=0;s<=3200;s+=32){
    shadow(s,all)
    draws+=renderer.info.render.calls
    maxDraws=Math.max(maxDraws,renderer.info.render.calls)
    maxTriangles=Math.max(maxTriangles,renderer.info.render.triangles)
    renderer.readRenderTargetPixels(target,0,0,w,w,raw)
    maps++
    for(let i=0;i<raw.length;i+=4){
      if(!raw[i+2])continue
      lit++
      if(raw[i]===255||raw[i+1]===255||raw[i+3]===255)clipped++
      peak=Math.max(peak,raw[i],raw[i+1])
    }
  }
  return {total,vertices,triangles,bytes,results,maps,lit,clipped,peak,meanDraws:draws/maps,maxDraws,maxTriangles,gl:renderer.getContext().getError()}
}
const source=`
import * as T from 'three'
import {filters,shadowPass,sunSize,sunUniforms,visibilityGL} from './src/solar.js'
import {sunlight} from './src/daylight.js'
import {formations} from './src/formations.js'
window.measure=${measure.toString()}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const id=Number(process.argv[2]||26),dir=n=>'review/round-'+String(n).padStart(3,'0')+'/'
const errors=[],browser=await chromium.launch({channel:'chrome',headless:true})
let result
try{
  const page=await browser.newPage()
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:outputFiles[0].text})
  result=await page.evaluate(()=>measure())
  result.browser=browser.version()
}finally{await browser.close()}
const regions={}
for(const [name,frame,rect] of [
  ['thin',245,[1070,399,1150,456]],['centre',245,[1150,365,1220,399]],['leftShaft',245,[850,351,916,372]],
  ['road',245,[563,330,696,394]],['rearWing',245,[577,457,736,477]],
  ['arch',45,[126,393,258,417]],['crystal',200,[965,360,1000,380]]
]){
  const data=[id-1,id].map(n=>pixels(dir(n)+'race-'+frame+'.png'))
  const [x1,y1,x2,y2]=rect
  regions[name]={frame,rect,means:data.map(buf=>{
    const rgb=[0,0,0]
    for(let x=x1;x<x2;x++)for(let y=y1;y<y2;y++)for(let i=0;i<3;i++)rgb[i]+=buf[3*(y*1280+x)+i]
    return rgb.map(v=>+(v/((x2-x1)*(y2-y1))).toFixed(2))
  })}
}
const report={utc:new Date().toISOString(),...result,regions,errors}
writeFileSync(dir(id)+'filters.json',JSON.stringify(report,null,2))
console.log(JSON.stringify(report))
assert.deepEqual(errors,[])
assert.equal(result.gl,0)
assert.equal(result.clipped,0)
assert.equal(result.results.length,4)
for(const r of result.results){
  assert(r.wrongFamily===0&&r.covered>0)
  assert(r.pathErrorsM.p95<.12&&r.rgbErrors.p95<10)
  assert(r.leaked===0&&r.behindWall===0&&r.shift<12)
}
