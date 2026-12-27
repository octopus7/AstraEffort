// Actual WebGL gallery cards from the portable build, captured by code range.
// The original release screenshots remain available alongside this edition.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

mkdirSync('Screenshots',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const base=pathToFileURL(resolve('dist/index.html')).href
const code=i=>'W'+String(i+1).padStart(3,'0')
try{
  const p=await browser.newPage({locale:'ko-KR',viewport:{width:1220,height:3340},reducedMotion:'reduce'})
  await p.goto(base+'?theme=modern&group=military&shared=1&original=1&sort=code')
  await p.locator('.card canvas[data-drawn]').first().waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const codes=await p.locator('.card .code').allTextContents()
  assert.deepEqual(codes,Array.from({length:160},(_,i)=>code(i)))
  async function sheet(name,size) {
    await p.waitForFunction(n=>{
      const visible=Array.from(document.querySelectorAll('.card')).filter(c=>c.offsetHeight)
      return visible.length===n&&visible.every(c=>c.querySelector('canvas[data-drawn]'))
    },size,{timeout:20000})
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const {height,cols}=await p.evaluate(()=>{
      const grid=document.querySelector('.grid')
      return {height:Math.ceil(grid.getBoundingClientRect().bottom),cols:getComputedStyle(grid).gridTemplateColumns.split(' ').length}
    })
    assert.equal(cols,4)
    assert.ok(height<=3340)
    await p.screenshot({path:'Screenshots/'+name+'.png',clip:{x:0,y:0,width:1220,height}})
    console.log({name,height,cols,cards:size})
  }
  const slice=async start=>p.locator('.card').evaluateAll((cards,start)=>{
    cards.forEach((card,i)=>{card.style.display=i<start||i>=start+32?'none':''})
  },start)
  for(let start=0;start<codes.length;start+=32){
    await slice(start)
    await sheet('modern-'+code(start)+'-'+code(start+31),32)
  }
  await p.goto(base+'?group=duo&original=1&sort=code')
  await p.locator('.card canvas[data-drawn]').first().waitFor()
  await p.evaluate(()=>document.fonts.ready)
  await sheet('modern-duo-v1.2',34)
  await p.goto(base+'?theme=fantasy&shared=1&original=1&q=fantasy')
  await p.locator('.card canvas[data-drawn]').first().waitFor()
  await p.evaluate(()=>document.fonts.ready)
  await slice(0)
  await sheet('fantasy-schools-v1.2',32)
} finally {await browser.close()}
