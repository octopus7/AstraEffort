import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {pixels} from './png-reader.mjs'
import assert from 'node:assert/strict'

// Evaluate the shipped vertex shader for road, shoulder, roof and side-panel
// receivers. The independent reference always sums all lights without a grid.
function compare(){
  const centres=[],xyz=[],normals=[]
  for(let s=-100;s<=length+100;s+=100)formations(s,undefined,(type,d,clear,entry)=>{
    if(type!=='cluster')return
    clusterLight(entry)
    const {p,shards,h,zone}=entry,a=shards[0].apex
    centres.push([.55*p[0]+.45*a[0],p[1]+.45*h,.55*p[2]+.45*a[2],h,zone])
  })
  const grid=oreUniform.ores.value.image
  let fullestRow=0
  for(let k=0;k<grid.height;k++){
    let count=0
    for(let i=0;i<grid.width;i++)if(grid.data[(k*grid.width+i)*4+3])count++
    fullestRow=Math.max(fullestRow,count)
  }
  for(let s=0;s<=length;s+=2)for(const d of [-9,-6.4,-1,0,1,6.4,9]){
    const {x,y,z,a}=road(s,d)
    xyz.push(x,y+(d===0?1.35:Math.abs(d)===1?.88:0),z)
    if(Math.abs(d)===1)normals.push(d*Math.cos(a),0,d*Math.sin(a))
    else normals.push(0,1,0)
  }
  const count=xyz.length/3,w=256,h=Math.ceil(count/w)
  const renderer=new T.WebGLRenderer(),gl=renderer.getContext()
  if(!gl.getExtension('EXT_color_buffer_float'))throw Error('Floating-point diagnostic unavailable')
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  const material=new T.ShaderMaterial({
    uniforms:oreUniform,
    vertexShader:oreGL+'void main(){oreLight=spill(position,normal);gl_PointSize=1.;gl_Position=vec4((vec2(gl_VertexID%256,gl_VertexID/256)+.5)*2./vec2(256.,'+h+'.)-1.,0.,1.);}',
    fragmentShader:'varying vec3 oreLight;void main(){gl_FragColor=vec4(oreLight,1.);}'
  })
  const points=new T.Points(geometry,material)
  points.frustumCulled=false
  const rt=new T.WebGLRenderTarget(w,h,{type:T.FloatType,depthBuffer:false})
  const rgb=new Float32Array(4*w*h)
  renderer.setRenderTarget(rt)
  renderer.render(points,new T.OrthographicCamera(-1,1,1,-1,0,2))
  renderer.readRenderTargetPixels(rt,0,0,w,h,rgb)
  const colour=[[.049,.73,1],[.067,.43,1],[1,.192,.039],[.398,.135,1]]
  let maxError=0,missing=0,active=0,maxEnergy=0,litSides=0
  const coords=geometry.attributes.position.array
  for(let i=0;i<count;i++){
    const x=coords[i*3],y=coords[i*3+1],z=coords[i*3+2],sum=[0,0,0]
    if(rgb[i*4+3]!==1)missing++
    for(const [px,py,pz,height,zone] of centres){
      const dx=px-x,dy=py-y,dz=pz-z,d2=dx*dx+dy*dy+dz*dz
      const radius=12+1.65*height
      if(d2>=radius*radius)continue
      const c=dx*normals[3*i]+dy*normals[3*i+1]+dz*normals[3*i+2]
      const area=height*height,incidence=Math.max(0,c/Math.sqrt(d2+.036*area)+.079)
      const power=incidence*3.94*area*(1-d2**2/radius**4)**2/(d2+.14*area)
      for(let j=0;j<3;j++)sum[j]+=power*colour[zone][j]
    }
    for(let j=0;j<3;j++)maxError=Math.max(maxError,Math.abs(rgb[i*4+j]-sum[j]))
    maxEnergy=Math.max(maxEnergy,...sum)
    if(Math.max(...sum)>.001){active++;if(normals[3*i+1]===0)litSides++}
  }
  return {sources:centres.length,fullestRow,gridBytes:grid.data.byteLength,count,missing,active,litSides,maxEnergy,maxError,glError:gl.getError()}
}
const source=`
import * as T from 'three'
import {clusterLight,oreUniform,oreGL} from './src/ore.js'
import {formations} from './src/formations.js'
import {road,length} from './src/physics.js'
window.compare=${compare.toString()}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const id=Number(process.argv[2]||25),path=n=>'review/round-'+String(n).padStart(3,'0')+'/'
const errors=[],browser=await chromium.launch({channel:'chrome',headless:true})
let result
try{
  const page=await browser.newPage()
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:outputFiles[0].text})
  result=await page.evaluate(()=>compare())
  result.browser=browser.version()
}finally{await browser.close()}

const regions={}
function inspect(frame,boxes){
  const [before,after]=[id-1,id].map(n=>pixels(path(n)+'race-'+frame+'.png'))
  for(const [name,rect] of Object.entries(boxes)){
    const [x1,y1,x2,y2]=rect
    const stats=[before,after].map(data=>{
      const mean=[0,0,0]
      let exposed=0
      for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++){
        const j=3*(y*1280+x)
        for(let i=0;i<3;i++)mean[i]+=data[j+i]
        if(data[j]>242&&data[j+1]>162&&data[j+2]<159)exposed++
      }
      return {mean:mean.map(v=>+(v/((x2-x1)*(y2-y1))).toFixed(3)),exposed}
    })
    regions[name]={frame,rect,before:stats[0],after:stats[1]}
  }
}
inspect(228,{gap:[657,290,826,318],rock:[184,370,231,390],shoulder:[75,386,175,452],roof:[640,404,705,412],rear:[614,457,744,474]})
inspect(245,{shade:[934,322,1022,346],panel:[650,482,733,496],stripe:[626,484,644,496]})
const summary={utc:new Date().toISOString(),...result,regions,errors}
writeFileSync(path(id)+'ore.json',JSON.stringify(summary,null,2))
console.log(JSON.stringify(summary))
assert.deepEqual(errors,[])
assert.equal(result.glError,0)
assert.equal(result.sources,309)
assert(result.fullestRow<=20&&result.missing===0&&result.maxError<.001&&result.litSides>0)
assert(regions.gap.before.exposed>100&&regions.gap.after.exposed===0)
assert(regions.rock.after.mean[2]>regions.rock.before.mean[2]+10)
