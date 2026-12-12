// Hold the camera, light and car still. Only the longitudinal coordinate
// sent to the index selector changes, not the position of the camera.
// This diagnostic runs a separate in-memory bundle and writes no images.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'029')+'/'
function experiment(){
  const canvas=document.createElement('canvas')
  document.body.appendChild(canvas)
  const world=createScene(canvas),c=carState()
  const gl=canvas.getContext('webgl2'),w=canvas.width,h=canvas.height
  c.v=52.5;c.t=10
  world.sample(c,0)
  for(let i=0;i<36;i++)world.show(c,1,0,0,true)
  const render=(shift)=>{
    window.testSelection=c.s+shift
    world.show(c,1,0,c.t)
    const b=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b)
    return b
  }
  const diff=(a,b)=>{
    let total=0,changed=0,higher=0,peak=0
    for(let k=0;k<a.length;k+=4){
      const e=(Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2]))/3
      total+=e
      if(e>=4)changed++
      if(e>=16)higher++
      peak=Math.max(peak,e)
    }
    return {changed,higher,peak:+peak.toFixed(2),mean:+(total/(w*h)).toFixed(6)}
  }
  const out=[]
  const signs=bends.filter(b=>b.arrows.at(-1)>90).map(b=>b.arrows.at(-1))
  const posts=[150,330,480,610,1100,1330,1860,2150,2530,2890]
  for(const [kind,list] of Object.entries({gate:gates,sign:signs,post:posts})){
    for(const target of list){
      c.s=target-82
      world.sample(c,0)
      const a=render(-.001),b=render(.001),repeat=render(-.001)
      const step=diff(a,b),control=diff(a,repeat)
      out.push({kind,target,step,control})
    }
  }
  return {w,h,glError:gl.getError(),out}
}
const source=`
import {createScene} from './src/scene.js'
import {carState,gates} from './src/physics.js'
import {bends} from './src/markers.js'
window.experiment=${experiment.toString()}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true,
  plugins:[{name:'controlled-index-selector',setup(b){
    b.onLoad({filter:/[\\/]src[\\/]scene\.js$/},args=>{
      const text=readFileSync(args.path,'utf8')
      assert(text.includes('cam.station=c.s'))
      return {contents:text.replace('cam.station=c.s','cam.station=window.testSelection??c.s'),loader:'js'}
    })
  }}]})
const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[]
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:outputFiles[0].text})
  const data=await page.evaluate(()=>experiment())
  const changed=data.out.map(r=>r.step.changed),strong=data.out.map(r=>r.step.higher)
  const summary={tests:data.out.length,changedMax:Math.max(...changed),changedTotal:changed.reduce((a,b)=>a+b),strongMax:Math.max(...strong),repeatMax:Math.max(...data.out.map(r=>r.control.peak))}
  console.log(summary,data.glError,errors)
  Object.assign(data,{summary,browser:browser.version(),utc:new Date().toISOString(),errors})
  writeFileSync(dir+(process.argv[3]||'bevel')+'.json',JSON.stringify(data,null,2))
  assert.deepEqual(errors,[]);assert.equal(data.glError,0)
  assert(summary.repeatMax<=1&&data.out.every(r=>r.control.changed===0))
  assert(summary.changedMax<200&&summary.changedMax>0)
}finally{await browser.close()}
