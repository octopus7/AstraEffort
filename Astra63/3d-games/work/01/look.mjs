import {serve} from './server.mjs'
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
mkdirSync('review',{recursive:true})
const server=await serve()
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:+process.argv[2]||1440,height:+process.argv[3]||900}})
 p.on('pageerror',e=>console.log(e))
 p.on('console',m=>{if(m.type()!=='debug')console.log(m.text())})
 const t=Date.now()
 await p.goto(server.url)
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForFunction(()=>document.body.dataset.mode==='home',null,{timeout:8000})
 console.log('Ready',Date.now()-t)
 await p.screenshot({path:'review/'+(process.argv[4]||'home')+'.png'})
 if(process.argv[5]){
   await p.click('#start')
   await p.keyboard.down('KeyW')
   await p.waitForFunction(()=>document.body.dataset.mode==='run')
   await p.waitForTimeout(2200)
   await p.screenshot({path:'review/drive.png'})
 }
}finally{await b.close();server.close()}
