import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {writeFile} from 'node:fs/promises'
import {server} from './server.mjs'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  await page.goto('http://127.0.0.1:'+web.address().port+'/games/03/')
  await page.locator('#play').tap()
  const results=[]
  for(const [width,height] of [[320,568],[360,740],[390,844],[412,915],[480,853],[844,390],[740,360],[568,320],[1024,768],[1280,720]]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>document.fonts.ready)
    const gap=await page.evaluate(()=>document.querySelector('nav').getBoundingClientRect().left-document.getElementById('stats').getBoundingClientRect().right)
    await page.locator('#mapBtn').tap()
    await page.waitForSelector('#ports .isle')
    const obscured=await page.evaluate(()=>Array.from(document.querySelectorAll('.isle,.pin,#huntRings,#mainQuest,#closeMap')).filter(b=>{
      const r=b.getBoundingClientRect()
      const underHelp=b.matches('.isle')&&r.bottom+3>document.querySelector('#atlas footer').getBoundingClientRect().top
      return underHelp||r.top<0||r.left<0||r.bottom>innerHeight||r.right>innerWidth||!b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    }).map(b=>b.getAttribute('aria-label')||b.textContent))
    if([320,844,568].includes(width))await page.screenshot({path:'.cache/evidence/atlas-'+width+'w.png'})
    results.push({width,height,gap,obscured})
    await page.locator('#closeMap').tap()
  }
  await writeFile('.cache/evidence/layout.json',JSON.stringify(results,null,2))
  console.log(results)
  for(const r of results)assert.ok(r.gap>0&&!r.obscured.length)
}finally{await browser.close();web.close()}
