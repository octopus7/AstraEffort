import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {page,errors,close}=await openGame()
const folder='survey/'+(process.argv[2]||'north')
await mkdir(folder,{recursive:true})
const results={}
async function record(name){
  const s=await page.evaluate(()=>{
    const t=walkTest,near=t.audio.zones.filter(a=>a.level>.02).sort((a,b)=>b.level-a.level).slice(0,4)
    return {p:t.p,travel:t.travel,steps:t.audio.count,area:near.map(a=>a.type),rail:t.audio.railState}
  })
  results[name]=s
  await page.screenshot({path:folder+'/'+name+'.png'})
  console.log(name,s)
}
try{
  await page.click('#start')
  // The exact forward heading would touch furniture at the far end. Use arrow input to center the heading.
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(()=>walkTest.p.yaw<=.016)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.down('w')
  for(let z of [-5,-16,-23.6,-27.6]){
    await page.waitForFunction(z=>walkTest.p.z<=z,z,{timeout:16000})
    await page.keyboard.up('w')
    await record('z'+Math.round(z))
    if(z>-27)await page.keyboard.down('w')
  }
  // Return to the middle of the walkway before turning east.
  await page.keyboard.down('s')
  await page.waitForFunction(()=>walkTest.p.z> -26.36)
  await page.keyboard.up('s')
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(()=>walkTest.p.yaw< -1.54)
  await page.keyboard.up('ArrowRight')
  await record('east')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>walkTest.p.x>9,null,{timeout:11000})
  await page.keyboard.up('w')
  await record('corner')
  assert(results.corner.p.x>9&&results.corner.p.z< -24.78)
  if(results.east.rail)assert(results['z-28'].rail.shore>.85)
  assert.equal(errors.length,0)
  await writeFile(folder+'/route.json',JSON.stringify(results,null,2))
}finally{await close()}
