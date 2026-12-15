// Exercise the production renderer through the settings UI, including a GPU reset.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {openGame} from './browser.mjs'

const records=[]
await openGame(async(p,ready,shot)=>{
 const warnings=[]
 p.on('console',m=>{
  if(m.type()==='warning'&&/WebGL|shader|GL_INVALID|framebuffer/i.test(m.text()))warnings.push(m.text())
 })
 const button=name=>p.getByRole('button',{name,exact:true}).click()
 const sample=async label=>{
  const result=await p.evaluate(async()=>{
   const gl=document.querySelector('#world').getContext('webgl2')
   pangyo.pause()
   Object.assign(pangyo.state(),{time:8.45,speed:0,stride:0})
   for(let i=0;i<9;i++){
    await new Promise(resolve=>requestAnimationFrame(resolve))
    pangyo.render()
   }
   // Read in the same frame, before the default drawing buffer is discarded.
   const {width,height}=pangyo.stats(),pixels=new Uint8Array(width*height*4)
   gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   let average=0,dark=0,bright=0,n=0
   for(let i=0;i<pixels.length;i+=4*17){
    const l=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]
    average+=l;dark+=+(l<40);bright+=+(l>175);n++
   }
   const pct=v=>Math.round(1000*v/n)/10
   return {...pangyo.stats(),average:+(average/n).toFixed(2),dark:pct(dark),bright:pct(bright),error:gl.getError()}
  })
  assert.equal(result.error,0,label+' WebGL error')
  assert(result.average>20&&result.average<205&&result.dark>.05&&result.bright>.05,label+' missing contrast')
  console.log(label,result.quality,result.width,result.height,result.hdr,result.average)
  records.push({label,...result})
  return result
 }
 const change=async(mode,exposure)=>{
  await p.keyboard.press('Escape')
  await button('설정')
  await p.selectOption('#quality',mode)
  await p.locator('#exposure').fill(String(exposure))
  await button('돌아가기');await button('계속하기')
  return sample(mode+'-'+exposure)
 }
 await p.click('#explore');await ready()
 const initial=await sample('auto')
 const low=await change('low',100)
 assert.equal(low.quality,'low')
 const high=await change('high',100)
 assert.equal(high.quality,'high')
 const dim=await change('high',60),bright=await change('high',150)
 assert(dim.average+7<high.average&&high.average+7<bright.average)
 const ultra=await change('ultra',100)
 assert.equal(ultra.quality,'ultra')
 assert(low.width<high.width&&high.width<ultra.width)
 await shot('cinematic')
 await p.keyboard.press('Escape')
 await button('설정')
 await p.locator('#rain').fill('0')
 assert.equal(await p.textContent('#rainValue'),'0%')
 await button('돌아가기');await button('계속하기')
 await sample('clear-lens')
 await p.setViewportSize({width:1001,height:777})
 await p.waitForFunction(()=>pangyo.stats().width===1251)
 const odd=await sample('resize')
 assert.equal(odd.height,971)
 await p.evaluate(()=>{pangyo.travel(4);pangyo.resume()})
 await p.waitForFunction(()=>pangyo.state().time>8.51)
 const previous=await p.evaluate(()=>{
  window.resetGPU=document.getElementById('world').getContext('webgl2').getExtension('WEBGL_lose_context')
  const {x,z,stage}=pangyo.state()
  window.resetGPU.loseContext()
  return [x,z,stage]
 })
 await p.getByRole('heading',{name:'그래픽 연결 일시 중단'}).waitFor()
 const t=await p.evaluate(()=>pangyo.state().time)
 await p.waitForTimeout(180)
 assert.equal(await p.evaluate(()=>pangyo.state().time),t)
 await p.evaluate(()=>window.resetGPU.restoreContext())
 await button('계속하기')
 await p.waitForFunction(t=>pangyo.state().time>t+.08,t)
 assert.deepEqual(await p.evaluate(()=>{const {x,z,stage}=pangyo.state();return [x,z,stage]}),previous)
 const resumed=await sample('restored')
 assert.equal(resumed.quality,'ultra')
 await shot('graphics-restored')
 await p.reload()
 await p.click('#settings')
 assert.equal(await p.inputValue('#quality'),'ultra')
 assert.equal(await p.inputValue('#exposure'),'100')
 assert.equal(await p.inputValue('#rain'),'0')
 await button('돌아가기')
 await p.evaluate(()=>localStorage.removeItem('pangyo.bus.1.prefs'))
 // Simulate a WebGL 2 implementation with no renderable floating-point buffers.
 await p.addInitScript(()=>{
  const ext=WebGL2RenderingContext.prototype.getExtension
  WebGL2RenderingContext.prototype.getExtension=function(name){
   return /color_buffer_.*float/i.test(name)?null:ext.call(this,name)
  }
 })
 await p.reload();await p.click('#explore');await ready()
 const fallback=await sample('ldr')
 assert.equal(fallback.hdr,false)
 assert.equal(fallback.quality,'low')
 await shot('graphics-ldr')
 assert.deepEqual(warnings,[])
 fs.writeFileSync('.cache/graphics.json',JSON.stringify(records,null,2))
 console.log('Graphics settings, luminance, resize, context restoration and fallback passed on',initial.gpu)
},1440,810)
