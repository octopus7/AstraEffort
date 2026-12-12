import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const prior=JSON.parse(await readFile('checks/before06-career.json','utf8')).final
const tag=process.argv[2]||'caboose'
await browserTest(async(page,{requests,errors})=>{
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const key=k=>page.keyboard.press(k)
  const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:19000})
  const wait=t=>page.waitForTimeout(t)
  const shot=name=>page.screenshot({path:'checks/'+tag+'-'+name+'.png'})
  const text=id=>page.locator('#'+id).textContent()
  const pace=async n=>{await page.locator('[data-rate="'+n+'"]').click();await page.mouse.move(606,322)}
  const report={start:new Date(),prior,history:[]}
  await page.addInitScript(f=>{
    if(!sessionStorage.getItem('crew')){
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
      sessionStorage.setItem('crew','1')
    }
  },prior)
  await page.reload();await act('Load ')
  await pace(4);await wait(400);await shot('invitation')
  assert.equal(await page.locator('#ride').isVisible(),false)
  for(let trip=0;trip<10;trip++){
    const hops=trip===9?1:2
    await act('Load ')
    if(trip<2)await page.locator('#special').click()
    else if(hops===2)await key('c')
    await act('Load ')
    await key('Space');await act('Depart')
    const loaded=await state()
    assert.equal(loaded.hops,hops)
    assert.equal(loaded.caboose??0,trip<2?0:1)
    if(trip===1){await wait(780);await shot('retry')}
    await key('Space');await act('En route')
    if(trip<2){
      await act('Whistle');await key('b')
      if(trip===1){
        await page.reload();await act('En route')
        report.resume=await state()
        assert.equal(report.resume.signals,1)
        assert.equal(report.resume.caboose,0)
        await pace(4);await act('Whistle');await key('Space')
      }
    }
    if(trip===2){await key('t');await wait(1320);await shot('morning')}
    await act('Unload &')
    const arrived=await state()
    const fee=Number((await text('fare')).slice(2))
    assert.equal(arrived.cash,loaded.cash)
    if(trip===0){assert((await text('special')).includes('missed'));await shot('missed')}
    if(trip===1){
      assert.equal(arrived.caboose,0);assert.equal(arrived.signals,3)
      assert((await text('special')).includes('Unload'))
      await shot('afterSunrise')
    }
    await key('Space');await act('Load ')
    const paid=await state()
    assert.equal(paid.cash,loaded.cash+fee)
    assert.equal(paid.jobs,prior.jobs+trip+1)
    assert.equal(paid.caboose,trip===0?0:1)
    const row={trip:paid.jobs,stop:paid.stop,signals:arrived.signals,amount:loaded.batch,cash:paid.cash,fee,caboose:paid.caboose,time:await text('clock')}
    report.history.push(row);console.log(row)
    if(trip===1){
      await wait(1650);await shot('unlocked')
      await page.reload();await act('Load ')
      assert.equal((await state()).caboose,1)
      assert(await page.locator('#ride').isVisible())
      assert(!(await page.locator('#special').isVisible()))
      await key('o');await wait(270);await shot('plaque');await key('o')
      await pace(4)
    }
    if(trip===2)await key('f')
  }
  assert.equal(await text('clock'),'7:30 PM')
  assert.equal((await state()).stop,0)
  await page.waitForFunction(()=>document.querySelector('[data-hops="1"] .bidAmount').textContent.startsWith('12'),null,{timeout:20000})
  await pace(1);await key('Space');await act('Depart')
  await wait(2400);await shot('return')
  report.loaded=await state()
  assert.equal(report.loaded.batch,12);assert.equal(report.loaded.caboose,1)
  await key('t');await wait(2030);await shot('ride')
  report.end=new Date();report.errors=errors
  assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
  await writeFile('checks/'+tag+'-caboose.json',JSON.stringify(report,null,2))
})
