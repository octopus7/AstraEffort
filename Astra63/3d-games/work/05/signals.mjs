import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'signals'
const save=JSON.parse(await readFile('checks/04-invest.json','utf8')).loaded
await browserTest(async(page,{requests,errors})=>{
  const report={start:new Date()}
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const act=prefix=>page.waitForFunction(p=>document.querySelector('#action').textContent.startsWith(p),prefix,{timeout:20000})
  const key=k=>page.keyboard.press(k)
  const shot=id=>page.screenshot({path:'checks/'+tag+'-'+id+'.png'})
  const rate=async n=>{await page.locator('[data-rate="'+n+'"]').click();await page.mouse.move(644,335)}
  const fare=async n=>assert.equal(await page.locator('#fare').textContent(),'+$'+n)
  const payout=async n=>{
    await act('Unload &')
    const a=await state()
    assert.equal(a.phase,'arrived');await fare(n)
    await key('Space');await act('Load ')
    const b=await state()
    assert.equal(b.cash,a.cash+n);assert.equal(b.jobs,a.jobs+1);assert.equal(b.signals,0)
    return {arrived:a,paid:b}
  }
  await key('c');await key('Space');await act('Depart')
  await fare(245);await key('Space');await act('En route')
  await key('b');await fare(245)
  await act('Whistle')
  await shot('post')
  await key('p');await act('Resume')
  await key('b');await fare(245)
  await key('m');await page.locator('#stops button').last().click()
  await key('b');await fare(245)
  await key('f');await key('p');await act('Whistle')
  await key('v');await key('b');await fare(270)
  await key('b');await key('Space');await fare(270)
  report.first=await state()
  assert.equal(report.first.signals,1);assert.equal(report.first.cash,240)
  await page.reload();await act('En route');await fare(270)
  await key('b');await fare(270)
  report.restored=await state()
  assert.equal(report.restored.signals,1)
  await key('v');await rate(4)
  await act('Whistle');await page.locator('#order').click()
  await fare(295);report.second=await state()
  assert.equal(report.second.signals,3);assert.equal(report.second.cash,240)
  await page.mouse.move(644,335);await shot('awarded')
  report.long=await payout(295)
  assert.equal(report.long.paid.cash,535)
  await shot('invoice')
  // The preceding round's actual 12-unit three-car journey, before departure.
  await page.addInitScript(f=>{
    if(!sessionStorage.getItem('legacy')){
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
      sessionStorage.setItem('legacy','1')
    }
  },save)
  await page.reload();await act('Depart');await fare(168)
  await page.waitForTimeout(920);await key('b')
  await page.waitForTimeout(740);await shot('farm')
  await key('Space');await act('En route')
  await page.setViewportSize({width:390,height:844})
  await rate(4);await act('Whistle');await shot('portrait')
  await page.locator('#whistle').click();await fare(193)
  await page.setViewportSize({width:844,height:390})
  await shot('landscape')
  report.local=await payout(193)
  assert.equal(report.local.paid.cash,261);assert.equal(report.local.paid.jobs,5)
  await page.setViewportSize({width:1280,height:720})
  await key('Space');await act('Depart')
  const base=Number((await page.locator('#fare').textContent()).slice(2))
  await key('Space');await act('Whistle');await key('Space')
  await fare(base+25);report.space=await payout(base+25)
  assert(requests.every(r=>r.startsWith('http://127.0.0.1:')))
  report.end=new Date();report.errors=errors
  await writeFile('checks/'+tag+'-signals.json',JSON.stringify(report,null,2))
  console.log('Passed whistle zones, bonus settlement, paused/map/mute, save restore, early, duplicate, Space, button and B. End balances',report.long.paid.cash,report.local.paid.cash)
})
