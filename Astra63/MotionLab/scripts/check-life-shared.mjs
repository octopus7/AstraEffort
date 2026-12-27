/** Verify the shared catalog's default model, cast switch and downloaded GLBs.
 * node --import tsx scripts/check-life-shared.mjs [path/to/index.html] */
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { entries } from '../src/catalog.ts'

const out=resolve('.qa/life')
const url=pathToFileURL(resolve(process.argv[2]??'.qa/life/combined/index.html')).href
const shared=entries.filter(m=>m.theme==='life'&&m.shared)
const errors=[],records=[]
for(const dir of ['glb-neutral','screens'])mkdirSync(resolve(out,dir),{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({locale:'ko-KR',viewport:{width:1140,height:900},
    reducedMotion:'reduce',acceptDownloads:true})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,240))})
  const paint=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>
    requestAnimationFrame(()=>requestAnimationFrame(()=>done())))))
  // The GPU can round a few edge pixels differently on a new draw call.
  const frame=()=>page.locator('.viewport canvas').evaluate(c=>{
    const tiny=document.createElement('canvas')
    tiny.width=120
    tiny.height=96
    const ctx=tiny.getContext('2d')
    ctx.drawImage(c,0,0,tiny.width,tiny.height)
    return Array.from(ctx.getImageData(0,0,tiny.width,tiny.height).data)
  })
  const delta=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length
  for(const {code,id,markers,title} of shared){
    await page.goto(url+'?theme=shared&lang=ko&q='+code)
    const card=page.locator('.card')
    await card.locator('canvas[data-drawn]').first().waitFor({timeout:15000})
    assert.equal(await card.count(),1,code)
    assert.equal(await card.getAttribute('data-code'),code)
    assert.equal(await card.getAttribute('data-mannequin'),'true',code)
    await card.locator('.open').click()
    await page.locator('.viewport canvas[data-drawn]').waitFor({timeout:15000})
    const cast=page.locator('.cast-switch')
    assert.equal(await cast.getAttribute('aria-pressed'),'false',code)
    assert.equal(await page.locator('#clip-title').textContent(),title)
    await page.locator('.beats button').nth(Math.floor(markers.length/2)).click()
    await paint()
    const time=await page.locator('.time output').textContent()
    const mannequin=await frame()
    if(['L004','L058','L061'].includes(code))
      await page.locator('.inspector').screenshot({path:resolve(out,'screens',code+'-neutral.png')})
    const [file]=await Promise.all([
      page.waitForEvent('download',{timeout:20000}),page.locator('.save').click(),
    ])
    assert.equal(file.suggestedFilename(),code+'-'+id+'.glb')
    await file.saveAs(resolve(out,'glb-neutral',file.suggestedFilename()))
    assert.equal(await file.failure(),null)
    await cast.click()
    await paint()
    assert.equal(await cast.getAttribute('aria-pressed'),'true',code)
    assert.equal(await page.locator('.time output').textContent(),time,code)
    const changed=delta(await frame(),mannequin)
    assert.ok(changed>1,code+' no cast change '+changed)
    await cast.click()
    await paint()
    assert.equal(await cast.getAttribute('aria-pressed'),'false',code)
    const restored=delta(await frame(),mannequin)
    assert.ok(restored<Math.min(.5,changed/8),code+' failed return to mannequin '+restored)
    assert.equal(await page.locator('.time output').textContent(),time,code)
    records.push({code,id,time,changed,restored})
    console.log(code,'mannequin and original, same time',time)
  }
  assert.deepEqual(errors,[])
  assert.ok(records.length>=5)
  writeFileSync(resolve(out,'shared.json'),JSON.stringify({records,errors},null,2))
}finally{
  if(errors.length)console.error(errors)
  await browser.close()
}
