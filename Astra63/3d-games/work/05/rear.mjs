import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const start=JSON.parse(await readFile('checks/07-overtime.json','utf8')).paid
const tag=process.argv[2]||'rear'
await browserTest(async(page,{requests,errors})=>{
  const key=k=>page.keyboard.press(k)
  const shot=id=>page.screenshot({path:'checks/'+tag+'-'+id+'.png'})
  const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:20000})
  const wait=t=>page.waitForTimeout(t)
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const report={start:new Date(),prior:start}
  await page.addInitScript(f=>{
    if(!sessionStorage.getItem('rear')){
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
      sessionStorage.setItem('rear','1')
    }
  },start)
  await page.reload();await act('Load ')
  assert.equal((await state()).caboose,1)
  await key('Space');await act('Depart')
  await page.locator('#ride').click();await page.mouse.move(642,334)
  await wait(1960);await shot('engine')
  await key('Space');await act('En route')
  for(const [n,delay] of [[1,2700],[2,1800],[3,2050],[4,2460],[5,2350],[6,1880],[7,1400]]){
    await wait(delay);await shot('view'+n)
  }
  await act('Unload &');await wait(800);await shot('atfarm')
  await page.setViewportSize({width:390,height:844});await wait(820);await shot('portrait')
  await key('f');await wait(930);await shot('portrait-wide')
  await page.setViewportSize({width:844,height:390});await key('t');await wait(1120);await shot('horizontal')
  await key('m');await page.locator('#stops button').nth(2).click()
  assert.equal(await page.locator('#ride.active').count(),0)
  await key('t');await wait(850)
  assert.equal(await page.locator('#ride.active').count(),1)
  await key('r');await wait(530);assert.equal(await page.locator('#scenic.active').count(),1)
  await key('f');await wait(530);assert.equal(await page.locator('#follow.active').count(),1)
  assert.equal((await state()).cash,start.cash)
  await key('Space');await act('Load ')
  report.paid=await state()
  assert.equal(report.paid.caboose,1);assert.equal(report.paid.jobs,20)
  report.end=new Date();report.errors=errors
  assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
  await writeFile('checks/'+tag+'-rear.json',JSON.stringify(report,null,2))
  console.log('Caboose camera, route, map, F/R/T and settlement',report.paid.cash)
})
