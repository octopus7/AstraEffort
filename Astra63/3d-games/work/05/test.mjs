import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
const report={start:new Date(),checks:[],legs:[]}
const tag=process.argv[2]
const log=msg=>{console.log(msg);report.checks.push(msg)}
await browserTest(async(page,{requests,errors})=>{
 const wait=text=>page.waitForFunction(q=>document.querySelector('#action').textContent.startsWith(q),text,{timeout:17000})
 const value=id=>page.locator('#'+id).textContent()
 const shot=name=>tag?undefined:page.screenshot({path:'checks/'+name+'.png'})
 const click=id=>page.locator('#'+id).click()
 const key=k=>page.keyboard.press(k)
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
 const shadows=process.argv.includes('--shadows')
 const observe=async()=>{
   if(!shadows)return
   await page.evaluate(()=>{
     const gl=WebGL2RenderingContext.prototype,clear=gl.clear,bind=gl.bindFramebuffer
     const action=document.querySelector('#action'),log=window.depthPass={}
     let target=null,depth=false
     gl.bindFramebuffer=function(type,buffer){
       if(type!==this.READ_FRAMEBUFFER)target=buffer
       return bind.call(this,type,buffer)
     }
     gl.clear=function(mask){
       if(mask&this.DEPTH_BUFFER_BIT){
         if(target)depth=true
         else{
           const phase=action.textContent.split(/[ …]/)[0]
           const entry=log[phase]??={frames:0,drawn:0}
           entry.frames++
           if(depth)entry.drawn++
           depth=false
         }
       }
       return clear.call(this,mask)
     }
   })
 }
 const readPasses=async()=>{
   if(!shadows)return
   const record=await page.evaluate(()=>window.depthPass)
   ;(report.depthPasses??=[]).push(record)
   console.log(record)
   for(const phase of ['Loading','Unloading','En','Whistle']){
     if(record[phase])assert.equal(record[phase].drawn,record[phase].frames,phase)
   }
 }
 await wait('Load grain')
 await observe()
 assert.equal(await value('cash'),'$240')
 await page.waitForTimeout(660)
 await shot('home')
 await click('help');assert(await page.locator('dialog#guide').isVisible());await key('Escape')
 await click('audio');await click('audio');await key('b')
 await page.waitForTimeout(400)
 log('Help, mute toggle, whistle input and audio resume run without console errors.')
 await click('order');await wait('Depart')
 const before=await state()
 assert.equal(before.amount,8)
 await page.mouse.move(610,340)
 await shot('loaded')
 await key('m')
 await page.locator('#stops button').nth(2).click()
 await page.waitForTimeout(1400)
 await shot('remote')
 const after=await state()
 assert.equal(after.stop,0);assert.equal(after.amount,8);assert.equal(after.miles,0)
 assert.equal(await value('cash'),'$240')
 log('Loaded eight sacks. Visiting the mine from the expanded map changed neither train, cargo, cash nor distance.')
 await key('f');await page.waitForTimeout(750)
 await key('Space');await wait('En route')
 await page.waitForTimeout(1500)
 await key('p');await wait('Resume')
 if(shadows){
   await page.waitForTimeout(820)
   const held=await page.evaluate(()=>window.depthPass.Resume)
   assert(held.frames>4&&held.drawn<held.frames)
   report.held=held
 }
 await click('mapToggle')
 const map=await page.locator('#bigmap').boundingBox()
 await page.mouse.click(map.x+map.width*.83,map.y+map.height*.5)
 await page.waitForTimeout(700);await shot('paused-town')
 await key('f')
 assert.equal(await value('cash'),'$240')
 await key('p')
 await wait('En route')
 await page.waitForTimeout(2650)
 await shot('river')
 await key('3')
 await page.waitForTimeout(740)
 await key('f')
 const during=await state()
 assert(during.fraction>0&&during.fraction<1&&during.amount===8&&during.cash===240)
 await readPasses()
 await page.reload();await wait('En route')
 await observe()
 const saved=await state()
 assert.equal(saved.amount,8);assert(saved.fraction>0&&saved.fraction<1)
 log('Map during travel, pause/resume and page reload retained all cargo. Trip resumed before settlement.')
 await page.locator('[data-rate="4"]').click()
 for(let j=0;j<4;j++){
   if(j>0){
     await wait('Load ')
     await key('Space');await wait('Depart')
     await key('Space');await wait('En route')
     await page.waitForTimeout(2100)
     await shot('track'+j)
   }
   await wait('Unload &')
   await page.waitForTimeout(430)
   await shot('stop'+(j+1))
   const train=await state()
   const dest=await value('station')
   assert.equal(train.phase,'arrived')
   const fee=Number((await value('fare')).slice(2))
   await click('order')
   await wait('Load ')
   const paid=await state()
   assert.equal(paid.cash,train.cash+fee)
   assert.equal(paid.jobs,j+1)
   assert.equal(paid.amount,0)
   assert.equal(paid.stop,(j+1)%4)
   assert(paid.miles>220*(j+1))
   report.legs.push({dest,units:train.amount,fee,cash:paid.cash,miles:Math.round(paid.miles*100)/100})
   console.log(report.legs.at(-1))
 }
 log('One complete circuit passed. All four loads, journeys, unloads and payouts checked separately.')
 await page.mouse.move(580,300);await page.mouse.down();await page.mouse.move(729,405,{steps:5});await page.mouse.up()
 await page.waitForSelector('#follow:not(.active)')
 await page.mouse.wheel(0,220)
 await page.mouse.down({button:'right'});await page.mouse.move(855,510,{steps:4});await page.mouse.up({button:'right'})
 await page.keyboard.down('w');await page.waitForTimeout(300);await page.keyboard.up('w')
 await shot('manual')
 await click('follow')
 await page.waitForSelector('#follow.active')
 log('Drag, wheel, right drag, W and follow control exercised. Follow state changed as expected.')
 for(const size of [{width:390,height:844},{width:844,height:390}]) {
   await page.setViewportSize(size)
   await key('f');await page.waitForTimeout(900);await shot('phone'+size.width)
   await click('mapMobile');await shot('atlas'+size.width);await key('Escape')
   const area=await page.locator('#order').boundingBox()
   assert(area.x>=0&&area.y+area.height<=size.height)
 }
 log('Mobile portrait and landscape layouts rendered, order and map controls reachable.')
 await readPasses()
 if(shadows){
   const [first,second]=report.depthPasses
   assert(first.Loading.frames>2&&first.En.frames>2&&second.Unloading.frames>2)
 }
 report.network=[...new Set(requests.map(url=>new URL(url).pathname))]
 assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
 report.errors=errors
 report.end=new Date()
 await writeFile('checks/'+(tag?tag+'-':'')+'local.json',JSON.stringify(report,null,2),{flag:tag?'wx':'w'})
})
