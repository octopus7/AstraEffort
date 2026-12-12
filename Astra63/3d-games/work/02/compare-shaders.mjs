// Compare identical live frames in Chrome with the full and reduced shader sets.
import {open,pub} from './browser.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const [name,control,repeat]=process.argv.slice(2)
assert(name&&control)
const dir='evidence/'+name
mkdirSync(dir)
const {page:home,browser,close}=await open()
const results={version:browser.version(),errors:[],frames:[]}
const digest=data=>createHash('sha256').update(data).digest('hex')
try{
  for(const mode of repeat?['full','again']:['full','reduced']){
    const page=await browser.newPage({viewport:{width:1280,height:720}})
    const original=mode!=='reduced'
    if(original)await page.route('**/game.js',route=>route.fulfill({path:control,contentType:'text/javascript'}))
    page.on('pageerror',e=>results.errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')results.errors.push(m.text())})
    const requested=page.waitForResponse(r=>r.url().endsWith('/game.js'))
    await page.goto(home.url())
    const response=await requested
    const hash=digest(await response.body())
    assert.equal(hash,digest(readFileSync(original?control:pub+'/game.js')))
    results[mode]=hash
    await page.waitForFunction(()=>typeof window.Xeno==='function')
    await page.evaluate(()=>document.fonts.ready)
    const stamp=new Date('2026-12-12T10:00:00Z')
    await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
    for(let i=1;i<=5;i++){
      await page.locator('#missions').click()
      await page.locator('.mission').nth(i-1).click()
      await page.clock.fastForward(17);await page.clock.fastForward(17)
      await page.mouse.move(653,345)
      for(let k=0;k<13;k++)await page.clock.fastForward(65)
      assert(await page.locator('body.playing').count())
      const image=await page.screenshot({path:dir+'/'+mode+i+'.png'})
      if(mode==='full')results.frames.push({mission:i,full:digest(image)})
      else{
        const row=results.frames[i-1]
        row[mode]=digest(image)
        row.identical=row.full===row[mode]
        // Count any pixel that differs in at least one channel. No file
        // is written by ImageMagick, the original two PNGs stay intact.
        const diff=['-compose','Difference','-composite','-channel','RGB','-separate','+channel','-evaluate-sequence','Max']
        const metric=execFileSync('magick',[dir+'/full'+i+'.png',dir+'/'+mode+i+'.png',...diff,'-format','%[fx:round(255*maxima)] ','-write','info:','-threshold','0','-format','%[fx:round(w*h*mean)]','info:'],{encoding:'utf8'})
        const [peak,count]=metric.trim().split(/\s+/).map(Number)
        row.maxChannelDelta=peak
        row.differentPixels=count
        console.log(i,row.identical,count,peak)
      }
      await page.keyboard.press('p')
      await page.locator('[data-go=home]').click()
    }
    await page.close()
  }
  if(repeat)assert.equal(results.again,results.full)
  else assert.notEqual(results.reduced,results.full)
  assert.deepEqual(results.errors,[])
  assert(results.frames.every(f=>f.maxChannelDelta<=2&&f.differentPixels<93))
}finally{
  writeFileSync(dir+'/comparison.json',JSON.stringify(results,null,2)+'\n')
  await close()
}
