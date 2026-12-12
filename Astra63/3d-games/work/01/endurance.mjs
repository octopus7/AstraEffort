// Unmodified Chrome clock, public build only. No simulation hooks.
import {serve} from './server.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='review/endurance'
mkdirSync(dir,{recursive:true})
const server=await serve()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const failures=[],start=Date.now(),results={}
try{
  const p=await browser.newPage({viewport:{width:1120,height:700}})
  p.on('pageerror',e=>failures.push(e.message))
  p.on('console',m=>{if(m.type()==='error')failures.push(m.text())})
  await p.goto(server.url)
  await p.click('#start')
  await p.keyboard.down('ArrowUp')
  await p.waitForFunction(()=>document.body.dataset.mode==='run')
  const t=Date.now()
  console.log('Running')
  for(let i=0;i<4;i++){
    await p.waitForFunction(d=>parseFloat(document.getElementById('dist').textContent)<d||document.body.dataset.mode==='finish',[2.9,2.41,1.61,.81][i],{timeout:65000})
    results[i]=await p.locator('#elapsed').textContent()
    console.log(i,results[i])
    await p.screenshot({path:dir+'/leg'+i+'.png'})
  }
  await p.waitForFunction(()=>document.body.dataset.mode==='finish',null,{timeout:65000})
  results.raceWallSeconds=(Date.now()-t)/1000
  results.final=await p.locator('#final').textContent()
  await p.screenshot({path:dir+'/finish.png'})
  await p.keyboard.up('ArrowUp')
  await p.click('#accept')
  assert.equal(await p.locator('body').getAttribute('data-mode'),'count')
  await p.waitForFunction(()=>document.body.dataset.mode==='run')
  assert.equal(await p.locator('#pb').textContent(),results.final)
  await p.reload()
  await p.waitForFunction(()=>document.body.dataset.mode==='home')
  assert.equal(await p.locator('#best').textContent(),results.final)
  assert.deepEqual(failures,[])
  Object.assign(results,{browser:browser.version(),timeSeconds:(Date.now()-start)/1000,errors:failures,rematch:true,persisted:true,utc:new Date().toISOString()})
  console.log(results)
  writeFileSync(dir+'/run.json',JSON.stringify(results,null,2))
}finally{await browser.close();server.close()}
