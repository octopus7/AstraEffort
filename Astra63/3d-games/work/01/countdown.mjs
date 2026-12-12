import {serve} from './server.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const server=await serve(),b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
const output=[]
try{
  for(const delay of [0,0,1000,0]){
    const p=await b.newPage({viewport:{width:1280,height:720}})
    await p.addInitScript(()=>{
      const h=window.trace={frames:[],input:[],long:[],audio:[]}
      new PerformanceObserver(entries=>entries.getEntries().forEach(t=>h.long.push([Math.round(t.startTime),Math.round(t.duration)]))).observe({type:'longtask',buffered:true})
      const raf=window.requestAnimationFrame
      window.requestAnimationFrame=fn=>raf.call(window,t=>{
        const start=performance.now()
        fn(t)
        h.frames.push([+t.toFixed(2),+start.toFixed(2),+(performance.now()-start).toFixed(2),document.body.dataset.mode])
      })
      window.addEventListener('keydown',e=>{h.input.push([e.code,performance.now()]);queueMicrotask(()=>h.input.push([e.code,performance.now()]))},true)
      window.AudioContext=class extends AudioContext{
        constructor(...args){h.audio.push(performance.now());super(...args);h.audio.push(performance.now())}
      }
    })
    await p.goto(server.url)
    await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:8})
    if(delay)await p.waitForTimeout(delay)
    await p.keyboard.press('Enter')
    await p.keyboard.down('KeyW')
    await p.waitForFunction(()=>document.body.dataset.mode==='run',null,{polling:40})
    const d=await p.evaluate(()=>window.trace)
    const frames=d.frames.filter(f=>f[3]==='count')
    const slow=frames.slice(1).flatMap((f,i)=>f[0]-frames[i][0]>33.8?[[i,frames[i],f]]:[])
    const peak=Math.max(...frames.map(f=>f[2]))
    const row={delay,peak,count:frames.length,slow,input:d.input,audio:d.audio,long:d.long,first:frames.slice(0,4)}
    console.log(JSON.stringify(row))
    output.push(row)
    await p.close()
  }
  assert.equal(output.length,4)
  writeFileSync(dir+'/countdown-'+(process.argv[3]||'timing')+'.json',JSON.stringify(output,null,2))
}finally{await b.close();server.close()}
