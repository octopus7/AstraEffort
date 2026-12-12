// Compare the GPU buffer and Chrome compositor separately. Keep only the
// numerical measurements. Nothing is copied into the public bundle.
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {road,drive,carState} from './src/physics.js'
import {serve} from './server.mjs'
import {pixels} from './png-reader.mjs'

const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const directory='review/round-'+(process.argv[2]||'033')+'/'
const page=await browser.newPage({viewport:{width:1280,height:720}})
const report={browser:browser.version(),utc:new Date().toISOString(),samples:[],errors:[]}
page.on('pageerror',e=>report.errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
try{
  await page.addInitScript(driver=>{
    if(driver==='single'){
      // Diagnostic control. Do not change any public renderer options.
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(name,options){
        return get.call(this,name,name==='webgl2'?{...options,antialias:false}:options)
      }
    }
    let tick,t,stored,trace=false
    window.requestAnimationFrame=f=>{tick=f;return 1}
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawArrays
    let clears=0,marker=0,readback=[]
    if(driver==='scrub'||driver==='hold'){
      const clear=gl.clear
      gl.clear=function(mask){
        if(trace&&!this.getParameter(this.FRAMEBUFFER_BINDING)&&(mask&this.COLOR_BUFFER_BIT)){
          // Deliberately destroy the previous colour before the game's own
          // full clear. Probe an interior pixel to verify the wipe happened.
          const q=new Uint8Array(4)
          marker=1-marker
          this.clearBufferfv(this.COLOR,0,[marker,1-marker,marker,1])
          this.readPixels(744,167,1,1,this.RGBA,this.UNSIGNED_BYTE,q)
          clears++;readback.push([...q])
        }
        return clear.call(this,mask)
      }
    }
    let calls=[]
    gl.drawArrays=function(...a){
      if(trace&&a[0]===this.TRIANGLES){
        const p=this.getParameter(this.CURRENT_PROGRAM)
        const clock=this.getUniformLocation(p,'clock')
        if(clock)calls.push(['clock','modelViewMatrix','projectionMatrix'].map(name=>{
          const l=this.getUniformLocation(p,name)
          return l?this.getUniform(p,l):null
        }))
      }
      return draw.apply(this,a)
    }
    window.step=(n,snap=false)=>{
      trace=snap;calls=[];readback=[]
      if(!t){t=performance.now();tick(t)}
      if(n===0)tick(t)
      while(n--){t+=100;tick(t)}
      const elapsed=document.querySelector('#elapsed').textContent
      if(!snap)return elapsed
      const ctx=document.querySelector('canvas').getContext('webgl2')
      const p=new Uint8Array(1280*720*4)
      ctx.readPixels(0,0,1280,720,ctx.RGBA,ctx.UNSIGNED_BYTE,p)
      if(!stored)stored=p
      let peak=0,at=[],wrong=0
      for(let i=0;i<p.length;i++){
        const d=Math.abs(p[i]-stored[i])
        if(d>1)wrong++
        if(d>peak){peak=d;at=[(i>>2)%1280,719-Math.floor(i/5120)]}
      }
      return {elapsed,peak,at,wrong,calls:JSON.stringify(calls),clears,readback,error:ctx.getError()}
    }
  },process.argv[4])
  await page.goto(server.url)
  report.samplesPerPixel=await page.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2')
    return gl.getParameter(gl.SAMPLES)
  })
  await page.evaluate(()=>document.fonts.ready)
  const step=(n,snap=false)=>page.evaluate(([n,snap])=>window.step(n,snap),[n,snap])
  await step(1)
  await page.keyboard.press('Enter');await page.keyboard.down('ArrowUp')
  const c=carState(),keys={left:0,right:0,up:1,hand:0,down:0}
  const advance=n=>{for(let i=0;i<n;i++)drive(c,keys,1/120)}
  advance(Math.round(Number((await step(35)).slice(3))*120))
  for(let i=0;i<250;i++){
    const d=(road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a)*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
    for(const [key,on] of [['left',d< -5],['right',d>5]]){
      if(keys[key]!==+on)await page.keyboard[on?'down':'up'](key==='left'?'ArrowLeft':'ArrowRight')
      keys[key]=+on
    }
    advance(12);await step(1)
  }
  const original=await step(1,true)
  const screen=pixels(await page.screenshot())
  assert.equal(original.elapsed,'00:25.142')
  report.draws=JSON.parse(original.calls).length
  const held=process.argv[4]==='hold',scrub=process.argv[4]==='scrub'
  for(let i=0;i<(held?18:12);i++){
    const resize=!held&&i%3!==0,pause=!held&&i%3!==1
    if(resize){
      await page.setViewportSize({width:390,height:844});await step(0)
      await page.setViewportSize({width:1280,height:720});await step(0)
    }
    if(pause){
      await page.keyboard.press('Escape');await step(7)
      await page.keyboard.press('Escape')
    }
    const sample=await step(0,true)
    const after=pixels(await page.screenshot())
    let peak=0,at=[],wrong=0
    for(let j=0;j<after.length;j++){
      const v=Math.abs(after[j]-screen[j])
      if(v>1)wrong++
      if(v>peak){peak=v;at=[Math.floor(j/3)%1280,Math.floor(j/3840)]}
    }
    const {calls,...gpu}=sample
    let repeat
    if(peak>1){
      const again=pixels(await page.screenshot())
      let moved=0
      for(let j=0;j<again.length;j++)if(again[j]!==after[j])moved++
      repeat={changedChannelsWithoutRedraw:moved}
    }
    report.samples.push({resize,pause,poseMatch:calls===original.calls,gpu,screen:{peak,wrong,at},repeat})
  }
  console.log(report.draws,report.samples.map(v=>[v.poseMatch,v.gpu.peak,v.gpu.at,v.screen.peak,v.screen.at]),report.errors)
  writeFileSync(directory+'pause-'+(process.argv[3]||'stability')+'.json',JSON.stringify(report,null,2))
  assert(report.draws===3&&report.samples.every(v=>v.poseMatch&&v.gpu.elapsed===original.elapsed&&!v.gpu.error))
  if(scrub||held)assert(report.samples.every((v,i)=>v.gpu.clears===i+2&&v.gpu.readback.length===1&&
    v.gpu.readback[0][0]===255*(i%2)&&v.gpu.readback[0][1]===255*(1-i%2)&&v.gpu.readback[0][2]===255*(i%2)))
  assert.deepEqual(report.errors,[])
}finally{await browser.close();server.close()}
