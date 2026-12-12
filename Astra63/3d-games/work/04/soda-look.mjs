// Walk past both curbside machines in the current game.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'before019',folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const stages=[]
async function go(k,cond){
  await page.keyboard.down(k)
  await page.waitForFunction(cond,null,{timeout:12000})
  await page.keyboard.up(k)
}
async function still(name){
  await page.waitForTimeout(439)
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    const sound=audio.zones.filter(a=>a.level>.035).map(({type,x,z,level,pan,serial})=>({type,x,z,level,pan:pan.pan.value,serial}))
    return {p,travel,t,steps:audio.count,cutoff:audio.roof.frequency.value,sound}
  })
  await page.screenshot({path:folder+'/'+name+'.png'})
  stages.push({...s,name})
  console.log(name,[s.p.x,s.p.z,s.p.yaw].map(x=>x.toFixed(2)),s.sound.filter(a=>a.type=='vending').map(k=>[k.x,k.z,k.level,k.pan,k.serial]))
}
try{
  await page.click('#start')
  await go('w',()=>walkTest.p.z<12.693)
  await go('ArrowRight',()=>walkTest.p.yaw<-1.555)
  await go('ArrowDown',()=>walkTest.p.pitch<-.218)
  await go('w',()=>walkTest.p.x>.941)
  await still('red')
  await go('w',()=>walkTest.p.x>1.792)
  await go('ArrowUp',()=>walkTest.p.pitch>-.101)
  await still('shelf')
  await page.keyboard.press('c')
  await page.waitForTimeout(472)
  await still('tray')
  await page.keyboard.press('c')
  await go('s',()=>walkTest.p.x<.667)
  await go('a',()=>walkTest.p.z<5.692)
  await go('ArrowDown',()=>walkTest.p.pitch<-.206)
  await go('w',()=>walkTest.p.x>1.006)
  await still('white')
  await writeFile(folder+'/data.json',JSON.stringify({stages,errors},null,2))
  assert.deepEqual(errors,[])
}finally{await close()}
