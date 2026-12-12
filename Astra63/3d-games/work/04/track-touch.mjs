import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
await mkdir(folder)
const {page:p,errors,close}=await openGame(true)
try{
  await p.locator('#start').tap()
  await p.locator('#crouch').tap()
  await p.waitForFunction(()=>walkTest.p.y<.625)
  const session=await p.context().newCDPSession(p)
  const touch=(type,pts)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts})
  await touch('Start',[{x:289,y:336,id:2}])
  await touch('Move',[{x:289,y:445,id:2}])
  await touch('End',[])
  await touch('Start',[{x:130,y:556,id:1}])
  await touch('Move',[{x:130,y:632,id:1}])
  await p.waitForFunction(()=>walkTest.travel>=5.436)
  await touch('End',[])
  const stages=[]
  const capture=async name=>{
    const state=await p.evaluate(()=>{const {p,travel,audio:a,crouched}=walkTest;return {p,crouched,travel,steps:a.count,s:a.surface,t:a.ctx.currentTime,film:a.film}})
    stages.push({name,...state})
    await p.screenshot({path:folder+'/'+name+'.png'})
  }
  await p.waitForTimeout(413)
  await capture('fresh')
  await p.waitForTimeout(4122)
  await capture('faint')
  await p.waitForTimeout(4031)
  await capture('clear')
  console.log(stages)
  await writeFile(folder+'/proof.json',JSON.stringify({stages,errors},null,2))
  assert(stages[0].film>0&&stages.every(q=>q.crouched&&q.steps===10&&q.travel===stages[0].travel))
  assert(stages[2].t-stages[0].t>7.8)
  assert.deepEqual(errors,[])
}finally{await close()}
