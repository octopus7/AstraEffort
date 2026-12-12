// Real touch input. Read the renderer's wind vectors and check the first audible gust while moving.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

function seeWind(){
  // Probe the values that actually reach WebGL without injecting controls into the published game.
  const gl=WebGL2RenderingContext.prototype,get=gl.getUniformLocation,set=gl.uniform1fv,names=new WeakSet()
  const log=window.lifts=[]
  gl.getUniformLocation=function(p,k){
    const loc=get.call(this,p,k)
    if(loc&&/^breeze(\[0\])?$/.test(k))names.add(loc)
    return loc
  }
  gl.uniform1fv=function(...args){
    if(names.has(args[0])&&window.walkTest?.playing){
      const {p,audio}=walkTest
      const channels=audio.zones.filter(s=>s.type==='silk')
      log.push({t:audio.ctx.currentTime,z:p.z,v:Array.from(args[1]),counts:channels.map(s=>s.serial)})
    }
    return set.apply(this,args)
  }
}
const {page,errors,close}=await openGame(true,{preview:process.argv.includes('--preview'),setup:p=>p.addInitScript(seeWind)})
const steps=[]
async function point(label){
  const item=await page.evaluate(()=>{
    const {playing,p,audio,travel}=walkTest
    return {p,travel,playing,muted:audio.muted,context:audio.ctx?.state||'none',steps:audio.count,
      lamps:audio.zones.filter(v=>v.type==='silk').map(v=>[v.serial,v.node.gain.value])}
  })
  steps.push({label,...item})
  return item
}
try{
  const cdp=await page.context().newCDPSession(page)
  const drag=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  await page.locator('#start').tap()
  const start=await point('entry')
  await drag('touchStart',{x:110,y:712,id:1})
  await drag('touchMove',{x:110,y:620,id:1})
  await page.waitForFunction(()=>walkTest.travel>4.16)
  await drag('touchEnd')
  await drag('touchStart',{x:282,y:531,id:2})
  await drag('touchMove',{x:289,y:384,id:2})
  await drag('touchEnd')
  await page.waitForTimeout(331)
  const look=await point('look up')
  if(process.argv.includes('--view'))console.log((await page.screenshot({type:'jpeg',quality:88})).toString('base64'))
  assert(look.p.pitch>.8&&look.p.z<12.1&&look.context==='running')
  await drag('touchStart',{x:101,y:709,id:3})
  await drag('touchMove',{x:101,y:623,id:3})
  await page.waitForFunction(()=>walkTest.travel>8.54)
  await drag('touchEnd')
  await page.waitForFunction(()=>walkTest.audio.zones.filter(v=>v.type==='silk').every(v=>v.serial>0),null,{timeout:7700})
  await page.waitForTimeout(676)
  const closeUp=await point('below')
  const actual=await page.evaluate(()=>window.lifts)
  const sum={frames:actual.length,channels:[]}
  for(let i=0;i<3;i++){
    const v=actual.map(s=>s.v[i])
    const gust=actual.find(s=>s.v[i]>.49)
    const sounds=actual.filter((r,j)=>j&&r.counts[i]>actual[j-1].counts[i]).map(r=>({time:r.t,z:r.z,lift:r.v[i]}))
    sum.channels.push({min:Math.min(...v),max:Math.max(...v),first:gust?.t,sounds})
    assert(Math.max(...v)>.80&&Math.min(...v)<.05)
    if(i<2)assert(sounds.length&&sounds.every(s=>s.lift>.49))
  }
  await page.locator('#sound').tap()
  await page.locator('#pause').tap()
  const pause=await point('paused')
  assert(pause.muted&&!pause.playing&&pause.steps>=8)
  await page.reload()
  await page.waitForFunction(()=>window.walkTest&&walkTest.frame>3)
  const loaded=await point('reloaded')
  assert(loaded.muted&&!loaded.playing&&loaded.context==='none')
  assert(Math.hypot(loaded.p.x-closeUp.p.x,loaded.p.z-closeUp.p.z)<.004)
  await page.locator('#start').tap()
  await page.locator('#sound').tap()
  await page.waitForFunction(()=>walkTest.audio.zones.filter(v=>v.type==='silk').every(v=>v.serial>0),null,{timeout:7700})
  const on=await point('resume')
  assert(on.playing&&!on.muted&&on.context==='running')
  assert.deepEqual(errors,[])
  const result={viewport:[390,844],steps,sum,errors}
  console.log(JSON.stringify(result))
  if(process.argv.includes('--save')){
    const dir='survey/'+process.argv[2]
    await mkdir(dir)
    await writeFile(dir+'/checks.json',JSON.stringify(result,null,2),{flag:'wx'})
  }
}finally{await close()}
