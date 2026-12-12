import {open,pub} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const dir='evidence/'+process.argv[2]
mkdirSync(dir)
const {page:initial,browser,close}=await open()
const log={browser:browser.version(),time:new Date().toISOString(),entries:[]}
try{
  for(const variant of ['saveData','instant','fallback','direct']){
    const touch=variant==='saveData'
    const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},hasTouch:touch,isMobile:touch})
    const files=[],errors=[]
    const entry={variant,files,errors}
    log.entries.push(entry)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('request',r=>{if(r.url().includes('/games/02/'))files.push(r.url().split('/').at(-1)||'index.html')})
    if(touch)await page.addInitScript(()=>Object.defineProperty(navigator.connection,'saveData',{get:()=>true}))
    if(variant==='fallback'){
      // Make the AVIF MIME type unavailable for this synthetic compatibility test.
      await page.route(initial.url(),async route=>{
        const r=await route.fetch()
        await route.fulfill({response:r,body:(await r.text()).replaceAll('image/avif','image/x-unsupported')})
      })
    }
    let unblock
    const held=new Promise(resolve=>{unblock=resolve})
    if(variant==='instant')await page.route('**/splash.avif',async r=>{await held;await r.continue()})
    await page.goto(variant==='direct'?pathToFileURL(pub+'/index.html').href:initial.url(),{waitUntil:variant==='instant'?'domcontentloaded':'load'})
    if(touch){
      await page.locator('#controls').tap()
      await page.waitForTimeout(600)
      await page.locator('[data-go=back]').tap()
      entry.beforeStart=[...files]
      assert(!files.includes('game.js'))
      await page.locator('#start').tap()
    }else if(variant==='direct'){
      await page.locator('#missions').click()
      assert.equal(await page.locator('.mission').count(),5)
      await page.locator('.mission').nth(3).click()
    }else await page.locator('#start').click()
    await page.waitForSelector('body.playing')
    if(variant==='instant')assert.equal(await page.evaluate(()=>document.readyState),'interactive')
    unblock()
    await page.waitForLoadState('load')
    entry.cover=await page.locator('#sky img').evaluate(el=>[el.currentSrc.split('/').pop(),el.naturalWidth,el.naturalHeight])
    assert.deepEqual(entry.cover,variant==='fallback'?['map0.webp',406,442]:['splash.avif',1672,941])
    if(touch){
      await page.locator('#fire').tap()
      await page.locator('#nova').tap()
      await page.locator('#dodge').tap()
      await page.setViewportSize({width:844,height:390})
    }else await page.keyboard.press('f')
    await page.waitForTimeout(340)
    if(!process.argv.includes('--lean'))await page.screenshot({path:dir+'/'+variant+'.png'})
    await page.keyboard.press('p')
    entry.level=await page.locator('.kicker').innerText()
    assert(entry.level.includes(variant==='direct'?'HIVEWORLD':'EARTH'))
    await page.locator('[data-go=resume]').click()
    await page.waitForSelector('body.playing')
    assert.equal(files.filter(f=>f==='game.js').length,1)
    assert.deepEqual(errors,[])
    console.log(entry)
    await page.close()
  }
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(log,null,2)+'\n')
  await close()
}
