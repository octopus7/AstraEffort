import assert from 'node:assert/strict'
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
const out='survey/'+(process.argv[2]||'benches009')
await mkdir(out,{recursive:true})
const results=[]
for(const touch of [false,true]){
  const {page:p,errors,close}=await openGame(touch)
  try{
    if(touch)await p.locator('#start').tap()
    else await p.click('#start')
    const seats=await p.evaluate(()=>walkTest.seats)
    assert.equal(seats.length,13)
    assert.equal(seats.filter(s=>s.dock).length,2)
    assert.equal(seats.filter(s=>s.z>22).length,2)
    for(const [i,seat] of seats.entries()){
      if(touch&&!((seat.water&&i===9)||seat.dock))continue
      const moveIn=await p.evaluate(async s=>{
        Object.assign(walkTest.p,{x:s.x+s.fx*1.57,z:s.z+s.fz*1.57,yaw:Math.atan2(s.fx,s.fz),pitch:-.223})
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        return walkTest.p
      },seat)
      await p.locator('#sit').waitFor({state:'visible',timeout:3000})
      if(i==9)await p.screenshot({path:out+'/'+(touch?'mobile':'desktop')+'-near.png'})
      const step0=await p.evaluate(()=>walkTest.audio.count)
      if(touch)await p.locator('#sit').tap()
      else await p.keyboard.press('e')
      await p.waitForFunction(()=>walkTest.rest.seated&&!walkTest.rest.motion&&walkTest.rest.ready,null,{timeout:2700})
      const sit=await p.evaluate(()=>({p:walkTest.p,steps:walkTest.audio.count,message:document.querySelector('#sit span').textContent}))
      assert.equal(sit.steps,step0)
      assert(sit.p.y<1.2&&sit.message==='Stand')
      if(touch||seat.dock||i===9||i===3){
        if(!touch)await p.locator('#sit').waitFor({state:'hidden'})
        await p.screenshot({path:out+'/'+(touch?'mobile':'desktop')+'-'+i+'.png'})
      }
      if(touch)await p.locator('#sit').tap()
      else {
        await p.keyboard.down('ArrowLeft')
        await p.waitForTimeout(180)
        await p.keyboard.up('ArrowLeft')
        assert((await p.evaluate(()=>walkTest.p.yaw))>sit.p.yaw+.08)
        if(i%2===0)await p.keyboard.press('e')
        else{
          await p.keyboard.down('w')
          await p.waitForFunction(()=>walkTest.rest.motion)
          await p.keyboard.up('w')
        }
      }
      await p.waitForFunction(()=>!walkTest.rest.seated&&!walkTest.rest.motion,null,{timeout:2800})
      const back=await p.evaluate(()=>({p:walkTest.p,steps:walkTest.audio.count}))
      assert(Math.hypot(moveIn.x-back.p.x,moveIn.z-back.p.z)<.004)
      assert(back.steps===step0&&Math.abs(back.p.y-1.61)<.002)
      results.push({touch,i,moveIn,sit,back})
      console.log(touch?'mobile':'desktop',i,'OK')
    }
    assert.deepEqual(errors,[])
  } finally {await close()}
}
await writeFile(out+'/results.json',JSON.stringify(results,null,2))

