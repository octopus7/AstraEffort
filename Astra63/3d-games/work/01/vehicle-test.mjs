import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,statSync,readdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {capture} from './capture.mjs'
const dir='review/round-'+(process.argv[2]||'current')
const mobile=process.argv[4]==='mobile'
const prefix=dir+(mobile?'/phone-':'/car-')+(process.argv[3]||'after')
mkdirSync(dir,{recursive:true})
const server=await serve(),report={utc:new Date().toISOString(),errors:[]}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const options=mobile?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1280,height:720}}
  report.context=options
  const p=await browser.newPage(options)
  const watch=p=>{
    p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
    p.on('pageerror',e=>report.errors.push(e.message))
  }
  watch(p)
  report.browser=browser.version()
  const root='../../public/games/01/'
  report.bytes=readdirSync(root).reduce((sum,f)=>sum+statSync(root+f).size,0)
  await p.addInitScript(()=>{
    let frame,t,draws,tris
    for(const method of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      const proto=WebGL2RenderingContext.prototype,original=proto[method]
      proto[method]=function(...args){
        draws++
        if(args[0]===this.TRIANGLES)tris+=args[method.includes('Elements')?1:2]/3*(method.includes('Instanced')?args.at(-1):1)
        return original.apply(this,args)
      }
    }
    window.requestAnimationFrame=fn=>{frame=fn;return 1}
    window.advance=n=>{
      if(!t){t=performance.now();frame(t)}
      for(let i=0;i<n;i++){
        draws=tris=0;t+=100;frame(t)
      }
      const read=id=>document.getElementById(id).textContent
      return {draws,tris,mode:document.body.dataset.mode,kph:read('kph'),t:read('elapsed'),paint:read('paintName')}
    }
  })
  await p.goto(server.url)
  await p.evaluate(()=>document.fonts.ready)
  const tick=n=>p.evaluate(n=>advance(n),n)
  const snap=async(name,n)=>{
    report[name]=await tick(n)
    await capture(p,dir,prefix.slice(dir.length+1)+'-'+name)
  }
  await tick(1);await p.keyboard.press('ArrowRight')
  await snap('side',1)
  await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp')
  await snap('start',2)
  await snap('rear',6)
  await tick(62)
  await p.keyboard.down('ArrowRight');await p.keyboard.down('Space')
  await snap('drift',5)
  assert.equal(report.drift.t,'00:04.042')
  await p.close()
  const q=await browser.newPage(options)
  watch(q)
  await q.goto(server.url)
  await q.waitForFunction(()=>document.getElementById('loading').hidden)
  report.buffer=await q.evaluate(()=>{
    const canvas=document.querySelector('canvas')
    return [canvas.width,canvas.height]
  })
  await q.keyboard.press('ArrowRight')
  await q.keyboard.press('Enter');await q.keyboard.down('ArrowUp')
  report.frames=await q.evaluate(()=>new Promise(resolve=>{
    let start=0,last=0
    const d=[]
    function sample(t){
      if(document.body.dataset.mode==='run'){
        if(!start)start=t
        if(last)d.push(t-last)
        last=t
        if(t-start>=5000){
          d.sort((a,b)=>a-b)
          const pct=q=>+d[Math.floor(q*(d.length-1))].toFixed(2)
          resolve({seconds:(t-start)/1000,frames:d.length,fps:+(d.length*1000/(t-start)).toFixed(2),medianMs:pct(.5),p95Ms:pct(.95),maxMs:pct(1),over34:d.filter(t=>t>34).length})
          return
        }
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }))
  console.log(report)
  assert.deepEqual(report.errors,[])
  writeFileSync(prefix+'.json',JSON.stringify(report,null,2))
}finally{await browser.close();server.close()}
