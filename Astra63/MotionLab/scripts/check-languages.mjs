// Run the same checks on the portable build and the public Pages site.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import { entries, themeTotals } from '../src/catalog.ts'
import { motionName, translate, term } from '../src/lang/index.ts'

const hosted=process.argv.includes('--production')
const url=hosted?'https://motionlab7.pages.dev/':pathToFileURL(resolve('dist/index.html')).href
const channel=process.argv.includes('--edge')?'msedge':'chrome'
const qa=resolve('.qa','languages',hosted?'production':channel)
mkdirSync(qa,{recursive:true})
const browser=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader']})
const failures=[]
const duos=entries.filter(e=>e.partner)
const sample=duos.find(e=>e.code==='W068')
try{
  const page=await browser.newPage({locale:'ja-JP',reducedMotion:'reduce',viewport:{width:1440,height:930}})
  page.setDefaultTimeout(18000)
  const $=selector=>page.locator(selector)
  const ready=async()=>{
    await $('.card canvas[data-drawn]').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
  }
  page.on('pageerror',e=>failures.push(e.message))
  page.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(0,320))})
  page.on('request',r=>{
    if(/^https?:/.test(r.url())&&(!hosted||!r.url().startsWith(url))) failures.push('external '+r.url())
  })
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const language=async lang=>{
    await page.waitForFunction(lang=>document.documentElement.lang===lang,lang)
    await settle()
    assert.equal(await page.title(),translate(lang,'MotionLab · 3D 게임 모션 도감'))
    assert.equal(await $('.repository').getAttribute('href'),'https://github.com/octopus7/AstraEffort')
    assert.equal(await $('.repository').getAttribute('target'),'_blank')
    assert.equal(await $('.language select').getAttribute('aria-label'),translate(lang,'언어'))
    assert.equal(await $('[data-theme=modern]').innerText().then(s=>s.replace(/\s/g,'')),translate(lang,'현대전').replace(/\s/g,'')+themeTotals.modern)
  }
  const noLeaks=async lang=>{
    const labels=await page.evaluate(()=>{
      const re=/[가-힣]/
      const text=[document.body.innerText, ...Array.from(document.querySelectorAll('[title],[aria-label],[placeholder],select:not(.language select) option,optgroup'))
        .flatMap(e=>[e.title,e.getAttribute('aria-label'),e.getAttribute('placeholder'),e.label])]
      // Native selects expose each language's self-name, even when closed.
      return text.filter(Boolean).flatMap(t=>t.split('\n'))
        .filter(line=>line.trim()!=='한국어' && re.test(line)).slice(0,8)
    })
    if(lang!=='ko') assert.deepEqual(labels,[],lang+' contains untranslated labels '+JSON.stringify(labels.slice(0,5)))
  }
  await page.goto(url+'?theme=all&group=duo&sort=code')
  await ready()
  await language('ja')
  assert.equal(await $('.language select').inputValue(),'auto')
  assert.equal(await $('.card').count(),duos.length)
  await $('.card .favorite').first().click()
  for(const lang of ['en','ko','ja']){
    await $('.language select').selectOption(lang)
    await language(lang)
    assert.equal(await $('.card').count(),duos.length)
    assert.equal(await $('.card .favorite').first().getAttribute('aria-pressed'),'true')
    assert.equal(await $('.card .pair-tag').first().textContent(),translate(lang,'2인'))
    if(hosted)assert.equal(new URL(page.url()).searchParams.get('lang'),lang)
    await $('.themes button').first().click()
    await $('.sort select').selectOption('code')
    await ready()
    assert.deepEqual(await $('.card-title').allTextContents(),entries.map(e=>motionName(e,lang)))
    await noLeaks(lang)
    await $('[data-theme=modern]').click()
    await $('.sort select').selectOption('featured')
    await ready()
    for(const width of [1440,1280,1101,1024,768,650,430,390,375,320]){
      await page.setViewportSize({width,height:900})
      await settle()
      const problems=await page.evaluate(()=>{
        const selectors='.head,.themes,.toolbar,.filters,.tabs,.finder,.site-tools,.card-title,.metadata'
        const errors=[...document.querySelectorAll(selectors)].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className)
        for(const tag of document.querySelectorAll('.card .pair-tag')){
          const bounds=tag.getBoundingClientRect()
          const art=tag.closest('.open').querySelector('.art').getBoundingClientRect()
          if(bounds.top<art.bottom)errors.push('badge over motion')
        }
        if(document.documentElement.scrollWidth>innerWidth+1)errors.push('page')
        return [...new Set(errors)]
      })
      assert.deepEqual(problems,[],lang+' '+width+'px overflow '+problems)
      if(width===1440||width===390)await page.screenshot({path:resolve(qa,lang+'-'+width+'.png')})
    }
    await $('.filters button:nth-child(2)').click()
    await $('.sort select').selectOption('code')
    await $('.search input').fill(motionName(sample,lang==='ko'?'ja':'ko'))
    assert.equal(await $('.card').count(),1)
    assert.equal(await $('.card .code').textContent(),sample.code)
    await $('.open').click()
    await $('dialog canvas[data-drawn]').waitFor()
    await $('.trajectory select').selectOption('radio')
    await $('.beats button').nth(1).click()
    await settle()
    assert.equal(await $('dialog h2').textContent(),motionName(sample,lang))
    assert.deepEqual(await $('.beats button').allTextContents(),sample.markers.map(m=>term(lang,m.label,sample.id)))
    assert.equal(await $('.save').textContent(),translate(lang,'GLB 저장'))
    const overlap=await page.evaluate(()=>document.querySelector('.views').getBoundingClientRect().right-
      document.querySelector('.layers').getBoundingClientRect().left)
    assert.ok(overlap<=0,lang+' detail controls overlap')
    await noLeaks(lang)
    await page.screenshot({path:resolve(qa,lang+'-detail.png')})
    await $('.close').click()
    await $('[data-theme=all]').click()
    await $('[data-group=duo]').click()
    await page.setViewportSize({width:1440,height:930})
    console.log(channel,lang,entries.length,'titles',duos.length,'duos OK')
  }
  await page.goto(url+'?theme=modern&lang=en')
  await ready()
  await language('en')
  await $('.language select').selectOption('ko')
  await language('ko')
  await page.goto(url+'?group=duo')
  await ready()
  await language('ko')
  await $('.language select').selectOption('auto')
  await language('ja')
  assert.equal(await page.evaluate(()=>localStorage.getItem('motionlab.language')),null)
  assert.equal(new URL(page.url()).searchParams.has('lang'),false)
  if(hosted) {
    await $('.language select').selectOption('en')
    await $('.search input').fill('W068')
    await $('.open').click()
    await $('dialog canvas[data-drawn]').waitFor()
    const params=new URL(page.url()).searchParams
    assert.equal(params.get('lang'),'en')
    assert.equal(params.get('motion'),sample.id)
    await page.reload()
    await $('dialog canvas[data-drawn]').waitFor()
    assert.equal(await $('dialog h2').textContent(),sample.en)
  }
  const unknown=await browser.newPage({locale:'fr-FR',reducedMotion:'reduce'})
  await unknown.goto(url+'?lang=unknown&theme=all&q=W032')
  await unknown.locator('canvas[data-drawn]').first().waitFor()
  assert.equal(await unknown.locator('html').getAttribute('lang'),'en')
  assert.deepEqual(failures,[])
  console.log(hosted?'production':'portable','preferences, links, search and fallback OK')
} finally {await browser.close()}
