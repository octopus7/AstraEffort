// Exercise the real gallery, including both costumes of a two-person download.
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import validator from 'gltf-validator'
import { entries, themeTotals, themeList, inTheme } from '../src/catalog.ts'
import { sharedKinds } from '../src/shared.ts'

const online=process.argv.includes('--production')
const url=online?'https://motionlab7.pages.dev/':pathToFileURL(resolve('dist/index.html')).href
const out=resolve('.qa/shared',online?'production':'portable')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:925},locale:'ko-KR',reducedMotion:'reduce',acceptDownloads:true})
  page.setDefaultTimeout(18000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
  const $=s=>page.locator(s)
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const ready=async()=>{
    await $('.card canvas[data-drawn]').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await settle()
  }
  const shot=name=>page.screenshot({path:resolve(out,name+'.png')})
  const visible=async items=>{
    const codes=await $('.card .code').allTextContents()
    assert.deepEqual(codes.sort(),items.map(m=>m.code).sort())
    assert.equal(await $('.card[data-mannequin=true]').count(),items.filter(m=>m.shared).length)
  }
  await page.goto(url+'?theme=shared&lang=ko')
  await ready()
  await shot('shared')
  const shared=entries.filter(m=>m.shared)
  await visible(shared)
  for(const key of Object.keys(sharedKinds)){
    await $('[data-group='+key+']').click()
    await visible(shared.filter(m=>m.shared.kind===key))
  }
  await $('[data-group=duo]').click()
  await ready()
  await visible(shared.filter(m=>m.partner))
  await shot('pairs')
  await $('.search input').fill('W134')
  await $('.open').click()
  await $('dialog canvas[data-drawn]').waitFor()
  await $('.beats button').nth(1).click()
  await settle()
  const frame=await $('.frame').innerText()
  async function download(mannequin) {
    const pending=page.waitForEvent('download')
    await $('.save').click()
    const file=await pending
    const data=readFileSync(await file.path())
    const {issues}=await validator.validateBytes(data)
    assert.equal(issues.numErrors+issues.numWarnings,0)
    const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    assert.equal(json.skins.length,2)
    assert.equal(!!json.animations[0].extras.mannequin,mannequin)
    assert.equal(json.animations[0].extras.modelKey,'ast63')
    assert.equal(json.nodes.some(n=>n.name==='Mannequin'),mannequin)
    assert.ok(json.nodes.some(n=>n.name==='CargoPassage'))
    assert.equal(json.animations[0].name,'modern-cargo-step')
    return json.animations[0].channels.length
  }
  await shot('gray')
  const tracks=await download(true)
  const gray=await $('dialog canvas').evaluate(c=>c.toDataURL())
  await $('.cast-switch').click()
  await settle()
  assert.equal(await $('.frame').innerText(),frame)
  assert.ok(gray!==await $('dialog canvas').evaluate(c=>c.toDataURL()))
  assert.equal(await download(false),tracks)
  await shot('original')
  if(online){
    assert.equal(new URL(page.url()).searchParams.get('original'),'1')
    await page.reload()
    await $('dialog canvas[data-drawn]').waitFor()
    assert.equal(await $('.cast-switch').getAttribute('aria-pressed'),'true')
  }
  await $('.close').click()
  for(const theme of themeList){
    await $('[data-theme='+theme+']').click()
    await ready()
    const list=entries.filter(m=>inTheme(m,theme,false))
    assert.equal(list.length,themeTotals[theme])
    await visible(list)
    await shot('theme-'+theme)
    if(theme!=='all'&&theme!=='shared'){
      await $('.include-shared').click()
      await visible(entries.filter(m=>inTheme(m,theme,true)))
    }
  }
  for(const lang of ['ko','en','ja']){
    await page.goto(url+'?theme=shared&lang='+lang)
    await ready()
    for(const width of [320,390,530,900,1190,1440]){
      await page.setViewportSize({width,height:860})
      await settle()
      const over=await page.evaluate(()=>[...document.querySelectorAll('.themes button,.head,.filters,.tabs,.finder,.card-title,.metadata')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText))
      assert.deepEqual(over,[],lang+' '+width+' '+over.slice(0,5))
      if(width===390)await shot('mobile-'+lang)
    }
  }
  assert.deepEqual(errors,[])
  console.log({online,themeTotals,sharedPairs:shared.filter(m=>m.partner).length,tracks,errors})
}finally{await browser.close()}
