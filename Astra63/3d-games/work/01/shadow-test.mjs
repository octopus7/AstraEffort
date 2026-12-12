import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// A test-only renderer isolates the actual game arch mesh, shadow pass and
// GLSL sampling code. The oracle casts unfiltered CPU rays at each triangle.
const source=`
import * as T from 'three'
import {shadowPass,sunUniforms,visibilityGL} from './src/solar.js'
import {sunlight} from './src/daylight.js'
import {arches} from './src/arches.js'
import {formations} from './src/formations.js'
import {onGround} from './src/surface.js'
window.checkShadow=()=>{
  const renderer=new T.WebGLRenderer()
  const stage=new T.Scene(),cast=shadowPass(renderer,stage)
  const report=[]
  const w=97,h=10
  const output=new T.WebGLRenderTarget(w,h)
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const probes=new Float32Array(w*h*4)
  const map=new T.DataTexture(probes,w,h,T.RGBAFormat,T.FloatType)
  const shader=new T.ShaderMaterial({
    uniforms:{...sunUniforms,samples:{value:map}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:visibilityGL+'uniform highp sampler2D samples;void main(){vec3 p=texelFetch(samples,ivec2(gl_FragCoord.xy),0).xyz;gl_FragColor=vec4(vec3(visibilityAt(p)),1.);}'
  })
  const sample=new T.Mesh(new T.PlaneGeometry(2,2),shader)
  sample.frustumCulled=false
  const get=(s,pieces)=>{
    cast(s,pieces)
    renderer.setRenderTarget(output);renderer.render(sample,camera)
    const data=new Uint8Array(w*h*4)
    renderer.readRenderTargetPixels(output,0,0,w,h,data)
    renderer.setRenderTarget(null)
    return data.filter((_,i)=>i%4===0)
  }
  for(const arch of arches){
    const station=arch.s,i=Math.floor(station/100)*100
    let range
    const mesh=formations(i,undefined,(type,s,_,info)=>{if(type==='arch'&&s===station)range=info})
    const indices=mesh.indices.slice(range.first,range.last)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(mesh.positions,3))
    geo.setIndex(new T.BufferAttribute(indices,1))
    const group=new T.Mesh(geo,new T.MeshBasicMaterial())
    group.layers.set(2)
    stage.add(group)
    const verts=Array.from(indices,index=>new T.Vector3().fromArray(mesh.positions,3*index))
    const ray=new T.Ray(new T.Vector3(),new T.Vector3(...sunlight)),hit=new T.Vector3()
    const truth=[]
    for(let row=0;row<h;row++)for(let j=0;j<w;j++){
      const k=row*w+j,[x,y,z]=onGround(station-76+j,(row%5-2)*3)
      ray.origin.set(x,y+(row<5?.23:1.54),z)
      ray.origin.toArray(probes,k*4)
      let sun=true
      for(let q=0;q<verts.length;q+=3)if(ray.intersectTriangle(verts[q],verts[q+1],verts[q+2],false,hit)){
        sun=false;break
      }
      truth.push(+sun)
    }
    map.needsUpdate=true
    const a=get(station-44,[{group,i}]),b=get(station-12,[{group,i}])
    const r={station,total:truth.length,inShadow:0,wrong:0,edgeSamples:0,gridShift:0,twoHeightsDiffer:0}
    for(let k=0;k<truth.length;k++){
      if(!truth[k])r.inShadow++
      if(truth[k]!==+(a[k]>=128))r.wrong++
      if(a[k]>0&&a[k]<255)r.edgeSamples++
      if(k<w*5&&Math.abs(a[k]-a[k+5*w])>160)r.twoHeightsDiffer++
      r.gridShift=Math.max(r.gridShift,Math.abs(a[k]-b[k]))
    }
    report.push(r)
    stage.remove(group)
  }
  return {report,webglError:renderer.getContext().getError()}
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
  const result=await page.evaluate(()=>checkShadow())
  Object.assign(result,{utc:new Date().toISOString(),errors})
  console.log(result)
  writeFileSync(folder+'/solar.json',JSON.stringify(result,null,2))
  assert.deepEqual(errors,[])
  assert.equal(result.webglError,0)
  assert.equal(result.report.length,2)
  for(const x of result.report){
    assert(x.inShadow>60&&x.inShadow<.85*x.total)
    assert(x.wrong/x.total<.015)
    assert(x.twoHeightsDiffer>1)
    assert(x.gridShift<10)
  }
}finally{await browser.close()}
