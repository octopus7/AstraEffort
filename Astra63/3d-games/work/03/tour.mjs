import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'

const flag=s=>process.argv.includes('--'+s)
const format=['phone','short','tiny','wide'].find(flag),touch=!!format,before=flag('before'),audio=flag('audio')
const [width,height]=({phone:[390,844],short:[568,320],tiny:[320,568],wide:[844,390]})[format]||[1280,720]
const path='.cache/evidence/',id=(before?'old-':'')+(format?format+'-':audio?'sound-':'')+'tour'
await mkdir(path,{recursive:true})
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,input:touch?'touch':'keyboard',before,errors:[],checks:[]}
const key='astra-arcade.skybound.03.v1'
try{
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
 const dev=await p.context().newCDPSession(p)
 const url='http://127.0.0.1:'+web.address().port+'/games/03/'
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 p.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
 await p.addInitScript(()=>{
   let queue=[],time=0
   window.requestAnimationFrame=f=>queue.push(f)
   window.tick=()=>{time=time?time+60:performance.now();const pending=queue;queue=[];for(const f of pending)f(time)}
 })
 const tick=(n=1)=>p.evaluate(n=>{while(n--)window.tick()},n)
 const show=s=>p.locator(s).isVisible(),read=s=>p.locator(s).textContent()
 const hit=async(s,k)=>{if(touch)await p.locator(s).tap();else if(k)await p.keyboard.press(k);else await p.locator(s).click()}
 const snap=async label=>{if(!audio)await p.screenshot({path:path+id+'-'+label+'.png'})}
 const send=(type,pt)=>dev.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{id:1,...pt}]:[]})
 const files=()=>p.evaluate(key=>[key,key+'.blue'].map(k=>JSON.parse(localStorage.getItem(k))),key)
 const hold=async n=>{
   const box=await p.locator('#marker').boundingBox()
   if(touch)await send('Start',{x:box.x+box.width/2,y:box.y+box.height/2});else await p.keyboard.down('f')
   await tick(n)
   if(touch)await send('End');else await p.keyboard.up('f')
   await tick(6)
 }
 const open=async()=>{
   await tick()
   await p.evaluate(()=>document.fonts.ready)
   await hit('#play','Enter');await tick(12)
 }
 const visit=async()=>{
   await hit('#mapBtn','Tab');await tick(3)
   await hit('#journal','j');await tick(3)
   await hit('[data-visit="0"]','1');await tick(14)
   for(let j=0;j<4&&await show('#mapBtn.active');j++)await hold(70)
   assert.ok(await show('#observe'))
   await hit('#observe','Enter');await tick(15)
   assert.equal(await read('#watch h2'),'Cloudwhale Crossing')
 }
 const call=async()=>{
   await hit('#sing','Space');await tick(50)
   log.reply=await p.locator('#sing').innerText()
 }
 const home=async()=>{
   await hit('#pauseBtn','Escape');await tick()
   await hit('#back');await tick(3)
 }
 await p.goto(url)
 const blue=touch||flag('blue')
 let prior
 if(!before){
   const original=await readFile('evidence/028/old-tour.json','utf8').catch(()=>readFile(path+'old-tour.json','utf8'))
   prior=JSON.parse(original).files
   await p.evaluate(({key,prior,blue})=>{
     localStorage.setItem(key,JSON.stringify(prior[0]))
     localStorage.setItem(key+'.blue',JSON.stringify(prior[1]))
     localStorage.setItem(key+'.cape',String(Number(blue)))
   },{key,prior,blue})
   await p.reload()
   log.previous=await files()
   assert.deepEqual(log.previous,prior)
   log.active=blue?'Blue':'Red'
 }
 await open()
 await visit();await call()
 if(before){
   await snap('reply')
   await hit('#sing','Space');await tick(40)
   await snap('second')
   await hit('#leave','Escape');await tick(3)
   await home()
   await hit('#newGame');await tick(3);await hit('#pick1','2');await tick(12)
   await hold(49);await hit('#up','Space');await tick(18)
   await home()
   log.files=await files()
   assert.ok(log.files.every(row=>row[0]===8))
   assert.equal(log.files[0][11],1)
   assert.equal(log.files[1][3],2)
 }else{
   assert.match(log.reply,/Ride the calf/)
   const active=Number(blue),other=1-active
   // Blue arrives from Sunwell and walks through coin #5 at the telescope.
   log.atTelescope=(await files())[active]
   assert.equal(log.atTelescope[0],8)
   assert.deepEqual(log.atTelescope.slice(1,4),blue?[1,39,2]:[-1,32,0])
   async function inspect(point){
     const state=await p.evaluate(()=>{
       const nodes=['#leave','#sing','#watch header'].map(sel=>document.querySelector(sel))
       const rects=nodes.map(e=>e.getBoundingClientRect()),issues=[]
       nodes.forEach((el,i)=>{
         const b=rects[i]
         if(!b.width||b.left<0||b.right>innerWidth||b.top<0||b.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)issues.push('clip '+i)
         if(i!==2&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))issues.push('blocked '+i)
         if(rects.slice(i+1).some(r=>b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top))issues.push('overlap '+i)
       })
       return {title:document.querySelector('#watch h2').textContent,port:document.querySelector('#watch header span').textContent,action:document.querySelector('#sing span').textContent,issues}
     })
     log.checks.push({point,...state})
     assert.deepEqual(state.issues,[],point)
   }
   await inspect('call')
   if(!touch)await snap('reply')
   await hit('#sing','Space')
   await tick(40)
   await inspect('approach')
   assert.match(await read('#watch h2'),/Sky Bells/)
   assert.match(await read('#sing span'),/Jump now/)
   if(!touch||format==='short')await snap('approach')
   for(let i=0;i<4;i++){
     if(i===0)await tick(7)
     if(i===1){
       await tick(77)
       log.miss=(await files())[active]
       assert.equal(log.miss[16],1)
       await hit('#leave','Escape');await tick(3)
       await p.reload();await open()
       await hit('#mapBtn','Tab');await tick(2)
       await hit('#memory');await tick(3)
       await inspect('restore')
       assert.equal(await read('#sing span'),'Resume ride')
       await hit('#sing','Space');await tick(47)
       assert.equal(await read('#watch header span'),'Crownspire')
     }
     if(i>1)await tick(56)
     await inspect('cue-'+i)
     assert.equal(await read('#sing span'),'Jump now!')
     if(touch&&i%2===0)await p.touchscreen.tap(width*.5,height*.52)
     else await hit('#sing','Space')
     await tick(7)
     if(!touch&&i===0)await snap('leap')
     await tick(12)
     await inspect('after-'+i)
     if(!touch&&i===0)await snap('hit')
     const rows=await files()
     assert.equal(rows[active][16],(1<<(i+1))-1)
     assert.deepEqual(rows[other],prior[other])
     assert.deepEqual(rows[active].slice(1,4),log.atTelescope.slice(1,4))
   }
   assert.equal(await read('#watch h2'),'Cloudwhale friend!')
   if(!touch||format==='phone')await snap('friend')
   await hit('#sing','Space');await tick(12)
   assert.match(await read('#watch h2'),/0 \/ 4/)
   await hit('#leave','Escape');await tick(3)
   assert.ok(await show('#atlas'))
   await hit('#closeMap','Escape');await tick(2)
   await p.reload();await open()
   log.files=await files()
   assert.deepEqual(log.files[other],prior[other])
   assert.equal(log.files[active][16],15)
   await hit('#mapBtn','Tab');await tick(3)
   await hit('#journal','j');await tick(4)
   assert.equal(await read('[data-visit="0"] strong'),'Ride again')
   await hit('[data-visit="2"]','3');await tick(14)
   const b=await p.locator('#marker').boundingBox()
   if(touch)await send('Start',{x:b.x+b.width/2,y:b.y+b.height/2});else await p.keyboard.down('f')
   log.depart=await p.evaluate(()=>{
     for(let i=0;i<120;i++){
       if(document.querySelector('#quest.flying'))return i
       window.tick()
     }
     return -1
   })
   assert.ok(log.depart>0)
   if(touch)await send('End');else await p.keyboard.up('f')
   await tick(15)
   if(!touch||format==='phone')await snap('together')
   await tick(28)
   log.destination=await read('#quest')
   assert.ok(!await show('#quest.flying'))
   assert.equal((await files())[active][16],15)
   await home()
   await hit('#newGame');await tick(3)
   await hit('#reset'+active);await tick()
   await hit('#resume');await tick(4)
   const reset=await files()
   assert.equal(reset[active],null)
   assert.deepEqual(reset[other],prior[other])
   log.resetOnlyActive=true
 }
 log.gl=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
 assert.equal(log.gl,0)
 assert.deepEqual(log.errors,[])
 console.log(id,log.reply,log.files,log.checks.length)
}finally{
 await writeFile(path+id+'.json',JSON.stringify(log,null,2)+'\n')
 await browser.close();web.close()
}
