import { browserTest } from './browser.mjs'
import { strict as assert } from 'node:assert'
import { writeFile } from 'node:fs/promises'
const id=process.argv[2]||'ride'
await browserTest(async(page,{errors,requests})=>{
  const key=k=>page.keyboard.press(k)
  const shot=name=>page.screenshot({path:'checks/'+id+'-'+name+'.png'})
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const act=prefix=>page.waitForFunction(p=>document.querySelector('#action').textContent.startsWith(p),prefix,{timeout:30000})
  const result={time:new Date(),stops:[]}
  await key('Space');await act('Depart')
  await page.waitForTimeout(720)
  await shot('farm')
  await page.locator('#scenic').click();await page.mouse.move(630,390)
  await page.waitForSelector('#scenic.active')
  await page.waitForTimeout(2090)
  await shot('scenic')
  await key('Space');await act('En route')
  await page.waitForTimeout(5440)
  await shot('trestle')
  const nearBridge=await state()
  assert.equal(nearBridge.cash,240);assert.equal(nearBridge.amount,8)
  await page.locator('[data-rate="4"]').click();await page.mouse.move(621,340)
  for(let i=0;i<4;i++) {
    if(i>0){
      await key('Space');await act('Depart');await key('Space');await act('En route')
      await page.waitForTimeout(i===1?3050:2460)
      await shot('ride'+i)
    }
    await act('Unload &')
    await shot('arrival'+i)
    const before=await state()
    assert.equal(before.jobs,i)
    await key('Space');await act('Load ')
    const cleared=await state()
    assert.equal(cleared.cash,[352,480,632,808][i])
    console.log('Delivery',cleared.jobs,cleared.cash)
    result.stops.push({index:cleared.stop,jobs:cleared.jobs,cash:cleared.cash,miles:cleared.miles})
  }
  await key('m');await page.locator('#stops button').nth(2).click()
  await page.waitForSelector('#scenic:not(.active)')
  await key('r');await page.waitForSelector('#scenic.active')
  await key('f');await page.waitForSelector('#follow.active')
  await page.setViewportSize({width:390,height:844})
  await page.locator('#scenic').click()
  await page.waitForTimeout(1910);await shot('portrait')
  await page.setViewportSize({width:844,height:390});await key('f')
  await page.waitForTimeout(1330);await shot('landscape')
  result.errors=errors
  assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
  result.done=new Date()
  await writeFile('checks/'+id+'-travel.json',JSON.stringify(result,null,2))
})
