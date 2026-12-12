// Use the delivered game, Chrome key events and a controllable RAF gap.
import {serve} from './server.mjs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
const dir='review/round-'+(process.argv[3]||'035')+'/',tag=process.argv[2]||'after'
const report={utc:new Date().toISOString(),browser:browser.version(),samples:[],errors:[]}
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
 await p.addInitScript(()=>{
   let f,t
   window.requestAnimationFrame=fn=>{f=fn;return 1}
   window.advance=(gap,n)=>{
     // Align the initial fractional tick in both test and reference.
     if(!t){t=100000;f(t)}
     while(n--){t+=gap;f(t)}
     return {state:document.body.dataset.mode,time:document.querySelector('#elapsed').textContent,
       kph:document.querySelector('#kph').textContent,dist:document.querySelector('#dist').textContent}
   }
 })
 await p.goto(server.url)
 const step=(gap,n=1)=>p.evaluate(([ms,n])=>advance(ms,n),[gap,n])
 const key=k=>p.keyboard.press(k)
 await step(0)
 await key('Enter');await p.keyboard.down('ArrowUp')
 await step(100,70)
 const initial=await step(0)
 for(const [kind,pauseTicks,gap] of [['normal',7,0],['noCallback',0,30000],['fraction',1,0],['blur',0,60000]]){
   const before=await step(0)
   let paused
   if(tag!=='reference'){
     if(kind==='blur')await p.evaluate(()=>dispatchEvent(new Event('blur')))
     else await key('Escape')
     paused=await step(kind==='fraction'?7:100,pauseTicks)
     assert.equal(paused.state,'pause')
     await key('Escape');await p.keyboard.up('ArrowUp');await p.keyboard.down('ArrowUp')
   }
   const resume=await step(tag==='reference'?0:gap),next=await step(9)
   const stamp=a=>Number(a.time.slice(3))
   report.samples.push({kind,before,paused,resume,next,delta:Math.round((stamp(resume)-stamp(before))*1000),nextDelta:Math.round((stamp(next)-stamp(resume))*1000)})
 }
 await key('KeyR')
 const reset=await step(0)
 report.initial=initial;report.reset=reset
 assert.equal(reset.state,'count')
 assert.equal(reset.time,'00:00.000')
 console.log(report.samples.map(v=>[v.kind,v.delta,v.nextDelta]),report.errors)
 writeFileSync(dir+'freeze-'+tag+'.json',JSON.stringify(report,null,2),{flag:'wx'})
 assert.deepEqual(report.errors,[])
 if(tag!=='before')for(const row of report.samples){
   assert.deepEqual(row.resume,row.before)
   assert(row.nextDelta>=8&&row.nextDelta<=9)
 }
 if(tag==='aligned'){
   const {readFileSync}=await import('node:fs')
   const reference=JSON.parse(readFileSync(dir+'freeze-reference.json','utf8'))
   const sequence=r=>r.samples.map(({before,resume,next})=>[before,resume,next])
   assert.deepEqual(sequence(report),sequence(reference))
 }
}finally{await browser.close();server.close()}
