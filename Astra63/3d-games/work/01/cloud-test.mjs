// Reference the runtime 16-sample sun disk against 256 independently
// distributed light rays through the density field, without recording PNGs.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pixels} from './png-reader.mjs'

function verify(){
  const renderer=new T.WebGLRenderer()
  const target=cloudShade(renderer)
  const pts=[]
  for(let s=0;s<=3200;s+=8){
    for(const [d,h] of [[0,0],[0,1.63],[-9,0],[9,14]]){
      const {x,y,z}=road(s,d)
      pts.push(x,y+h,z)
    }
  }
  const count=pts.length/3
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  const material=new T.ShaderMaterial({
    uniforms:sunUniforms,
    vertexShader:visibilityGL+'varying float t; void main(){t=cloudSun(position);gl_PointSize=1.;gl_Position=vec4(2.*(float(gl_VertexID)+.5)/'+count+'.-1.,0.,0.,1.);}',
    fragmentShader:'varying float t; void main(){gl_FragColor=vec4(vec3(t),1.);}'
  })
  const mesh=new T.Points(geometry,material)
  mesh.frustumCulled=false
  const output=new T.WebGLRenderTarget(count,1,{depthBuffer:false})
  renderer.setRenderTarget(output)
  renderer.render(mesh,new T.Camera())
  const data=new Uint8Array(count*4)
  renderer.readRenderTargetPixels(output,0,0,count,1,data)
  const grid=tex.image.data
  const cell=(x,y)=>grid[((y&255)*256+(x&255))*4]/255
  const noise=(x,y)=>{
    const i=Math.floor(x-.5),j=Math.floor(y-.5),u=x-.5-i,v=y-.5-j
    return (1-v)*(cell(i,j)*(1-u)+cell(i+1,j)*u)+v*(cell(i,j+1)*(1-u)+cell(i+1,j+1)*u)
  }
  const fbm=(x,y)=>.52*noise(x,y)+.26*noise(2.3*x,2.3*y)+.14*noise(5.1*x,5.1*y)+.08*noise(11.2*x,11.2*y)
  const axis=new T.Vector3(...sunlight),a=new T.Vector3().crossVectors(axis,new T.Vector3(0,1,0)).normalize()
  const b=new T.Vector3().crossVectors(a,axis)
  const disk=Array.from({length:256},(_,i)=>{
    const theta=(i+.5)*2.39996323+.51,r=Math.sqrt((i+.5)/256)*.0375
    return axis.clone().addScaledVector(a,Math.cos(theta)*r).addScaledVector(b,Math.sin(theta)*r).normalize()
  })
  const error=[],light=[],step=[],heights=[]
  for(let j=0;j<count;j++){
    const [x,y,z]=pts.slice(j*3,j*3+3)
    assert(data[j*4+3]===255)
    const gpu=data[j*4]/255
    let sum=0
    for(const r of disk){
      const k=(3670-y)/r.y
      const u=(x+k*r.x)*.00061,v=(z+k*r.z)*.00061
      const l=.849*u-.528*v,m=.528*u+.849*v
      const shift=fbm(l*.83,m*.83)-.5
      const w=.95*l+6.4+.56*shift,h=2.04*m+1.53+1.47*shift
      const pile=fbm(w,h),fine=fbm(2.7*w+1.1*pile,4.2*h+1.1*pile)
      const mass=smooth((pile+.36*(fine-.5)-.371)/.453)
      const opacity=(1-Math.exp(-1.01*mass/Math.max(.52,r.y)))*smooth((r.y-.18)/.53)
      sum+=1-opacity
    }
    light.push(gpu)
    error.push(Math.abs(gpu-sum/disk.length))
    if(j%4===1)heights.push(Math.abs(gpu-light[j-1]))
    if(j>=4&&j%4===0)step.push(Math.abs(gpu-light[j-4]))
  }
  error.sort((a,b)=>a-b)
  return {count,bytes:target.width*target.height,mean:error.reduce((a,b)=>a+b,0)/count,p95:error[Math.floor(count*.95)],
    worst:error.at(-1),min:Math.min(...light),max:Math.max(...light),maxPer8m:Math.max(...step),
    maxRoofRoad:Math.max(...heights),glError:renderer.getContext().getError()}
}
const source=`
import * as T from 'three'
import {tex,cloudShade} from './src/shaders.js'
import {sunUniforms,visibilityGL} from './src/solar.js'
import {sunlight} from './src/daylight.js'
import {road,smooth} from './src/physics.js'
const assert=x=>{if(!x)throw Error('Missing sample')};
window.verify=${verify.toString()}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
const errors=[],browser=await chromium.launch({channel:'chrome',headless:true})
const dir='review/round-033/'
try{
  const page=await browser.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:outputFiles[0].text})
  const profile=await page.evaluate(()=>verify())
  const regions={}
  for(const [frame,boxes] of Object.entries({
    'car-after-start':{glass:[907,424,996,440],roof:[799,379,899,392],deck:[938,490,1061,516],track:[335,394,517,535]},
    'pace-ghost-4':{glassTurn:[544,438,591,448]},
    'race-45':{shade:[581,445,709,455]},
    'race-332':{backlit:[620,419,690,427]}
  })){
    const frames=['032','033'].map(n=>pixels('review/round-'+n+'/'+frame+'.png'))
    for(const [name,rect] of Object.entries(boxes)){
      const [x1,y1,x2,y2]=rect
      const [before,after]=frames.map(buf=>{
        const scene=[]
        let white=0
        for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++){
          const i=(y*1280+x)*3
          scene.push(.2126*buf[i]+.7152*buf[i+1]+.0722*buf[i+2])
          if(Math.min(buf[i],buf[i+1],buf[i+2])>=245)white++
        }
        scene.sort((a,b)=>a-b)
        const q=t=>scene[Math.floor(t*scene.length)]
        return {mean:scene.reduce((a,b)=>a+b,0)/scene.length,p05:q(.05),p95:q(.95),range:q(.95)-q(.05),white}
      })
      regions[name]={frame,rect,before,after}
    }
  }
  const data={browser:browser.version(),utc:new Date().toISOString(),profile,regions,errors}
  console.log(JSON.stringify(data))
  assert.deepEqual(errors,[])
  assert.equal(profile.glError,0)
  assert(profile.mean<.05&&profile.maxRoofRoad<.02&&profile.min<profile.max)
  writeFileSync(dir+'cloud.json',JSON.stringify(data,null,2))
}finally{await browser.close()}
