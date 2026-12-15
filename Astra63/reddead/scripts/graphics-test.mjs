import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame,status} from './browser.mjs'
import {opening} from '../src/game.js'

const [dir='.cache/graphics',path='dist']=process.argv.slice(2)
fs.mkdirSync(dir,{recursive:true})
const checks=[]
const inspection=[]
const save={...opening(),time:179,rainAt:140,wet:1,x:-1.6,z:106,yaw:2.95,horseX:-1.6,horseZ:106,horseYaw:2.95,ink:true,cloth:true}
const init=`
  window.glErrors=[]
  document.addEventListener('webglcontextlost',()=>glErrors.push('context lost'),true)
  const context=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(...args){
    const gl=context.apply(this,args)
    if(this.id==='game'&&args[0]==='webgl2')window.testGL=gl
    return gl
  }
`
const check=async(p,mode,label)=>{
  await p.waitForFunction(mode=>mercy.info().quality===mode,mode)
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
  const {quality,pipeline,shadows,size,planar,gpu,coat,triangles}=await status(p)
  const {errors,glError,vertices}=await p.evaluate(()=>({
    errors:glErrors,glError:testGL.getError(),vertices:mercy.info().triangles
  }))
  const jpeg=await p.locator('#game').screenshot({type:'jpeg',quality:85})
  const measurement={label,quality,pipeline,shadows,size,planar,gpu,coat,triangles,glError,errors,imageBytes:jpeg.length}
  console.log(label,quality,size,shadows,planar,'GL',glError,jpeg.length)
  checks.push(measurement)
  assert.equal(glError,0)
  assert.deepEqual(errors,[])
  assert.ok(vertices>10000&&jpeg.length>12000)
  assert.deepEqual(shadows,{high:[2048,3072],balanced:[1536,2048],light:[1024,1536]}[mode])
  assert.equal(!!planar,mode!=='light')
  assert.equal(pipeline.startsWith('HDR16F'),mode!=='light')
}
{
 const {page:p,close,errors,ready}=await openGame({path,save,w:1536,h:864,init})
 try{
   await check(p,'high','wet street')
   for(const mode of ['light','balanced','high','balanced']){
     await p.keyboard.press('Escape')
     await p.locator('#quality').selectOption(mode)
     await p.waitForTimeout(350)
     if(mode==='high')await p.screenshot({path:dir+'/settings.jpg',quality:92})
     await p.locator('#resume').click()
     await check(p,mode,'live switch')
   }
   await p.reload()
   await ready()
   await check(p,'balanced','saved selection')
   await p.setViewportSize({width:1120,height:704})
   await check(p,'balanced','resize')
   await p.evaluate(()=>{for(let i=0;i<12;i++)document.querySelector('#game').dispatchEvent(new WheelEvent('wheel',{deltaY:-120}))})
   assert.equal((await status(p)).zoom,.397)
   await p.keyboard.press('z')
   await p.waitForFunction(()=>mercy.info().fov===38)
   const start=await status(p)
   assert.equal(start.inspection.subject,'clove')
   assert.equal(start.inspection.distance,1.68)
   assert.ok(await p.locator('#hud').isHidden())
   inspection.push(start.inspection)
   await p.mouse.move(570,345)
   await p.mouse.down()
   await p.mouse.move(710,365)
   await p.mouse.up()
   const orbit=await status(p)
   assert.notEqual(start.inspection.yaw,orbit.inspection.yaw)
   assert.notEqual(start.inspection.pitch,orbit.inspection.pitch)
   inspection.push(orbit.inspection)
   for(const [dy,value] of [[-120,.89],[120,3.85]]){
     await p.evaluate(dy=>{
       for(let i=0;i<25;i++)document.querySelector('#game').dispatchEvent(new WheelEvent('wheel',{deltaY:dy}))
     },dy)
     const here=(await status(p)).inspection
     assert.equal(here.distance,value)
     inspection.push(here)
   }
   for(const [key,subject,distance] of [['n','nell',.72],['z','clove',1.68],['n','nell',.72]]){
     await p.keyboard.press(key)
     const view=(await status(p)).inspection
     assert.equal(view.subject,subject)
     assert.equal(view.distance,distance)
     inspection.push(view)
   }
   for(const [dy,value] of [[-120,.36],[120,1.28]]){
     await p.evaluate(dy=>{
       for(let i=0;i<25;i++)document.querySelector('#game').dispatchEvent(new WheelEvent('wheel',{deltaY:dy}))
     },dy)
     const here=(await status(p)).inspection
     assert.equal(here.distance,value)
     inspection.push(here)
   }
   await p.keyboard.press('n')
   assert.equal((await status(p)).inspection,null)
   await p.keyboard.press('n')
   await p.keyboard.press('Escape')
   assert.equal((await status(p)).inspection,null)
   assert.equal((await status(p)).ui.pause,false)
   await p.keyboard.press('p')
   assert.ok((await status(p)).ui.photo)
   await p.keyboard.press('z')
   const returned=await status(p)
   assert.ok(returned.inspection && !returned.ui.photo && !returned.ui.hide)
   await p.keyboard.down('w')
   await p.waitForFunction(()=>!mercy.info().inspection&&mercy.state.speed>.18,null,{timeout:4000})
   await p.keyboard.up('w')
   await p.locator('#hud').waitFor({state:'visible'})
   assert.equal(await p.evaluate(()=>testGL.getError()),0)
   assert.deepEqual(errors,[])
 }finally{await close()}
}
{
 const noFloat=init+`
   const original=WebGL2RenderingContext.prototype.getExtension
   WebGL2RenderingContext.prototype.getExtension=function(name){
     return name==='EXT_color_buffer_float'?null:original.call(this,name)
   }
   localStorage.setItem('mc-quality','high')
 `
 const {page:p,close,errors}=await openGame({path,save,init:noFloat})
 try{
   await check(p,'light','simulated lack of float buffer')
   assert.ok(await p.locator('#quality').isDisabled())
   assert.deepEqual(errors,[])
 }finally{await close()}
}
fs.writeFileSync(dir+'/graphics-test.json',JSON.stringify({checks,inspection},null,2))
