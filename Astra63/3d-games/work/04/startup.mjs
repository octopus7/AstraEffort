// Browser-side timestamp and blocking-cost probe. No source transformation.
import {openGame} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const name=process.argv[2]||'dry',n=Number(process.argv[3]||1),preview=process.argv.includes('--preview'),mobile=process.argv.includes('--touch')
const pairs=process.argv.includes('--pair'),save=process.argv.includes('--save'),probe=process.argv.includes('--probe')
function clock(profile){
  const now=()=>+performance.now().toFixed(2),result=window.started={times:{},methods:{},slow:[],programs:[],upload:0}
  const {times,methods,slow,programs}=result
  const event=name=>times[name]??=now()
  const watch=new MutationObserver(()=>{
    const btn=document.querySelector('#start')
    if(!btn||btn.disabled)return
    event('active');watch.disconnect()
    requestAnimationFrame(()=>{event('nextFrame');requestAnimationFrame(()=>event('frame2'))})
  })
  watch.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']})
  window.addEventListener('DOMContentLoaded',()=>event('dom'))
  if(!profile)return
  const w=WebGL2RenderingContext.prototype,ctx=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(type,...args){
    const begin=now(),out=ctx.apply(this,[type,...args])
    if(type==='webgl2'){times.ask=begin;event('context')}
    return out
  }
  const sources=new WeakMap(),sets=new WeakMap()
  for(const k of ['shaderSource','attachShader','useProgram','compileShader','linkProgram','getProgramParameter','getShaderInfoLog','getProgramInfoLog','getActiveUniform','getUniformLocation','getAttribLocation','bufferData','texImage2D','texImage3D','texSubImage2D','drawElements','drawArrays','getParameter','getInternalformatParameter','checkFramebufferStatus','blitFramebuffer']){
    const fn=w[k]
    w[k]=function(...args){
      if(times.active)return fn.apply(this,args)
      if(k==='shaderSource')sources.set(args[0],args[1].length)
      if(k==='attachShader'){
        if(!sets.has(args[0]))sets.set(args[0],[])
        sets.get(args[0]).push(sources.get(args[1]))
      }
      if(k==='linkProgram')programs.push({linked:now(),chars:sets.get(args[0])})
      if(k==='bufferData')result.upload+=args[1].byteLength||0
      const t0=now(),value=fn.apply(this,args),t1=now(),dt=t1-t0
      const item=methods[k]??={n:0,first:t0,last:0,ms:0}
      item.n++;item.last=t1;item.ms+=dt
      if(dt>4.9)slow.push([k,t0,+dt.toFixed(1),programs.length])
      return value
    }
  }
}
const rows=[]
for(let i=0;i<n;i++)for(const trial of (pairs?i%2?[true,false]:[false,true]:[preview])){
  const {page,errors,close}=await openGame(mobile,{preview:trial,auto:false,setup:p=>p.addInitScript(clock,probe)})
  try{
    await page.waitForFunction(()=>window.started.times.frame2&&window.walkTest?.frame>=2)
    const entry=await page.evaluate(()=>({...window.started,cpu:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,
      resources:performance.getEntriesByType('resource').map(e=>[e.name.split('/').at(-1),e.responseEnd])}))
    await page.locator('#start')[mobile?'tap':'click']()
    await page.waitForFunction(()=>walkTest.playing&&walkTest.audio.ctx?.state==='running')
    if(process.argv.includes('--move')){
      await page.keyboard.down('w')
      await page.waitForFunction(()=>walkTest.travel>1.11)
      await page.keyboard.up('w')
      entry.moved=await page.evaluate(()=>walkTest.travel)
    }
    assert.deepEqual(errors,[])
    rows.push({...entry,i,trial,errors})
    console.log(i,trial?'preview':'public',entry.times,probe?[entry.slow,entry.programs,entry.upload,entry.methods.bufferData]:[])
  }finally{await close()}
}
if(save){
  const hash=async root=>createHash('sha256').update(await readFile(root+'/walk.js')).digest('hex')
  const data={at:new Date().toISOString(),publicJs:await hash('../../public/games/04'),previewJs:await hash('preview'),mobile,probe,rows}
  await mkdir('survey/'+name,{recursive:true})
  await writeFile('survey/'+name+'/'+(probe?'gl':'time')+(mobile?'-touch':'')+'.json',JSON.stringify(data,null,2),{flag:'wx'})
}
