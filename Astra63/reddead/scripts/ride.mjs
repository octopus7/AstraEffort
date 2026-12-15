import {openGame,status} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const side=process.argv[2]||'bridge',town=side==='ford',saveDir=process.argv[3]||'.cache'
fs.mkdirSync(saveDir,{recursive:true})
const {page:p,errors,close,ready}=await openGame({w:1280,h:720})
p.setDefaultTimeout(24000)
const events=[],checks=[]
const key=k=>p.keyboard.press(k)
async function mark(name,screen=false){
 const data=await status(p)
 const {x,z,phase,time,speed,route}=data.s
 console.log(name,[x,z,time,speed].map(q=>q.toFixed(1)).join(' '),phase,route)
 events.push({name,...data})
 if(screen)await p.screenshot({path:saveDir+'/'+side+'-'+name+'.jpg',quality:88})
 return data.s
}
// A feedback controller only generates key events. It never assigns character or story state.
async function travel(path,run=true){
 const result=await p.evaluate(({path,run})=>new Promise(resolve=>{
   const held=new Set(),started=mercy.state.time
   function toggle(code,on){
    if(held.has(code)===on)return
    if(on)held.add(code);else held.delete(code)
    window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
   }
   let last=started
   function step(){
    const {x,z,yaw,speed,time,turn}=mercy.state
    const [tx,tz,r]=path[0]
    const d=Math.hypot(tx-x,tz-z)
    const diff=Math.atan2(tx-x,z-tz)-yaw-turn*.18,err=Math.atan2(Math.sin(diff),Math.cos(diff))
    const final=path.length===1, stop=final&&d<r+speed*speed/21
    if(mercy.ui.fail||time-last>21||final&&d<r&&Math.abs(speed)<.82){
      for(const k of held)toggle(k,false)
      resolve(mercy.ui.fail?'caught':time-last>21?'stuck '+JSON.stringify(path[0]):'ok');return
    }
    if(!final&&d<r){path.shift();last=time;requestAnimationFrame(step);return}
    toggle('KeyA',err<-.065&&!stop);toggle('KeyD',err>.065&&!stop)
    toggle('ShiftLeft',run&&(!final||d>11)&&Math.abs(err)<.6)
    toggle('KeyW',!stop&&Math.abs(err)<1.07)
    toggle('KeyS',stop&&speed>1.2)
    requestAnimationFrame(step)
   }
   requestAnimationFrame(step)
 }),{path,run})
 if(result!=='ok')throw Error(result)
}
async function talk(k){
 await key('e')
 const got=await p.evaluate(()=>mercy.ui.talk)
 assert.equal(got,k)
 for(let i=0;i<6&&(await p.evaluate(()=>mercy.ui.talk));i++)await key('e')
 if(await p.evaluate(()=>mercy.ui.book)){
   if(k==='proof'){
     await key('Space')
     assert.ok((await p.locator('body').innerText()).includes('베일이다'))
     await mark('signed',true)
   }
   await key('Enter')
 }
 await mark(k)
}
try{
 await mark('spawn')
 if(!town){
  await key('f');assert.equal((await mark('dismount')).mounted,false)
  await p.waitForFunction(()=>!mercy.ui.climb);await key('h');await key('f');assert.equal((await mark('remount')).mounted,true)
  await p.waitForFunction(()=>!mercy.ui.climb);await key('m');await mark('map',true);await key('Escape')
  await key('Escape');assert.ok((await status(p)).ui.pause);await key('Escape')
  await talk('ink')
 }else{
  await travel([[-6,64,6],[0,96,5],[4.8,106,3.9]])
  await talk('stable')
  await travel([[-4,120,2.7]],false)
  await talk('law')
  await mark('town',true)
  await travel([[0,94,5],[-6,64,6],[0,10,5],[-1,-12,5],[-9,-32,3.8]])
 }
 if(!town){
  await travel([[-1,-12,5],[-9,-32,3.8]])
  await talk('tracks')
 }
 await travel([[-20,-62,3.3]])
 await talk('cloth')
 if(town){
  await p.waitForFunction(()=>mercy.state.fade===1,null,{timeout:85000})
  await mark('faded')
 }
 await travel([[5,-103,5],[-6,-144,5],[-4,-172,1.9]])
 await mark('mill',true);await talk('proof')
 await p.reload();await ready();assert.equal((await mark('reload')).phase,'read')
 await talk('proof')
 if(!town){
   await p.waitForFunction(()=>mercy.ui.fail,null,{timeout:42000})
   await mark('fail',true);await key('Enter')
   assert.equal((await mark('retry')).phase,'chase')
 }
 await travel([[-6,-144,6],[5,-103,6],...(town?[[-20,-62,6],[-35,-25,5],[-36,14,5],[-20,66,5]]:[[17,-72,6],[30,-30,4],[30,25,4],[20,56,6]]),[1,96,3.9]])
 const arrival=await mark('safe',true)
 assert.equal(arrival.phase,'choose');assert.equal(arrival.route,side)
 const end=town?'law':'print'
 await travel(town?[[0,115,1.8],[-3.6,120,1.7]]:[[0,123,5],[4,146,2.4]],false)
 await talk(end)
 await p.reload();await ready()
 const morning=await mark('morning',true)
 assert.equal(morning.ending,end)
 if(town){
  await travel([[.3,143,1.6],[4,146,2.2]],false);await talk('print')
 }else{
  await travel([[-3.9,143,2]],false);await talk('witness')
 }
 assert.equal((await mark('epilogue',true)).epilogue,true)
 assert.deepEqual(errors,[]);checks.push('pass')
} catch (e){
 await mark('issue',true)
 console.error(e);process.exitCode=1
} finally{
 fs.writeFileSync(saveDir+'/'+side+'-run.json',JSON.stringify({side,events,errors,checks},null,2))
 await close()
}
