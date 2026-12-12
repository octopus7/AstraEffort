// Verify all single missions using only menu, keyboard and touch input.
// Save unmodified browser PNGs and compare the pause UI before/after restart.
import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const out='evidence/'+process.argv[2]
mkdirSync(out)
const {page:host,browser,close}=await open()
const base=host.url(),missions=['EARTH','MOON','VIRIDIA','HIVEWORLD','COLONY'],totals=[14,15,17,15,23]
const lean=process.argv.includes('--lean')
const checks=[],errors=[],stamp=new Date('2026-12-12T14:45:00Z')
try{
  for(const [width,height,touch] of [[1280,720,false],[568,320,true],[390,844,true]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
    const files=[],failed=[]
    page.on('request',r=>files.push(r.url()))
    page.on('response',r=>{if(r.status()>=400)failed.push(r.url())})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
    const input=s=>page.locator(s)[touch?'tap':'click']({timeout:4000})
    const tick=async(n,t=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(t)}
    const snap=name=>lean?undefined:page.screenshot({path:out+'/'+width+'-'+name+'.png'})
    const pause=async()=>{
      if(touch)await input('#pausegame')
      else await page.keyboard.press('Escape')
      assert.equal(await page.locator('h2').innerText(),'PAUSED')
      return page.locator('.situation strong').allInnerTexts()
    }
    const row={width,height,touch,missions:[],failed}
    checks.push(row)
    await page.goto(base)
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForFunction(()=>typeof window.Xeno==='function')
    await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
    row.opening=files.map(u=>u.slice(base.length))
    await snap('title')
    await input('#controls');await snap('manual')
    await input('[data-go=swap]');await input('[data-go=back]')
    for(let i=0;i<5;i++){
      await input('#missions')
      await page.evaluate(()=>Promise.all([...document.querySelectorAll('.mission img')].map(img=>img.decode())))
      assert.equal(await page.locator('.mission').count(),5)
      if(!i)await snap('select')
      await input('[data-go="'+i+'"]')
      await tick(2,17);await tick(14)
      if(touch)await input('#fire')
      else await page.keyboard.press('f')
      await tick(1,33)
      assert.equal(await page.locator('.playing').count(),1)
      const name=missions[i]
      await snap(name)
      const first=await pause()
      const title=await page.locator('.kicker').innerText()
      assert(title.includes(name))
      assert.deepEqual(first,['1 / '+(i===4?3:2),'0 / '+totals[i],'100','27'])
      assert.equal(await page.locator('.bank').count(),0)
      await input('[data-go=controls]');await input('[data-go=swap]');await input('[data-go=back]')
      assert.deepEqual(await page.locator('.situation strong').allInnerTexts(),first)
      await input('[data-go=resume]');await tick(3)
      assert.deepEqual(await pause(),first)
      await input('[data-go=retry]');await tick(5,17)
      const reset=await pause()
      assert.deepEqual(reset,[...first.slice(0,3),'28'])
      assert.equal(await page.locator('.kicker').innerText(),title)
      await input('[data-go=home]')
      row.missions.push({title,first,reset,shot:lean?undefined:width+'-'+name+'.png'})
      console.log(width,title,first.join(' '),reset.at(-1))
    }
    assert(files.every(u=>u.startsWith(base)))
    row.files=files.map(u=>u.slice(base.length)||'index.html')
    assert.equal(row.files.filter(f=>f==='game.js').length,1)
    assert.deepEqual(failed,[])
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify({browser:browser.version(),time:new Date().toISOString(),checks,errors},null,2)+'\n')
  await close()
}
