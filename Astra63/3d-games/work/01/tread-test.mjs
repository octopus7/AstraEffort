// Read the real two-channel wheel height field through an RGBA diagnostic
// target. The test fixes the path and varies lateral wheel slip independently.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

function inspect(){
  const renderer=new T.WebGLRenderer(),camera=new T.OrthographicCamera()
  const trail=tracks(renderer)
  const target=new T.WebGLRenderTarget(512,512,{depthBuffer:false})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:treadMap,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D imprint;void main(){gl_FragColor=vec4(texelFetch(imprint,ivec2(gl_FragCoord.xy),0).rg,0.,1.);}'
  }))
  quad.frustumCulled=false
  function read(){
    renderer.setRenderTarget(target)
    renderer.render(quad,camera)
    const b=new Uint8Array(512*512*4)
    renderer.readRenderTargetPixels(target,0,0,512,512,b)
    renderer.setRenderTarget(null)
    return {b,z:treadMap.printCenter.value.y*64}
  }
  function run(sign){
    const c=carState(),ride=createRide()
    trail.update(c,ride)
    c.v=38.4;c.drift=sign?.92:0;c.vx=sign*12
    const drive=n=>{
      for(let j=0;j<n;j++){
        c.s+=c.v/120
        ride.sample(c,1/120)
        trail.sample(c,ride)
      }
      trail.update(c,ride)
      return read()
    }
    const a=drive(40),b=drive(5)
    let compared=0,peak=0,left=0,right=0,printed=0
    for(let z=-700;z< -546;z++)for(let x=156;x<356;x++){
      const i=((256+z-a.z)*512+x)*4,j=((256+z-b.z)*512+x)*4
      if(!a.b[i]&&!a.b[i+1]&&!b.b[j]&&!b.b[j+1])continue
      compared++
      peak=Math.max(peak,Math.abs(a.b[i]-b.b[j]),Math.abs(a.b[i+1]-b.b[j+1]))
      if(a.b[i])printed++
      const side=(x-255.5)/64-(x<256?-track:track)
      if(side>0)right+=a.b[i+1]
      else left+=a.b[i+1]
    }
    return {sign,texelShift:b.z-a.z,compared,peak,printed,left,right}
  }
  const runs=[0,-1,1].map(run)
  trail.update(carState())
  const reset=read().b.some((v,i)=>i%4<2&&v!==0)
  const stones=gravel()
  const field=s=>{
    stones.update(s)
    const p=stoneField.stoneCenter.value
    return {b:stoneField.stoneDepth.value.image.data.slice(),x:Math.round(p.x*64/3),z:Math.round(p.y*64/3)}
  }
  const a=field(0),b=field(4)
  let marks=0,peak=0
  for(let j=150;j<=360;j++)for(let i=142;i<=370;i++){
    const v=a.b[512*j+i],w=b.b[512*(j+a.z-b.z)+i+a.x-b.x]
    if(v||w){marks++;peak=Math.max(peak,Math.abs(v-w))}
  }
  field(2900)
  const replay=field(0).b
  return {runs,reset,stones:{marks,peak,repeat:a.b.every((x,i)=>x===replay[i])},
    error:renderer.getContext().getError()}
}
const source=`
import * as T from 'three'
import {tracks,treadMap} from './src/tracks.js'
import {gravel,stoneField} from './src/gravel.js'
import {carState} from './src/physics.js'
import {createRide,track} from './src/ride.js'
window.inspect=${inspect.toString()}`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[]
try{
  const p=await browser.newPage()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addScriptTag({content:outputFiles[0].text})
  const result=await p.evaluate(()=>inspect())
  Object.assign(result,{utc:new Date().toISOString(),browser:browser.version(),errors})
  console.log(result)
  assert.deepEqual(errors,[]);assert.equal(result.error,0)
  assert(!result.reset&&result.stones.repeat&&result.stones.marks>100&&result.stones.peak===0)
  for(const v of result.runs){
    assert(v.compared>1000&&v.printed>1000&&v.peak<=1)
    if(v.sign)assert(v.sign*(v.right-v.left)>0)
  }
  writeFileSync('review/round-'+process.argv[2]+'/imprints.json',JSON.stringify(result,null,2),{flag:'wx'})
}finally{await browser.close()}
