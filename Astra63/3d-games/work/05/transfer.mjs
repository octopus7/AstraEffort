import {browserTest} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const tag=process.argv[2]||'transfer'
await browserTest(async(page,{errors})=>{
  const key=k=>page.keyboard.press(k)
  const act=p=>page.waitForFunction(s=>document.querySelector('#action').textContent.startsWith(s),p,{timeout:16000})
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const shot=n=>page.screenshot({path:'checks/'+tag+'-'+n+'.png'})
  const inspect=async(phase)=>{
    await key('Space')
    await page.waitForFunction(()=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>=.38)
    await shot(phase)
    await key('p');await key('v')
    const saved=await state()
    assert.equal(saved.phase,phase)
    assert.equal(saved.cash,240);assert.equal(saved.jobs,0)
    assert.equal(saved.received[1],0);assert.equal(saved.batch,8)
    assert(saved.amount>0&&saved.amount<8)
    await page.waitForTimeout(320)
    await key('v')
    assert.deepEqual(await state(),saved)
    await page.reload()
    await page.waitForSelector('#loading',{state:'detached'})
    return saved
  }
  const result={start:new Date()}
  await page.waitForTimeout(650)
  result.loading=await inspect('loading')
  await act('Depart')
  result.ready=await state()
  assert.equal(result.ready.cash,240);assert.equal(result.ready.amount,8);assert(result.ready.stock[0]<1)
  await page.locator('[data-rate="4"]').click()
  await key('Space');await act('Unload &')
  await page.locator('[data-rate="1"]').click();await page.mouse.move(1000,345)
  await page.waitForTimeout(820)
  result.unloading=await inspect('unloading')
  await act('Load ')
  result.paid=await state()
  assert.equal(result.paid.cash,352);assert.equal(result.paid.jobs,1)
  assert.equal(result.paid.sentBy[1],0);assert.equal(result.paid.received[1],8)
  await page.reload();await act('Load ');await page.waitForTimeout(840);await key('v')
  result.pickingUp=await state()
  assert(result.pickingUp.received[1]>0&&result.pickingUp.received[1]<8)
  await page.locator('[data-rate="4"]').click();await page.waitForTimeout(2950);await key('v')
  result.complete=await state()
  assert.equal(result.complete.received[1],0)
  assert.equal(result.complete.jobs,1);assert.equal(result.complete.cash,352)
  result.end=new Date();result.errors=errors
  await writeFile('checks/'+tag+'-transfer.json',JSON.stringify(result,null,2))
  console.log('Restored both lifts, paid once, cleared all 8 units.',result.loading.amount,result.unloading.amount,result.pickingUp.received[1])
})
