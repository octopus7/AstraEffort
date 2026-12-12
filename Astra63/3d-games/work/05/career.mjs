import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'career'
const prior=JSON.parse(await readFile('checks/04-invest.json','utf8')).finished
await browserTest(async(page,{errors,requests})=>{
 const report={start:new Date(),prior,legs:[]}
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
 const act=prefix=>page.waitForFunction(p=>document.querySelector('#action').textContent.startsWith(p),prefix,{timeout:20000})
 const key=k=>page.keyboard.press(k)
 const shot=id=>page.screenshot({path:'checks/'+tag+'-'+id+'.png'})
 await page.addInitScript(f=>{
   if(!sessionStorage.getItem('continued')){
     localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
     sessionStorage.setItem('continued','1')
   }
 },prior)
 await page.reload();await act('Load ')
 await page.locator('[data-rate="4"]').click();await page.mouse.move(621,352)
 let restored=await state()
 assert.equal(restored.cash,prior.cash);assert.equal(restored.jobs,prior.jobs)
 const started=Date.now()
 let star=1
 for(let j=0;j<29&&star<3;j++){
   await act('Load ')
   const times=await page.locator('.bidTime').allTextContents(),prices=await page.locator('#offers strong').allTextContents()
   const rates=prices.map((p,i)=>Number(p.slice(2))/parseInt(times[i]))
   if(rates[1]>rates[0])await key('c')
   await key('Space');await act('Depart')
   const batch=await state()
   if(!j) await shot('loaded')
   await key('Space');await act('En route')
   if(j===0){
     report.fourX=await page.evaluate(()=>new Promise(resolve=>{
       const button=document.querySelector('#order')
       let open,label
       function check(){
         if(button.classList.contains('call')){
           if(!open){open=performance.now();label=document.querySelector('#tip').textContent}
         }else if(open){resolve({label,activeMs:Math.round(performance.now()-open)});return}
         requestAnimationFrame(check)
       }
       check()
     }))
     console.log(report.fourX)
   }
   if(j===1){await page.waitForTimeout(1600);await shot('travel')}
   await act('Unload &')
   const arrived=await state()
   assert.equal(arrived.cash,batch.cash)
   await key('Space');await act('Load ')
   const paid=await state(),earned=paid.cash-batch.cash
   assert.equal(paid.jobs,prior.jobs+j+1)
   const status=await page.locator('#rating').textContent()
   const leg={origin:batch.stop,hops:batch.hops,amount:batch.amount,earned,cash:paid.cash,stars:status.length,elapsed:(Date.now()-started)/1000}
   report.legs.push(leg);console.log(JSON.stringify(leg))
   if(status.length>star){
     star=status.length
     await page.waitForTimeout(340);await shot('star'+star)
     await key('o');await page.waitForSelector('#office[open]')
     assert.equal(await page.locator('#stars .lit').count(),star)
     await shot('ledger'+star)
     await key('o')
   }
 }
 assert.equal(star,3)
 await page.reload();await act('Load ')
 assert.equal((await page.locator('#rating').textContent()).length,3)
 report.final=await state()
 report.end=new Date();report.errors=errors
 assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
 await writeFile('checks/'+tag+'-career.json',JSON.stringify(report,null,2))
})
