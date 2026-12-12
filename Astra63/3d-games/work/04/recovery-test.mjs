// A local stand-in for a containing arcade page. The public game is unmodified.
// Faults apply only to the first embedded navigation. Retrying must reload the child alone.
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const [name,...flags]=process.argv.slice(2)
const dir='survey/'+name
await mkdir(dir)
const preview=flags.includes('--preview')
const cases=['type','noGL','art','bundle','parse','exception']
const hosts=[],results=[]
let active='type',fault=true
const {page,errors,close}=await openGame(true,{preview,auto:false,setup:async page=>{
  await page.route('**/games/04/?inspect',async route=>{
    hosts.push(route.request().url())
    await route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><iframe name="game" style="border:0;position:fixed;inset:0;width:100%;height:100%" src="./index.html?inspect&type"></iframe>'})
  })
  await page.addInitScript(()=>{
    if(self===top)return
    const k=location.search.split('&').at(-1)
    if(sessionStorage.getItem(k))return
    sessionStorage.setItem(k,'faulted')
    if(k==='type'){
      WebGL2RenderingContext.prototype.getInternalformatParameter=()=>{throw new TypeError('startup test')}
    }else if(k==='noGL'||k==='exception'){
      const api=HTMLCanvasElement.prototype,original=api.getContext
      api.getContext=function(kind,...args){
        if(kind==='webgl2'){
          if(k==='exception')throw new TypeError('temporary context request error')
          return null
        }
        return original.call(this,kind,...args)
      }
    }
  })
  await page.route('**/lights.webp',route=>active==='art'&&fault?route.fulfill({status:503,body:''}):route.continue())
  await page.route('**/walk.js',async route=>{
    if(fault&&active==='bundle')return route.fulfill({status:503,body:''})
    if(fault&&active==='parse')return route.fulfill({contentType:'text/javascript',body:'const =;'})
    return route.continue()
  })
}})
page.setDefaultTimeout(11000)
const game=page.frame({name:'game'})
assert(game)
const snap=file=>flags.includes('--no-images')?undefined:page.screenshot({path:dir+'/'+file+'.png'})
const status=()=>game.evaluate(()=>{
  const get=id=>document.getElementById(id)
  const visible=id=>get(id).getBoundingClientRect().height>0&&getComputedStyle(get(id)).visibility!=='hidden'
  const r=get('retry').getBoundingClientRect()
  return {path:location.pathname+location.search,title:get('reason').innerText,hint:get('hint').innerText,
    failed:document.body.classList.contains('failed'),start:visible('start'),tips:visible('tips')||visible('mobile'),
    retry:visible('retry'),inBounds:r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth,playing:!!window.walkTest?.playing}
})
const position=()=>game.evaluate(()=>{
  const {p,travel,playing,audio,frame}=walkTest
  return {p,travel,playing,steps:audio.count,ctx:audio.ctx.state,frame}
})
const prepare=()=>game.waitForFunction(()=>window.walkTest&&walkTest.frame>=3&&!document.getElementById('start').disabled)
const begin=async()=>{
  await game.locator('#start').tap()
  await game.waitForFunction(()=>walkTest.playing&&walkTest.audio.ctx.state==='running')
}
const session=await page.context().newCDPSession(page)
const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
async function walk(d){
  const first=await position()
  await touch('touchStart',[{x:110,y:646,id:14}])
  await touch('touchMove',[{x:110,y:563,id:14}])
  await game.waitForFunction(d=>walkTest.travel>=d,first.travel+d)
  await touch('touchEnd',[])
  await page.waitForTimeout(183)
  const moved=await position()
  assert(moved.travel>first.travel&&moved.steps>first.steps&&moved.playing)
  return moved
}
let marker=0
try{
  for(const mode of cases){
    active=mode;fault=true
    if(mode!==cases[0])await game.goto(new URL('index.html?inspect&'+active,page.url()).href)
    await game.locator('#retry').waitFor({state:'visible'})
    const issue=await status()
    console.log(mode,issue.title,issue.hint)
    assert(issue.failed&&issue.retry&&issue.inBounds&&!issue.start&&!issue.playing&&!issue.tips)
    assert.equal(/WebGL 2/i.test(issue.title+issue.hint),mode==='noGL')
    if(mode==='art')assert.match(issue.title,/art/i)
    await page.keyboard.press('w')
    assert.equal((await status()).playing,false)
    await snap(mode)
    if(mode==='type'||mode==='noGL'){
      await page.setViewportSize({width:568,height:320})
      const short=await status()
      assert(short.inBounds&&short.retry)
      await snap(mode+'-short')
      await page.setViewportSize({width:390,height:844})
    }
    const injected=errors.slice(marker)
    marker=errors.length
    fault=false
    await game.locator('#retry').tap()
    await prepare()
    const ready=await status()
    assert(ready.start&&!ready.retry&&!ready.failed&&ready.path===issue.path)
    await begin()
    const requests=await game.evaluate(()=>performance.getEntriesByType('resource').map(e=>({name:e.name,bytes:e.transferSize})))
    assert.equal(requests.filter(r=>r.name.endsWith('/lights.webp')).length,1)
    const moved=await walk(1.19)
    if(mode==='type')await snap('returned')
    assert.deepEqual(errors.slice(marker),[])
    assert.equal(hosts.length,1)
    results.push({mode,issue,injected,ready,moved,requests})
    console.log('recovered',moved.travel,moved.ctx)
  }
  const before=await position()
  await game.evaluate(()=>{
    const c=document.getElementById('view')
    window.graphics=c.getContext('webgl2').getExtension('WEBGL_lose_context')
    graphics.loseContext()
  })
  await game.locator('#retry').waitFor({state:'visible'})
  await game.waitForFunction(()=>walkTest.audio.ctx.state==='suspended')
  const paused=await position(),interruption=await status()
  assert(!paused.playing&&paused.travel===before.travel&&!interruption.title.includes('WebGL 2'))
  await page.waitForTimeout(332)
  await snap('interrupted')
  await game.evaluate(()=>graphics.restoreContext())
  await prepare()
  const resume=await position()
  assert(!resume.playing&&resume.travel===before.travel)
  assert.deepEqual(resume.p,paused.p)
  await snap('restored')
  await begin()
  const after=await walk(1.12)
  await snap('moving')
  const extra=errors.slice(marker)
  console.log({before,paused,resume,after,extra})
  await writeFile(dir+'/report.json',JSON.stringify({preview,hosts,results,before,paused,interruption,resume,after,extra},null,2))
  assert.deepEqual(extra,[])
  assert.equal(hosts.length,1)
}finally{await close()}
