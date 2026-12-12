import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const url='http://127.0.0.1:'+web.address().port+'/games/03/'
const path='.cache/evidence/',log={browser:browser.version(),events:[],errors:[],clock:'native requestAnimationFrame'}
const ship=process.argv.includes('--ship'),escort=process.argv.includes('--escort')
const turtle=process.argv.includes('--turtle'),flock=process.argv.includes('--flock'),rescue=process.argv.includes('--rescue'),id=escort?'rally':ship?'horn':turtle?'hops':flock?'whistle':rescue?'swoop':'bells'
await mkdir(path,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:960,height:540}})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 p.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
 await p.addInitScript(()=>{
   // Mirror the actual game output before it reaches the speaker.
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(target,...args){
     if(target===this.context.destination&&!window.mic){
       const mix=this.context.createMediaStreamDestination()
       connect.call(this,mix)
       window.mic=new MediaRecorder(mix.stream)
       const parts=[]
       mic.ondataavailable=e=>parts.push(e.data)
       window.recorded=new Promise(resolve=>mic.onstop=async()=>{
         const raw=await new Blob(parts).arrayBuffer()
         const ctx=new OfflineAudioContext(1,1,16000)
         const b=await ctx.decodeAudioData(raw)
         const arr=b.getChannelData(0),pcm=new Int16Array(arr.length)
         for(let i=0;i<arr.length;i++)pcm[i]=Math.round(Math.max(-1,Math.min(1,arr[i]))*32767)
         resolve(new Uint8Array(pcm.buffer).toBase64())
       })
     }
     return connect.call(this,target,...args)
   }
 })
 const wait=async text=>p.waitForFunction(text=>document.querySelector('#sing span').textContent===text,text,{timeout:17000})
 const press=async k=>p.keyboard.press(k)
 const stamp=async()=>log.events.push(await p.evaluate(()=>({at:Math.round(performance.now()-window.at),name:document.querySelector('#watch header span').innerText,score:document.querySelector('#watch h2').innerText,action:document.querySelector('#sing span').innerText})))
 await p.goto(url)
 if(escort){
   const old=JSON.parse(await readFile('evidence/032/voyage.json','utf8')).blue[0]
   await p.evaluate(row=>localStorage.setItem('astra-arcade.skybound.03.v1',JSON.stringify(row)),old)
   await p.reload()
 }
 if(flock){
   const old=await readFile('evidence/030/old-flock.json','utf8').catch(()=>readFile(path+'old-flock.json','utf8'))
   await p.evaluate(row=>localStorage.setItem('astra-arcade.skybound.03.v1',JSON.stringify(row)),JSON.parse(old).files[0])
   await p.reload()
 }
 await p.locator('#play').click()
 if(escort){
   await p.waitForTimeout(1250)
   await p.evaluate(()=>{window.at=performance.now();mic.start()})
   await press('v');await wait('Fly to Castle Gate');await stamp()
   await p.waitForTimeout(820)
   await press('Space')
   await p.locator('#watch.sailing').waitFor({state:'visible'});await stamp()
   await wait('Fly together');await stamp()
   await p.waitForTimeout(690)
   await press('Space')
   assert.match(await p.locator('#steer').innerText(),/Together/)
   log.events.push({at:await p.evaluate(()=>Math.round(performance.now()-window.at)),name:await p.locator('#steer').innerText()})
   await p.locator('#choices').waitFor({state:'visible',timeout:12000})
   log.events.push({at:await p.evaluate(()=>Math.round(performance.now()-window.at)),name:await p.locator('#quest').innerText()})
   await p.waitForTimeout(1250)
   log.after=await p.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1')))
   assert.equal(log.after[3],0)
 }else if(ship){
   await p.waitForTimeout(1600)
   await p.evaluate(()=>{window.at=performance.now();mic.start()})
   await press('v');await wait('Fly to Pebble');await stamp()
   await p.waitForTimeout(950)
   await press('ArrowRight');await wait('Fly to Cloudwhales');await stamp()
   await p.waitForTimeout(480)
   await press('ArrowRight');await wait('Fly to Frog Chorus');await stamp()
   await p.waitForTimeout(650)
   await press('Space')
   await p.locator('#watch.sailing').waitFor({state:'visible',timeout:5500});await stamp()
   await p.locator('#observe').waitFor({state:'visible',timeout:14000})
   log.events.push({at:await p.evaluate(()=>Math.round(performance.now()-window.at)),name:await p.locator('#observe').innerText()})
   await p.waitForTimeout(1020)
   log.after=await p.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1')))
   assert.equal(log.after[2],0)
   assert.equal(log.after[3],0)
 }else if(turtle){
   await p.waitForTimeout(700)
   await p.keyboard.down('a')
   await p.locator('#observe').waitFor({state:'visible',timeout:5000})
   await p.keyboard.up('a')
   await p.waitForTimeout(340)
   await p.evaluate(()=>{window.at=performance.now();mic.start()})
   await press('Enter')
   await wait('Hold to aim')
   await stamp()
   for(let i=0;i<4;i++){
     await p.waitForTimeout(760)
     await p.keyboard.down('Space')
     await wait('Release!');await p.waitForTimeout(134)
     await stamp();await p.keyboard.up('Space')
     await wait('Soaring!')
     await wait(i===3?'Back to the island':'Hold to aim')
     await stamp()
   }
   await p.waitForTimeout(2230)
   log.after=await p.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1')))
   assert.equal(log.after[17],4)
   assert.equal(log.after[5],0)
 }else if(rescue||flock){
   const observe=async(sel,label)=>{
     await p.waitForFunction(({sel,label})=>{
       const el=document.querySelector(sel)
       return el.getBoundingClientRect().width>0&&el.innerText===label
     },{sel,label},{timeout:10000})
     log.events.push({at:await p.evaluate(()=>Math.round(performance.now()-window.at)),label})
   }
   await p.waitForTimeout(flock?2400:1600)
   await p.evaluate(()=>{window.at=performance.now();mic.start()})
   if(flock){
     await observe('#money','19')
     await p.waitForTimeout(310)
     await press('b')
     await observe('#event','Fetching coins!')
     await observe('#money','21')
     await observe('#event','Special delivery · +2 coins')
     await p.waitForTimeout(1890)
     log.after=await p.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1')))
     assert.equal(log.after[2].toString(2).replaceAll('0','').length,21)
   }else{
   await p.keyboard.down('s')
   await observe('#quest','Cloudwhale rescue')
   await p.keyboard.up('s')
   await p.waitForTimeout(870)
   await press('Space')
   await observe('#quest','Sky spin!')
   await observe('#event','Back on solid ground')
   await observe('#observe span','Find the calf')
   await p.waitForTimeout(1530)
   log.firstSave=await p.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1')))
   assert.equal(log.firstSave[5],1)
   assert.equal(log.firstSave[11],0)
   }
 }else{
 await press('j');await press('1');await p.keyboard.down('f')
 await p.locator('#observe').waitFor({state:'visible',timeout:15000});await p.keyboard.up('f')
 await press('Enter')
 await wait('Call the calf')
 await p.waitForTimeout(820)
 await p.evaluate(()=>{window.at=performance.now();mic.start()})
 await stamp();await press('Space')
 await wait('Ride the calf');await stamp();await press('Space')
 for(let i=0;i<4;i++){
   await wait('Jump now!');await p.waitForTimeout(480)
   await stamp();await press('Space')
   await wait(i<3?'Bell rung!':'Ride again')
   await stamp()
 }
 await p.waitForTimeout(1900)
 }
 const pcm=Buffer.from(await p.evaluate(()=>{mic.stop();return window.recorded}),'base64')
 const wav=Buffer.alloc(44)
 wav.write('RIFF');wav.writeUInt32LE(pcm.length+36,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
 wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length,40)
 log.seconds=pcm.length/32000
 let sum=0,peak=0
 for(let i=0;i<pcm.length;i+=2){const n=pcm.readInt16LE(i);sum+=n*n;peak=Math.max(peak,Math.abs(n))}
 log.peak=peak;log.rms=Math.sqrt(sum/(pcm.length/2))
 assert.ok(peak>500&&log.seconds>(escort?5:ship?6:turtle?8:rescue||flock?4:16)&&log.rms>30)
 assert.deepEqual(log.errors,[])
 await writeFile(path+id+'.wav',Buffer.concat([wav,pcm]))
 console.log(log)
}finally{
 await writeFile(path+id+'.json',JSON.stringify(log,null,2)+'\n')
 await browser.close();web.close()
}
