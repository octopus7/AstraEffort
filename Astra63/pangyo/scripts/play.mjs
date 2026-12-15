import {boarding} from '../src/streets.js'
import {openGame} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const mode=process.argv[2]
if(mode&&!['low','high','ultra'].includes(mode))throw Error('Expected low, high or ultra')
const encounters=[]
await openGame(async(p,ready,shot)=>{
 p.setDefaultTimeout(13000)
 if(mode){
  await p.evaluate(quality=>localStorage.setItem('pangyo.bus.1.prefs',JSON.stringify({quality})),mode)
  await p.reload()
 }
 await p.click('#start');await ready()
 if(mode)assert.equal(await p.evaluate(()=>pangyo.stats().quality),mode)
 const state=()=>p.evaluate(()=>{const s=pangyo.state();return {x:s.x,z:s.z,yaw:s.yaw,stage:s.stage,dead:s.dead,hp:s.hp,remaining:s.foes.length,lock:!!document.pointerLockElement,score:s.score}})
 async function use(stage){
  await p.keyboard.press('e');await p.waitForFunction(k=>pangyo.state().stage===k,stage,{timeout:3500})
  console.log('stage',stage,await state())
 }
 // Inject relative mouse motion into the same input handler as pointer lock.
 await p.evaluate(()=>{
  window.faceTarget=(x,y,z)=>{
   const s=pangyo.state(),dx=x-s.x,dz=z-s.z
   const yaw=Math.atan2(-dx,-dz),pitch=Math.atan2(y-1.68,Math.hypot(dx,dz))
   const movementX=Math.round(Math.atan2(Math.sin(s.yaw-yaw),Math.cos(s.yaw-yaw))/.0022)
   const movementY=Math.round((s.pitch-pitch)/.0022)
   document.dispatchEvent(new MouseEvent('mousemove',{movementX,movementY,bubbles:true}))
  }
 })
 const walk=async(x,z)=>{
  await p.evaluate(([x,z])=>faceTarget(x,1.68,z),[x,z])
  await p.keyboard.down('Shift');await p.keyboard.down('w')
  try{
   await p.waitForFunction(([x,z])=>{
    const s=pangyo.state()
    if(Math.hypot(s.x-x,s.z-z)<.57)return true
    faceTarget(x,1.68,z);return s.dead
   },[x,z],{timeout:23000})
  }finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
  assert.equal((await state()).dead,false)
 }
 const fight=async index=>{
  const count=(await state()).remaining
  assert(count>0)
  await p.evaluate(()=>{const d=pangyo.state().foes[0];faceTarget(d.x,d.y,d.z)})
  await p.waitForTimeout(200);await shot('wave'+index)
  if(mode)await p.evaluate(()=>{pangyo.frames.length=0})
  await p.keyboard.down('f')
  await p.waitForFunction(()=>{
   const s=pangyo.state(),d=s.foes[0];if(!d)return true
   faceTarget(d.x,d.y,d.z);return s.dead
  },null,{timeout:23000})
  await p.keyboard.up('f')
  if(mode){
   const data=await p.evaluate(()=>{
    // Exclude the first interval, which overlaps the pre-encounter screenshot.
    const times=pangyo.frames.slice(1).sort((a,b)=>a-b)
    const n=times.length,ms=times.reduce((a,b)=>a+b,0)
    return {n,ms:Math.round(ms),fps:+(n*1000/ms).toFixed(2),p95:+times[Math.ceil(.95*n)-1].toFixed(2),max:+times.at(-1).toFixed(2)}
   })
   encounters.push({index,count,...data})
   console.log('encounter',index,data)
  }
  console.log('cleared wave',index,await state())
 }
 try{
  console.log('start',await state())
  await walk(54,12);await use(1)
  await walk(36,12);await walk(36,-14);await fight(1)
  await walk(3,-14);await use(2)
  await walk(-86,-14);await fight(2)
  await walk(-120,-14);await use(3)
  await walk(-52,-14)
  await p.evaluate(()=>faceTarget(-110,1.68,-14));await p.waitForTimeout(330);await shot('escort')
  await walk(-28,-14);await walk(-28,-80);await walk(-28,-126);await fight(3)
  await walk(...boarding)
  await p.waitForFunction(([x,z])=>pangyo.state().convoy.every(o=>Math.hypot(o.x-x,o.z-z)<7.9),boarding)
  await use(4);await use(5)
  await p.waitForTimeout(2300);await shot('bus')
  await p.waitForSelector('#modalTitle');await shot('end')
  assert.equal(await p.locator('#modalTitle').textContent(),'마지막 버스 출발')
  const result=await state();assert.equal(result.score,15)
  fs.writeFileSync('.cache/mission.json',JSON.stringify(result,null,2))
  if(mode){
   const report={...await p.evaluate(()=>pangyo.stats()),encounters,result}
   fs.writeFileSync('.cache/mission-'+mode+'.json',JSON.stringify(report,null,2))
  }
 }catch(e){
  console.log('failed',await state());await shot('failed');throw e
 }
},mode?1920:1440,mode?1080:810)
