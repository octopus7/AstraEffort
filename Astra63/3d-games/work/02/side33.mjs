// Reach the edge using the same key inputs on the public build or a local
// in-memory draft. Only the before/after modes persist the chosen frame.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode='look',levels='34',position='d',picks='17',size='1280x720']=process.argv.slice(2)
const draft=mode==='draft',preview=draft||mode==='look'
const [width,height]=size.split('x').map(Number)
const chosen=picks.split(',').map(Number)
const out=process.argv.includes('--forest')?'evidence/round35':'evidence/round33'
if(!preview)mkdirSync(out,{recursive:true})
const script=draft?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2020',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const {browser,page,close,errors}=await open({width,height})
const report={mode,version:browser.version(),time:new Date().toISOString(),width,height,sha256:createHash('sha256').update(script).digest('hex'),errors,samples:[]}
try{
  if(draft){
    await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(script),contentType:'text/javascript'}))
    await page.reload()
  }
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  await page.evaluate(()=>document.fonts.ready)
  const t=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:t});await page.clock.pauseAt(new Date(+t+1000))
  await page.evaluate(()=>{
    const g=WebGL2RenderingContext.prototype
    window.draws=window.triangles=0
    for(const fn of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const send=g[fn]
      g[fn]=function(...a){
        window.draws++
        if(a[0]===4)window.triangles+=(fn.includes('Elements')?a[1]:a[2])*(fn.includes('Instanced')?a.at(-1):1)/3
        return send.apply(this,a)
      }
    }
    const ctx=document.querySelector('#overlay').getContext('2d'),draw=ctx.fillText,reset=ctx.clearRect
    ctx.clearRect=function(){window.labels=[];return reset.apply(this,arguments)}
    ctx.fillText=function(txt){labels.push(String(txt));return draw.apply(this,arguments)}
  })
  const key=page.keyboard,wait=n=>page.clock.fastForward(n)
  for(const map of levels){
    const name=map==='3'?'viridia':'hiveworld'
    for(const side of position){
      await page.locator('#missions').click()
      await page.locator('.mission').nth(+map-1).click()
      await wait(17);await wait(17)
      await key.down(side)
      if(side==='w')await key.down('d')
      for(let i=1;i<=Math.max(...chosen);i++){
        if(i===17)await key.press('f')
        if(i===21&&side!=='w')await key.down('w')
        if(i===26)await key.down('f')
        if(chosen.includes(i))await page.evaluate(()=>window.draws=window.triangles=0)
        await wait(65)
        if(!chosen.includes(i))continue
        const row={map:name,step:i,key:side,...await page.evaluate(()=>({draws,triangles,labels}))}
        assert(row.labels.includes(name.toUpperCase()))
        if(preview){
          console.log(name,side,i,row.draws,Math.round(row.triangles))
          console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:88})).toString('base64'))
        }else{
          row.image=out+'/'+mode+'-'+name+'-'+side+'-'+i+'.png'
          writeFileSync(row.image,await page.screenshot(),{flag:'wx'})
          console.log(row)
        }
        report.samples.push(row)
      }
      for(const k of ['a','d','w','f'])await key.up(k)
      await key.press('p')
      const stats=()=>page.locator('.situation strong').allInnerTexts()
      const paused=await stats()
      await page.locator('[data-go=resume]').click()
      await wait(17)
      await key.press('p')
      assert.deepEqual(await stats(),paused)
      await page.locator('[data-go=retry]').click();await wait(17);await wait(17)
      await key.press('p')
      const row=report.samples.at(-1)
      row.paused=paused
      row.retry=await stats()
      assert.deepEqual(row.retry.slice(-2),['100','28'])
      await page.locator('[data-go=home]').click()
    }
  }
  assert.deepEqual(errors,[])
  if(!preview)writeFileSync(out+'/'+mode+'-side.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}finally{await close()}
