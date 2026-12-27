// node --import tsx scripts/check-romance-web.mjs
// Build only inside the trial directory. Exercise the actual offline catalog,
// including the switch from public mannequins to the original cast.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { chromium } from 'playwright-core'
import validator from 'gltf-validator'
import motions from '../src/romance/released.ts'
import { japaneseTitles } from '../src/romance/releaseLang.ts'
import { entries } from '../src/catalog.ts'

const dir=resolve('.qa/romance')
const web=resolve(dir,'web'),preview=resolve(dir,'preview')
mkdirSync(web,{recursive:true})
const codes=motions.map(m=>m.catalogCode)
const shared=entries.filter(e=>codes.includes(e.code)&&e.shared).map(e=>e.code)
const errors=[],downloads=[],checked=[]
if(!process.argv.includes('--reuse')){
  await build({configLoader:'runner',cacheDir:resolve(dir,'vite'),logLevel:'warn',
    build:{outDir:preview,emptyOutDir:false,chunkSizeWarningLimit:6000}})
}
const query='?theme=romance&lang=ko&shared=1&sort=code&q=romance&original=1'
const launch=resolve(preview,'romance.html')
writeFileSync(launch,'<!doctype html><html lang="ko"><meta charset="utf-8">'+
  '<title>MotionLab · 연애 시뮬레이션</title><script>location.replace("./index.html'+query+'")</script>'+
  '<a href="./index.html'+query.replaceAll('&','&amp;')+'">연애 시뮬레이션 32종</a></html>')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1450,height:988},deviceScaleFactor:1,
    acceptDownloads:true,locale:'ko-KR',reducedMotion:'reduce'})
  page.setDefaultTimeout(16000)
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Offsite request '+r.url())})
  const cards=page.locator('.card'),titles=page.locator('.card-title')
  const card=code=>page.locator('.card[data-code="'+code+'"]')
  const snap=name=>page.screenshot({path:resolve(web,name+'.png')})
  const wait=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const seek=async(selector,t)=>{
    await page.locator(selector).evaluate((x,t)=>{x.value=String(t);x.dispatchEvent(new Event('input',{bubbles:true}))},t)
    await wait()
  }
  await page.goto(pathToFileURL(launch).href)
  await page.locator('.card canvas[data-drawn="yes"]').first().waitFor()
  assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.code)),codes)
  assert.equal(await page.locator('.card .pair-tag').count(),motions.filter(m=>m.partner).length)
  assert.equal(await page.locator('.card[data-mannequin="true"]').count(),0)
  assert.deepEqual(await titles.allTextContents(),motions.map(m=>m.title))
  await wait()
  await snap('originals')
  for(const lang of ['en','ja','ko']){
    await page.locator('.language select').selectOption(lang)
    await wait()
    const expected=motions.map((m,i)=>lang==='en'?m.en:lang==='ja'?japaneseTitles[codes[i]]:m.title)
    assert.deepEqual(await titles.allTextContents(),expected)
    if(lang!=='ko')await snap(lang)
  }
  await page.locator('.compare-toggle').click()
  await page.locator('.compare-time input').waitFor()
  // Group visible rows so that every card is checked after IntersectionObserver
  // has admitted it to the WebGL renderer. Each digest is read from the actual
  // composited 2D card canvas, never from the animation's own data.
  const rows=await cards.evaluateAll(nodes=>{
    const map=new Map()
    for(const card of nodes){
      const y=Math.round(card.getBoundingClientRect().top+scrollY)
      if(!map.has(y))map.set(y,[])
      map.get(y).push(card.dataset.code)
    }
    return [...map.values()]
  })
  const sample=ids=>page.evaluate(ids=>{
    const c=document.createElement('canvas')
    c.width=104;c.height=92
    const ctx=c.getContext('2d',{willReadFrequently:true})
    return ids.map(code=>{
      const source=document.querySelector('.card[data-code="'+code+'"] canvas')
      ctx.clearRect(0,0,c.width,c.height)
      ctx.drawImage(source,0,0,c.width,c.height)
      const data=ctx.getImageData(0,0,c.width,c.height).data
      let solid=0,sum=0
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]>145)solid++
        sum=(Math.imul(sum,33)^data[i]^data[i+1]<<8^data[i+2]<<16^data[i+3]<<24)>>>0
      }
      return {code,solid,sum}
    })
  },ids)
  for(const row of rows){
    await card(row[0]).evaluate(c=>c.scrollIntoView({block:'center',behavior:'instant'}))
    await page.waitForFunction(ids=>ids.every(id=>document.querySelector('.card[data-code="'+id+'"] canvas').dataset.drawn==='yes'),row)
    await seek('.compare-time input',.107)
    const first=await sample(row)
    await seek('.compare-time input',.602)
    const second=await sample(row)
    for(const [i,code] of row.entries()){
      assert.ok(first[i].solid>80&&second[i].solid>80,'Blank '+code)
      assert.notEqual(first[i].sum,second[i].sum,'Frozen '+code)
      checked.push({code,first:first[i].sum,second:second[i].sum})
    }
  }
  assert.deepEqual(checked.map(x=>x.code),codes)
  await page.locator('.end-compare').click()
  await page.locator('.original').click()
  assert.deepEqual(await page.locator('.card[data-mannequin="true"]').evaluateAll(a=>a.map(c=>c.dataset.code)),shared)
  await wait()
  await snap('shared')
  async function inspect(code,progress,neutral=false){
    await card(code).locator('.open').click()
    await page.locator('dialog[open] canvas[data-drawn="yes"]').waitFor()
    const idx=codes.indexOf(code),m=motions[idx]
    assert.equal(await page.locator('#clip-title').textContent(),m.title)
    assert.deepEqual(await page.locator('.beats button').allTextContents(),m.markers.map(x=>x.label))
    await page.locator('.beats button').nth(1).click()
    assert.equal(await page.locator('.time output').textContent(),(m.markers[1].at*m.duration).toFixed(2))
    await page.keyboard.press('.')
    const advanced=Number(await page.locator('.time output').textContent())
    assert.ok(advanced>=m.markers[1].at*m.duration-.005)
    await seek('.timeline input',progress)
    if(neutral){
      assert.equal(await page.locator('.cast-switch').getAttribute('aria-pressed'),'false')
      await page.locator('.cast-switch').click()
      await wait()
      assert.equal(await page.locator('.cast-switch').getAttribute('aria-pressed'),'true')
      await seek('.timeline input',progress)
      await snap(code+'-original')
      await page.locator('.cast-switch').click()
      await wait()
      await seek('.timeline input',progress)
    }
    await snap(code)
    const [file]=await Promise.all([page.waitForEvent('download'),page.locator('dialog .save').click()])
    assert.equal(file.suggestedFilename(),code+'-'+m.id+'.glb')
    const path=resolve(web,file.suggestedFilename())
    await file.saveAs(path)
    const data=readFileSync(path)
    const {issues}=await validator.validateBytes(new Uint8Array(data),{maxIssues:8})
    assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues))
    const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    const clip=json.animations[0]
    const actors=m.partner?2:1
    assert.equal(clip.name,m.id)
    assert.equal(json.animations.length,1)
    assert.equal(clip.extras.modelKey,'ast63')
    assert.equal(json.skins.length,actors)
    assert.ok(json.skins.every(s=>s.joints.length===19))
    assert.equal(clip.channels.filter(c=>c.target.path==='weights').length,neutral?0:actors)
    downloads.push({code,neutral,actors,bytes:data.length})
    await page.locator('dialog .close').click()
    await page.locator('dialog[open]').waitFor({state:'detached'})
  }
  await inspect('R034',.68,true)
  await page.locator('.original').click()
  await inspect('R018',.46)
  await inspect('R033',.69)
  await card('R039').locator('.favorite').click()
  await page.locator('.tabs button').last().click()
  assert.equal(await cards.count(),1)
  assert.equal(await cards.first().getAttribute('data-code'),'R039')
  await page.locator('.tabs button').first().click()
  await card('R039').locator('.favorite').click()
  await page.locator('.include-shared').click()
  assert.equal(await cards.count(),codes.length-shared.length)
  await page.goto(pathToFileURL(resolve(preview,'index.html')).href+'?lang=ko&theme=romance&group=romanceDate&sort=code')
  await page.locator('.card canvas[data-drawn="yes"]').first().waitFor()
  await wait()
  assert.equal(await cards.count(),8)
  await snap('dates')
  await page.setViewportSize({width:393,height:852})
  await wait()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  await snap('mobile')
  await card('R033').locator('.open').click()
  await page.locator('dialog[open] canvas[data-drawn="yes"]').waitFor()
  await seek('.timeline input',.69)
  await snap('mobile-detail')
  assert.equal(await page.locator('.warning').count(),0)
  assert.deepEqual(errors,[])
  console.log('WebGL cards',checked.length,'shared',shared.length,'downloads',downloads)
}finally{
  writeFileSync(resolve(web,'report.json'),JSON.stringify({checked,shared,downloads,errors},null,2))
  await browser.close()
}
