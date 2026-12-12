// Approach the near arcade from the coffee awning and look at each cabinet.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'before018',folder='survey/'+name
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
  console.log(name,[s.p.x,s.p.z,s.p.yaw].map(x=>x.toFixed(2)),s.sound.filter(a=>a.type=='arcade').map(k=>[k.x,k.z,k.level,k.pan,k.serial]))
}
try{
  await page.click('#start')
  await go('w',()=>walkTest.p.z<10.408)
  await go('a',()=>walkTest.p.x<-2.674)
  await go('ArrowRight',()=>walkTest.p.yaw<-.601)
  await still('cafe')
  await go('ArrowLeft',()=>walkTest.p.yaw>-.008)
  await go('d',()=>walkTest.p.x>-.016)
  await go('w',()=>walkTest.p.z<=3.454)
  await go('ArrowRight',()=>walkTest.p.yaw<-1.555)
  await still('outside')
  await go('w',()=>walkTest.p.x>=1.834)
  await still('row')
  await go('w',()=>walkTest.p.x>=2.728)
  await still('center')
  await go('d',()=>walkTest.p.z>4.471)
  await still('right')
  await go('a',()=>walkTest.p.z<2.453)
  await still('left')
  await writeFile(folder+'/data.json',JSON.stringify({stages,errors},null,2))
  assert.deepEqual(errors,[])
}finally{await close()}
