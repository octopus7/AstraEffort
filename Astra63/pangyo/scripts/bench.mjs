import {openGame} from './browser.mjs'
import fs from 'node:fs'
const runs=[],mode=process.argv[2]||'auto'
if(!['auto','high','ultra','low'].includes(mode))throw Error('Expected auto, high, ultra or low')
const output=mode==='auto'?'.cache/perf.json':'.cache/perf-'+mode+'.json'
await openGame(async(p,ready)=>{
 await p.evaluate(mode=>localStorage.setItem('pangyo.bus.1.prefs',JSON.stringify({quality:mode})),mode)
 const session=await p.context().newCDPSession(p)
 await session.send('Network.enable')
 await session.send('Network.setCacheDisabled',{cacheDisabled:true})
 for(let run=0;run<3;run++){
  await p.reload({waitUntil:'networkidle'})
  await p.click('#explore')
  await ready()
  await p.keyboard.down('w')
  await p.waitForTimeout(1000)
  await p.evaluate(()=>{pangyo.frames.length=0})
  await p.waitForTimeout(5000)
  await p.keyboard.up('w')
  const report=await p.evaluate(()=>{
   const elapsed=pangyo.frames.slice().sort((a,b)=>a-b),n=elapsed.length
   const entries=['navigation','resource'].flatMap(type=>performance.getEntriesByType(type))
   return {browser:navigator.userAgent,...pangyo.stats(),boot:Math.round(pangyo.boot),
    transfer:entries.reduce((bytes,r)=>bytes+r.transferSize,0),heap:performance.memory?.usedJSHeapSize,
    fps:+(1000*n/elapsed.reduce((n,v)=>n+v,0)).toFixed(2),p95:+elapsed[Math.ceil(n*.95)-1].toFixed(2),max:+elapsed.at(-1).toFixed(2)}
  })
  runs.push(report);console.log('run',run+1,report)
 }
 fs.writeFileSync(output,JSON.stringify(runs,null,2))
},1920,1080)
