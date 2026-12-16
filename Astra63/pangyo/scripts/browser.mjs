import {chromium} from 'playwright-core'
import {preview} from 'vite'
import fs from 'node:fs'
export async function openTour(test,width=1440,height=810,context={}){
 fs.mkdirSync('.cache',{recursive:true})
 const server=await preview({build:{outDir:process.env.PANGYO_TEST_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
 let browser
 const errors=[]
 try {
  browser=await chromium.launch({channel:'chrome',headless:true})
  const p=await browser.newPage({viewport:{width,height},...context})
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  p.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push([r.status(),r.url()])})
  const ready=()=>p.waitForFunction(()=>window.pangyo&&pangyo.frames.length>=4,null,{timeout:45000})
  const shot=name=>p.screenshot({path:'.cache/'+name+'.jpg',type:'jpeg',quality:91})
  await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?measure')
  await test(p,ready,shot)
  if(errors.length)throw Error(JSON.stringify(errors))
 }finally{await browser?.close();await server.close()}
}
