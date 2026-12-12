import { browserTest } from './browser.mjs'
import { strict as assert } from 'node:assert'
import { writeFile } from 'node:fs/promises'
const version=process.argv[2]||'vista'
async function run(page,{errors}){
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const shot=id=>page.screenshot({path:'checks/'+version+'-'+id+'.png'})
  const key=k=>page.keyboard.press(k)
  const action=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:16000})
  const turn=async(x1,y1,x2,y2)=>{
    await page.mouse.move(x1,y1);await page.mouse.down({button:'right'})
    await page.mouse.move(x2,y2,{steps:5});await page.mouse.up({button:'right'})
  }
  await key('Space');await action('Depart')
  await page.waitForTimeout(550)
  await shot('farm')
  if(version!=='before'){
    await page.locator('#scenic').click();await page.waitForTimeout(1870);await shot('farmwide')
    await key('f');await page.waitForTimeout(690)
  }
  await key('Space');await action('En route')
  await page.waitForTimeout(5570)
  await key('p');await action('Resume');await page.waitForTimeout(1590)
  await shot('river')
  const crossing=await save()
  assert.equal(crossing.amount,8);assert(crossing.miles>48&&crossing.miles<76)
  console.log('River reached at',crossing.miles)
  await turn(600,423,645,342)
  await page.waitForTimeout(670)
  await shot('low')
  await page.mouse.wheel(0,180);await page.mouse.wheel(0,180)
  await page.waitForTimeout(700)
  await shot('prairie')
  if(version!=='before'){
    await key('r');await page.waitForTimeout(1900);await shot('panorama')
  }
  await key('f');await key('p')
  if(version==='before')return
  await page.locator('[data-rate="4"]').click()
  await action('Unload &')
  await key('Space');await action('Load mail')
  const paid=await save()
  assert.equal(paid.cash,352);assert.equal(paid.jobs,1);assert.equal(paid.stop,1)
  await key('Space');await action('Depart');await key('Space');await action('En route')
  await page.waitForTimeout(3050);await key('p');await page.waitForTimeout(1500)
  await shot('second')
  await page.waitForTimeout(500)
  const crossing2=await save()
  console.log('Second bridge at',crossing2.miles)
  assert(crossing2.miles>387&&crossing2.miles<431)
  await key('p');await action('Unload &');await key('Space');await action('Load coal')
  const paid2=await save()
  console.log('Settled',paid.cash,paid2.cash)
  assert.equal(paid2.cash,480);assert.equal(paid2.jobs,2)
  await writeFile('checks/'+version+'-rivers.json',JSON.stringify({time:new Date(),crossing,paid,crossing2,paid2,errors},null,2))
}
await browserTest(run)
