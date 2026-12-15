import {openGame,status} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.cache'
fs.mkdirSync(folder,{recursive:true})
const quality=process.argv[4]
const {page:p,close,errors,requests}=await openGame({w:1920,h:1080,path:process.argv[3]||'dist',
  init:quality?'localStorage.setItem("mc-quality",'+JSON.stringify(quality)+')':undefined})
try{
 await p.waitForFunction(()=>mercy.frames.length>=12)
 const metrics=await p.evaluate(()=>{
  const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
  const files=entries.map(e=>({url:e.name.split('/').pop(),bytes:e.transferSize,at:e.responseEnd}))
  const until=t=>files.filter(f=>f.at<=t).reduce((n,f)=>n+f.bytes,0)
  return {ready:mercy.ready,first:until(mercy.ready),all:until(Infinity),downloadAt:window.downloadAt||0,initialFrames:mercy.frames.slice(0,12),files}
 })
 await p.keyboard.press('e');await p.keyboard.press('Escape')
 await p.waitForTimeout(650)
 await p.evaluate(()=>mercy.resetFrames())
 await p.keyboard.down('a');await p.waitForTimeout(413)
 await p.keyboard.up('a')
 await p.keyboard.down('w');await p.waitForTimeout(3800)
 await p.keyboard.down('Shift');await p.waitForTimeout(5200)
 await p.keyboard.up('Shift');await p.keyboard.up('w')
 const frames=await p.evaluate(()=>mercy.frames)
 assert.ok(frames.length>=30 && frames.every(f=>Number.isFinite(f)&&f>0),'Expected valid frame times during the ride')
 const values=frames.slice().sort((a,b)=>a-b)
 const q=f=>+values[Math.floor(f*(values.length-1))].toFixed(2)
 const stats={median:q(.5),p95:q(.95),max:q(1),fps:1000*frames.length/frames.reduce((a,b)=>a+b),count:frames.length}
 const output={stats,metrics,version:p.context().browser().version(),end:await status(p),errors,requests,frames}
 console.log(stats,{timeToPlay:metrics.ready-metrics.downloadAt,transfer:metrics.first,path:output.end.s.travel,renderer:output.end.pipeline,errors})
 fs.writeFileSync(folder+'/bench.json',JSON.stringify(output,null,2))
 assert.deepEqual(errors,[])
 assert.ok(output.end.s.travel>1 && output.end.triangles>10000)
 if(quality)assert.equal(output.end.quality,quality)
}finally{await close()}
