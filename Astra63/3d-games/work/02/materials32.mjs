// Same map, view and first shot on both versions, one step after camera recoil.
// Preview samples only go to stdout. Save one raw PNG per changed environment.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const [mode='preview',levels='34',size='1280x720']=process.argv.slice(2)
const preview=mode==='preview',out='evidence/round32/materials'
assert(['preview','before','after'].includes(mode))
const [width,height]=size.split('x').map(Number),touch=width!==1280
const bundle=preview?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2020',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const digest=data=>createHash('sha256').update(data).digest('hex')
const rgb=b=>execFileSync('magick',['png:-','-alpha','off','-depth','8','rgb:-'],{input:b,maxBuffer:8000000})
if(!preview)mkdirSync(out,{recursive:true})
const {browser,page,close,errors}=await open({width,height,touch})
const log={mode,width,height,chrome:browser.version(),time:new Date().toISOString(),sha256:digest(bundle),errors,frames:[]}
try{
  if(preview){
    await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(bundle),contentType:'text/javascript'}))
    await page.reload()
  }
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  await page.evaluate(()=>document.fonts.ready)
  const date=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:date});await page.clock.pauseAt(new Date(+date+1000))
  const tick=async(n,ms=65)=>{for(let j=0;j<n;j++)await page.clock.fastForward(ms)}
  const press=locator=>locator[touch?'tap':'click']({timeout:4000})
  await page.evaluate(()=>{
    window.calls=0
    const p=WebGL2RenderingContext.prototype
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const draw=p[name]
      p[name]=function(...args){window.calls++;return draw.apply(this,args)}
    }
  })
  for(const s of levels){
    const tag=['EARTH','MOON','VIRIDIA','HIVEWORLD','COLONY'][+s-1]
    await press(page.locator('#missions'))
    await press(page.locator('.mission').nth(+s-1))
    await tick(2,17);await tick(14)
    if(touch)await press(page.locator('#fire'))
    else await page.keyboard.press('f')
    await tick(1,33)
    await page.evaluate(()=>window.calls=0)
    await tick(1,24)
    assert(await page.locator('.playing').count())
    const row={map:tag,calls:await page.evaluate(()=>window.calls)}
    if(preview){
      const shot=await page.screenshot({type:'jpeg',quality:86})
      console.log('jpeg='+shot.toString('base64'))
    }else{
      const png=await page.screenshot()
      const ref=out+'/before-'+tag.toLowerCase()+'.png'
      row.reference=ref
      const b=rgb(png),a=mode==='before'?b:rgb(readFileSync(ref))
      assert.equal(a.length,b.length)
      let n=0,delta=0,diff=0,light=0,dark=0
      for(let y=Math.round(height*.599);y<Math.round(height*.81);y++)for(let x=Math.round(width*.405);x<Math.round(width*.98);x++){
        const i=(y*width+x)*3
        const dr=b[i]-a[i],dg=b[i+1]-a[i+1],db=b[i+2]-a[i+2]
        const d=Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db))
        const v=.213*dr+.715*dg+.072*db
        n++;delta+=d
        if(d>=16)diff++
        if(v>=24)light++
        if(v<=-24)dark++
      }
      row.sample={n,diff,light,dark,meanPeak:+(delta/n).toFixed(2)}
      if(!touch){
        row.image=out+'/'+mode+'-'+tag.toLowerCase()+'.png'
        writeFileSync(row.image,png,{flag:'wx'})
      }
      console.log(row)
    }
    if(touch)await press(page.locator('#pausegame'));else await page.keyboard.press('p')
    const stats=()=>page.locator('.situation strong').allInnerTexts()
    row.paused=await stats()
    assert.equal(row.paused.at(-1),'27')
    await press(page.locator('[data-go=resume]'));await tick(2,33)
    if(touch)await press(page.locator('#pausegame'));else await page.keyboard.press('p')
    assert.deepEqual(await stats(),row.paused)
    await press(page.locator('[data-go=retry]'));await tick(5,17)
    if(touch)await press(page.locator('#pausegame'));else await page.keyboard.press('p')
    row.reset=await stats()
    assert.deepEqual(row.reset,[...row.paused.slice(0,-1),'28'])
    await press(page.locator('[data-go=home]'))
    log.frames.push(row)
  }
  assert.deepEqual(errors,[])
  if(mode==='after'&&!touch){
    const before=JSON.parse(readFileSync(out+'/before-1280.json'))
    for(const [i,f] of log.frames.entries())assert(f.calls<=before.frames[i].calls)
    assert.deepEqual(log.frames.map(f=>f.paused),before.frames.map(f=>f.paused))
  }
  if(!preview)writeFileSync(out+'/'+mode+'-'+width+'.json',JSON.stringify(log,null,2)+'\n',{flag:'wx'})
}finally{await close()}
