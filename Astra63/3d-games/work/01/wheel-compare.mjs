// Use the original Chromium screenshots without resampling or colour edits.
import {pixels} from './png-reader.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
const dir='review/round-035/',report={utc:new Date().toISOString(),before:'034',after:'035'}
const scenes={
  'car-after-start':{front:[615,438,640,505],innerArch:[780,537,818,565],
    rear:[782,565,821,657],contact:[786,663,836,686],deck:[948,489,1064,511],road:[339,400,514,531]},
  'pace-ghost-4':{rearTurn:[655,525,687,591],frontTurn:[744,465,759,502],rearGlass:[548,437,601,446]}
}
// A second pair uses a fixed first callback and toggles only the wheel
// lighting block in the test context. Both frames stay in memory.
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const held=[]
try{
  for(const disabled of [true,false]){
    const p=await browser.newPage({viewport:{width:1280,height:720}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
    await p.addInitScript(disable=>{
      let t=100000,f
      window.requestAnimationFrame=fn=>{f=fn;return 1}
      window.tick=n=>{while(n--){t+=100;f(t)}}
      const gl=WebGL2RenderingContext.prototype,set=gl.shaderSource
      window.intercepts=0
      if(disable)gl.shaderSource=function(s,src){
        if(src.includes('#ifdef WHEEL_ARCH'))intercepts++
        set.call(this,s,src.replaceAll('#ifdef WHEEL_ARCH','#if 0'))
      }
    },disabled)
    await p.goto(server.url)
    await p.evaluate(()=>document.fonts.ready)
    await p.evaluate(()=>tick(2));await p.keyboard.press('ArrowRight');await p.evaluate(()=>tick(1))
    await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp');await p.evaluate(()=>tick(2))
    const count=await p.evaluate(()=>window.intercepts)
    if(disabled){assert(count>0);report.controlShaders=count}
    else assert.equal(count,0)
    held.push(pixels(await p.screenshot()))
    assert.deepEqual(errors,[])
    await p.close()
  }
}finally{server.close();await browser.close()}
scenes.fixed=scenes['car-after-start']
for(const [scene,regions] of Object.entries(scenes)){
  const [a,b]=scene==='fixed'?held:[report.before,report.after].map(n=>pixels('review/round-'+n+'/'+scene+'.png'))
  const out=report[scene]={}
  for(const [name,rect] of Object.entries(regions)){
    const [x0,y0,x1,y1]=rect
    const luma=(p,i)=>.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
    let before=0,after=0,changed=0,peak=0,count=0
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const i=(x+y*1280)*3
      const d=Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])))
      if(d>=3)changed++
      peak=Math.max(peak,d)
      before+=luma(a,i);after+=luma(b,i);count++
    }
    out[name]={rect,count,before:before/count,after:after/count,peak,changed}
    console.log(name,count,(before/count).toFixed(2),(after/count).toFixed(2),peak,changed)
  }
}
const start=report.fixed
assert(start.front.changed>50&&start.rear.changed>50&&start.contact.changed>50)
assert(start.deck.changed<20&&start.road.changed<20&&report['car-after-start'].road.changed<20)
assert(report['pace-ghost-4'].rearTurn.changed>50)
const a=pixels(dir+'race-251.png'),b=pixels(dir+'ray-resumed.png')
report.pause={equal:a.equals(b)}
console.log(report.pause)
writeFileSync(dir+'wheel-pixels.json',JSON.stringify(report,null,2),{flag:'wx'})
