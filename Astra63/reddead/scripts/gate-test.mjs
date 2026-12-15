import { chromium } from 'playwright-core'
import {preview} from 'vite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.cache'
const server=await preview({preview:{port:0,host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const requests=[],errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{
   if(!r.ok())errors.push(r.url())
   // GLTFLoader decodes embedded WebP maps via local blob URLs. The GLB's
   // transfer already includes those bytes, so count only network responses.
   const {protocol,pathname}=new URL(r.url())
   if(protocol==='http:'||protocol==='https:')requests.push(pathname.slice(1)||'index.html')
 })
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?measure'
 await p.goto(url)
 await p.waitForTimeout(2000)
 const prior=requests.slice()
 const label=await p.locator('#progressNote').innerText()
 const actual=fs.readdirSync('dist',{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>!prior.includes(f)&&fs.statSync('dist/'+f).isFile()).reduce((a,f)=>a+fs.statSync('dist/'+f).size,0)
 console.log(prior,label,actual)
 assert.equal(prior.length,4)
 assert.ok(prior.every(f=>['index.html','prairie.jpg'].includes(f)||f.startsWith('assets/index-')))
 assert.ok(label.includes((actual/1048576).toFixed(2)))
 await p.screenshot({path:folder+'/entry.jpg',quality:94})
 await p.setViewportSize({width:390,height:844})
 await p.screenshot({path:folder+'/entry-narrow.jpg',quality:90})
 await p.setViewportSize({width:1440,height:900})
 await p.locator('#enter').click()
 await p.waitForFunction(()=>window.mercy)
 await p.keyboard.down('w')
 await p.waitForFunction(()=>mercy.state.travel>1)
 await p.keyboard.up('w')
 assert.ok(await p.locator('#game').isVisible()&&await p.locator('#gate').isHidden())
 const after=requests.slice(prior.length)
 for(const head of ['clove-head','nell-head']){
   assert.equal(after.filter(file=>file==='models/'+head+'.glb').length,1)
 }
 assert.equal(after.reduce((n,f)=>n+fs.statSync('dist/'+f).size,0),actual)
 assert.deepEqual(errors,[])
 const metrics=await p.evaluate(()=>({idle:window.downloadAt,timeToPlay:mercy.ready-window.downloadAt,landing:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(r=>r.responseEnd<window.downloadAt).reduce((s,i)=>s+i.transferSize,0)}))
 console.log(metrics,after)
 const fault=await browser.newPage()
 await fault.route('**/models/person.glb',route=>route.abort(),{times:1})
 await fault.goto(url)
 await fault.locator('#enter').click()
 await fault.getByText('다시 시도',{exact:true}).waitFor()
 await Promise.all([fault.waitForNavigation(),fault.locator('#enter').click()])
 await fault.locator('#enter').click()
 await fault.waitForFunction(()=>window.mercy)
 fs.writeFileSync(folder+'/gate.json',JSON.stringify({label,actual,prior,after,metrics,errors,retryAfterBlockedPersonGLB:true},null,2))
}finally{await browser.close();await server.close()}
