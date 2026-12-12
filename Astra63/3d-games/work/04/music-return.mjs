// Measure values sent to the actual WebGL material. The observer never changes an input.
import {openGame} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {page,errors,close}=await openGame(false,{setup:page=>page.addInitScript(()=>{
  localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([29.16,16.85,Math.PI/2,.119,false]))
  const gl=WebGL2RenderingContext.prototype,loc=gl.getUniformLocation,send=gl.uniform1fv
  const slots=new WeakSet(),track=window.dials=Array.from({length:14},(_,id)=>({id,peak:0,first:null}))
  gl.getUniformLocation=function(program,name){
    const slot=loc.call(this,program,name)
    if(slot&&(name==='chime[0]'||name==='chime'))slots.add(slot)
    return slot
  }
  gl.uniform1fv=function(location,values){
    const result=send.apply(this,arguments)
    if(slots.has(location)&&window.walkTest?.audio.ctx){
      const t=walkTest.audio.ctx.currentTime
      for(let i=0;i<14;i++){
        const r=track[i]
        if(values[i]>.01&&r.first==null)r.first=t
        if(values[i]>r.peak){r.peak=values[i];r.peakTime=t}
      }
    }
    return result
  }
})})
try{
  await page.click('#start')
  await page.keyboard.down('d')
  await page.waitForFunction(()=>walkTest.p.z< -26.4,null,{timeout:36500})
  await page.keyboard.up('d')
  const data=await page.evaluate(()=>{
    const {travel,audio,p}=walkTest
    const notes=audio.zones.filter(v=>v.type==='porthole').map(({id,serial,struck})=>{
      const r=dials[id]
      return {...r,serial,struck,startMs:(r.first-struck)*1000,peakMs:(r.peakTime-struck)*1000}
    }).sort((a,b)=>a.struck-b.struck)
    return {travel,p,steps:audio.count,notes}
  })
  console.log(JSON.stringify(data))
  assert.deepEqual(errors,[])
  assert.deepEqual(data.notes.map(n=>n.id),[7,8,9,10,11,12,13,0,1,2,3,4,5,6])
  assert(data.notes.every(n=>n.serial===1&&n.first!=null&&n.startMs>=0&&n.startMs<120&&n.peak>.65&&n.peakMs<180))
  if(process.argv[2])await writeFile('survey/'+process.argv[2]+'/return.json',JSON.stringify({...data,errors},null,2),{flag:'wx'})
}finally{await close()}
