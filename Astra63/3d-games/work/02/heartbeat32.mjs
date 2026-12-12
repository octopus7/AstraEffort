// Observe the shader parameters submitted to WebGL during a normal mission.
// Keep the trace compact and avoid copies of intermediate browser frames.
import {open,pub} from './browser.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const {browser,page,errors,close}=await open()
const report={version:browser.version(),sha256:createHash('sha256').update(readFileSync(pub+'/game.js')).digest('hex'),errors}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const t=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:t});await page.clock.pauseAt(new Date(+t+1000))
  await page.evaluate(()=>{
    const p=WebGL2RenderingContext.prototype,u=p.uniform1f,l=p.getUniformLocation
    const loc=new WeakMap(),programs=new WeakMap()
    let id=0
    p.getUniformLocation=function(shader,key){
      const f=l.apply(this,arguments)
      if(f&&(key==='pulse'||key==='signal')){
        if(!programs.has(shader))programs.set(shader,++id)
        loc.set(f,{key,id:programs.get(shader)})
      }
      return f
    }
    window.trace=[]
    p.uniform1f=function(a,v){
      if(loc.has(a))trace.push({...loc.get(a),v})
      return u.apply(this,arguments)
    }
    const ctx=document.getElementById('overlay').getContext('2d'),draw=ctx.fillText,reset=ctx.clearRect
    ctx.clearRect=function(){window.labels=[];return reset.apply(this,arguments)}
    ctx.fillText=function(txt){labels.push(String(txt));return draw.apply(this,arguments)}
  })
  await page.locator('#missions').click()
  await page.locator('.mission').nth(3).click()
  await page.clock.fastForward(17);await page.clock.fastForward(17)
  await page.keyboard.down('f')
  const rows=[]
  for(let n=0;n<27;n++){
    const key=n%2?'d':'a'
    await page.keyboard.down(key)
    if(n%6===1)await page.keyboard.press('e')
    for(let j=0;j<21;j++){
      if(n===10&&j===8||n===13&&j===7)await page.keyboard.press('Space')
      await page.clock.fastForward(65)
      const row=await page.evaluate(()=>({
        items:trace.splice(0),queen:labels.includes('BROOD QUEEN')?labels.find(k=>k.endsWith('%')):undefined,
        volley:labels.find(k=>k.includes('VOLLEY')),active:document.body.classList.contains('playing')
      }))
      if(!row.active)break
      rows.push(row)
    }
    await page.keyboard.up(key)
    if(!await page.locator('.playing').count())break
  }
  await page.keyboard.up('f')
  report.header=await page.locator('h2').innerText({timeout:2000})
  const values=rows.slice(1).map((row,i)=>{
    const get=k=>row.items.filter(e=>e.key===k)
    const pulses=get('pulse')
    assert(pulses.length>=4,'missing pulse programs '+i+' '+JSON.stringify(row))
    assert(pulses.every(e=>e.v===pulses[0].v))
    return {i:i+1,programs:[...new Set(pulses.map(e=>e.id))],light:get('signal')[0]?.v,
      phase:pulses[0].v,queen:row.queen,volley:row.volley}
  })
  const steps=values.slice(1).map((r,i)=>+(r.phase-values[i].phase).toFixed(3))
  const fast=steps.indexOf(.585)
  const sample=v=>({step:v.i,phase:+v.phase.toFixed(4),light:v.light==null?undefined:+v.light.toFixed(4),boss:v.queen,volley:v.volley})
  Object.assign(report,{frames:values.length,minPrograms:Math.min(...values.map(v=>v.programs.length)),
    speedPer65ms:[...new Set(steps)],fastFrames:steps.filter(s=>s===.585).length,
    firstFast:values[fast+1]&&sample(values[fast+1]),dark:values.find(v=>v.light===0)?.i,
    trace:values.filter((v,i)=>!(i%20)||i===fast||i===fast+1||v.light===0).map(sample)})
  console.log(JSON.stringify({...report,trace:report.trace.slice(-4)}))
  assert.equal(report.header,'MISSION CLEAR')
  assert(steps.includes(.26)&&fast>0&&report.dark>fast)
  assert.deepEqual(errors,[])
  writeFileSync('evidence/'+(process.argv[2]||'round32/final')+'/heartbeat.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}finally{await close()}
