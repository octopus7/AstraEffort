// Check the published files in place. No rebuild or change to the public tree.
import {strict as assert} from 'node:assert'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {browserTest} from './browser.mjs'

const output='checks/'+(process.argv[2]||'release-review')
await mkdir(output,{recursive:true})
const old=JSON.parse(await readFile('checks/09-board.json','utf8')).planned
const report={start:new Date(),source:'checks/09-board.json#planned'}
await browserTest(async(page,{errors,requests,loadedMs})=>{
  report.firstLoadMs=loadedMs
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const key=k=>page.keyboard.press(k)
  const wait=ms=>page.waitForTimeout(ms)
  const action=text=>page.waitForFunction(x=>document.querySelector('#action').textContent.startsWith(x),text,{timeout:20000})
  const click=q=>page.locator(q).click()
  const position=percent=>page.waitForFunction(v=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>=v,percent,{timeout:12000})
  const shoot=async name=>writeFile(output+'/'+name+'.png',await page.screenshot({type:'png'}),{flag:'wx'})
  const sample=duration=>page.evaluate(ms=>new Promise(resolve=>{
    const dt=[]
    let first,last
    function step(t){
      if(first===undefined)first=t
      else dt.push(t-last)
      last=t
      if(t-first<ms)return requestAnimationFrame(step)
      dt.sort((a,b)=>a-b)
      const round=n=>+n.toFixed(2)
      resolve({frames:dt.length,ms:round(t-first),fps:round(dt.length*1000/(t-first)),medianMs:round(dt[Math.floor(dt.length*.5)]),p95Ms:round(dt[Math.floor(dt.length*.95)])})
    }
    requestAnimationFrame(step)
  }),duration)
  // Restore a previous browser session once. The remaining reloads rely on the game's own saves.
  await page.addInitScript(f=>{
    if(sessionStorage.getItem('review-started'))return
    sessionStorage.setItem('review-started','1')
    localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
  },old)
  await page.reload()
  await action('Depart')
  const ready=report.ready=await state()
  assert.equal(ready.cash,6202);assert.equal(ready.amount,12);assert.equal(ready.plan,2);assert.equal(ready.caboose,1)
  await wait(940)
  report.renderer=await page.evaluate(()=>{
    const gl=document.getElementById('world').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  report.clock=await page.locator('#clock time').textContent()
  assert.equal(report.clock,'7:30 PM')
  await shoot('farm')
  report.overview=await sample(2800)
  await key('o');await page.waitForSelector('#office[open]')
  assert.equal(await page.locator('#funds').textContent(),'$6,202')
  assert.equal(await page.locator('#trips').textContent(),'28')
  await key('Escape')
  for(const [k,sel] of [['r','scenic'],['t','ride'],['f','follow']]){
    await key(k);await page.waitForSelector('#'+sel+'.active');await wait(470)
  }
  await key('m');await page.waitForSelector('#atlas[open]')
  await key('c');assert.equal((await state()).plan,1)
  await key('c');assert.equal((await state()).plan,2)
  await key('4');await wait(720)
  assert.equal((await state()).miles,ready.miles)
  assert.equal((await state()).amount,12)
  await key('f');await wait(770)
  await page.mouse.move(674,347);await page.mouse.down({button:'right'})
  await page.mouse.move(704,311,{steps:5});await page.mouse.up({button:'right'})
  for(let i=0;i<5;i++){await page.mouse.wheel(0,-180);await wait(56)}
  await page.mouse.move(976,340)
  await wait(1030)
  await key('Space');await action('En route')
  await position(.142)
  await shoot('crossing')
  report.moving=await sample(3000)
  await action('Whistle');await key('b')
  report.firstBonus=await state()
  assert.equal(report.firstBonus.signals,1)
  await page.reload();await action('En route')
  report.restored=await state()
  assert.equal(report.restored.plan,2);assert.equal(report.restored.signals,1)
  assert.equal(report.restored.cash,ready.cash);assert.equal(report.restored.amount,12)
  assert(report.restored.fraction>=report.firstBonus.fraction&&report.restored.fraction<1)
  await click('[data-rate="4"]')
  await action('Unload &')
  report.arrived=await state()
  assert.equal(report.arrived.cash,6202)
  await key('Space');await action('Load mail')
  report.firstPaid=await state()
  assert.equal(report.firstPaid.jobs,29);assert.equal(report.firstPaid.cash,6395)
  assert.equal(report.firstPaid.hops,2);assert.equal(report.firstPaid.plan,0)
  await key('Space');await action('Depart')
  const mail=report.mail=await state()
  assert.equal(mail.stop,1);assert.equal(mail.hops,2);assert(mail.amount>0)
  await key('Space');await action('En route')
  await action('Whistle');await key('Space')
  assert.equal((await state()).signals,1)
  await position(.53)
  await key('p');await action('Resume')
  await key('v') // Persist the intermediate state through the public sound control.
  report.passed=await state()
  assert.equal(report.passed.phase,'rolling');assert.equal(report.passed.stop,1)
  assert.equal(report.passed.cash,6395);assert.equal(report.passed.amount,mail.amount)
  await key('p')
  await action('Whistle');await key('b')
  await action('Unload &')
  report.finalArrival=await state()
  assert.equal(report.finalArrival.cash,6395);assert.equal(report.finalArrival.signals,3)
  await key('Space');await action('Load tools')
  await page.reload();await action('Load tools')
  report.final=await state()
  assert.equal(report.final.stop,3);assert.equal(report.final.amount,0)
  assert.equal(report.final.jobs,30);assert.equal(report.final.cash,6395+39*mail.amount+50)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).sound),false)
  await page.waitForFunction(()=>window.programReport.pending===0)
  report.shaders=await page.evaluate(()=>window.programReport)
  assert.equal(report.shaders.failed,0)
  assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
  report.network=[...new Set(requests.map(u=>new URL(u).pathname))]
  report.errors=errors;assert.equal(errors.length,0);report.end=new Date()
  await writeFile(output+'/evening.json',JSON.stringify(report,null,2),{flag:'wx'})
  console.log({clock:report.clock,overview:report.overview,moving:report.moving,restored:report.restored.fraction,grain:report.firstPaid.cash,mail:mail.amount,midpoint:report.passed.fraction,final:report.final.cash,jobs:report.final.jobs})
})
