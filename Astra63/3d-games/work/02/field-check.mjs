import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name,version='after']=process.argv.slice(2),out='evidence/'+name
mkdirSync(out)
const {page:host,browser,close}=await open()
const errors=[],cases=[]
try{
  for(const touch of [true,false]){
    const page=await browser.newPage({viewport:{width:1280,height:720},isMobile:touch,hasTouch:touch})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
    const go=sel=>page.locator(sel)[touch?'tap':'click']({timeout:3500})
    const shot=name=>page.screenshot({path:out+'/'+name+'.png'})
    await page.goto(host.url());await page.evaluate(()=>document.fonts.ready)
    for(const [width,height] of (touch?[[480,320],[320,480],[568,320],[320,568],[844,390],[390,844],[768,1024],[1024,768]]:[[1280,720],[960,540],[568,320],[320,480]])){
      const tag=(touch?'touch':'desktop')+'-'+width+'x'+height
      await page.setViewportSize({width,height})
      await go('#controls')
      const read=()=>page.evaluate(()=>{
        const p=document.querySelector('#panel'),b=document.querySelector('.back').getBoundingClientRect(),t=document.querySelector('#tools').getBoundingClientRect()
        const top=document.querySelector('h2').getBoundingClientRect()
        return {extra:p.scrollHeight-p.clientHeight,wide:p.scrollWidth-p.clientWidth,backBottom:b.bottom,
          toolsClear:top.top>=t.bottom||top.right<=t.left,
          text:p.innerText,icons:p.querySelectorAll('#bindings svg').length}
      })
      const first=await read()
      const info={tag,height,first}
      cases.push(info);await shot(tag)
      console.log(tag,first.extra,Math.round(first.backBottom),first.icons)
      if(version!=='before'){
        await go('[data-go=swap]')
        info.second=await read()
        await shot(tag+'-swap')
        await go('[data-go=swap]')
        assert.deepEqual(await read(),first)
        const keys=touch?info.second:first,pad=touch?first:info.second
        assert.equal(pad.icons,4);assert(keys.text.includes('W A S D'));assert.match(pad.text,/slide/i)
      }
      await go('[data-go=back]')
      assert(await page.locator('#start').isVisible())
    }
    if(version!=='before'){
      await page.setViewportSize(touch?{width:568,height:320}:{width:1280,height:720})
      await go('#start');await page.waitForSelector('.playing')
      await page.waitForTimeout(500)
      await go('#pausegame')
      const stats=await page.locator('.situation').innerText()
      await go('[data-go=controls]');await go('[data-go=swap]');await go('[data-go=back]')
      assert.equal(await page.locator('.situation').innerText(),stats)
      await go('[data-go=resume]');await page.waitForSelector('.playing')
      if(touch)await go('#fire');else await page.keyboard.press('f')
      await page.waitForTimeout(200)
      await shot(touch?'resumed-touch':'resumed-desktop')
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  if(version!=='before')for(const {tag,first,second,height} of cases)for(const r of [first,second]){
    assert(r.extra===0&&r.wide===0&&r.backBottom<=height+1&&r.toolsClear,tag+JSON.stringify(r))
  }
}finally{
  writeFileSync(out+'/report.json',JSON.stringify({version,browser:browser.version(),cases,errors},null,2)+'\n')
  await close()
}
