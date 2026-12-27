/** Exercise the real React cards and Save GLB buttons in a local build.
 * node --import tsx scripts/check-life-web.mjs [path/to/index.html] [--cards-only]
 * The optional path lets the integrating project test without replacing dist. */
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import life,{groups} from '../src/life/index.ts'
import { japaneseTitles, terms } from '../src/life/lang.ts'

const out=resolve('.qa/life')
const html=process.argv.slice(2).find(a=>!a.startsWith('--'))??'.qa/life/combined/index.html'
const url=pathToFileURL(resolve(html)).href
const save=!process.argv.includes('--cards-only')
for(const dir of ['cards','glb','screens'])mkdirSync(resolve(out,dir),{recursive:true})
const code=i=>'L'+String(i+1).padStart(3,'0')
const errors=[],records=[],details=[]
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({locale:'ko-KR',viewport:{width:1140,height:900},
    reducedMotion:'reduce',acceptDownloads:true,deviceScaleFactor:1.35})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,240))})
  const waitPaint=()=>page.evaluate(()=>new Promise(done=>
    requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))))
  const inspect=()=>page.locator('.card').evaluateAll(cards=>cards.map(el=>{
    const art=el.querySelector('canvas'),label=el.querySelector('.card-title')
    const tiny=document.createElement('canvas')
    tiny.width=72;tiny.height=56
    const ctx=tiny.getContext('2d')
    ctx.drawImage(art,0,0,72,56)
    const rgba=ctx.getImageData(0,0,72,56).data
    let lit=0,hash=17
    for(let i=0;i<rgba.length;i+=4){
      if(i<72*37*4&&rgba[i+3]>130&&Math.max(rgba[i],rgba[i+1],rgba[i+2])>88)lit++
      hash=(Math.imul(hash,31)+rgba[i]+rgba[i+1]*7+rgba[i+2]*23)|0
    }
    return {code:el.querySelector('.code').textContent.trim(),title:label.textContent.trim(),
      drawn:art.dataset.drawn==='yes',width:art.width,height:art.height,lit,hash,
      overflow:label.scrollWidth-label.clientWidth>1||label.scrollHeight-label.clientHeight>1}
  }))
  const seekGroup=async(t)=>{
    await page.locator('.compare-time input').evaluate((range,t)=>{
      range.value=String(t)
      range.dispatchEvent(new Event('input',{bubbles:true}))
    },t)
    await waitPaint()
    return inspect()
  }
  for(const [groupIndex,group] of Object.keys(groups).entries()){
    await page.goto(url+'?theme=life&sort=code&lang=ko&shared=1&original=1&group='+group)
    await page.locator('.card canvas[data-drawn]').nth(7).waitFor({timeout:15000})
    await page.evaluate(()=>document.fonts.ready)
    await waitPaint()
    const first=await inspect()
    assert.equal(first.length,8,group)
    await page.locator('.grid').screenshot({path:resolve(out,'cards',group+'.png')})
    await page.locator('.compare-toggle').click()
    const a=await seekGroup(.149),b=await seekGroup(.618)
    await page.locator('.compare-toggle').click()
    const lang=page.locator('.language select')
    for(const key of ['en','ja','ko']){
      await lang.selectOption(key)
      const names=await page.locator('.card-title').allTextContents()
      for(const [i,name] of names.entries()){
        const index=groupIndex*8+i,m=life[index]
        const expected={ko:m.title,en:m.en,ja:japaneseTitles[code(index)]}[key]
        assert.equal(name,expected,code(index)+' '+key)
      }
    }
    for(const [i,r] of first.entries()){
      const index=groupIndex*8+i,m=life[index]
      assert.equal(r.code,code(index))
      assert.equal(r.title,m.title)
      assert.ok(r.drawn&&r.width>120&&r.height>100&&r.lit>8&&!r.overflow,JSON.stringify(r))
      assert.notEqual(a[i].hash,b[i].hash,r.code+' static compare timeline')
      records.push({...r,group,moved:true})
    }
    if(save){
      await page.locator('.card .open').first().click()
      await page.locator('.viewport canvas[data-drawn]').waitFor({timeout:10000})
      for(let i=0;i<8;i++){
        const index=groupIndex*8+i,number=code(index),motion=life[index]
        const title=page.locator('#clip-title')
        await page.waitForFunction(name=>document.querySelector('#clip-title')?.textContent===name,motion.title)
        assert.equal(await title.textContent(),motion.title)
        const beats=page.locator('.beats button')
        assert.deepEqual(await beats.allTextContents(),motion.markers.map(b=>b.label),number)
        await beats.first().click()
        await waitPaint()
        const t0=Number(await page.locator('.time output').textContent())
        await page.locator('.big-play').click()
        await page.waitForFunction(t=>Number(document.querySelector('.time output')?.textContent)>t+.045,t0)
        await page.locator('.big-play').click()
        const t1=Number(await page.locator('.time output').textContent())
        await beats.nth(Math.floor(motion.markers.length/2)).click()
        await waitPaint()
        if(i===0||[25,26,27,44,58,59,60,61].includes(index+1)){
          await page.locator('.inspector').screenshot({path:resolve(out,'screens',number+'.png')})
        }
        const [file]=await Promise.all([
          page.waitForEvent('download',{timeout:20000}),page.locator('.save').click(),
        ])
        assert.equal(file.suggestedFilename(),number+'-'+motion.id+'.glb')
        await file.saveAs(resolve(out,'glb',file.suggestedFilename()))
        assert.equal(await file.failure(),null)
        details.push({code:number,id:motion.id,t0,t1,markers:motion.markers.length,glb:file.suggestedFilename()})
        if(i<7)await page.locator('.next.nav').click()
      }
      await page.locator('dialog .close').click()
    }
    console.log(group,records.length,'moving cards,',details.length,'GLBs')
  }
  // Check specific translations where the combat dictionary has another meaning.
  const conflicts=new Set(['쓸기','물기','정비','페인트','교감'])
  const checked=[]
  for(const [index,m] of life.entries()){
    const seen=m.markers.filter(b=>conflicts.has(b.label))
    if(!seen.length)continue
    for(const lang of ['en','ja']){
      await page.goto(url+'?theme=life&lang='+lang+'&motion='+m.id)
      await page.locator('.beats button').first().waitFor()
      const labels=await page.locator('.beats button').allTextContents()
      assert.deepEqual(labels,m.markers.map(b=>terms[b.label][lang==='en'?0:1]))
      checked.push(code(index)+'/'+lang)
    }
  }
  await page.setViewportSize({width:390,height:844})
  for(const key of ['ko','en','ja']){
    await page.goto(url+'?theme=life&sort=code&lang='+key)
    await page.locator('.card canvas[data-drawn]').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await waitPaint()
    const mobile=await page.evaluate(()=>({
      overflow:document.documentElement.scrollWidth>innerWidth+1,
      clipped:Array.from(document.querySelectorAll('.card-title')).filter(e=>
        e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.textContent),
    }))
    assert.deepEqual(mobile,{overflow:false,clipped:[]},key+' mobile')
    await page.screenshot({path:resolve(out,'screens','mobile-'+key+'.png')})
  }
  assert.equal(records.length,64)
  if(save)assert.equal(details.length,64)
  assert.deepEqual(errors,[])
  writeFileSync(resolve(out,save?'cards.json':'previews.json'),JSON.stringify({html,checked,records,details,errors},null,2))
  console.log('Verified',records.length,'cards,',details.length,'downloads, 3 languages, 390px + 1140px')
} finally {
  if(errors.length)console.error(errors)
  await browser.close()
}
