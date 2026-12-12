import { browserTest } from './browser.mjs'
import {strict as assert} from 'node:assert'
import { writeFile } from 'node:fs/promises'
const tag=process.argv[2]
await browserTest(async page=>{
  const audio=await page.evaluate(async()=>{
    const old=AudioNode.prototype.connect
    let meter
    AudioNode.prototype.connect=function(dest,...args){
      if(dest instanceof AudioDestinationNode){
        meter=this.context.createAnalyser()
        old.call(this,meter)
      }
      return old.call(this,dest,...args)
    }
    const whistle=document.querySelector('#whistle')
    document.dispatchEvent(new PointerEvent('pointerdown'))
    whistle.click()
    await new Promise(r=>setTimeout(r,330))
    const sample=new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(sample)
    AudioNode.prototype.connect=old
    return {state:meter.context.state,peak:Math.max(...sample.map(Math.abs))}
  })
  console.log('Web Audio',audio)
  assert.equal(audio.state,'running')
  assert(audio.peak>.001)
  await page.locator('#order').click()
  await page.waitForFunction(()=>document.querySelector('#action').textContent.startsWith('Depart'))
  await page.mouse.move(645,380)
  await page.waitForTimeout(430)
  if(!tag)await page.screenshot({path:'checks/direct-latest.png'})
  await page.setViewportSize({width:844,height:390})
  await page.locator('#mapMobile').click()
  if(!tag)await page.screenshot({path:'checks/mobile-map.png'})
  const rect=await page.locator('#stops button').last().boundingBox()
  assert(rect.y+rect.height<390)
  await page.locator('#stops button').last().click()
  assert(!(await page.locator('dialog#atlas').isVisible()))
  await writeFile('checks/'+(tag?tag+'-direct':'direct-latest')+'.json',JSON.stringify({time:new Date(),fileLaunch:true,audio,landscapeMap:'OK'},null,2),{flag:tag?'wx':'w'})
},{file:true})
