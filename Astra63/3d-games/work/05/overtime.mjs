import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const prior=JSON.parse(await readFile('checks/before06-career.json','utf8')).final
const tag=process.argv[2]||'overtime'
await browserTest(async(page,{requests,errors})=>{
  const key=k=>page.keyboard.press(k)
  const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:20000})
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const shot=name=>page.screenshot({path:'checks/'+tag+'-'+name+'.png'})
  const report={prior,start:new Date(),sizes:[]}
  await page.addInitScript(f=>{
    if(!sessionStorage.getItem('overtime')){
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
      sessionStorage.setItem('overtime','1')
    }
  },prior)
  await page.reload();await act('Load ')
  assert.equal(await page.locator('#rating').textContent(),'★★★')
  await key('o');await page.waitForSelector('#office[open]');await shot('goals');await key('o')
  for (const [width,height] of [[320,740],[390,844],[640,720],[641,720],[680,480],[700,500],[781,470],[844,390],[851,550],[971,600],[1101,700],[1280,720]]){
    await page.setViewportSize({width,height})
    const metrics=await page.evaluate(()=>{
      const rect=q=>document.querySelector(q).getBoundingClientRect()
      const [brand,speed,bank]=['.brand','.speed','.bank'].map(rect)
      const overlap=(a,b)=>Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)
      return {ok:!overlap(speed,brand)&&!overlap(speed,bank)&&!overlap(brand,bank)&&bank.right<=innerWidth&&brand.left>=0,edges:[brand.right,speed.left,speed.right,bank.left,bank.right].map(Math.round)}
    })
    if(!metrics.ok)console.log('overlap',width,metrics)
    report.sizes.push({width,height,...metrics})
  }
  await page.locator('[data-rate="4"]').click()
  await page.mouse.move(640,345);await key('c');await key('Space');await act('Depart')
  await page.waitForTimeout(390);await shot('midnight')
  const fare=Number((await page.locator('#fare').textContent()).slice(2))
  await key('Space');await act('Whistle');await key('Space')
  await act('Whistle');await key('b')
  await shot('second')
  await act('Unload &')
  assert.equal((await state()).cash,prior.cash)
  await key('Space');await act('Load ')
  report.paid=await state()
  assert.equal(report.paid.jobs,19);assert.equal(report.paid.cash,prior.cash+fare+50)
  await page.reload();await act('Load ')
  assert.equal(await page.locator('#rating').textContent(),'★★★')
  await page.waitForTimeout(410);await shot('nextshift')
  report.end=new Date();report.errors=errors
  assert(requests.every(s=>s.startsWith('http://127.0.0.1:')))
  await writeFile('checks/'+tag+'-overtime.json',JSON.stringify(report,null,2))
  assert(report.sizes.every(s=>s.ok))
  console.log('19th trip after three stars',report.paid.cash,'12 header layouts passed')
})
