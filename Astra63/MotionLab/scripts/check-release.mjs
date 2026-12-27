// Validate the complete public list against the authoring catalog, including reserved numbers.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import romance from '../src/romance/index.ts'
import { entries, themeTotals, pairCount } from '../src/catalog.ts'

const online=process.argv.includes('--production')
const url=online?'https://motionlab7.pages.dev/':pathToFileURL(resolve('dist/index.html')).href
const held=romance.filter(m=>m.excludeFromRelease)
const approved=romance.filter(m=>!m.excludeFromRelease)
assert.equal(held.length,32)
assert.equal(approved.length,32)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({locale:'ko-KR',reducedMotion:'reduce',viewport:{width:1024,height:770}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(18000)
  const go=async query=>{
    await page.goto(url+'?lang=ko&'+query)
    await page.locator('canvas[data-drawn]').first().waitFor()
  }
  const codes=()=>page.locator('.card .code').allTextContents()
  await go('theme=all&sort=code')
  assert.deepEqual(await codes(),entries.map(m=>m.code))
  assert.equal((await codes()).length,576)
  assert.equal(await page.locator('.pair-tag').count(),pairCount)
  for(const [theme,count] of Object.entries(themeTotals)){
    assert.equal(await page.locator('[data-theme='+theme+'] small').innerText(),String(count))
  }
  const script=await page.locator('script[src]').getAttribute('src')
  const asset=new URL(script,page.url())
  const bundle=online?await (await page.request.get(asset.href)).text():readFileSync(asset,'utf8')
  for(const m of held){
    assert.ok(!bundle.includes(m.catalogCode)&&!bundle.includes(m.id),m.id)
    assert.ok(!bundle.includes(JSON.stringify(m.id.slice('romance-'.length))),m.id)
  }
  assert.ok(approved.every(m=>bundle.includes(m.catalogCode)))
  await go('theme=all&q=romance&sort=code')
  assert.deepEqual(await codes(),approved.map(m=>m.catalogCode))
  await go('theme=shared&original=1&motion=romance-phone-scroll')
  assert.equal(await page.locator('dialog').count(),0)
  assert.equal((await codes()).length,90)
  await go('theme=romance&motion=romance-pinky-seal')
  assert.equal(await page.locator('dialog').count(),0)
  assert.equal((await codes()).length,23)
  await go('theme=romance&group=romanceDate&motion=romance-walk-hand-in-hand')
  await page.locator('dialog canvas[data-drawn]').waitFor()
  assert.equal(await page.locator('dialog h2').innerText(),approved.find(m=>m.catalogCode==='R033').title)
  assert.deepEqual(errors,[])
  console.log({url,script,total:entries.length,pairCount,approved:approved.length,excluded:held.length,themeTotals,errors})
} finally {await browser.close()}
