// node --import tsx scripts/check-apocalypse.mjs [path/to/index.html] [--smoke]
// The portable gallery is read-only. Test artifacts stay under .qa/apocalypse/.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import validator from 'gltf-validator'
import {entries} from '../src/catalog.ts'
import {motionName,term} from '../src/lang/index.ts'
import {groups} from '../src/apocalypse/index.ts'
import {joints} from '../src/types.ts'

const smoke=process.argv.includes('--smoke')
const source=process.argv.slice(2).find(arg=>!arg.startsWith('--'))??'dist/index.html'
const base=pathToFileURL(resolve(source)).href
const out=resolve('.qa/apocalypse',smoke?'smoke':'web')
for(const folder of ['glb','screens','shared'])mkdirSync(resolve(out,folder),{recursive:true})
const items=entries.filter(m=>m.theme==='apocalypse')
assert.equal(items.length,64)
const codes=list=>list.map(m=>m.code)
const stats={source,started:new Date().toISOString(),records:[],errors:[]}
const player=await build({entryPoints:['scripts/check-apocalypse-player.mjs'],bundle:true,write:false,format:'iife',target:'es2022'})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const context=await browser.newContext({locale:'ko-KR',viewport:{width:1440,height:960},reducedMotion:'reduce',acceptDownloads:true})
  context.on('request',req=>{if(/^https?:/.test(req.url()))stats.errors.push(req.url())})
  const proof=await context.newPage()
  const page=await context.newPage()
  for(const p of [page,proof]){
    p.setDefaultTimeout(25000)
    p.on('pageerror',e=>stats.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')stats.errors.push(m.text().slice(0,250))})
  }
  await proof.setViewportSize({width:1356,height:1})
  await proof.setContent(`<style>
    body{margin:0;display:grid;grid-template-columns:672px 672px;gap:12px;background:#0b1019;font:15px/1.4 'Malgun Gothic',sans-serif;color:#fff}
    canvas{display:inline-block;vertical-align:bottom}div{padding:9px 14px;background:#1d2633}
    span{float:right;font-size:13px;white-space:pre;color:#ffc890}
  </style>`)
  await proof.addScriptTag({content:player.outputFiles[0].text})
  await page.goto(base+'?lang=ko&sort=code&theme=apocalypse')
  const idle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const shown=()=>page.locator('.card .code').allTextContents()
  const tab=page.locator('[data-theme="apocalypse"]')
  await page.locator('.card canvas[data-drawn]').first().waitFor()
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await tab.getAttribute('aria-pressed'),'true')
  const exclusive=items.filter(m=>!m.shared)
  const shared=items.filter(m=>m.shared)
  stats.exclusive=exclusive.length
  stats.shared=codes(shared)
  assert.deepEqual(await shown(),codes(exclusive))
  await page.screenshot({path:resolve(out,'gallery.png')})
  await page.locator('.include-shared').click()
  for(const family of ['outlandGuns','survival']){
    await page.locator('[data-group="'+family+'"]').click()
    const expected=items.filter(m=>groups[m.group].family===family)
    assert.deepEqual(await shown(),codes(expected))
  }
  for(const group of Object.keys(groups)){
    await page.locator('.subfilter select').selectOption(group)
    assert.deepEqual(await shown(),codes(items.filter(m=>m.group===group)))
  }
  await page.locator('[data-group="all"]').click()
  await page.locator('.search input').fill('apocalypse-')
  assert.deepEqual(await shown(),codes(items))
  assert.equal(await page.locator('.card[data-mannequin="true"]').count(),shared.length)
  await page.locator('.original').click()
  assert.equal(await page.locator('.card[data-mannequin="true"]').count(),0)
  for(const lang of ['en','ja','ko']){
    await page.locator('.language select').selectOption(lang)
    assert.deepEqual(await page.locator('.card-title').allTextContents(),items.map(m=>motionName(m,lang)))
    await idle()
    await page.screenshot({path:resolve(out,'catalog-'+lang+'.png')})
  }
  const seek=async t=>{
    await page.locator('dialog .timeline input').evaluate((el,t)=>{
      el.value=String(t)
      el.dispatchEvent(new Event('input',{bubbles:true}))
    },t)
    await idle()
    return page.locator('dialog canvas').evaluate(el=>{
      const c=document.createElement('canvas')
      c.width=150;c.height=92
      c.getContext('2d').drawImage(el,0,0,150,92)
      return c.toDataURL()
    })
  }
  const sheet=async name=>{
    await proof.screenshot({path:resolve(out,name+'.png'),fullPage:true})
    await proof.evaluate(()=>document.body.replaceChildren())
  }
  async function audit(m,mannequin){
    const {code,id}=m
    const card=page.locator('.card[data-code="'+code+'"]')
    await card.scrollIntoViewIfNeeded()
    await card.locator('canvas[data-drawn]').waitFor()
    await card.locator('.open').click()
    const dialog=page.locator('dialog')
    await dialog.locator('canvas[data-drawn]').waitFor()
    assert.equal(await dialog.locator('h2').textContent(),m.title)
    assert.deepEqual(await dialog.locator('.beats button').allTextContents(),m.markers.map(k=>term('ko',k.label,id)))
    if(m.shared)assert.equal(await dialog.locator('.cast-switch').getAttribute('aria-pressed'),String(!mannequin))
    const a=await seek(m.preview)
    const b=await seek(m.preview>.45?.123:.786)
    assert.notEqual(a,b,code+' did not animate')
    assert.equal(await seek(m.preview),a,code+' nondeterministic seek')
    const folder=mannequin?'shared':'screens'
    await page.screenshot({path:resolve(out,folder,code+'.png')})
    const [download]=await Promise.all([page.waitForEvent('download'),dialog.locator('.save').click()])
    const name=download.suggestedFilename()
    assert.equal(name,code+'-'+id+'.glb')
    const data=readFileSync(await download.path())
    writeFileSync(resolve(out,mannequin?'shared':'glb',name),data)
    await download.delete()
    await page.keyboard.press('Escape')
    await dialog.waitFor({state:'detached'})
    const {issues}=await validator.validateBytes(data)
    assert.equal(issues.numErrors+issues.numWarnings,0,code+JSON.stringify(issues.messages))
    const json=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
    assert.equal(json.skins.length,1)
    assert.deepEqual(json.skins[0].joints.map(i=>json.nodes[i].name),[...joints])
    assert.equal(json.scenes[0].extras.generatorModels.ast63,'Astra 6.3')
    const extras=json.animations[0].extras
    assert.equal(extras.modelKey,'ast63')
    assert.equal(extras.fps,60)
    assert.equal(!!extras.mannequin,mannequin)
    assert.equal(extras.loop,m.loop)
    assert.equal(extras.weapon,m.weapon)
    assert.equal(extras.prop?.id,m.prop?.id)
    assert.deepEqual(extras.markers,m.markers.map(({at,label})=>({time:at*m.duration,label})))
    const diff=await proof.evaluate(args=>window.checkTake(args),{base64:data.toString('base64'),id,code,mannequin})
    stats.records.push({code,id,mannequin,bytes:data.length,errors:issues.numErrors,warnings:issues.numWarnings,...diff})
    assert.ok(diff.position<.005&&diff.rotation<.08&&diff.seam<.005,code+JSON.stringify(diff))
    assert.ok(diff.lit>180&&diff.meanPixelError<3,code+JSON.stringify(diff))
  }
  for(const [i,m] of items.entries()){
    if(smoke&&![0,9,18,19,20,22,34,58].includes(i))continue
    await audit(m,false)
    if(!smoke&&i%8===7){
      await sheet(m.group)
      console.log(m.code,'OK')
    }
  }
  if(smoke)await sheet('sample')
  await page.locator('.original').click()
  for(const m of shared){
    if(smoke&&m!==shared[0])continue
    await audit(m,true)
  }
  if(shared.length)await sheet('mannequins')
  assert.equal(stats.records.length,smoke?8+Math.min(shared.length,1):64+shared.length)
  assert.deepEqual(stats.errors,[])
  stats.checks=stats.records.reduce((n,m)=>n+m.checks,0)
  stats.maxPositionMm=Math.max(...stats.records.map(m=>m.position))*1000
  stats.maxAngleDeg=Math.max(...stats.records.map(m=>m.rotation))*180/Math.PI
  stats.finished=new Date().toISOString()
  console.log({saved:stats.records.length,checks:stats.checks,mm:stats.maxPositionMm,degrees:stats.maxAngleDeg})
}finally{
  writeFileSync(resolve(out,'results.json'),JSON.stringify(stats,null,2))
  await browser.close()
}
