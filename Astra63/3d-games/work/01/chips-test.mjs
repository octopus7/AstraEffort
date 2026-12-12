// Test the shipped GLSL sampler at a nominal one-tile offset. Correlation
// measures repetition of the height signal only, not the final lit frame.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

async function measure(){
  const renderer=new T.WebGLRenderer(),start=performance.now()
  const {chips,chipsGL}=await import('./src/chips.js')
  const initMs=performance.now()-start
  const {width:n,height:h,data}=chips.image
  const pixels=n*h,offset=new T.Vector2()
  const rt=new T.WebGLRenderTarget(n,h,{depthBuffer:false})
  const shader=new T.ShaderMaterial({
    uniforms:{chips:{value:chips},offset:{value:offset}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:chipsGL+`
      uniform vec2 offset;
      void main(){
        vec2 p=gl_FragCoord.xy/(512.*.192)+offset;
        gl_FragColor=vec4(fragmentsAt(p).a,texture2D(chips,chipBasis*p*.192).a,0.,1.);
      }`
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader)
  quad.frustumCulled=false
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  renderer.setRenderTarget(rt)
  function read(x,z){
    offset.set(x,z)
    renderer.render(quad,camera)
    const out=new Uint8Array(pixels*4)
    renderer.readRenderTargetPixels(rt,0,0,n,h,out)
    return out
  }
  const corr=(a,b,j)=>{
    let x=0,y=0,xx=0,yy=0,xy=0
    for(let i=j;i<a.length;i+=4){
      x+=a[i];y+=b[i];xx+=a[i]**2;yy+=b[i]**2;xy+=a[i]*b[i]
    }
    return (pixels*xy-x*y)/Math.sqrt((pixels*xx-x*x)*(pixels*yy-y*y))
  }
  const spans=[],k=1/(.192*(.93**2+.367**2))
  for(const [x,z] of [[0,0],[121,-813],[-542,-1552],[818,-2479]]){
    const a=read(x,z)
    for(const [dx,dz] of [[.93,.367],[-.367,.93]]){
      const b=read(x+dx*k,z+dz*k)
      spans.push({x,z,dx:dx*k,dz:dz*k,plain:corr(a,b,1),warped:corr(a,b,0)})
    }
  }
  let raised=0,mipBytes=0
  for(let i=3;i<data.length;i+=4)raised+=data[i]>0
  for(let size=n;size;size>>=1)mipBytes+=size*size*4
  return {initMs,n,h,baseBytes:data.byteLength,mipBytes,pixels,raised,spans,
    textures:renderer.info.memory.textures,err:renderer.getContext().getError()}
}
const source="import * as T from 'three';window.measure="+measure.toString()
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[]
try{
  const p=await browser.newPage()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addScriptTag({content:outputFiles[0].text})
  const result=await p.evaluate(()=>measure())
  Object.assign(result,{utc:new Date().toISOString(),browser:browser.version(),errors})
  console.log(result)
  assert.equal(result.err,0)
  assert.deepEqual(errors,[])
  assert.equal(result.pixels,512**2)
  for(const {plain,warped} of result.spans){
    assert(plain>.99)
    assert(Math.abs(warped)<.3)
  }
  writeFileSync('review/round-'+(process.argv[2]||'036/final')+'/chips.json',JSON.stringify(result,null,2),{flag:'wx'})
}finally{await browser.close()}
