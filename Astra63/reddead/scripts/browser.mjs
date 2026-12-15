import { chromium } from 'playwright-core'
import { preview } from 'vite'
import fs from 'node:fs'
export async function openGame({w=1280,h=720,save,fixed=false,path='dist',init}={}){
 const server=await preview({preview:{port:0,host:'127.0.0.1'},build:{outDir:path}})
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage({viewport:{width:w,height:h}})
 const errors=[],requests=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push(r.status()+' '+r.url());requests.push(r.url())})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 if(save)await page.addInitScript(s=>{if(!localStorage.getItem('mercy-creek-v1'))localStorage.setItem('mercy-creek-v1',JSON.stringify(s))},save)
 if(init)await page.addInitScript(init)
 if(fixed){
  await page.clock.install({time:new Date('2026-12-15T03:30:00Z')})
  await page.clock.pauseAt(new Date('2026-12-15T03:30:01Z'))
 }
 const address='http://127.0.0.1:'+server.httpServer.address().port+'/?measure'
 async function ready(){
  if(await page.locator('#enter').isVisible())await page.locator('#enter').click()
  // Let GPU fences finish even when the test has paused the page clock.
  // Advance a single display tick at a time and stop before gameplay.
  if(fixed){
   const deadline=Date.now()+30000
   while(Date.now()<deadline){
    await page.waitForTimeout(25)
    if(await page.evaluate(()=>!!window.mercy))return
    await page.clock.fastForward(16)
   }
   throw new Error('Timed out preparing a fixed-clock view')
  }
  await page.waitForFunction(()=>window.mercy,null,{timeout:25000,polling:100})
 }
 const close=async()=>{await browser.close();await server.close()}
 try{await page.goto(address);await ready()}catch(e){await close();throw e}
 return {page,close,ready,errors,requests}
}
export async function status(page){
 return page.evaluate(()=>({s:mercy.state,ui:mercy.ui,...mercy.info(),gpu:mercy.gpu,ready:mercy.ready}))
}
