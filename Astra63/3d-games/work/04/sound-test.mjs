import {openGame} from './browser.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {obstruction,surfaceAt} from './street.js'
const {page,errors,close}=await openGame()
try {
  await page.click('#start')
  await page.evaluate(()=>{
    const a=walkTest.audio
    const step=a.step.bind(a)
    window.strides=[]
    a.step=(x,z)=>{
      step(x,z)
      strides.push({x,z,step:a.count,variant:a.variant,surface:a.surface,clock:a.ctx.currentTime})
    }
    window.blocks=[]
    window.record=setInterval(()=>{
      for(const b of a.zones)if(b.blocked&&b.level>.001){
        blocks.push({p:[walkTest.p.x,walkTest.p.z],source:[b.x,b.z],type:b.type,level:b.level,r:b.r,filter:b.lp.frequency.value})
      }
    },137)
  })
  async function press(key,until){
    await page.keyboard.down(key)
    await page.waitForFunction(until,null,{timeout:9000})
    await page.keyboard.up(key)
  }
  await press('d',()=>walkTest.p.x>2.39)
  await press('s',()=>walkTest.p.z>19.98)
  await press('w',()=>walkTest.p.z<17.46)
  await press('a',()=>walkTest.p.x<-.1)
  await press('w',()=>walkTest.p.z<6.2)
  await page.waitForTimeout(500)
  const {steps,blocks,active,types}=await page.evaluate(()=>{
    clearInterval(record)
    const zones=walkTest.audio.zones
    return {steps:strides,blocks,active:zones.filter(s=>s.loops?.length).length,types:zones.reduce((f,z)=>{f[z.type]=(f[z.type]||0)+1;return f},{})}
  })
  const counts=steps.reduce((f,z)=>{f[z.surface]=(f[z.surface]||0)+1;return f},{})
  console.log('surfaces',counts,'obstruction samples',blocks.length,'active continuous sources',active,types)
  assert(new Set(steps.map(s=>s.surface)).size===3)
  for(let i=0;i<steps.length;i++){
    const s=steps[i]
    assert.equal(s.surface,surfaceAt(s.x,s.z))
    if(i)assert.notEqual(s.variant,steps[i-1].variant)
  }
  assert(blocks.length>0)
  for(const b of blocks){
    const direct=Math.max(0,1-(Math.hypot(b.p[0]-b.source[0],b.p[1]-b.source[1])+.01)/b.r)**1.55
    assert(b.level<direct*.26+.001)
  }
  assert(obstruction(0,0,10,12,[[1,2,5,8]]))
  assert(!obstruction(0,0,0,7,[[1,2,5,8]]))
  assert.deepEqual(errors,[])
  await writeFile('sound/surfaces-003.json',JSON.stringify({counts,steps,blocks,active,types,errors},null,2))
}finally{await close()}
