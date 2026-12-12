import {openGame} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {page,errors,close}=await openGame()
try{
  await page.click('#start')
  const snap=()=>page.evaluate(()=>{
    const {p,walls,travel,audio}=walkTest
    let clearance=Infinity,solid=[]
    for(let [x0,z0,x1,z1] of walls){
      const d=Math.hypot(p.x-Math.min(x1,Math.max(x0,p.x)),p.z-Math.min(z1,Math.max(z0,p.z)))
      if(d<clearance){clearance=d;solid=[x0,z0,x1,z1]}
    }
    return {x:p.x,z:p.z,clearance,solid,travel,steps:audio.count}
  })
  const until=async(key,fn)=>{
    await page.keyboard.down(key)
    await page.waitForFunction(fn,null,{timeout:9000})
    await page.keyboard.up(key)
  }
  await until('w',()=>walkTest.p.z<11.98)
  await page.keyboard.down('a')
  await page.waitForTimeout(1610)
  await page.keyboard.up('a')
  const bike=await snap()
  console.log('bicycle',bike)
  assert(bike.x> -2.21 && bike.x<-.98&&Math.abs(bike.clearance-.26)<.018)
  await until('d',()=>walkTest.p.x>.02)
  await until('w',()=>walkTest.p.z<10.43)
  await page.keyboard.down('d')
  await page.waitForTimeout(1380)
  await page.keyboard.up('d')
  const stool=await snap()
  console.log('stool',stool)
  assert(stool.x>1.9 && stool.x<2.21&&Math.abs(stool.clearance-.26)<.01)
  await until('a',()=>walkTest.p.x<.2)
  await until('w',()=>walkTest.p.z<-.9)
  const cleared=await snap()
  console.log('reached intersection',cleared)
  assert(cleared.clearance>.8&&cleared.steps>=17)
  assert.deepEqual(errors,[])
  await writeFile('fixtures-002.json',JSON.stringify({bike,stool,cleared,errors},null,2))
}finally{await close()}

