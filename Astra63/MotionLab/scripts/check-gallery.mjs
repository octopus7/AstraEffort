// Render every card in a real browser. Exercise observer culling, pool reuse
// and the shared timeline, rather than sampling hidden WebGL scenes directly.
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve('.qa','cards')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const p=await browser.newPage({locale:'ko-KR',viewport:{width:1440,height:995},reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,240))})
  await p.goto(pathToFileURL(resolve('dist/index.html')).href+'?theme=all&sort=code')
  await p.locator('.card canvas[data-drawn]').first().waitFor({timeout:15000})
  await p.evaluate(()=>document.fonts.ready)
  const total=await p.locator('.card').count()
  assert.equal(total,576)
  const records=[]
  const cols=await p.evaluate(()=>getComputedStyle(document.querySelector('.grid')).gridTemplateColumns.split(' ').length)
  for(let i=0;i<total;i+=cols*3){
    const cards=await p.evaluate(async([index,count])=>{
      const frame=()=>new Promise(requestAnimationFrame)
      const items=Array.from(document.querySelectorAll('.card')).slice(index,index+count)
      window.scrollTo(0,items[0].getBoundingClientRect().top+scrollY-16)
      for(let i=0;i<4;i++)await frame()
      function record(el){
        const canvas=el.querySelector('canvas')
        const miniature=document.createElement('canvas')
        miniature.width=64;miniature.height=50
        const ctx=miniature.getContext('2d')
        ctx.drawImage(canvas,0,0,64,50)
        const data=ctx.getImageData(0,0,64,50).data
        let upper=0,max=0
        for(let i=0;i<data.length;i+=4){
          max=Math.max(max,data[i],data[i+1],data[i+2])
          if(i<64*4*33&&data[i+3]>180) upper++
        }
        return {code:el.querySelector('.code').textContent,title:el.querySelector('.card-title').textContent,
          upper,max,drawn:canvas.dataset.drawn==='yes',width:canvas.width,height:canvas.height,
          clipped:el.querySelector('.card-title').scrollWidth>el.querySelector('.card-title').clientWidth+1}
      }
      return items.map(record)
    },[i,cols*3])
    records.push(...cards)
    await p.screenshot({path:resolve(out,cards[0].code+'.png')})
  }
  const blank=records.filter(r=>!r.drawn||r.max<90||r.width<40||r.height<40)
  const crops=records.filter(r=>r.clipped).map(r=>r.code)
  const changes=await p.evaluate(async()=>{
    document.querySelector('.compare-toggle').click()
    const frame=()=>new Promise(requestAnimationFrame)
    await frame()
    const range=document.querySelector('.compare-time input')
    const cards=Array.from(document.querySelectorAll('.card'))
    const cols=getComputedStyle(document.querySelector('.grid')).gridTemplateColumns.split(' ').length
    const changed=[]
    function seek(t){
      range.value=t
      range.dispatchEvent(new Event('input',{bubbles:true}))
    }
    function fingerprints(items){
      const scratch=document.createElement('canvas')
      scratch.width=64;scratch.height=52
      const ctx=scratch.getContext('2d')
      return items.map(el=>{
        ctx.clearRect(0,0,64,52)
        ctx.drawImage(el.querySelector('canvas'),0,0,64,52)
        return scratch.toDataURL()
      })
    }
    for(let n=0;n<cards.length;n+=cols*2){
      const items=cards.slice(n,n+cols*2)
      scrollTo(0,items[0].getBoundingClientRect().top+scrollY-85)
      await frame();await frame();await frame()
      seek(.123);await frame();await frame()
      const first=fingerprints(items)
      seek(.596);await frame();await frame()
      const last=fingerprints(items)
      changed.push(...items.map((el,i)=>[el.querySelector('.code').textContent,first[i]!==last[i]]))
    }
    return changed
  })
  const staticTiles=changes.filter(([,changed])=>!changed)
  console.log({total,cols,drawn:records.filter(r=>r.drawn).length,blank,crops,staticTiles,errors})
  writeFileSync(resolve(out,'results.json'),JSON.stringify({records,staticTiles,errors},null,2))
  assert.ok(total>0)
  assert.equal(total,new Set(records.map(r=>r.code)).size)
  assert.deepEqual(blank,[])
  assert.deepEqual(crops,[])
  assert.deepEqual(staticTiles,[])
  assert.deepEqual(errors,[])
} finally {await browser.close()}
