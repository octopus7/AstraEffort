import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]+'/'
await mkdir(folder,{recursive:true})
const {page,errors,close}=await openGame()
try{
  await page.click('#start')
  await page.waitForTimeout(618)
  let out=[]
  for(const [name,z] of [['home',17],['cafe',13.91],['ramen',10.21],['middle',6.73],['north',1.34],['cross',-3.98]]){
    if(z<17){
      await page.keyboard.down('w')
      await page.waitForFunction(z=>walkTest.p.z<z,z)
      await page.keyboard.up('w')
    }
    const s=await page.evaluate(()=>({p:walkTest.p,steps:walkTest.audio.count,travel:walkTest.travel}))
    console.log(name,s.p.x,s.p.z,s.steps,s.travel)
    out.push(s)
    await page.screenshot({path:folder+name+'.png'})
  }
  assert.deepEqual(errors,[]);assert(out.at(-1).travel>19.99)
  await writeFile(folder+'walk.json',JSON.stringify({out,errors},null,2))
}finally{await close()}
