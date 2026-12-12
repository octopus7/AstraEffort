import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'invest'
await browserTest(async(page,{errors,requests})=>{
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const key=k=>page.keyboard.press(k)
  const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:22000})
  const shot=name=>page.screenshot({path:'checks/'+tag+'-'+name+'.png'})
  const item=id=>page.locator('[data-buy="'+id+'"]')
  const text=id=>page.locator('#'+id).textContent()
  const report={start:new Date(),receipts:[]}
  async function load(){
    await act('Load ');await key('Space');await act('Depart')
  }
  async function depart(){
    await key('Space');await act('En route')
  }
  async function collect(){
    await act('Unload &')
    const amount=(await state()).batch,fee=Number((await text('fare')).slice(2)),cash=(await state()).cash
    await key('Space');await act('Load ')
    const f=await state()
    assert.equal(f.cash,cash+fee)
    console.log('Order',f.jobs,'amount',amount,'paid',fee,'cash',f.cash)
    report.receipts.push({station:f.stop,cash:f.cash,amount,fee})
    return f
  }
  await key('o')
  assert(await item('express').isDisabled())
  await key('Escape');await page.locator('[data-rate="4"]').click();await page.mouse.move(650,350)
  for(let j=0;j<4;j++) {
    await load();await depart()
    if(j===1){
      await key('o')
      assert(await item('express').isDisabled())
      assert((await text('officeNote')).includes('Finish this delivery'))
      await key('o')
    }
    await collect()
  }
  assert.equal((await state()).cash,808)
  await page.locator('#ledger').click();await page.waitForTimeout(230)
  await shot('office')
  await item('wagon').click()
  assert(await item('wagon').isDisabled())
  assert.equal((await state()).cash,388)
  await item('express').click()
  assert.equal((await state()).cash,68);assert.equal(await text('worth'),'$808');assert.equal(await text('invested'),'$740')
  await shot('owned')
  await key('o')
  await page.waitForFunction(()=>document.querySelector('[data-hops="1"] .bidAmount').textContent.startsWith('12'),null,{timeout:17000})
  report.fastLabel=await page.locator('[data-hops="1"] .bidTime').textContent()
  assert.equal(report.fastLabel,'5s')
  await page.locator('[data-rate="1"]').click()
  report.timeLabel=await page.locator('[data-hops="1"] .bidTime').textContent()
  assert.equal(report.timeLabel,'17s')
  await page.mouse.move(633,330);await load()
  await page.waitForTimeout(710)
  report.loaded=await state()
  assert.equal(report.loaded.batch,12)
  await shot('full')
  await depart();await page.waitForTimeout(2340);await page.reload()
  await act('En route')
  const recovered=await state()
  report.recovered=recovered
  assert.equal(recovered.batch,12);assert.equal(recovered.cash,68);assert.equal(recovered.upgrades,3)
  await page.locator('[data-rate="4"]').click();await page.mouse.move(633,330)
  assert.equal((await collect()).cash,236)
  await load();await depart()
  const next=await collect()
  assert(next.cash>=260)
  await key('o');assert.equal(await page.locator('#stars .lit').count(),1)
  await key('o')
  if(next.cash<560){
    await key('c');await load();await depart();await collect()
  }
  const capital=(await state()).cash
  assert(capital>=560)
  await key('o');await item('supply').click()
  report.finished=await state()
  assert.equal(report.finished.cash,capital-560);assert.equal(report.finished.upgrades,7)
  assert.equal(await page.locator('#shop button.owned').count(),3)
  await page.mouse.move(505,376);await shot('network')
  await key('o')
  await page.reload();await act('Load ')
  assert.equal((await state()).upgrades,7);assert.equal((await state()).cash,capital-560)
  await page.setViewportSize({width:390,height:844});await key('f');await page.waitForTimeout(1500)
  await shot('mobile')
  await page.locator('#ledger').click()
  await shot('portrait')
  await page.setViewportSize({width:844,height:390});await shot('horizontal')
  await page.locator('#office .primary').click()
  assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
  report.end=new Date();report.errors=errors
  await writeFile('checks/'+tag+'-invest.json',JSON.stringify(report,null,2))
  console.log('All investments, reloads, star and layouts passed.')
})
